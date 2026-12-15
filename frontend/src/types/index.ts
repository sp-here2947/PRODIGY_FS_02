export type EmploymentType = "Full-time" | "Part-time" | "Contract" | "Intern";
export type EmploymentStatus = "Active" | "On Leave" | "Inactive";
export type DepartmentName =
  | "Engineering"
  | "Design"
  | "Marketing"
  | "Human Resources"
  | "Finance"
  | "Operations";

export interface Admin {
  id: number;
  full_name: string;
  email: string;
}

export interface LoginResult {
  access_token: string;
  token_type: string;
  expires_in: number;
  admin: Admin;
}

export interface Employee {
  id: number;
  employee_id: string;
  full_name: string;
  work_email: string;
  phone_number: string;
  department: DepartmentName;
  designation: string;
  employment_type: EmploymentType;
  joining_date: string;
  employment_status: EmploymentStatus;
  created_at: string;
  updated_at: string;
}

export interface EmployeeInput {
  full_name: string;
  work_email: string;
  phone_number: string;
  department: DepartmentName;
  designation: string;
  employment_type: EmploymentType;
  joining_date: string;
  employment_status: EmploymentStatus;
}

export interface EmployeeListResponse {
  items: Employee[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface EmployeeQuery {
  search?: string;
  department?: DepartmentName;
  employment_status?: EmploymentStatus;
  sort_by?: "name" | "joining_date";
  sort_order?: "asc" | "desc";
  page?: number;
  page_size?: number;
}

export interface DepartmentCount {
  department: DepartmentName;
  count: number;
}

export interface Dashboard {
  total_employees: number;
  active_employees: number;
  department_count: number;
  recent_employees: Employee[];
  department_distribution: DepartmentCount[];
}

export interface ApiFieldError {
  field: string;
  message: string;
}
