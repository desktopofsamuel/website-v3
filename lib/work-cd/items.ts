import { allWorks } from "contentlayer/generated";
import { sortByDate } from "@/utils";
import { albumForWork, type WorkCaseItem } from "@/lib/work-cd/cases";

function isPublishedOrDevDraft(work: (typeof allWorks)[number]) {
  if (work.draft !== true) return true;
  return process.env.NODE_ENV === "development";
}

export function getWorkCdItems(): WorkCaseItem[] {
  return allWorks
    .filter((work) => work.feature === true && isPublishedOrDevDraft(work))
    .sort(sortByDate)
    .map((work, index) => ({
      slug: work.slug,
      title: work.title,
      subtitle: work.subtitle,
      description: work.description,
      color: work.color ?? "#1D262E",
      album: albumForWork(work, index),
    }));
}

export function getWorkSideProjects() {
  return allWorks
    .filter((work) => work.feature !== true && work.draft !== true)
    .sort(sortByDate);
}
