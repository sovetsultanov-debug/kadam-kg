import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

//Подключение к Supabase для серверных страниц и API
export async function createClient() {
        // ждём настоящий запрос: данные пользователя нельзя готовить заранее
    await connection();
    const cookieStore = await cookies();

    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        { 
            cookies: {
                getAll() {
                    return cookieStore.getAll();
                },
                setAll(cookiesToSet) {
                    try {
                    cookiesToSet.forEach(({name, value, options}) => 
                        cookieStore.set(name, value, options)
                    );
                } catch {
                    // На серверных страницах cookies менять нельзя - это нормально
                }
            },
        },
    }
);
}