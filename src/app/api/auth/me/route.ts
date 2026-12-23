import { NextResponse, type NextRequest } from "next/server";
import { userForRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  // Signed-out visitors get a normal 200 with no user, so the header check doesn't log errors on every page.
  const user = userForRequest(request);
  return NextResponse.json({ user });
}
