// Edge-safe JWT helpers (used by middleware AND route handlers). Only depends on "jose".
//
//  access token  : short-lived (15 min), httpOnly cookie, sent with every admin request
//  refresh token : long-lived (7 days), httpOnly cookie scoped to /api/admin/auth, rotated on every use
//
// Neither token is ever readable from JavaScript, and nothing is kept in localStorage/sessionStorage.
import { SignJWT, jwtVerify } from "jose";

export const ACCESS_COOKIE = "admin_access";
export const REFRESH_COOKIE = "admin_refresh";
export const REFRESH_PATH = "/api/admin/auth"; // the browser only sends the refresh cookie to this path
export const ACCESS_TTL = 15 * 60; // seconds
export const REFRESH_TTL = 7 * 24 * 60 * 60; // seconds

const enc = (s: string) => new TextEncoder().encode(s);

function accessKey() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET must be set (16+ characters)");
  return enc(s);
}
function refreshKey() {
  // Separate signing key for refresh tokens (falls back to a derived key)
  const s = process.env.AUTH_REFRESH_SECRET || `${process.env.AUTH_SECRET ?? ""}:refresh`;
  if (s.length < 16) throw new Error("AUTH_SECRET must be set (16+ characters)");
  return enc(s);
}

export async function signAccess() {
  return new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience("admin-access")
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TTL}s`)
    .sign(accessKey());
}

export async function signRefresh(jti: string, family: string) {
  return new SignJWT({ family })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience("admin-refresh")
    .setJti(jti)
    .setIssuedAt()
    .setExpirationTime(`${REFRESH_TTL}s`)
    .sign(refreshKey());
}

export async function verifyAccess(token?: string) {
  if (!token) return false;
  try {
    await jwtVerify(token, accessKey(), { audience: "admin-access" });
    return true;
  } catch { return false; }
}

export async function verifyRefresh(token?: string) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, refreshKey(), { audience: "admin-refresh" });
    return payload.jti && typeof payload.family === "string" ? { jti: payload.jti, family: payload.family } : null;
  } catch { return null; }
}
