import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import { clearAuthToken, getAuthToken } from "./lib/api";
import { fetchCurrentAdmin } from "./lib/auth";
import { AppLayout } from "./components/AppLayout";
import type { Navigation, ViewKey } from "./components/AppLayout";
import { Modal } from "./components/Modal";
import { StatusBadge, Toast } from "./components/Feedback";
import { formatDate } from "./lib/format";
import { LoginScreen } from "./screens/LoginScreen";
import { DashboardScreen } from "./screens/DashboardScreen";
import { EmployeeDirectoryScreen } from "./screens/EmployeeDirectoryScreen";
import { EmployeeFormScreen } from "./screens/EmployeeFormScreen";
import { DepartmentsScreen } from "./screens/DepartmentsScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import type { Admin, Employee } from "./types";

type Screen =
  | { name: "dashboard" }
  | { name: "directory"; department?: string }
  | { name: "form"; employee: Employee | null }
  | { name: "departments" }
  | { name: "settings" };

export default function App() {
  const [booting, setBooting] = useState(true);
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [screen, setScreen] = useState<Screen>({ name: "dashboard" });
  const [toast, setToast] = useState<{ message: string; tone: "success" | "error" } | null>(null);
  const [detailEmployee, setDetailEmployee] = useState<Employee | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function boot() {
      if (!getAuthToken()) {
        setBooting(false);
        return;
      }
      try {
        const me = await fetchCurrentAdmin();
        if (!cancelled) {
          setAdmin(me);
          setScreen({ name: "dashboard" });
        }
      } catch {
        clearAuthToken();
      } finally {
        if (!cancelled) setBooting(false);
      }
    }
    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSessionExpired = useCallback(() => {
    clearAuthToken();
    setAdmin(null);
    setToast({ message: "Your session has ended. Please sign in again.", tone: "error" });
  }, []);

  const navigate = useCallback((view: ViewKey, params?: Record<string, string>) => {
    setDetailEmployee(null);
    if (view === "dashboard") setScreen({ name: "dashboard" });
    else if (view === "directory") setScreen({ name: "directory", department: params?.department });
    else if (view === "departments") setScreen({ name: "departments" });
    else if (view === "settings") setScreen({ name: "settings" });
  }, []);

  const navigation: Navigation = { view: screen.name === "form" ? "directory" : screen.name };

  if (booting) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-ivory">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="font-display text-2xl font-semibold tracking-wide text-ink-950"
        >
          FOLIO
        </motion.p>
      </main>
    );
  }

  if (!admin) {
    return (
      <>
        <LoginScreen
          onAuthenticated={(authenticated) => {
            setAdmin(authenticated);
            setScreen({ name: "dashboard" });
          }}
        />
        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </>
    );
  }

  const sidebarProps = {
    admin,
    current: navigation.view,
    onNavigate: (view: ViewKey) => navigate(view),
    onLogout: () => {
      clearAuthToken();
      setAdmin(null);
    },
    loggingOut: false,
  };

  return (
    <>
      <AppLayout {...sidebarProps}>
        {screen.name === "dashboard" && (
          <DashboardScreen onOpenDirectory={() => navigate("directory")} />
        )}

        {screen.name === "directory" && (
          <EmployeeDirectoryScreen
            key={screen.department ?? "all"}
            initialDepartment={screen.department}
            onCreate={() => setScreen({ name: "form", employee: null })}
            onEdit={(employee) => setScreen({ name: "form", employee })}
            onView={(employee) => setDetailEmployee(employee)}
            onSessionExpired={handleSessionExpired}
          />
        )}

        {screen.name === "form" && (
          <EmployeeFormScreen
            employee={screen.employee}
            onCancel={() => setScreen({ name: "directory" })}
            onSaved={(message) => {
              setScreen({ name: "directory" });
              setToast({ message, tone: "success" });
            }}
            onSessionExpired={handleSessionExpired}
          />
        )}

        {screen.name === "departments" && (
          <DepartmentsScreen onOpenDepartment={(department) => navigate("directory", { department })} />
        )}

        {screen.name === "settings" && (
          <SettingsScreen admin={admin} onSessionExpired={handleSessionExpired} />
        )}
      </AppLayout>

      <Modal open={detailEmployee !== null} title="Employee details" onClose={() => setDetailEmployee(null)}>
        {detailEmployee && (
          <div>
            <div className="flex items-center gap-4">
              <span className="flex size-14 items-center justify-center rounded-full bg-peach font-display text-lg font-semibold text-accent-600">
                {detailEmployee.full_name
                  .split(" ")
                  .slice(0, 2)
                  .map((part) => part[0]?.toUpperCase())
                  .join("")}
              </span>
              <div>
                <p className="font-display text-xl font-semibold text-ink-950">{detailEmployee.full_name}</p>
                <p className="text-sm text-ink-500">{detailEmployee.employee_id}</p>
              </div>
            </div>
            <dl className="mt-6 flex flex-col gap-3 text-sm">
              {[
                ["Work email", detailEmployee.work_email],
                ["Phone", detailEmployee.phone_number],
                ["Department", detailEmployee.department],
                ["Designation", detailEmployee.designation],
                ["Employment type", detailEmployee.employment_type],
                ["Joined", formatDate(detailEmployee.joining_date)],
                ["Status", ""],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-4 border-b border-line pb-3 last:border-0">
                  <dt className="text-xs font-semibold tracking-[0.14em] text-ink-500 uppercase">{label}</dt>
                  <dd className="text-right font-medium text-ink-950">
                    {label === "Status" ? <StatusBadge status={detailEmployee.employment_status} /> : value}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => {
                  setDetailEmployee(null);
                  setScreen({ name: "form", employee: detailEmployee });
                }}
                className="rounded-full bg-accent-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-600"
              >
                Edit this employee
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
