import { Sun, Moon } from "lucide-react";
import { useTheme } from "./themeContext";
import { useLang } from "@/lib/i18n";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const en = useLang() === "en";

  return (
    <button
      onClick={toggleTheme}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      aria-label={en ? (isDark ? "Switch to light theme" : "Switch to dark theme") : isDark ? "Přepnout na světlé téma" : "Přepnout na tmavé téma"}
    >
      {isDark ? (
        <Sun size={16} strokeWidth={1.5} aria-hidden="true" />
      ) : (
        <Moon size={16} strokeWidth={1.5} aria-hidden="true" />
      )}
    </button>
  );
}
