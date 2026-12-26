import Link from "@/components/AppLink";
import NavTicker from "@/components/NavTicker";
import SocialLinks from "@/components/SocialLinks";
import { MENU_ITEMS } from "@/config";
import MobileMenu from "@/components/MobileMenu";
import ThemeToggle from "@/components/ThemeToggle";

type AppNavBarProps = {
  /** Hong Kong current temperature in °C — server-fetched in AppLayout, daily cache. */
  temperature?: number | null;
};

export default function AppNavBar({ temperature }: AppNavBarProps) {
  return (
    <>
      <header className="site-nav sticky top-0 z-50 bg-background">
        {/* Ticker row */}
        <div className="border-b border-border px-page flex items-center justify-between gap-3 py-5">
          <Link
            href="/"
            className="no-underline text-foreground font-body text-base leading-none shrink-0"
            aria-label="Desktop of Samuel — Home"
          >
            Desktop of Samuel
          </Link>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-2 md:flex-none">
            <NavTicker temperature={temperature} />

            <MobileMenu>
              <SocialLinks variant="mobile" />
            </MobileMenu>
          </div>
        </div>

        {/* Subnav row — desktop only */}
        <nav className="hidden md:block border-b border-border px-page">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6 py-3.5 font-body text-foreground">
              {MENU_ITEMS.map(({ label, href }) => (
                <Link key={href} href={href} className="no-underline text-base text-foreground transition-colors">
                  {label}
                </Link>
              ))}
            </div>
            <ThemeToggle />
          </div>
        </nav>
      </header>
    </>
  );
}
