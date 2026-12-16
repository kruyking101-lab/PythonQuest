from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/tmp/chromium' if Path('/tmp/chromium').exists() else None,args=['--no-sandbox'])
 p=b.new_page(viewport={'width':1400,'height':890})
 p.goto(Path('Shadow-Atlas.html').resolve().as_uri())
 p.screenshot(path='Shadow-Atlas.jpg',quality=92,full_page=True)
 for width in (1400,390,320):
  p.set_viewport_size({'width':width,'height':850})
  for side,count in [('inner',10),('outer',4)]:
   p.click('#'+side)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
   for i in range(count):
    p.locator('.pin').nth(i).click(timeout=1500)
    assert p.evaluate('index')==i
   if width==390:p.screenshot(path='/tmp/'+side+'.jpg',full_page=True)
  p.click('#next')
  for n in ['Ворота','Камень >>>','Ворота','Кузница','Площадь','Склад']:
   assert p.inner_text('#name')==n
   p.click('#next')
 print('OK')
