from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/tmp/chromium' if Path('/tmp/chromium').exists() else None,args=['--no-sandbox'])
    p=b.new_page(viewport={'width':390,'height':844})
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(Path('Shadow-Watch-0140.html').resolve().as_uri())
    p.wait_for_function('runnable')
    p.evaluate("()=>{opened.add(3);openBook(3)}")
    assert p.locator('#theory .operations button').count()==1
    p.evaluate("()=>{[5,6,7].forEach(i=>opened.add(i));openBook(7)}")
    assert p.locator('#theory .operations button').count()==4
    p.locator('#theory .operations button').nth(1).click()
    assert p.evaluate("lastTopic===5")
    p.wait_for_timeout(500)
    p.screenshot(path='/tmp/arith.jpg')
    p.click('#library .return')
    p.evaluate("()=>{watchStart();go(9,true)}")
    p.wait_for_timeout(800)
    p.screenshot(path='/tmp/puz.jpg')
    def press(i):
        b=p.locator('#view').bounding_box()
        p.mouse.click(b['x']+b['width']*(416+(i%3+.5)*704/3)/1536,b['y']+b['height']*(155+(i//3+.5)*704/3)/1024)
    press(3)
    assert p.evaluate('mechanism.data.history.length===1')
    p.locator('#moves button').first.click()
    assert p.evaluate('mechanism.data.history.length===0')
    p.locator('#moves button').last.click()
    assert p.evaluate('mechanism.tip===0')
    for i in [0,2,4,5,7]:press(i)
    p.wait_for_function('!mechanism')
    assert p.evaluate("route2.locks.includes(9)")
    p.evaluate("()=>{library.close();go(25,true)}")
    p.wait_for_timeout(650)
    p.screenshot(path='/tmp/twr.jpg')
    p.set_viewport_size(dict(width=1400,height=900))
    p.evaluate("()=>{opened.add(3);openBook(3)}")
    p.wait_for_timeout(440)
    p.screenshot(path='/tmp/math.jpg')
    assert not errors,errors
    b.close()
