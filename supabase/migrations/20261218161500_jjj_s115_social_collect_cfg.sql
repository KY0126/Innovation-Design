-- S115 social-collect 讀 Vault 金鑰用的函式。同步串 2026-12-18 直接在雲端建立（沒有 migration 紀錄），這支補進 repo 留檔；
-- 內容跟雲端一致，可重複執行。金鑰本身只在 Supabase Vault（social_collect_key、commenter_salt），不進 repo（C7）。
create or replace function jjj.social_collect_cfg() returns jsonb
language sql security definer set search_path = '' as $$
  select jsonb_build_object('key',(select decrypted_secret from vault.decrypted_secrets where name='social_collect_key'),
                            'salt',(select decrypted_secret from vault.decrypted_secrets where name='commenter_salt'));
$$;
revoke all on function jjj.social_collect_cfg() from public, anon, authenticated;
grant execute on function jjj.social_collect_cfg() to service_role;
