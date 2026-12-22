import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/** Hash a password with scrypt. Returns "salt:hash". */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return salt + ":" + hash;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    const [salt, expected] = stored.split(":");
    if (!salt || !expected) return false;
    const actual = scryptSync(password, salt, 64);
    const expectedBuf = Buffer.from(expected, "hex");
    if (actual.length !== expectedBuf.length) return false;
    return timingSafeEqual(actual, expectedBuf);
  } catch {
    return false;
  }
}
