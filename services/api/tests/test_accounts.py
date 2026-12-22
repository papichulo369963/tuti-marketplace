"""Cuentas: crear, entrar, no entrar, y que cada uno vea solo lo suyo."""

from app.security import make_token, read_token
from tests.conftest import Person, http, register


def login(phone: str, pin: str):
    return http.post("/api/auth/login", json={"phone": phone, "pin": pin})


def test_register_then_login_and_edit(buyer):
    assert buyer.handle == "@carla.suarez"
    assert login("+591 7001 1111", "274913").status_code == 200
    assert login("70011111", "000001").status_code == 400
    me = buyer.patch("/auth/me", {"name": "Carla S. Roca", "zone": "Sirari"})["user"]
    assert me["name"] == "Carla S. Roca" and me["phone"] == "70011111"
    assert "pin_hash" not in me


def test_same_name_gets_another_handle_and_same_phone_is_refused(buyer):
    assert register("70033333", "Carla Suárez").handle == "@carla.suarez2"
    again = http.post("/api/auth/register", json={"phone": "70011111", "pin": "274913", "name": "Otra", "zone": "Sirari"})
    assert again.status_code == 409


def test_bad_phone_and_easy_pin_are_refused():
    for phone, pin in [("1234", "274913"), ("40011111", "274913"), ("70044444", "111111"), ("70044444", "123456"), ("70044444", "12")]:
        res = http.post("/api/auth/register", json={"phone": phone, "pin": pin, "name": "Ana", "zone": "Sirari"})
        assert res.status_code == 400, (phone, pin)


def test_account_locks_after_too_many_wrong_pins(buyer):
    for _ in range(5):
        assert login("70011111", "999991").status_code == 400
    assert login("70011111", "274913").status_code == 429


def test_change_pin(buyer):
    buyer.post("/auth/change-pin", {"pin": "000009", "new_pin": "583920"}, ok=400)
    buyer.post("/auth/change-pin", {"pin": "274913", "new_pin": "583920"})
    buyer.get("/auth/me", ok=401)  # the sessions opened with the old PIN are closed
    assert login("70011111", "583920").status_code == 200


def test_many_guesses_at_once_count_too(buyer):
    from concurrent.futures import ThreadPoolExecutor

    with ThreadPoolExecutor(20) as many:
        answers = list(many.map(lambda n: login("70011111", f"9999{n:02d}").status_code, range(40)))
    assert answers.count(400) == 5 and answers.count(429) == 35


def test_sample_people_can_sign_in():
    account = http.get("/api/meta").json()["sample_accounts"][0]
    assert login(account["phone"], account["pin"]).status_code == 200


def test_sessions_cannot_be_forged_or_swapped(buyer):
    good = make_token("user", "u_x", 60)
    assert read_token(good, "user") == "u_x"
    assert read_token(good, "team") is None
    assert read_token(good[:-2] + "AA", "user") is None
    assert read_token(make_token("user", "u_x", -1), "user") is None
    for bad in ("", "a.b", "....", "ñ.ñ"):
        assert read_token(bad, "user") is None
    # A person's session does not open the team panel, and the other way round.
    buyer.get("/admin/orders", ok=401)
    Person(make_token("team", "ana", 60)).get("/auth/me", ok=401)


def test_private_things_need_a_session():
    for path in ("/auth/me", "/orders", "/threads", "/notifications", "/products/saved/list", "/admin/overview"):
        assert http.get(f"/api{path}").status_code == 401, path


def test_nobody_sees_a_phone_in_a_public_profile(buyer):
    body = http.get(f"/api/auth/users/{buyer.handle}").text
    assert "70011111" not in body and "pin" not in body
