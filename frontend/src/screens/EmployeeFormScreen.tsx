import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { ApiError } from "../lib/api";
import { createEmployee, getDepartments, updateEmployee } from "../lib/employees";
import { PageHeader, Card } from "../components/PageChrome";
import { Button } from "../components/Button";
import { Field, SelectInput, TextInput, fieldErrorsToRecord } from "../components/Form";
import type { Employee, EmployeeInput, EmploymentStatus, EmploymentType } from "../types";

const EMPLOYMENT_TYPES: EmploymentType[] = ["Full-time", "Part-time", "Contract", "Intern"];
const EMPLOYMENT_STATUSES: EmploymentStatus[] = ["Active", "On Leave", "Inactive"];

const EMPTY_FORM: EmployeeInput = {
  full_name: "",
  work_email: "",
  phone_number: "",
  department: "Engineering",
  designation: "",
  employment_type: "Full-time",
  joining_date: "",
  employment_status: "Active",
};

interface EmployeeFormScreenProps {
  employee: Employee | null;
  onSaved: (message: string) => void;
  onCancel: () => void;
  onSessionExpired: () => void;
}

export function EmployeeFormScreen({ employee, onSaved, onCancel, onSessionExpired }: EmployeeFormScreenProps) {
  const isEdit = employee !== null;
  const [form, setForm] = useState<EmployeeInput>(employee ? { ...employee } : { ...EMPTY_FORM });
  const [departments, setDepartments] = useState<string[]>([]);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getDepartments()
      .then((response) => setDepartments(response.departments))
      .catch(() => setDepartments([]));
  }, []);

  const title = isEdit ? `Edit ${employee.full_name}` : "Add a new employee";
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  function update<K extends keyof EmployeeInput>(key: K, value: EmployeeInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key as string];
      return next;
    });
  }

  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (form.full_name.trim().length < 2 || !form.full_name.trim().includes(" ")) {
      errors.full_name = "Enter the full name (first and last name, letters only).";
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.work_email.trim())) {
      errors.work_email = "Enter a valid email address.";
    }
    const digits = form.phone_number.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      errors.phone_number = "Enter a valid phone number (7–15 digits).";
    }
    if (form.designation.trim().length < 2) {
      errors.designation = "Enter a designation, e.g. Software Engineer.";
    }
    if (!form.joining_date) {
      errors.joining_date = "Choose a joining date.";
    } else if (form.joining_date < "1990-01-01" || form.joining_date > today) {
      errors.joining_date = "Joining date must be from 1990-01-01 through today.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setSubmitting(true);
    const payload: EmployeeInput = {
      ...form,
      full_name: form.full_name.trim().replace(/\s+/g, " "),
      work_email: form.work_email.trim().toLowerCase(),
      phone_number: form.phone_number.trim().replace(/\s+/g, " "),
      designation: form.designation.trim().replace(/\s+/g, " "),
    };
    try {
      if (isEdit && employee) {
        await updateEmployee(employee.employee_id, payload);
        onSaved(`${payload.full_name} was updated.`);
      } else {
        await createEmployee(payload);
        onSaved(`${payload.full_name} was added to the directory.`);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          onSessionExpired();
          return;
        }
        const mapped = fieldErrorsToRecord(err.errors);
        if (Object.keys(mapped).length > 0) {
          setFieldErrors(mapped);
          setFormError("Please review the highlighted fields.");
        } else {
          setFormError(err.message);
        }
      } else {
        setFormError("The server is unreachable. Please make sure the backend is running.");
      }
      setSubmitting(false);
    }
  }

  return (
    <div className="folio-fade-up flex flex-col gap-8">
      <PageHeader
        eyebrow={isEdit ? `Editing ${employee.employee_id}` : "New record"}
        title={title}
        description={
          isEdit
            ? "Update the details below and save your changes."
            : "Fill in the details below. The employee ID is assigned automatically."
        }
      />

      <form onSubmit={handleSubmit} noValidate className="max-w-3xl">
        {formError && (
          <div role="alert" className="mb-6 rounded-xl border border-error-700/30 bg-error-100 px-4 py-3 text-sm text-error-700">
            {formError}
          </div>
        )}

        <Card className="p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" htmlFor="full_name" error={fieldErrors.full_name} hint="As it should appear on record.">
              <TextInput
                id="full_name"
                value={form.full_name}
                invalid={!!fieldErrors.full_name}
                onChange={(event) => update("full_name", event.target.value)}
                placeholder="e.g. Amina Cole"
              />
            </Field>
            <Field label="Work email" htmlFor="work_email" error={fieldErrors.work_email}>
              <TextInput
                id="work_email"
                type="email"
                value={form.work_email}
                invalid={!!fieldErrors.work_email}
                onChange={(event) => update("work_email", event.target.value)}
                placeholder="e.g. amina.cole@folio.example"
              />
            </Field>
            <Field label="Phone number" htmlFor="phone_number" error={fieldErrors.phone_number}>
              <TextInput
                id="phone_number"
                type="tel"
                value={form.phone_number}
                invalid={!!fieldErrors.phone_number}
                onChange={(event) => update("phone_number", event.target.value)}
                placeholder="e.g. +1-202-555-0199"
              />
            </Field>
            <Field label="Department" htmlFor="department" error={fieldErrors.department}>
              <SelectInput
                id="department"
                value={form.department}
                invalid={!!fieldErrors.department}
                onChange={(event) => update("department", event.target.value as EmployeeInput["department"])}
              >
                {(departments.length > 0 ? departments : [form.department]).map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Designation" htmlFor="designation" error={fieldErrors.designation}>
              <TextInput
                id="designation"
                value={form.designation}
                invalid={!!fieldErrors.designation}
                onChange={(event) => update("designation", event.target.value)}
                placeholder="e.g. Software Engineer"
              />
            </Field>
            <Field label="Employment type" htmlFor="employment_type" error={fieldErrors.employment_type}>
              <SelectInput
                id="employment_type"
                value={form.employment_type}
                invalid={!!fieldErrors.employment_type}
                onChange={(event) => update("employment_type", event.target.value as EmploymentType)}
              >
                {EMPLOYMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label="Joining date" htmlFor="joining_date" error={fieldErrors.joining_date} hint="Cannot be in the future.">
              <TextInput
                id="joining_date"
                type="date"
                max={today}
                min="1990-01-01"
                value={form.joining_date}
                invalid={!!fieldErrors.joining_date}
                onChange={(event) => update("joining_date", event.target.value)}
              />
            </Field>
            <Field label="Employment status" htmlFor="employment_status" error={fieldErrors.employment_status}>
              <SelectInput
                id="employment_status"
                value={form.employment_status}
                invalid={!!fieldErrors.employment_status}
                onChange={(event) => update("employment_status", event.target.value as EmploymentStatus)}
              >
                {EMPLOYMENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </SelectInput>
            </Field>
          </div>
        </Card>

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {submitting ? "Saving…" : isEdit ? "Save changes" : "Add employee"}
          </Button>
        </div>
      </form>
    </div>
  );
}
