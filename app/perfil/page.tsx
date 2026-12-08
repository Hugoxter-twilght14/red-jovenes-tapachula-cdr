import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { formatDateRange } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { QrPreviewModal } from "@/components/qr/QrPreviewModal";

export const metadata: Metadata = { title: "Mi perfil" };

const STATUS_LABEL = {
  CONFIRMED: { text: "Inscrito", variant: "default" },
  PENDING_PAYMENT: { text: "Pago pendiente", variant: "secondary" },
  CANCELLED: { text: "Cancelado", variant: "outline" },
} as const;

export default async function PerfilPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/perfil");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      registrations: {
        orderBy: { createdAt: "desc" },
        include: {
          event: {
            select: { title: true, slug: true, startsAt: true, endsAt: true },
          },
        },
      },
    },
  });
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-muted/30 py-10">
        <div className="mx-auto max-w-3xl space-y-6 px-4">
          <h1 className="text-3xl font-bold tracking-tight">Mi perfil</h1>

          <Card>
            <CardHeader>
              <CardTitle>Mis datos</CardTitle>
              <CardDescription>
                El nombre y el teléfono no se pueden modificar.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Nombre completo</Label>
                <Input value={user.fullName} disabled readOnly />
              </div>
              <div className="space-y-1.5">
                <Label>Teléfono</Label>
                <Input value={user.phone} disabled readOnly />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Correo electrónico</Label>
                <Input value={user.email} disabled readOnly />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cambiar correo o contraseña</CardTitle>
            </CardHeader>
            <CardContent>
              <ProfileForm />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Mis eventos</CardTitle>
              <CardDescription>
                Aquí verás tus inscripciones y podrás recuperar tu QR.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {user.registrations.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Aún no te has inscrito a ningún evento.{" "}
                  <Link href="/#eventos" className="text-purple-600 underline">
                    Ver eventos
                  </Link>
                </p>
              ) : (
                <ul className="divide-y">
                  {user.registrations.map((r) => {
                    const s = STATUS_LABEL[r.status];
                    return (
                      <li
                        key={r.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-3"
                      >
                        <div>
                          <Link
                            href={`/eventos/${r.event.slug}`}
                            className="font-medium hover:underline"
                          >
                            {r.event.title}
                          </Link>
                          <p className="text-sm text-muted-foreground">
                            {formatDateRange(r.event.startsAt, r.event.endsAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={s.variant}>{s.text}</Badge>
                            {r.status === "CONFIRMED" && <QrPreviewModal registrationId={r.id} />}
                            {r.status === "PENDING_PAYMENT" && (
                              <Link href={`/pago/${r.id}`} className={buttonVariants({ size: "sm" })}>
                                Pagar
                              </Link>
                            )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}