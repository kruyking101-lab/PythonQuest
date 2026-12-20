import ast, io, contextlib, traceback, json
class Console(io.StringIO):
    def write(self, text):
        if self.tell()+len(text)>12000:
            raise ValueError('Слишком много текста. Проверь цикл и print().')
        return super().write(text)

def program(src, values=None, scope=None):
    stream=Console()
    try:
        tree=ast.parse(src,'<редактор>')
        if values:
            remaining=dict(values)
            for node in tree.body:
                if isinstance(node,ast.Assign) and len(node.targets)==1:
                    if isinstance(node.targets[0], (ast.Tuple, ast.List)) and isinstance(node.value,(ast.List,ast.Tuple)) and len(node.targets[0].elts)==len(node.value.elts):
                        for j,target in enumerate(node.targets[0].elts):
                            if isinstance(target,ast.Name) and target.id in remaining:
                                node.value.elts[j]=ast.copy_location(ast.Constant(remaining.pop(target.id)),node.value.elts[j])
                        continue
                    if not isinstance(node.targets[0],ast.Name):
                        continue
                    key=node.targets[0].id
                    if key in remaining:
                        node.value=ast.copy_location(ast.Constant(remaining.pop(key)),node.value)
            if remaining:
                return '', 'Сохрани исходные переменные задания. Измени код ниже.'
        with contextlib.redirect_stdout(stream),contextlib.redirect_stderr(stream):
            exec(compile(tree,"<редактор>","exec"),scope if scope is not None else {})
        return stream.getvalue(),None
    except BaseException as e:
        if isinstance(e,SyntaxError):
            return stream.getvalue(),''.join(traceback.format_exception_only(type(e), e))
        frames=traceback.extract_tb(e.__traceback__)
        line=next((str(f.lineno) for f in reversed(frames) if f.filename=='<редактор>'),'?')
        return stream.getvalue(),f'Строка {line} · {type(e).__name__}: {e}'

def simulate(data):
    """Run a fresh encounter. Only a validated event log reaches playback."""
    import sys
    trial = data['trial']
    spec = trial['combat']
    arena = len(spec['hp']) == 2
    enemies = spec['hp'][:]
    floor = spec.get('floor', 0)
    health, mana, bottles = (data.get('life',30), data.get('mana',15), data.get('potions',1))
    log = []
    env = dict(spec.get('inputs', {}))
    pending = False

    class Finished(BaseException):
        pass

    def sync():
        env.update(health=health, mana=mana, potions=bottles, hp=enemies[0])
        if arena:
            env.update(wolf1=enemies[0], wolf2=enemies[1])

    def command(kind, target, line):
        nonlocal health, mana, bottles, pending
        if not health:
            raise Finished()
        if max(enemies) <= floor:
            raise ValueError('Бой уже завершён. Мне нужно остановиться вовремя.')
        if len(log) >= 40:
            raise ValueError('Лимит в 40 действий. Проверь условие цикла.')
        selected = target
        if 'targets' in spec:
            if type(target) is not int or target != spec['targets'][len(log)]:
                raise ValueError('Неверный номер цели. Проверь порядок и условие пропуска.')
            target = 1
        if type(target) is not int or not 1 <= target <= len(enemies):
            raise ValueError('Укажи номер цели от 1 до '+str(len(enemies)))
        i = target-1
        if not enemies[i] and kind not in ('potion','guard'):
            raise ValueError('Цель уже повержена. Проверь её здоровье перед атакой.')
        damage = loss = heal = 0
        if kind == 'potion':
            if not bottles or health >= 30:
                raise ValueError('Мне нужен неполный запас здоровья и хотя бы один флакон.')
            heal = min(12,30-health)
            health += heal
            bottles -= 1
        elif kind == 'guard':
            if pending:
                raise ValueError('Блок уже готов. Пора атаковать.')
            pending = True
        else:
            if kind == 'rune':
                if mana < spec['cost']:
                    raise ValueError('Не хватает маны. Проверь mana перед вызовом rune().')
                mana -= spec['cost']
            power = (spec['rune'] if kind == 'rune' else spec['hit']) + (6 if pending else 0)
            damage = min(power, enemies[i]-floor)
            enemies[i] -= damage
        reply = sum(v for v,h in zip(spec['reply'],enemies) if h > floor)
        if kind != 'potion':
            loss = min(health, max(0,reply-10) if kind == 'guard' else reply)
            health -= loss
        if damage:
            # A block buys a turn, then empowers the next strike.
            pending = False
        sync()
        log.append(dict(kind=kind,target=selected,line=line,damage=damage,loss=loss,
                        life=health,mana=mana,potions=bottles,heal=heal,foes=enemies[:]))
        if not health:
            raise Finished()

    def bind(kind):
        def call(target=1):
            command(kind,target,sys._getframe(1).f_lineno)
        return call

    sync()
    for name in spec['commands']:
        env[name] = bind(name)
    stream = Console()
    try:
        tree = ast.parse(data['src'], '<редактор>')
        with contextlib.redirect_stdout(stream), contextlib.redirect_stderr(stream):
            exec(compile(tree,'<редактор>','exec'),env)
    except Finished:
        pass
    except BaseException as exc:
        if isinstance(exc,SyntaxError):
            msg = ''.join(traceback.format_exception_only(type(exc),exc))
        else:
            frames = traceback.extract_tb(exc.__traceback__)
            line = next((f.lineno for f in reversed(frames) if f.filename=='<редактор>'),'?')
            msg = f'Строка {line} · {type(exc).__name__}: {exc}'
        return json.dumps(dict(output=stream.getvalue(),error=msg))
    rule = trial['rule']
    proper = not rule or any(isinstance(n,{'while':ast.While,'for':ast.For,'break':ast.Break,'continue':ast.Continue}[rule]) for n in ast.walk(tree))
    reason = ''
    if not health:
        reason = 'Я погибла. Проверю порядок ударов и запас здоровья.'
    elif max(enemies)>floor:
        reason = 'Программа закончилась, а бой ещё идёт. Мне нужно добавить действия.'
    elif not proper:
        reason = 'Победа в пробном бою. Чтобы пройти урок, применю '+rule+'.'
    return json.dumps(dict(output=stream.getvalue(),combat=log,won=not reason,reason=reason,
                           ok=data['check'] and not reason,preview=not data['check']))

