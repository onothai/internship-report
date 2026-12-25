/* Internship Report: ที่เก็บคำตอบจากฟอร์มและรูปพอร์ต และสิทธิ์ว่าใครทำอะไรได้

   วิธีใช้    Supabase > SQL Editor > วางทั้งไฟล์นี้ > Run   รันซ้ำได้ ข้อมูลเดิมไม่หาย
   คนทั่วไป  ส่งคำตอบใหม่ได้ และเห็นเฉพาะคนที่ขึ้นเว็บแล้ว อ่านคำตอบที่รอตรวจไม่ได้ แก้หรือลบไม่ได้
             ดูรูปพอร์ตได้เมื่อใส่รหัสถูก
   ผู้ดูแล    บัญชีที่อยู่ในตาราง admins เห็น แก้ และลบได้ทั้งหมด ตั้งรหัสดูพอร์ตได้ในหน้าตรวจ */


/* ---------- ตาราง ---------- */

create table if not exists public.answers (
  id      bigint generated always as identity (start with 1001) primary key, -- เป็นเลข p ของคนนั้นบนเว็บด้วย ส่วน 1 ถึง 1000 เป็นของคนที่อยู่ในไฟล์
  sent_at timestamptz not null default now(),
  cohort  int  not null check (cohort between 60 and 99),                     -- รหัสรุ่น
  body    text not null check (body like '===== ข้อมูลฝึกงาน รหัส %' and length(body) <= 6000), -- ข้อความที่ฟอร์มส่งมา
  status  text not null default 'new' check (status in ('new', 'web')),       -- new = รอตรวจ   web = ขึ้นเว็บแล้ว
  person  jsonb,                                                              -- ข้อมูลที่ตรวจแล้ว ช่องเดียวกับใน data/people-63.js
  place   jsonb,                                                              -- ที่ฝึกงานที่ยังไม่มีใน data/places.js
  check (status = 'new' or person is not null)
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);


/* ---------- สิทธิ์ ปิดทั้งหมดก่อน แล้วเปิดเฉพาะที่ต้องใช้ ---------- */

alter table public.answers enable row level security;
alter table public.admins  enable row level security;
revoke all on public.answers, public.admins from public, anon, authenticated;

-- คนทั่วไปส่งได้แค่รุ่นกับข้อความ ช่องอื่นฐานข้อมูลใส่ให้เอง
grant insert (cohort, body) on public.answers to anon;
drop policy if exists "anyone can send" on public.answers;
create policy "anyone can send" on public.answers for insert to anon
  with check (status = 'new' and person is null and place is null);

-- คนทั่วไปอ่านได้เฉพาะคนที่ขึ้นเว็บแล้ว และไม่เห็นข้อความเดิมที่ส่งมา (body)
grant select (id, cohort, status, person, place) on public.answers to anon;
drop policy if exists "anyone can read published" on public.answers;
create policy "anyone can read published" on public.answers for select to anon
  using (status = 'web');

-- ล็อกอินแล้วเห็นแค่ว่าตัวเองเป็นผู้ดูแลหรือไม่
grant select on public.admins to authenticated;
drop policy if exists "see own row" on public.admins;
create policy "see own row" on public.admins for select to authenticated
  using (user_id = (select auth.uid()));

-- ผู้ดูแลเท่านั้นที่อ่าน แก้ และลบคำตอบได้ คนอื่นที่สมัครบัญชีเข้ามาเองจะไม่เห็นอะไรเลย
grant select, delete on public.answers to authenticated;
grant update (body, status, person, place) on public.answers to authenticated;
drop policy if exists "admins manage" on public.answers;
create policy "admins manage" on public.answers for all to authenticated
  using (exists (select 1 from public.admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.admins a where a.user_id = (select auth.uid())));


/* ---------- กันคนส่งรัว ๆ จนฐานข้อมูลเต็ม: รอตรวจได้ไม่เกิน 300 คำตอบ ---------- */

create or replace function public.limit_answers() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.answers where status = 'new') >= 300 then
    raise exception 'too many answers waiting';
  end if;
  return new;
