export type MapInfo = { embedSrc: string; link: string };

const COORDS = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/;

const embedFromQuery = (q: string) =>
  `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=17&output=embed`;
const linkFromQuery = (q: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

/** Saca "lat,lng" o texto de búsqueda de una URL larga de Google Maps. */
function queryFromUrl(url: string): string | null {
  // El pin real del lugar (más preciso que el centro del mapa)
  let m = url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (m) return `${m[1]},${m[2]}`;

  // Centro del mapa
  m = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (m) return `${m[1]},${m[2]}`;

  try {
    const u = new URL(url);
    const q =
      u.searchParams.get("q") ??
      u.searchParams.get("query") ??
      u.searchParams.get("ll");
    if (q) return q;
  } catch {
    /* no es una URL válida */
  }
  return null;
}

export async function resolveMap(opts: {
  mapUrl?: string;
  mapLink?: string;
  fallbackQuery: string;
}): Promise<MapInfo> {
  const fallback: MapInfo = {
    embedSrc: embedFromQuery(opts.fallbackQuery),
    link: linkFromQuery(opts.fallbackQuery),
  };

  let input = (opts.mapUrl ?? "").trim();
  if (!input) return fallback;

  // 1) Código de "Insertar un mapa": se usa el src tal cual
  const iframeSrc = input.match(/src=["']([^"']+)["']/i)?.[1];
  if (iframeSrc) input = iframeSrc;

  if (/^https:\/\/www\.google\.com\/maps\/embed/i.test(input)) {
    return {
      embedSrc: input,
      link: opts.mapLink?.trim() || fallback.link,
    };
  }

  // 2) Coordenadas sueltas
  if (COORDS.test(input)) {
    const q = input.replace(/\s/g, "");
    return { embedSrc: embedFromQuery(q), link: linkFromQuery(q) };
  }

  // 3) Enlace de Google Maps (corto o largo)
  if (!/^https?:\/\//i.test(input)) return fallback;

  let finalUrl = input;
  if (/(maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(input)) {
    try {
      const res = await fetch(input, {
        redirect: "follow",
        next: { revalidate: 86400 },
      });
      finalUrl = res.url || input;
    } catch {
      return { ...fallback, link: input };
    }
  }

  const q = queryFromUrl(finalUrl);
  if (!q) return { ...fallback, link: input };

  return { embedSrc: embedFromQuery(q), link: input };
}