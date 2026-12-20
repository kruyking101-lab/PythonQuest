from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/tmp/chromium' if Path('/tmp/chromium').exists() else None,args=['--no-sandbox'])
    p=b.new_page(viewport={'width':390,'height':844})
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.goto(Path('Shadow-Watch-0140.html').resolve().as_uri())
    p.wait_for_function('runnable')
    p.set_viewport_size(dict(width=1366,height=850))
    p.evaluate("()=>{window.wait=async()=>{};$('jumpWatch').click()}")
    completed=[]
    for step in range(130):
        p.wait_for_function('!animating')
        assert not errors,errors
        if p.evaluate('library.open'):p.evaluate("library.close()")
        n,title,done,room=p.evaluate("[stage-18,$('mission').textContent,done,room]")
        print(n,title,room,flush=True)
        if title=='Глава II завершена':break
        if title in ['Савелий','Бурый медведь','Световой контур','Печати клетки','I · Щит Империи','Незнакомец','Утро','Сколы','Эхо','Огни башен']:
            p.wait_for_timeout(600)
            p.screenshot(path=f'/tmp/watch{n}.jpg')
        if done:
            if p.evaluate('!!mechanism'):
                p.evaluate("""()=>{const p=mechanism
                if(p.data.n===9){for(const i of [0,2,4,5,7])turnPuzzle(i)}
                else for(let j=0;j<16&&!p.finish;j++)for(let r=0;r<4&&p.data.a[j]!==circuit[j];r++)turnPuzzle(j)
                }""")
                p.wait_for_function('!mechanism')
            else:
                p.evaluate("$('moves').firstChild.click()")
        else:
            p.fill('#code',p.evaluate('trials[stage-18].ref'))
            p.evaluate('execute(true)')
            p.wait_for_function('!busy&&!animating')
            if p.evaluate('!done && stage-18')==n and not p.evaluate('done'):
                raise Exception(p.inner_text('#output'),p.inner_text('#result'))
            completed.append(n)
    assert completed==list(range(33)),completed
    assert title=='Глава II завершена'
    b.close()
