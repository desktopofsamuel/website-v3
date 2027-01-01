import type { Metadata } from "next";
import { allWorks } from "contentlayer/generated";
import { notFound } from "next/navigation";
import CONFIG from "@/config";
import Image from "next/image";
import MDXContent from "@/components/mdx-components";
import NextPrev from "@/components/NextPrev";
import dayjs from "dayjs";
import { filteredFeaturedWorks } from "@/lib/content";
import { shareImages } from "@/lib/share-metadata";

const reserved = new Set(["list", "demo", "archive"]);

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = allWorks.find((p) => p.slug === slug);
  const hideDraft =
    Boolean(post?.draft) && process.env.NODE_ENV !== "development";
  if (!post || hideDraft) return { title: "Work Not Found" };
  const share = shareImages(post.cover);
  return {
    title: `${post.title} | Desktop of Samuel`,
    description: post.description,
    robots: post.draft ? { index: false, follow: false } : undefined,
    openGraph: {
      title: `${post.title} | Desktop of Samuel`,
      description: post.description,
      url: `${CONFIG.URL}/work/${slug}`,
      images: share.openGraphImages,
    },
    twitter: {
      images: share.twitterImages,
    },
  };
}

export async function generateStaticParams() {
  return allWorks
    .filter((post) => !post.draft && !reserved.has(post.slug))
    .map((post) => ({ slug: post.slug }));
}

export default async function WorkDetailPage({ params }: Props) {
  const { slug } = await params;
  if (reserved.has(slug)) return notFound();
  const post = allWorks.find((item) => item.slug === slug);
  if (!post) return notFound();
  if (post.draft && process.env.NODE_ENV !== "development") return notFound();

  const index = filteredFeaturedWorks.findIndex(item => item.slug === slug);
  const nextPost = index >= 0 ? filteredFeaturedWorks[index + 1] : undefined;
  const prevPost = filteredFeaturedWorks[index - 1];

  return (
    <>
      <article className="max-w-2xl mx-auto px-6 py-12">
        <header className="mb-8 flex flex-col gap-4 items-center">
          <h1 className="font-heading text-4xl font-bold text-center text-foreground">{post.title}</h1>
          <p className="text-lg text-muted-foreground text-center">{post.description}</p>
          {post.cover && (
            <div className="w-full my-6 rounded-lg overflow-hidden">
              <Image
                src={post.cover}
                alt={post.title}
                width={1200}
                height={800}
                className="w-full h-auto object-contain rounded-lg"
                priority
              />
            </div>
          )}
        </header>
        <section className="mb-8">
          <MDXContent code={post.body.code} />
        </section>
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8">
          <div>
            <div className="text-muted-foreground text-sm mb-1">Role</div>
            <div className="font-heading text-2xl">{post.role}</div>
          </div>
          <div>
            <div className="text-muted-foreground text-sm mb-1">Industry</div>
            <div className="font-heading text-2xl">{post.tags?.join(", ")}</div>
          </div>
          {post.year && (
            <div>
              <div className="text-muted-foreground text-sm mb-1">Timeframe</div>
              <div className="font-heading text-2xl">{post.year}</div>
            </div>
          )}
          {post.platform && (
            <div>
              <div className="text-muted-foreground text-sm mb-1">Platforms</div>
              <div className="font-heading text-2xl">{post.platform}</div>
            </div>
          )}
        </section>
        <div className="text-muted-foreground text-sm mt-12 mb-8 text-center">
          Last update on {dayjs(post.date).format("MMM DD, YYYY")}
        </div>
        <NextPrev nextPost={nextPost} prevPost={prevPost} />
      </article>
    </>
  );
}
