"use client";

import { useRouter } from "next/navigation";
import { useState, type SyntheticEvent } from "react";

type Mode = "signin" | "register";

const FIELD =
  "h-12 w-full rounded-2xl border border-white/10 bg-white/5 px-4 text-sm outline-none placeholder:text-zinc-500 focus:border-accent";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    const isRegister = mode === "register";

    setSaving(true);
    setError(null);
    try {
      const response = await fetch(isRegister ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isRegister ? { name: String(form.get("name") ?? ""), email, password } : { email, password }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Something went wrong");
        return;
      }

      router.push("/account");
      router.refresh();
    } catch {
      setError("Network error, please try again");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-[32px] border border-white/10 bg-secondary/50 p-8 sm:p-10">
      <div className="grid grid-cols-2 gap-2 rounded-full bg-white/5 p-1 text-sm font-semibold">
        {(["signin", "register"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => {
              setMode(option);
              setError(null);
            }}
            className={`h-10 rounded-full transition-colors ${
              mode === option ? "bg-accent text-primary" : "text-zinc-400 hover:text-white"
            }`}
          >
            {option === "signin" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        {mode === "register" && (
          <label className="flex flex-col gap-2 text-sm text-zinc-300">
            Full name
            <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={FIELD} />
          </label>
        )}
        <label className="flex flex-col gap-2 text-sm text-zinc-300">
          Email
          <input
            name="email"
            type="email"
            required
            maxLength={120}
            autoComplete="email"
            placeholder="you@example.com"
            className={FIELD}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm text-zinc-300">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={mode === "register" ? 8 : 1}
            maxLength={128}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            placeholder={mode === "register" ? "At least 8 characters" : ""}
            className={FIELD}
          />
        </label>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="mt-2 h-12 rounded-full bg-accent text-sm font-semibold text-primary transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Please wait…" : mode === "register" ? "Create account" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
