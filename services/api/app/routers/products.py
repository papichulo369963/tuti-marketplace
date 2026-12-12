"""Rutas de catálogo, Descubrir, detalle, publicación y guardados."""

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

from app.domain.money import calculate_order_amounts
from app.store import contains_contact_info, store

router = APIRouter(prefix="/api/products", tags=["products"])


class DefectItem(BaseModel):
    note: str = Field(..., min_length=3)
    image: str = "/products/p1-defecto.svg"


class CreateProductRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=60)
    category: str
    subcategory: str = "General"
    condition: str
    price_bob: float
    zone: str
    delivery_en_mano: bool = True
    delivery_envio: bool = False
    shipping_bob: float = 0
    accepts_offers: bool = True
    description: str = Field(..., min_length=10, max_length=1000)
    defects: list[DefectItem] = []
    images: list[str] = []


class UpdateProductRequest(BaseModel):
    status: str | None = None
    price_bob: float | None = None
    title: str | None = None


def _enrich_product(p: dict) -> dict:
    seller = store.get_user(p["seller_handle"]) or {}
    saved_ids = set(store.data.get("saved_product_ids", []))
    amounts = calculate_order_amounts(p["price_bob"], p.get("shipping_bob", 0))
    return {
        **p,
        "saved": p["id"] in saved_ids,
        "buyer_total_en_mano_bob": calculate_order_amounts(p["price_bob"], 0)["buyer_pays_bob"],
        "buyer_fee_bob": amounts["buyer_fee_bob"],
        "seller_gets_en_mano_bob": calculate_order_amounts(p["price_bob"], 0)["seller_gets_bob"],
        "seller": {
            "handle": seller.get("handle", p["seller_handle"]),
            "name": seller.get("name", p["seller_handle"]),
            "short_name": seller.get("short_name", p["seller_handle"]),
            "verified": seller.get("verified", True),
            "seller_tier": seller.get("seller_tier", "Vendedor Nuevo"),
            "rating": seller.get("rating", 4.8),
            "sales_count": seller.get("sales_count", 1),
            "response_time": seller.get("response_time", "~1 h"),
            "member_since": seller.get("member_since", "ago 2026"),
            "zone": seller.get("zone", p["zone"]),
        },
    }


@router.get("")
def list_products(
    q: str = "",
    category: str = "",
    condition: str = "",
    zone: str = "",
    delivery: str = "",
    accepts_offers: bool | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    sort: str = "relevantes",
    include_sold: bool = False,
) -> dict:
    items = list(store.data.get("products", []))
    if not include_sold:
        items = [p for p in items if p["status"] in ("Activo", "Reservado")]

    if q.strip():
        ql = q.strip().lower()
        items = [p for p in items if ql in p["title"].lower() or ql in p["category"].lower() or ql in p["zone"].lower()]
    if category and category != "Todas":
        items = [p for p in items if p["category"] == category]
    if condition:
        items = [p for p in items if condition.lower() in p["condition"].lower()]
    if zone:
        items = [p for p in items if p["zone"].lower() == zone.lower()]
    if delivery == "en_mano":
        items = [p for p in items if p.get("delivery_en_mano")]
    elif delivery == "envio":
        items = [p for p in items if p.get("delivery_envio")]
    if accepts_offers is True:
        items = [p for p in items if p.get("accepts_offers")]
    if min_price is not None:
        items = [p for p in items if p["price_bob"] >= min_price]
    if max_price is not None:
        items = [p for p in items if p["price_bob"] <= max_price]

    if sort == "precio_asc":
        items.sort(key=lambda x: x["price_bob"])
    elif sort == "precio_desc":
        items.sort(key=lambda x: x["price_bob"], reverse=True)
    elif sort == "cercanos":
        items.sort(key=lambda x: x.get("distance_km", 5.0))
    else:
        items.sort(key=lambda x: (0 if x["status"] == "Activo" else 1, -x.get("views", 0)))

    return {
        "products": [_enrich_product(p) for p in items],
        "total": len(items),
        "categories": store.data.get("categories", []),
        "zones": store.data.get("zones_scz", []),
    }


@router.get("/discover")
def discover_feed(category: str = Query(default="Para ti")) -> dict:
    # Orden del demo según Spec 10 · 2.1: P1, P7, P9, P12, P2 + otros activos
    priority_order = ["P1", "P7", "P9", "P12", "P6", "P8", "P10", "P11", "P14", "P15", "P17", "P18"]
    by_id = {p["id"]: p for p in store.data.get("products", [])}
    ordered = [by_id[pid] for pid in priority_order if pid in by_id and by_id[pid]["status"] in ("Activo", "Reservado")]
    seen = {p["id"] for p in ordered}
    for p in store.data.get("products", []):
        if p["id"] not in seen and p["status"] in ("Activo", "Reservado"):
            ordered.append(p)
    if category and category != "Para ti":
        ordered = [p for p in ordered if p["category"] == category]
    return {"items": [_enrich_product(p) for p in ordered]}


