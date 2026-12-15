import { useCallback, useEffect, useState } from "react";
import { ApiError } from "../lib/api";
import { logout, fetchCurrentAdmin } from "../lib/auth";
import { getDashboard } from "../lib/employees";
import { Card, PageHeader } from "../components/PageChrome";
import { ErrorState } from "../components/Feedback";
import { Button } from "../components/Button";
import type { Admin } from "../types";

interface SettingsScreenProps {
  admin: Admin | null;
  onSessionExpired: () => void;
}

export function SettingsScreen({ admin, onSessionExpired }: SettingsScreenProps) {
  const [profile, setProfile] = useState<Admin | null>(admin);
  const [stats, setStats] = useState<{ total: number; active: number; departments: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingOut, setSigningOut] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [me, dashboard] = await Promise.all([fetchCurrentAdmin(), getDashboard()]);
      setProfile(me);
      setStats({
        total: dashboard.total_employees,
        active: dashboard.active_employees,
        departments: dashboard.department_count,
      });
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
  }, [onSessionExpired]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      onSessionExpired();
    }
  }

  return (
    <div className="folio-fade-up flex flex-col gap-8">
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description="Your administrator profile and workspace summary. Sign out here when you are done."
      />

      {loading && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-52 animate-pulse rounded-2xl border border-line bg-peach/40" />
          <div className="h-52 animate-pulse rounded-2xl border border-line bg-peach/40" />
        </div>
      )}

      {!loading && error && <ErrorState message={error} onRetry={() => void load()} />}

      {!loading && !error && profile && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <h2 className="font-display text-xl font-semibold text-ink-950">Administrator profile</h2>
            <p className="mt-1 text-sm text-ink-500">Fetched live from the current session.</p>
            <dl className="mt-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
                <dt className="text-xs font-semibold tracking-[0.18em] text-ink-500 uppercase">Full name</dt>
                <dd className="text-sm font-medium text-ink-950">{profile.full_name}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
                <dt className="text-xs font-semibold tracking-[0.18em] text-ink-500 uppercase">Email</dt>
                <dd className="text-sm font-medium break-all text-ink-950">{profile.email}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-xs font-semibold tracking-[0.18em] text-ink-500 uppercase">Role</dt>
                <dd className="text-sm font-medium text-ink-950">Administrator</dd>
              </div>
            </dl>
          </Card>

          <Card className="flex flex-col p-6">
            <h2 className="font-display text-xl font-semibold text-ink-950">Workspace summary</h2>
            <p className="mt-1 text-sm text-ink-500">What FOLIO currently holds on record.</p>
            <dl className="mt-6 grid grid-cols-3 gap-4">
              {[
                { label: "Employees", value: stats?.total },
                { label: "Active", value: stats?.active },
                { label: "Departments", value: stats?.departments },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-white p-4 text-center">
                  <dd className="font-display text-2xl font-semibold text-ink-950">
                    {item.value?.toLocaleString() ?? "—"}
                  </dd>
                  <dt className="mt-1 text-[11px] font-semibold tracking-[0.14em] text-ink-500 uppercase">
                    {item.label}
                  </dt>
                </div>
              ))}
            </dl>
            <div className="mt-auto flex justify-end pt-8">
              <Button variant="secondary" loading={signingOut} onClick={() => void handleSignOut()}>
                {signingOut ? "Signing out…" : "Sign out of FOLIO"}
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
