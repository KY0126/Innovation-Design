-- 12/21 空調移機帶入機型（使用者對示意回「照這樣改」）：家電加機型、KW、型號，價目表與預約只列這台冷氣的價錢
-- 只動 jjj schema；Demo 版資料在雲端示範區的整份快照裡，這張表是實用版與之後串接用。套用到雲端前先問使用者。
alter table jjj.devices
  add column if not exists ac_type text check (ac_type in ('win','s1','s2','s3','s4')),
  add column if not exists ac_kw numeric(4,1) check (ac_kw > 0 and ac_kw < 40),
  add column if not exists model text check (length(model) <= 60);
comment on column jjj.devices.ac_type is '冷氣機型：win 窗型、s1～s4 一對一～一對四分離式';
comment on column jjj.devices.ac_kw is '冷氣能力（KW），對照全國修繕工坊空調移機級距';
comment on column jjj.devices.model is '家電型號';
