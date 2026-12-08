"use client";

import { useActionState, useState } from "react";
import { loginAction, type LoginActionState } from "@/actions/auth-actions";
import { Spinner } from "@/components/ui/Spinner";
import { useSubmitGuard } from "@/lib/use-submit-guard";

const initialState: LoginActionState = { error: null };

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const handleSubmit = useSubmitGuard(isPending, state);

  return (
    <form action={formAction} onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="space-y-2">
        <label htmlFor="password" className="block text-sm font-medium text-ink">
          Kata Sandi
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            disabled={isPending}
            placeholder="Masukkan kata sandi keluarga"
            aria-invalid={state.error ? "true" : "false"}
            aria-describedby={state.error ? "login-error" : undefined}
            className="h-12 w-full rounded-lg border border-line bg-surface pl-3.5 pr-12 text-base text-ink placeholder:text-ink-muted focus:border-accent disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            aria-pressed={showPassword}
            className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:bg-muted hover:text-ink active:scale-95"
          >
            {showPassword ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                className="h-5 w-5"
              >
                <path d="M3 3l18 18" strokeLinecap="round" />
                <path
                  d="M10.58 10.58a2 2 0 102.83 2.83M9.88 5.09A10.94 10.94 0 0112 5c5 0 9.27 3.11 11 7a11.83 11.83 0 01-4.17 5.06M6.61 6.61A11.8 11.8 0 001 12c1.73 3.89 6 7 11 7a10.94 10.94 0 004.12-.81"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                className="h-5 w-5"
              >
                <path
                  d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {state.error ? (
        <div
          id="login-error"
          role="alert"
          className="rounded-lg border border-red-200 px-3.5 py-2.5 text-sm font-medium"
          style={{
            backgroundColor: "var(--status-critical-bg)",
            color: "var(--status-critical-text)",
          }}
        >
          {state.error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-base font-semibold text-accent-ink transition-all duration-100 hover:bg-accent-hover active:scale-[0.98] active:opacity-90 disabled:opacity-70"
      >
        {isPending ? <Spinner className="h-4 w-4 text-accent-ink" /> : null}
        <span>{isPending ? "Memeriksa kata sandi..." : "Masuk ke Catatan"}</span>
      </button>
    </form>
  );
}
