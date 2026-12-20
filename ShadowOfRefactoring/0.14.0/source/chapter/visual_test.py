from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/tmp/chromium' if Path('/tmp/chromium').exists() else None,args=['--no-sandbox'])
    p=b.new_page(viewport={'width':390,'height':844})
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(Path('Shadow-Watch-0140.html').resolve().as_uri())
    p.wait_for_function('runnable')
    p.evaluate("beginHunt()")
    p.wait_for_timeout(400)
    p.screenshot(path='/tmp/npc.jpg')
    p.evaluate("document.getElementById('menu').click()")
    p.screenshot(path='/tmp/items.jpg')
    assert p.locator('#pack canvas').count()==5
    p.evaluate("visuals.equip(2);shard=true;visuals.inventory()")
    assert p.locator('#pack canvas').count()==7
    assert not errors,errors
    b.close()
