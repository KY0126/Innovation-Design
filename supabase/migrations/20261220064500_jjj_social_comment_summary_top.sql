-- social_comment_summary 加兩參數版（p_acct, p_top）：p_top=true 時情緒、主題只算頂層留言（前端與總管 12/20 定案）；total、top_level、replies 照舊算全部。
-- 舊的單參數版保留不刪（避免刪除動作）；p_top 不給預設值，呼叫時帶 p_top 就走這一版，不會兩版混淆。
-- 雲端 12/20 14:45 已套用。
create or replace function jjj.social_comment_summary(p_acct text, p_top boolean)
returns jsonb
language sql stable security definer set search_path = '' as $$
  with c as (
    select c.parent_id, c.sentiment, c.topic
    from jjj.social_comments c
    join jjj.social_posts p on p.platform = c.platform and p.post_id = c.post_id
    where p_acct is null or p.account_key = p_acct
  ), s as (
    select sentiment, topic from c where not coalesce(p_top, false) or parent_id is null
  )
  select jsonb_build_object(
    'total',     (select count(*) from c),
    'top_level', (select count(*) from c where parent_id is null),
    'replies',   (select count(*) from c where parent_id is not null),
    'top_only',  coalesce(p_top, false),
    'by_sentiment', jsonb_build_object(
       '正面',   (select count(*) from s where sentiment = '正面'),
       '中立',   (select count(*) from s where sentiment = '中立'),
       '負面',   (select count(*) from s where sentiment = '負面'),
       '未分類', (select count(*) from s where sentiment is null)),
    'by_topic', coalesce((select jsonb_object_agg(topic, n) from (select topic, count(*) n from s where topic is not null group by topic) t), '{}'::jsonb)
  );
$$;
revoke all on function jjj.social_comment_summary(text, boolean) from public, anon, authenticated;
grant execute on function jjj.social_comment_summary(text, boolean) to service_role;
