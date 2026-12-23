import AppCardBase from "@/components/AppCardBase";
import Link from "@/components/AppLink";
import MDXContent from "@/components/mdx-components";
import { stackIconFor } from "@/components/stack-icons";

type ToolProps = {
  title: string;
  href?: string;
  children: React.ReactNode;
};

export function Tool({ title, href, children }: ToolProps) {
  const Icon = stackIconFor(title);
  const card = (
    <AppCardBase title="">
      {Icon ? (
        <div className="py-4 flex items-center justify-start text-foreground">
          {/* eslint-disable-next-line react-hooks/static-components -- Lookup returns a module-level icon. */}
          <Icon aria-hidden />
        </div>
      ) : null}
      <div className="font-body text-lg font-bold text-foreground mb-1 text-left">
        {title}
      </div>
      <div className="font-body text-muted-foreground leading-relaxed text-left [&_p]:mb-0 [&_p]:text-base [&_p]:leading-relaxed [&_p]:max-w-none">
        {children}
      </div>
    </AppCardBase>
  );

  if (!href) return card;

  return (
    <Link href={href} target="_blank" className="no-underline">
      {card}
    </Link>
  );
}

export function ToolGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 not-prose">
      {children}
    </div>
  );
}

export default function StackMdx({ code }: { code: string }) {
  return (
    <MDXContent
      code={code}
      className="max-w-none"
      components={{
        Tool,
        ToolGrid,
        h3: (props: React.ComponentPropsWithoutRef<"h3">) => (
          <h3
            {...props}
            className="font-heading text-2xl text-foreground mt-10 first:mt-0 mb-3"
          />
        ),
        p: (props: React.ComponentPropsWithoutRef<"p">) => (
          <p
            {...props}
            className="font-body text-muted-foreground leading-relaxed mb-6 max-w-[55ch] last:mb-0"
          />
        ),
      }}
    />
  );
}
