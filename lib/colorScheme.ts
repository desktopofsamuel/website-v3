export type ColorScheme = "light" | "dark";

export function applyColorScheme(scheme: ColorScheme) {
  document.documentElement.classList.toggle("dark", scheme === "dark");
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute("content", scheme);
}

export function saveColorScheme(scheme: ColorScheme) {
  localStorage.setItem("theme", scheme);
  applyColorScheme(scheme);
  window.dispatchEvent(new Event("themechange"));
}

export function schemeFromStoredTheme(stored: string | null): ColorScheme {
  return stored === "light" ? "light" : "dark";
}
