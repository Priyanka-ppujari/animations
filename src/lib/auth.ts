import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "./db";

export const SESSION_COOKIE = "soleverse_session";
const SESSION_DAYS = 30;
const KEY_LENGTH = 64;

export type Role = "CUSTOMER" | "ADMIN";

export type SessionUser = { id: number; name: string; email: string; role: Role };

type UserRow = SessionUser & { password_hash: string };

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, KEY_LENGTH, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

// Stored as "salt:key", both hex. A fresh random salt is used for every password.
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [saltHex, keyHex] = stored.split(":");
  if (!saltHex || !keyHex) return false;

  const expected = Buffer.from(keyHex, "hex");
  const actual = await deriveKey(password, Buffer.from(saltHex, "hex"));
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function findUserByEmail(email: string): UserRow | undefined {
  return getDb()
    .prepare("SELECT id, name, email, role, password_hash FROM users WHERE email = ?")
    .get(email) as UserRow | undefined;
}

export function insertUser(input: { name: string; email: string; passwordHash: string }): number {
  const result = getDb()
    .prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
    .run(input.name, input.email, input.passwordHash);
  return Number(result.lastInsertRowid);
}

// Only the hash of the token is stored. The raw token lives in the browser cookie.
function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function createSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  getDb()
    .prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .run(hashToken(token), userId, expiresAt);
  return { token, expiresAt: new Date(expiresAt) };
}

export function deleteSession(token: string) {
  getDb().prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
}

export function userForToken(token: string | undefined): SessionUser | null {
  if (!token) return null;

  const row = getDb()
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`,
    )
    .get(hashToken(token)) as (SessionUser & { expires_at: number }) | undefined;

  if (!row) return null;
  if (row.expires_at < Date.now()) {
    deleteSession(token);
    return null;
  }
  return { id: row.id, name: row.name, email: row.email, role: row.role };
}

// For server components and pages.
export async function currentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  return userForToken(store.get(SESSION_COOKIE)?.value);
}

// For route handlers that receive a request.
export function userForRequest(request: NextRequest): SessionUser | null {
  return userForToken(request.cookies.get(SESSION_COOKIE)?.value);
}

export function tokenFromRequest(request: NextRequest): string | undefined {
  return request.cookies.get(SESSION_COOKIE)?.value;
}

// Creates a session for the user and attaches its cookie to the response.
export function sessionResponse(body: unknown, status: number, userId: number) {
  const { token, expiresAt } = createSession(userId);
  const response = NextResponse.json(body, { status });
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  return response;
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.delete(SESSION_COOKIE);
  return response;
}

// Fixed-window limiter kept in memory. It resets when the server restarts.
const attempts = new Map<string, { count: number; resetAt: number }>();

export function allowAttempt(key: string, limit = 5, windowMs = 15 * 60 * 1000): boolean {
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  entry.count++;
  return entry.count <= limit;
}
