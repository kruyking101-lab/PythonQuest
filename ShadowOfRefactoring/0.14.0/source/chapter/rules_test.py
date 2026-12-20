from run import run_request
import json

def check(src, commit=True):
    return json.loads(run_request(json.dumps(dict(stage=17,src=src,life=8,check=commit))))

base = 'health = 8\nattack = 27\narmor = 8\n'
end = 'damage = attack - armor\nprint(damage)'
use = 'if health < 10:\n    use_potion()\n'
assert check(base+use+end)['damage']['drink']
assert not check(base+end)['damage']['drink']
assert not check(base+use.replace('<','<=')+end)['ok']
assert not check(base+'use_potion()\n'+end)['ok']
assert 'damage' not in check(base+use+end,False)
assert check(base+use.replace(':','')+end)['error']
assert check(base+use.replace('health < 10','10 > health')+end)['ok']
print('7 checks OK')
