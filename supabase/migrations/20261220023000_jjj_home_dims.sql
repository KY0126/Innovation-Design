-- S111 家的尺寸雲端表（實用版用；Demo 版仍用 jiujujia/store14.js 的本機 home_dims，欄位一致）。
-- 使用者 2026-12-20 10:25「兩個都建立，照這樣改」。
-- 一個數字一列：key、value（一律公分）、room、sku、src（staff 店員丈量／ar／photo／manual）、誰、何時。
-- 目前值：同一個家、同一個 key＋room＋sku，來源等級 店員丈量 > AR > 拍照 > 手動，同等級看最新。舊值不刪，標 superseded。
-- 權限：家人成員、負責門市的店員、總部可讀寫；派到這個家的師傅只讀；「店員丈量」只有門市店員與總部能存。
-- 寫入只走 jjj.home_dims_put（security definer，檢查權限與合理範圍）；讀可直接 select（RLS）或 jjj.home_dims_current。

create table if not exists jjj.home_dims (
  id           bigint generated always as identity primary key,
  household_id bigint not null references jjj.households(id) on delete cascade,
  key          text not null check (key in ('corridor_cm','threshold_cm','bed_bath_cm','outlets','wall_w_cm','ceil_cm','top_gap_cm','floor_gap_cm','corner_cm')),
  value        numeric(7,1) not null,
  room         text check (room is null or char_length(room) <= 8),
  sku          text check (sku is null or char_length(sku) <= 24),
  src          text not null check (src in ('staff','ar','photo','manual')),
  by_role      text,                                   -- 家人／門市／總部（顯示用）
  by_user      uuid references jjj.profiles(id) on delete set null,
  at           timestamptz not null default now(),
  superseded   boolean not null default false
);
comment on table jjj.home_dims is 'S111 家的尺寸：一個數字一列，記怎麼量的、誰、哪天；長度一律公分；被蓋過的標 superseded';
create index if not exists home_dims_cur_idx on jjj.home_dims (household_id, key) where not superseded;

alter table jjj.home_dims enable row level security;
create policy hd_read on jjj.home_dims for select to authenticated
  using (jjj.is_member(household_id) or jjj.is_store_staff(household_id) or jjj.is_assigned_tech(household_id) or (select jjj.my_role()) = 'hq');
create policy no_anonymous on jjj.home_dims as restrictive for all to authenticated
  using (coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false)
  with check (coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false);
revoke all on jjj.home_dims from anon, authenticated;
grant select on jjj.home_dims to authenticated;
grant all on jjj.home_dims to service_role;

-- 每個 key＋room＋sku 的目前值
create or replace function jjj.home_dims_current(p_hid bigint)
returns table (key text, value numeric, room text, sku text, src text, by_role text, by_name text, at timestamptz)
language sql stable security definer set search_path = '' as $$
  select distinct on (d.key, coalesce(d.room,''), coalesce(d.sku,''))
         d.key, d.value, d.room, d.sku, d.src, d.by_role, p.display_name, d.at
  from jjj.home_dims d left join jjj.profiles p on p.id = d.by_user
  where d.household_id = p_hid and not d.superseded
    and (jjj.is_member(p_hid) or jjj.is_store_staff(p_hid) or jjj.is_assigned_tech(p_hid) or jjj.my_role() = 'hq')
  order by d.key, coalesce(d.room,''), coalesce(d.sku,''),
           case d.src when 'staff' then 4 when 'ar' then 3 when 'photo' then 2 else 1 end desc, d.at desc;
$$;

-- 存一個或多個數字：p_items = [{key, value, room?, sku?, src}]，一次最多 20 個
create or replace function jjj.home_dims_put(p_hid bigint, p_items jsonb)
returns integer
language plpgsql security definer set search_path = '' as $$
declare
  r text := jjj.my_role(); it jsonb; v numeric; lo numeric; hi numeric; n int := 0; rm text; sk text;
  lim constant jsonb := '{"corridor_cm":[30,300],"threshold_cm":[0,30],"bed_bath_cm":[50,3000],"outlets":[0,10],"wall_w_cm":[50,2000],"ceil_cm":[150,500],"top_gap_cm":[0,300],"floor_gap_cm":[0,400],"corner_cm":[0,2000]}';
begin
  if r is null then raise exception '請先登入'; end if;
  if not (jjj.is_member(p_hid) or jjj.is_store_staff(p_hid)) then raise exception '沒有權限改這個家的尺寸'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 20 then raise exception '一次存 1～20 個數字'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    if not lim ? (it->>'key') then raise exception '不認得這個尺寸：%', it->>'key'; end if;
    v := (it->>'value')::numeric; lo := (lim->(it->>'key')->>0)::numeric; hi := (lim->(it->>'key')->>1)::numeric;
    if v is null or v < lo or v > hi then raise exception '數字超出合理範圍：%', it->>'key'; end if;
    if (it->>'src') not in ('staff','ar','photo','manual') then raise exception '來源只能是店員丈量、AR、拍照或手動'; end if;
    if it->>'src' = 'staff' and r not in ('advisor','hq') then raise exception '只有門市店員能存「店員丈量」'; end if;
  end loop;
  for it in select * from jsonb_array_elements(p_items) loop
    rm := nullif(left(it->>'room', 8), ''); sk := nullif(left(it->>'sku', 24), '');
    update jjj.home_dims set superseded = true
      where household_id = p_hid and key = it->>'key' and coalesce(room,'') = coalesce(rm,'') and coalesce(sku,'') = coalesce(sk,'')
        and src = it->>'src' and not superseded;
    insert into jjj.home_dims (household_id, key, value, room, sku, src, by_role, by_user)
      values (p_hid, it->>'key', round((it->>'value')::numeric, 1), rm, sk, it->>'src',
              case r when 'family' then '家人' when 'advisor' then '門市' when 'hq' then '總部' else r end, auth.uid());
    n := n + 1;
  end loop;
  return n;
end $$;

revoke all on function jjj.home_dims_current(bigint), jjj.home_dims_put(bigint, jsonb) from public, anon;
grant execute on function jjj.home_dims_current(bigint), jjj.home_dims_put(bigint, jsonb) to authenticated, service_role;
