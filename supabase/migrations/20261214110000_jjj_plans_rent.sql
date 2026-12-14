-- 揪居家｜S63 以租代買與長輩家是否租屋（對照分支 stage2-s63-rent 的 jiujujia/store2.js；2026/12/14 使用者「照建議」）
-- 欄位名稱、值照分支：pay_mode once／rent、months、monthly_rent、home 放 plans（分支放在 plans，照分支）
alter table jjj.plans
  add column pay_mode text not null default 'once' check (pay_mode in ('once', 'rent')),
  add column months smallint not null default 0 check (months between 0 and 60),
  add column monthly_rent integer not null default 0 check (monthly_rent >= 0),
  add column home text check (home in ('自有', '租屋，房東同意鑽孔', '租屋，不能鑽孔')),
  add constraint plans_rent_terms_check check (pay_mode = 'once' or (months > 0 and monthly_rent > 0));
-- 讀取沿用 plans 現有權限（authenticated 只有 SELECT，寫入走門市店員現有流程）
