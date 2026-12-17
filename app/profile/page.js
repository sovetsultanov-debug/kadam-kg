import { Suspense } from "react";
import { Award } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CERTIFICATE_HOURS, hoursWord } from "@/lib/constants";
import { getMyApplications } from "@/lib/hours";
import Header from "@/components/Header";
import { updateName } from "@/app/events/actions";
import { signOut } from "@/app/auth/actions";

export const metadata = { title: "Профиль — kadam.kg" };

const ROLE_NAMES = { volunteer: "Волонтёр", organizer: "Организатор", admin: "Админ" };

export default function ProfilePage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto w-full max-w-3xl px-4 pb-20 pt-6 sm:px-6">
        <Suspense fallback={<p className="text-muted">Загрузка...</p>}>
          <Profile />
        </Suspense>
      </main>
    </div>
  );
}

async function Profile() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, created_at")
    .eq("id", user.id)
    .single();
  const { applications, totalHours } = await getMyApplications(supabase, user.id);

  const done = applications.filter((a) => a.status === "completed").length;
  const percent = Math.min(100, Math.round((totalHours / CERTIFICATE_HOURS) * 100));
  const left = Math.max(0, CERTIFICATE_HOURS - totalHours);
  const name = profile?.full_name?.trim() || user.email;

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-wrap items-center gap-5 rounded-3xl border border-line bg-card p-6 sm:p-8">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-brand to-sky-500 font-display text-2xl font-bold text-brand-ink">
          {name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-bold">{name}</h1>
          <p className="text-muted">{user.email}</p>
        </div>
        <span className="rounded-full bg-brand/10 px-3 py-1 text-sm font-medium text-brand">
          {ROLE_NAMES[profile?.role]}
        </span>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-line bg-card p-5">
          <p className="font-display text-4xl font-extrabold">{totalHours}</p>
          <p className="mt-1 text-sm text-muted">{hoursWord(totalHours)} засчитано</p>
        </div>
        <div className="rounded-3xl border border-line bg-card p-5">
          <p className="font-display text-4xl font-extrabold">{done}</p>
          <p className="mt-1 text-sm text-muted">мероприятий пройдено</p>
        </div>
        <div className="rounded-3xl border border-line bg-card p-5">
          <p className="font-display text-4xl font-extrabold">{applications.length}</p>
          <p className="mt-1 text-sm text-muted">всего заявок</p>
        </div>
      </section>

      <section className="rounded-3xl border border-brand/30 bg-gradient-to-br from-brand/15 to-sky-500/5 p-6">
        <div className="flex items-center gap-3">
          <Award className="text-brand" />
          <h2 className="font-display text-lg font-bold">Сертификат за {CERTIFICATE_HOURS} часов</h2>
        </div>
        <div className="mt-4 h-2 rounded-full bg-soft">
          <div className="h-2 rounded-full bg-brand transition-all" style={{ width: `${percent}%` }} />
        </div>
        <p className="mt-3 text-sm text-sub">
          {left === 0 ? "Цель достигнута! 🎉" : `Осталось ${left} ${hoursWord(left)}`}
        </p>
      </section>

      <section className="rounded-3xl border border-line bg-card p-6">
        <h2 className="font-display text-lg font-bold">Настройки</h2>
        <form action={updateName} className="mt-4 flex flex-wrap gap-3">
          <label htmlFor="full_name" className="sr-only">Имя</label>
          <input
            id="full_name"
            name="full_name"
            defaultValue={profile?.full_name}
            required
            className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-card px-4 outline-none focus:border-brand focus:ring-4 focus:ring-brand/15"
          />
          <button className="h-12 rounded-xl bg-brand px-5 font-semibold text-brand-ink">Сохранить</button>
        </form>
        <form action={signOut} className="mt-4">
          <button className="h-11 rounded-xl border border-line px-5 text-sm hover:bg-soft">Выйти из аккаунта</button>
        </form>
      </section>
    </div>
  );
}