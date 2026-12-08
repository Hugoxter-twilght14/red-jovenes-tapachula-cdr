const API = "https://www.googleapis.com/youtube/v3";
const KEY = process.env.YOUTUBE_API_KEY;
const CHANNEL_ID = process.env.YOUTUBE_CHANNEL_ID;
const MAX_VIDEOS = 200;

export type YtChannel = {
  title: string;
  handle: string;
  avatar: string;
  banner: string | null;
  subscribers: number | null;
  url: string;
};

export type YtVideo = {
  id: string;
  title: string;
  thumbnail: string;
  views: number;
  likes: number | null;
  publishedAt: string;
};

export const isYouTubeConfigured = () => !!KEY && !!CHANNEL_ID;

async function yt<T>(path: string, params: Record<string, string>): Promise<T> {
  const url = new URL(`${API}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  url.searchParams.set("key", KEY!);

  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`YouTube API ${res.status}`);
  return res.json() as Promise<T>;
}

export async function getChannel(): Promise<YtChannel | null> {
  if (!isYouTubeConfigured()) return null;
  try {
    const data = await yt<{ items?: any[] }>("channels", {
      part: "snippet,statistics,brandingSettings",
      id: CHANNEL_ID!,
    });
    const c = data.items?.[0];
    if (!c) return null;

    const banner = c.brandingSettings?.image?.bannerExternalUrl as string | undefined;
    const handle = (c.snippet.customUrl as string | undefined) ?? "";

    return {
      title: c.snippet.title,
      handle,
      avatar: c.snippet.thumbnails?.high?.url ?? c.snippet.thumbnails?.default?.url,
      banner: banner ? `${banner}=w1280` : null,
      subscribers: c.statistics?.hiddenSubscriberCount
        ? null
        : Number(c.statistics?.subscriberCount ?? 0),
      url: handle.startsWith("@")
        ? `https://www.youtube.com/${handle}`
        : `https://www.youtube.com/channel/${CHANNEL_ID}`,
    };
  } catch (err) {
    console.error("[youtube] canal:", err);
    return null;
  }
}

async function getAllVideoIds(): Promise<string[]> {
  // La lista de "subidas" de un canal es la misma ID cambiando UC por UU
  const uploads = CHANNEL_ID!.replace(/^UC/, "UU");
  const ids: string[] = [];
  let pageToken: string | undefined;

  while (ids.length < MAX_VIDEOS) {
    const params: Record<string, string> = {
      part: "contentDetails",
      playlistId: uploads,
      maxResults: "50",
    };
    if (pageToken) params.pageToken = pageToken;

    const data = await yt<{
      items: { contentDetails: { videoId: string } }[];
      nextPageToken?: string;
    }>("playlistItems", params);

    ids.push(...data.items.map((i) => i.contentDetails.videoId));
    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }
  return ids.slice(0, MAX_VIDEOS);
}

export async function getVideosPage(page: number, pageSize: number) {
  if (!isYouTubeConfigured()) return null;
  try {
    const all = await getAllVideoIds();
    const totalPages = Math.max(1, Math.ceil(all.length / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const slice = all.slice((safePage - 1) * pageSize, safePage * pageSize);

    if (slice.length === 0) {
      return { videos: [] as YtVideo[], total: 0, totalPages: 1, page: 1 };
    }

    const data = await yt<{ items: any[] }>("videos", {
      part: "snippet,statistics",
      id: slice.join(","),
    });

    const byId = new Map(data.items.map((v) => [v.id as string, v]));
    const videos: YtVideo[] = slice
      .map((id) => byId.get(id))
      .filter(Boolean)
      .map((v) => ({
        id: v.id,
        title: v.snippet.title,
        thumbnail:
          v.snippet.thumbnails?.maxres?.url ??
          v.snippet.thumbnails?.high?.url ??
          v.snippet.thumbnails?.medium?.url,
        views: Number(v.statistics?.viewCount ?? 0),
        likes: v.statistics?.likeCount != null ? Number(v.statistics.likeCount) : null,
        publishedAt: v.snippet.publishedAt,
      }));

    return { videos, total: all.length, totalPages, page: safePage };
  } catch (err) {
    console.error("[youtube] videos:", err);
    return null;
  }
}