def run_request(data):
    data = json.loads(data)
    if (data.get('trial') or {}).get('combat'):
        return simulate(data)
    calls = []
    scope = {"use_potion": lambda: calls.append(True)} if data.get("stage")==17 else {}
    trace = []
    if data.get('stage',0) >= 18 and data['check']:
        import sys
        def emit(*args, **kwargs):
            if len(trace) < 64:
                trace.append(sys._getframe(1).f_lineno)
            print(*args, **kwargs)
        scope['print'] = emit
    src = data['src']
    out, error = program(src, scope=scope)
    result = dict(output=out, error=error)
    if error or not data['check']:
        return json.dumps(result)
    stage = data['stage']
    if stage >= 18:
        trial = data['trial']
        rule = trial['rule']
        tree = ast.parse(src)
        kinds = {'while': ast.While, 'for': ast.For, 'if': (ast.If, ast.IfExp), 'continue': ast.Continue,
                 'break': ast.Break, 'and': ast.And, 'or': ast.Or, '+=': ast.Add,
                 '-=': ast.Sub, '*=': ast.Mult}
        nodes = list(ast.walk(tree))
        if rule == 'range':
            valid = any(isinstance(v, ast.Name) and v.id == 'range' for v in nodes)
        elif rule.endswith('='):
            valid = any(isinstance(v, ast.AugAssign) and isinstance(v.op, kinds[rule]) for v in nodes)
        else:
            valid = not rule or any(isinstance(v, kinds[rule]) for v in nodes)
        if not valid:
            result['reason'] = f'В этом упражнении нужно применить {rule}. Проверь, есть ли эта конструкция в коде.'
        for values in (None, trial['alt'], *trial.get('extra', [])):
            expected, err = program(trial['ref'], values)
            actual, fail = program(src, values) if values else (out, None)
            if err or fail or actual.splitlines() != expected.splitlines():
                valid = False
                context = 'При ' + ', '.join(f'{k} = {v}' for k,v in values.items()) if values else 'На исходных данных'
                if fail:
                    result['reason'] = context + ' — ' + fail
                else:
                    left, right = actual.splitlines(), expected.splitlines()
                    line = next((i+1 for i,(a,b) in enumerate(zip(left,right)) if a!=b),min(len(left),len(right))+1)
                    result['reason'] = f'{context} вывод расходится с ожидаемым в строке {line}. Проверь порядок действий и границы условий.'
                break
        result['damage'] = trace
        result['ok'] = valid
        if not valid:
            result['failed'] = 0
        return json.dumps(result)
    if stage >= 8:
        return hunt(data, scope, result, calls)
    names = [[], [], [], ['health'], ['health'], ['attack'],
             ['attack','armor','damage'], ['damage_1','damage_2']][stage]
    for name in names:
        if type(scope.get(name)) is not int:
            return json.dumps(dict(output=out, error=f'Сохрани целое число в {name}. Число пишется без кавычек.'))
    values = [scope[n] for n in names]
    expected = ['10','Привет','Свет','30','health','20','12','']
    if stage == 7:
        if min(values)<0 or not 0 < sum(values) <= 20:
            return json.dumps(dict(output=out,error='Урон не может быть отрицательным. Сумма двух ударов должна быть от 1 до 20.'))
        expected[7] = '\n'.join(map(str,values))
        result['damage'] = values
    valid = out.rstrip('\n') == expected[stage]
    if stage in (3,4,5,6):
        valid &= values == {3:[30],4:[30],5:[20],6:[20,8,12]}[stage]
    if valid and stage in (3,5,6,7):
        sample = {3:({'health':17},'17'),5:({'attack':14},'14'),6:({'attack':18,'armor':7},'11'),7:({'damage_1':5,'damage_2':9},'5\n9')}[stage]
        check = {}
        output, err = program(src,sample[0],check)
        valid = not err and output.rstrip('\n') == sample[1] and (stage!=6 or check.get('damage')==11)
    result['ok'] = valid
    if not valid:
        result['failed'] = 0
    return json.dumps(result,ensure_ascii=False)

