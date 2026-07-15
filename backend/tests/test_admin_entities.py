import sys
from pathlib import Path

from fastapi.testclient import TestClient
from sqlalchemy import text

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from auth import create_session_value
from database import Base, engine
from main import app, ensure_article_schema


client = TestClient(app)


def setup_function():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    client.cookies.set("article_admin_session", create_session_value("admin"))


def test_doctor_object_and_article_crud():
    doctor_response = client.post(
        "/api/doctors",
        json={"name": "Доктор Тест", "desc": "Тестовий лікар", "photo": "doctor.png"},
    )
    assert doctor_response.status_code == 200, doctor_response.text
    doctor = doctor_response.json()
    assert doctor["name"] == "Доктор Тест"

    object_response = client.post(
        "/api/objects",
        json={"name": "Об'єкт Тест", "photo": "object.png"},
    )
    assert object_response.status_code == 200, object_response.text
    obj = object_response.json()
    assert obj["name"] == "Об'єкт Тест"

    article_response = client.post(
        "/api/articles",
        json={
            "name": "Тестова стаття",
            "doctor_id": doctor["id"],
            "description": "Опис",
            "markdown_text": "# Заголовок",
        },
    )
    assert article_response.status_code == 200, article_response.text
    article = article_response.json()
    assert article["name"] == "Тестова стаття"
    assert article["doctor"]["id"] == doctor["id"]


def test_delete_doctor_with_legacy_articles_schema():
    with engine.begin() as connection:
        connection.execute(text("DROP TABLE IF EXISTS articles"))
        connection.execute(
            text(
                """
                CREATE TABLE articles (
                    id INTEGER PRIMARY KEY,
                    title VARCHAR(200),
                    content TEXT,
                    description VARCHAR(500),
                    category_id INTEGER,
                    author VARCHAR(100),
                    created_at DATETIME,
                    updated_at DATETIME,
                    is_published INTEGER
                )
                """
            )
        )

    ensure_article_schema()

    doctor_response = client.post(
        "/api/doctors",
        json={"name": "Лікар для видалення", "desc": "Тест", "photo": "doctor.png"},
    )
    assert doctor_response.status_code == 200, doctor_response.text
    doctor = doctor_response.json()

    article_response = client.post(
        "/api/articles",
        json={
            "name": "Стаття для видалення",
            "doctor_id": doctor["id"],
            "description": "Опис",
            "markdown_text": "# Заголовок",
        },
    )
    assert article_response.status_code == 200, article_response.text

    delete_response = client.delete(f"/api/doctors/{doctor['id']}")
    assert delete_response.status_code == 200, delete_response.text
