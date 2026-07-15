"""Doctor API endpoints."""
from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from auth import get_current_admin
from database import get_db
from models import Doctor as DoctorModel
from schemas import Doctor, DoctorCreate, DoctorUpdate

router = APIRouter(prefix="/api/doctors", tags=["doctors"])


@router.get("", response_model=list[Doctor])
def get_doctors(db: Session = Depends(get_db)):
    """Get all doctors."""
    return db.query(DoctorModel).order_by(DoctorModel.name).all()


@router.get("/{doctor_id}", response_model=Doctor)
def get_doctor(doctor_id: int, db: Session = Depends(get_db)):
    """Get a doctor by ID."""
    doctor = db.query(DoctorModel).filter(DoctorModel.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor


@router.post("", response_model=Doctor)
def create_doctor(request: Request, doctor: DoctorCreate, db: Session = Depends(get_db)):
    """Create a new doctor."""
    get_current_admin(request)
    db_doctor = DoctorModel(**doctor.model_dump())
    db.add(db_doctor)
    db.commit()
    db.refresh(db_doctor)
    return db_doctor


@router.put("/{doctor_id}", response_model=Doctor)
def update_doctor(doctor_id: int, request: Request, doctor: DoctorUpdate, db: Session = Depends(get_db)):
    """Update a doctor."""
    get_current_admin(request)
    db_doctor = db.query(DoctorModel).filter(DoctorModel.id == doctor_id).first()
    if not db_doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    update_data = doctor.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_doctor, field, value)

    db.add(db_doctor)
    db.commit()
    db.refresh(db_doctor)
    return db_doctor


@router.delete("/{doctor_id}")
def delete_doctor(doctor_id: int, request: Request, db: Session = Depends(get_db)):
    """Delete a doctor."""
    get_current_admin(request)
    db_doctor = db.query(DoctorModel).filter(DoctorModel.id == doctor_id).first()
    if not db_doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    db.delete(db_doctor)
    db.commit()
    return {"detail": "Doctor deleted"}
