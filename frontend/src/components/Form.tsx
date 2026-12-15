import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import type { ApiFieldError } from "../types";

const baseField =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink-950 placeholder:text-ink-500/70 transition-colors focus:outline-2 focus:outline-offset-0 focus:outline-accent-500";

interface FieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export function Field({ label, htmlFor, error, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-semibold tracking-wide text-ink-700 uppercase">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-ink-500">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-error-700">
          {error}
        </p>
      )}
    </div>
  );
}

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function TextInput({ invalid = false, className = "", ...rest }: TextInputProps) {
  return (
    <input
      {...rest}
      aria-invalid={invalid || undefined}
      className={`${baseField} ${invalid ? "border-error-700" : "border-line"} ${className}`}
    />
  );
}

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function SelectInput({ invalid = false, className = "", children, ...rest }: SelectInputProps) {
  return (
    <select
      {...rest}
      aria-invalid={invalid || undefined}
      className={`${baseField} appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%228%22%20viewBox%3D%220%200%2012%208%22%3E%3Cpath%20fill%3D%22%237a736d%22%20d%3D%22M6%208%200%200h12z%22%2F%3E%3C%2Fsvg%3E')] bg-[position:right_1rem_center] bg-no-repeat pr-9 ${invalid ? "border-error-700" : "border-line"} ${className}`}
    >
      {children}
    </select>
  );
}

/** Maps backend 422 field errors onto a `{ field: message }` record. */
export function fieldErrorsToRecord(errors: ApiFieldError[] | undefined): Record<string, string> {
  const record: Record<string, string> = {};
  for (const item of errors ?? []) {
    if (!record[item.field]) {
      record[item.field] = item.message;
    }
  }
  return record;
}
