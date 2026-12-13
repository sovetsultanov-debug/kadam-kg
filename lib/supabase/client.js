import { createBrowserClient } from '@supabase/ssr';

//подключение к Supabase для компонентов в браузере ("use client")
export function createClient() {
    return createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    );
}