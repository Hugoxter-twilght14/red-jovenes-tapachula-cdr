import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/tokens";
import { safeRedirect } from "@/lib/redirect";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "Verificar correo" };

type State = "ok" | "expired" | "invalid";

export default async function VerificarPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; callbackUrl?: string }>;
}) {
  const { token, callbackUrl } = await searchParams;
  const target = safeRedirect(callbackUrl, "");

  let state: State = "invalid";

  if (token) {
    const record = await prisma.verificationToken.findUnique({
      where: { tokenHash: hashToken(token) },
    });

    if (record) {
      if (record.expiresAt < new Date()) {
        state = "expired";
        await prisma.verificationToken.delete({ where: { id: record.id } });
      } else {
        await prisma.$transaction([
          prisma.user.update({
            where: { id: record.userId },
            data: { emailVerified: new Date() },
          }),
          prisma.verificationToken.deleteMany({ where: { userId: record.userId } }),
        ]);
        state = "ok";
      }
    }
  }

  const loginHref = `/login${target ? `?callbackUrl=${encodeURIComponent(target)}` : ""}`;

  return (
    <Card className="w-full max-w-md">
      <CardContent className="space-y-4 pt-6 text-center">
        {state === "ok" ? (
          <>
            <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
            <h1 className="text-xl font-semibold">¡Correo confirmado!</h1>
            <p className="text-sm text-muted-foreground">
              Tu cuenta ya está activa. Inicia sesión para continuar.
            </p>
            <Button asChild className="w-full">
              <Link href={loginHref}>Iniciar sesión</Link>
            </Button>
          </>
        ) : (
          <>
            <XCircle className="mx-auto h-12 w-12 text-red-600" />
            <h1 className="text-xl font-semibold">
              {state === "expired" ? "El enlace expiró" : "Enlace no válido"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {state === "expired"
                ? "Los enlaces duran 1 hora. Inicia sesión con tu correo y contraseña y te ofreceremos enviar uno nuevo."
                : "El enlace es incorrecto o ya fue usado. Si ya confirmaste tu correo, solo inicia sesión."}
            </p>
            <Button asChild className="w-full">
              <Link href={loginHref}>Ir a iniciar sesión</Link>
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}