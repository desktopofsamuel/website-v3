import type { Metadata } from "next";
import config from "@/config";
import WorkCdIndex from "@/components/work-cd/WorkCdIndex";

export const metadata: Metadata = {
  title: "Portfolio | Desktop of Samuel",
  description: "Websites & apps portfolio with UI/UX design showcase",
  openGraph: {
    title: "Portfolio | Desktop of Samuel",
    description: "Selected websites and apps showcase since 2015.",
    url: `${config.URL}/work`,
  },
};

export default function WorkPage() {
  return <WorkCdIndex />;
}
