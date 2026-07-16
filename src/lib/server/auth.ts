import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * MVP oturum yönetimi — imzalı (HMAC-SHA256) httpOnly cookie.
 * PRODÜKSİYON: gerçek IdP / NextAuth + serverless DB (playbook). Burada bağımlılıksız,
 * server-side doğrulanabilir bir temel.
 */
export const SESSION_COOKIE = "talaria_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 gün

const SECRET = process.env.SESSION_SECRET || "dev-insecure-secret-change-me";

export type Role = "owner" | "admin" | "member";
export interface SessionPayload {
  uid: string;
  mid: string; // merchantId
  role: Role;
  email: string;
  name: string;
}

// ---- Password (scrypt) ----
export function hashPassword(pw: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pw, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}
export function verifyPassword(pw: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(pw, salt, 64).toString("hex");
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(test, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---- Session token (imzalı) ----
function sign(data: string): string {
  return crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
}
export function createSessionToken(p: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(p)).toString("base64url");
  return `${body}.${sign(body)}`;
}
export function verifySessionToken(token: string): SessionPayload | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString());
  } catch {
    return null;
  }
}

// ---- Server-side erişim ----
export function getSession(): SessionPayload | null {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

/** Oturum yoksa /login'e yönlendir; varsa payload döner. */
export function requireSession(): SessionPayload {
  const s = getSession();
  if (!s) redirect("/login");
  return s;
}

/** Rol yetersizse ana panele yönlendir. owner > admin > member. */
export function requireRole(min: Role): SessionPayload {
  const s = requireSession();
  const rank: Record<Role, number> = { member: 0, admin: 1, owner: 2 };
  if (rank[s.role] < rank[min]) redirect("/app");
  return s;
}
