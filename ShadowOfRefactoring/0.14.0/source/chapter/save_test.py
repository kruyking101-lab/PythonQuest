from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/tmp/chromium' if Path('/tmp/chromium').exists() else None,args=['--no-sandbox'])
    p=b.new_page(viewport={'width':390,'height':844})
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(Path('Shadow-Watch-0140.html').resolve().as_uri())
    p.wait_for_function('runnable')
    p.evaluate('()=>{for(let i=0;i<12;i++)opened.add(i);visuals.equip(2);syncEquipment();fight(9)}')
    p.click('#menu')
    p.click('#pack button')
    p.click('#settings .cross')
    p.fill('#code','attack = 20\narmor = 5\ndamage = attack - armor\nprint(damage)')
    p.reload()
    p.wait_for_function('runnable')
    p.click('#resume')
    assert p.evaluate('stage===9 && visuals.current()===1 && editor.value.includes("print")')
    p.click('#check')
    p.wait_for_function('done&&!animating')
    assert p.evaluate('foes[0]===25 && life===21')
    p.evaluate('()=>{foes=[];stage=12;paint(performance.now())}')
    p.locator('#view').screenshot(path='/tmp/tree.jpg')
    assert not errors, errors
    b.close()
