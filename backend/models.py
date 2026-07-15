"""SQLAlchemy database models."""
from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from database import Base


class Category(Base):
    """Category model for organizing articles."""

    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, index=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    articles = relationship("Article", back_populates="category")


class Doctor(Base):
    """Doctor model for humorous doctor personas."""

    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, index=True)
    desc = Column(Text, nullable=True)
    photo = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    articles = relationship("Article", back_populates="doctor")


class Object(Base):
    """Object model for themed content."""

    __tablename__ = "objects"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False, index=True)
    photo = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Article(Base):
    """Article model with doctor and markdown support."""

    __tablename__ = "articles"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), index=True, nullable=True)
    name = Column(String(200), index=True, nullable=True)
    content = Column(Text, nullable=True)
    markdown_text = Column(Text, nullable=True)
    description = Column(String(500), nullable=True)
    author = Column(String(100), nullable=True)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=True)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_published = Column(Integer, default=1)  # 1 = published, 0 = draft

    category = relationship("Category", back_populates="articles")
    doctor = relationship("Doctor", back_populates="articles")
