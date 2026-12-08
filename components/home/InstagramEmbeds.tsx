"use client";

import Script from "next/script";

declare global {
  interface Window {
    instgrm?: { Embed?: { process?: () => void } };
  }
}

function processEmbeds() {
  try {
    window.instgrm?.Embed?.process?.();
  } catch {
    /* el script de Instagram aún no está listo; se procesa solo al cargar */
  }
}

export function InstagramEmbeds({ posts }: { posts: string[] }) {
  return (
    <>
      <div className="h-[560px] overflow-y-auto rounded-xl border bg-background p-3">
        <div className="grid justify-items-center gap-4">
          {posts.map((url) => (
            <blockquote
              key={url}
              className="instagram-media"
              data-instgrm-permalink={url}
              data-instgrm-version="14"
              style={{ maxWidth: 540, width: "100%", margin: 0 }}
            >
              <a href={url} target="_blank" rel="noopener noreferrer">
                Ver publicación en Instagram
              </a>
            </blockquote>
          ))}
        </div>
      </div>
      <Script
        src="https://www.instagram.com/embed.js"
        strategy="lazyOnload"
        onReady={processEmbeds}
      />
    </>
  );
}