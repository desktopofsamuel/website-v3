import React from "react";
import Link from "@/components/AppLink";

type SidebarSectionProps = {
  label: string;
  href?: string;
  children: React.ReactNode;
  leftAside?: React.ReactNode;
  id?: string;
};

export default function SidebarSection({
  label,
  href,
  children,
  leftAside,
  id,
}: SidebarSectionProps) {
  const heading = href ? (
    <Link href={href} className="text-inherit no-underline hover:underline">
      {label}
    </Link>
  ) : (
    label
  );

  return (
    <section id={id} className="mx-divider border-b border-border scroll-mt-[7.65rem]">
      <div className="grid grid-cols-1 md:grid-cols-[3fr_9fr] gap-10 px-overhang py-10">
        <div
          className={
            leftAside
              ? "flex flex-col gap-6"
              : "md:sticky md:top-[120px] md:self-start"
          }
        >
          <h2 className="font-heading text-4xl text-foreground pt-1.5">
            {heading}
          </h2>
          {leftAside}
        </div>
        <div>{children}</div>
      </div>
    </section>
  );
}
