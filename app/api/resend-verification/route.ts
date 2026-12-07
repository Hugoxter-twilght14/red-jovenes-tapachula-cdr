import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createVerificationToken } from "@/lib/tokens";
import { sendVerificationEmail } from "@/lib/mail";
import { safeRedirect } from "@/lib/redirect";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const callbackUrl = safeRedirect(body?.callbackUrl, "");

  if (email) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user && !user.emailVerified) {
      try {
        const token = await createVerificationToken(user.id);
        await sendVerificationEmail({
          to: email,
          name: user.fullName,
          token,
          callbackUrl: callbackUrl || undefined,
        });
      } catch (err) {
        console.error("Error reenviando verificación:", err);
      }
    }
  }

  // Siempre la misma respuesta (no revela si el correo existe)
  return NextResponse.json({ ok: true });
}