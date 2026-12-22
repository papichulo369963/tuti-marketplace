"""Anuncios: descubrir, buscar, ver, publicar, editar, guardar y reportar."""

import time
import unicodedata

from fastapi import APIRouter, Depends, HTTPException
from pydantic import Field

from app.domain import rules
from app.domain.accounts import public_of
from app.domain.money import calculate_order_amounts, format_bs_card
from app.requests import Request
from app.routers.images import check_uploaded
from app.security import active_user, current_user, optional_user
from app.store import contains_contact_info, locked, new_id, store

router = APIRouter(prefix="/api/products", tags=["products"])

VISIBLE = ("Activo", "Reservado")
CONDITIONS = ("Nuevo", "Usado · como nuevo", "Usado · buen estado", "Para repuesto")


class ListingRequest(Request):
    title: str = Field(..., min_length=3, max_length=60)
    category: str
    condition: str
    price_bob: float
    zone: str
    accepts_offers: bool = True
    description: str = Field(..., min_length=10, max_length=1000)
    defect: str = Field(default="", max_length=300)
    images: list[str]


class EditListingRequest(Request):
    title: str | None = Field(default=None, min_length=3, max_length=60)
    price_bob: float | None = None
    description: str | None = Field(default=None, min_length=10, max_length=1000)
    accepts_offers: bool | None = None
    # "Activo" shows it, "Pausado" hides it, "Eliminado" takes it down for good.
    status: str | None = Field(default=None, pattern="^(Activo|Pausado|Eliminado)$")


class ReportRequest(Request):
    reason: str = Field(..., min_length=3, max_length=300)


def _ago(ts: int) -> str:
    minutes = max(0, int(time.time()) - ts) // 60
    if minutes < 60:
        return "recién publicado" if minutes < 5 else f"hace {minutes} min"
    if minutes < 60 * 24:
        return f"hace {minutes // 60} h"
    days = minutes // (60 * 24)
    return f"hace {days} día{'s' if days != 1 else ''}"


def product_view(p: dict, me: str | None) -> dict:
    user = store.get_user(me) if me else None
    amounts = calculate_order_amounts(p["price_bob"])
    hidden = ("reserved_for", "reserved_until_ts", "reserved_price_bob", "sample", "created_ts")
    offer_is_mine = bool(me) and p.get("reserved_for") == me
    if offer_is_mine:
        amounts = calculate_order_amounts(p["reserved_price_bob"])
    return {k: v for k, v in p.items() if k not in hidden} | {
        "saved": bool(user and p["id"] in user["saved"]),
        "mine": p["seller_handle"] == me,
        # Reserved because this person's offer was accepted: they can still buy it.
        "reserved_for_me": offer_is_mine,
        "published_ago": _ago(p["created_ts"]),
        "price_for_me_bob": amounts["price_bob"],  # the accepted offer, if there is one
        "buyer_fee_bob": amounts["buyer_fee_bob"],
        "buyer_total_bob": amounts["buyer_pays_bob"],
        "seller": public_of(p["seller_handle"]),
    }


def _must_get(product_id: str) -> dict:
    p = store.get_product(product_id)
    if not p or p["status"] == "Eliminado":
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return p


def _mine(product_id: str, me: str) -> dict:
    p = _must_get(product_id)
    if p["seller_handle"] != me:
        raise HTTPException(status_code=403, detail="Solo puedes cambiar tus anuncios.")
    return p


def _check_price(price: float) -> float:
    if not rules.PRICE_MIN_BOB <= price <= rules.PRICE_MAX_BOB:
        raise HTTPException(status_code=400, detail=f"El precio debe estar entre {format_bs_card(rules.PRICE_MIN_BOB)} "
                                                    f"y {format_bs_card(rules.PRICE_MAX_BOB)}.")
    return round(price, 2)


def _check_text(*texts: str) -> None:
    if any(contains_contact_info(t) for t in texts):
        raise HTTPException(status_code=400, detail="Por seguridad, no escribas teléfonos, enlaces ni correos.")


def _plain(text: str) -> str:
    """Without accents or capitals, so 'audifonos' finds 'Audífonos'."""
    return unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower()


@router.get("")
@locked
def list_products(q: str = "", category: str = "", condition: str = "", zone: str = "",
                  min_price: float | None = None, max_price: float | None = None,
                  sort: str = "nuevos", me: str | None = Depends(optional_user)) -> dict:
    items = [p for p in store.data["products"] if p["status"] in VISIBLE]
    for word in _plain(q).split():
        items = [p for p in items if word in _plain(f"{p['title']} {p['category']} {p['zone']} {p['description']}")]
    if category:
        items = [p for p in items if p["category"] == category]
    if condition:
        items = [p for p in items if p["condition"] == condition]
    if zone:
        items = [p for p in items if p["zone"] == zone]
    if min_price is not None:
        items = [p for p in items if p["price_bob"] >= min_price]
    if max_price is not None:
        items = [p for p in items if p["price_bob"] <= max_price]
    order = {"precio_asc": lambda p: p["price_bob"], "precio_desc": lambda p: -p["price_bob"]}
    items.sort(key=order.get(sort, lambda p: -p["created_ts"]))
    items.sort(key=lambda p: p["status"] != "Activo")  # what can be bought goes first
    return {"products": [product_view(p, me) for p in items]}


