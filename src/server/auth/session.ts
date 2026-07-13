import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { isMongoConfigured, requireEnv } from "@/server/config/env";
import { connectMongo } from "@/server/db/mongodb";
import { UserModel } from "@/server/db/models/user";
import type { UserRole } from "@/types";

export const sessionCookieName = "musema_session";
const secret = () => new TextEncoder().encode(requireEnv("JWT_SECRET"));
export async function createSessionToken(input: { userId: string; role: UserRole; version: number }) {
  return new SignJWT({ role: input.role, version: input.version }).setProtectedHeader({ alg: "HS256" }).setSubject(input.userId).setIssuedAt().setExpirationTime("7d").sign(secret());
}
export async function readSessionToken(token?: string) {
  if (!token) return null;
  try { const { payload } = await jwtVerify(token, secret()); return { userId: payload.sub!, role: payload.role as UserRole, version: Number(payload.version) }; } catch { return null; }
}
async function findSessionUser(token?: string) {
  const session = await readSessionToken(token);
  if (!session || !isMongoConfigured()) return null;
  await connectMongo();
  const user = await UserModel.findOne({ _id: session.userId, status: "ACTIVE", passwordResetVersion: session.version }).lean();
  return user ? { id: String(user._id), email: user.email, phone: user.phone ?? "", firstName: user.firstName, lastName: user.lastName, role: user.role as UserRole } : null;
}
export async function requestUser(request: NextRequest) { return findSessionUser(request.cookies.get(sessionCookieName)?.value); }
export async function currentUser() {
  const token = (await cookies()).get(sessionCookieName)?.value;
  return findSessionUser(token);
}
export async function requireUser() { const user = await currentUser(); if (!user) redirect("/login"); return user; }
export async function requireAdmin() { const user = await currentUser(); if (!user || !["ADMIN", "SUPER_ADMIN"].includes(user.role)) redirect("/admin/login"); return user; }
