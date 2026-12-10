"""Backend ringan TemanBicara menggunakan Flask.

Data refleksi dan suasana hati TIDAK dikirim ke backend; semuanya tetap lokal
pada browser pengguna. Backend hanya menyediakan prompt refleksi umum.
"""
from __future__ import annotations

import sqlite3
from datetime import date
from pathlib import Path

from flask import Flask, abort, jsonify, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "data" / "temanbicara.db"

app = Flask(__name__, static_folder=None)

PROMPTS = [
    "Hal kecil apa yang sudah kamu lakukan dengan baik hari ini?",
    "Apa satu hal yang ingin kamu pahami lebih baik tentang dirimu?",
    "Siapa orang yang membuat harimu terasa lebih baik, dan mengapa?",
    "Apa satu hal sederhana yang ingin kamu coba besok?",
    "Kapan terakhir kali kamu merasa bangga pada usahamu sendiri?",
    "Apa hal yang ingin kamu apresiasi dari dirimu minggu ini?",
    "Apa yang bisa kamu lakukan ketika membutuhkan waktu untuk beristirahat?",
    "Hal apa yang ingin kamu komunikasikan dengan lebih baik kepada orang lain?",
]


_db_initialized = False


def init_database() -> None:
    """Menyimpan bank pertanyaan umum, bukan data pribadi pengguna."""
    global _db_initialized
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH) as connection:
        connection.execute(
            """CREATE TABLE IF NOT EXISTS reflection_prompts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                prompt TEXT NOT NULL UNIQUE
            )"""
        )
        connection.executemany(
            "INSERT OR IGNORE INTO reflection_prompts(prompt) VALUES (?)",
            [(prompt,) for prompt in PROMPTS],
        )
    _db_initialized = True


def _ensure_database() -> None:
    if not _db_initialized or not DB_PATH.exists():
        init_database()


def _load_prompts() -> list[str]:
    _ensure_database()
    with sqlite3.connect(DB_PATH) as connection:
        rows = connection.execute(
            "SELECT prompt FROM reflection_prompts ORDER BY id"
        ).fetchall()
    return [row[0] for row in rows] if rows else list(PROMPTS)


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "app": "TemanBicara", "backend": "Flask"})


@app.get("/api/prompt")
def daily_prompt():
    """Pilih pertanyaan berdasarkan tanggal agar konsisten sepanjang hari."""
    prompts = _load_prompts()
    index = date.today().toordinal() % len(prompts)
    return jsonify({"prompt": prompts[index], "date": date.today().isoformat()})


@app.get("/api/prompts")
def all_prompts():
    """Mengembalikan seluruh bank pertanyaan refleksi umum."""
    prompts = _load_prompts()
    return jsonify({"prompts": prompts, "count": len(prompts)})


@app.get("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")


@app.after_request
def add_security_headers(response):
    """Header keamanan dasar untuk penggunaan lokal/sekolah."""
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    return response


@app.get("/<path:requested_path>")
def serve_project_file(requested_path: str):
    # Jangan publikasikan source backend, database, file tersembunyi,
    # tes internal, atau dokumen internal seperti README dan requirements.
    blocked_parts = {"data", "docs", ".venv", ".git", "__pycache__", "tests"}
    parts = Path(requested_path).parts
    if any(part.lower() in blocked_parts or part.startswith(".") for part in parts):
        abort(404)
    blocked_suffixes = {
        ".py", ".pyc", ".db", ".db-wal", ".db-shm", ".db-journal",
        ".sqlite", ".sqlite3", ".sh", ".bat", ".md", ".txt", ".gs",
        ".env", ".ini", ".cfg", ".toml", ".log", ".lock",
    }
    if Path(requested_path).suffix.lower() in blocked_suffixes:
        abort(404)
    # send_from_directory mencegah path traversal di luar folder project.
    return send_from_directory(BASE_DIR, requested_path)


if __name__ == "__main__":
    init_database()
    print("TemanBicara berjalan di http://127.0.0.1:5000")
    app.run(host="127.0.0.1", port=5000, debug=False)
