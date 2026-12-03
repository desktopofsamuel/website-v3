import { getWorkCdItems } from "@/lib/work-cd/items";
import WorkCdStage from "@/components/work-cd/WorkCdStage";
import WorkCdSideProjects from "@/components/work-cd/WorkCdSideProjects";

export default function WorkCdSiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WorkCdStage items={getWorkCdItems()} variant="site" after={<WorkCdSideProjects />}>
      {children}
    </WorkCdStage>
  );
}
