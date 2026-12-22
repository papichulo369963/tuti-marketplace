"""Cada paso de un pedido, de principio a fin.

One function per step. Each one: checks the order is in the right state, asks the protected
payment to move the money, and only then updates the order. If the payment does not answer,
nothing changes and the person can try again.

    Esperando pago -> Pagado (retenido) -> Liberado
                                        -> Devuelto             (seller gives up, or missed the deadline)
                                        -> En reclamo -> Decidido -> (En apelación) -> paid as decided
"""

from __future__ import annotations

import copy
import secrets
import threading
import time
from collections import defaultdict
from typing import Callable

from fastapi import HTTPException

from app.domain import rules
from app.domain.money import format_bs_exact
from app.domain.settlement import Outcome, Receipt, SettlementRefused, SettlementUnavailable, settlement
from app.store import now_label, store

WAITING, HELD, RELEASED = "Esperando pago", "Pagado (retenido)", "Liberado"
CLAIMED, DECIDED, APPEALED = "En reclamo", "Decidido", "En apelación"
REFUNDED, SPLIT = "Devuelto", "Reembolso parcial"
CANCELLED, EXPIRED = "Cancelado", "Expirado"

# Orders whose money is inside the protected payment right now.
MONEY_HELD = (HELD, CLAIMED, DECIDED, APPEALED)

AUTOMATIC = "Tuti automático"
# The chain and the server do not share a clock: wait a little past each deadline.
CLOCK_MARGIN = 10

_order_locks: dict[str, threading.Lock] = defaultdict(threading.Lock)


def now() -> int:
    return int(time.time())


def _step(order_id: str, allowed: tuple[str, ...], move: Callable[[dict], Receipt] | None,
          apply: Callable[[dict], None], refuse: str) -> dict:
    """Runs one step of one order. Two people tapping at once take turns."""
    with _order_locks[order_id]:
        with store.lock:
            order = store.get_order(order_id)
            if not order:
                raise HTTPException(status_code=404, detail="Pedido no encontrado")
            if order["state"] not in allowed:
                raise HTTPException(status_code=409, detail=refuse)
            snapshot = copy.deepcopy(order)
        # The network can take seconds: other people keep using the app meanwhile.
        receipt = move(snapshot) if move else None
        with store.lock:
            order = store.get_order(order_id)
            if receipt:
                log = order.setdefault("settlement", {"steps": []})
                log.update(network=receipt["network"], vault_id=receipt["vault_id"], status=receipt["status"])
                log["steps"].append({"status": receipt["status"], "tx_id": receipt["tx_id"], "at": now_label()})
            apply(order)
            store.save()
            return copy.deepcopy(order)


def _enter(order: dict, state: str) -> None:
    order["state"] = state
    order["history"].append({"state": state, "at": now_label()})


def _drop_offer(product: dict) -> None:
    for field in ("reserved_for", "reserved_until_ts", "reserved_price_bob"):
        product.pop(field, None)


def _set_product(order: dict, status: str) -> None:
    product = store.get_product(order["product_id"])
    if product and product["status"] == "Reservado":
        product["status"] = status
        _drop_offer(product)


def _tell_both(order: dict, kind: str, title: str, body: str, href: str | None = None) -> None:
    store.notify(order["buyer_handle"], kind, title, body, href or f"/pedido/{order['id']}")
    store.notify(order["seller_handle"], kind, title, body, href or f"/venta/{order['id']}")


# ---- Paying -----------------------------------------------------------------

def pay(order_id: str) -> dict:
    """The bank confirmed the QR: the money goes into the protected payment."""

    def apply(order: dict) -> None:
        _enter(order, HELD)
        order["delivery_code"] = f"{secrets.randbelow(10 ** rules.DELIVERY_CODE_DIGITS):0{rules.DELIVERY_CODE_DIGITS}d}"
        order["handover_deadline_ts"] = now() + rules.HANDOVER_MINUTES * 60
        thread = store.get_thread(order["thread_id"])
        if thread:
            thread["paid"] = True
        title, paid, gets = order["product_title"], order["buyer_paid_bob"], order["seller_gets_bob"]
        store.notify(order["buyer_handle"], "payment", "Tu dinero está guardado",
                     f"{format_bs_exact(paid)} por {title}. Coordina la entrega con el vendedor en el chat.", f"/pedido/{order['id']}")
        store.notify(order["seller_handle"], "payment", "¡Vendiste!",
                     f"{title}: {format_bs_exact(gets)} ya están guardados para ti. Coordina la entrega en el chat.", f"/venta/{order['id']}")
        store.add_audit("Banco (prueba)", "Dinero guardado", order["id"], format_bs_exact(paid))

    with store.lock:
        order = store.get_order(order_id)
        if order and order["state"] in MONEY_HELD:
            return copy.deepcopy(order)  # already paid: the bank may tell us twice
    return _step(order_id, (WAITING,), settlement.lock, apply, "Este pedido ya no espera un pago.")


