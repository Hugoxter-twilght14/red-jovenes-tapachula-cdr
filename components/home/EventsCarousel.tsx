"use client";

import * as React from "react";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { EventCard } from "@/components/events/EventCard";
import type { EventSummary } from "@/lib/events";

export function EventsCarousel({ events }: { events: EventSummary[] }) {
  const autoplay = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  return (
    <section id="eventos" className="bg-muted/40 py-12 md:py-16">
      <div className="mx-auto max-w-5xl px-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-purple-600">
          Agenda
        </p>
        <h2 className="mb-8 text-3xl font-bold tracking-tight">Eventos</h2>

        {events.length === 0 ? (
          <p className="text-muted-foreground">
            No hay eventos próximos por ahora. ¡Vuelve pronto!
          </p>
        ) : (
          <Carousel
            opts={{ align: "start", loop: events.length > 3 }}
            plugins={[autoplay.current]}
          >
            <CarouselContent>
              {events.map((event) => (
                <CarouselItem
                  key={event.id}
                  className="basis-[85%] sm:basis-1/2 lg:basis-1/3"
                >
                  <EventCard event={event} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        )}
      </div>
    </section>
  );
}