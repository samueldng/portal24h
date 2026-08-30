import jwt from "jsonwebtoken";
import type { Role } from "@/generated/prisma";

if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set");
const JWT_SECRET: string = process.env.JWT_SECRET;

export const AUTH_COOKIE = "token";

export interface SessionPayload {
  userId: string;
  tenantId: string;
  role: Role;
  name: string;
}

export function signSession(payload: SessionPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "12h" });
}

export function verifySession(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionPayload;
  } catch {
    return null;
  }
}
