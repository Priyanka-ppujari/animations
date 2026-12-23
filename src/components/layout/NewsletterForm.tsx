"use client";

import { useState, type SyntheticEvent } from "react";

type Status = { kind: "idle" } | { kind: "saving" } | { kind: "done" } | { kind: "error"; message: string };

export function NewsletterForm({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const light = tone === "light";

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = new FormData(form).get("email");

    setStatus({ kind: "saving" });
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setStatus({ kind: "error", message: data.error ?? "Something went wrong" });
        return;
      }
      form.reset();
      setStatus({ kind: "done" });
    } catch {
      setStatus({ kind: "error", message: "Network error, please try again" });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col gap-2">
      <div className="flex gap-2">
        <input
          name="email"
          type="email"
          required
          placeholder="you@example.com"
          className={
            light
              ? "h-11 flex-1 rounded-full border border-primary/20 bg-white px-4 text-sm text-primary outline-none placeholder:text-primary/50 focus:border-primary"
              : "h-11 flex-1 rounded-full border border-white/10 bg-white/5 px-4 text-sm outline-none placeholder:text-zinc-500 focus:border-accent"
          }
        />
        <button
          type="submit"
          disabled={status.kind === "saving"}
          className={
            light
              ? "h-11 rounded-full bg-primary px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              : "h-11 rounded-full bg-accent px-5 text-sm font-semibold text-zinc-950 transition-opacity hover:opacity-90 disabled:opacity-50"
          }
        >
          {status.kind === "saving" ? "Joining…" : "Subscribe"}
        </button>
      </div>
      {status.kind === "done" && (
        <p className={light ? "text-sm text-primary" : "text-sm text-emerald-400"}>You&apos;re on the list.</p>
      )}
      {status.kind === "error" && <p className="text-sm text-red-600">{status.message}</p>}
    </form>
  );
}
