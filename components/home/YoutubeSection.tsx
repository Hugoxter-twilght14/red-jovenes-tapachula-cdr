import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { VideoCard } from "@/components/videos/VideoCard";
import { getVideosPage } from "@/lib/youtube";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export async function YouTubeSection() {
  const data = await getVideosPage(1, 6);

  return (
    <section id="videos" className="py-12 md:py-16">
      <div className="mx-auto max-w-5xl px-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-purple-600">
          YouTube
        </p>
        <h2 className="mb-8 text-3xl font-bold tracking-tight">Videos</h2>

        {data && data.videos.length > 0 ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.videos.map((v) => (
                <VideoCard key={v.id} video={v} />
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link href="/videos" className={buttonVariants({ size: "lg" })}>
                Ver más videos
              </Link>
            </div>
          </>
        ) : (
          <div className="rounded-xl border p-8 text-center">
            <p className="mb-4 text-muted-foreground">
              Mira todos nuestros videos en nuestro canal de YouTube.
            </p>
            <a
              href={SITE.social.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ size: "lg" }))}
            >
              Ir al canal
            </a>
          </div>
        )}
      </div>
    </section>
  );
}