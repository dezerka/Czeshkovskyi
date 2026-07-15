# Cheshkovskyi Site

Коротко про фічі:
- Адмінська панель для створення, редагування та видалення:
  - статей
  - лікарів
  - об'єктів
- Публічний фронтенд для перегляду статей з фільтрацією за категоріями
- Всі статті зберігаються в SQLite (`articles.db`)

Як запустити:
1. Активуй віртуальне середовище:
   - Windows PowerShell: `.\.\venv\Scripts\Activate.ps1`
2. Встанови залежності (якщо потрібно):
   - `python -m pip install -r backend/requirements.txt`
3. Запусти сервер з кореня проєкту:
   - `cd backend`
   - `..\venv\Scripts\python.exe -m uvicorn main:app --reload --host 0.0.0.0 --port 8000`
4. Відкрий сайт у браузері:
   - `http://localhost:8000`
   - Адмін: `http://localhost:8000/admin.html`

Типові admin-дані:
- логін: `admin`
- пароль: `admin123`
