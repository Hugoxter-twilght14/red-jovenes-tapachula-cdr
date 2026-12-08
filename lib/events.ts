import { prisma } from "@/lib/prisma";

/** La inscripción se cierra cuando faltan 2 horas para terminar el evento. */
export const REGISTRATION_CLOSE_BEFORE_END_MS = 2 * 60 * 60 * 1000;

export type EventSummary = {
  id: string;
  slug: string;
  title: string;
  shortDesc: string;
  imageUrl: string;
  startsAt: Date;
  endsAt: Date;
  locationName: string;
  priceCents: number;
  currency: string;
};

export type EventStatus = "upcoming" | "ongoing" | "ended";

/** Eventos próximos o en curso (los que ya terminaron desaparecen). */
export async function getActiveEvents(): Promise<EventSummary[]> {
  return prisma.event.findMany({
    where: { published: true, endsAt: { gt: new Date() } },
    orderBy: { startsAt: "asc" },
    select: {
      id: true,
      slug: true,
      title: true,
      shortDesc: true,
      imageUrl: true,
      startsAt: true,
      endsAt: true,
      locationName: true,
      priceCents: true,
      currency: true,
    },
  });
}

export function getEventStatus(
  event: Pick<EventSummary, "startsAt" | "endsAt">,
  now: Date = new Date()
): EventStatus {
  if (now >= event.endsAt) return "ended";
  if (now >= event.startsAt) return "ongoing";
  return "upcoming";
}

/** Abierta hasta 2 horas antes de que termine el evento. */
export function isRegistrationOpen(
  event: Pick<EventSummary, "endsAt">,
  now: Date = new Date()
): boolean {
  return now.getTime() < event.endsAt.getTime() - REGISTRATION_CLOSE_BEFORE_END_MS;
}

export async function getEventBySlug(slug: string) {
  return prisma.event.findFirst({ where: { slug, published: true } });
}

export async function getUpcomingEventsPage(
  excludeId: string,
  page: number,
  pageSize: number
) {
  const where = {
    published: true,
    endsAt: { gt: new Date() },
    id: { not: excludeId },
  };

  const total = await prisma.event.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);

  const items = await prisma.event.findMany({
    where,
    orderBy: { startsAt: "asc" },
    skip: (safePage - 1) * pageSize,
    take: pageSize,
    select: {
      id: true,
      slug: true,
      title: true,
      shortDesc: true,
      imageUrl: true,
      startsAt: true,
      endsAt: true,
    },
  });

  return { items, total, totalPages, page: safePage };
}