def expire(order_id: str) -> dict:
    def apply(order: dict) -> None:
        _enter(order, EXPIRED)
        _set_product(order, "Activo")

    return _step(order_id, (WAITING,), None, apply, "Este pedido ya no espera un pago.")


def cancel_unpaid(order_id: str) -> dict:
    def apply(order: dict) -> None:
        _enter(order, CANCELLED)
        _set_product(order, "Activo")

    return _step(order_id, (WAITING,), None, apply, "Este pedido ya no se puede cancelar así.")


# ---- Handing over ---------------------------------------------------------------

def _apply_release(order: dict) -> None:
    _enter(order, RELEASED)
    order["final"] = {"buyer_gets_bob": 0.0, "seller_gets_bob": order["seller_gets_bob"]}
    _close_claim(order, "Cerrado")
    _set_product(order, "Vendido")
    for handle, field in ((order["seller_handle"], "sales_count"), (order["buyer_handle"], "purchases_count")):
        user = store.get_user(handle)
        if user:
            user[field] = user.get(field, 0) + 1
    store.notify(order["seller_handle"], "release", "Recibiste tu pago",
                 f"{format_bs_exact(order['seller_gets_bob'])} por {order['product_title']}.", f"/venta/{order['id']}")
    store.notify(order["buyer_handle"], "release", "Compra terminada",
                 f"{order['product_title']} es tuyo. Cuéntanos cómo te fue.", f"/pedido/{order['id']}")
    store.add_audit("Sistema", "Pago liberado", order["id"], format_bs_exact(order["seller_gets_bob"]))


def release_with_code(order_id: str, code: str) -> dict:
    """The seller types the code the buyer gave after checking the product."""
    with store.lock:
        order = store.get_order(order_id)
        if order["state"] != HELD:
            raise HTTPException(status_code=409, detail="Este pedido no espera un código de entrega.")
        if order.get("code_locked"):
            raise HTTPException(status_code=423, detail="El código se bloqueó por demasiados intentos. El dinero sigue guardado.")
        digits = "".join(ch for ch in code if ch.isdigit())
        if not secrets.compare_digest(digits, order["delivery_code"]):
            order["code_wrong_tries"] = order.get("code_wrong_tries", 0) + 1
            order["code_locked"] = order["code_wrong_tries"] >= rules.DELIVERY_CODE_MAX_TRIES
            if order["code_locked"]:
                store.add_audit("Sistema", "Código de entrega bloqueado", order["id"], f"{order['code_wrong_tries']} intentos")
                store.notify(order["buyer_handle"], "order", "El código se bloqueó",
                             "El vendedor escribió mal el código varias veces. Tu dinero sigue guardado.", f"/pedido/{order['id']}")
            store.save()
            if order["code_locked"]:
                raise HTTPException(status_code=423, detail="El código se bloqueó por demasiados intentos. El dinero sigue guardado.")
            raise HTTPException(status_code=400, detail="Código incorrecto. Pídele el código al comprador.")
    return _step(order_id, (HELD,), settlement.release, _apply_release, "Este pedido no espera un código de entrega.")


def release_by_buyer(order_id: str) -> dict:
    """The buyer confirms by hand (code locked), or pays after all with a claim open."""
    return _step(order_id, (HELD, CLAIMED), settlement.release, _apply_release, "Este pedido ya no espera tu confirmación.")


def _apply_refund(order: dict, title: str, body: str) -> None:
    _enter(order, REFUNDED)
    order["final"] = {"buyer_gets_bob": order["buyer_paid_bob"], "seller_gets_bob": 0.0}
    _close_claim(order, "Cerrado")
    _set_product(order, "Activo")
    _tell_both(order, "refund", title, body)
    store.add_audit("Sistema", "Dinero devuelto", order["id"], f"{format_bs_exact(order['buyer_paid_bob'])} · {title}")


