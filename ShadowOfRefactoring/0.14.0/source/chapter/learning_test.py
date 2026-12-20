from pathlib import Path
import subprocess,json
from run import run_request,program

def js(code):
    return json.loads(subprocess.check_output(['node','-e',code], text=True))

trials=js('const lessons=Array(18),chapters=[],extras=[],experiments=[];'+Path('tasks.js').read_text()+'\nconsole.log(JSON.stringify(trials))')
def check(i,src):
    return json.loads(run_request(json.dumps(dict(stage=i+18,check=True,src=src,trial=trials[i]))))
assert len(trials)==33
for i,t in enumerate(trials):
    assert check(i,t['ref'])['ok'],i
assert check(1,'height, reach = 190, 145\nprint("Зверь" if height > reach else "Человек")')['ok']
assert not check(3,trials[3]['ref'].replace('Ночлег','Брод'))['ok']
assert not check(29,trials[29]['ref'].replace('<','<='))['ok']
cards=js('console.log(JSON.stringify('+Path('book.js').read_text().split('const cards=')[1].split('const [src,answer,why]')[0]+'))')
assert len(cards)==18
for code,answer,_ in cards:
    out,err=program(code)
    assert not err and ' '.join(out.splitlines())==answer,code
print('33 lessons, 18 cards, 3 alternate cases OK')
s='const lessons='+Path('battle.js').read_text().split('const lessons=')[1].split('let hint')[0]+Path('trails.js').read_text().split('function tokens')[0]
early=js(s+'console.log(JSON.stringify(lessons))')
assert len(early)==18
for i,l in enumerate(early):
    src=(l[2] if i>=8 else '')+l[4]
    assert json.loads(run_request(json.dumps(dict(stage=i,check=True,src=src))))['ok'],i
print('18 early lessons OK')
