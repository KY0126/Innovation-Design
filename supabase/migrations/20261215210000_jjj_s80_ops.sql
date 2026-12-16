-- 揪居家｜S80 後台規劃 v1：待確認、揪揪建議、工班與排班、拆帳、權限與責任、存取紀錄、推播規則、評價、負荷（2026/12/15 草稿）
-- 使用者 12/15 選「雲端資料庫」：Demo 也要全端，C13 開例外。Demo 列一律 demo = true，只放示範戶（林媽媽家）；
-- Demo 帳號不是 Supabase 登入帳號，所以 Demo 讀寫一律經 Edge Function（service role），網頁不能直接讀表。
-- 實用版（JJJ_LIVE）用登入帳號，依下方 RLS：家人只看自己家、門市店員只看自己門市、師傅只看自己的工單、總部看全部。
-- ai_suggestions 與 S82「幫我挑」共用；jjj.ai_sessions 已部署，session_id 直接加外鍵（on delete set null）。
-- 狀態：草稿，未部署。等使用者對 S80 示意回「照這樣改」才套用。

-- ---------- 沿用的表加欄位 ----------
alter table jjj.households add column if not exists area text;               -- 只到路段
alter table jjj.households add column if not exists resident_age_band text;  -- 例：70 多歲；不存精確年齡
alter table jjj.households add column if not exists demo boolean not null default false;
alter table jjj.members add column if not exists contact_order smallint;     -- 1＝第一聯絡人
alter table jjj.members add column if not exists role_label text;            -- 女兒、兒子
alter table jjj.assessments add column if not exists summary jsonb not null default '{}';   -- 五項摘要
alter table jjj.assessments add column if not exists ai_filled boolean not null default false;
alter table jjj.assessments add column if not exists confirmed_by uuid references jjj.profiles(id);
alter table jjj.assessments add column if not exists confirmed_at timestamptz;
alter table jjj.assessments add column if not exists remeasure text[] not null default '{}'; -- 到府補量項目
alter table jjj.site_diffs add column if not exists amount integer not null default 0;
alter table jjj.site_diffs add column if not exists approver_role text check (approver_role in ('advisor', 'store_mgr'));
alter table jjj.work_orders add column if not exists photo_ok boolean not null default false;
alter table jjj.work_orders add column if not exists video_ok boolean not null default false;
alter table jjj.work_orders add column if not exists sn text;
alter table jjj.work_orders add column if not exists closed_at timestamptz;
alter table jjj.work_orders add constraint work_orders_close_needs_three
  check (closed_at is null or (photo_ok and video_ok and sn is not null));
alter table jjj.reminders add column if not exists kind text check (kind in ('day3', 'y1', 'y2', 'other'));
alter table jjj.reminders add column if not exists assignee_id uuid references jjj.profiles(id);
alter table jjj.subsidies add column if not exists stage smallint check (stage between 1 and 4);

-- ---------- 待確認（後台、門市電腦版、店員手機共用） ----------
create table jjj.approvals (
  id bigint generated always as identity primary key,
  type text not null check (type in ('現場差異', '超額折扣', '揪揪草稿', '取消預約')),
  household_id bigint not null references jjj.households(id) on delete cascade,
  ref_table text,
  ref_id bigint,
  title text not null,
  amount integer not null default 0,
  requested_by uuid references jjj.profiles(id),
  approver_role text not null check (approver_role in ('advisor', 'store_mgr', 'hq')),
  due_at timestamptz,
  status text not null default '待確認' check (status in ('待確認', '已核准', '已退回')),
  decided_by uuid references jjj.profiles(id),
  decided_at timestamptz,
  reason text,
  demo boolean not null default false,
  created_at timestamptz not null default now(),
  check (status <> '已退回' or coalesce(reason, '') <> '')   -- 退回要寫原因
);
create index approvals_household_idx on jjj.approvals (household_id);
create index approvals_status_idx on jjj.approvals (status);

