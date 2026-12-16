import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import ThemeToggle from "./ThemeToggle";

// Шапка сайта. Часть с пользователем грузится отдельно (Suspense).
export default function Header() {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-7 gap-y-3 px-4 py-4 sm:px-6">
      <Link href="/" className="font-display text-xl font-extrabold tracking-tight">
        kadam<span className="text-brand">.</span>kg
      </Link>

      <nav className="flex flex-wrap gap-1 text-sm">
        <Link href="/" className="rounded-full bg-soft px-3.5 py-2">Каталог</Link>
        <Link href="/my" className="rounded-full px-3.5 py-2 text-muted hover:text-fg">Мои записи</Link>
        <Link href="/profile" className="rounded-full px-3.5 py-2 text-muted hover:text-fg">Профиль</Link>
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <Suspense fallback={<div className="h-11 w-24 rounded-xl bg-soft" />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}

async function UserMenu() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <Link href="/login" className="flex h-11 items-center rounded-xl bg-brand px-5 text-sm font-semibold text-brand-ink transition hover:brightness-110">
        Войти
      </Link>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  const canCreate = profile?.role === "organizer" || profile?.role === "admin";
  const name = profile?.full_name?.trim() || user.email;

  return (
    <>
      {canCreate && (
        <Link href="/events/new" className="hidden h-11 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-semibold text-brand-ink transition hover:brightness-110 sm:flex">
          <Plus size={16} /> Создать событие
        </Link>
      )}
      {profile?.role === "admin" && (
        <Link href="/admin" className="flex h-11 items-center rounded-xl border border-line px-4 text-sm font-medium transition hover:bg-soft">
          Админка
        </Link>
      )}
      <Link href="/profile" className="flex items-center gap-2.5 pl-1">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand to-sky-500 font-bold text-brand-ink">
          {name.charAt(0).toUpperCase()}
        </span>
      </Link>
    </>
  );
}