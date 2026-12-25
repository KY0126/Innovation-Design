-- S109：每天台北 2:00 再叫一次 ?refresh=1；0:00 那次若 IG（自家或競品）撞到 Meta 每小時上限，函式會補抓，沒問題就直接回快照不重抓
select cron.schedule('s109-social-retry', '0 18 * * *', $$select net.http_get(url := 'https://mmownoqzrhvgguxpukgl.supabase.co/functions/v1/social-public?refresh=1', timeout_milliseconds := 150000)$$);
