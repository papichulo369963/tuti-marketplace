"""Punto de entrada FastAPI para TUTI."""

from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.routers import admin, auth, chat, claims, orders, products, wallet
from app.store import store

app = FastAPI(
    title="TUTI API",
    description="Tu tiendita de confianza · Marketplace en Bolivia con Pago protegido.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        # Phone app (apps/mobile) running in the browser with Expo
        "http://localhost:8081",
        "http://127.0.0.1:8081",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(products.router)
app.include_router(chat.router)
app.include_router(orders.router)
app.include_router(claims.router)
app.include_router(wallet.router)
app.include_router(admin.router)

# Product pictures for the phone app (same files the web uses).
PRODUCT_IMAGES = Path(__file__).resolve().parents[3] / "frontend" / "public" / "products"
if PRODUCT_IMAGES.is_dir():
    app.mount("/products", StaticFiles(directory=PRODUCT_IMAGES), name="products")


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "app": "TUTI", "city": store.data.get("meta", {}).get("city")}


@app.post("/api/dev/reset")
def dev_reset() -> dict:
    store.reset()
    return {"ok": True, "message": "Estado demo reiniciado desde tuti_seed.json"}
