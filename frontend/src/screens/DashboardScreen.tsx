import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../lib/api";
import { getDashboard } from "../lib/employees";
import { Card, PageHeader } from "../components/PageChrome";
import { EmptyState, ErrorState } from "../components/Feedback";
import { Button } from "../components/Button";
import type { Dashboard } from "../types";

interface DashboardScreenProps {
  onOpenDirectory: () => void;
}

function StatCard({ label, value, caption }: { label: string; value: number; caption: string }) {
  return (
    <Card className="flex flex-col gap-2 p-6">
      <p className="text-xs font-semibold tracking-[0.18em] text-ink-500 uppercase">{label}</p>
      <p className="font-display text-4xl font-semibold text-ink-950">{value.toLocaleString()}</p>
      <p className="text-sm text-ink-500">{caption}</p>
    </Card>
  );
}

export function DashboardScreen({ onOpenDirectory }: DashboardScreenProps) {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await getDashboard());
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "The server is unreachable. Please make sure the backend is running.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const maxCount = data ? Math.max(1, ...data.department_distribution.map((d) => d.count)) : 1;

  return (
    <div className="folio-fade-up flex flex-col gap-8">
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="A live snapshot of your organisation — headcount, activity and where people sit."
        actions={
          <Button variant="secondary" onClick={onOpenDirectory}>
            Open employee directory
          </Button>
        }
      />

      {loading && (
        <div className="grid gap-4 sm:grid-cols-3">
          {["a", "b", "c"].map((key) => (
            <div key={key} className="h-36 animate-pulse rounded-2xl border border-line bg-peach/40" />
          ))}
        </div>
      )}

      {!loading && error && <ErrorState message={error} onRetry={() => void load()} />}

      {!loading && !error && data && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Total employees" value={data.total_employees} caption="Everyone on record" />
            <StatCard
              label="Active"
              value={data.active_employees}
              caption={`${data.total_employees ? Math.round((data.active_employees / data.total_employees) * 100) : 0}% of the team is active`}
            />
            <StatCard label="Departments" value={data.department_count} caption="Teams with at least one member" />
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <Card className="p-6 lg:col-span-3">
              <h2 className="font-display text-xl font-semibold text-ink-950">Department distribution</h2>
              <p className="mt-1 text-sm text-ink-500">Headcount by team across the whole organisation.</p>
              <ul className="mt-6 flex flex-col gap-4">
                {data.department_distribution.map((item) => (
                  <li key={item.department} className="flex items-center gap-4">
                    <span className="w-36 shrink-0 truncate text-sm font-medium text-ink-700">{item.department}</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-accent-500 transition-all duration-500"
                        style={{ width: `${(item.count / maxCount) * 100}%` }}
                        role="img"
                        aria-label={`${item.department}: ${item.count} employees`}
                      />
                    </div>
                    <span className="w-8 shrink-0 text-right text-sm font-semibold text-ink-950">{item.count}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="p-6 lg:col-span-2">
              <h2 className="font-display text-xl font-semibold text-ink-950">Recent hires</h2>
              <p className="mt-1 text-sm text-ink-500">The five most recent additions to the team.</p>
              {data.recent_employees.length === 0 ? (
                <EmptyState title="No employees yet" description="New hires will appear here as soon as they are added." />
              ) : (
                <ul className="mt-6 flex flex-col gap-4">
                  {data.recent_employees.map((employee) => (
                    <li key={employee.employee_id} className="flex items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white font-display text-sm font-semibold text-accent-600">
                        {employee.full_name
                          .split(" ")
                          .slice(0, 2)
                          .map((part) => part[0]?.toUpperCase())
                          .join("")}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-ink-950">{employee.full_name}</p>
                        <p className="truncate text-xs text-ink-500">
                          {employee.designation} · {employee.department}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
