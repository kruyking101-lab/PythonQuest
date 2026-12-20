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
    def capture(name,script):
        data=p.evaluate("()=>{"+script+";return view.toDataURL('image/jpeg',.92)}")
        Path('/tmp/frame'+name+'.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
    p.evaluate("()=>{scene='town';talk([['Старейшина','Да'],['Странница','Да']],gate)}")
    p.wait_for_timeout(750)
    capture('0','paint(performance.now())')
    p.click('#moves button')
    capture('1','paint(performance.now())')
    p.evaluate('''()=>{scene='hunt';place='';stage=12;camera.prepare(12);walking=performance.now();camera.begin(walking-600,'walk')}''')
    for i,phase in enumerate([0,.27,.5,.75,.98]):
        capture(str(i+2),f'paint(walking+{phase*2400})')
    p.evaluate("()=>{walking=0;place='bridge';show('Мира','Привет','')}")
    p.wait_for_timeout(530)
    capture('7','paint(performance.now())')
    assert not errors,errors
    b.close()
