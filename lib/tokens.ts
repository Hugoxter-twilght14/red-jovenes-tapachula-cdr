import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export const VERIFICATION_TTL_MS = 60 * 60 * 1000; // 1 hora

export const hashToken = (token: string) =>
  crypto.createHash("sha256").update(token).digest("hex");

/** Crea un token nuevo (invalida los anteriores del usuario). Devuelve el token en claro. */
export async function createVerificationToken(userId: string) {
  const token = crypto.randomBytes(32).toString("hex");

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { userId } }),
    prisma.verificationToken.create({
      data: {
        userId,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + VERIFICATION_TTL_MS),
      },
    }),
  ]);

  return token;
}