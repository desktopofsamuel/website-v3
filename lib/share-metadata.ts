import type { Metadata } from "next";
import config from "@/config";

export const DEFAULT_SHARE_IMAGE_PATH = "/opengraph.png";

export const DEFAULT_SHARE_IMAGE = {
  url: `${config.URL}${DEFAULT_SHARE_IMAGE_PATH}`,
  width: 1200,
  height: 630,
  alt: "Desktop of Samuel",
} as const;

export function absoluteShareImageUrl(src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  const path = src.startsWith("/") ? src : `/${src}`;
  return `${config.URL}${path}`;
}

export function shareImages(cover?: string | null): {
  openGraphImages: NonNullable<Metadata["openGraph"]>["images"];
  twitterImages: string[];
} {
  if (cover) {
    const url = absoluteShareImageUrl(cover);
    return {
      openGraphImages: [url],
      twitterImages: [url],
    };
  }

  return {
    openGraphImages: [DEFAULT_SHARE_IMAGE],
    twitterImages: [DEFAULT_SHARE_IMAGE.url],
  };
}
