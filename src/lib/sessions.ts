// Server-only session service: login, rotate refresh tokens, revoke.
import { randomUUID } from "crypto";
import { connectDB } from "./db";
import { REFRESH_TTL, signAccess, signRefresh, verifyRefresh } from "./token";
import RefreshToken from "@/models/RefreshToken";

// Two tabs can refresh at the same moment with the same refresh token. A token that was
// rotated less than this long ago is accepted once more instead of being treated as stolen.
const GRACE_MS = 10_000;

async function issue(family: string, userAgent: string) {
  const jti = randomUUID();
  await RefreshToken.create({ jti, family, userAgent: userAgent.slice(0, 200), expiresAt: new Date(Date.now() + REFRESH_TTL * 1000) });
  const [access, refresh] = await Promise.all([signAccess(), signRefresh(jti, family)]);
  return { access, refresh, jti };
}

/** New login: starts a new token family. */
export async function startSession(userAgent: string) {
  await connectDB();
  const { access, refresh } = await issue(randomUUID(), userAgent);
  return { access, refresh };
}

/** Exchange a refresh token for a fresh access + refresh pair (the old refresh token is revoked). */
export async function rotateSession(refreshToken: string | undefined, userAgent: string) {
  const claims = await verifyRefresh(refreshToken);
  if (!claims) return null;
  await connectDB();

  // Atomically claim the token so it can only be used once
  const claimed = await RefreshToken.findOneAndUpdate(
    { jti: claims.jti, revokedAt: null, expiresAt: { $gt: new Date() } },
    { revokedAt: new Date() }
  );

  let family: string;
  if (claimed) {
    family = claimed.family;
  } else {
    const rec = await RefreshToken.findOne({ jti: claims.jti });
    if (!rec) return null;
    const recentlyRotated = rec.revokedAt && Date.now() - rec.revokedAt.getTime() <= GRACE_MS && rec.replacedBy;
    if (!recentlyRotated) {
      // Used again after rotation (or expired): treat as theft and kill the whole login
      await RefreshToken.updateMany({ family: rec.family, revokedAt: null }, { revokedAt: new Date() });
      return null;
    }
    family = rec.family;
  }

  const next = await issue(family, userAgent);
  await RefreshToken.updateOne({ jti: claims.jti }, { replacedBy: next.jti });
  return { access: next.access, refresh: next.refresh };
}

/** Logout: revoke every refresh token from this login. */
export async function endSession(refreshToken: string | undefined) {
  const claims = await verifyRefresh(refreshToken);
  if (!claims) return;
  await connectDB();
  await RefreshToken.updateMany({ family: claims.family, revokedAt: null }, { revokedAt: new Date() });
}
