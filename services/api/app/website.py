"""El sitio web: la app en su versión de navegador en / y la página de presentación en /conoce/.

The files are made when the container is built (Dockerfile) and TUTI_STATIC_ROOT says where they
are. Without that folder (a developer's computer, the tests) the server only answers /api."""

import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse, RedirectResponse

FOREVER = "public, max-age=31536000, immutable"


def _find(root: Path, path: str) -> Path | None:
    """The file for an address, or None. Never leaves root."""
    target = (root / path).resolve()
    if not target.is_relative_to(root):
        return None
    return next((f for f in (target, target / "index.html") if f.is_file()), None)


def add_website(app: FastAPI) -> None:
    folder = os.environ.get("TUTI_STATIC_ROOT")
    if not folder:
        return
    app_files, landing = Path(folder).resolve() / "app", Path(folder).resolve() / "conoce"

    @app.get("/conoce", include_in_schema=False)
    def landing_home() -> RedirectResponse:
        return RedirectResponse("/conoce/")

    @app.api_route("/conoce/{path:path}", methods=["GET", "HEAD"], include_in_schema=False)
    def landing_file(path: str) -> FileResponse:
        file = _find(landing, path)
        if not file:
            raise HTTPException(status_code=404, detail="Página no encontrada")
        return FileResponse(file, headers={"Cache-Control": "no-cache"})

    @app.api_route("/{path:path}", methods=["GET", "HEAD"], include_in_schema=False)
    def app_file(path: str) -> FileResponse:
        if path == "api" or path.startswith("api/"):
            raise HTTPException(status_code=404, detail="No encontrado")
        # An address without a file (/producto/P1) opens the app, which shows the right screen.
        file = _find(app_files, path) or app_files / "index.html"
        # Expo names these files after their content, so they never change.
        cache = FOREVER if "_expo" in file.parts else "no-cache"
        return FileResponse(file, headers={"Cache-Control": cache})
