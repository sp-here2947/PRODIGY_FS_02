import { apiRequest } from "./api";
import type {
  Dashboard,
  DepartmentName,
  Employee,
  EmployeeInput,
  EmployeeListResponse,
  EmployeeQuery,
} from "../types";

export function listEmployees(query: EmployeeQuery = {}): Promise<EmployeeListResponse> {
  return apiRequest<EmployeeListResponse>("/api/employees", { query: { ...query } });
}

export function getEmployee(employeeId: string): Promise<Employee> {
  return apiRequest<Employee>(`/api/employees/${encodeURIComponent(employeeId)}`);
}

export function createEmployee(payload: EmployeeInput): Promise<Employee> {
  return apiRequest<Employee>("/api/employees", { method: "POST", body: payload });
}

export function updateEmployee(employeeId: string, payload: EmployeeInput): Promise<Employee> {
  return apiRequest<Employee>(`/api/employees/${encodeURIComponent(employeeId)}`, {
    method: "PUT",
    body: payload,
  });
}

export function deleteEmployee(employeeId: string): Promise<{ message: string }> {
  return apiRequest<{ message: string }>(`/api/employees/${encodeURIComponent(employeeId)}`, {
    method: "DELETE",
  });
}

export function getDashboard(): Promise<Dashboard> {
  return apiRequest<Dashboard>("/api/dashboard");
}

export function getDepartments(): Promise<{ departments: DepartmentName[] }> {
  return apiRequest<{ departments: DepartmentName[] }>("/api/departments");
}
