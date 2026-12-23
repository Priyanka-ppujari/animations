import { NextResponse } from "next/server";
import { findUserByEmail, hashPassword, insertUser, sessionResponse } from "@/lib/auth";
import { registerSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Enter your name, a valid email and a password of 8+ characters" }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  if (findUserByEmail(email)) {
    return NextResponse.json({ error: "An account already exists for this email" }, { status: 409 });
  }

  // Everyone who registers here is a CUSTOMER. The role cannot be set from the request.
  const userId = insertUser({
    name: parsed.data.name,
    email,
    passwordHash: await hashPassword(parsed.data.password),
  });

  return sessionResponse({ user: { id: userId, name: parsed.data.name, email, role: "CUSTOMER" } }, 201, userId);
}
