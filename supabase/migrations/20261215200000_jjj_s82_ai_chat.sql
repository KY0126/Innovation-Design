-- 12/15 S82：幫我挑「跟揪揪說」的對話紀錄（C13 例外：Demo 只送示範戶資料，使用者 12/15 同意用雲端資料庫）
-- 只給 Edge Function jjj-pick-chat（service_role）寫入；前端不能直接讀寫。後台「數據分析」由後端彙總後讀。
create table if not exists jjj.ai_sessions (
  id uuid primary key,                         -- 前端產生的對話代碼（匿名，不綁帳號）
  channel text not null default 'app' check (channel in ('app', 'line')),
  feature text not null default 'pick',        -- pick＝幫我挑；之後四端揪揪 AI 共用
  household_id bigint references jjj.households(id) on delete set null, -- 實用版才填；Demo 一律空白
  demo boolean not null default true,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz                     -- 使用者在摘要確認卡按「看建議」
);
create table if not exists jjj.ai_messages (
  id bigint generated always as identity primary key,
  session_id uuid not null references jjj.ai_sessions(id) on delete cascade,
  role text not null check (role in ('user', 'jiujiu')),
  kind text not null default 'answer' check (kind in ('answer', 'ask', 'followup', 'discuss', 'card')), -- ask＝使用者反問；followup＝揪揪追問
  text text not null check (char_length(text) <= 600),
  highlights text[] not null default '{}',     -- 揪揪畫的重點字
  fields jsonb,                                -- 這一句之後的 4 個欄位
  via text check (via in ('gemini', 'rule')),
  demo boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists ai_messages_session_idx on jjj.ai_messages (session_id, created_at);
alter table jjj.ai_sessions enable row level security;
alter table jjj.ai_messages enable row level security;
grant all on jjj.ai_sessions to service_role;
grant all on jjj.ai_messages to service_role;
grant usage, select on all sequences in schema jjj to service_role;

-- 對話保存 90 天（與揪問 AI 畫面說明一致）
create or replace function jjj.purge_ai_messages() returns void language sql security definer set search_path = jjj as $$
  delete from jjj.ai_sessions where created_at < now() - interval '90 days';
$$;
revoke all on function jjj.purge_ai_messages() from public, anon, authenticated;

-- ai_suggestions 由 S80 那項工作建立；建好時補上指到 ai_sessions 的外鍵（誰先部署都不會失敗）
do $$ begin
  if to_regclass('jjj.ai_suggestions') is not null
     and not exists (select 1 from pg_constraint where conname = 'ai_suggestions_session_fk') then
    alter table jjj.ai_suggestions add constraint ai_suggestions_session_fk foreign key (session_id) references jjj.ai_sessions(id) on delete set null not valid;
  end if;
end $$;
