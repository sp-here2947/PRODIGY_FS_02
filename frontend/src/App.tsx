import { motion } from "motion/react";
import { getApiBaseUrl } from "./lib/api";
import { isAuthenticated } from "./lib/auth";

export default function App() {
  const signedIn = isAuthenticated();

  return (
    <motion.main
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex min-h-screen items-center justify-center bg-slate-950 px-6 text-slate-100"
    >
      <section className="max-w-xl text-center">
        <p className="text-xs font-medium tracking-[0.28em] text-teal-300">FOLIO</p>
        <h1 className="mt-3 text-4xl font-semibold">Employee Management</h1>
        <p className="mt-4 text-base leading-7 text-slate-300">
          Phase 1 foundation is in place. The API client points at {getApiBaseUrl()}.
          Administrator session: {signedIn ? "active" : "signed out"}.
        </p>
      </section>
    </motion.main>
  );
}
