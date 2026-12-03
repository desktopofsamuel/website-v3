const CAREER_START_YEAR = 2015;
const YEAR_BUCKET = 5;
const MIN_YEARS = 10;

/** Floors to 10+, then 15+, 20+, … so copy stays ambiguous until the next five. */
export function experienceYearsLabel() {
  const years = new Date().getFullYear() - CAREER_START_YEAR;
  const bucket = Math.max(
    MIN_YEARS,
    Math.floor(years / YEAR_BUCKET) * YEAR_BUCKET,
  );
  return `${bucket}+`;
}
