import type { Metadata } from "next";
import Image from "next/image";
import { buttonVariants } from "@/components/ui/button";
import { SmartPagination } from "@/components/events/SmartPagination";
import { VideoCard } from "@/components/videos/VideoCard";
import { getChannel, getVideosPage } from "@/lib/youtube";
import { parsePage } from "@/lib/pagination";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Videos" };

const PAGE_SIZE = 10;
const compact = new Intl.NumberFormat("es-MX", { notation: "compact" });

export default async function VideosPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const [channel, data] = await Promise.all([
    getChannel(),
    getVideosPage(parsePage(page), PAGE_SIZE),
  ]);

  const channelUrl = channel?.url ?? SITE.social.youtube;
  const subscribeUrl = `${channelUrl}${channelUrl.includes("?") ? "&" : "?"}sub_confirmation=1`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="relative aspect-[16/4] overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-700 via-purple-700 to-fuchsia-600">
        {channel?.banner && (
          <Image
            src={channel.banner}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 1024px, 100vw"
            className="object-cover"
          />
        )}
      </div>

      <div className="mt-5 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border bg-muted sm:h-28 sm:w-28">
          {channel?.avatar && (
            <Image src={channel.avatar} alt={channel.title} fill sizes="112px" className="object-cover" />
          )}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold tracking-tight">
            {channel?.title ?? SITE.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {channel?.handle}
            {channel?.subscribers != null &&
              ` · ${compact.format(channel.subscribers)} suscriptores`}
            {data && ` · ${data.total} videos`}
          </p>
        </div>
        <a
          href={subscribeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ size: "lg" }),
            "bg-red-600 text-white hover:bg-red-700"
          )}
        >
          Suscribirme
        </a>
      </div>

      <div className="mt-10 border-t pt-8">
        {data && data.videos.length > 0 ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.videos.map((v) => (
                <VideoCard key={v.id} video={v} />
              ))}
            </div>
            <SmartPagination
              current={data.page}
              total={data.totalPages}
              basePath="/videos"
            />
          </>
        ) : (
          <p className="py-10 text-center text-muted-foreground">
            Por ahora no pudimos cargar los videos. Visita nuestro canal en YouTube.
          </p>
        )}
      </div>
    </div>
  );
}