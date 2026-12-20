from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/tmp/chromium' if Path('/tmp/chromium').exists() else None,args=['--no-sandbox'])
    p=b.new_page(viewport={'width':390,'height':844})
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(Path('Shadow-Watch-0140.html').resolve().as_uri())
    p.wait_for_function('runnable')
    import base64
    p.set_viewport_size(dict(width=1400,height=900))
    def shot(i,s):
        p.evaluate("()=>{"+s+"}")
        p.wait_for_timeout(650)
        data=p.evaluate("view.toDataURL('image/jpeg')")
        Path('/tmp/z'+str(i)+'.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
    shot(1,"scene='hunt';place='cabin';stage=12;show('Возница','Рана','')")
    shot(2,"place='bridge';show('Мира','Привет','')")
    shot(3,"fight(13);drawAt=-5000")
    shot(4,"library.close();watchStart();go(25,true)")
    p.evaluate("()=>turnPuzzle(0)")
    p.reload()
    p.wait_for_function('runnable')
    p.click('#resume')
    assert p.evaluate("mechanism.data.history.length===1")
    p.evaluate("()=>{const p=mechanism;for(let j=0;j<16&&!p.finish;j++)for(let r=0;r<4&&p.data.a[j]!==circuit[j];r++)turnPuzzle(j)}")
    p.wait_for_function("!mechanism")
    p.reload()
    p.wait_for_function('runnable')
    p.click('#resume')
    assert p.evaluate("stage===43&&room==='gate'&&route2.locks.includes(25)")
    assert not errors,errors
    b.close()