def hunt(data, scope, result, calls):
    n = data['stage']
    trace = []
    if data.get('stage',0) >= 18 and data['check']:
        import sys
        def emit(*args, **kwargs):
            if len(trace) < 64:
                trace.append(sys._getframe(1).f_lineno)
            print(*args, **kwargs)
        scope['print'] = emit
    src = data['src']
    def finish(ok, damage=None):
        result.update(ok=ok, damage=damage)
        if not ok:
            result['failed'] = 0
        return json.dumps(result)

    if n == 10:
        hits = [scope.get('damage_1'), scope.get('damage_2')]
        valid = all(type(v) is int and v >= 0 for v in hits)
        return finish(valid and 0 < sum(hits) <= data.get("power",27) and
                      result['output'].splitlines() == list(map(str, hits)), hits if valid else None)

    def case(values, first=False):
        used = []
        env = {'use_potion': lambda: used.append(True)}
        if first:
            env, used, out = scope, calls, result['output']
        else:
            out, err = program(src, values, env)
            if err:
                return False
        def matches(**fields):
            return all(type(env.get(k)) is int and env[k] == v for k,v in fields.items())
        def printed(*nums):
            return out.splitlines() == list(map(str, nums))
        a = values.get('attack', 0)
        b = values.get('armor', 0)
        m = values.get('mana', 0)
        cost = values.get('cost', 0)
        if n == 8:
            total = values['strength'] + values['weapon']
            return matches(attack=total) and printed(total)
        if n == 9:
            return matches(damage=a-b) and printed(a-b)
        if n == 11:
            total = a * values['multiplier']
            return matches(damage=total) and printed(total)
        if n == 12:
            return matches(mana=m-cost) and printed(m-cost)
        if n in (13,14):
            danger = values['enemy_attack'] >= values['health']
            if n == 13:
                return printed(danger)
            return printed('Уклонение') if danger else not out
        if n == 15:
            return matches(damage=2*a-b,mana=m-cost) and printed(2*a-b,m-cost)
        if n == 16:
            hit = (2*a if m >= cost else a)-b
            return matches(damage=hit,mana=m-cost if m>=cost else m) and printed(hit)
        if not matches(health=values['health'],damage=a-b) or not printed(a-b):
            return False
        if first and not used:
            return True
        return len(used) == int(values['health'] < 10)

    keys, rows = {
        8: ('strength weapon', [(12,15),(7,11)]),
        9: ('attack armor', [(data.get("power",27),5),(24,6)]),
        11: ('attack multiplier', [(27,2),(13,3)]),
        12: ('mana cost', [(10,6),(9,2)]),
        13: ('health enemy_attack', [(30,35),(19,19),(20,12)]),
        14: ('health enemy_attack', [(30,35),(19,19),(20,12)]),
        15: ('attack armor mana cost', [(27,8,10,6),(19,4,9,2)]),
        16: ('attack armor mana cost', [(27,8,4,6),(18,3,6,6),(23,2,9,3)]),
        17: ('health attack armor', [(data.get('life',8),27,8),(10,22,5),(15,14,4),(9,16,4)])
    }[n]
    if not case(dict(zip(keys.split(),rows[0])),True):
        return finish(False)
    if n == 17 and not calls:
        return finish(True, {'drink':False})
    if n in (14,16,17) and not any(isinstance(node,ast.If) for node in ast.walk(ast.parse(src))):
        return finish(False)
    ok = all(case(dict(zip(keys.split(),row))) for row in rows[1:])
    return finish(ok, {'drink':bool(calls)} if n==17 else None)

run_request