def refund_by_seller(order_id: str) -> dict:
    """The seller cannot or will not sell: the buyer gets everything back at once."""
    return _step(order_id, (HELD, CLAIMED), settlement.refund_by_seller,
                 lambda o: _apply_refund(o, "El vendedor devolvió el dinero",
                                         f"{format_bs_exact(o['buyer_paid_bob'])} vuelven completos al comprador."),
                 "Este pedido ya no se puede devolver así.")


def cancel_late(order_id: str) -> dict:
    """The seller missed the hand-over deadline: the buyer cancels without asking anyone."""
    with store.lock:
        order = store.get_order(order_id)
        if order["state"] == HELD and now() <= order["handover_deadline_ts"] + CLOCK_MARGIN:
            raise HTTPException(status_code=409, detail="El vendedor todavía está a tiempo de entregar. Si no puede, "
                                                        "pídele por el chat que devuelva el dinero.")
    return _step(order_id, (HELD,), settlement.cancel_late,
                 lambda o: _apply_refund(o, "Pedido cancelado", "El vendedor no entregó a tiempo. El dinero vuelve completo al comprador."),
                 "Este pedido ya no se puede cancelar.")


# ---- Claims ------------------------------------------------------------------------

def _claim_of(order: dict) -> dict | None:
    return store.get_claim(order["claim_id"]) if order.get("claim_id") else None


def _close_claim(order: dict, status: str) -> None:
    claim = _claim_of(order)
    if claim:
        claim["status"] = status


def open_claim(order_id: str, make_claim: Callable[[dict], dict]) -> dict:
    def apply(order: dict) -> None:
        claim = make_claim(order)
        claim["answer_deadline_ts"] = now() + rules.CLAIM_ANSWER_MINUTES * 60
        store.data["claims"].insert(0, claim)
        order["claim_id"] = claim["id"]
        _enter(order, CLAIMED)
        store.notify(order["seller_handle"], "claim", "Abrieron un reclamo",
                     f"{order['product_title']}: {claim['reason']}. Responde a tiempo o el dinero vuelve al comprador.", f"/reclamo/{claim['id']}")
        store.add_audit(order["buyer_handle"], "Reclamo abierto", order["id"], claim["reason"])

    return _step(order_id, (HELD,), settlement.open_dispute, apply, "Este pedido no admite un reclamo en este momento.")


OUTCOME_TEXT = {"refund": "Devolver el dinero al comprador", "release": "Pagar al vendedor", "split": "Repartir el dinero"}


def outcome_text(order: dict, outcome: Outcome) -> str:
    if outcome["kind"] != "split":
        return OUTCOME_TEXT[outcome["kind"]]
    rest = round(order["buyer_paid_bob"] - outcome["buyer_bob"], 2)
    return f"Repartir: {format_bs_exact(outcome['buyer_bob'])} al comprador y {format_bs_exact(rest)} al vendedor"


def decide(order_id: str, outcome: Outcome, explanation: str, member: str, arbiter: str) -> dict:
    """First decision of the team. The money waits until the appeal window closes."""

    def apply(order: dict) -> None:
        claim = _claim_of(order)
        text = outcome_text(order, outcome)
        order["appeal_deadline_ts"] = now() + rules.APPEAL_MINUTES * 60
        claim.update(status="Decidido", outcome=outcome, decision=text, decision_explanation=explanation,
                     decided_by=member, decided_by_arbiter=arbiter, appeal_deadline_ts=order["appeal_deadline_ts"])
        _enter(order, DECIDED)
        _tell_both(order, "claim", "Hay una decisión sobre el reclamo",
                   f"{text}. Si no estás de acuerdo, puedes apelar una vez.", f"/reclamo/{claim['id']}")
        store.add_audit(member, "Reclamo decidido", claim["id"], f"{text}. {explanation}")

    return _step(order_id, (CLAIMED,), lambda o: settlement.decide(o, outcome, arbiter), apply,
                 "Este reclamo ya no espera una decisión.")


