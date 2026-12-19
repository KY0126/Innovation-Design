-- 雲端版本 20261219115230。使用者 12/19 16:01 選「等 C13 修改稿通過再套」，16:39 對 C13 修改稿回「照這樣改」。
-- 只加欄位、加檢查、加彙總 view，不刪不改既有資料；可重複執行。
-- ai_sessions／ai_messages 已有 RLS（只給 service_role）與 no_anonymous（#218），這支不用再加。

-- ── ai_sessions：分辨是哪個功能的對話 ──
-- 既有欄位 feature（預設 'pick'）沿用，不另開欄位；加檢查只允許兩種值。
--   pick＝幫我挑「跟揪揪說」；ask＝揪問 AI；insight＝企業後台揪揪洞察（channel 填 admin，text 只存「洞察:line／why／next」，不存數字與全文）
alter table jjj.ai_sessions drop constraint if exists ai_sessions_feature_chk;
alter table jjj.ai_sessions add constraint ai_sessions_feature_chk check (feature in ('pick', 'ask', 'insight'));
alter table jjj.ai_sessions drop constraint if exists ai_sessions_channel_check;
alter table jjj.ai_sessions add constraint ai_sessions_channel_check check (channel in ('app', 'line', 'admin'));
create index if not exists ai_sessions_feature_idx on jjj.ai_sessions (feature, created_at);

-- ── ai_messages：每輪的觀測欄位（揪揪回覆那一列才填；使用者那一列留空）──
alter table jjj.ai_messages
  add column if not exists input      text check (input in ('voice', 'text')),     -- 使用者那一列：語音或打字（整合串契約 5-3b）
  add column if not exists route      text check (route in ('emergency', 'tier', 'personal', 'faq', 'none', 'ai', 'rule')), -- 規則路由結果；tier 0 也要記；rule＝AI 回了但被數字檢查擋下、退回規則版
  add column if not exists tier       smallint check (tier between 0 and 3),        -- 成本分級：0 規則、1 輕量模型分類、2 主模型回答（3 不用）
  add column if not exists grade      text check (grade in ('g', 'y', 'r')),        -- 回答分級（ai.js TIER）：g 依資料回答、y 需門市店員確認、r 不回答找真人
  add column if not exists model      text,                                         -- 例：gemini-flash-latest；規則回答留空
  add column if not exists tokens_in  int  check (tokens_in  >= 0),
  add column if not exists tokens_out int  check (tokens_out >= 0),
  add column if not exists latency_ms int  check (latency_ms >= 0),
  add column if not exists cost_est   numeric(12, 6) check (cost_est >= 0),         -- 美元，依 Google 官方定價估算（定價查詢日期寫在函式註解）
  add column if not exists tool       text,                                         -- 階段 3 工具名，例：get_notifications；多個用逗號
  add column if not exists tool_calls smallint check (tool_calls between 0 and 3),  -- 單輪工具呼叫上限 3 次
  add column if not exists refused    boolean not null default false,               -- 被安全規則擋下（報價、醫療、緊急等固定回覆也算）
  add column if not exists handed     boolean not null default false;               -- 轉真人（找真人）

-- LLM 回答可能超過 600 字，放寬到 1200（後端：jjj-ask 回覆截 800 字、使用者一句 300 字）
alter table jjj.ai_messages drop constraint if exists ai_messages_text_check;
alter table jjj.ai_messages add constraint ai_messages_text_check check (char_length(text) <= 1200);

create index if not exists ai_messages_created_idx on jjj.ai_messages (created_at);

-- ── 後台「AI 管理」彙總：每日 × 功能 × 路由 × tier ──
-- security_invoker：用呼叫者的權限讀，只有 service_role（Edge Function）讀得到。
create or replace view jjj.ai_usage_daily with (security_invoker = true) as
select date_trunc('day', m.created_at at time zone 'Asia/Taipei')::date as day,
       s.feature,
       m.route,
       m.tier,
       count(*)                                         as replies,
       count(*) filter (where m.via = 'rule')           as by_rule,
       sum(coalesce(m.tokens_in, 0))                    as tokens_in,
       sum(coalesce(m.tokens_out, 0))                   as tokens_out,
       round(sum(coalesce(m.cost_est, 0)), 6)           as cost_est,
       round(avg(m.latency_ms))::int                    as avg_latency_ms,
       count(*) filter (where m.handed)                 as handed,
       count(*) filter (where m.refused)                as refused
  from jjj.ai_messages m
  join jjj.ai_sessions s on s.id = m.session_id
 where m.role = 'jiujiu'
 group by 1, 2, 3, 4;
revoke all on jjj.ai_usage_daily from public, anon, authenticated;
grant select on jjj.ai_usage_daily to service_role;
