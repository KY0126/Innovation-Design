-- 雲端版本 20261218155434（使用者 12/18 22:40、22:49 指示建立並合併；留言者存代碼 22:30 選定）。
-- S115 社群逐則資料：貼文（YouTube／IG）與留言。使用者 2026-12-18 22:40 指示建立並合併。
-- 留言者只存代碼 commenter_code = HMAC-SHA256(帳號, secret)，不存帳號名（使用者 22:30 選定）；secret 只放 Supabase secrets。
-- 兩張表只給 service_role（後台經 Edge Function 讀寫），另加 no_anonymous restrictive policy。
-- 刪除方式：帳號主人要求刪貼文 → jjj.social_delete_post(platform, post_id)（留言跟著刪）；
--           留言者本人要求 → Edge Function 用同一把 secret 算出代碼，再呼叫 jjj.social_forget_commenter(code)。

create table jjj.social_posts (
  id           bigint generated always as identity primary key,
  platform     text not null check (platform in ('youtube', 'instagram')),
  account_key  text not null,                        -- social-public 的 PEERS key；全國電子主帳號 'elife'
  post_id      text not null,
  posted_at    timestamptz,
  kind         text,                                 -- video／shorts／REELS／IMAGE／CAROUSEL_ALBUM
  is_ad_est    boolean,                              -- 推估是不是廣告（非平台官方標記）
  duration_sec int,
  views        bigint,
  likes        bigint,
  comments     bigint,
  title        text,
  body         text,                                 -- 內文／說明欄
  tags         text[],                               -- YouTube 影片標籤
  hashtags     text[],
  product_cat  text,
  link         text,
  comments_fetched_at timestamptz,                   -- null＝留言還沒抓
  fetched_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (platform, post_id)
);
create index on jjj.social_posts (account_key, posted_at desc);
create index on jjj.social_posts (platform, posted_at desc);
create index on jjj.social_posts (product_cat);
create index on jjj.social_posts using gin (hashtags);
create index on jjj.social_posts (platform, account_key) where comments_fetched_at is null and comments > 0;

create table jjj.social_comments (
  id             bigint generated always as identity primary key,
  platform       text not null check (platform in ('youtube', 'instagram')),
  post_id        text not null,
  comment_id     text not null,
  commenter_code text,                               -- HMAC-SHA256 十六進位；不存帳號名
  body           text,
  posted_at      timestamptz,
  likes          int,
  sentiment      text,                               -- 正面／中立／負面（分析後填）
  topic          text,
  replied        boolean not null default false,     -- 官方帳號有沒有回覆
  fetched_at     timestamptz not null default now(),
  unique (platform, comment_id),
  foreign key (platform, post_id) references jjj.social_posts (platform, post_id) on delete cascade
);
create index on jjj.social_comments (platform, post_id);
create index on jjj.social_comments (commenter_code);
create index on jjj.social_comments (posted_at desc);

-- 回補進度紀錄（social-collect 用）
create table jjj.social_collect_log (
  job         text not null,
  account_key text not null,
  at          timestamptz not null default now(),
  result      jsonb,
  primary key (job, account_key)
);

alter table jjj.social_collect_log enable row level security;
alter table jjj.social_posts    enable row level security;
alter table jjj.social_comments enable row level security;
revoke all on jjj.social_posts, jjj.social_comments, jjj.social_collect_log from anon, authenticated;
grant all on jjj.social_posts, jjj.social_comments, jjj.social_collect_log to service_role;
create policy no_anonymous on jjj.social_collect_log as restrictive for all to authenticated
  using (coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false)
  with check (coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false);
create policy no_anonymous on jjj.social_posts as restrictive for all to authenticated
  using (coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false)
  with check (coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false);
create policy no_anonymous on jjj.social_comments as restrictive for all to authenticated
  using (coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false)
  with check (coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false);

-- 刪除：帳號主人要求刪某則貼文（留言一起刪），回刪掉的貼文數
create or replace function jjj.social_delete_post(p_platform text, p_post_id text) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  delete from jjj.social_posts where platform = p_platform and post_id = p_post_id;
  get diagnostics n = row_count;
  return n;
end $$;

-- 刪除：留言者本人要求刪除自己的所有留言，回刪掉的留言數
create or replace function jjj.social_forget_commenter(p_code text) returns int
language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  if p_code is null or length(p_code) < 32 then raise exception 'code'; end if;
  delete from jjj.social_comments where commenter_code = p_code;
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function jjj.social_delete_post(text, text), jjj.social_forget_commenter(text) from public, anon, authenticated;
grant execute on function jjj.social_delete_post(text, text), jjj.social_forget_commenter(text) to service_role;
