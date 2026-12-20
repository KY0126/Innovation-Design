-- 雲端版本 20261220021200（s115_comments_full_replies，12/20 由社群回補串直接套用；本檔是補進 repo 的紀錄，內容與雲端一致）。
-- S115 留言抓齊：使用者 12/20 要所有留言含回覆。
--   jjj.social_comments.parent_id：null＝頂層留言；有值＝回覆，值是所屬頂層留言的 comment_id。
--   jjj.social_posts.comments_full_at：已抓齊全部留言（所有頁＋回覆）的時間；搭配排程 s115-collect-full（每 3 分鐘）。
-- 統計注意：YouTube 回報的 comments 數本來就含回覆；只要頂層留言時加 parent_id is null。

alter table jjj.social_comments add column if not exists parent_id text;
comment on column jjj.social_comments.parent_id is '回覆所屬的頂層留言 comment_id；null 表示頂層留言（12/20 K.Y. 要所有留言含回覆）';
alter table jjj.social_posts add column if not exists comments_full_at timestamptz;
comment on column jjj.social_posts.comments_full_at is '已抓齊全部留言（所有頁＋回覆）的時間';
-- 已存則數已等於 YouTube 回報數的影片視為抓齊，不必重抓
update jjj.social_posts p set comments_full_at = now()
where p.platform='youtube' and coalesce(p.comments,0) > 0
  and p.comments <= (select count(*) from jjj.social_comments c where c.platform='youtube' and c.post_id=p.post_id);
create index if not exists social_posts_full_pending_idx on jjj.social_posts (comments desc)
  where platform='youtube' and comments > 0 and comments_full_at is null;
