import { json, getUser } from "@/lib/api";
import { STATUSES } from "@/lib/validate";

// PATCH /api/applications/1  { "status": "approved" } — организатор меняет статус
export async function PATCH(request, { params }) {
  const { id } = await params;
  const { supabase, user } = await getUser();
  if (!user) return json({ error: "Нужно войти" }, 401);

  const { status } = await request.json().catch(() => ({}));
  if (!STATUSES.includes(status)) return json({ error: "Неверный статус" }, 400);

  const { data, error } = await supabase
    .from("applications")
    .update({ status })
    .eq("id", id)
    .select();

  if (error) return json({ error: error.message }, 400);
  if (!data.length) return json({ error: "Нет доступа или не найдено" }, 403);
  return json(data[0]);
}