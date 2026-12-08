"use client";

import * as React from "react";
import Image from "next/image";
import Autoplay from "embla-carousel-autoplay";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Img = { id: string; url: string; caption: string | null };

export function GalleryCarousel({ images }: { images: Img[] }) {
  const [selected, setSelected] = React.useState<Img | null>(null);
  const [autoplay] = React.useState(() =>
    Autoplay({ delay: 3500, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  return (
    <>
      <Carousel
        opts={{ align: "start", loop: images.length > 3 }}
        plugins={[autoplay]}
      >
        <CarouselContent>
          {images.map((img) => (
            <CarouselItem key={img.id} className="basis-[80%] sm:basis-1/2 lg:basis-1/3">
              <button
                type="button"
                onClick={() => setSelected(img)}
                className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl"
                aria-label={img.caption ?? "Ver imagen"}
              >
                <Image
                  src={img.url}
                  alt={img.caption ?? "Foto del grupo de jóvenes"}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 80vw"
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
              </button>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="gap-3 p-3 sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="sr-only">
              {selected?.caption ?? "Imagen de la galería"}
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
                <Image
                  src={selected.url}
                  alt={selected.caption ?? "Foto del grupo de jóvenes"}
                  fill
                  sizes="(min-width: 768px) 768px, 100vw"
                  className="object-contain"
                />
              </div>
              {selected.caption && (
                <p className="text-center text-sm text-muted-foreground">
                  {selected.caption}
                </p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}