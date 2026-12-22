"""Anuncios: publicar, buscar, editar, guardar y reportar."""

from tests.conftest import http, publish


def test_publish_with_real_photos(seller):
    p = publish(seller)
    assert p["mine"] and p["status"] == "Activo"
    photo = http.get(p["images"][0])
    assert photo.status_code == 200 and photo.content[:2] == b"\xff\xd8"  # redrawn as JPEG
    assert seller.get("/products/mine/list")["products"][0]["id"] == p["id"]


def test_listing_rules(seller):
    good = publish(seller)
    body = {"title": "Mesa", "category": "Hogar", "condition": "Nuevo", "price_bob": 100, "zone": "Sirari",
            "description": "Mesa de madera firme.", "images": good["images"]}
    for change in ({"price_bob": 501}, {"price_bob": 5}, {"category": "Nada"}, {"zone": "La Luna"}, {"images": good["images"][:1]},
                   {"images": ["https://malo.com/x.jpg"] * 3}, {"images": ["/api/images/"] * 3}, {"images": ["/api/images/" + "a" * 32] * 3}, {"description": "Escríbeme al 70000001 por favor"},
                   {"condition": "Usado · buen estado"}):
        seller.post("/products", body | change, ok=400)


def test_a_file_that_is_not_a_photo_is_refused(seller):
    seller.post("/images", {"data": "aG9sYQ=="}, ok=400)


def test_search_ignores_accents_and_filters(seller):
    publish(seller)
    found = http.get("/api/products", params={"q": "audifonos jbl", "category": "Audio", "max_price": 300}).json()["products"]
    assert found and all(p["category"] == "Audio" and p["price_bob"] <= 300 for p in found)
    cheap_first = [p["price_bob"] for p in http.get("/api/products", params={"sort": "precio_asc"}).json()["products"]]
    assert cheap_first == sorted(cheap_first)


def test_only_the_owner_edits_and_paused_is_hidden(seller, buyer):
    p = publish(seller)
    buyer.patch(f"/products/{p['id']}", {"price_bob": 20}, ok=403)
    assert seller.patch(f"/products/{p['id']}", {"price_bob": 250, "status": "Pausado"})["product"]["price_bob"] == 250
    buyer.get(f"/products/{p['id']}", ok=404)
    seller.patch(f"/products/{p['id']}", {"status": "Eliminado"})
    seller.get(f"/products/{p['id']}", ok=404)


def test_saved_belongs_to_each_person(seller, buyer):
    p = publish(seller)
    assert buyer.post(f"/products/{p['id']}/save")["saved"] is True
    assert [x["id"] for x in buyer.get("/products/saved/list")["products"]] == [p["id"]]
    assert seller.get("/products/saved/list")["products"] == []


def test_the_team_takes_down_a_reported_listing(seller, buyer):
    from tests.conftest import team

    p = publish(seller)
    buyer.post(f"/products/{p['id']}/report", {"reason": "Es una copia"})
    ana = team("ana")
    assert ana.get("/admin/listings")["products"][0]["reports"] == ["Es una copia"]
    ana.post(f"/admin/listings/{p['id']}/take-down")
    buyer.get(f"/products/{p['id']}", ok=404)
    assert ana.get("/admin/overview")["reports_open"] == 0
