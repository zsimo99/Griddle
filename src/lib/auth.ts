import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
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

/* ---------------- Login rate limiting (stored in Postgres, shared by all instances) ---------------- */

const MAX_ATTEMPTS = 5;
const WINDOW_MINUTES = 15;

async function isRateLimited(key: string): Promise<boolean> {
  const sql = await db();
  const rows = (await sql`
    SELECT count FROM login_attempts WHERE key = ${key} AND reset_at > now()`) as { count: number }[];
  return (rows[0]?.count ?? 0) >= MAX_ATTEMPTS;
}

async function recordFailure(keys: string[]) {
  const sql = await db();
  await sql.transaction(
    keys.map(
      (key) => sql`
        INSERT INTO login_attempts (key, count, reset_at)
        VALUES (${key}, 1, now() + make_interval(mins => ${WINDOW_MINUTES}))
        ON CONFLICT (key) DO UPDATE SET
          count    = CASE WHEN login_attempts.reset_at <= now() THEN 1 ELSE login_attempts.count + 1 END,
          reset_at = CASE WHEN login_attempts.reset_at <= now()
                          THEN now() + make_interval(mins => ${WINDOW_MINUTES})
                          ELSE login_attempts.reset_at END`
    )
  );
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
  const ipKey = `ip:${clientKey}`;
  if ((await isRateLimited(rateKey)) || (await isRateLimited(ipKey))) {
    return { ok: false, error: "Too many attempts. Please wait 15 minutes and try again." };
  }

  const sql = await db();
  const rows = (await sql`
    SELECT id, username, password_hash FROM admins WHERE lower(username) = lower(${username})`) as AdminRow[];
  const row = rows[0];

  // Always run a hash comparison so response time doesn't reveal valid usernames.
  const valid = verifyPassword(password, row?.password_hash ?? DUMMY_HASH) && !!row;

  if (!valid || !row) {
    await recordFailure([rateKey, ipKey]);
    return { ok: false, error: "Invalid username or password." };
  }

  await sql.transaction([
    sql`DELETE FROM login_attempts WHERE key = ${rateKey} OR reset_at <= now()`,
    sql`UPDATE admins SET last_login_at = now() WHERE id = ${row.id}`,
  ]);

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
  const adminId = Number(payload.sub);
  if (!Number.isInteger(adminId)) return null;
  const sql = await db();
  const rows = (await sql`SELECT id, username FROM admins WHERE id = ${adminId}`) as AdminSession[];
  return rows[0] ?? null;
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
