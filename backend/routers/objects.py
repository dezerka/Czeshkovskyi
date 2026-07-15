"""Object API endpoints."""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from auth import get_current_admin
from database import get_db
from models import Object as ObjectModel
from schemas import Object, ObjectCreate, ObjectUpdate

router = APIRouter(prefix="/api/objects", tags=["objects"])


@router.get("", response_model=list[Object])
def get_objects(db: Session = Depends(get_db)):
    """Get all objects."""
    return db.query(ObjectModel).order_by(ObjectModel.name).all()


@router.get("/{object_id}", response_model=Object)
def get_object(object_id: int, db: Session = Depends(get_db)):
    """Get an object by ID."""
    obj = db.query(ObjectModel).filter(ObjectModel.id == object_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Object not found")
    return obj


@router.post("", response_model=Object)
def create_object(request: Request, obj: ObjectCreate, db: Session = Depends(get_db)):
    """Create a new object."""
    get_current_admin(request)
    db_object = ObjectModel(**obj.model_dump())
    db.add(db_object)
    db.commit()
    db.refresh(db_object)
    return db_object


@router.put("/{object_id}", response_model=Object)
def update_object(object_id: int, request: Request, obj: ObjectUpdate, db: Session = Depends(get_db)):
    """Update an object."""
    get_current_admin(request)
    db_object = db.query(ObjectModel).filter(ObjectModel.id == object_id).first()
    if not db_object:
        raise HTTPException(status_code=404, detail="Object not found")

    update_data = obj.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_object, field, value)

    db.add(db_object)
    db.commit()
    db.refresh(db_object)
    return db_object


@router.delete("/{object_id}")
def delete_object(object_id: int, request: Request, db: Session = Depends(get_db)):
    """Delete an object."""
    get_current_admin(request)
    db_object = db.query(ObjectModel).filter(ObjectModel.id == object_id).first()
    if not db_object:
        raise HTTPException(status_code=404, detail="Object not found")

    db.delete(db_object)
    db.commit()
    return {"detail": "Object deleted"}
