@echo off
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
  echo Membuat virtual environment...
  py -m venv .venv
  if errorlevel 1 (
    echo Gagal membuat virtual environment. Pastikan Python sudah terpasang.
    pause
    exit /b 1
  )
)

call ".venv\Scripts\activate.bat"

if not exist ".venv\.requirements-installed" (
  echo Memasang dependensi...
  python -m pip install --quiet --disable-pip-version-check --upgrade pip
  python -m pip install --quiet --disable-pip-version-check -r requirements.txt
  if errorlevel 1 (
    echo Gagal memasang dependensi. Pastikan koneksi internet tersedia.
    pause
    exit /b 1
  )
  type nul > ".venv\.requirements-installed"
)

echo Menjalankan TemanBicara di http://127.0.0.1:5000
python app.py
pause
