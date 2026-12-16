"use client";

import { Moon, Sun } from "lucide-react";

// Переключает класс .dark на <html> и запоминает выбор
export default function ThemeToggle() {
  function toggle() {
    const isDark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }

  return (
    <button
      onClick={toggle}
      aria-label="Сменить тему"
      className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-card text-sub transition hover:bg-soft active:scale-95"
    >
      {/* в тёмной теме показываем солнце, в светлой — луну */}
      <Sun size={17} className="hidden dark:block" />
      <Moon size={17} className="dark:hidden" />
    </button>
  );
}