end
$$;
revoke all on function public.limit_answers() from public, anon, authenticated;
drop trigger if exists limit_answers on public.answers;
create trigger limit_answers before insert on public.answers for each row execute function public.limit_answers();


/* ---------- รูปพอร์ต ดูได้เฉพาะคนที่รู้รหัส ----------
   รูปและรหัสอยู่ใน schema private ซึ่งเว็บอ่านตรง ๆ ไม่ได้ ต้องผ่านฟังก์ชันในส่วนนี้เท่านั้น
   ใส่รหัสถูกแล้วได้กุญแจที่เปิดรูปได้ 12 ชั่วโมง ตั้งรหัสใหม่เมื่อไร กุญแจเดิมใช้ไม่ได้ทันที */

create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.ports (
  cohort int   not null check (cohort between 60 and 99),
  page   int   not null check (page > 0), -- รุ่นและเลขหน้า ตรงกับ y และ p ใน data/people-63.js
  small  bytea not null,                  -- รูปย่อ
  big    bytea not null,                  -- รูปเต็ม
  primary key (cohort, page)
);

create table if not exists private.port_lock (
  one    boolean primary key default true check (one), -- มีได้แถวเดียว
  hash   text  not null,                  -- รหัสที่แปลงแล้ว ย้อนกลับเป็นรหัสจริงไม่ได้
  seal   bytea not null,                  -- ใช้ลงลายเซ็นในกุญแจ สุ่มใหม่ทุกครั้งที่ตั้งรหัส
  set_at timestamptz not null default now()
);

create table if not exists private.port_tries ( -- ครั้งที่ใส่รหัสผิดใน 10 นาทีล่าสุด
  at  timestamptz not null default now(),
  who text not null                       -- เลข IP ที่แปลงแล้ว
);

-- กันอีกชั้น ไม่มีกฎไหนอนุญาตให้อ่าน   ฟังก์ชันข้างล่างทำงานในฐานะเจ้าของตารางจึงยังอ่านได้
alter table private.ports      enable row level security;
alter table private.port_lock  enable row level security;
alter table private.port_tries enable row level security;

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;

-- กุญแจ = เวลาหมดอายุ.ลายเซ็น   ยังไม่ได้ตั้งรหัสจะได้ค่าว่าง
create or replace function private.port_key() returns text
language sql stable security definer set search_path = '' as $$
  select x.t || '.' || encode(extensions.hmac(convert_to(x.t, 'UTF8'), l.seal, 'sha256'), 'hex')
  from private.port_lock l, (select (extract(epoch from now())::bigint + 43200)::text as t) x
$$;

create or replace function private.port_key_ok(k text) returns boolean
language plpgsql stable security definer set search_path = '' as $$
declare t text := split_part(k, '.', 1);
begin
  if k is null or t !~ '^\d{10}$' or t::bigint < extract(epoch from now()) then return false; end if;
  return exists (select 1 from private.port_lock where encode(extensions.hmac(convert_to(t, 'UTF8'), seal, 'sha256'), 'hex') = split_part(k, '.', 2));
end
$$;
revoke all on all functions in schema private from public, anon, authenticated;

-- ทุกคนถามได้ว่ามีรูปของหน้าไหนบ้าง และตั้งรหัสไว้เมื่อไร
create or replace function public.port_list() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'set_at', (select set_at from private.port_lock),
    'pages', coalesce((select jsonb_object_agg(x.cohort, x.pages) from (select cohort, jsonb_agg(page order by page) as pages from private.ports group by cohort) x), '{}'))
$$;