def appeal(order_id: str, handle: str, reason: str) -> dict:
    with store.lock:
        order = store.get_order(order_id)
        if order["state"] == DECIDED and now() > order["appeal_deadline_ts"]:
            raise HTTPException(status_code=409, detail="El plazo para apelar ya terminó.")
    who = order["buyer_id"] if handle == order["buyer_handle"] else order["seller_id"]

    def apply(order: dict) -> None:
        claim = _claim_of(order)
        claim.update(status="En apelación", appealed_by=handle, appeal_reason=reason)
        _enter(order, APPEALED)
        _tell_both(order, "claim", "El reclamo está en apelación", "Otra persona del equipo lo revisará.", f"/reclamo/{claim['id']}")
        store.add_audit(handle, "Apelación enviada", claim["id"], reason)

    return _step(order_id, (DECIDED,), lambda o: settlement.appeal(o, who), apply, "Este reclamo no se puede apelar ahora.")


def _apply_outcome(order: dict) -> None:
    """The decision became final: record who got what."""
    claim = _claim_of(order)
    outcome = claim["outcome"]
    if outcome["kind"] == "release":
        _apply_release(order)
        return
    if outcome["kind"] == "refund":
        _apply_refund(order, "Reclamo cerrado", "El dinero vuelve completo al comprador.")
        return
    buyer = outcome["buyer_bob"]
    seller = round(order["buyer_paid_bob"] - buyer, 2)
    _enter(order, SPLIT)
    order["final"] = {"buyer_gets_bob": buyer, "seller_gets_bob": seller}
    claim["status"] = "Cerrado"
    _set_product(order, "Vendido")
    _tell_both(order, "refund", "Reclamo cerrado", f"{outcome_text(order, outcome)}.")
    store.add_audit("Sistema", "Dinero repartido", order["id"], outcome_text(order, outcome))


def execute_decision(order_id: str) -> dict:
    """Nobody appealed in time: the first decision is paid."""
    return _step(order_id, (DECIDED,), settlement.execute_decision, _apply_outcome, "Este reclamo no espera un pago.")


def decide_appeal(order_id: str, outcome: Outcome, explanation: str, member: str, arbiter: str) -> dict:
    """Last word, by a different team member. Paid at once."""
    with store.lock:
        order = store.get_order(order_id)
        claim = _claim_of(order) if order else None
        if claim and claim.get("decided_by_arbiter") == arbiter:
            raise HTTPException(status_code=403, detail="La apelación la decide otra persona del equipo, no quien tomó la primera decisión.")

    def apply(order: dict) -> None:
        claim = _claim_of(order)
        text = outcome_text(order, outcome)
        claim.update(outcome=outcome, appeal_decision=text, appeal_explanation=explanation, appeal_decided_by=member)
        store.add_audit(member, "Apelación decidida", claim["id"], f"{text}. {explanation}")
        _apply_outcome(order)

    return _step(order_id, (APPEALED,), lambda o: settlement.decide_appeal(o, outcome, arbiter), apply,
                 "Este reclamo no está en apelación.")


# ---- Deadlines ---------------------------------------------------------------------

def run_deadlines(at: int | None = None) -> None:
    """Called every few seconds: does what each missed deadline means."""
    t = at if at is not None else now()
    with store.lock:
        orders = copy.deepcopy(store.data["orders"])
        claims = {c["id"]: copy.deepcopy(c) for c in store.data["claims"]}
        freed = False
        for product in store.data["products"]:
            # An accepted offer nobody paid. (An order in progress has its own deadlines.)
            if product.get("reserved_until_ts", t) < t:
                in_progress = any(o["product_id"] == product["id"] and o["state"] in (WAITING, *MONEY_HELD) for o in orders)
                if not in_progress:
                    product["status"] = "Activo"
                    _drop_offer(product)
                    freed = True
        if freed:
            store.save()

    for order in orders:
        claim = claims.get(order.get("claim_id") or "")
        try:
            if order["state"] == WAITING and t > order["qr_expires_ts"]:
                expire(order["id"])
            elif order["state"] == CLAIMED and claim["status"] == "Esperando al vendedor" and t > claim["answer_deadline_ts"]:
                decide(order["id"], {"kind": "refund", "buyer_bob": 0.0},
                       "El vendedor no respondió a tiempo.", AUTOMATIC, "team:3")
            elif order["state"] == DECIDED and t > order["appeal_deadline_ts"] + CLOCK_MARGIN:
                execute_decision(order["id"])
        except (HTTPException, SettlementRefused, SettlementUnavailable):
            continue  # someone got there first, or the payment did not answer: next round
