"""El aviso de GitHub solo actualiza el sitio cuando main tiene una versión nueva."""

import httpx
import pytest

from app.routers import site_update

OLD, NEW = "a" * 40, "b" * 40
HOOK = "https://hook.test/private"


@pytest.fixture
def hosted(monkeypatch):
    calls = []
    monkeypatch.setenv("TUTI_DEPLOY_HOOK", HOOK)
    monkeypatch.setenv("RENDER_GIT_COMMIT", OLD)
    monkeypatch.setattr(site_update, "_requested", "")
    monkeypatch.setattr(site_update, "_newest_version", lambda: NEW)

    def post(url, **_):
        calls.append(url)
        return httpx.Response(200, request=httpx.Request("POST", url))

    monkeypatch.setattr(site_update.httpx, "post", post)
    return calls


def test_updates_once_per_version(hosted):
    assert site_update.update() == {"state": "requested"}
    assert site_update.update() == {"state": "already_requested"}
    assert hosted == [HOOK]


def test_nothing_to_do(hosted, monkeypatch):
    monkeypatch.setattr(site_update, "_newest_version", lambda: OLD)
    assert site_update.update() == {"state": "current"}
    monkeypatch.delenv("TUTI_DEPLOY_HOOK")
    assert site_update.update() == {"state": "off"}
    assert hosted == []


def test_failure_does_not_show_the_private_link(hosted, monkeypatch, caplog):
    def refuse(url, **_):
        return httpx.Response(500, request=httpx.Request("POST", url))

    monkeypatch.setattr(site_update.httpx, "post", refuse)
    assert site_update.update() == {"state": "failed"}
    assert HOOK not in caplog.text


def test_reads_main_from_git(monkeypatch):
    answer = f"001e# service=git-upload-pack\n0000003d{OLD} refs/heads/other\n003d{NEW} refs/heads/main\n0000"
    monkeypatch.setattr(site_update.httpx, "get",
                        lambda url, **_: httpx.Response(200, text=answer, request=httpx.Request("GET", url)))
    assert site_update._newest_version() == NEW
