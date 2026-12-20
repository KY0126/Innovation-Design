-- S115 留言彙總改在資料庫算（使用者 2026-12-20 10:25「兩個都建立，照這樣改」）。
-- 原因：social-public ?comments=1 的主題統計用迴圈一次讀 1,000 列、上限 20,000 列；12/20 留言已 32,770 則，主題數字少算約 4 成。
-- 回傳：total（含回覆，和 YouTube 回報的留言數同算法）、top_level、replies、by_sentiment、by_topic。
-- 只給 service_role（後台經 Edge Function 讀）；不回逐則留言與留言者代碼（C13）。
create or replace function jjj.social_comment_summary(p_acct text default null)
returns jsonb
language sql stable security definer set search_path = '' as $$
  with c as (
    select c.parent_id, c.sentiment, c.topic
    from jjj.social_comments c
    join jjj.social_posts p on p.platform = c.platform and p.post_id = c.post_id
    where p_acct is null or p.account_key = p_acct
  )
  select jsonb_build_object(
    'total',     (select count(*) from c),
    'top_level', (select count(*) from c where parent_id is null),
    'replies',   (select count(*) from c where parent_id is not null),
    'by_sentiment', jsonb_build_object(
       '正面',   (select count(*) from c where sentiment = '正面'),
       '中立',   (select count(*) from c where sentiment = '中立'),
       '負面',   (select count(*) from c where sentiment = '負面'),
       '未分類', (select count(*) from c where sentiment is null)),
    'by_topic', coalesce((select jsonb_object_agg(topic, n) from (select topic, count(*) n from c where topic is not null group by topic) t), '{}'::jsonb)
  );
$$;
revoke all on function jjj.social_comment_summary(text) from public, anon, authenticated;
grant execute on function jjj.social_comment_summary(text) to service_role;
