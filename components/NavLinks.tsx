import Link from "@/components/AppLink";
import { MENU_ITEMS } from "@/config";

type NavLinksProps = {
  pathname: string;
  onItemClick: () => void;
};

export default function NavLinks({ pathname, onItemClick }: NavLinksProps) {
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {MENU_ITEMS.map((item, index) => (
        <div key={item.label} data-menu-item className="w-full">
          <Link
            href={item.href}
            onClick={onItemClick}
            className={`no-underline w-full transition-colors text-6xl font-regular flex items-baseline gap-6 ${
              isActive(item.href) ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            <span className="font-eyebrow text-muted-foreground tabular-nums w-6 shrink-0">
              {String(index + 1).padStart(2, "0")}
            </span>
            {item.label}
          </Link>
        </div>
      ))}
    </>
  );
}
