import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import { deleteEvent, setRole } from "@/app/events/actions";

export const metadata = { title: "Админка — kadam.kg" };

const ROLES = [
  { value: "volunteer", label: "Волонтёр" },
  { value: "organizer", label: "Организатор" },
  { value: "admin", label: "Админ" },
];

export default function AdminPage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto w-full max-w-5xl px-4 pb-20 pt-6 sm:px-6">
        <h1 className="font-display text-3xl font-bold tracking-tight">Админка</h1>
        <Suspense fallback={<p className="mt-6 text-muted">Загрузка...</p>}>
          <AdminPanel />
        </Suspense>
      </main>
    </div>
  );
}

async function AdminPanel() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).single();

  if (me?.role !== "admin") {
    return <p className="mt-6 rounded-2xl bg-rose-500/10 p-6 text-rose-500">Доступ только для админов.</p>;
  }

  const [{ data: users }, { data: events }, { count: applicationsCount }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, role, created_at").order("created_at"),
    supabase.from("events").select("id, title, event_date, taken_spots, max_volunteers").order("event_date"),
    supabase.from("applications").select("id", { count: "exact", head: true }),
  ]);

  const stats = [
    { label: "Пользователей", value: users?.length ?? 0 },
    { label: "Мероприятий", value: events?.length ?? 0 },
    { label: "Заявок", value: applicationsCount ?? 0 },
  ];

  return (
    <div className="mt-6 flex flex-col gap-6">
      <section className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-3xl border border-line bg-card p-5">
            <p className="font-display text-4xl font-extrabold">{s.value}</p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
          </div>
        ))}
      </section>

      <section className="rounded-3xl border border-line bg-card p-6">
        <h2 className="font-display text-xl font-bold">Пользователи</h2>
        <ul className="mt-4 flex flex-col divide-y divide-line">
          {users?.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center gap-3 py-3">
              <span className="min-w-0 flex-1 font-medium">{u.full_name || "Без имени"}</span>
              {/* смена роли: база пропустит только админа (триггер protect_role) */}
              <form action={setRole.bind(null, u.id)} className="flex gap-2">
                <label htmlFor={`role-${u.id}`} className="sr-only">Роль</label>
                <select id={`role-${u.id}`} name="role" defaultValue={u.role} className="h-10 rounded-lg border border-line bg-card px-3 text-sm">
                  {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
                <button className="h-10 rounded-lg border border-line px-3 text-sm hover:bg-soft">Сохранить</button>
              </form>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border border-line bg-card p-6">
        <h2 className="font-display text-xl font-bold">Мероприятия</h2>
        <ul className="mt-4 flex flex-col divide-y divide-line">
          {events?.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-3 py-3">
              <Link href={`/events/${e.id}`} className="min-w-0 flex-1 font-medium hover:underline">{e.title}</Link>
              <span className="text-sm text-muted">
                {new Date(e.event_date).toLocaleDateString("ru-RU", { timeZone: "Asia/Bishkek" })} · {e.taken_spots}/{e.max_volunteers}
              </span>
              <form action={deleteEvent.bind(null, e.id)}>
                <button className="h-9 rounded-lg border border-rose-500/40 px-3 text-sm text-rose-500 hover:bg-rose-500/10">Удалить</button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}