from datetime import date, datetime

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import settings
from app.constants import EMPLOYEE_ID_PREFIX, FIRST_EMPLOYEE_NUMBER
from app.models import Admin, Employee
from app.schemas import EmployeeCreate
from app.security import hash_password

# Fictional staff only. IDs stay stable so dashboard demos can refer to them.
_SAMPLE_ROWS: tuple[tuple[str, str, str, str, str, str, str], ...] = (
    ("Aanya Sharma", "aanya.sharma@folio.example", "Engineering", "Senior Software Engineer", "Full-time", "2019-03-12", "Active"),
    ("Liam Okafor", "liam.okafor@folio.example", "Engineering", "Software Engineer", "Full-time", "2021-07-19", "Active"),
    ("Mei Chen", "mei.chen@folio.example", "Engineering", "DevOps Engineer", "Full-time", "2020-11-02", "Active"),
    ("Noah Williams", "noah.williams@folio.example", "Engineering", "QA Engineer", "Full-time", "2022-01-17", "On Leave"),
    ("Sofia Alvarez", "sofia.alvarez@folio.example", "Engineering", "Software Engineer", "Full-time", "2023-04-03", "Active"),
    ("Haruto Tanaka", "haruto.tanaka@folio.example", "Engineering", "Engineering Manager", "Full-time", "2018-06-25", "Active"),
    ("Priya Nair", "priya.nair@folio.example", "Engineering", "Software Engineer", "Contract", "2024-09-09", "Active"),
    ("Ethan Brooks", "ethan.brooks@folio.example", "Engineering", "QA Engineer", "Full-time", "2022-08-30", "Active"),
    ("Isla Moreau", "isla.moreau@folio.example", "Design", "Product Designer", "Full-time", "2020-02-14", "Active"),
    ("Jonah Kim", "jonah.kim@folio.example", "Design", "UI Designer", "Full-time", "2021-05-21", "Active"),
    ("Amara Diallo", "amara.diallo@folio.example", "Design", "UX Designer", "Full-time", "2023-01-11", "Active"),
    ("Freya Lindstrom", "freya.lindstrom@folio.example", "Design", "Design Lead", "Full-time", "2019-10-08", "Active"),
    ("Mateo Rossi", "mateo.rossi@folio.example", "Design", "Product Designer", "Part-time", "2024-03-18", "Active"),
    ("Hana Suzuki", "hana.suzuki@folio.example", "Design", "UI Designer", "Full-time", "2022-06-06", "On Leave"),
    ("Caleb Mensah", "caleb.mensah@folio.example", "Design", "UX Designer", "Contract", "2025-01-13", "Active"),
    ("Olivia Bennett", "olivia.bennett@folio.example", "Marketing", "Marketing Manager", "Full-time", "2019-08-01", "Active"),
    ("Yusuf Rahman", "yusuf.rahman@folio.example", "Marketing", "Content Strategist", "Full-time", "2021-11-22", "Active"),
    ("Chloe Dubois", "chloe.dubois@folio.example", "Marketing", "Marketing Specialist", "Full-time", "2022-04-27", "Active"),
    ("Arjun Mehta", "arjun.mehta@folio.example", "Marketing", "SEO Analyst", "Full-time", "2023-07-15", "Active"),
    ("Nina Petrov", "nina.petrov@folio.example", "Marketing", "Content Strategist", "Part-time", "2020-09-09", "Inactive"),
    ("Lucas Ferreira", "lucas.ferreira@folio.example", "Marketing", "Marketing Specialist", "Full-time", "2024-02-05", "Active"),
    ("Grace Adeyemi", "grace.adeyemi@folio.example", "Marketing", "Marketing Manager", "Full-time", "2018-12-03", "Active"),
    ("Hannah Clarke", "hannah.clarke@folio.example", "Human Resources", "HR Manager", "Full-time", "2017-05-16", "Active"),
    ("David Okonkwo", "david.okonkwo@folio.example", "Human Resources", "Talent Partner", "Full-time", "2021-03-29", "Active"),
    ("Leila Haddad", "leila.haddad@folio.example", "Human Resources", "HR Generalist", "Full-time", "2022-10-10", "Active"),
    ("Samuel Berg", "samuel.berg@folio.example", "Human Resources", "People Operations Specialist", "Full-time", "2020-01-20", "On Leave"),
    ("Anika Joshi", "anika.joshi@folio.example", "Human Resources", "HR Generalist", "Full-time", "2023-11-06", "Active"),
    ("Owen Murphy", "owen.murphy@folio.example", "Human Resources", "Talent Partner", "Contract", "2024-06-24", "Active"),
    ("Emily Carter", "emily.carter@folio.example", "Finance", "Finance Manager", "Full-time", "2018-04-11", "Active"),
    ("Kenji Watanabe", "kenji.watanabe@folio.example", "Finance", "Financial Analyst", "Full-time", "2021-09-14", "Active"),
    ("Fatima El-Sayed", "fatima.elsayed@folio.example", "Finance", "Accountant", "Full-time", "2022-02-28", "Active"),
    ("Benjamin Costa", "benjamin.costa@folio.example", "Finance", "Financial Analyst", "Full-time", "2023-05-08", "Active"),
    ("Sara Novak", "sara.novak@folio.example", "Finance", "Accountant", "Full-time", "2019-07-23", "Inactive"),
    ("Rohan Desai", "rohan.desai@folio.example", "Finance", "Financial Analyst", "Full-time", "2024-08-19", "Active"),
    ("Marcus Hale", "marcus.hale@folio.example", "Operations", "Operations Manager", "Full-time", "2018-09-05", "Active"),
    ("Ingrid Solberg", "ingrid.solberg@folio.example", "Operations", "Operations Coordinator", "Full-time", "2020-12-16", "Active"),
    ("Kwame Boateng", "kwame.boateng@folio.example", "Operations", "Logistics Specialist", "Full-time", "2021-06-07", "Active"),
    ("Elena Vasquez", "elena.vasquez@folio.example", "Operations", "Facilities Coordinator", "Full-time", "2022-09-26", "On Leave"),
    ("Tomas Horak", "tomas.horak@folio.example", "Operations", "Operations Coordinator", "Part-time", "2023-12-04", "Active"),
    ("Zara Qureshi", "zara.qureshi@folio.example", "Operations", "Logistics Specialist", "Intern", "2025-06-02", "Active"),
)


