import { allStacks } from "contentlayer/generated";

export function getStacks() {
  return allStacks
    .filter((stack) => stack.draft !== true)
    .sort((a, b) => a.order - b.order);
}

export function getStack(slug: string) {
  return getStacks().find((stack) => stack.slug === slug);
}
