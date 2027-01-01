import type { Metadata } from "next";
import config from "@/config";
import WorkScreen, { type WorkQuery } from "@/components/imac/WorkScreen";
import { shareImages } from "@/lib/share-metadata";

export const metadata: Metadata = {
  title: "Portfolio | Desktop of Samuel",
  description: "Websites & apps portfolio with UI/UX design showcase",
  openGraph: {
    title: "Portfolio | Desktop of Samuel",
    description: "Selected websites and apps showcase since 2015.",
    url: `${config.URL}/work`,
    images: shareImages().openGraphImages,
  },
  twitter: {
    images: shareImages().twitterImages,
  },
};

export default function WorkPage({
  searchParams,
}: {
  searchParams: WorkQuery;
}) {
  return <WorkScreen query={searchParams} />;
}
