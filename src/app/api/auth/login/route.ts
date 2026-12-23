import { NextResponse } from "next/server";
import { allowAttempt, findUserByEmail, sessionResponse, verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Enter your email and password" }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  if (!allowAttempt(`login:${email}`)) {
    return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  }

  const user = findUserByEmail(email);
  const valid = user ? await verifyPassword(parsed.data.password, user.password_hash) : false;

  // The same message for an unknown email and a wrong password, so accounts cannot be probed.
  if (!user || !valid) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }

  return sessionResponse(
    { user: { id: user.id, name: user.name, email: user.email, role: user.role } },
    200,
    user.id,
  );
}
