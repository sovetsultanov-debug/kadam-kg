import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clock, MapPin } from "lucide-react";
import { getCategory } from "@/lib/constants";
import CategoryIcon from "./CategoryIcon";

// Карточка мероприятия в каталоге
export default function EventCard({ event }) {
  const category = getCategory(event.category);
  const taken = event.taken_spots ?? 0;
  const left = event.max_volunteers - taken;
  const percent = Math.min(100, Math.round((taken / event.max_volunteers) * 100));
  const date = new Date(event.event_date).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Bishkek",
  });

  return (
    <article className="group flex flex-col gap-4 overflow-hidden rounded-3xl border border-line bg-card p-5 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/10">
      {event.image_url ? (
        <img src={event.image_url} alt="" className="-m-5 mb-0 h-40 w-[calc(100%+2.5rem)] max-w-none object-cover" />
      ) : null}

      <div className="flex items-start justify-between">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-soft">
          <CategoryIcon name={category.icon} size={22} color={category.color} />
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1.5 text-xs font-semibold">
          <Clock size={13} /> {event.hours} ч
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold" style={{ color: category.color }}>
          {category.label} · {event.format === "online" ? "Онлайн" : "Офлайн"}
        </span>
        <h3 className="font-display text-lg font-semibold leading-snug">{event.title}</h3>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          <span className="flex items-center gap-1.5"><CalendarDays size={14} /> {date}</span>
          <span className="flex items-center gap-1.5"><MapPin size={14} /> {event.region}</span>
        </div>
      </div>

      <div className="mt-auto flex items-center gap-4">
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="h-1.5 rounded-full bg-soft">
            <div className="h-1.5 rounded-full" style={{ width: `${percent}%`, background: category.color }} />
          </div>
          <span className="text-xs text-muted">
            {left > 0 ? `${taken} из ${event.max_volunteers} мест занято` : "Мест нет"}
          </span>
        </div>
        <Link
          href={`/events/${event.id}`}
          aria-label={`Подробнее: ${event.title}`}
          className="flex h-11 w-11 items-center justify-center rounded-2xl bg-fg text-bg transition group-hover:scale-105 active:scale-95"
        >
          <ArrowUpRight size={18} />
        </Link>
      </div>
    </article>
  );
}