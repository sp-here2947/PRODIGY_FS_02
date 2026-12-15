import math
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.constants import Department, EmploymentStatus
from app.database import get_db
from app.deps import get_current_admin
from app.models import Admin, Employee
from app.schemas import EmployeeCreate, EmployeeListResponse, EmployeeRead, EmployeeUpdate, MessageResponse
from app.seed import next_employee_id

router = APIRouter(prefix="/api/employees", tags=["employees"])


def _utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _get_employee_or_404(db: Session, employee_id: str) -> Employee:
    normalized = employee_id.strip().upper()
    employee = db.query(Employee).filter(Employee.employee_id == normalized).one_or_none()
    if employee is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found")
    return employee


def _commit_employee(db: Session) -> None:
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        message = str(getattr(exc, "orig", exc)).lower()
        if "work_email" in message:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An employee with this work email already exists",
            ) from None
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Employee record conflicts with an existing record",
        ) from None


def _email_in_use(db: Session, email: str, employee: Employee | None = None) -> bool:
    query = db.query(Employee).filter(func.lower(Employee.work_email) == email.lower())
    if employee is not None:
        query = query.filter(Employee.id != employee.id)
    return query.first() is not None


@router.get("", response_model=EmployeeListResponse)
def list_employees(
    search: str | None = Query(default=None, max_length=120),
    department: Department | None = Query(default=None),
    employment_status: EmploymentStatus | None = Query(default=None),
    sort_by: str = Query(default="name", pattern="^(name|joining_date)$"),
    sort_order: str = Query(default="asc", pattern="^(asc|desc)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    _: Admin = Depends(get_current_admin),
) -> EmployeeListResponse:
    query = db.query(Employee)

    if search and search.strip():
        term = f"%{search.strip().lower()}%"
        query = query.filter(
            or_(
                func.lower(Employee.full_name).like(term),
                func.lower(Employee.work_email).like(term),
                func.lower(Employee.employee_id).like(term),
            )
        )
    if department is not None:
        query = query.filter(Employee.department == department.value)
    if employment_status is not None:
        query = query.filter(Employee.employment_status == employment_status.value)

    total = query.count()
    sort_column = Employee.full_name if sort_by == "name" else Employee.joining_date
    order = sort_column.desc() if sort_order == "desc" else sort_column.asc()
    pages = math.ceil(total / page_size) if total else 0
    items = (
        query.order_by(order, Employee.id.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )
    return EmployeeListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/{employee_id}", response_model=EmployeeRead)
def get_employee(
    employee_id: str,
    db: Session = Depends(get_db),
    _: Admin = Depends(get_current_admin),
) -> Employee:
    return _get_employee_or_404(db, employee_id)


@router.post("", response_model=EmployeeRead, status_code=status.HTTP_201_CREATED)
def create_employee(
    payload: EmployeeCreate,
    db: Session = Depends(get_db),
    _: Admin = Depends(get_current_admin),
) -> Employee:
    if _email_in_use(db, payload.work_email):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An employee with this work email already exists",
        )

    now = _utcnow()
    employee = Employee(
        employee_id=next_employee_id(db),
        full_name=payload.full_name,
        work_email=payload.work_email,
        phone_number=payload.phone_number,
        department=payload.department.value,
        designation=payload.designation,
        employment_type=payload.employment_type.value,
        joining_date=payload.joining_date,
        employment_status=payload.employment_status.value,
        created_at=now,
        updated_at=now,
    )
    db.add(employee)
    _commit_employee(db)
    db.refresh(employee)
    return employee


@router.put("/{employee_id}", response_model=EmployeeRead)
def update_employee(
    employee_id: str,
    payload: EmployeeUpdate,
    db: Session = Depends(get_db),
    _: Admin = Depends(get_current_admin),
) -> Employee:
    employee = _get_employee_or_404(db, employee_id)
    if _email_in_use(db, payload.work_email, employee):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An employee with this work email already exists",
        )

    employee.full_name = payload.full_name
    employee.work_email = payload.work_email
    employee.phone_number = payload.phone_number
    employee.department = payload.department.value
    employee.designation = payload.designation
    employee.employment_type = payload.employment_type.value
    employee.joining_date = payload.joining_date
    employee.employment_status = payload.employment_status.value
    employee.updated_at = _utcnow()
    _commit_employee(db)
    db.refresh(employee)
    return employee


@router.delete("/{employee_id}", response_model=MessageResponse)
def delete_employee(
    employee_id: str,
    db: Session = Depends(get_db),
    _: Admin = Depends(get_current_admin),
) -> MessageResponse:
    employee = _get_employee_or_404(db, employee_id)
    db.delete(employee)
    db.commit()
    return MessageResponse(message="Employee deleted successfully")
