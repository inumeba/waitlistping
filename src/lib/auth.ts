import crypto from "crypto";

const SECRET = process.env.AUTH_SECRET || "waitlistping-default-secret-change-me";

export interface AuthPayload {
  email: string;
  exp: number;
}

/**
 * Create a signed token: base64(payload).base64(hmac)
 */
export function createToken(email: string, expiresInSeconds = 60 * 60 * 24 * 7): string {
  const payload: AuthPayload = {
    email,
    exp: Math.floor(Date.now() / 1000) + expiresInSeconds,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", SECRET)
    .update(payloadB64)
    .digest("base64url");
  return `${payloadB64}.${signature}`;
}

/**
 * Verify and decode a token. Returns null if invalid or expired.
 */
export function verifyToken(token: string): AuthPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, signature] = parts;
  const expectedSig = crypto
    .createHmac("sha256", SECRET)
    .update(payloadB64)
    .digest("base64url");

  if (signature !== expectedSig) return null;

  try {
    const payload: AuthPayload = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString()
    );
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

/**
 * Create a magic link token (short-lived: 15 minutes)
 */
export function createMagicToken(email: string): string {
  return createToken(email, 15 * 60);
}
