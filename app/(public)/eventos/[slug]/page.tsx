import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CalendarDays, Clock, MapPin, Navigation, Ticket } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getEventBySlug, getEventStatus, isRegistrationOpen } from "@/lib/events";
import { formatDateTime, formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EnrollButton } from "@/components/events/EnrollButton";
import { parsePage } from "@/lib/pagination";
import { UpcomingList } from "@/components/events/UpComingList";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ qr?: string; page?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  return event
    ? { title: event.title, description: event.shortDesc }
    : { title: "Evento no encontrado" };
}

export default async function EventPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { qr, page } = await searchParams;

  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const session = await auth();
  const userId = session?.user?.id;

  const registration = userId
    ? await prisma.registration.findUnique({
        where: { userId_eventId: { userId, eventId: event.id } },
        select: { id: true, status: true },
      })
    : null;

  const status = getEventStatus(event);
  const free = event.priceCents === 0;
  const open = isRegistrationOpen(event);

  const hasCoords = event.lat != null && event.lng != null;
  const mapQuery = hasCoords
    ? `${event.lat},${event.lng}`
    : `${event.locationName}, ${event.address}`;
  const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=15&output=embed`;
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl sm:aspect-[21/9]">
        <Image
          src={event.imageUrl}
          alt={event.title}
          fill
          priority
          sizes="(min-width: 1024px) 1024px, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <Badge
          className="absolute left-4 top-4"
          variant={status === "ongoing" ? "default" : "secondary"}
        >
          {status === "ended"
            ? "Finalizado"
            : status === "ongoing"
              ? "En curso"
              : "Próximamente"}
        </Badge>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              {event.title}
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">{event.shortDesc}</p>
          </div>

          <section>
            <h2 className="mb-2 text-xl font-semibold">Acerca del evento</h2>
            <p className="whitespace-pre-line text-muted-foreground">
              {event.description}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-semibold">Ubicación</h2>
            <p className="flex items-start gap-2 text-sm">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-purple-600" />
              <span>
                <b>{event.locationName}</b>
                <br />
                {event.address}
              </span>
            </p>
            <div className="overflow-hidden rounded-xl border">
              <iframe
                title={`Mapa de ${event.locationName}`}
                src={mapSrc}
                className="h-72 w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-medium text-purple-600 hover:underline"
            >
              <Navigation className="h-4 w-4" />
              Cómo llegar
            </a>
          </section>
        </div>

        <aside>
          <Card className="sticky top-20">
            <CardContent className="space-y-5">
              <div className="flex items-center gap-2">
                <Ticket className="h-5 w-5 text-purple-600" />
                <span
                  className={`text-2xl font-extrabold ${free ? "text-green-600" : ""}`}
                >
                  {formatPrice(event.priceCents, event.currency)}
                </span>
              </div>

              <ul className="space-y-3 text-sm">
                <li className="flex gap-2">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-purple-600" />
                  <span>
                    <b>Inicio</b>
                    <br />
                    <span className="capitalize">{formatDateTime(event.startsAt)}</span>
                  </span>
                </li>
                <li className="flex gap-2">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-purple-600" />
                  <span>
                    <b>Fin</b>
                    <br />
                    <span className="capitalize">{formatDateTime(event.endsAt)}</span>
                  </span>
                </li>
              </ul>

              {status === "ended" ? (
                <p className="rounded-md bg-muted p-3 text-center text-sm text-muted-foreground">
                  Este evento ya finalizó.
                </p>
              ) : (
                <EnrollButton
                  eventId={event.id}
                  slug={event.slug}
                  isLoggedIn={!!userId}
                  free={free}
                  registrationOpen={open}
                  registration={registration}
                  autoOpenQr={qr === "1"}
                />
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
      <UpcomingList
            currentEventId={event.id}
            currentSlug={event.slug}
            page={parsePage(page)}
      />
    </div>
  );
}