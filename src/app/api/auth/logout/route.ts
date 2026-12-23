import { NextResponse, type NextRequest } from "next/server";
import { clearSessionCookie, deleteSession, tokenFromRequest } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const token = tokenFromRequest(request);
  if (token) deleteSession(token);
  return clearSessionCookie(NextResponse.json({ ok: true }));
}
