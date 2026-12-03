export const WORK_CD_BASE = "/work";
export const WORK_CD_LAB_BASE = "/dev/work-cd";
export const WORK_CD_RESERVED = new Set(["list", "demo", "archive"]);

export function isWorkCdLabPath(pathname: string): boolean {
  return pathname === WORK_CD_LAB_BASE || pathname.startsWith(`${WORK_CD_LAB_BASE}/`);
}

export function workCdBaseFromPath(pathname: string): string {
  return isWorkCdLabPath(pathname) ? WORK_CD_LAB_BASE : WORK_CD_BASE;
}

export function workCdSlugFromPath(pathname: string): string | null {
  const prefix = `${workCdBaseFromPath(pathname)}/`;
  if (!pathname.startsWith(prefix)) return null;
  const first = pathname.slice(prefix.length).split("/")[0];
  if (!first || WORK_CD_RESERVED.has(first)) return null;
  return first;
}

export function workCdHref(pathname: string, slug?: string): string {
  const base = workCdBaseFromPath(pathname);
  return slug ? `${base}/${slug}` : base;
}

export function isWorkCdSurface(pathname: string): boolean {
  if (isWorkCdLabPath(pathname)) return true;
  if (pathname === WORK_CD_BASE) return false;
  if (!pathname.startsWith(`${WORK_CD_BASE}/`)) return false;
  const first = pathname.slice(WORK_CD_BASE.length + 1).split("/")[0];
  return Boolean(first) && !WORK_CD_RESERVED.has(first);
}
