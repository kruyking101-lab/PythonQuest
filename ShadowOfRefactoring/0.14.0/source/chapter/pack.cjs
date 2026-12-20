const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8'),b64=p=>fs.readFileSync(p).toString('base64')
const assets=Object.fromEntries(['python_stdlib.zip','pyodide-lock.json','pyodide.asm.wasm'].map(n=>[n,b64('class/py/'+n)]))
const worker=['pyodide.asm.js','pyodide.js'].map(n=>read('class/py/'+n)).join('\n;\n')+'\n;\n'+read('class/worker.js').replace('ASSETS',()=>JSON.stringify(assets)).replace('PYRUN',()=>JSON.stringify(read('chapter/run.py')))
fs.writeFileSync('/tmp/pyworker.js',worker)
