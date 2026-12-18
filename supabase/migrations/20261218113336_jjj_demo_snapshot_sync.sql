-- Demo 整份快照同步（方案 A）。使用者 2026-12-18 19:29 同意套用，雲端版本 20261218113336。
-- rpc 介面見後端串「Demo轉接層_介面_v1.md」（v1.1 加 last_note）。
-- 雲端已有：pgcrypto（extensions）、pg_cron、realtime.send；anon／authenticated 對 jjj 有 usage（12/18 唯讀查過）。
-- 跟介面 v1 的差異（已告知後端串）：
--   ① search_path 設成 ''，全部寫完整名稱（advisor 建議的寫法，呼叫方不受影響）
--   ② demo_pair_join 碼錯時回 {error:'code'}，不 raise。raise 會讓失敗紀錄跟著 rollback，就沒辦法擋暴力猜碼
--   ③ 多一張 demo_pair_fails：全站每 10 分鐘最多 300 次失敗，超過就 raise 'rate'

-- ── 表 ─────────────────────────────────────────────
create table jjj.demo_sandboxes (
  id           uuid primary key default gen_random_uuid(),
  ver          int  not null default 1,
  snapshot     text not null check (length(snapshot) <= 4194304),  -- gzip 後 base64
  bytes        int,
  last_note    jsonb,                                -- 介面 v1.1：誰在哪台改了什麼（2KB 以內）
  put_window   timestamptz not null default now(),   -- 限流：這一分鐘的起點
  put_count    int  not null default 0,              -- 限流：這一分鐘內上傳幾次
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create index on jjj.demo_sandboxes (created_at);
create index on jjj.demo_sandboxes (last_seen_at);

create table jjj.demo_devices (
  id           uuid primary key default gen_random_uuid(),
  sandbox_id   uuid not null references jjj.demo_sandboxes(id) on delete cascade,
  secret_hash  text not null,                        -- sha256 hex，不存明碼
  label        text,
  created_at   timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);
create index on jjj.demo_devices (sandbox_id);

create table jjj.demo_pair_codes (
  code       char(6) primary key check (code ~ '^[0-9]{6}$'),
  sandbox_id uuid not null references jjj.demo_sandboxes(id) on delete cascade,
  created_by uuid references jjj.demo_devices(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '10 minutes',
  used_at    timestamptz,
  used_by    uuid references jjj.demo_devices(id) on delete set null
);
create index on jjj.demo_pair_codes (sandbox_id, created_at);

create table jjj.demo_pair_fails (
  id bigint generated always as identity primary key,
  at timestamptz not null default now()
);
create index on jjj.demo_pair_fails (at);

alter table jjj.demo_sandboxes  enable row level security;
alter table jjj.demo_devices    enable row level security;
alter table jjj.demo_pair_codes enable row level security;
alter table jjj.demo_pair_fails enable row level security;
revoke all on jjj.demo_sandboxes, jjj.demo_devices, jjj.demo_pair_codes, jjj.demo_pair_fails from anon, authenticated;
grant all on jjj.demo_sandboxes, jjj.demo_devices, jjj.demo_pair_codes, jjj.demo_pair_fails to service_role;

-- ── 內部函式（不開放給前端）──────────────────────────
-- 驗證裝置：不符 raise 'auth'；成功時更新兩表 last_seen_at
create or replace function jjj.demo_dev(p_sandbox uuid, p_device uuid, p_secret text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update jjj.demo_devices set last_seen_at = now()
   where id = p_device and sandbox_id = p_sandbox
     and secret_hash = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex');
  if not found then raise exception 'auth'; end if;
  update jjj.demo_sandboxes set last_seen_at = now() where id = p_sandbox;
end $$;

-- 新增一台裝置，回 device_id 和 secret（32 位 hex，只回這一次）
create or replace function jjj.demo_new_device(p_sandbox uuid, p_label text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sec text := encode(extensions.gen_random_bytes(16), 'hex'); did uuid;
begin
  insert into jjj.demo_devices (sandbox_id, secret_hash, label)
  values (p_sandbox, encode(sha256(convert_to(sec, 'UTF8')), 'hex'), left(p_label, 40))
  returning id into did;
  return jsonb_build_object('device_id', did, 'secret', sec);
end $$;

revoke all on function jjj.demo_dev(uuid, uuid, text), jjj.demo_new_device(uuid, text) from public, anon, authenticated;

-- ── rpc 1：建立 sandbox（第一台裝置）；全站每小時最多 200 份 ──
create or replace function jjj.demo_sandbox_create(p_snapshot text, p_label text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid;
begin
  if p_snapshot is null or length(p_snapshot) > 4194304 then raise exception 'too_big'; end if;
  if (select count(*) from jjj.demo_sandboxes where created_at > now() - interval '1 hour') >= 200 then
    raise exception 'rate';
  end if;
  insert into jjj.demo_sandboxes (snapshot, bytes) values (p_snapshot, octet_length(p_snapshot)) returning id into sid;
  return jsonb_build_object('sandbox_id', sid, 'ver', 1) || jjj.demo_new_device(sid, p_label);
end $$;

-- ── rpc 2：上傳快照（樂觀鎖＋每 sandbox 每分鐘 30 次）──
create or replace function jjj.demo_snapshot_put(p_sandbox uuid, p_device uuid, p_secret text, p_base_ver int, p_snapshot text, p_note jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare nv int; r record;
begin
  perform jjj.demo_dev(p_sandbox, p_device, p_secret);
  if p_snapshot is null or length(p_snapshot) > 4194304 then raise exception 'too_big'; end if;
  update jjj.demo_sandboxes set
      put_count  = case when put_window < now() - interval '1 minute' then 0 else put_count end,
      put_window = case when put_window < now() - interval '1 minute' then now() else put_window end
   where id = p_sandbox;
  if (select put_count from jjj.demo_sandboxes where id = p_sandbox) >= 30 then raise exception 'rate'; end if;
  update jjj.demo_sandboxes
     set ver = ver + 1, snapshot = p_snapshot, bytes = octet_length(p_snapshot), updated_at = now(), put_count = put_count + 1,
         last_note = case when octet_length(p_note::text) <= 2048 then p_note end
   where id = p_sandbox and ver = p_base_ver
  returning ver into nv;
  if nv is null then
    select ver, snapshot, last_note into r from jjj.demo_sandboxes where id = p_sandbox;
    return jsonb_build_object('ok', false, 'ver', r.ver, 'snapshot', r.snapshot, 'note', r.last_note);
  end if;
  -- 公開頻道只帶版本號和裝置 id，不帶資料
  perform realtime.send(jsonb_build_object('ver', nv, 'by', p_device), 'snap', 'demo:' || p_sandbox::text, false);
  return jsonb_build_object('ok', true, 'ver', nv);
end $$;

-- ── rpc 3：讀快照；版本沒變時 snapshot 回 null ──
create or replace function jjj.demo_snapshot_get(p_sandbox uuid, p_device uuid, p_secret text, p_have_ver int default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  perform jjj.demo_dev(p_sandbox, p_device, p_secret);
  select ver, snapshot, last_note into r from jjj.demo_sandboxes where id = p_sandbox;
  return jsonb_build_object('ver', r.ver, 'note', r.last_note,
                            'snapshot', case when r.ver = p_have_ver then null else r.snapshot end);
end $$;

-- ── rpc 4：產生 6 碼配對碼（10 分鐘、一次性；同 sandbox 每小時最多 10 組）──
create or replace function jjj.demo_pair_create(p_sandbox uuid, p_device uuid, p_secret text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c text; i int := 0; ex timestamptz := now() + interval '10 minutes';
begin
  perform jjj.demo_dev(p_sandbox, p_device, p_secret);
  if (select count(*) from jjj.demo_pair_codes where sandbox_id = p_sandbox and created_at > now() - interval '1 hour') >= 10 then
    raise exception 'rate';
  end if;
  delete from jjj.demo_pair_codes where expires_at < now() - interval '1 hour';   -- 過期一小時以上才刪，上面的限流才數得到
  loop
    c := lpad((('x' || encode(extensions.gen_random_bytes(4), 'hex'))::bit(32)::bigint % 1000000)::text, 6, '0');
    begin
      insert into jjj.demo_pair_codes (code, sandbox_id, created_by, expires_at) values (c, p_sandbox, p_device, ex);
      exit;
    exception when unique_violation then
      i := i + 1; if i > 10 then raise exception 'rate'; end if;
    end;
  end loop;
  return jsonb_build_object('code', c, 'expires_at', ex);
end $$;

-- ── rpc 5：用配對碼加入（新裝置）；碼錯回 {error:'code'}；全站每 10 分鐘最多 300 次失敗 ──
create or replace function jjj.demo_pair_join(p_code text, p_label text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare sid uuid; dev jsonb;
begin
  if (select count(*) from jjj.demo_pair_fails where at > now() - interval '10 minutes') >= 300 then
    raise exception 'rate';
  end if;
  select sandbox_id into sid from jjj.demo_pair_codes
   where code = p_code and used_at is null and expires_at > now()
   for update;
  if sid is null then
    insert into jjj.demo_pair_fails default values;
    return jsonb_build_object('error', 'code');
  end if;
  dev := jjj.demo_new_device(sid, p_label);
  update jjj.demo_pair_codes set used_at = now(), used_by = (dev->>'device_id')::uuid where code = p_code;
  update jjj.demo_sandboxes set last_seen_at = now() where id = sid;
  return jsonb_build_object('sandbox_id', sid, 'ver', (select ver from jjj.demo_sandboxes where id = sid)) || dev;
end $$;

revoke all on function
  jjj.demo_sandbox_create(text, text), jjj.demo_snapshot_put(uuid, uuid, text, int, text, jsonb),
  jjj.demo_snapshot_get(uuid, uuid, text, int), jjj.demo_pair_create(uuid, uuid, text), jjj.demo_pair_join(text, text)
from public;
grant execute on function
  jjj.demo_sandbox_create(text, text), jjj.demo_snapshot_put(uuid, uuid, text, int, text, jsonb),
  jjj.demo_snapshot_get(uuid, uuid, text, int), jjj.demo_pair_create(uuid, uuid, text), jjj.demo_pair_join(text, text)
to anon, authenticated, service_role;

-- ── 排程：每天台北 04:00（UTC 20:00）清掉閒置 30 天的 sandbox、過期配對碼、失敗紀錄 ──
select cron.schedule('jjj-demo-sandbox-cleanup', '0 20 * * *', $$
  delete from jjj.demo_sandboxes  where last_seen_at < now() - interval '30 days';
  delete from jjj.demo_pair_codes where expires_at   < now() - interval '1 day';
  delete from jjj.demo_pair_fails where at           < now() - interval '1 day';
$$);
