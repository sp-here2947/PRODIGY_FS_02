import re
from datetime import date, datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, BeforeValidator, Field, field_validator

from app.constants import Department, EmploymentStatus, EmploymentType

_NAME_PATTERN = re.compile(r"[A-Za-z][A-Za-z'\-]*(?:[ .][A-Za-z][A-Za-z'\-]*)+")
_DESIGNATION_PATTERN = re.compile(r"[A-Za-z0-9][A-Za-z0-9 .'/&+\-]{1,99}")
_PHONE_PATTERN = re.compile(r"[0-9+\-().\s]{7,20}")
_EMAIL_PATTERN = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _clean_email(value: str) -> str:
    """Normalize and validate an email address (format only, no DNS lookup).

    Keeping this deliverability-free allows local development addresses such as
    admin@folio.local and folio.example to work without internet access.
    """
    value = value.strip().lower()
    if not _EMAIL_PATTERN.match(value):
        raise ValueError("Enter a valid email address")
    return value


# Email address type used across request/response schemas.
Email = Annotated[str, BeforeValidator(_clean_email)]


def _clean(value: str) -> str:
    return " ".join(value.split())


class MessageResponse(BaseModel):
    message: str


class AdminRead(BaseModel):
    id: int
    full_name: str
    email: Email

    model_config = ConfigDict(from_attributes=True)


class LoginRequest(BaseModel):
    email: Email
    password: str = Field(min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    admin: AdminRead


class EmployeeBase(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    work_email: Email = Field(max_length=255)
    phone_number: str = Field(min_length=7, max_length=20)
    department: Department
    designation: str = Field(min_length=2, max_length=100)
    employment_type: EmploymentType
    joining_date: date
    employment_status: EmploymentStatus

    @field_validator("full_name")
    @classmethod
    def validate_full_name(cls, value: str) -> str:
        cleaned = _clean(value)
        if not _NAME_PATTERN.fullmatch(cleaned):
            raise ValueError("Enter a valid full name using letters, spaces, hyphens, or apostrophes")
        return cleaned

    @field_validator("work_email")
    @classmethod
    def normalize_work_email(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("phone_number")
    @classmethod
    def validate_phone_number(cls, value: str) -> str:
        cleaned = _clean(value)
        digits = re.sub(r"\D", "", cleaned)
        if not _PHONE_PATTERN.fullmatch(cleaned) or not 7 <= len(digits) <= 15:
            raise ValueError("Enter a valid phone number")
        return cleaned

    @field_validator("designation")
    @classmethod
    def validate_designation(cls, value: str) -> str:
        cleaned = _clean(value)
        if not _DESIGNATION_PATTERN.fullmatch(cleaned):
            raise ValueError("Enter a valid designation")
        return cleaned

    @field_validator("joining_date")
    @classmethod
    def validate_joining_date(cls, value: date) -> date:
        if value < date(1990, 1, 1) or value > date.today():
            raise ValueError("Joining date must be from 1990-01-01 through today")
        return value


class EmployeeCreate(EmployeeBase):
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "full_name": "Amina Cole",
                "work_email": "amina.cole@folio.example",
                "phone_number": "+1-202-555-0199",
                "department": "Engineering",
                "designation": "Software Engineer",
                "employment_type": "Full-time",
                "joining_date": "2024-04-15",
                "employment_status": "Active",
            }
        }
    )


class EmployeeUpdate(EmployeeBase):
    pass


class EmployeeRead(BaseModel):
    id: int
    employee_id: str
    full_name: str
    work_email: Email
    phone_number: str
    department: Department
    designation: str
    employment_type: EmploymentType
    joining_date: date
    employment_status: EmploymentStatus
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class EmployeeListResponse(BaseModel):
    items: list[EmployeeRead]
    total: int
    page: int
    page_size: int
    pages: int


class DepartmentCount(BaseModel):
    department: Department
    count: int


class DashboardResponse(BaseModel):
    total_employees: int
    active_employees: int
    department_count: int
    recent_employees: list[EmployeeRead]
    department_distribution: list[DepartmentCount]


class DepartmentOptionsResponse(BaseModel):
    departments: list[Department]
