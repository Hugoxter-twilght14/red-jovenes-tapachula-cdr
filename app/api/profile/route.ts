import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { profileSchema } from "@/validators/auth";
import { createVerificationToken } from "@/lib/tokens";
import { sendVerificationEmail } from "@/lib/mail";

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Datos inválidos" },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const valid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!valid) {
    return NextResponse.json(
      { error: "La contraseña actual es incorrecta" },
      { status: 400 }
    );
  }

  const data: { email?: string; emailVerified?: null; passwordHash?: string } = {};
  let emailChanged = false;

  if (parsed.data.newEmail) {
    const newEmail = parsed.data.newEmail.toLowerCase();
    if (newEmail === user.email) {
      return NextResponse.json(
        { error: "Ese ya es tu correo actual" },
        { status: 400 }
      );
    }
    const taken = await prisma.user.findUnique({ where: { email: newEmail } });
    if (taken) {
      return NextResponse.json(
        { error: "Ese correo ya está en uso" },
        { status: 409 }
      );
    }
    data.email = newEmail;
    data.emailVerified = null; // el nuevo correo se vuelve a verificar
    emailChanged = true;
  }

  if (parsed.data.newPassword) {
    data.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  }

  await prisma.user.update({ where: { id: user.id }, data });

  if (emailChanged && data.email) {
    try {
      const token = await createVerificationToken(user.id);
      await sendVerificationEmail({
        to: data.email,
        name: user.fullName,
        token,
      });
    } catch (err) {
      console.error("Error enviando verificación:", err);
    }
  }

  // El cliente cierra la sesión después de esta respuesta
  return NextResponse.json({ ok: true, emailChanged });
}