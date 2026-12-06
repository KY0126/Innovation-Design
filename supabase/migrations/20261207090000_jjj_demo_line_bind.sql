-- 12/07 S21：Demo 版綁定自己的 LINE（C13 例外）。只存綁定碼、LINE userId、推播次數；不存 Demo 的家資料
create table if not exists jjj.demo_line_bind (
  code text primary key,                 -- 6 碼綁定碼（Demo 瀏覽器保存）
  line_user_id text,                     -- 在 LINE 傳綁定碼後由 line-webhook 寫入
  created_at timestamptz not null default now(),
  bound_at timestamptz,
  win_start timestamptz not null default now(), -- 每小時次數計算的起點
  win_count int not null default 0,
  last_kind text, last_at timestamptz     -- 同一種推播 60 秒內只送一次
);
alter table jjj.demo_line_bind enable row level security; -- 只給 Edge Function（service_role）用，前端不能直接讀寫
grant all on jjj.demo_line_bind to service_role;
