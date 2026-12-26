import Image from "next/image";
import {
  TbArrowLeft,
  TbArrowUpRight,
  TbLayoutGrid,
} from "react-icons/tb";
import manifest from "../../studio/manifest.json";
import Link from "@/components/AppLink";
import css from "./screen.module.css";

const { work } = manifest;
const count = (i: number) => String(i + 1).padStart(2, "0");

function FolderIcon() {
  return (
    <svg viewBox="0 0 120 120" width="1em" height="1em" aria-hidden="true">
      <path
        fill="#0576ba"
        d="M10 40V27.5a5 5 0 0 1 5-5h22.7a5 5 0 0 1 3.54 1.46l5.3 5.3a2.5 2.5 0 0 0 1.77.74H105a5 5 0 0 1 5 5v5Z"
      />
      <rect x="10" y="35" width="100" height="64.4" rx="5" fill="#51c1f6" />
    </svg>
  );
}

export function FinderBar({ index }: { index: number }) {
  const project = work[index].slug;
  return (
    <div className={css.bar}>
      <Link href={`/?focus=work&project=${project}`}>
        <TbArrowLeft /> Desk
      </Link>
      <span>
        <FolderIcon /> Projects · {count(index)} / {count(work.length - 1)}
      </span>
      <Link href="/work/list" aria-label="View project list">
        <TbLayoutGrid /> List
      </Link>
    </div>
  );
}

export function Finder({ index }: { index: number }) {
  const active = work[index];
  const href = `/work/${active.slug}`;
  return (
    <div className={css.finder}>
      <nav aria-label="Project folders">
        {work.map((item, i) => (
          <Link
            key={item.slug}
            href={`/work?view=finder&project=${item.slug}`}
            aria-current={i === index ? "true" : undefined}
          >
            <FolderIcon />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className={css.preview}>
        <Link href={href} aria-label={active.name}>
          <Image
            src={active.url}
            width={832}
            height={509}
            unoptimized
            priority
            alt=""
          />
        </Link>
        <h1>{active.name}</h1>
        <p>{active.description}</p>
        <Link data-read-case="" className={css.open} href={href}>
          Read case study <TbArrowUpRight />
        </Link>
      </div>
    </div>
  );
}

// The projected window is inert. The studio handles pointer and keyboard
// input until the same window becomes interactive on the Work route.
export function StudioFinder({ index }: { index: number | null }) {
  return (
    <div
      className={`${css.desk} ${css.finderMode} ${css.projected}`}
      data-finder-preview=""
      inert
      aria-hidden="true"
    >
      {index !== null && (
        <div className={css.screen}>
          <FinderBar index={index} />
          <div className={css.viewport}>
            <Finder index={index} />
          </div>
        </div>
      )}
    </div>
  );
}
