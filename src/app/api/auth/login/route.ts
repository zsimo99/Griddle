import {
  authenticateAdmin,
  clientKeyFromHeaders,
  setAdminCookie,
} from "@/lib/auth";
import { ACCESS_TOKEN_TTL_SECONDS } from "@/lib/jwt";

/**
 * POST /api/auth/login  { "username": "...", "password": "..." }
 * Returns a JWT access token (also set as an httpOnly cookie) that can be sent
 * as `Authorization: Bearer <token>` to the protected /api endpoints.
 */
export async function POST(request: Request) {
  let body: { username?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const username = typeof body.username === "string" ? body.username.trim().slice(0, 100) : "";
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  if (!username || !password) {
    return Response.json({ error: "username and password are required." }, { status: 400 });
  }

  const result = await authenticateAdmin(username, password, clientKeyFromHeaders(request.headers));
  if (!result.ok) {
    const status = result.error.startsWith("Too many") ? 429 : 401;
    return Response.json({ error: result.error }, { status });
  }

  await setAdminCookie(result.token);
  return Response.json(
    {
      accessToken: result.token,
      tokenType: "Bearer",
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
      admin: result.admin,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
