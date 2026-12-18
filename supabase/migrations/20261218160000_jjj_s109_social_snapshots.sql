-- S109 全國電子社群公開數據每日快照（12/18 K.Y.：預設每天台北 0:00 更新）
-- pg_cron 每天 UTC 16:00（台北 0:00）叫 social-public?refresh=1，函式把公開彙總數字存一筆；台北同一天只存一次。
create extension if not exists pg_cron;
create extension if not exists pg_net;
create table if not exists jjj.social_snapshots (
  id bigserial primary key,
  day date not null unique,            -- 台北日期
  taken_at timestamptz not null default now(),
  body jsonb not null                  -- social-public 回傳的公開彙總數字
);
alter table jjj.social_snapshots enable row level security;
comment on table jjj.social_snapshots is 'S109 全國電子社群公開數據每日快照（台北 0:00 由 pg_cron 叫 social-public 存入；只存公開彙總數字）';
grant select, insert, update on jjj.social_snapshots to service_role;
grant usage, select on sequence jjj.social_snapshots_id_seq to service_role;
select cron.schedule('s109-social-daily', '0 16 * * *',
  $$select net.http_get(url := 'https://mmownoqzrhvgguxpukgl.supabase.co/functions/v1/social-public?refresh=1', timeout_milliseconds := 60000)$$);
