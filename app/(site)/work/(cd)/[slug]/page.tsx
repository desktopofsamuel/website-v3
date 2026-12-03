import type { Metadata } from "next";
import { allWorks } from "contentlayer/generated";
import { notFound } from "next/navigation";
import CONFIG from "@/config";
import { WORK_CD_RESERVED } from "@/lib/work-cd/path";
import WorkCdArticle from "@/components/work-cd/WorkCdArticle";
import WorkCdDetailMotion from "@/components/work-cd/WorkCdDetailMotion";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = allWorks.find((p) => p.slug === slug);
  const hideDraft = Boolean(post?.draft) && process.env.NODE_ENV !== "development";
  if (!post || hideDraft) return { title: "Work Not Found" };
  return {
    title: `${post.title} | Desktop of Samuel`,
    description: post.description,
    robots: post.draft ? { index: false, follow: false } : undefined,
    openGraph: {
      title: `${post.title} | Desktop of Samuel`,
      description: post.description,
      url: `${CONFIG.URL}/work/${slug}`,
      images: post.cover ? [post.cover] : [],
    },
  };
}

export async function generateStaticParams() {
  return allWorks
    .filter((post) => !post.draft && !WORK_CD_RESERVED.has(post.slug))
    .map((post) => ({ slug: post.slug }));
}

export default async function WorkDetailPage({ params }: Props) {
  const { slug } = await params;
  if (WORK_CD_RESERVED.has(slug)) return notFound();
  const post = allWorks.find((item) => item.slug === slug);
  if (!post) return notFound();
  if (post.draft && process.env.NODE_ENV !== "development") return notFound();

  return (
    <WorkCdDetailMotion>
      <WorkCdArticle
        title={post.title}
        description={post.description}
        cover={post.cover}
        role={post.role}
        tags={post.tags}
        year={post.year}
        platform={post.platform}
        date={post.date}
        code={post.body.code}
      />
    </WorkCdDetailMotion>
  );
}
