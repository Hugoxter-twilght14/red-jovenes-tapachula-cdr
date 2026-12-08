import { getGalleryImages } from "@/lib/gallery";
import { GalleryCarousel } from "@/components/home/GalleryCarousel";

export async function GallerySection() {
  const images = await getGalleryImages();
  if (images.length === 0) return null;

  return (
    <section id="galeria" className="py-12 md:py-16">
      <div className="mx-auto max-w-5xl px-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-purple-600">
          Momentos
        </p>
        <h2 className="mb-8 text-3xl font-bold tracking-tight">Galería</h2>
        <GalleryCarousel
          images={images.map((i) => ({ id: i.id, url: i.url, caption: i.caption }))}
        />
      </div>
    </section>
  );
}