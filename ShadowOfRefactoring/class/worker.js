const sendResult=self.postMessage.bind(self);
const files=ASSETS;
self.fetch=async input=>{
 const name=String(input.url||input).split('/').pop();
 if(!Object.hasOwn(files,name))throw Error('В этой версии доступны только встроенные модули.');
 const bytes=Uint8Array.from(atob(files[name]),c=>c.charCodeAt(0));
 return new Response(bytes,{headers:{'Content-Type':name.endsWith('.wasm')?'application/wasm':name.endsWith('.json')?'application/json':'application/octet-stream'}})
};
async function startPython(){
 const py=await loadPyodide({indexURL:'https://offline.invalid/',stdin:()=>null});
 const execute=py.runPython(PYRUN);
 self.onmessage=e=>{
  try{sendResult(JSON.parse(execute(JSON.stringify(e.data))))}
  catch(err){sendResult({error:err.message.slice(-1500)})}
 };
 sendResult({ready:py.runPython("import sys; sys.version.split()[0]")})
}
startPython().catch(e=>sendResult({loadError:String(e)}))
