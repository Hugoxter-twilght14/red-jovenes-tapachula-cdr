"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import type { EventSummary } from "@/lib/events";

type Props = {
  events: Pick<EventSummary, "id" | "slug" | "title" | "imageUrl">[];
};

export function HeroSlider({ events }: Props) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [selected, setSelected] = React.useState(0);
  const autoplay = React.useRef(
    Autoplay({ delay: 4500, stopOnInteraction: false })
  );

  React.useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelected(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-purple-700 to-fuchsia-600 pb-8 pt-6 text-white">
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-fuchsia-400/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-indigo-300/30 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-4">
        <div className="relative">
          {/* Logo fijo sobre el slider */}
          <div className="absolute left-3 top-3 z-20 rounded-full bg-white/90 p-1.5 shadow-lg backdrop-blur">
            <Image
              src="/logo.svg"
              alt="Logo RED Jóvenes"
              width={56}
              height={56}
              priority
            />
          </div>

          {events.length > 0 ? (
            <Carousel
              setApi={setApi}
              opts={{ loop: events.length > 1 }}
              plugins={[autoplay.current]}
              className="w-full"
            >
              <CarouselContent className="ml-0">
                {events.map((event, i) => (
                  <CarouselItem key={event.id} className="pl-0">
                    <Link
                      href={`/eventos/${event.slug}`}
                      className="relative block aspect-[16/9] overflow-hidden rounded-2xl sm:aspect-[21/9]"
                    >
                      <Image
                        src={event.imageUrl}
                        alt={event.title}
                        fill
                        priority={i === 0}
                        sizes="(min-width: 1024px) 1024px, 100vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <p className="absolute bottom-4 left-4 right-4 text-lg font-semibold drop-shadow sm:text-2xl">
                        {event.title}
                      </p>
                    </Link>
                  </CarouselItem>
                ))}
              </CarouselContent>
            </Carousel>
          ) : (
            <div className="flex aspect-[16/9] items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-center backdrop-blur sm:aspect-[21/9]">
              <p className="px-6 text-lg font-medium">
                Muy pronto anunciaremos nuevos eventos
              </p>
            </div>
          )}
        </div>

        {/* Indicadores (sin flechas) */}
        {events.length > 1 && (
          <div className="mt-4 flex justify-center gap-2">
            {events.map((event, i) => (
              <button
                key={event.id}
                type="button"
                aria-label={`Ir al evento ${i + 1}`}
                onClick={() => api?.scrollTo(i)}
                className={`h-2 rounded-full transition-all ${
                  i === selected ? "w-6 bg-white" : "w-2 bg-white/50"
                }`}
              />
            ))}
          </div>
        )}

        <h1 className="mt-6 text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
          RED Jóvenes
        </h1>
        <p className="text-center text-white/80">CDR Tapachula</p>
      </div>
    </section>
  );
}