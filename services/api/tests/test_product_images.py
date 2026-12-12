"""The phone app loads product pictures from the server at /products/..."""

from fastapi.testclient import TestClient

from app.main import app


def test_product_image_is_served():
    client = TestClient(app)
    res = client.get("/products/p1.svg")
    assert res.status_code == 200
    assert "svg" in res.headers["content-type"]
