/** Solo permite rutas internas (evita open redirect). */
export function safeRedirect(url?: string | null, fallback = "/") {
  if (!url) return fallback;
  if (!url.startsWith("/") || url.startsWith("//")) return fallback;
  return url;
}