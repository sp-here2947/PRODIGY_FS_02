import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiError } from "../lib/api";
import { getDashboard } from "../lib/employees";
import { PageHeader, Card } from "../components/PageChrome";
import { ErrorState, SkeletonRows } from "../components/Feedback";
import type { Dashboard } from "../types";

interface DepartmentsScreenProps {
  onOpenDepartment: (department: string) => void;
}

const DEPARTMENT_BLURBS: Record<string, string> = {
  Engineering: "Builds and maintains the product and its infrastructure.",
  Design: "Shapes how the product looks, feels and flows.",
  Marketing: "Tells the company's story and grows its audience.",
  "Human Resources": "Cares for people, hiring and workplace culture.",
  Finance: "Stewards budgets, accounts and financial planning.",
  Operations: "Keeps logistics, facilities and day-to-day running smoothly.",
};

export function DepartmentsScreen({ onOpenDepartment }: DepartmentsScreenProps) {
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

  const maxCount = useMemo(() => {
    if (!data) return 1;
    return Math.max(1, ...data.department_distribution.map((d) => d.count));
  }, [data]);

  return (
    <div className="folio-fade-up flex flex-col gap-8">
      <PageHeader
        eyebrow="Organisation"
        title="Departments"
        description="How the organisation is classified. Select a department to see its people in the directory."
      />

      {loading && <SkeletonRows rows={6} />}
      {!loading && error && <ErrorState message={error} onRetry={() => void load()} />}

      {!loading && !error && data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.department_distribution.map((item) => (
            <button key={item.department} onClick={() => onOpenDepartment(item.department)} className="group text-left">
              <Card className="flex h-full flex-col p-6 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-lg">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-ink-950">{item.department}</h2>
                    <p className="mt-1 max-w-[22ch] text-xs leading-relaxed text-ink-500">
                      {DEPARTMENT_BLURBS[item.department] ?? "Team overview."}
                    </p>
                  </div>
                  <span className="font-display text-3xl font-semibold text-accent-600">{item.count}</span>
                </div>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-accent-500 transition-all duration-500"
                    style={{ width: `${(item.count / maxCount) * 100}%` }}
                    role="img"
                    aria-label={`${item.count} employees`}
                  />
                </div>
                <span className="mt-4 flex items-center gap-1.5 text-xs font-semibold tracking-[0.14em] text-ink-500 uppercase transition-colors group-hover:text-accent-600">
                  View employees
                  <svg viewBox="0 0 16 16" fill="none" className="size-3.5" aria-hidden>
                    <path d="M3 8h10m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </Card>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
