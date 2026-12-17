import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCategory, hoursWord } from "@/lib/constants";
import Header from "@/components/Header";
import CategoryIcon from "@/components/CategoryIcon";
import {
  applyToEvent,
  cancelApplication,
  deleteEvent,
  setApplicationStatus,
} from "@/app/events/actions";

const STATUS = {
  pending: { label: "Ожидает", style: "bg-amber-500/15 text-amber-500" },
  approved: { label: "Одобрено", style: "bg-brand/15 text-brand" },
  rejected: { label: "Отклонено", style: "bg-rose-500/15 text-rose-500" },
  completed: { label: "Часы засчитаны", style: "bg-sky-500/15 text-sky-500" },
};

export default function EventPage({ params, searchParams }) {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto w-full max-w-4xl px-4 pb-20 pt-6 sm:px-6">
        <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
          <ArrowLeft size={16} /> Все мероприятия
        </Link>
        <Suspense fallback={<p className="text-muted">Загрузка...</p>}>
          <EventDetails params={params} searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function EventDetails({ params, searchParams }) {
  const { id } = await params;
  const { error } = await searchParams;
  const supabase = await createClient();

  const { data: event } = await supabase
    .from("events")
    .select("*, taken_spots, organizer:profiles(full_name)")
    .eq("id", id)
    .single();
  if (!event) notFound();

  const { data: { user } } = await supabase.auth.getUser();
  let role = null;
  let myApplication = null;
  if (user) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    role = profile?.role;
    const { data } = await supabase
      .from("applications")
      .select("id, status")
      .eq("event_id", event.id)
      .eq("volunteer_id", user.id)
      .maybeSingle();
    myApplication = data;
  }

  const isOwner = user && (event.organizer_id === user.id || role === "admin");
  const category = getCategory(event.category);
  const left = event.max_volunteers - event.taken_spots;
  const date = new Date(event.event_date).toLocaleString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Bishkek",
  });

  // заявки видит только организатор этого мероприятия или админ
  let applications = [];
  if (isOwner) {
    const { data } = await supabase
      .from("applications")
      .select("id, status, created_at, volunteer:profiles(full_name)")
      .eq("event_id", event.id)
      .order("created_at");
    applications = data ?? [];
  }

  return (
    <div className="flex flex-col gap-6">
      <article className="rounded-3xl border border-line bg-card p-6 sm:p-8">
        {event.image_url && (
          <img src={event.image_url} alt="" className="mb-6 h-64 w-full rounded-2xl object-cover" />
        )}
        <span className="flex items-center gap-2 text-sm font-semibold" style={{ color: category.color }}>
          <CategoryIcon name={category.icon} size={16} color={category.color} />
          {category.label} · {event.format === "online" ? "Онлайн" : "Офлайн"}
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">{event.title}</h1>
        <p className="mt-4 whitespace-pre-line leading-relaxed text-sub">{event.description}</p>

        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-2xl bg-soft p-4"><CalendarDays size={18} className="text-muted" /><span>{date}</span></div>
          <div className="flex items-center gap-3 rounded-2xl bg-soft p-4"><MapPin size={18} className="text-muted" /><span>{event.region}, {event.location}</span></div>
          <div className="flex items-center gap-3 rounded-2xl bg-soft p-4"><Clock size={18} className="text-muted" /><span>{event.hours} {hoursWord(event.hours)} волонтёрства</span></div> 
          <div className="flex items-center gap-3 rounded-2xl bg-soft p-4"><Users size={18} className="text-muted" /><span>Свободно {left} из {event.max_volunteers} мест</span></div>
        </dl>
        <p className="mt-4 text-sm text-muted">Организатор: {event.organizer?.full_name || "—"}</p>

        {error && <p className="mt-6 rounded-xl bg-rose-500/10 p-4 text-sm text-rose-500">{error}</p>}

        {/* блок действия: зависит от того, кто смотрит */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {!user && (
            <Link href="/login" className="flex h-12 items-center rounded-xl bg-brand px-6 font-semibold text-brand-ink">
              Войди, чтобы записаться
            </Link>
          )}

          {user && role === "volunteer" && !myApplication && left > 0 && (
            <form action={applyToEvent.bind(null, event.id)}>
              <button className="h-12 rounded-xl bg-brand px-6 font-semibold text-brand-ink transition hover:brightness-110 active:scale-[0.98]">
                Записаться
              </button>
            </form>
          )}

          {user && role === "volunteer" && !myApplication && left <= 0 && (
            <span className="rounded-xl bg-soft px-5 py-3 text-muted">Мест нет</span>
          )}

          {myApplication && (
            <>
              <span className={`rounded-full px-4 py-2 text-sm font-medium ${STATUS[myApplication.status].style}`}>
                Твоя заявка: {STATUS[myApplication.status].label}
              </span>
              {myApplication.status === "pending" && (
                <form action={cancelApplication.bind(null, event.id)}>
                  <button className="h-10 rounded-xl border border-line px-4 text-sm hover:bg-soft">Отменить</button>
                </form>
              )}
            </>
          )}

          {isOwner && (
            <form action={deleteEvent.bind(null, event.id)} className="ml-auto">
              <button className="h-10 rounded-xl border border-rose-500/40 px-4 text-sm text-rose-500 hover:bg-rose-500/10">
                Удалить мероприятие
              </button>
            </form>
          )}
        </div>
      </article>

      {isOwner && (
        <section className="rounded-3xl border border-line bg-card p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold">Заявки волонтёров ({applications.length})</h2>
          {applications.length === 0 && <p className="mt-3 text-muted">Пока никто не записался.</p>}
          <ul className="mt-4 flex flex-col divide-y divide-line">
            {applications.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 py-3">
                <span className="flex-1 font-medium">{a.volunteer?.full_name || "Без имени"}</span>
                <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS[a.status].style}`}>
                  {STATUS[a.status].label}
                </span>
                {a.status === "pending" && (
                  <>
                    <form action={setApplicationStatus.bind(null, a.id, event.id, "approved")}>
                      <button className="h-9 rounded-lg bg-brand px-3 text-sm font-semibold text-brand-ink">Одобрить</button>
                    </form>
                    <form action={setApplicationStatus.bind(null, a.id, event.id, "rejected")}>
                      <button className="h-9 rounded-lg border border-line px-3 text-sm hover:bg-soft">Отклонить</button>
                    </form>
                  </>
                )}
                {a.status === "approved" && (
                  <form action={setApplicationStatus.bind(null, a.id, event.id, "completed")}>
                    <button className="h-9 rounded-lg bg-sky-500 px-3 text-sm font-semibold text-white">Пришёл — засчитать часы</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}