import AppListPortfolioSmall from "@/components/AppListPortfolioSmall";
import SidebarSection from "@/components/SidebarSection";
import { getWorkSideProjects } from "@/lib/work-cd/items";

export default function WorkCdSideProjects() {
  const sideProjects = getWorkSideProjects();
  if (sideProjects.length === 0) return null;

  return (
    <div id="work-side-projects" className="relative z-10 bg-background scroll-mt-[7.5rem]">
      <SidebarSection label="Side Projects">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {sideProjects.map((post) => (
            <AppListPortfolioSmall key={post.slug} data={post} />
          ))}
        </div>
      </SidebarSection>
    </div>
  );
}
