import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import PageHero from "@/components/PageHero";
import SidebarSection from "@/components/SidebarSection";
import StackMdx from "@/components/stack-mdx";
import config from "@/config";
import { getStack } from "@/lib/stacks";
import { shareImages } from "@/lib/share-metadata";

const stack = getStack("ai");

export const metadata: Metadata = {
  title: stack?.title ?? "How I AI",
  description: stack?.description,
  openGraph: {
    title: stack?.title ?? "How I AI",
    description: stack?.description,
    url: `${config.URL}/ai`,
    images: shareImages().openGraphImages,
  },
  twitter: {
    images: shareImages().twitterImages,
  },
};

export default function AiPage() {
  if (!stack) notFound();

  return (
    <>
      <PageHero
        eyebrow={stack.eyebrow}
        title={stack.title}
        description={stack.description}
      />
      <SidebarSection
        label="Practice"
        leftAside={
          <Link
            href="/stacks"
            className="inline-block font-body text-sm text-foreground border-b border-border hover:border-foreground transition-colors no-underline w-fit"
          >
            ← Back to stacks
          </Link>
        }
      >
        <StackMdx code={stack.body.code} />
      </SidebarSection>
    </>
  );
}
