import Image from "next/image";
import { Finder, FinderBar } from "./Finder";
import Link from "@/components/AppLink";
import { filteredFeaturedWorks, filteredWorks } from "@/lib/content";
import {
  TbArrowLeft,
  TbArrowRight,
  TbArrowUpRight,
  TbLayoutGrid,
  TbLock,
  TbPresentation,
} from "react-icons/tb";
import css from "./screen.module.css";

const modes = { finder: "Finder", browser: "Browser", slides: "Slides" };
export type WorkQuery = Promise<{ view?: string; project?: string }>;

export default async function WorkScreen({
  query,
}: {
  query: WorkQuery;
}) {
  const { view, project } = await query;
  const mode = view === "browser" || view === "slides" ? view : "finder";
  const items = filteredFeaturedWorks;
  const index = Math.max(
    0,
    items.findIndex((item) => item.slug === project),
  );
  const active = items[index];
  const side = filteredWorks.filter((item) => !item.feature);
  const overview = (i: number) =>
    `/work?view=${mode}&project=${items[(i + items.length) % items.length].slug}`;
  const detail = (id: string) => `/work/${id}`;
  const count = (i: number) => String(i + 1).padStart(2, "0");
  const cover = (item: typeof active) =>
    item.cover && (
      <Image
        src={item.cover}
        alt=""
        width={1200}
        height={750}
        sizes="(max-width: 720px) 94vw, 650px"
      />
    );
  const open = (
    <Link className={css.open} href={detail(active.slug)}>
      Read case study <TbArrowUpRight />
    </Link>
  );
  const arrows = (
    <div className={css.arrows}>
      <Link href={overview(index - 1)} aria-label="Previous project">
        <TbArrowLeft />
      </Link>
      {count(index)} / {count(items.length - 1)}
      <Link href={overview(index + 1)} aria-label="Next project">
        <TbArrowRight />
      </Link>
    </div>
  );
  return (
    <div
      className={`${css.desk} ${mode === "finder" ? css.finderMode : ""}`}
      data-mode={mode}
      data-work-screen=""
    >
      <div className={css.monitor}>
        <div className={css.screen}>
          {mode === "finder" ? (
            <FinderBar index={index} />
          ) : (
            <div className={css.bar}>
              <Link href={`/?focus=work&project=${active.slug}`}>
                <TbArrowLeft /> Desk
              </Link>
              <span>
                {mode === "browser" ? (
                  <>
                    <TbLock /> desktopofsamuel.com/work
                  </>
                ) : (
                  <>
                    <TbPresentation /> Selected work
                  </>
                )}
              </span>
              <Link href="/work/list" aria-label="View project list">
                <TbLayoutGrid /> List
              </Link>
            </div>
          )}
          <div
            className={css.viewport}
            key={mode}
            tabIndex={0}
            aria-label="iMac display"
          >
            {mode === "browser" && (
              <div className={css.browser}>
                <h1>Selected work</h1>
                {items.map((item, i) => (
                  <Link
                    key={item.slug}
                    href={detail(item.slug)}
                    className={css.story}
                  >
                    <div>
                      <small>
                        {count(i)} / {item.subtitle}
                      </small>
                      <h2>{item.title}</h2>
                      <p>{item.description}</p>
                      <span className={css.open}>
                        Read case study <TbArrowUpRight />
                      </span>
                    </div>
                    {cover(item)}
                  </Link>
                ))}
              </div>
            )}
            {mode === "finder" && <Finder index={index} />}
            {mode === "slides" && (
              <div className={css.slides}>
                <div className={css.slide}>
                  <Link
                    href={detail(active.slug)}
                    aria-label={active.title}
                  >
                    {cover(active)}
                  </Link>
                  <div>
                    <small>
                      {active.subtitle} · {active.year}
                    </small>
                    <h1>{active.title}</h1>
                    {open}
                  </div>
                </div>
                <div className={css.reel}>
                  {items.map((item, i) => (
                    <Link
                      key={item.slug}
                      href={overview(i)}
                      aria-label={item.title}
                      aria-current={i === index ? "true" : undefined}
                    >
                      {cover(item)}
                    </Link>
                  ))}
                  {arrows}
                </div>
              </div>
            )}
            <aside className={css.side}>
              <h2>Side projects</h2>
              {side.map((item) => (
                <Link key={item.slug} href={item.url || detail(item.slug)}>
                  {item.title} <TbArrowUpRight />
                </Link>
              ))}
            </aside>
          </div>
        </div>
        <nav className={css.switcher} aria-label="Display style">
          {Object.entries(modes).map(([key, label]) => (
            <Link
              key={key}
              aria-current={mode === key ? "true" : undefined}
              href={`/work?view=${key}&project=${active.slug}`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
