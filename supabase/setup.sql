/* Internship Report: ตารางเก็บคำตอบจากฟอร์ม และสิทธิ์ว่าใครทำอะไรได้

   วิธีใช้    Supabase > SQL Editor > วางทั้งไฟล์นี้ > Run   รันซ้ำได้ ข้อมูลเดิมไม่หาย
   คนทั่วไป  ส่งคำตอบใหม่ได้ และเห็นเฉพาะคนที่ขึ้นเว็บแล้ว อ่านคำตอบที่รอตรวจไม่ได้ แก้หรือลบไม่ได้
   ผู้ดูแล    บัญชีที่อยู่ในตาราง admins เห็น แก้ และลบคำตอบได้ทั้งหมด */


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
