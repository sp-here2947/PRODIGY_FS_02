import { useState } from "react";
import type { FormEvent } from "react";
import { motion } from "motion/react";
import { ApiError } from "../lib/api";
import { login } from "../lib/auth";
import { Button } from "../components/Button";
import { Field, TextInput } from "../components/Form";
import type { Admin } from "../types";

interface LoginScreenProps {
  onAuthenticated: (admin: Admin) => void;
}

export function LoginScreen({ onAuthenticated }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Enter your email address and password to continue.");
      return;
    }
    setSubmitting(true);
    try {
      const admin = await login(email.trim(), password);
      onAuthenticated(admin);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.status === 401
            ? err.message
            : "We couldn't sign you in right now. Please try again."
          : "The server is unreachable. Please make sure the backend is running.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-ivory">
      <section className="relative hidden flex-1 bg-ink-950 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.55]"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 80% 60% at 20% 10%, rgba(230,111,61,0.25), transparent 60%), radial-gradient(ellipse 60% 50% at 90% 95%, rgba(230,111,61,0.12), transparent 55%)",
          }}
        />
        <div className="relative z-10 flex items-center gap-3 p-10">
          <p className="font-display text-2xl font-semibold tracking-wide text-ivory">FOLIO</p>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="relative z-10 px-10 pb-10"
        >
          <h2 className="max-w-md font-display text-4xl leading-[1.15] font-medium text-ivory">
            Every person, every role — one considered record.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/60">
            FOLIO keeps your team's directory, departments and joining history in one calm,
            well-ordered place.
          </p>
        </motion.div>
        <div className="relative z-10 px-10 pb-8">
          <p className="text-[11px] tracking-[0.3em] text-ivory/40 uppercase">Employee Management System</p>
        </div>
      </section>

      <section className="flex flex-1 flex-col items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <p className="font-display text-2xl font-semibold tracking-wide text-ink-950">FOLIO</p>
            <p className="mt-1 text-[11px] tracking-[0.3em] text-ink-500 uppercase">Employee Management</p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-10 lg:mt-0"
          >
            <p className="text-xs font-semibold tracking-[0.22em] text-accent-600 uppercase">Welcome back</p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-ink-950">Administrator sign in</h1>
            <p className="mt-2 text-sm text-ink-500">
              Use the administrator account configured for your FOLIO instance.
            </p>
          </motion.div>

          <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5" noValidate>
            {error && (
              <div role="alert" className="rounded-xl border border-error-700/30 bg-error-100 px-4 py-3 text-sm text-error-700">
                {error}
              </div>
            )}
            <Field label="Email address" htmlFor="login-email">
              <TextInput
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="admin@folio.local"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>
            <Field label="Password" htmlFor="login-password">
              <TextInput
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </Field>
            <Button type="submit" loading={submitting} className="mt-1 w-full">
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
