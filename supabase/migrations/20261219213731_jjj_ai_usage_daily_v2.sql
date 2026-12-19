-- 雲端版本 20261219213731。使用者 2026-12-20 05:37（台北）在卡片選「加，套用並開 PR 合併」。
-- 新欄位加在最後面，可以用 create or replace，不影響 jjj-ai-usage 既有讀法。
-- input 記在使用者那一列；彙總的是揪揪回覆那一列，所以取同一對話裡、這則回覆之前最近一句使用者訊息的 input
-- （沒有就算 'text'，例如 insight 由後台觸發、沒有使用者句子）。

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
       count(*) filter (where m.refused)                as refused,
       s.channel,
       coalesce(u.input, 'text')                        as input
  from jjj.ai_messages m
  join jjj.ai_sessions s on s.id = m.session_id
  left join lateral (
    select um.input from jjj.ai_messages um
     where um.session_id = m.session_id and um.role = 'user' and um.created_at <= m.created_at
     order by um.created_at desc, um.id desc
     limit 1
  ) u on true
 where m.role = 'jiujiu'
 group by 1, 2, 3, 4, s.channel, coalesce(u.input, 'text');
revoke all on jjj.ai_usage_daily from public, anon, authenticated;
grant select on jjj.ai_usage_daily to service_role;
