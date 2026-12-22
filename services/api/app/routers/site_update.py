"""El sitio publicado se actualiza solo: GitHub avisa después de cada cambio aprobado en main.

Render does not redeploy by itself a site made from a public repository address. It gives a
private link that starts an update. That link stays in Render (TUTI_DEPLOY_HOOK), so GitHub does
not need to know it: it only says "check for changes" here. Anyone may call this. It is harmless,
because an update starts only when main really has a newer version, once per version.
"""

import logging
import os
import re
import threading

import httpx
from fastapi import APIRouter

router = APIRouter(prefix="/api/site", tags=["site"])
log = logging.getLogger("tuti.site")

# The list of branches that git itself reads; unlike GitHub's API it needs no account.
BRANCHES = "https://github.com/papichulo369963/tuti-marketplace.git/info/refs?service=git-upload-pack"
_lock = threading.Lock()
_requested = ""


def running_version() -> str:
    return os.environ.get("RENDER_GIT_COMMIT", "")


def _newest_version() -> str:
    text = httpx.get(BRANCHES, timeout=15, follow_redirects=True).raise_for_status().text
    found = re.search(r"([0-9a-f]{40}) refs/heads/main\n", text)
    return found.group(1) if found else ""


@router.get("/version")
def version() -> dict:
    return {"version": running_version()}


@router.post("/update")
def update() -> dict:
    """state: off (no link configured), current, already_requested, requested or failed."""
    global _requested
    hook, running = os.environ.get("TUTI_DEPLOY_HOOK", "").strip(), running_version()
    if not hook or not running:
        return {"state": "off"}
    with _lock:
        try:
            newest = _newest_version()
            if not newest or newest == running:
                return {"state": "current"}
            if newest == _requested:
                return {"state": "already_requested"}
            httpx.post(hook, timeout=30).raise_for_status()
        except httpx.HTTPError as exc:
            # Only the kind of error: the full text would write the private link in the log.
            log.warning("site update failed: %s", type(exc).__name__)
            return {"state": "failed"}
        _requested = newest
        return {"state": "requested"}
