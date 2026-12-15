import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError } from "../lib/api";
import { deleteEmployee, getDepartments, listEmployees } from "../lib/employees";
import { formatDate } from "../lib/format";
import { PageHeader, Card } from "../components/PageChrome";
import { Button, IconButton } from "../components/Button";
import { SelectInput, TextInput } from "../components/Form";
import { EmptyState, ErrorState, SkeletonRows, StatusBadge, Toast } from "../components/Feedback";
import { Modal } from "../components/Modal";
import type { Employee, EmployeeQuery } from "../types";

interface EmployeeDirectoryScreenProps {
  initialDepartment?: string;
  onCreate: () => void;
  onEdit: (employee: Employee) => void;
  onView: (employee: Employee) => void;
  onSessionExpired: () => void;
}

const PAGE_SIZE = 10;

type Filters = {
  search: string;
  department: string;
  employment_status: string;
  sort_by: "name" | "joining_date";
  sort_order: "asc" | "desc";
};

const INITIAL_FILTERS: Filters = {
  search: "",
  department: "",
  employment_status: "",
  sort_by: "name",
  sort_order: "asc",
};

export function EmployeeDirectoryScreen({
  initialDepartment,
  onCreate,
  onEdit,
  onView,
  onSessionExpired,
}: EmployeeDirectoryScreenProps) {
  const [filters, setFilters] = useState<Filters>({ ...INITIAL_FILTERS, department: initialDepartment ?? "" });
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<Employee[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [departments, setDepartments] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState(false);
  const searchTimer = useRef<number | null>(null);

  useEffect(() => {
    getDepartments()
      .then((response) => setDepartments(response.departments))
      .catch(() => setDepartments([]));
  }, []);

  useEffect(() => {
    if (searchTimer.current !== null) window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(() => {
      setDebouncedSearch(filters.search);
      setPage(1);
    }, 300);
    return () => {
      if (searchTimer.current !== null) window.clearTimeout(searchTimer.current);
    };
  }, [filters.search]);

  const query = useMemo<EmployeeQuery>(
    () => ({
      search: debouncedSearch || undefined,
      department: (filters.department || undefined) as EmployeeQuery["department"],
      employment_status: (filters.employment_status || undefined) as EmployeeQuery["employment_status"],
      sort_by: filters.sort_by,
      sort_order: filters.sort_order,
      page,
      page_size: PAGE_SIZE,
    }),
    [debouncedSearch, filters.department, filters.employment_status, filters.sort_by, filters.sort_order, page],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await listEmployees(query);
      setItems(response.items);
      setTotal(response.total);
      setPages(response.pages);
      if (response.pages > 0 && response.page > response.pages) {
        setPage(response.pages);
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSessionExpired();
        return;
      }
      setError(
        err instanceof ApiError ? err.message : "The server is unreachable. Please make sure the backend is running.",
      );
    } finally {
      setLoading(false);
    }
  }, [query, onSessionExpired]);

  useEffect(() => {
    void load();
  }, [load]);

  function updateFilter(patch: Partial<Filters>) {
    setFilters((current) => ({ ...current, ...patch }));
    setPage(1);
  }

  function toggleSort(column: "name" | "joining_date") {
    setFilters((current) => ({
      ...current,
      sort_by: column,
      sort_order: current.sort_by === column && current.sort_order === "asc" ? "desc" : "asc",
    }));
    setPage(1);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteEmployee(pendingDelete.employee_id);
      setPendingDelete(null);
      setToast({ message: `${pendingDelete.full_name} was deleted.`, tone: "success" });
      if (items.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        void load();
      }
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "The server is unreachable. Please make sure the backend is running.";
      setToast({ message, tone: "error" });
      setPendingDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  const showingRange = useMemo(() => {
    if (total === 0) return "No employees";
    const start = (page - 1) * PAGE_SIZE + 1;
    const end = Math.min(page * PAGE_SIZE, total);
    return `Showing ${start}–${end} of ${total}`;
  }, [page, total]);

  const hasActiveFilters = filters.search || filters.department || filters.employment_status;

  return (
    <div className="folio-fade-up flex flex-col gap-8">
      <PageHeader
        eyebrow="People"
        title="Employee directory"
        description="Search, filter and manage everyone on record."
        actions={
          <Button onClick={onCreate}>
            <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden>
              <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            Add employee
          </Button>
        }
      />

      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-500" aria-hidden>
              <svg viewBox="0 0 20 20" fill="none" className="size-4">
                <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </span>
            <TextInput
              type="search"
              placeholder="Search by name, email or ID…"
              aria-label="Search employees"
              value={filters.search}
              onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
              className="pl-10"
            />
          </div>
          <div className="flex gap-3">
            <SelectInput
              aria-label="Filter by department"
              value={filters.department}
              onChange={(event) => updateFilter({ department: event.target.value })}
              className="w-full lg:w-44"
            >
              <option value="">All departments</option>
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </SelectInput>
            <SelectInput
              aria-label="Filter by status"
              value={filters.employment_status}
              onChange={(event) => updateFilter({ employment_status: event.target.value })}
              className="w-full lg:w-36"
            >
              <option value="">All statuses</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Inactive">Inactive</option>
            </SelectInput>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        {loading ? (
          <SkeletonRows rows={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={() => void load()} />
        ) : items.length === 0 ? (
          <EmptyState
            title={hasActiveFilters ? "No matching employees" : "No employees yet"}
            description={
              hasActiveFilters
                ? "Try adjusting your search or clearing the filters."
                : "Add your first employee to start building the directory."
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs font-semibold tracking-[0.14em] text-ink-500 uppercase">
                  <th className="px-5 py-3.5 font-semibold">
                    <button
                      onClick={() => toggleSort("name")}
                      className="flex items-center gap-1.5 uppercase transition-colors hover:text-ink-950"
                    >
                      Name
                      <SortIcon active={filters.sort_by === "name"} dir={filters.sort_order} />
                    </button>
                  </th>
                  <th className="px-5 py-3.5 font-semibold">Department</th>
                  <th className="px-5 py-3.5 font-semibold">Designation</th>
                  <th className="px-5 py-3.5 font-semibold">
                    <button
                      onClick={() => toggleSort("joining_date")}
                      className="flex items-center gap-1.5 uppercase transition-colors hover:text-ink-950"
                    >
                      Joined
                      <SortIcon active={filters.sort_by === "joining_date"} dir={filters.sort_order} />
                    </button>
                  </th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((employee) => (
                  <tr key={employee.employee_id} className="border-b border-line/70 transition-colors last:border-0 hover:bg-white/60">
                    <td className="px-5 py-4">
                      <button onClick={() => onView(employee)} className="text-left transition-colors hover:text-accent-600">
                        <span className="block font-medium text-ink-950">{employee.full_name}</span>
                        <span className="block text-xs text-ink-500">
                          {employee.employee_id} · {employee.work_email}
                        </span>
                      </button>
                    </td>
                    <td className="px-5 py-4 text-ink-700">{employee.department}</td>
                    <td className="px-5 py-4 text-ink-700">{employee.designation}</td>
                    <td className="px-5 py-4 text-ink-700">{formatDate(employee.joining_date)}</td>
                    <td className="px-5 py-4">
                      <StatusBadge status={employee.employment_status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <IconButton label={`Edit ${employee.full_name}`} onClick={() => onEdit(employee)}>
                          <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden>
                            <path d="M13.5 3.5a1.8 1.8 0 0 1 2.55 2.55L7 15.1l-3.4.85.85-3.4 9.05-9.05Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
                          </svg>
                        </IconButton>
                        <IconButton
                          label={`Delete ${employee.full_name}`}
                          onClick={() => setPendingDelete(employee)}
                          className="hover:bg-error-100 hover:text-error-700"
                        >
                          <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden>
                            <path d="M4 6h12M8 6V4.5A1.5 1.5 0 0 1 9.5 3h1A1.5 1.5 0 0 1 12 4.5V6M6.5 6l.6 9.1A1.5 1.5 0 0 0 8.6 16.5h2.8a1.5 1.5 0 0 0 1.5-1.4L13.5 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && pages > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-line px-5 py-4 sm:flex-row">
            <p className="text-xs text-ink-500">{showingRange}</p>
            <div className="flex items-center gap-1.5">
              <IconButton label="Previous page" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="disabled:opacity-40">
                <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden>
                  <path d="M12.5 4.5 7 10l5.5 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </IconButton>
              {pageNumbers(page, pages).map((entry, index) =>
                entry === "…" ? (
                  <span key={`gap-${index}`} className="px-1 text-xs text-ink-500">
                    …
                  </span>
                ) : (
                  <button
                    key={entry}
                    onClick={() => setPage(entry)}
                    aria-current={entry === page ? "page" : undefined}
                    className={`size-9 rounded-full text-sm font-medium transition-colors ${
                      entry === page ? "bg-ink-950 text-ivory" : "text-ink-700 hover:bg-peach"
                    }`}
                  >
                    {entry}
                  </button>
                ),
              )}
              <IconButton label="Next page" disabled={page >= pages} onClick={() => setPage((p) => Math.min(pages, p + 1))} className="disabled:opacity-40">
                <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden>
                  <path d="M7.5 4.5 13 10l-5.5 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </IconButton>
            </div>
          </div>
        )}
      </Card>

      <Modal open={pendingDelete !== null} title="Delete employee" onClose={() => (deleting ? undefined : setPendingDelete(null))}>
        <p className="text-sm leading-relaxed text-ink-700">
          Are you sure you want to delete <strong>{pendingDelete?.full_name}</strong> ({pendingDelete?.employee_id})?
          This action cannot be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setPendingDelete(null)} disabled={deleting}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={() => void confirmDelete()}>
            {deleting ? "Deleting…" : "Delete employee"}
          </Button>
        </div>
      </Modal>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

function SortIcon({ active, dir }: { active: boolean; dir: "asc" | "desc" }) {
  return (
    <svg viewBox="0 0 10 14" className={`size-2.5 ${active ? "text-accent-600" : "text-ink-500/60"}`} aria-hidden>
      <path d="M5 1 8 5H2l3-4Z" fill={active && dir === "asc" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M5 13 2 9h6l-3 4Z" fill={active && dir === "desc" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

function pageNumbers(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const wanted = new Set([1, 2, current - 1, current, current + 1, total - 1, total].filter((n) => n >= 1 && n <= total));
  const result: (number | "…")[] = [];
  let previous = 0;
  for (const n of [...wanted].sort((a, b) => a - b)) {
    if (n - previous > 1) result.push("…");
    result.push(n);
    previous = n;
  }
  return result;
}
