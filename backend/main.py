"""FastAPI application entry point."""
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text

from database import Base, engine, SessionLocal
from models import Category as CategoryModel
from routers import articles, auth, categories, doctors, objects

# Create database tables
Base.metadata.create_all(bind=engine)


def ensure_article_schema() -> None:
    with engine.begin() as connection:
        existing_columns = {
            row[1] for row in connection.execute(text("PRAGMA table_info(articles)")).fetchall()
        }
        if "name" not in existing_columns:
            connection.execute(text("ALTER TABLE articles ADD COLUMN name VARCHAR(200)"))
        if "markdown_text" not in existing_columns:
            connection.execute(text("ALTER TABLE articles ADD COLUMN markdown_text TEXT"))
        if "doctor_id" not in existing_columns:
            connection.execute(text("ALTER TABLE articles ADD COLUMN doctor_id INTEGER"))


# Seed default categories when the app starts if none exist
def initialize_default_categories() -> None:
    db = SessionLocal()
    try:
        category_count = db.query(CategoryModel).count()
        if category_count == 0:
            default_categories = [
                {"name": "Новини", "description": "Останні оновлення та анонси"},
                {"name": "Поради", "description": "Корисні поради та рекомендації"},
                {"name": "Огляди", "description": "Огляди медичних тем та практик"},
            ]
            for category_data in default_categories:
                db.add(CategoryModel(**category_data))
            db.commit()
    finally:
        db.close()

# Initialize FastAPI app
app = FastAPI(
    title="Article Website API",
    description="API for publishing and managing educational articles",
    version="1.0.0",
)

# Add CORS middleware to allow frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "http://localhost:8001",
        "http://127.0.0.1:8001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(articles.router)
app.include_router(categories.router)
app.include_router(doctors.router)
app.include_router(objects.router)
app.include_router(auth.router)

@app.on_event("startup")
def on_startup() -> None:
    ensure_article_schema()
    initialize_default_categories()

# Health check endpoint
@app.get("/api/health")
def health_check():
    """Health check endpoint."""
    return {"status": "ok"}


# Serve the frontend files directly
frontend_path = Path(__file__).resolve().parent.parent / "frontend"
app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
