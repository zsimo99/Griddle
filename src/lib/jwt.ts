import { jwtVerify, SignJWT, type JWTPayload } from "jose";

/** Kept free of Node-only imports so it can run in proxy.ts as well as on the server. */

export const ADMIN_COOKIE = "griddle_admin_token";
export const ACCESS_TOKEN_TTL_SECONDS = 60 * 60 * 2; // 2 hours

const ISSUER = "griddle";
const AUDIENCE = "griddle-admin";

export interface AdminTokenPayload extends JWTPayload {
  sub: string; // admin id
  username: string;
  role: "admin";
}

let cachedKey: Uint8Array | null = null;

function getSecretKey(): Uint8Array {
  if (cachedKey) return cachedKey;
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET is missing or too short (min 32 chars). Set it in .env.local."
    );
  }
  cachedKey = new TextEncoder().encode(secret);
  return cachedKey;
}

export async function signAccessToken(admin: { id: number; username: string }) {
  return new SignJWT({ username: admin.username, role: "admin" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(String(admin.id))
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

/** Returns the payload when the token is valid, otherwise null. Never throws. */
export async function verifyAccessToken(
  token: string | undefined | null
): Promise<AdminTokenPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), {
      issuer: ISSUER,
      audience: AUDIENCE,
      algorithms: ["HS256"],
    });
    if (payload.role !== "admin" || typeof payload.sub !== "string") return null;
    return payload as AdminTokenPayload;
  } catch {
    return null;
  }
}
