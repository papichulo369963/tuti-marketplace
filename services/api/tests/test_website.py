"""El servidor entrega también la página web, sin dejar salir otros archivos."""

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.website import add_website


def test_website(tmp_path, monkeypatch):
    for name, text in {"app/index.html": "la app", "app/_expo/a.js": "js", "conoce/index.html": "presentación"}.items():
        (tmp_path / name).parent.mkdir(parents=True, exist_ok=True)
        (tmp_path / name).write_text(text)
    (tmp_path / "secreto.txt").write_text("no")
    monkeypatch.setenv("TUTI_STATIC_ROOT", str(tmp_path))
    site = FastAPI()
    add_website(site)
    web = TestClient(site)

    assert web.get("/").text == web.get("/producto/P1").text == "la app"
    assert "immutable" in web.get("/_expo/a.js").headers["cache-control"]
    assert web.get("/conoce").text == "presentación"
    assert web.get("/api/nada").status_code == 404
    assert web.get("/..%2fsecreto.txt").text == "la app"
    assert web.get("/conoce/..%2f..%2fsecreto.txt").status_code == 404
