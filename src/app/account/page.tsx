import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { currentUser } from "@/lib/auth";
import { LogoutButton } from "@/components/auth/LogoutButton";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

// Reads the session cookie per request, so the page blocks until it is known.
export const instant = false;

export default async function AccountPage() {
  // Session expiry is checked against the current time, so this must render per request.
  await connection();
  const user = await currentUser();
  if (!user) redirect("/login");

  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 pt-40 sm:px-8">
      <p className="text-[11px] uppercase tracking-[0.35em] text-accent">Account</p>
      <h1 className="mt-4 font-display text-4xl font-bold uppercase tracking-tight sm:text-5xl">
        Hi, {user.name.split(" ")[0]}
      </h1>

      <div className="mt-12 grid gap-6 rounded-[28px] border border-white/10 bg-secondary/50 p-8 sm:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Name</p>
          <p className="mt-2 text-zinc-100">{user.name}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Email</p>
          <p className="mt-2 text-zinc-100">{user.email}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-zinc-500">Role</p>
          <p className="mt-2 text-zinc-100">{user.role === "ADMIN" ? "Administrator" : "Customer"}</p>
        </div>
      </div>

      <p className="mt-10 max-w-xl text-sm leading-relaxed text-zinc-500">
        Order history, saved addresses and wishlist arrive with checkout. Orders will be linked to your account once
        your email is verified.
      </p>

      <div className="mt-10">
        <LogoutButton />
      </div>
    </section>
  );
}
