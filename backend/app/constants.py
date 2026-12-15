from enum import Enum


class Department(str, Enum):
    ENGINEERING = "Engineering"
    DESIGN = "Design"
    MARKETING = "Marketing"
    HUMAN_RESOURCES = "Human Resources"
    FINANCE = "Finance"
    OPERATIONS = "Operations"


class EmploymentType(str, Enum):
    FULL_TIME = "Full-time"
    PART_TIME = "Part-time"
    CONTRACT = "Contract"
    INTERN = "Intern"


class EmploymentStatus(str, Enum):
    ACTIVE = "Active"
    ON_LEAVE = "On Leave"
    INACTIVE = "Inactive"


DEPARTMENTS: tuple[str, ...] = tuple(item.value for item in Department)
EMPLOYMENT_TYPES: tuple[str, ...] = tuple(item.value for item in EmploymentType)
EMPLOYMENT_STATUSES: tuple[str, ...] = tuple(item.value for item in EmploymentStatus)

EMPLOYEE_ID_PREFIX = "FL-EMP-"
FIRST_EMPLOYEE_NUMBER = 1001
RECENT_EMPLOYEE_LIMIT = 5