@router.get("/saved/list")
def list_saved() -> dict:
    saved_ids = store.data.get("saved_product_ids", [])
    items = []
    for pid in saved_ids:
        p = store.get_product(pid)
        if p:
            items.append(_enrich_product(p))
    return {
        "products": items,
        "price_alerts": store.data.get("price_alerts", []),
    }


@router.get("/mine/list")
def list_my_products() -> dict:
    """Anuncios de la persona que entró, también los vendidos (pantalla Vender)."""
    handle = store.get_current_user()["handle"]
    order = {"Activo": 0, "Reservado": 1, "Vendido": 2}
    items = [p for p in store.data.get("products", []) if p["seller_handle"] == handle]
    items.sort(key=lambda p: order.get(p["status"], 3))
    return {"products": [_enrich_product(p) for p in items]}


@router.get("/{product_id}")
def get_product(product_id: str) -> dict:
    p = store.get_product(product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    enriched = _enrich_product(p)
    seller_items = [
        _enrich_product(x)
        for x in store.data.get("products", [])
        if x["seller_handle"] == p["seller_handle"] and x["id"] != p["id"] and x["status"] == "Activo"
    ][:4]
    similar = [
        _enrich_product(x)
        for x in store.data.get("products", [])
        if x["category"] == p["category"] and x["id"] != p["id"] and x["status"] == "Activo"
    ][:4]
    return {
        "product": enriched,
        "seller_items": seller_items,
        "similar_items": similar,
    }


@router.post("")
def create_product(payload: CreateProductRequest) -> dict:
    meta = store.data["meta"]
    if payload.price_bob < meta["price_min_bob"] or payload.price_bob > meta["price_max_bob"]:
        raise HTTPException(
            status_code=400,
            detail=f"El precio permitido en TUTI es entre Bs {meta['price_min_bob']} y Bs {meta['price_max_bob']}.",
        )
    if contains_contact_info(payload.title) or contains_contact_info(payload.description):
        raise HTTPException(
            status_code=400,
            detail="Por seguridad, el título y la descripción no pueden incluir teléfonos, enlaces ni correos.",
        )
    if "usado" in payload.condition.lower() or "repuesto" in payload.condition.lower():
        if not payload.defects:
            raise HTTPException(
                status_code=400,
                detail="Si el producto es usado o para repuesto, declara al menos 1 defecto o desgaste.",
            )
    if not payload.delivery_en_mano and not payload.delivery_envio:
        raise HTTPException(status_code=400, detail="Selecciona al menos una forma de entrega.")

    new_id = f"P{len(store.data['products']) + 1}"
    user = store.get_current_user()
    imgs = payload.images if payload.images else ["/products/p5.svg", "/products/p5-2.svg", "/products/p5-3.svg"]
    new_product = {
        "id": new_id,
        "title": payload.title.strip(),
        "category": payload.category,
        "subcategory": payload.subcategory,
        "condition": payload.condition,
        "price_bob": float(payload.price_bob),
        "seller_handle": user["handle"],
        "zone": payload.zone,
        "distance_km": 0.5,
        "delivery_en_mano": payload.delivery_en_mano,
        "delivery_envio": payload.delivery_envio,
        "shipping_bob": float(payload.shipping_bob if payload.delivery_envio else 0),
        "accepts_offers": payload.accepts_offers,
        "status": "Activo",
        "views": 1,
        "saves": 0,
        "published_ago": "recién publicado",
        "description": payload.description.strip(),
        "specs": {"Estado": payload.condition, "Zona": payload.zone},
        "defects": [d.model_dump() for d in payload.defects],
        "images": imgs,
    }
    store.data["products"].insert(0, new_product)
    store.save()
    return {"ok": True, "product": _enrich_product(new_product)}


@router.patch("/{product_id}")
def update_product(product_id: str, payload: UpdateProductRequest) -> dict:
    p = store.get_product(product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    if payload.status:
        p["status"] = payload.status
    if payload.price_bob is not None:
        p["price_bob"] = float(payload.price_bob)
    if payload.title:
        p["title"] = payload.title.strip()
    store.save()
    return {"ok": True, "product": _enrich_product(p)}


@router.post("/{product_id}/toggle-save")
def toggle_save(product_id: str) -> dict:
    p = store.get_product(product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    saved = store.data.setdefault("saved_product_ids", [])
    if product_id in saved:
        saved.remove(product_id)
        is_saved = False
    else:
        saved.append(product_id)
        is_saved = True
    store.save()
    return {"ok": True, "saved": is_saved, "saved_product_ids": saved}


@router.post("/{product_id}/report")
def report_product(product_id: str, reason: str = "Otro", detail: str = "") -> dict:
    p = store.get_product(product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    store.add_audit(store.get_current_user()["handle"], "Reporte de publicación", product_id, f"{reason}: {detail}")
    store.save()
    return {"ok": True, "message": "Gracias. Lo revisaremos."}
