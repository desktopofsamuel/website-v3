import type { Metadata } from "next";
import { allWorks } from "contentlayer/generated";
import { sortByDate } from "@/utils";
import AppListPortfolio from "@/components/AppListPortfolio";
import AppListPortfolioSmall from "@/components/AppListPortfolioSmall";
import SidebarSection from "@/components/SidebarSection";
import config from "@/config";
import PageHero from "@/components/PageHero";
import Link from "@/components/AppLink";
import { shareImages } from "@/lib/share-metadata";

export const metadata: Metadata = {
  title: "Portfolio list | Desktop of Samuel",
  description: "Selected websites and apps showcase since 2015.",
  openGraph: {
    title: "Portfolio list | Desktop of Samuel",
    description: "Selected websites and apps showcase since 2015.",
    url: `${config.URL}/work/list`,
    images: shareImages().openGraphImages,
  },
  twitter: {
    images: shareImages().twitterImages,
  },
};

export default function WorkListPage() {
  const works = allWorks;
  const featured = works.filter((post) => post.feature === true && post.draft !== true).sort(sortByDate);
  const sideProjects = works.filter((post) => post.feature !== true && post.draft !== true).sort(sortByDate);

  return (
    <>
      <PageHero
        eyebrow="Projects"
        title="Portfolio"
        description={
          <>
            Selected websites and apps showcase since 2015.{" "}
            <Link href="/work" className="underline underline-offset-2">
              iMac view
            </Link>
          </>
        }
      />
      <SidebarSection label="Featured">
        <div className="flex flex-col gap-6">
          {featured.map((post) => (
            <AppListPortfolio key={post.slug} data={post} />
          ))}
        </div>
      </SidebarSection>

      <SidebarSection label="Side Projects">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {sideProjects.map((post) => (
            <AppListPortfolioSmall key={post.slug} data={post} />
          ))}
        </div>
      </SidebarSection>
    </>
  );
}
