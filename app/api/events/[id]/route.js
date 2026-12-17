import { json, getUser } from "@/lib/api";

// GET /api/events/1 — одно мероприятие
export async function GET(request, { params }) {
  const { id } = await params;
  const { supabase } = await getUser();

  const { data } = await supabase
    .from("events")
    .select("*, taken_spots, organizer:profiles(full_name)")
    .eq("id", id)
    .maybeSingle();

  if (!data) return json({ error: "Не найдено" }, 404);
  return json(data);
}

// DELETE /api/events/1 — удалить (владелец или админ)
export async function DELETE(request, { params }) {
  const { id } = await params;
  const { supabase, user } = await getUser();
  if (!user) return json({ error: "Нужно войти" }, 401);

  // .select() вернёт удалённые строки; пусто = нельзя или нет такого
  const { data, error } = await supabase.from("events").delete().eq("id", id).select("id");
  if (error) return json({ error: error.message }, 400);
  if (!data.length) return json({ error: "Нет доступа или не найдено" }, 403);
  return json({ deleted: Number(id) });
}