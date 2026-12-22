"""Cada paso de un pedido, de principio a fin.

One function per step. Each one: checks the order is in the right state, asks the protected
payment to move the money, and only then updates the order.

If the payment does not answer (or the server dies halfway) nobody knows whether the money
moved. So each order remembers the step it was in the middle of ("pending"), and nothing else
happens to that order until the server has looked: see _finish_pending.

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
from app.domain.settlement import (SIMULATED, Outcome, Receipt, Settlement, SettlementRefused, SettlementUnavailable,
                                   settlement)
from app.store import new_id, now_label, store

WAITING, HELD, RELEASED = "Esperando pago", "Pagado (retenido)", "Liberado"
CLAIMED, DECIDED, APPEALED = "En reclamo", "Decidido", "En apelación"
REFUNDED, SPLIT = "Devuelto", "Reembolso parcial"
CANCELLED, EXPIRED = "Cancelado", "Expirado"

# Orders whose money is inside the protected payment right now.
MONEY_HELD = (HELD, CLAIMED, DECIDED, APPEALED)

AUTOMATIC = "Tuti automático"
# The chain and the server do not share a clock: wait a little past each deadline.
CLOCK_MARGIN = 10
# After this long, a step the network has not shown will never arrive (it only takes
# transactions about a minute and a half old, at most).
PENDING_SECONDS = 180

_order_locks: dict[str, threading.RLock] = defaultdict(threading.RLock)


def now() -> int:
    return int(time.time())


def _keeper(order: dict) -> Settlement:
    """Who holds this order's money: an order ends with the same protected payment it started
    with, even if the server was switched from simulated to Solana in between."""
    network = order.get("settlement", {}).get("network", settlement.network)
    if network == settlement.network:
        return settlement
    if network == SIMULATED.network:
        return SIMULATED
    raise SettlementUnavailable()


def _step(order_id: str, allowed: tuple[str, ...], name: str, args: dict, move: Callable[[Settlement, dict], Receipt] | None,
          apply: Callable[[dict], None], refuse: str) -> dict:
    """Runs one step of one order. Two people tapping at once take turns.
    name and args are what REPEAT needs to finish this step later."""
    with _order_locks[order_id]:
        _finish_pending(order_id, unless=(name, args))
        with store.lock:
            order = store.get_order(order_id)
            if not order:
                raise HTTPException(status_code=404, detail="Pedido no encontrado")
            if order["state"] not in allowed:
                raise HTTPException(status_code=409, detail=refuse)
            tried_before = "pending" in order
            if move:
                order["pending"] = {"step": name, "args": args, "ts": now()}
                store.save()
            snapshot = copy.deepcopy(order)
        # The network can take seconds: other people keep using the app meanwhile.
        try:
            receipt = move(_keeper(snapshot), snapshot) if move else None
        except SettlementRefused:
            if not tried_before:  # a clear no: nothing is on its way
                _forget_pending(order_id)
            raise
        with store.lock:
            order = store.get_order(order_id)
            if receipt:
                log = order.setdefault("settlement", {"steps": []})
                log.update(network=receipt["network"], vault_id=receipt["vault_id"], status=receipt["status"])
                log["steps"].append({"status": receipt["status"], "tx_id": receipt["tx_id"], "at": now_label()})
            apply(order)
            order.pop("pending", None)
            store.save()
            return copy.deepcopy(order)


def _forget_pending(order_id: str) -> None:
    with store.lock:
        store.get_order(order_id).pop("pending", None)
        store.save()


def _finish_pending(order_id: str, unless: tuple[str, dict] | None = None) -> None:
    """Before anything new happens to an order, settles what an earlier step without answer
    did. `unless` is the step about to run: repeating the same one is safe."""
    with store.lock:
        order = copy.deepcopy(store.get_order(order_id))
    pending = order and order.get("pending")
    if not pending or unless == (pending["step"], pending["args"]):
        return
    if _keeper(order).happened(order, pending["step"], pending["args"]):
        REPEAT[pending["step"]](order_id, **pending["args"])  # recognised, not sent again
        raise HTTPException(status_code=409, detail="El paso anterior sí se completó. Mira cómo quedó el pedido.")
    if now() < pending["ts"] + PENDING_SECONDS:
        raise HTTPException(status_code=409, detail="Estamos revisando si el paso anterior se completó. Vuelve a intentarlo en unos minutos.")
    _forget_pending(order_id)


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


def _back_on_sale(product: dict | None, checked: bool = True) -> None:
    """Free again. It stays paused if the seller is suspended, or if there was a claim about
    it: the seller looks at the listing before showing it again."""
    if product and product["status"] == "Reservado":
        seller = store.get_user(product["seller_handle"])
        product["status"] = "Activo" if checked and not seller.get("blocked") else "Pausado"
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
    return _step(order_id, (WAITING,), "pay", {}, lambda s, o: s.lock(o), apply, "Este pedido ya no espera un pago.")


def expire(order_id: str) -> dict:
    def apply(order: dict) -> None:
        _enter(order, EXPIRED)
        _back_on_sale(store.get_product(order["product_id"]))

    return _step(order_id, (WAITING,), "expire", {}, None, apply, "Este pedido ya no espera un pago.")


def cancel_unpaid(order_id: str) -> dict:
    def apply(order: dict) -> None:
        _enter(order, CANCELLED)
        _back_on_sale(store.get_product(order["product_id"]))

    return _step(order_id, (WAITING,), "cancel_unpaid", {}, None, apply, "Este pedido ya no se puede cancelar así.")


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
    return _step(order_id, (HELD,), "release", {}, lambda s, o: s.release(o), _apply_release, "Este pedido no espera un código de entrega.")


def release_by_buyer(order_id: str) -> dict:
    """The buyer confirms by hand (code locked), or pays after all with a claim open."""
    return _step(order_id, (HELD, CLAIMED), "release", {}, lambda s, o: s.release(o), _apply_release, "Este pedido ya no espera tu confirmación.")


def _apply_refund(order: dict, title: str, body: str) -> None:
    _enter(order, REFUNDED)
    order["final"] = {"buyer_gets_bob": order["buyer_paid_bob"], "seller_gets_bob": 0.0}
    _close_claim(order, "Cerrado")
    _back_on_sale(store.get_product(order["product_id"]), checked=not order.get("claim_id"))
    _tell_both(order, "refund", title, body)
    store.add_audit("Sistema", "Dinero devuelto", order["id"], f"{format_bs_exact(order['buyer_paid_bob'])} · {title}")


def refund_by_seller(order_id: str) -> dict:
    """The seller cannot or will not sell: the buyer gets everything back at once."""
    return _step(order_id, (HELD, CLAIMED), "refund", {}, lambda s, o: s.refund_by_seller(o),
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
    return _cancel_late(order_id)


def _cancel_late(order_id: str) -> dict:
    return _step(order_id, (HELD,), "cancel_late", {}, lambda s, o: s.cancel_late(o),
                 lambda o: _apply_refund(o, "Pedido cancelado", "El vendedor no entregó a tiempo. El dinero vuelve completo al comprador."),
                 "Este pedido ya no se puede cancelar.")


# ---- Claims ------------------------------------------------------------------------

def _claim_of(order: dict) -> dict | None:
    return store.get_claim(order["claim_id"]) if order.get("claim_id") else None


def _close_claim(order: dict, status: str) -> None:
    claim = _claim_of(order)
    if claim:
        claim["status"] = status


def open_claim(order_id: str, reason: str, description: str, images: list[str]) -> dict:
    def apply(order: dict) -> None:
        claim = {
            "id": new_id("REC-"), "order_id": order["id"], "product_title": order["product_title"],
            "product_image": order["product_image"], "buyer_handle": order["buyer_handle"],
            "seller_handle": order["seller_handle"], "amount_bob": order["buyer_paid_bob"],
            "reason": reason, "description": description, "buyer_images": images,
            "seller_answer": None, "seller_images": [], "status": "Esperando al vendedor", "created_at": now_label(),
            "answer_deadline_ts": now() + rules.CLAIM_ANSWER_MINUTES * 60,
        }
        store.data["claims"].insert(0, claim)
        order["claim_id"] = claim["id"]
        _enter(order, CLAIMED)
        store.notify(order["seller_handle"], "claim", "Abrieron un reclamo",
                     f"{order['product_title']}: {claim['reason']}. Responde a tiempo o el dinero vuelve al comprador.", f"/reclamo/{claim['id']}")
        store.add_audit(order["buyer_handle"], "Reclamo abierto", order["id"], claim["reason"])

    return _step(order_id, (HELD,), "claim", {"reason": reason, "description": description, "images": images},
                 lambda s, o: s.open_dispute(o), apply, "Este pedido no admite un reclamo en este momento.")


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

    args = {"outcome": outcome, "explanation": explanation, "member": member, "arbiter": arbiter}
    return _step(order_id, (CLAIMED,), "decide", args, lambda s, o: s.decide(o, outcome, arbiter), apply,
                 "Este reclamo ya no espera una decisión.")


def appeal(order_id: str, handle: str, reason: str) -> dict:
    with store.lock:
        order = store.get_order(order_id)
        if order["state"] == DECIDED and now() > order["appeal_deadline_ts"]:
            raise HTTPException(status_code=409, detail="El plazo para apelar ya terminó.")
    return _appeal(order_id, handle, reason)


def _appeal(order_id: str, handle: str, reason: str) -> dict:
    with store.lock:
        order = store.get_order(order_id)
    who = order["buyer_id"] if handle == order["buyer_handle"] else order["seller_id"]

    def apply(order: dict) -> None:
        claim = _claim_of(order)
        claim.update(status="En apelación", appealed_by=handle, appeal_reason=reason)
        _enter(order, APPEALED)
        _tell_both(order, "claim", "El reclamo está en apelación", "Otra persona del equipo lo revisará.", f"/reclamo/{claim['id']}")
        store.add_audit(handle, "Apelación enviada", claim["id"], reason)

    return _step(order_id, (DECIDED,), "appeal", {"handle": handle, "reason": reason},
                 lambda s, o: s.appeal(o, who), apply, "Este reclamo no se puede apelar ahora.")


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
    return _step(order_id, (DECIDED,), "execute", {}, lambda s, o: s.execute_decision(o), _apply_outcome, "Este reclamo no espera un pago.")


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

    args = {"outcome": outcome, "explanation": explanation, "member": member, "arbiter": arbiter}
    return _step(order_id, (APPEALED,), "decide_appeal", args, lambda s, o: s.decide_appeal(o, outcome, arbiter), apply,
                 "Este reclamo no está en apelación.")


# How to finish a step whose answer got lost (its args are saved with the order).
REPEAT: dict[str, Callable[..., dict]] = {
    "pay": pay, "release": release_by_buyer, "refund": refund_by_seller, "cancel_late": _cancel_late, "claim": open_claim,
    "decide": decide, "appeal": _appeal, "decide_appeal": decide_appeal, "execute": execute_decision,
}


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
                    _back_on_sale(product)
                    freed = True
        if freed:
            store.save()

    for order in orders:
        claim = claims.get(order.get("claim_id") or "")
        try:
            if order.get("pending"):
                with _order_locks[order["id"]]:
                    _finish_pending(order["id"])
            elif order["state"] == WAITING and t > order["qr_expires_ts"]:
                expire(order["id"])
            elif order["state"] == CLAIMED and claim["status"] == "Esperando al vendedor" and t > claim["answer_deadline_ts"]:
                decide(order["id"], {"kind": "refund", "buyer_bob": 0.0},
                       "El vendedor no respondió a tiempo.", AUTOMATIC, "team:3")
            elif order["state"] == DECIDED and t > order["appeal_deadline_ts"] + CLOCK_MARGIN:
                execute_decision(order["id"])
        except (HTTPException, SettlementRefused, SettlementUnavailable):
            continue  # someone got there first, or the payment did not answer: next round
