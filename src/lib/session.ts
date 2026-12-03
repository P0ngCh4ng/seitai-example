import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { db } from "./db";

type Kind = "admin" | "member";
const COOKIE: Record<Kind, string> = { admin: "admin_session", member: "member_session" };
const MAX_AGE = 60 * 60 * 24 * 7; // 7日

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET を32文字以上で設定してください");
  return new TextEncoder().encode(s);
}

export async function createSession(kind: Kind, id: string) {
  const token = await new SignJWT({ kind })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(id)
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(COOKIE[kind], token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function deleteSession(kind: Kind) {
  (await cookies()).delete(COOKIE[kind]);
}

async function readSession(kind: Kind): Promise<string | null> {
  const token = (await cookies()).get(COOKIE[kind])?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return payload.kind === kind && payload.sub ? payload.sub : null;
  } catch {
    return null;
  }
}

export async function getMember() {
  const id = await readSession("member");
  if (!id) return null;
  return db.member.findUnique({ where: { id }, include: { plan: true } });
}

export async function requireMember() {
  const member = await getMember();
  if (!member) redirect("/login");
  return member;
}

export async function getAdmin() {
  const id = await readSession("admin");
  if (!id) return null;
  return db.admin.findUnique({ where: { id }, select: { id: true, email: true } });
}

export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
