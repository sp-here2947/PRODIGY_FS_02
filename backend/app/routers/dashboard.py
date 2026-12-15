from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.constants import DEPARTMENTS, RECENT_EMPLOYEE_LIMIT, Department, EmploymentStatus
from app.database import get_db
from app.deps import get_current_admin
from app.models import Admin, Employee
from app.schemas import DashboardResponse, DepartmentCount, DepartmentOptionsResponse

router = APIRouter(tags=["dashboard"])


@router.get("/api/dashboard", response_model=DashboardResponse)
def get_dashboard(
    db: Session = Depends(get_db),
    _: Admin = Depends(get_current_admin),
) -> DashboardResponse:
    total_employees = db.query(func.count(Employee.id)).scalar() or 0
    active_employees = (
        db.query(func.count(Employee.id))
        .filter(Employee.employment_status == EmploymentStatus.ACTIVE.value)
        .scalar()
        or 0
    )
    department_count = db.query(func.count(func.distinct(Employee.department))).scalar() or 0
    grouped = dict(
        db.query(Employee.department, func.count(Employee.id)).group_by(Employee.department).all()
    )
    recent_employees = (
        db.query(Employee)
        .order_by(Employee.created_at.desc(), Employee.id.desc())
        .limit(RECENT_EMPLOYEE_LIMIT)
        .all()
    )
    return DashboardResponse(
        total_employees=total_employees,
        active_employees=active_employees,
        department_count=department_count,
        recent_employees=recent_employees,
        department_distribution=[
            DepartmentCount(department=Department(name), count=int(grouped.get(name, 0)))
            for name in DEPARTMENTS
        ],
    )


@router.get("/api/departments", response_model=DepartmentOptionsResponse)
def list_departments(_: Admin = Depends(get_current_admin)) -> DepartmentOptionsResponse:
    return DepartmentOptionsResponse(departments=[Department(name) for name in DEPARTMENTS])
