"""Article API endpoints."""
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from sqlalchemy import desc
from sqlalchemy.orm import Session

from auth import get_current_admin
from database import get_db
from models import Article as ArticleModel, Doctor
from schemas import Article, ArticleCreate, ArticleList, ArticleUpdate

router = APIRouter(prefix="/api/articles", tags=["articles"])


@router.get("", response_model=ArticleList)
def get_articles(
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    category_id: int | None = None,
    search: str = Query(""),
    db: Session = Depends(get_db),
):
    """Get articles with pagination, filtering, and search."""
    query = db.query(ArticleModel).filter(ArticleModel.is_published == 1)

    if category_id:
        query = query.filter(ArticleModel.category_id == category_id)

    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (ArticleModel.name.ilike(search_term))
            | (ArticleModel.title.ilike(search_term))
            | (ArticleModel.description.ilike(search_term))
            | (ArticleModel.markdown_text.ilike(search_term))
            | (ArticleModel.author.ilike(search_term))
        )

    total = query.count()
    skip = (page - 1) * per_page
    articles = query.order_by(desc(ArticleModel.created_at)).offset(skip).limit(per_page).all()

    return ArticleList(items=articles, total=total, page=page, per_page=per_page)


@router.get("/{article_id}", response_model=Article)
def get_article(article_id: int, db: Session = Depends(get_db)):
    """Get article by ID."""
    article = (
        db.query(ArticleModel)
        .filter((ArticleModel.id == article_id) & (ArticleModel.is_published == 1))
        .first()
    )

    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return article


@router.post("", response_model=Article)
def create_article(request: Request, article: ArticleCreate, db: Session = Depends(get_db)):
    """Create new article."""
    get_current_admin(request)
    payload = article.model_dump(exclude_unset=True)

    if payload.get("doctor_id") is not None:
        doctor = db.query(Doctor).filter(Doctor.id == payload["doctor_id"]).first()
        if not doctor:
            raise HTTPException(status_code=404, detail="Doctor not found")

    payload.setdefault("name", payload.get("title") or "Без назви")
    payload.setdefault("title", payload.get("name") or "Без назви")
    payload.setdefault("content", payload.get("markdown_text"))
    payload.setdefault("markdown_text", payload.get("content"))
    if "description" not in payload and "desc" in payload:
        payload["description"] = payload["desc"]
    payload.pop("desc", None)

    db_article = ArticleModel(**payload)
    db.add(db_article)
    db.commit()
    db.refresh(db_article)
    return db_article


@router.put("/{article_id}", response_model=Article)
def update_article(article_id: int, request: Request, article: ArticleUpdate, db: Session = Depends(get_db)):
    """Update article."""
    get_current_admin(request)
    db_article = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not db_article:
        raise HTTPException(status_code=404, detail="Article not found")

    update_data = article.model_dump(exclude_unset=True)
    if update_data.get("doctor_id") is not None:
        doctor = db.query(Doctor).filter(Doctor.id == update_data["doctor_id"]).first()
        if not doctor:
            raise HTTPException(status_code=404, detail="Doctor not found")

    if "name" not in update_data and "title" in update_data and update_data["title"]:
        update_data["name"] = update_data["title"]
    if "title" not in update_data and "name" in update_data and update_data["name"]:
        update_data["title"] = update_data["name"]
    if "content" not in update_data and "markdown_text" in update_data:
        update_data["content"] = update_data["markdown_text"]
    if "markdown_text" not in update_data and "content" in update_data:
        update_data["markdown_text"] = update_data["content"]
    if "description" not in update_data and "desc" in update_data:
        update_data["description"] = update_data["desc"]
    update_data.pop("desc", None)

    for field, value in update_data.items():
        setattr(db_article, field, value)

    db.add(db_article)
    db.commit()
    db.refresh(db_article)
    return db_article


@router.delete("/{article_id}")
def delete_article(article_id: int, request: Request, db: Session = Depends(get_db)):
    """Delete article."""
    get_current_admin(request)
    db_article = db.query(ArticleModel).filter(ArticleModel.id == article_id).first()
    if not db_article:
        raise HTTPException(status_code=404, detail="Article not found")

    db.delete(db_article)
    db.commit()
    return {"detail": "Article deleted"}
