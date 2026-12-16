"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// понятные ошибки вместо английских
const ERRORS = {
  "Invalid login credentials": "Неверный email или пароль",
  "User already registered": "Такой email уже зарегистрирован",
  "Email not confirmed": "Сначала подтверди email по ссылке из письма",
};

const ROLES = [
  { value: "volunteer", title: "Волонтёр", text: "Записываюсь на мероприятия" },
  { value: "organizer", title: "Организатор", text: "Создаю мероприятия" },
];

export default function AuthForm({ mode }) {
  const router = useRouter();
  const supabase = createClient();
  const isRegister = mode === "register";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("volunteer");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    let result;
    if (isRegister) {
      // имя и роль уходят в user_metadata, а триггер в базе создаёт профиль
      result = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, role } },
      });
    } else {
      result = await supabase.auth.signInWithPassword({ email, password });
    }

    setLoading(false);

    if (result.error) {
      setError(ERRORS[result.error.message] ?? result.error.message);
      return;
    }

    // если в Supabase включено подтверждение почты, сессии ещё нет
    if (!result.data.session) {
      setMessage("Готово! Подтверди email по ссылке из письма и войди.");
      return;
    }

    router.push("/");
    router.refresh();
  }

  const input =
    "w-full h-12 rounded-xl border border-line bg-card px-4 text-[15px] text-fg outline-none placeholder:text-muted transition focus:border-brand focus:ring-4 focus:ring-brand/15";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-12">
      <div className="pointer-events-none absolute -top-64 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-brand/15 blur-3xl" />

      <div className="relative w-full max-w-md rounded-3xl border border-line bg-card p-8 backdrop-blur-xl">
        <Link href="/" className="font-display text-xl font-extrabold">
          kadam<span className="text-brand">.</span>kg
        </Link>

        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight">
          {isRegister ? "Регистрация" : "Вход"}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {isRegister ? "Создай аккаунт и выбери роль." : "Рады видеть тебя снова."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
          {isRegister && (
            <>
              <div className="grid grid-cols-2 gap-2">
                {ROLES.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setRole(r.value)}
                    className={`rounded-2xl border p-4 text-left transition active:scale-[0.98] ${
                      role === r.value
                        ? "border-brand bg-brand/10"
                        : "border-line hover:bg-soft"
                    }`}
                  >
                    <span className="block font-semibold">{r.title}</span>
                    <span className="mt-1 block text-xs text-muted">{r.text}</span>
                  </button>
                ))}
              </div>
              <input
                className={input}
                placeholder="Имя и фамилия"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </>
          )}

          <input
            className={input}
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className={input}
            type="password"
            placeholder={isRegister ? "Пароль (минимум 6 символов)" : "Пароль"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />

          {error && <p className="rounded-xl bg-rose-500/10 px-4 py-2.5 text-sm text-rose-500">{error}</p>}
          {message && <p className="rounded-xl bg-brand/10 px-4 py-2.5 text-sm text-brand">{message}</p>}

          <button
            disabled={loading}
            className="mt-1 h-12 rounded-xl bg-brand font-semibold text-brand-ink transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? "Подожди..." : isRegister ? "Создать аккаунт" : "Войти"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          {isRegister ? "Уже есть аккаунт? " : "Нет аккаунта? "}
          <Link href={isRegister ? "/login" : "/register"} className="font-medium text-brand hover:underline">
            {isRegister ? "Войти" : "Зарегистрироваться"}
          </Link>
        </p>
      </div>
    </main>
  );
}