-- ---------- 揪揪建議（與 S82 共用） ----------
create table jjj.ai_suggestions (
  id bigint generated always as identity primary key,
  session_id uuid references jjj.ai_sessions(id) on delete set null,  -- S82 的 ai_sessions 已於 12/15 部署
  source text not null,                  -- pick_chat、admin_draft、dispatch、quote、summary
  kind text,
  target text,
  household_id bigint references jjj.households(id) on delete cascade,
  field text,
  value jsonb,
  reasons jsonb not null default '[]',   -- 例：技能、車程、負荷、長輩已同意
  confidence numeric(4, 3),
  decision text check (decision in ('adopt', 'modify', 'reject')),
  final_value jsonb,
  decided_by uuid references jjj.profiles(id),
  decided_at timestamptz,
  demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index ai_suggestions_household_idx on jjj.ai_suggestions (household_id);
create index ai_suggestions_source_idx on jjj.ai_suggestions (source);

-- ---------- 師傅與工班、排班 ----------
create table jjj.crews (
  id bigint generated always as identity primary key,
  name text not null,
  type text not null check (type in ('自有', '外包')),
  store text references jjj.stores(name) on update cascade,
  skills text[] not null default '{}',
  area text,
  cap_per_day smallint not null default 3,
  tech_id uuid references jjj.profiles(id),
  demo boolean not null default false
);
create table jjj.dispatch_slots (
  id bigint generated always as identity primary key,
  crew_id bigint not null references jjj.crews(id) on delete cascade,
  work_order_id bigint references jjj.work_orders(id) on delete set null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  suggestion_id bigint references jjj.ai_suggestions(id) on delete set null,
  demo boolean not null default false,
  check (ends_at > starts_at)
);
create index dispatch_slots_crew_idx on jjj.dispatch_slots (crew_id, starts_at);

-- ---------- 業績歸屬與拆帳 ----------
create table jjj.revenue_splits (
  id bigint generated always as identity primary key,
  household_id bigint not null references jjj.households(id) on delete cascade,
  order_ref text not null,
  origin_store text not null,
  advisor_id uuid references jjj.profiles(id),
  install_crew_id bigint references jjj.crews(id),
  sales_amount integer not null default 0,
  install_amount integer not null default 0,
  sales_share numeric(4, 3) not null default 1,
  install_share numeric(4, 3) not null default 1,
  demo boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- 權限與責任（給側欄與「責任與權限」頁讀） ----------
create table jjj.role_perms (
  role text not null,                    -- 店員、店長、區域主管、調度、師傅、總部、財務、老闆、系統
  item_no smallint not null check (item_no between 1 and 32),
  actions text not null default '',      -- 看增改核匯
  scope text,                            -- 本、區、全、己、遮
  version text not null default 'v1',
  primary key (role, item_no, version)
);
create table jjj.raci (
  section text not null,
  task text not null,
  role text not null,
  code text not null check (code in ('R', 'A', 'C', 'I', 'A/R')),
  note text,
  version text not null default 'v1',
  primary key (section, task, role, version)
);

-- ---------- 存取紀錄（只增不改） ----------
create table jjj.access_logs (
  id bigint generated always as identity primary key,
  user_id uuid references jjj.profiles(id),
  actor_label text,                      -- Demo 帳號名稱
  household_id bigint references jjj.households(id) on delete cascade,
  fields text[] not null default '{}',
  purpose text,
  demo boolean not null default false,
  at timestamptz not null default now()
);

-- ---------- 推播規則、評價、負荷 ----------
create table jjj.push_rules (
  kind text primary key,
  max_per_month smallint,
  offsets_days smallint[] not null default '{}',
  need_staff_check boolean not null default false,
  note text
);
create table jjj.reviews (
  id bigint generated always as identity primary key,
  household_id bigint not null references jjj.households(id) on delete cascade,
  work_order_id bigint references jjj.work_orders(id) on delete set null,
  stars smallint not null check (stars between 1 and 5),
  body text,
  consent_to_post boolean not null default false,
  demo boolean not null default false,
  created_at timestamptz not null default now()
);
create table jjj.load_snapshots (
  store text not null,
  month date not null,
  deals integer not null,
  advisor_hours numeric(6, 1) not null,
  advisor_capacity numeric(6, 1) not null,
  tracking integer not null,
  crew_needed numeric(4, 1) not null,
  assumption boolean not null default true,  -- 〔假設〕
  primary key (store, month)
);

-- ---------- RLS：先全部開啟，Demo 只經 Edge Function（service role） ----------
alter table jjj.approvals enable row level security;
alter table jjj.ai_suggestions enable row level security;
alter table jjj.crews enable row level security;
alter table jjj.dispatch_slots enable row level security;
alter table jjj.revenue_splits enable row level security;
alter table jjj.role_perms enable row level security;
alter table jjj.raci enable row level security;
alter table jjj.access_logs enable row level security;
alter table jjj.push_rules enable row level security;
alter table jjj.reviews enable row level security;
alter table jjj.load_snapshots enable row level security;

-- 實用版：員工依門市看待確認；家人看自己家的評價
create policy approvals_staff_read on jjj.approvals for select to authenticated
  using (not demo and jjj.is_store_staff(household_id));
create policy approvals_staff_decide on jjj.approvals for update to authenticated
  using (not demo and jjj.is_store_staff(household_id))
  with check (not demo and jjj.is_store_staff(household_id));
create policy ai_suggestions_staff_read on jjj.ai_suggestions for select to authenticated
  using (not demo and (household_id is null and jjj.is_staff() or jjj.is_store_staff(household_id)));
create policy crews_staff_read on jjj.crews for select to authenticated using (not demo and jjj.is_staff());
create policy slots_staff_read on jjj.dispatch_slots for select to authenticated using (not demo and jjj.is_staff());
create policy splits_hq_read on jjj.revenue_splits for select to authenticated
  using (not demo and jjj.my_role() = 'hq');
create policy perms_read on jjj.role_perms for select to authenticated using (true);
create policy raci_read on jjj.raci for select to authenticated using (true);
create policy access_insert on jjj.access_logs for insert to authenticated
  with check (not demo and user_id = auth.uid());
create policy access_hq_read on jjj.access_logs for select to authenticated using (not demo and jjj.my_role() = 'hq');
create policy push_rules_read on jjj.push_rules for select to authenticated using (true);
create policy reviews_member on jjj.reviews for all to authenticated
  using (not demo and (jjj.is_member(household_id) or jjj.is_store_staff(household_id)))
  with check (not demo and jjj.is_member(household_id));
create policy load_hq_read on jjj.load_snapshots for select to authenticated using (jjj.my_role() = 'hq');

-- 存取紀錄、稽核只增不改：不給 update、delete 權限
revoke update, delete on jjj.access_logs from authenticated, anon;
