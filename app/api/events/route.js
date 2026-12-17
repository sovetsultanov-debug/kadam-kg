import { json, getUser } from "@/lib/api";
import { validateEvent } from "@/lib/validate";

// GET /api/events?category=ecology&region=Бишкек&format=online&q=субботник
// Список будущих мероприятий. Доступно всем.
export async function GET(request) {
  const { supabase } = await getUser();
  const params = request.nextUrl.searchParams;

  let query = supabase
    .from("events")
    .select("*, taken_spots")
    .gte("event_date", new Date().toISOString())
    .order("event_date");

  if (params.get("q")) query = query.ilike("title", `%${params.get("q")}%`);
  for (const field of ["category", "format", "region"]) {
    if (params.get(field)) query = query.eq(field, params.get(field));
  }

  const { data, error } = await query;
  if (error) return json({ error: error.message }, 500);
  return json(data);
}

// POST /api/events — создать мероприятие (организатор или админ)
export async function POST(request) {
  const { supabase, user } = await getUser();
  if (!user) return json({ error: "Нужно войти" }, 401);

  const body = await request.json().catch(() => ({}));
  const errors = validateEvent(body);
  if (errors.length) return json({ errors }, 400);

  const { data, error } = await supabase
    .from("events")
    .insert({ ...body, organizer_id: user.id })
    .select()
    .single();

  // 42501 = база запретила (RLS): волонтёр не может создавать
  if (error?.code === "42501") return json({ error: "Только для организаторов" }, 403);
  if (error) return json({ error: error.message }, 400);
  return json(data, 201);
}