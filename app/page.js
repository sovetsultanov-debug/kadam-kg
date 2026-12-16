import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";

const ROLE_NAMES = {
  volunteer: "Волонтёр",
  organizer: "Организатор",
  admin: "Админ",
};

// Временная главная: проверяем, что вход работает. Каталог сделаем завтра.
export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 px-4">
      <h1 className="font-display text-4xl font-extrabold tracking-tight">
        kadam<span className="text-brand">.</span>kg
      </h1>
      <Suspense fallback={<p className="text-muted">Загрузка...</p>}>
        <Account />
      </Suspense>
    </main>
  );
}

// Данные пользователя читаем внутри Suspense (так требует Next.js 16)
async function Account() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profile = null;
  if (user) {
    const { data } = await supabase
      .from("profiles")
      .select("full_name, role")
      .eq("id", user.id)
      .single();
    profile = data;
  }

  return user ? (
    <div className="rounded-3xl border border-line bg-card p-6">
      <p className="text-sm text-muted">Ты вошёл как</p>
      <p className="mt-1 text-xl font-semibold">
        {profile?.full_name || user.email}
      </p>
      <p className="mt-1 text-sm text-muted">{user.email}</p>
      <span className="mt-4 inline-block rounded-full bg-brand/10 px-3 py-1 text-sm font-medium text-brand">
        {ROLE_NAMES[profile?.role] ?? "Роль не найдена"}
      </span>
      <form action={signOut} className="mt-6">
        <button className="h-11 w-full rounded-xl border border-line font-medium transition hover:bg-soft">
          Выйти
        </button>
      </form>
    </div>
  ) : (
    <div className="flex gap-3">
      <Link
        href="/login"
        className="flex h-12 flex-1 items-center justify-center rounded-xl border border-line font-medium hover:bg-soft"
      >
        Войти
      </Link>
      <Link
        href="/register"
        className="flex h-12 flex-1 items-center justify-center rounded-xl bg-brand font-semibold text-brand-ink"
      >
        Регистрация
      </Link>
    </div>
  );
}