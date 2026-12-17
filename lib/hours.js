// Мои заявки вместе с данными мероприятия + сумма засчитанных часов
export async function getMyApplications(supabase, userId) {
  const { data } = await supabase
    .from("applications")
    .select("id, status, created_at, event:events(id, title, event_date, hours, region, category)")
    .eq("volunteer_id", userId)
    .order("created_at", { ascending: false });

  const applications = data ?? [];
  const totalHours = applications
    .filter((a) => a.status === "completed")
    .reduce((sum, a) => sum + (a.event?.hours ?? 0), 0);

  return { applications, totalHours };
}
