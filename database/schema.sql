-- =========================================
-- kadam.kg — база данных (Supabase / Postgres)
-- Запускать целиком в Supabase → SQL Editor
-- =========================================

-- 1. ТАБЛИЦЫ ------------------------------------------------

-- Профиль пользователя. Роль хранится здесь.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role text not null default 'volunteer'
    check (role in ('volunteer', 'organizer', 'admin')),
  created_at timestamptz not null default now()
);

-- Мероприятия, которые создают организаторы.
create table public.events (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 3 and 120),
  description text not null default '',
  category text not null default 'social'
    check (category in ('ecology', 'social', 'sport', 'education', 'emergency', 'animals')),
  format text not null default 'offline' check (format in ('offline', 'online')),
  region text not null default 'Бишкек',
  location text not null,
  image_url text,
  event_date timestamptz not null,
  hours int not null default 2 check (hours between 1 and 24), -- сколько волонтёрских часов даёт
  max_volunteers int not null default 10 check (max_volunteers > 0),
  organizer_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- Заявки волонтёров на мероприятия.
create table public.applications (
  id bigint generated always as identity primary key,
  event_id bigint not null references public.events (id) on delete cascade,
  volunteer_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'completed')), -- completed = пришёл, часы засчитаны
  created_at timestamptz not null default now(),
  unique (event_id, volunteer_id) -- одна заявка на одно мероприятие
);

create index events_organizer_idx on public.events (organizer_id);
create index applications_event_idx on public.applications (event_id);
create index applications_volunteer_idx on public.applications (volunteer_id);

-- 2. ФУНКЦИИ И ТРИГГЕРЫ ------------------------------------

-- Роль текущего пользователя.
create function public.my_role()
returns text
language sql stable
security definer set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid())
$$;

-- Новый пользователь зарегистрировался → создаём ему профиль.
-- Выбрать при регистрации можно только volunteer или organizer, admin — нельзя.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when new.raw_user_meta_data ->> 'role' = 'organizer'
      then 'organizer' else 'volunteer' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Менять роль может только админ (или сам Supabase из SQL Editor).
create function public.protect_role()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and coalesce(public.my_role(), '') <> 'admin' then
    raise exception 'Only admin can change roles';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_role();

-- 3. ЗАЩИТА СТРОК (RLS) ------------------------------------

alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.applications enable row level security;

-- profiles
create policy "profiles: logged in users can read"
  on public.profiles for select to authenticated
  using (true);

create policy "profiles: update own or admin"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) or public.my_role() = 'admin')
  with check (id = (select auth.uid()) or public.my_role() = 'admin');

-- events
create policy "events: everyone can read"
  on public.events for select to anon, authenticated
  using (true);

create policy "events: organizers create their own"
  on public.events for insert to authenticated
  with check (
    organizer_id = (select auth.uid())
    and public.my_role() in ('organizer', 'admin')
  );

create policy "events: owner or admin can update"
  on public.events for update to authenticated
  using (organizer_id = (select auth.uid()) or public.my_role() = 'admin')
  with check (organizer_id = (select auth.uid()) or public.my_role() = 'admin');

create policy "events: owner or admin can delete"
  on public.events for delete to authenticated
  using (organizer_id = (select auth.uid()) or public.my_role() = 'admin');

-- applications
create policy "applications: volunteer, event organizer or admin can read"
  on public.applications for select to authenticated
  using (
    volunteer_id = (select auth.uid())
    or exists (
      select 1 from public.events e
      where e.id = event_id and e.organizer_id = (select auth.uid())
    )
    or public.my_role() = 'admin'
  );

create policy "applications: volunteers apply for themselves"
  on public.applications for insert to authenticated
  with check (
    volunteer_id = (select auth.uid())
    and public.my_role() = 'volunteer'
    and status = 'pending'
  );

create policy "applications: event organizer or admin changes status"
  on public.applications for update to authenticated
  using (
    exists (
      select 1 from public.events e
      where e.id = event_id and e.organizer_id = (select auth.uid())
    )
    or public.my_role() = 'admin'
  );

create policy "applications: volunteer cancels own, or admin"
  on public.applications for delete to authenticated
  using (volunteer_id = (select auth.uid()) or public.my_role() = 'admin');
  
-- 4. ДОСТУП К ФУНКЦИЯМ --------------------------------------
-- Служебные функции нельзя вызвать напрямую через API.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.protect_role() from public, anon, authenticated;
revoke execute on function public.my_role() from public, anon;
grant execute on function public.my_role() to authenticated;

-- 5. СКОЛЬКО МЕСТ ЗАНЯТО ------------------------------------
-- Заявки скрыты RLS, поэтому считаем через security definer: наружу уходит только число.
create function public.taken_spots(e public.events)
returns int
language sql stable
security definer set search_path = ''
as $$
  select count(*)::int from public.applications a
  where a.event_id = e.id and a.status <> 'rejected'
$$;

revoke execute on function public.taken_spots(public.events) from public;
grant execute on function public.taken_spots(public.events) to anon, authenticated;

-- 6. ПРОВЕРКА МЕСТ ПРИ ЗАПИСИ -------------------------------
-- Нельзя записаться, если мест нет или мероприятие уже прошло.
create function public.check_capacity()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  ev public.events;
  taken int;
begin
  select * into ev from public.events where id = new.event_id;
  if ev.event_date < now() then
    raise exception 'Мероприятие уже прошло';
  end if;
  select count(*) into taken from public.applications
  where event_id = new.event_id and status <> 'rejected';
  if taken >= ev.max_volunteers then
    raise exception 'Мест больше нет';
  end if;
  return new;
end;
$$;

revoke execute on function public.check_capacity() from public, anon, authenticated;

create trigger applications_check_capacity
  before insert on public.applications
  for each row execute function public.check_capacity();