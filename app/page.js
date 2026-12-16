import { Suspense } from "react";
import Link from "next/link";
import { Search, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, FORMATS, REGIONS, SORTS } from "@/lib/constants";
import Header from "@/components/Header";
import EventCard from "@/components/EventCard";
import CategoryIcon from "@/components/CategoryIcon";

export default function Home({ searchParams }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* мягкое зелёное свечение сверху */}
      <div className="pointer-events-none absolute -top-72 left-1/2 h-[540px] w-[960px] -translate-x-1/2 rounded-full bg-brand/15 blur-3xl" />
      <Header />
      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pb-20 pt-8 sm:px-6">
        <Suspense fallback={<p className="text-center text-muted">Загрузка...</p>}>
          <Catalog searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

// Собирает ссылку с фильтрами: берём текущие и меняем одно значение
function href(params, changes) {
  const next = new URLSearchParams(params);
  for (const [key, value] of Object.entries(changes)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  const s = next.toString();
  return s ? `/?${s}` : "/";
}

async function Catalog({ searchParams }) {
  const params = await searchParams;
  const q = params.q ?? "";
  const category = params.category ?? "";
  const format = params.format ?? "";
  const region = params.region ?? "";
  const sort = params.sort ?? "date";

  const supabase = await createClient();

  // только будущие мероприятия + сколько мест занято
  let query = supabase
    .from("events")
    .select("*, taken_spots")
    .gte("event_date", new Date().toISOString());

  if (q) query = query.ilike("title", `%${q}%`);
  if (category) query = query.eq("category", category);
  if (format) query = query.eq("format", format);
  if (region) query = query.eq("region", region);

  query = sort === "hours"
    ? query.order("hours", { ascending: false })
    : query.order("event_date", { ascending: true });

  const { data, error } = await query;
  let events = data ?? [];

  // «Места»: сначала где больше свободных мест
  if (sort === "spots") {
    events = [...events].sort(
      (a, b) => (b.max_volunteers - b.taken_spots) - (a.max_volunteers - a.taken_spots)
    );
  }

  const pill = (active) =>
    `flex items-center gap-2 h-10 rounded-full border px-4 text-sm font-medium transition ${
      active ? "border-fg bg-fg text-bg" : "border-line bg-card text-sub hover:bg-soft"
    }`;
  const seg = (active) =>
    `flex-1 rounded-lg py-2 text-center text-sm transition ${
      active ? "bg-card font-medium text-fg shadow-sm" : "text-muted hover:text-fg"
    }`;

  return (
    <>
            <section className="grid items-start gap-5 lg:grid-cols-[260px_1fr]">
        <span className="flex items-center gap-2 rounded-full border border-line bg-card px-4 py-1.5 text-sm text-sub">
          <Sparkles size={14} className="text-brand" /> Волонтёрство по всему Кыргызстану
        </span>
        <h1 className="max-w-3xl font-display text-4xl font-extrabold tracking-tight sm:text-6xl">
          Добрые дела рядом с тобой
        </h1>
        <p className="max-w-xl text-lg text-muted">
          Выбери мероприятие, запишись за пару секунд и копи волонтёрские часы в профиле.
        </p>

        {/* поиск: обычная форма, отправляет ?q=... в адрес страницы */}
        <form action="/" className="flex w-full max-w-xl items-center gap-2 rounded-2xl border border-line bg-card p-2 pl-4 backdrop-blur-xl">
          <Search size={18} className="text-muted" />
          {category && <input type="hidden" name="category" value={category} />}
          {format && <input type="hidden" name="format" value={format} />}
          {region && <input type="hidden" name="region" value={region} />}
          <input
            name="q"
            defaultValue={q}
            placeholder="Субботник, приют, марафон..."
            aria-label="Поиск"
            className="h-11 min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
          />
          <button className="h-11 rounded-xl bg-brand px-5 font-semibold text-brand-ink transition hover:brightness-110">
            Найти
          </button>
        </form>
      </section>

      <nav className="flex flex-wrap justify-center gap-2" aria-label="Категории">
        <Link href={href(params, { category: "" })} className={pill(!category)}>Все</Link>
        {CATEGORIES.map((c) => (
          <Link key={c.value} href={href(params, { category: c.value })} className={pill(category === c.value)}>
            <CategoryIcon name={c.icon} size={15} />
            {c.label}
          </Link>
        ))}
      </nav>

      <section className="flex flex-wrap items-start gap-5">
                <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-4"></div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Формат</p>
                   <div className="flex min-w-0 flex-col gap-4">
              {FORMATS.map((f) => (
                <Link key={f.value} href={href(params, { format: f.value })} className={seg(format === f.value)}>
                  {f.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Регион</p>
            <div className="flex flex-wrap gap-1.5">
              <Link href={href(params, { region: "" })} className={pill(!region)}>Все</Link>
              {REGIONS.map((r) => (
                <Link key={r} href={href(params, { region: r })} className={pill(region === r)}>{r}</Link>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Сортировка</p>
            <div className="flex gap-1 rounded-xl bg-soft p-1">
              {SORTS.map((s) => (
                <Link key={s.value} href={href(params, { sort: s.value === "date" ? "" : s.value })} className={seg(sort === s.value)}>
                  {s.label}
                </Link>
              ))}
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-[999_1_600px] flex-col gap-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-2xl font-bold">Ближайшие мероприятия</h2>
            <span className="text-sm text-muted">Найдено: {events.length}</span>
          </div>

          {error && <p className="rounded-xl bg-rose-500/10 p-4 text-rose-500">Ошибка загрузки: {error.message}</p>}

          {events.length === 0 && !error ? (
            <div className="rounded-3xl border border-dashed border-line p-12 text-center text-muted">
              Ничего не найдено. Попробуй убрать фильтры.
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
              {events.map((e) => (
                <EventCard key={e.id} event={e} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}