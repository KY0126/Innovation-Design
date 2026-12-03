import asyncio
from playwright.async_api import async_playwright
O='/tmp/ui/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://127.0.0.1:8799/jiujujia/app.html'); await pg.evaluate("localStorage.clear()"); await pg.reload()
    await pg.fill('#lgEmail','0912000001'); await pg.fill('#lgPw','demo1234'); await pg.click('#lgBtn'); await pg.wait_for_timeout(1500)
    # 1 認識你的家：公版清單＋大卡
    await pg.evaluate("window.JJJAPP.go('m2')"); await pg.wait_for_timeout(500)
    await pg.click('[data-hmapcard] [data-tpl="open"]'); await pg.wait_for_timeout(400)
    await pg.click('[data-tplmode="filter"]'); await pg.wait_for_timeout(400)
    await pg.screenshot(path=O+'01_list.png')
    for t in ['A','C']:
      await pg.click(f'[data-tplpick="{t}"]'); await pg.wait_for_timeout(500)
      el=pg.locator('.tplbig'); await el.scroll_into_view_if_needed(); await pg.wait_for_timeout(300)
      await el.screenshot(path=O+f'02_{t}_2d.png')
      await pg.click('[data-tplv="3d"]'); await pg.wait_for_timeout(3000)
      await el.screenshot(path=O+f'03_{t}_3d.png')
      await pg.click('[data-tplv="2d"]'); await pg.wait_for_timeout(300)
    # 2 擺擺看
    for t in ['A','C']:
      await pg.evaluate("t=>localStorage.setItem('jjj_home0',JSON.stringify({tpl:t,who:['長輩獨居'],age:'75–84',floor:''}))",t)
      await pg.evaluate("()=>{window.JJJAPP.S.k4h=null;window.JJJWISH.startNew()}"); await pg.wait_for_selector('[data-wst="hope"]')
      await pg.evaluate("t=>{const n=window.JJJAPP.S.wn;Object.assign(n.story,{hope:'夜燈',stuck:'太暗',freq:'每天',types:['防跌照明']});n.step=1;window.JJJAPP.render();n.build=(t==='A'?[0,2]:[0,1,2]).map(i=>window.JJJTPLNL[t][i]).map(([x,y],i)=>({slot:i,part:'light',x,y}));n.ph='place';window.JJJAPP.render()}",t)
      await pg.wait_for_timeout(800); await pg.screenshot(path=O+f'04_{t}_place.png')
      await pg.evaluate("()=>{window.JJJAPP.S.wn.ph='view';window.JJJAPP.S.wcmpPos=45;window.JJJAPP.render()}"); await pg.wait_for_timeout(2000)
      await pg.screenshot(path=O+f'05_{t}_view.png')
      await pg.click('[data-k4walk="go"]'); await pg.wait_for_timeout(13000 if t=='A' else 6500)
      await pg.evaluate("()=>{window.JJJAPP.S.k4walk.run=false}"); await pg.wait_for_timeout(200)
      await pg.evaluate("()=>window.JJJAPP.render()"); await pg.wait_for_timeout(400)
      await pg.evaluate("()=>document.querySelector('.k4ph').scrollIntoView({block:'start'})"); await pg.wait_for_timeout(300)
      await pg.screenshot(path=O+f'06_{t}_walk.png')
      await pg.click('[data-k4walk="stop"]'); await pg.evaluate("window.JJJAPP.go('m2')"); await pg.wait_for_timeout(300)
    print(errs)
    await b.close()
asyncio.run(main())
