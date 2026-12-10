#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

if [ ! -x .venv/bin/python ]; then
  echo "Membuat virtual environment..."
  python3 -m venv .venv || {
    echo "Gagal membuat virtual environment. Pasang paket python3-venv lalu coba lagi." >&2
    exit 1
  }
fi

source .venv/bin/activate

# Pasang dependensi hanya jika belum pernah dipasang atau requirements berubah.
if [ ! -f .venv/.requirements-installed ] || [ requirements.txt -nt .venv/.requirements-installed ]; then
  echo "Memasang dependensi..."
  python -m pip install --quiet --upgrade pip
  python -m pip install --quiet -r requirements.txt
  touch .venv/.requirements-installed
fi

echo "Menjalankan TemanBicara di http://127.0.0.1:5000"
python app.py
