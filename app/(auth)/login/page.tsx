import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm } from "@/components/auth/LoginForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { safeRedirect } from "@/lib/redirect";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; cambio?: string }>;
}) {
  const { callbackUrl, cambio } = await searchParams;
  const target = safeRedirect(callbackUrl);

  const session = await auth();
  if (session?.user) redirect(target);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl">Iniciar sesión</CardTitle>
        <CardDescription>Entra con tu correo y contraseña.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {cambio && (
          <p className="rounded-md bg-green-50 p-3 text-sm text-green-700">
            Tus datos se actualizaron. Inicia sesión con tu nuevo correo o contraseña.
          </p>
        )}
        <LoginForm callbackUrl={target} />
      </CardContent>
    </Card>
  );
}