import type { Metadata } from "next";
import Link from "@/components/AppLink";
import PageHero from "@/components/PageHero";
import SidebarSection from "@/components/SidebarSection";
import StackMdx from "@/components/stack-mdx";
import config from "@/config";
import { getStacks } from "@/lib/stacks";
import { shareImages } from "@/lib/share-metadata";

export const metadata: Metadata = {
  title: "Stacks",
  description: "Everyday tools, and how I use AI.",
  openGraph: {
    title: "Stacks",
    description: "Everyday tools, and how I use AI.",
    url: `${config.URL}/stacks`,
    images: shareImages().openGraphImages,
  },
  twitter: {
    images: shareImages().twitterImages,
  },
};

export default function StacksPage() {
  const stacks = getStacks();

  return (
    <>
      <PageHero
        eyebrow="Setup"
        title="Stacks"
        description="Everyday tools, and how I actually work with AI."
      />
      {stacks.map((stack) => (
        <SidebarSection
          key={stack.slug}
          id={stack.slug}
          label={stack.title}
          href={`/${stack.slug}`}
          leftAside={
            <Link
              href={`/${stack.slug}`}
              className="inline-block font-body text-sm text-foreground border-b border-border hover:border-foreground transition-colors no-underline w-fit"
            >
              View →
            </Link>
          }
        >
          <StackMdx code={stack.body.code} />
        </SidebarSection>
      ))}
    </>
  );
}
