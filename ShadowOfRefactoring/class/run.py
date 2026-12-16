import ast, io, contextlib, traceback, json
class Console(io.StringIO):
    def write(self, text):
        if self.tell()+len(text)>12000:
            raise ValueError('Слишком много текста. Проверь цикл и print().')
        return super().write(text)

def program(src, values=None):
    stream=Console()
    try:
        tree=ast.parse(src,'<редактор>')
        if values:
            remaining=dict(values)
            for node in tree.body:
                if isinstance(node,ast.Assign) and len(node.targets)==1 and isinstance(node.targets[0],ast.Name):
                    key=node.targets[0].id
                    if key in remaining:
                        node.value=ast.copy_location(ast.Constant(remaining.pop(key)),node.value)
            if remaining:
                return '', 'Сохрани исходные переменные задания. Измени код ниже.'
        with contextlib.redirect_stdout(stream),contextlib.redirect_stderr(stream):
            exec(compile(tree,'<редактор>','exec'),{'__name__':'__main__'})
        return stream.getvalue(),None
    except BaseException as e:
        if isinstance(e,SyntaxError):
            return stream.getvalue(),''.join(traceback.format_exception_only(type(e), e))
        frames=traceback.extract_tb(e.__traceback__)
        line=next((str(f.lineno) for f in reversed(frames) if f.filename=='<редактор>'),'?')
        return stream.getvalue(),f'Строка {line} · {type(e).__name__}: {e}'

def run_request(data):
    data=json.loads(data)
    src=data['src']
    out,err=program(src)
    result={'output':out,'error':err}
    if not err and data['check']:
        for i,(values,expected) in enumerate(data['cases']):
            value,fail=(out,None) if i==0 else program(src,values)
            if fail or value.rstrip('\n')!=expected:
                result.update({'failed':i,'actual':value,'error':fail})
                break
        else:
            result['ok']=True
    return json.dumps(result,ensure_ascii=False)
run_request
