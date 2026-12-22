"""Avisos de cada persona."""

from fastapi import APIRouter, Depends

from app.security import current_user
from app.store import locked, store

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


@router.get("")
@locked
def list_notifications(me: str = Depends(current_user)) -> dict:
    return {"notifications": [n for n in store.data["notifications"] if n["user"] == me]}


@router.post("/read-all")
@locked
def read_all(me: str = Depends(current_user)) -> dict:
    for n in store.data["notifications"]:
        if n["user"] == me:
            n["read"] = True
    store.save()
    return {"ok": True}
