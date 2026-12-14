-- 揪居家｜S57 折價券、S61 冬季親子活動「一日小師傅」的雲端資料表（2026/12/14 使用者「照建議」）
-- 對照 Demo 的 jiujujia/store12.js；不放示範資料（R15）。只建資料表，/live 前端串接另排。
-- 權限：家人只看自己與自己家的；門市店員（advisor）只看自己門市；總部（hq）看全部，有門市的總部帳號只看該門市。
-- 活動成效只用 activity_kpi() 回傳統計數字，總部不直接讀報名表，不碰小朋友個資。
-- 門市店員現場名單用 activity_roster()：只給暱稱、年齡、過敏（分組與安全需要），不給身高與報名者帳號。

-- ---------- 活動場次 ----------
create table jjj.activity_sessions (
  id bigint generated always as identity primary key,
  title text not null,
  store text not null references jjj.stores(name) on update cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity integer not null check (capacity > 0),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index activity_sessions_store_idx on jjj.activity_sessions (store);

-- ---------- 活動報名 ----------
create table jjj.activity_regs (
  id bigint generated always as identity primary key,
  session_id bigint not null references jjj.activity_sessions(id) on delete cascade,
  household_id bigint references jjj.households(id) on delete set null,
  user_id uuid references jjj.profiles(id) on delete set null,
  role text not null check (role in ('小小點燈師', '小小防滑檢查員')),
  child_nick text,
  child_age smallint check (child_age between 0 and 17),
  child_height smallint check (child_height between 50 and 200),
  allergy text,
  status text not null default '報名' check (status in ('報名', '抽中', '候補', '已報到', '已取消')),
  checkin_code text unique,
  created_at timestamptz not null default now(),
  checked_in_at timestamptz,
  paid_at timestamptz,
  diag_at timestamptz,
  survey smallint check (survey between 1 and 5),
  unique (session_id, household_id)
);
create index activity_regs_session_idx on jjj.activity_regs (session_id);
create index activity_regs_household_idx on jjj.activity_regs (household_id);
create index activity_regs_user_idx on jjj.activity_regs (user_id);

-- ---------- 折價券 ----------
create table jjj.coupons (
  id bigint generated always as identity primary key,
  user_id uuid references jjj.profiles(id) on delete cascade,
  household_id bigint references jjj.households(id) on delete set null,
  code text,
  title text not null,
  amount integer not null default 0 check (amount >= 0),
  face text,
  kind text not null default 'quote' check (kind in ('store', 'auto', 'quote')),
  scope text,
  tag text,
  where_txt text,
  note text,
  source text,
  ref_id bigint,
  reg_id bigint references jjj.activity_regs(id) on delete set null,
  status text not null default '可使用' check (status in ('可使用', '已使用', '已過期')),
  issued_at timestamptz not null default now(),
  expires_at timestamptz,
  used_at timestamptz,
  used_booking_id bigint references jjj.bookings(id) on delete set null,
  used_plan_code text,
  used_note text,
  created_at timestamptz not null default now(),
  check (user_id is not null or household_id is not null),
  unique (user_id, code)
);
create index coupons_user_idx on jjj.coupons (user_id);
create index coupons_household_idx on jjj.coupons (household_id);
create index coupons_reg_idx on jjj.coupons (reg_id);
create index coupons_booking_idx on jjj.coupons (used_booking_id);

-- ---------- 權限輔助：這個場次是不是我門市的 ----------
create function jjj.is_session_staff(sid bigint) returns boolean
language sql stable security definer set search_path to '' as $$
  select exists (
    select 1 from jjj.activity_sessions s join jjj.profiles p on p.id = auth.uid()
    where s.id = sid and not p.disabled
      and ((p.role = 'advisor' and p.store = s.store) or (p.role = 'hq' and (p.store is null or p.store = s.store))))
$$;
create function jjj.is_reg_staff(rid bigint) returns boolean
language sql stable security definer set search_path to '' as $$
  select exists (select 1 from jjj.activity_regs r where r.id = rid and jjj.is_session_staff(r.session_id))
$$;

-- ---------- RLS ----------
alter table jjj.activity_sessions enable row level security;
alter table jjj.activity_regs enable row level security;
alter table jjj.coupons enable row level security;

-- 場次：登入的人都看得到；只有總部能新增、修改
create policy as_read on jjj.activity_sessions for select to authenticated using (true);
create policy as_hq_write on jjj.activity_sessions for insert to authenticated with check ((select jjj.my_role()) = 'hq' and jjj.is_staff());
create policy as_hq_update on jjj.activity_sessions for update to authenticated using ((select jjj.my_role()) = 'hq' and jjj.is_staff()) with check ((select jjj.my_role()) = 'hq' and jjj.is_staff());

-- 報名：只有家人能直接讀寫自己家的（門市名單、總部成效走下方函式）
create policy ar_family_read on jjj.activity_regs for select to authenticated
  using (user_id = (select auth.uid()) or (household_id is not null and jjj.is_member(household_id)));
create policy ar_family_insert on jjj.activity_regs for insert to authenticated
  with check (user_id = (select auth.uid()) and household_id is not null and jjj.is_member(household_id)
    and status = '報名' and checked_in_at is null and paid_at is null);
create policy ar_family_update on jjj.activity_regs for update to authenticated
  using (household_id is not null and jjj.is_member(household_id))
  with check (household_id is not null and jjj.is_member(household_id));

-- 折價券：家人看自己或自己家的；門市店員看、發、核銷自己門市的家（含自己門市活動報到發的券）；總部看全部
create policy cp_read on jjj.coupons for select to authenticated using (
  user_id = (select auth.uid())
  or (household_id is not null and (jjj.is_member(household_id) or jjj.is_store_staff(household_id)))
  or (reg_id is not null and jjj.is_reg_staff(reg_id))
  or (select jjj.my_role()) = 'hq');
create policy cp_staff_insert on jjj.coupons for insert to authenticated with check (
  ((household_id is not null and jjj.is_store_staff(household_id)) or (reg_id is not null and jjj.is_reg_staff(reg_id)))
  and status = '可使用' and used_at is null);
create policy cp_staff_update on jjj.coupons for update to authenticated
  using ((household_id is not null and jjj.is_store_staff(household_id)) or (reg_id is not null and jjj.is_reg_staff(reg_id)))
  with check ((household_id is not null and jjj.is_store_staff(household_id)) or (reg_id is not null and jjj.is_reg_staff(reg_id)));

-- ---------- 欄位權限（jjj 沒有預設授權，逐欄開） ----------
grant select on jjj.activity_sessions to authenticated;
grant insert (title, store, starts_at, ends_at, capacity) on jjj.activity_sessions to authenticated;
grant update (title, store, starts_at, ends_at, capacity) on jjj.activity_sessions to authenticated;

grant select on jjj.activity_regs to authenticated;
grant insert (session_id, household_id, user_id, role, child_nick, child_age, child_height, allergy, status) on jjj.activity_regs to authenticated;
grant update (survey) on jjj.activity_regs to authenticated; -- 家人只能填活動後滿意度；報到、抽籤走函式

grant select on jjj.coupons to authenticated;
grant insert (user_id, household_id, code, title, amount, face, kind, scope, tag, where_txt, note, source, ref_id, reg_id, status, issued_at, expires_at) on jjj.coupons to authenticated;
grant update (status, used_at, used_booking_id, used_plan_code, used_note) on jjj.coupons to authenticated;

-- ---------- 門市店員：現場名單與報到 ----------
create function jjj.activity_roster(sid bigint)
returns table (id bigint, role text, child_nick text, child_age smallint, allergy text, status text, checkin_code text, checked_in_at timestamptz)
language sql stable security definer set search_path to '' as $$
  select r.id, r.role, r.child_nick, r.child_age, r.allergy, r.status, r.checkin_code, r.checked_in_at
  from jjj.activity_regs r
  where r.session_id = sid and jjj.is_session_staff(sid) and r.status in ('抽中', '已報到', '候補')
  order by r.status, r.id
$$;

create function jjj.activity_checkin(p_code text) returns bigint
language plpgsql security definer set search_path to '' as $$
declare rid bigint;
begin
  select r.id into rid from jjj.activity_regs r
  where r.checkin_code = p_code and r.status = '抽中' and jjj.is_session_staff(r.session_id);
  if rid is null then raise exception '找不到可報到的報名（報到碼錯誤、未抽中或不是本門市場次）'; end if;
  update jjj.activity_regs set status = '已報到', checked_in_at = now() where id = rid;
  return rid;
end $$;

-- ---------- 名額（家人報名頁的「剩 N 組」）：只回數字 ----------
create function jjj.activity_taken()
returns table (session_id bigint, taken integer)
language sql stable security definer set search_path to '' as $$
  select s.id, count(r.id) filter (where r.status in ('報名', '抽中', '已報到'))::int
  from jjj.activity_sessions s left join jjj.activity_regs r on r.session_id = s.id
  group by s.id
$$;

-- ---------- 總部與門市：活動成效（只有統計數字） ----------
create function jjj.activity_kpi(p_from date default null, p_to date default null)
returns table (session_id bigint, store text, starts_at timestamptz, capacity integer,
  regs integer, drawn integer, waitlist integer, checked_in integer,
  survey_avg numeric, survey_n integer, coupons_issued integer, coupons_used integer, deals integer)
language sql stable security definer set search_path to '' as $$
  select s.id, s.store, s.starts_at, s.capacity,
    count(r.id) filter (where r.status in ('報名', '抽中', '已報到'))::int,
    count(r.id) filter (where r.status in ('抽中', '已報到'))::int,
    count(r.id) filter (where r.status = '候補')::int,
    count(r.id) filter (where r.status = '已報到')::int,
    round(avg(r.survey), 2),
    count(r.survey)::int,
    (select count(*) from jjj.coupons c join jjj.activity_regs x on x.id = c.reg_id where x.session_id = s.id)::int,
    (select count(*) from jjj.coupons c join jjj.activity_regs x on x.id = c.reg_id where x.session_id = s.id and c.used_at is not null)::int,
    (select count(*) from jjj.coupons c join jjj.activity_regs x on x.id = c.reg_id where x.session_id = s.id and c.used_plan_code is not null)::int
  from jjj.activity_sessions s left join jjj.activity_regs r on r.session_id = s.id
  where jjj.is_session_staff(s.id)
    and (p_from is null or s.starts_at >= p_from) and (p_to is null or s.starts_at < p_to + 1)
  group by s.id
  order by s.starts_at
$$;

revoke all on function jjj.is_session_staff(bigint), jjj.is_reg_staff(bigint), jjj.activity_roster(bigint),
  jjj.activity_checkin(text), jjj.activity_taken(), jjj.activity_kpi(date, date) from public, anon;
grant execute on function jjj.is_session_staff(bigint), jjj.is_reg_staff(bigint), jjj.activity_roster(bigint),
  jjj.activity_checkin(text), jjj.activity_taken(), jjj.activity_kpi(date, date) to authenticated;