@router.get("/saved/list")
@locked
def list_saved(me: str = Depends(current_user)) -> dict:
    found = (store.get_product(pid) for pid in store.get_user(me)["saved"])
    return {"products": [product_view(p, me) for p in found if p and p["status"] in (*VISIBLE, "Vendido")]}


@router.get("/mine/list")
@locked
def list_mine(me: str = Depends(current_user)) -> dict:
    rank = {"Activo": 0, "Reservado": 1, "Pausado": 2, "Retirado": 3, "Vendido": 4}
    items = [p for p in store.data["products"] if p["seller_handle"] == me and p["status"] in rank]
    items.sort(key=lambda p: (rank[p["status"]], -p["created_ts"]))
    return {"products": [product_view(p, me) for p in items]}


@router.get("/{product_id}")
@locked
def get_product(product_id: str, me: str | None = Depends(optional_user)) -> dict:
    p = _must_get(product_id)
    if p["status"] in ("Pausado", "Retirado") and p["seller_handle"] != me:
        raise HTTPException(status_code=404, detail="Este anuncio ya no está disponible.")
    p["views"] += 1
    similar = [x for x in store.data["products"]
               if x["category"] == p["category"] and x["id"] != p["id"] and x["status"] == "Activo"][:6]
    return {"product": product_view(p, me), "similar_items": [product_view(x, me) for x in similar]}


@router.post("")
@locked
def create_product(payload: ListingRequest, me: str = Depends(active_user)) -> dict:
    title, description, defect = payload.title.strip(), payload.description.strip(), payload.defect.strip()
    if payload.category not in [c["name"] for c in store.data["categories"]]:
        raise HTTPException(status_code=400, detail="Elige una categoría.")
    if payload.zone not in store.data["zones"]:
        raise HTTPException(status_code=400, detail="Elige una zona.")
    if payload.condition not in CONDITIONS:
        raise HTTPException(status_code=400, detail="Elige el estado del producto.")
    if payload.condition != "Nuevo" and len(defect) < 3:
        raise HTTPException(status_code=400, detail="Si no es nuevo, cuenta al menos un defecto o desgaste.")
    if not rules.PHOTOS_MIN <= len(payload.images) <= rules.PHOTOS_MAX:
        raise HTTPException(status_code=400, detail=f"Agrega entre {rules.PHOTOS_MIN} y {rules.PHOTOS_MAX} fotos.")
    _check_text(title, description, defect)
    product = {
        "id": new_id("P-"), "title": title, "category": payload.category, "condition": payload.condition,
        "price_bob": _check_price(payload.price_bob), "seller_handle": me, "zone": payload.zone,
        "accepts_offers": payload.accepts_offers, "status": "Activo", "views": 0, "created_ts": int(time.time()),
        "description": description, "specs": {}, "defects": [{"note": defect}] if defect else [],
        "images": check_uploaded(payload.images),
    }
    store.data["products"].insert(0, product)
    store.save()
    return {"product": product_view(product, me)}


@router.patch("/{product_id}")
@locked
def edit_product(product_id: str, payload: EditListingRequest, me: str = Depends(active_user)) -> dict:
    p = _mine(product_id, me)
    if p["status"] not in ("Activo", "Pausado"):
        raise HTTPException(status_code=409, detail="Este anuncio ya no se puede cambiar.")
    _check_text(payload.title or "", payload.description or "")
    if payload.price_bob is not None:
        p["price_bob"] = _check_price(payload.price_bob)
    for field in ("title", "description"):
        value = getattr(payload, field)
        if value is not None:
            p[field] = value.strip()
    if payload.accepts_offers is not None:
        p["accepts_offers"] = payload.accepts_offers
    if payload.status is not None:
        p["status"] = payload.status
    store.save()
    return {"product": product_view(p, me)}


@router.post("/{product_id}/save")
@locked
def toggle_save(product_id: str, me: str = Depends(current_user)) -> dict:
    p = _must_get(product_id)
    saved = store.get_user(me)["saved"]
    if p["id"] in saved:
        saved.remove(p["id"])
    else:
        saved.insert(0, p["id"])
    store.save()
    return {"saved": p["id"] in saved}


@router.post("/{product_id}/report")
@locked
def report_product(product_id: str, payload: ReportRequest, me: str = Depends(current_user)) -> dict:
    p = _must_get(product_id)
    store.data["reports"].insert(0, {"id": new_id("rep_"), "product_id": p["id"], "by": me,
                                     "reason": payload.reason.strip(), "ts": int(time.time()), "open": True})
    store.add_audit(me, "Anuncio reportado", p["id"], payload.reason.strip())
    store.save()
    return {"ok": True}
