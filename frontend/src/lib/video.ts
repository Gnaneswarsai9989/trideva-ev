import { assetUrl } from "./api";

export type VideoSource =
  | { kind: "instagram"; embed: string; url: string }
  | { kind: "youtube"; embed: string; url: string; thumb: string; vertical: boolean }
  | { kind: "file"; src: string; url: string }
  | { kind: "link"; url: string };

/** Works out how to play a video link: Instagram post/reel, YouTube (incl. Shorts), an uploaded file, or a plain link. */
export function parseVideo(raw: string): VideoSource {
  const url = raw.trim();
  const ig = url.match(/instagram\.com\/(?:[\w.]+\/)?(reels?|p|tv)\/([\w-]+)/i);
  if (ig) {
    const kind = ig[1].toLowerCase().startsWith("reel") ? "reel" : "p";
    return { kind: "instagram", url, embed: `https://www.instagram.com/${kind}/${ig[2]}/embed/` };
  }
  const yt = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i);
  if (yt) {
    return {
      kind: "youtube",
      url,
      vertical: /\/shorts\//i.test(url),
      embed: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&modestbranding=1&playsinline=1`,
      thumb: `https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg`,
    };
  }
  if (url.startsWith("/uploads/") || /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url) || /res\.cloudinary\.com\/[^/]+\/video\//i.test(url)) {
    return { kind: "file", url, src: assetUrl(url) ?? url };
  }
  return { kind: "link", url };
}

export const PLATFORM_LABEL: Record<VideoSource["kind"], string> = { instagram: "Instagram", youtube: "YouTube", file: "Video", link: "Video" };
