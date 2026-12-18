-- 實用版 jjj 擋匿名使用者、收回不必要的 anon 執行權限。使用者 2026-12-18 19:29 同意套用，雲端版本 20261218113413。
-- A、B 兩案都可以用：
--   B 案（匿名登入）一定要先套這支；
--   A 案（裝置密鑰＋rpc）不開匿名登入，這支當作預防，日後誰開了匿名登入也不會漏。
-- service_role（Edge Function）會繞過 RLS，不受影響。

-- 1. 每張 jjj 表加一條 restrictive policy：匿名使用者（is_anonymous=true）什麼都不能做
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'jjj' loop
    execute format('drop policy if exists no_anonymous on jjj.%I', t.tablename);
    execute format($p$create policy no_anonymous on jjj.%I as restrictive for all to authenticated
                     using (coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false)
                     with check (coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false)$p$,
                   t.tablename);
  end loop;
end $$;

-- 2. 權限小函式：匿名使用者一律回 null，42 支 definer 函式只要用 my_role() 判斷角色就會跟著擋下
create or replace function jjj.my_role() returns text
language sql stable security definer set search_path = '' as
$$ select role from jjj.profiles
   where id = auth.uid() and coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) = false $$;
-- 待辦：42 支 definer 函式要逐一確認都有走 my_role()、is_member() 這類判斷；
--       沒走的，在函式開頭補上同樣的 is_anonymous 檢查（另列清單）。

-- 3. 收回 anon 執行權限
--    wish_count 保留：live/wish/index.html 的公開分享頁沒登入也要顯示支持數，只回數字。
--    user_names、wish_support_counts 只在登入後的頁面用（live-api.js、live-staff.js），收回。
--    （雲端 authenticated 有明確授權，連 public 一起收回不影響登入的人）
revoke execute on function jjj.user_names(uuid[]) from public, anon;
revoke execute on function jjj.wish_support_counts(bigint[]) from public, anon;
