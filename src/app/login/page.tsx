import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in or create a SOLEVERSE account.",
};

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 pt-40 sm:px-8">
      <p className="text-[11px] uppercase tracking-[0.35em] text-accent">Account</p>
      <h1 className="mt-4 font-display text-4xl font-bold uppercase tracking-tight sm:text-5xl">Welcome back</h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
        Sign in to your account, or create one to keep your details for next time.
      </p>

      <div className="mt-12">
        <AuthForm />
      </div>
    </section>
  );
}
