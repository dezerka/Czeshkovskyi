"""Pydantic schemas for request/response validation."""
from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict


class CategoryBase(BaseModel):
    """Base category schema."""

    name: str
    description: Optional[str] = None


class CategoryCreate(CategoryBase):
    """Schema for creating category."""

    pass


class Category(CategoryBase):
    """Category schema with ID."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class DoctorBase(BaseModel):
    """Base doctor schema."""

    name: str
    desc: Optional[str] = None
    photo: Optional[str] = None


class DoctorCreate(DoctorBase):
    """Schema for creating a doctor."""

    pass


class DoctorUpdate(BaseModel):
    """Schema for updating a doctor."""

    name: Optional[str] = None
    desc: Optional[str] = None
    photo: Optional[str] = None


class Doctor(DoctorBase):
    """Doctor schema with ID."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class ObjectBase(BaseModel):
    """Base object schema."""

    name: str
    photo: Optional[str] = None


class ObjectCreate(ObjectBase):
    """Schema for creating an object."""

    pass


class ObjectUpdate(BaseModel):
    """Schema for updating an object."""

    name: Optional[str] = None
    photo: Optional[str] = None


class Object(ObjectBase):
    """Object schema with ID."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime


class ArticleBase(BaseModel):
    """Base article schema."""

    name: Optional[str] = None
    title: Optional[str] = None
    content: Optional[str] = None
    markdown_text: Optional[str] = None
    description: Optional[str] = None
    desc: Optional[str] = None
    author: Optional[str] = None
    doctor_id: Optional[int] = None
    category_id: Optional[int] = None
    is_published: int = 1


class ArticleCreate(ArticleBase):
    """Schema for creating article."""

    pass


class ArticleUpdate(BaseModel):
    """Schema for updating article."""

    name: Optional[str] = None
    title: Optional[str] = None
    content: Optional[str] = None
    markdown_text: Optional[str] = None
    description: Optional[str] = None
    desc: Optional[str] = None
    author: Optional[str] = None
    doctor_id: Optional[int] = None
    category_id: Optional[int] = None
    is_published: Optional[int] = None


class Article(ArticleBase):
    """Article schema with ID and timestamps."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime
    category: Optional[Category] = None
    doctor: Optional[Doctor] = None


class ArticleList(BaseModel):
    """Schema for article list with pagination info."""

    items: List[Article]
    total: int
    page: int
    per_page: int
