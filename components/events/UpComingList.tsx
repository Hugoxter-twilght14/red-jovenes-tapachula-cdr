import Image from "next/image";
import Link from "next/link";
import { getUpcomingEventsPage } from "@/lib/events";
import { formatDateRange } from "@/lib/format";
import { SmartPagination } from "@/components/events/SmartPagination";

const PAGE_SIZE = 5;

export async function UpcomingList({
  currentEventId,
  currentSlug,
  page,
}: {
  currentEventId: string;
  currentSlug: string;
  page: number;
}) {
  const { items, total, totalPages, page: safePage } =
    await getUpcomingEventsPage(currentEventId, page, PAGE_SIZE);

  if (total === 0) return null;

  return (
    <section id="proximos" className="mt-14 scroll-mt-20 border-t pt-10">
      <h2 className="text-2xl font-bold tracking-tight">Próximos eventos</h2>

      <ul className="mt-6 space-y-4">
        {items.map((e) => (
          <li key={e.id}>
            <Link
              href={`/eventos/${e.slug}`}
              className="group flex gap-4 rounded-xl border p-3 transition hover:bg-muted/50"
            >
              <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-lg sm:h-28 sm:w-44">
                <Image
                  src={e.imageUrl}
                  alt={e.title}
                  fill
                  sizes="176px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <h3 className="line-clamp-1 font-semibold group-hover:text-purple-700">
                  {e.title}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {formatDateRange(e.startsAt, e.endsAt)}
                </p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {e.shortDesc}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <SmartPagination
        current={safePage}
        total={totalPages}
        basePath={`/eventos/${currentSlug}`}
        anchor="#proximos"
      />
    </section>
  );
}