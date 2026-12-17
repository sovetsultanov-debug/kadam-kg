import { json, getUser } from "@/lib/api";
import { getMyApplications } from "@/lib/hours";

// GET /api/me — мой профиль, заявки и часы
export async function GET() {
  const { supabase, user } = await getUser();
  if (!user) return json({ error: "Нужно войти" }, 401);

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();
  const { applications, totalHours } = await getMyApplications(supabase, user.id);

  return json({ email: user.email, ...profile, totalHours, applications });
}