def _build_samples() -> list[dict]:
    if len(_SAMPLE_ROWS) != 40:
        raise RuntimeError("Sample data must contain exactly 40 employees")

    samples: list[dict] = []
    emails: set[str] = set()
    for index, row in enumerate(_SAMPLE_ROWS):
        number = FIRST_EMPLOYEE_NUMBER + index
        employee_id = f"{EMPLOYEE_ID_PREFIX}{number}"
        full_name, work_email, department, designation, employment_type, joining_date, employment_status = row
        if work_email in emails:
            raise RuntimeError(f"Duplicate sample email: {work_email}")
        emails.add(work_email)
        payload = EmployeeCreate(
            full_name=full_name,
            work_email=work_email,
            phone_number=f"+1-202-555-{number - 900:04d}",
            department=department,
            designation=designation,
            employment_type=employment_type,
            joining_date=date.fromisoformat(joining_date),
            employment_status=employment_status,
        )
        created_at = datetime.combine(payload.joining_date, datetime.min.time()).replace(hour=9)
        samples.append(
            {
                "employee_id": employee_id,
                "data": payload,
                "created_at": created_at,
            }
        )

    expected_ids = [f"{EMPLOYEE_ID_PREFIX}{number}" for number in range(1001, 1041)]
    actual_ids = [sample["employee_id"] for sample in samples]
    if actual_ids != expected_ids:
        raise RuntimeError("Sample employee IDs must run from FL-EMP-1001 through FL-EMP-1040")
    return samples


SAMPLE_EMPLOYEES = _build_samples()


def ensure_admin(db: Session) -> None:
    existing = db.query(Admin).filter(Admin.email == settings.admin_email).one_or_none()
    if existing is not None:
        print(f"Administrator already present: {existing.email}")
        return
    if db.query(Admin).count() > 0:
        print("Administrator already present. Configured admin email was not created.")
        return

    admin = Admin(
        full_name=settings.admin_full_name.strip(),
        email=settings.admin_email,
        password_hash=hash_password(settings.admin_password),
    )
    db.add(admin)
    db.commit()
    print(f"Initial administrator created: {settings.admin_email}")


def seed_employees_if_empty(db: Session) -> int:
    existing = db.query(Employee).count()
    if existing > 0:
        print(f"Employees already present: {existing}. Seed skipped.")
        return existing

    for sample in SAMPLE_EMPLOYEES:
        data: EmployeeCreate = sample["data"]
        db.add(
            Employee(
                employee_id=sample["employee_id"],
                full_name=data.full_name,
                work_email=data.work_email,
                phone_number=data.phone_number,
                department=data.department.value,
                designation=data.designation,
                employment_type=data.employment_type.value,
                joining_date=data.joining_date,
                employment_status=data.employment_status.value,
                created_at=sample["created_at"],
                updated_at=sample["created_at"],
            )
        )
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        existing = db.query(Employee).count()
        print(f"Employee seed skipped after a concurrent insert. Records: {existing}.")
        return existing

    print("Seeded 40 sample employees.")
    return 40


def next_employee_id(db: Session) -> str:
    numbers = []
    for (employee_id,) in db.query(Employee.employee_id).all():
        if not employee_id.startswith(EMPLOYEE_ID_PREFIX):
            continue
        suffix = employee_id.removeprefix(EMPLOYEE_ID_PREFIX)
        if suffix.isdigit():
            numbers.append(int(suffix))
    next_number = max(numbers, default=FIRST_EMPLOYEE_NUMBER - 1) + 1
    return f"{EMPLOYEE_ID_PREFIX}{next_number}"
