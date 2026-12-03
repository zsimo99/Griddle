import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "./db";
import {
  ACCESS_TOKEN_TTL_SECONDS,
  ADMIN_COOKIE,
  signAccessToken,
  verifyAccessToken,
} from "./jwt";
import { DUMMY_HASH, verifyPassword } from "./password";

export interface AdminSession {
  id: number;
  username: string;
}

interface AdminRow {
  id: number;
  username: string;
  password_hash: string;
}

/* ---------------- Login rate limiting (in-memory, per key) ---------------- */

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const attempts = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(key: string): boolean {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(key: string) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now > entry.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

/* ---------------- Credentials ---------------- */

export type LoginResult =
  | { ok: true; token: string; admin: AdminSession }
  | { ok: false; error: string };

export async function authenticateAdmin(
  username: string,
  password: string,
  clientKey: string
): Promise<LoginResult> {
  const rateKey = `${clientKey}:${username.toLowerCase()}`;
  if (isRateLimited(rateKey) || isRateLimited(clientKey)) {
    return { ok: false, error: "Too many attempts. Please wait 15 minutes and try again." };
  }

  const row = getDb()
    .prepare("SELECT id, username, password_hash FROM admins WHERE username = ?")
    .get(username) as AdminRow | undefined;

  // Always run a hash comparison so response time doesn't reveal valid usernames.
  const valid = verifyPassword(password, row?.password_hash ?? DUMMY_HASH) && !!row;

  if (!valid || !row) {
    recordFailure(rateKey);
    recordFailure(clientKey);
    return { ok: false, error: "Invalid username or password." };
  }

  attempts.delete(rateKey);
  getDb().prepare("UPDATE admins SET last_login_at = datetime('now') WHERE id = ?").run(row.id);

  const admin = { id: row.id, username: row.username };
  return { ok: true, token: await signAccessToken(admin), admin };
}

/* ---------------- Cookie handling ---------------- */

export async function setAdminCookie(token: string) {
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: ACCESS_TOKEN_TTL_SECONDS,
  });
}

export async function clearAdminCookie() {
  (await cookies()).delete(ADMIN_COOKIE);
}

/* ---------------- Session checks (Data Access Layer) ---------------- */

async function sessionFromToken(token: string | undefined): Promise<AdminSession | null> {
  const payload = await verifyAccessToken(token);
  if (!payload) return null;
  // Make sure the admin still exists (lets you revoke access by deleting the row).
  const row = getDb()
    .prepare("SELECT id, username FROM admins WHERE id = ?")
    .get(Number(payload.sub)) as AdminSession | undefined;
  return row ?? null;
}

/** Reads the admin session from the httpOnly cookie. Memoized per request. */
export const getAdminSession = cache(async (): Promise<AdminSession | null> => {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return sessionFromToken(token);
});

/** Use in admin pages/layouts: redirects to the login page when not authenticated. */
export async function requireAdminPage(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}

/** Use in server actions: throws when not authenticated. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) throw new Error("Unauthorized. Please sign in again.");
  return session;
}

/** Use in route handlers: accepts `Authorization: Bearer <token>` or the admin cookie. */
export async function getAdminFromRequest(request: Request): Promise<AdminSession | null> {
  const header = request.headers.get("authorization");
  const bearer = header?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (bearer) return sessionFromToken(bearer);
  return getAdminSession();
}

export function unauthorizedResponse() {
  return Response.json(
    { error: "Unauthorized" },
    { status: 401, headers: { "WWW-Authenticate": 'Bearer realm="griddle-admin"' } }
  );
}

export function clientKeyFromHeaders(h: Headers): string {
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "local"
  );
}
