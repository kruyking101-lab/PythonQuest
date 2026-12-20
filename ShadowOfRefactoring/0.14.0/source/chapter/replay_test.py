from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/tmp/chromium' if Path('/tmp/chromium').exists() else None,args=['--no-sandbox'])
    p=b.new_page(viewport={'width':390,'height':844})
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(Path('Shadow-Watch-0140.html').resolve().as_uri())
    p.wait_for_function('runnable')
    p.evaluate("()=>{watchStart();hub();evidence()}")
    for _ in range(7):
        p.locator('#moves button').first.click()
    assert p.evaluate("route2.clues.length===3")
    p.evaluate("()=>{opened.add(13);go(8,true)}")
    p.fill('#code','print("55")')
    p.click('#check')
    p.wait_for_function('!busy')
    assert p.evaluate('life===30&&!done')
    p.fill('#code',p.evaluate('trials[8].ref'))
    p.click('#check')
    p.wait_for_function('!!motion')
    p.evaluate("$('moves').firstChild.click()")
    p.wait_for_timeout(900)
    assert p.evaluate('pausedWatch && animating')
    p.evaluate("$('moves').children[1].click()")
    p.wait_for_timeout(900)
    assert p.evaluate('animating && pausedWatch')
    p.evaluate("()=>{$('moves').lastChild.click();$('moves').firstChild.click()}")
    p.wait_for_function('!animating')
    p.locator("#moves button").first.click()
    assert p.evaluate("route2.index===9")
    assert not errors,errors
    b.close()
