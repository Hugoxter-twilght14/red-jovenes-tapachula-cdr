import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getEventStatus, type EventSummary } from "@/lib/events";
import { formatDateRange, formatPrice, formatTime } from "@/lib/format";

export function EventCard({ event }: { event: EventSummary }) {
  const status = getEventStatus(event);
  const free = event.priceCents === 0;

  return (
    <Card className="h-full overflow-hidden pt-0">
      <div className="relative aspect-[16/10]">
        <Image
          src={event.imageUrl}
          alt={event.title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 85vw"
          className="object-cover"
        />
        <Badge
          className="absolute left-3 top-3"
          variant={status === "ongoing" ? "default" : "secondary"}
        >
          {status === "ongoing" ? "En curso" : "Próximamente"}
        </Badge>
      </div>

      <CardContent className="flex flex-1 flex-col gap-3">
        <h3 className="line-clamp-2 text-lg font-semibold">{event.title}</h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {event.shortDesc}
        </p>

        <ul className="space-y-1.5 text-sm">
          <li className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-purple-600" />
            {formatDateRange(event.startsAt, event.endsAt)}
          </li>
          <li className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-purple-600" />
            Inicia {formatTime(event.startsAt)}
          </li>
          <li className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-purple-600" />
            <span className="line-clamp-1">{event.locationName}</span>
          </li>
        </ul>

        <div className="mt-auto flex items-center justify-between pt-2">
          <span
            className={`text-base font-bold ${
              free ? "text-green-600" : "text-foreground"
            }`}
          >
            {formatPrice(event.priceCents, event.currency)}
          </span>
          <Button asChild size="sm">
            <Link href={`/eventos/${event.slug}`}>Más información</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}