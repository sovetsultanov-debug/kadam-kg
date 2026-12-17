import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Ответ в формате JSON с нужным кодом
export function json(data, status = 200) {
  return NextResponse.json(data, { status });
}

// Supabase-клиент + текущий пользователь (или null)
export async function getUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}