-- แลกรหัสเป็นกุญแจ รหัสผิดได้ค่าว่าง   ใส่ผิดได้ 30 ครั้งต่อเครือข่าย และ 300 ครั้งรวมทุกคน ใน 10 นาที
create or replace function public.open_port(pass text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  h  json := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json;
  ip text := md5(coalesce(h->>'cf-connecting-ip', h->>'x-forwarded-for', ''));
begin
  if private.is_admin() then return private.port_key(); end if;
  delete from private.port_tries where at < now() - interval '10 minutes';
  if (select count(*) >= 300 or count(*) filter (where who = ip) >= 30 from private.port_tries) then
    raise exception 'too many tries' using errcode = 'PT429';
  end if;
  if exists (select 1 from private.port_lock where hash = extensions.crypt(btrim(pass), hash)) then
    return private.port_key();
  end if;
  insert into private.port_tries (who) values (ip); -- ไม่ใช้ raise เพราะแถวที่เพิ่งจดจะหายไปด้วย
  return null;
end
$$;

-- ส่งรูปให้ <img> ได้ตรง ๆ   ชนิดที่ชื่อ */* ทำให้ทุกเบราว์เซอร์ได้เป็นรูป ไม่ใช่ข้อความ
do $$ begin create domain public."*/*" as bytea; exception when duplicate_object then null; end $$;
create or replace function public.port(y int, p int, s boolean default false, k text default null) returns public."*/*"
language plpgsql stable security definer set search_path = '' as $$
declare pic bytea;
begin
  if not private.port_key_ok(k) then raise exception 'wrong or old key' using errcode = 'PT403'; end if;
  select case when s then small else big end into pic from private.ports where cohort = y and page = p;
  if pic is null then raise exception 'no such page' using errcode = 'PT404'; end if;
  perform set_config('response.headers', '[{"Content-Type": "image/webp"}, {"Cache-Control": "private, max-age=3600"}]', true);
  return pic;
end
$$;

-- ผู้ดูแลเท่านั้น: ตั้งรหัส เพิ่มรูป และลบรูป
create or replace function public.set_port_pass(pass text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise insufficient_privilege using message = 'admins only'; end if;
  if coalesce(length(btrim(pass)), 0) < 8 then raise exception 'password too short'; end if;
  insert into private.port_lock (hash, seal) values (extensions.crypt(btrim(pass), extensions.gen_salt('bf', 10)), extensions.gen_random_bytes(32))
  on conflict (one) do update set hash = excluded.hash, seal = excluded.seal, set_at = now();
  delete from private.port_tries where true;
  return private.port_key();
end
$$;

create or replace function public.put_port(y int, p int, s text, b text) returns void
language plpgsql security definer set search_path = '' as $$
declare pics bytea[] := array[decode(s, 'base64'), decode(b, 'base64')];
begin
  if not private.is_admin() then raise insufficient_privilege using message = 'admins only'; end if;
  if substring(pics[1] from 9 for 4) is distinct from 'WEBP'::bytea or substring(pics[2] from 9 for 4) is distinct from 'WEBP'::bytea then raise exception 'not webp'; end if;
  insert into private.ports (cohort, page, small, big) values (y, p, pics[1], pics[2])
  on conflict (cohort, page) do update set small = excluded.small, big = excluded.big;
end
$$;

create or replace function public.drop_port(y int, p int) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise insufficient_privilege using message = 'admins only'; end if;
  delete from private.ports where cohort = y and page = p;
end
$$;

revoke all on function public.port_list(), public.open_port(text), public.port(int, int, boolean, text), public.set_port_pass(text), public.put_port(int, int, text, text), public.drop_port(int, int) from public, anon, authenticated;
grant execute on function public.port_list(), public.open_port(text), public.port(int, int, boolean, text) to anon, authenticated;
grant execute on function public.set_port_pass(text), public.put_port(int, int, text, text), public.drop_port(int, int) to authenticated;


/* ---------- ผู้ดูแล ----------
   บัญชีแรกที่ยืนยันอีเมลแล้วใน Authentication > Users เป็นผู้ดูแลให้เอง   ถ้าจะเพิ่มคนที่สอง ให้สร้างบัญชีก่อน แล้วรันบรรทัดนี้
   insert into public.admins select id from auth.users where email = 'อีเมลของคนนั้น'; */

insert into public.admins (user_id)
select id from auth.users where email_confirmed_at is not null and not exists (select 1 from public.admins) order by created_at limit 1;

notify pgrst, 'reload schema';

select coalesce(
  (select string_agg(u.email, ', ') from public.admins a join auth.users u on u.id = a.user_id),
  'ยังไม่มี เพิ่มบัญชีที่ Authentication > Users แล้วรันไฟล์นี้อีกครั้ง'
) as "ผู้ดูแล";
