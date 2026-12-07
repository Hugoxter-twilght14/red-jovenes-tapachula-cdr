import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/validators/auth";
import { createVerificationToken } from "@/lib/tokens";
import { sendVerificationEmail } from "@/lib/mail";
import { safeRedirect } from "@/lib/redirect";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const { fullName, phone, password } = parsed.data;
  const email = parsed.data.email.toLowerCase();
  const callbackUrl = safeRedirect(body?.callbackUrl, "");

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "Ya existe una cuenta con ese correo. Inicia sesión." },
      { status: 409 }
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { fullName, phone, email, passwordHash },
  });

  try {
    const token = await createVerificationToken(user.id);
    await sendVerificationEmail({
      to: email,
      name: fullName,
      token,
      callbackUrl: callbackUrl || undefined,
    });
  } catch (err) {
    console.error("Error enviando verificación:", err);
    // La cuenta se creó; el usuario podrá pedir el reenvío desde el login
    return NextResponse.json({ ok: true, mailError: true }, { status: 201 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}