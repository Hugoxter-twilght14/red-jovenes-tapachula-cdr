import Image from "next/image";
import { ThumbsUp } from "lucide-react";
import type { YtVideo } from "@/lib/youtube";
import { formatShortDate } from "@/lib/format";

const compact = new Intl.NumberFormat("es-MX", { notation: "compact" });

export function VideoCard({ video }: { video: YtVideo }) {
  return (
    <a
      href={`https://www.youtube.com/watch?v=${video.id}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group block space-y-2"
    >
      <div className="relative aspect-video overflow-hidden rounded-xl bg-muted">
        <Image
          src={video.thumbnail}
          alt={video.title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-300 group-hover:scale-105"
        />
      </div>
      <h3 className="line-clamp-2 font-semibold leading-snug group-hover:text-purple-700">
        {video.title}
      </h3>
      <p className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
        <span>{compact.format(video.views)} vistas</span>
        {video.likes !== null && (
          <span className="inline-flex items-center gap-1">
            <ThumbsUp className="h-3 w-3" />
            {compact.format(video.likes)}
          </span>
        )}
        <span>{formatShortDate(new Date(video.publishedAt))}</span>
      </p>
    </a>
  );
}