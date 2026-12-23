"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { TbSun, TbMoon } from "react-icons/tb";
import { applyColorScheme, saveColorScheme, schemeFromStoredTheme } from "@/lib/colorScheme";

type ThemeToggleProps = {
  variant?: "icon" | "labeled";
};

// Keep case studies and the list light. Finder follows the studio theme.
const isForcedLight = (pathname: string | null) =>
  !!pathname && pathname.startsWith("/work/");

export default function ThemeToggle({ variant = "icon" }: ThemeToggleProps) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<string>("dark");
  const forcedLight = isForcedLight(pathname);

  useEffect(() => {
    const applyFromStorage = () => {
      const saved = schemeFromStoredTheme(localStorage.getItem("theme"));
      const effective = isForcedLight(pathname) ? "light" : saved;
      setTheme(effective);
      applyColorScheme(effective);
    };

    applyFromStorage();
    const onStorage = (event: StorageEvent) => {
      if (event.key === "theme") applyFromStorage();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("themechange", applyFromStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("themechange", applyFromStorage);
    };
  }, [pathname]);

  const toggle = () => {
    if (forcedLight) return;
    const next = theme === "dark" ? "light" : "dark";
    saveColorScheme(next);
  };

  // Hide the control on forced-light routes; the effect above still enforces light.
  if (forcedLight) return null;

  if (variant === "labeled") {
    return (
      <button
        onClick={toggle}
        className="cursor-pointer flex items-center gap-2 p-2 transition-colors text-foreground self-start"
        aria-label="Toggle theme"
      >
        {theme === "dark" ? (
          <TbSun className="w-5 h-5" />
        ) : (
          <TbMoon className="w-5 h-5" />
        )}
        <span className="sr-only">Toggle theme</span>
      </button>
    );
  }

  return (
    <button
      onClick={toggle}
      className="cursor-pointer inline-flex items-center justify-center p-2 rounded-md text-muted-foreground hover:text-foreground transition-colors"
      aria-label="Toggle theme"
    >
      {theme === "dark" ? (
        <TbSun className="w-5 h-5" />
      ) : (
        <TbMoon className="w-5 h-5" />
      )}
    </button>
  );
}
