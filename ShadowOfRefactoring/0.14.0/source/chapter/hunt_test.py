from playwright.sync_api import sync_playwright
from pathlib import Path
pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path='/tmp/chromium' if Path('/tmp/chromium').exists() else None,args=['--no-sandbox','--disable-gpu'])
p=browser.new_page(viewport={'width':375,'height':812})
p.on('pageerror',lambda e:print(str(e)[:180]))
p.goto(Path('Shadow-Watch-0140.html').resolve().as_uri())
p.add_init_script('const nativeFrame=window.requestAnimationFrame.bind(window); window.requestAnimationFrame=fn=>fn.name==="animate"?setTimeout(()=>nativeFrame(fn),160):nativeFrame(fn)')
p.set_default_timeout(30000)
p.wait_for_function('runnable')
p.set_viewport_size(dict(width=1440,height=900))
p.evaluate('''()=>{const timer=window.setTimeout;window.setTimeout=(f,t)=>timer(f,t===7000?t:1);document.getElementById('jumpChapter').click()}''')
died=False
for step in range(60):
    if p.evaluate("library.open"):
        p.click('#library .return')
    n,done,hp,scene=p.evaluate('[stage,done,life,scene]')
    print(step,n,hp,scene,done)
    if done:
        if p.inner_text('#mission')=='Глава I завершена':break
        if p.inner_text('#mission')=='Поражение':
            assert hp==0 and not died
            died=True
        p.evaluate("document.querySelector('#moves button').click()")
        continue
    if n==17 and hp==8 and not died:
        p.click('#tip')
        p.wait_for_timeout(360)
        p.screenshot(path='/tmp/scroll.jpg')
        p.click('#backCode')
        p.screenshot(path='/tmp/fight.jpg')
    src=p.evaluate("lessons[stage][2]+lessons[stage][4]")
    if n==17 and hp==8 and not died:src=src.replace('if health < 10:\n    use_potion()\n','')
    if n==10 and hp==13:src="damage_1 = 0\ndamage_2 = 9\nprint(damage_1)\nprint(damage_2)"
    p.fill('#code',src)
    p.evaluate('execute(true)')
    p.wait_for_function('!busy&&!animating')
    if p.evaluate('!done && stage')==n:
        print(p.inner_text('#result'),p.inner_text('#output'))
        raise RuntimeError(src)
else:raise RuntimeError('loop')
assert died and hp==12
p.click('#book')
p.click('#tabs button:first-child')
p.wait_for_timeout(400)
p.screenshot(path='/tmp/book.jpg')
browser.close()
