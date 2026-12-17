"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Кто сейчас вошёл. Если никто — на страницу входа.
async function requireUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

// Волонтёр записывается на мероприятие
export async function applyToEvent(eventId) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("applications")
    .insert({ event_id: eventId, volunteer_id: user.id });

  if (error) redirect(`/events/${eventId}?error=${encodeURIComponent(error.message)}`);
  revalidatePath(`/events/${eventId}`);
}

// Волонтёр отменяет свою заявку
export async function cancelApplication(eventId) {
  const { supabase, user } = await requireUser();
  await supabase
    .from("applications")
    .delete()
    .eq("event_id", eventId)
    .eq("volunteer_id", user.id);
  revalidatePath(`/events/${eventId}`);
}

// Организатор меняет статус заявки: approved / rejected / completed
export async function setApplicationStatus(applicationId, eventId, status) {
  const { supabase } = await requireUser();
  await supabase.from("applications").update({ status }).eq("id", applicationId);
  revalidatePath(`/events/${eventId}`);
}

// Организатор создаёт мероприятие (данные из формы)
export async function createEvent(formData) {
  const { supabase, user } = await requireUser();

  const event = {
    title: formData.get("title")?.trim(),
    description: formData.get("description")?.trim() ?? "",
    category: formData.get("category"),
    format: formData.get("format"),
    region: formData.get("region"),
    location: formData.get("location")?.trim(),
    image_url: formData.get("image_url")?.trim() || null,
    // время из формы — по Бишкеку
    event_date: `${formData.get("event_date")}:00+06:00`,
    hours: Number(formData.get("hours")),
    max_volunteers: Number(formData.get("max_volunteers")),
    organizer_id: user.id,
  };

  const { data, error } = await supabase.from("events").insert(event).select("id").single();
  if (error) redirect(`/events/new?error=${encodeURIComponent(error.message)}`);

  revalidatePath("/");
  redirect(`/events/${data.id}`);
}

// Удалить мероприятие (владелец или админ)
export async function deleteEvent(eventId) {
  const { supabase } = await requireUser();
  await supabase.from("events").delete().eq("id", eventId);
  revalidatePath("/");
  redirect("/");
}

// Пользователь меняет своё имя
export async function updateName(formData) {
  const { supabase, user } = await requireUser();
  const full_name = formData.get("full_name")?.trim();
  if (full_name) {
    await supabase.from("profiles").update({ full_name }).eq("id", user.id);
  }
  revalidatePath("/profile");
}

// Админ меняет роль пользователя (база проверит, что это админ)
export async function setRole(userId, formData) {
  const { supabase } = await requireUser();
  await supabase.from("profiles").update({ role: formData.get("role") }).eq("id", userId);
  revalidatePath("/admin");
}