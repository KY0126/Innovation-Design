-- 揪居家 S91b｜修正：jjj.ai_suggestions 建表時漏給 service_role 權限，
-- Edge Function jjj-ai-decide 與 line-webhook 寫入都被拒（回 ok:false，前端只留本機紀錄）。
-- 2026/12/17 已直接套用到雲端（migration jjj_s91b_ai_suggestions_grant）。
grant select, insert, update, delete on jjj.ai_suggestions to service_role;
grant usage, select on all sequences in schema jjj to service_role;
