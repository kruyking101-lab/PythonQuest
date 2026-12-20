from run import program
import json,subprocess,pathlib
cases=['health = 30\nprint(healt)','Print(10)','print(Лес)','if True\n    print(1)','if True:\nprint(1)','print("лес)','print(10','print(2/0)','print("5"+2)','print([][0])']
data=[[s,program(s)[1]] for s in cases]
js='function explainPython'+pathlib.Path('editor.js').read_text().split('function explainPython')[1]
js+='\nconst cases='+json.dumps(data)+r"""
const assert=require('assert'),editor={focus(){},setSelectionRange(a,b){this.sel=this.value.slice(a,b)}}
const children=[],opened=new Set([2]),chapters=[[],[],['Переменные']]
let book
function openBook(n){book=n}
function syncScroll(){}
function getComputedStyle(){return {lineHeight:'20px'}}
const document={createElement:()=>({style:{},append(){}}),createTextNode:s=>s}
function $(){return {append(e){children.push(e)}}}
function message(s){assert(s.includes('health'))}
for(const [src,err] of cases)assert(explainPython(err,src),err)
editor.value=cases[0][0]
showProblem({error:cases[0][1]})
children[0].onclick();assert.equal(editor.sel,'print(healt)')
children[1].onclick();assert.equal(book,2)
"""
subprocess.run(['node','-e',js],check=True)
