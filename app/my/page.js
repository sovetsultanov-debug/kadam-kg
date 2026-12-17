import { Suspense } from "react";
import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCategory, hoursWord } from "@/lib/constants";
import { getMyApplications } from "@/lib/hours";
import Header from "@/components/Header";
import CategoryIcon from "@/components/CategoryIcon";
import { cancelApplication } from "@/app/events/actions";

export const metadata = { title: "Мои записи — kadam.kg" };

const STATUS = {
  pending: { label: "Ожидает", style: "bg-amber-500/15 text-amber-500" },
  approved: { label: "Одобрено", style: "bg-brand/15 text-brand" },
  rejected: { label: "Отклонено", style: "bg-rose-500/15 text-rose-500" },
  completed: { label: "Часы засчитаны", style: "bg-sky-500/15 text-sky-500" },
};

export default function MyPage() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto w-full max-w-3xl px-4 pb-20 pt-6 sm:px-6">
        <h1 className="font-display text-3xl font-bold tracking-tight">Мои записи</h1>
        <Suspense fallback={<p className="mt-6 text-muted">Загрузка...</p>}>
          <MyApplications />
        </Suspense>
      </main>
    </div>
  );
}

async function MyApplications() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { applications, totalHours } = await getMyApplications(supabase, user.id);

  if (applications.length === 0) {
    return (
      <div className="mt-6 rounded-3xl border border-dashed border-line p-12 text-center">
        <p className="text-muted">Ты пока никуда не записался.</p>
        <Link href="/" className="mt-4 inline-block font-medium text-brand hover:underline">Найти мероприятие</Link>
      </div>
    );
  }

  return (
    <>
      <p className="mt-2 text-muted">
        Засчитано: <b className="text-fg">{totalHours} {hoursWord(totalHours)}</b>
      </p>
      <ul className="mt-6 flex flex-col gap-3">
        {applications.map((a) => {
          const category = getCategory(a.event?.category);
          const date = new Date(a.event?.event_date).toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "long",
            timeZone: "Asia/Bishkek",
          });
          return (
            <li key={a.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-card p-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-soft">
                <CategoryIcon name={category.icon} color={category.color} />
              </span>
              <div className="min-w-0 flex-1">
                <Link href={`/events/${a.event?.id}`} className="font-semibold hover:underline">{a.event?.title}</Link>
                <div className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted">
                  <span className="flex items-center gap-1.5"><CalendarDays size={14} /> {date}</span>
                  <span className="flex items-center gap-1.5"><MapPin size={14} /> {a.event?.region}</span>
                </div>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${STATUS[a.status].style}`}>
                {STATUS[a.status].label}
              </span>
              {a.status === "pending" && (
                <form action={cancelApplication.bind(null, a.event?.id)}>
                  <button className="h-9 rounded-lg border border-line px-3 text-sm hover:bg-soft">Отменить</button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}