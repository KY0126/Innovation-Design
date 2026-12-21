-- S121-2 店頭商品卡成效（使用者 2026-12-21 17:17 選「照這樣改，真實紀錄存雲端」）。
-- 門市顧客掃店頭商品卡 QR（app.html#p=<sku>&s=<門市>&src=shelf）後，App 記錄這支手機的後續動作：
--   scan 掃描｜save 存到我家｜revisit 存起來後 7 天內再打開｜cart 加入購物車｜order 下單或預約
-- 只存商品、門市代碼、動作、時間，和一個瀏覽器隨機代碼 sid（只用來把同一支手機的動作串成漏斗）；
-- 不存姓名、電話、LINE ID、帳號。Demo 版用 publishable key（anon）寫入，所以只能走 jjj.shelf_log（security definer，檢查格式與次數）；
-- 後台只讀彙總 jjj.shelf_stats，不回逐筆資料。

create table if not exists jjj.shelf_events (
  id    bigint generated always as identity primary key,
  sid   text not null check (sid ~ '^[a-z0-9]{12,40}$'),
  sku   text not null check (sku in ('light','callbell','rail','strip','mat')),
  store text not null check (store in ('mz','cq','sm')),
  ev    text not null check (ev in ('scan','save','revisit','cart','order')),
  at    timestamptz not null default now()
);
comment on table jjj.shelf_events is 'S121-2 店頭商品卡成效：掃 QR 後的動作（只存商品、門市、動作、時間與瀏覽器隨機代碼，不存個資）';
create index if not exists shelf_events_at_idx on jjj.shelf_events (at);
create index if not exists shelf_events_sid_idx on jjj.shelf_events (sid, at);

alter table jjj.shelf_events enable row level security;
revoke all on jjj.shelf_events from anon, authenticated;
grant all on jjj.shelf_events to service_role;

-- 寫入：同一個 sid 每小時最多 60 筆；save／revisit／cart／order 要先有同 sid、同商品、同門市在 30 天內的 scan；
-- 同 sid＋商品＋門市＋動作 10 分鐘內只記一次（重新整理不會灌數字）
create or replace function jjj.shelf_log(p_sid text, p_sku text, p_store text, p_ev text)
returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if p_sid !~ '^[a-z0-9]{12,40}$' or p_sku not in ('light','callbell','rail','strip','mat')
     or p_store not in ('mz','cq','sm') or p_ev not in ('scan','save','revisit','cart','order') then
    return false;
  end if;
  if (select count(*) from jjj.shelf_events where sid = p_sid and at > now() - interval '1 hour') >= 60 then return false; end if;
  if p_ev <> 'scan' and not exists (select 1 from jjj.shelf_events where sid = p_sid and sku = p_sku and store = p_store and ev = 'scan' and at > now() - interval '30 days') then
    return false;
  end if;
  if exists (select 1 from jjj.shelf_events where sid = p_sid and sku = p_sku and store = p_store and ev = p_ev and at > now() - interval '10 minutes') then
    return false;
  end if;
  insert into jjj.shelf_events (sid, sku, store, ev) values (p_sid, p_sku, p_store, p_ev);
  return true;
end $$;

-- 彙總：近 p_days 天（1～90），每個動作算「做過的手機數」（同一支手機同商品同門市只算一次），分門市、分商品，加每天掃描次數（台北時間）
create or replace function jjj.shelf_stats(p_days integer default 30)
returns jsonb
language sql stable security definer set search_path = '' as $$
  with d as (select greatest(1, least(coalesce(p_days, 30), 90)) as n),
  e as (select distinct sid, sku, store, ev from jjj.shelf_events, d where at > now() - make_interval(days => d.n)),
  t as (select ev, count(*) c from e group by ev),
  st as (select store, ev, count(*) c from e group by store, ev),
  sk as (select sku, ev, count(*) c from e group by sku, ev),
  dy as (select to_char((at at time zone 'Asia/Taipei')::date, 'YYYY-MM-DD') as dd, count(*) c
         from jjj.shelf_events where ev = 'scan' and at > now() - interval '14 days' group by 1)
  select jsonb_build_object(
    'days', (select n from d),
    'scans', (select count(*) from jjj.shelf_events, d where ev = 'scan' and at > now() - make_interval(days => d.n)),
    'total', coalesce((select jsonb_object_agg(ev, c) from t), '{}'::jsonb),
    'store', coalesce((select jsonb_object_agg(store, x) from (select store, jsonb_object_agg(ev, c) x from st group by store) a), '{}'::jsonb),
    'sku', coalesce((select jsonb_object_agg(sku, x) from (select sku, jsonb_object_agg(ev, c) x from sk group by sku) b), '{}'::jsonb),
    'daily', coalesce((select jsonb_object_agg(dd, c) from dy), '{}'::jsonb)
  );
$$;

revoke all on function jjj.shelf_log(text, text, text, text), jjj.shelf_stats(integer) from public;
grant execute on function jjj.shelf_log(text, text, text, text), jjj.shelf_stats(integer) to anon, authenticated, service_role;
