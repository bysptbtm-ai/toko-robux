import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "./db";

const COOKIE = "session";
const TTL = 7 * 24 * 60 * 60 * 1000;

export function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

function sessionSecret() {
  const secret = process.env.SESSION_SECRET ?? "";
  if (!secret) throw new Error("SESSION_SECRET belum di-set");
  return secret;
}

function sign(payload: string) {
  return createHmac("sha256", sessionSecret()).update(payload).digest("hex");
}

export async function createSession(userId: string) {
  const expires = Date.now() + TTL;
  const payload = `${userId}.${expires}`;
  const value = `${payload}.${sign(payload)}`;
  (await cookies()).set(COOKIE, value, { httpOnly: true, sameSite: "lax", path: "/", maxAge: TTL / 1000, secure: process.env.NODE_ENV === "production" });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function getSessionUserId() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 3) return null;
  const [userId, expires, sig] = parts;
  if (Number(expires) < Date.now()) return null;
  const expected = sign(`${userId}.${expires}`);
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return userId;
}

export async function getCurrentUser() {
  const id = await getSessionUserId();
  if (!id) return null;
  return prisma.user.findFirst({ where: { id, deletedAt: null } });
}

export async function getCurrentOwner() {
  const u = await getCurrentUser();
  return u && u.role === "OWNER" ? u : null;
}