import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { AlertTriangle, CalendarDays, MapPin } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { isRegistrationOpen } from "@/lib/events";
import { formatDateRange, formatPrice } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { PayButton } from "@/components/events/PayButton";
import { PaymentStatusPoller } from "@/components/events/PaymentStatusPoller";

export const metadata: Metadata = { title: "Pago de inscripción" };

type Props = {
  params: Promise<{ registrationId: string }>;
  searchParams: Promise<{ status?: string }>;
};

export default async function PagoPage({ params, searchParams }: Props) {
  const { registrationId } = await params;
  const { status } = await searchParams;

  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/pago/${registrationId}`)}`);
  }

  const reg = await prisma.registration.findUnique({
    where: { id: registrationId },
    include: {
      event: true,
      payments: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });
  if (!reg || reg.userId !== session.user.id) notFound();

  const { event } = reg;
  const open = isRegistrationOpen(event);
  const lastFailed = !!reg.payments[0]?.failureReason;
  const eventHref = `/eventos/${event.slug}`;

  let content: React.ReactNode;

  if (status === "success") {
    content = <PaymentStatusPoller registrationId={reg.id} slug={event.slug} />;
  } else if (reg.status === "CONFIRMED") {
    content = (
      <div className="space-y-3 text-center">
        <p className="font-semibold text-green-700">Ya estás inscrito a este evento.</p>
        <Link href={`${eventHref}?qr=1`} className={`${buttonVariants()} w-full`}>
          Ver mi QR
        </Link>
      </div>
    );
  } else if (!open) {
    content = (
      <div className="space-y-3 text-center">
        <p className="text-sm text-muted-foreground">
          Las inscripciones a este evento ya están cerradas.
        </p>
        <Link href={eventHref} className={`${buttonVariants({ variant: "outline" })} w-full`}>
          Volver al evento
        </Link>
      </div>
    );
  } else {
    content = (
      <div className="space-y-4">
        {status === "cancelled" && (
          <p className="flex items-start gap-2 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            Cancelaste el pago. Tu lugar no se guarda hasta que pagues; puedes intentarlo de nuevo.
          </p>
        )}
        {lastFailed && status !== "cancelled" && (
          <p className="flex items-start gap-2 rounded-md bg-red-50 p-3 text-sm text-red-700">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            Tu último intento de pago no se completó. Puedes intentarlo de nuevo.
          </p>
        )}
        <PayButton registrationId={reg.id} />
        <p className="text-center text-xs text-muted-foreground">
          Pago seguro con Stripe. Al confirmarse el pago recibirás tu QR por correo.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <Card className="overflow-hidden pt-0">
        <div className="relative aspect-[16/8]">
          <Image
            src={event.imageUrl}
            alt={event.title}
            fill
            sizes="448px"
            className="object-cover"
          />
        </div>
        <CardContent className="space-y-5">
          <div>
            <h1 className="text-xl font-bold">{event.title}</h1>
            <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-purple-600" />
                {formatDateRange(event.startsAt, event.endsAt)}
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-purple-600" />
                {event.locationName}
              </li>
            </ul>
          </div>

          <div className="flex items-center justify-between border-y py-3">
            <span className="text-sm text-muted-foreground">Total a pagar</span>
            <span className="text-2xl font-extrabold">
              {formatPrice(event.priceCents, event.currency)}
            </span>
          </div>

          {content}
        </CardContent>
      </Card>
    </div>
  );
}