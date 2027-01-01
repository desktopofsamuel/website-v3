import { allPhotos } from "contentlayer/generated";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import dayjs from "dayjs";
import PhotoPostGallery from "@/components/PhotoPostGallery";
import PageHero from "@/components/PageHero";
import type { LightboxItem } from "@/components/Lightbox";
import { shareImages } from "@/lib/share-metadata";

import { parseGridItemsFromMdx } from "@/lib/photo-mdx-parser";

type Props = {
  params: Promise<{ slug: string }>;
};

// Generate metadata for each photo
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = allPhotos.find((post) => post.slug === slug);

  if (!post || post.draft) {
    return {
      title: "Photo Not Found",
      description: "The requested photo could not be found.",
    };
  }

  const share = shareImages(post.cover);

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.date,
      authors: ["Samuel W."],
      images: share.openGraphImages,
    },
    twitter: {
      images: share.twitterImages,
    },
  };
}

// Generate static params for all photos
export async function generateStaticParams() {
  return allPhotos
    .filter((post) => !post.draft)
    .map((post) => ({ slug: post.slug }));
}

/** Extract gallery images from photo MDX in document order. */
function extractImages(raw: string): LightboxItem[] {
  const gridItems = parseGridItemsFromMdx(raw);
  if (gridItems.length > 0) {
    return gridItems.map((item) => ({
      src: item.src,
      alt: "",
    }));
  }

  const matches = [...raw.matchAll(/!\[([^\]]*)\]\(([^)\s]+)/g)];
  return matches.map((m) => ({ src: m[2].trim(), alt: m[1].trim() }));
}

export default async function SinglePhotoPage({ params }: Props) {
  const { slug } = await params;
  const post = allPhotos.find((post) => post.slug === slug);

  if (!post || post.draft) {
    notFound();
  }

  const items = extractImages(post.body.raw);

  return (
    <>
      <PageHero
        variant="centered"
        eyebrow={dayjs(post.date).format("MMM D, YYYY")}
        title={post.title}
      />
      <article className="max-w-4xl mx-auto px-page pb-12">
        <PhotoPostGallery items={items} code={post.body.code} />
      </article>
    </>
  );
}
