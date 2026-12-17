import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, REGIONS } from "@/lib/constants";
import Header from "@/components/Header";
import { createEvent } from "@/app/events/actions";

export const metadata = { title: "Новое мероприятие — kadam.kg" };

export default function NewEventPage({ searchParams }) {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto w-full max-w-2xl px-4 pb-20 pt-6 sm:px-6">
        <Suspense fallback={<p className="text-muted">Загрузка...</p>}>
          <NewEventForm searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function NewEventForm({ searchParams }) {
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();

  // волонтёру форму не показываем (а база всё равно не даст создать)
  if (profile?.role !== "organizer" && profile?.role !== "admin") {
    return (
      <div className="rounded-3xl border border-line bg-card p-8 text-center">
        <h1 className="font-display text-2xl font-bold">Только для организаторов</h1>
        <p className="mt-2 text-muted">Создавать мероприятия могут организаторы.</p>
        <Link href="/" className="mt-6 inline-block text-brand hover:underline">Вернуться в каталог</Link>
      </div>
    );
  }

  const input =
    "h-12 w-full rounded-xl border border-line bg-card px-4 outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15";
  const label = "mb-1.5 block text-sm font-medium";

  return (
    <form action={createEvent} className="flex flex-col gap-5 rounded-3xl border border-line bg-card p-6 sm:p-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Новое мероприятие</h1>
        <p className="mt-1 text-muted">Заполни поля — волонтёры увидят его в каталоге.</p>
      </div>

      {error && <p className="rounded-xl bg-rose-500/10 p-4 text-sm text-rose-500">{error}</p>}

      <div>
        <label htmlFor="title" className={label}>Название</label>
        <input id="title" name="title" required minLength={3} maxLength={120} className={input} placeholder="Субботник в парке Ата-Тюрк" />
      </div>

      <div>
        <label htmlFor="description" className={label}>Описание</label>
        <textarea id="description" name="description" rows={4} className={`${input} h-auto py-3`} placeholder="Что будем делать, что взять с собой" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className={label}>Категория</label>
          <select id="category" name="category" className={input}>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="format" className={label}>Формат</label>
          <select id="format" name="format" className={input}>
            <option value="offline">Офлайн</option>
            <option value="online">Онлайн</option>
          </select>
        </div>
        <div>
          <label htmlFor="region" className={label}>Регион</label>
          <select id="region" name="region" className={input}>
            {REGIONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="location" className={label}>Место</label>
          <input id="location" name="location" required className={input} placeholder="Адрес или Zoom" />
        </div>
        <div>
          <label htmlFor="event_date" className={label}>Дата и время</label>
          <input id="event_date" name="event_date" type="datetime-local" required className={input} />
        </div>
        <div>
          <label htmlFor="image_url" className={label}>Ссылка на фото (необязательно)</label>
          <input id="image_url" name="image_url" type="url" className={input} placeholder="https://..." />
        </div>
        <div>
          <label htmlFor="hours" className={label}>Волонтёрских часов</label>
          <input id="hours" name="hours" type="number" min={1} max={24} defaultValue={2} required className={input} />
        </div>
        <div>
          <label htmlFor="max_volunteers" className={label}>Мест</label>
          <input id="max_volunteers" name="max_volunteers" type="number" min={1} defaultValue={10} required className={input} />
        </div>
      </div>

      <button className="h-12 rounded-xl bg-brand font-semibold text-brand-ink transition hover:brightness-110 active:scale-[0.98]">
        Опубликовать
      </button>
    </form>
  );
}