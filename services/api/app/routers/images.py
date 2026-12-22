"""Fotos de productos y pruebas de reclamos."""

import base64
import binascii
import io
import secrets

from fastapi import APIRouter, Depends, HTTPException, Response
from PIL import Image, ImageOps, UnidentifiedImageError
from pydantic import Field

from app.requests import Request
from app.security import current_user
from app.store import store

router = APIRouter(prefix="/api/images", tags=["images"])

MAX_BYTES = 12_000_000
MAX_SIDE = 1280
Image.MAX_IMAGE_PIXELS = 60_000_000

PREFIX = "/api/images/"


class UploadRequest(Request):
    data: str = Field(..., max_length=MAX_BYTES * 4 // 3 + 100)


@router.post("")
def upload(payload: UploadRequest, me: str = Depends(current_user)) -> dict:
    """Redraws the photo smaller. That also drops what phones hide inside it (place, date, model)."""
    try:
        raw = base64.b64decode(payload.data.partition("base64,")[2] or payload.data, validate=True)
        photo = Image.open(io.BytesIO(raw), formats=("JPEG", "PNG", "WEBP"))
        photo.draft("RGB", (MAX_SIDE, MAX_SIDE))  # reads a big JPEG already reduced: much less memory
        photo = ImageOps.exif_transpose(photo).convert("RGB")
    except (binascii.Error, UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError) as exc:
        raise HTTPException(status_code=400, detail="No pudimos leer esa foto. Prueba con otra.") from exc
    photo.thumbnail((MAX_SIDE, MAX_SIDE))
    out = io.BytesIO()
    photo.save(out, "JPEG", quality=80)
    image_id = secrets.token_hex(16)
    store.backend.put_image(image_id, out.getvalue())
    return {"url": PREFIX + image_id}


@router.get("/{image_id}")
def get_image(image_id: str) -> Response:
    content = store.backend.get_image(image_id)
    if content is None:
        raise HTTPException(status_code=404, detail="Foto no encontrada")
    return Response(content, media_type="image/jpeg", headers={"Cache-Control": "public, max-age=31536000, immutable"})


def check_uploaded(urls: list[str]) -> list[str]:
    """Only photos uploaded to Tuti can be attached."""
    for url in urls:
        if not url.startswith(PREFIX) or not all(c in "0123456789abcdef" for c in url[len(PREFIX):]):
            raise HTTPException(status_code=400, detail="Vuelve a subir las fotos.")
    return urls
