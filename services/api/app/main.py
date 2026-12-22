"""Punto de entrada del servidor de Tuti (FastAPI)."""

import asyncio
import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.concurrency import run_in_threadpool
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.domain.order_flow import run_deadlines
from app.domain.settlement import SettlementRefused, SettlementUnavailable, settlement
from app.persistence import StorageUnavailable
from app.routers import admin, auth, chat, claims, images, meta, notifications, orders, products, site_update
from app.website import add_website

log = logging.getLogger("tuti")
DEADLINES_EVERY_SECONDS = 20


async def _keep_time() -> None:
    """Gets the protected payment ready and acts on missed deadlines while the server is on."""
    while True:
        try:
            await run_in_threadpool(settlement.prepare)
            await run_in_threadpool(run_deadlines)
        except Exception:
            log.exception("deadlines round failed")
        await asyncio.sleep(DEADLINES_EVERY_SECONDS)


@asynccontextmanager
async def lifespan(_: FastAPI):
    task = asyncio.create_task(_keep_time())
    yield
    task.cancel()


app = FastAPI(title="Tuti API", description="Tu tiendita de confianza · Compra y vende en Bolivia con Pago protegido.",
              version="2.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    # The app running with Expo on a developer's computer. The website uses the same address as the server.
    allow_origins=["http://localhost:8081", "http://127.0.0.1:8081"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(SettlementRefused)
async def refused(_: Request, exc: SettlementRefused) -> JSONResponse:
    return JSONResponse(status_code=409, content={"detail": str(exc)})


@app.exception_handler(StorageUnavailable)
@app.exception_handler(SettlementUnavailable)
async def unavailable(_: Request, exc: Exception) -> JSONResponse:
    return JSONResponse(status_code=503, content={"detail": str(exc)})


@app.exception_handler(RequestValidationError)
async def invalid(_: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(status_code=422, content={"detail": "Revisa los datos: falta algo o es demasiado corto o largo."})


for part in (meta, auth, products, images, chat, orders, claims, notifications, admin, site_update):
    app.include_router(part.router)

# Drawings of the sample listings.
SAMPLE_IMAGES = Path(__file__).resolve().parents[3] / "data" / "seed" / "products"
app.mount("/products", StaticFiles(directory=SAMPLE_IMAGES), name="products")

add_website(app)  # last: it answers every address nobody else did
