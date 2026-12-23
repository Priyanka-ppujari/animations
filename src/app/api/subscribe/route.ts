import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { subscribeSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = subscribeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
  }

  // Re-subscribing is a no-op rather than an error.
  getDb()
    .prepare("INSERT OR IGNORE INTO subscribers (email) VALUES (?)")
    .run(parsed.data.email.toLowerCase());

  return NextResponse.json({ ok: true }, { status: 201 });
}
