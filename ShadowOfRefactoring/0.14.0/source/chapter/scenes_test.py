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
    def shot(i,script):
        data=p.evaluate("()=>{"+script+";paint(performance.now());return view.toDataURL('image/jpeg')}")
        Path(f'/tmp/sc{i}.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
    shot(0,'gate()')
    shot(1,"scene='town';show('Площадь','', '',[['В кузницу',beginHunt]])")
    r=p.locator('#view').bounding_box()
    p.mouse.click(r['x']+r['width']*.17,r['y']+r['height']*.5)
    assert p.evaluate("smithVisit")
    shot(2,"")
    shot(3,"smithVisit=false;scene='hunt';stage=10;show('Лука','','')")
    shot(4,"place='cabin';show('Возница','','')")
    shot(5,"place='bridge';show('Мира','','')")
    shot(6,"fight(13);drawAt=-5000")
    shot(7,"restart();stage=11;scene='hunt'")
    shot(8,"stage=10;show('Голос из паутины','','')")
    assert not errors,errors
    b.close()
