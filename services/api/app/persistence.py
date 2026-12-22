"""Where the data is kept: files on this machine, or a Postgres database when DATABASE_URL is set.

Free hosting erases its disk on every restart, so the hosted site needs the database to
remember accounts and orders. Everything lives in one document plus a table of pictures:
enough for a small launch, and simple to read.
"""

from __future__ import annotations

import json
import os
import re
import threading
from pathlib import Path
from typing import Any, Protocol

IMAGE_ID = re.compile(r"^[0-9a-f]{32}$")


class StorageUnavailable(RuntimeError):
    """The database does not answer."""


class Backend(Protocol):
    durable: bool

    def read(self) -> dict[str, Any] | None: ...
    def write(self, doc: str) -> None: ...  # the data as JSON text
    def put_image(self, image_id: str, content: bytes) -> None: ...
    def get_image(self, image_id: str) -> bytes | None: ...


class FileBackend:
    durable = False

    def __init__(self, state_path: Path):
        self.state_path = state_path
        self.images_dir = state_path.parent / "images"

    def read(self) -> dict[str, Any] | None:
        if not self.state_path.exists():
            return None
        return json.loads(self.state_path.read_text(encoding="utf-8"))

    def write(self, doc: str) -> None:
        self.state_path.parent.mkdir(parents=True, exist_ok=True)
        # Written aside and swapped in, so a crash never leaves half a file.
        partial = self.state_path.with_suffix(".tmp")
        partial.write_text(doc, encoding="utf-8")
        os.replace(partial, self.state_path)

    def put_image(self, image_id: str, content: bytes) -> None:
        self.images_dir.mkdir(parents=True, exist_ok=True)
        (self.images_dir / image_id).write_bytes(content)

    def get_image(self, image_id: str) -> bytes | None:
        path = self.images_dir / image_id
        return path.read_bytes() if IMAGE_ID.match(image_id) and path.is_file() else None


class PostgresBackend:
    durable = True

    def __init__(self, url: str):
        self._url = url
        self._lock = threading.Lock()
        self._conn = None
        self._run("CREATE TABLE IF NOT EXISTS tuti_state (id int PRIMARY KEY, doc jsonb NOT NULL)")
        self._run("CREATE TABLE IF NOT EXISTS tuti_images (id text PRIMARY KEY, content bytea NOT NULL)")

    def _run(self, sql: str, params: tuple = ()):
        import psycopg

        with self._lock:
            for attempt in (1, 2):
                try:
                    if self._conn is None or self._conn.closed:
                        self._conn = psycopg.connect(self._url, autocommit=True, connect_timeout=15)
                    cur = self._conn.execute(sql, params)
                    return cur.fetchone() if cur.description else None
                except psycopg.OperationalError as exc:
                    # Free databases close idle connections: open a new one and try once more.
                    self._conn = None
                    if attempt == 2:
                        raise StorageUnavailable("Tuti no pudo guardar en este momento. Vuelve a intentarlo en un minuto.") from exc

    def read(self) -> dict[str, Any] | None:
        row = self._run("SELECT doc FROM tuti_state WHERE id = 1")
        return row[0] if row else None

    def write(self, doc: str) -> None:
        self._run(
            "INSERT INTO tuti_state (id, doc) VALUES (1, %s::jsonb) ON CONFLICT (id) DO UPDATE SET doc = excluded.doc",
            (doc,),
        )

    def put_image(self, image_id: str, content: bytes) -> None:
        self._run("INSERT INTO tuti_images (id, content) VALUES (%s, %s) ON CONFLICT (id) DO NOTHING", (image_id, content))

    def get_image(self, image_id: str) -> bytes | None:
        row = self._run("SELECT content FROM tuti_images WHERE id = %s", (image_id,))
        return bytes(row[0]) if row else None


def build_backend(state_path: Path) -> Backend:
    url = os.environ.get("DATABASE_URL", "").strip()
    return PostgresBackend(url) if url else FileBackend(state_path)
