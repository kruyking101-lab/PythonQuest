function highlight(){
 const code=editor.value;drafts[stage]=code;
 $('numbers').textContent=code.split('\n').map((_,i)=>i+1).join('\n');
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const re=/(#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|[\p{L}_][\p{L}\d_]*|\d+)/gu;
 $('colour').innerHTML=code.split(re).map((token,i)=>{
  if(i%2===0)return escape(token);
  const c=token.startsWith('#')?'comment':/^["']/.test(token)?'str':/^\d/.test(token)?'num':/^(print|strip|if|else|for|in|True|False|def|return|while|len|range)$/.test(token)?'fn':'var';
  return '<span class="'+c+'">'+escape(token)+'</span>'
 }).join('')+'\n';syncScroll()
}
function syncScroll(){
 $('colour').scrollTop=$('numbers').scrollTop=editor.scrollTop;$('colour').scrollLeft=editor.scrollLeft
}
editor.onscroll=syncScroll;
editor.oninput=()=>{highlight();$('next').hidden=true;$('result').hidden=true};
editor.onkeydown=e=>{
 if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();editor.setRangeText('    ',editor.selectionStart,editor.selectionEnd,'end');editor.oninput()}
 if(e.key==='Escape'){e.preventDefault();view.focus()}
 if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();execute(e.shiftKey)}
};
function message(str,kind=''){
 $('output').textContent=str;$('output').className=kind;$('console').scrollTop=0
}
function clearOutput(){
 message('Здесь появится результат print()','empty');$('result').hidden=$('next').hidden=true
}
function feedback(str){$('result').hidden=false;$('result').textContent=str}
function lock(running){
 busy=running;$('forward').disabled=running;$('visit').disabled=running;editor.readOnly=running;
 $('check').disabled=running||!runnable;$('reset').disabled=running;
 $('run').classList.toggle('running',running);$('run').disabled=!runnable;$('run').innerHTML=running?'■ Остановить':'<span>▶</span> Запустить';
 $('runtime').textContent=running?'Выполнение…':engine
}
function boot(){
 runnable=false;engine='Загрузка Python…';lock(false);
 worker=new Worker(workerURL);
 worker.onerror=e=>failed(e.message);
 worker.onmessage=({data})=>{
  if(data.loadError){failed(data.loadError);return}
  if(data.ready){engine='●  Python '+data.ready;runnable=true;lock(false);return}
  clearTimeout(timeoutId);lock(false);
  const l=lessons[stage];
  if(data.error){
   message((data.output||'')+data.error,'error');
   if(data.error.includes('NameError'))feedback('Проверь написание имён переменных.');
   return
  }
  message(data.output||'Нет вывода. Добавь print().',data.output?'':'empty');
  if(data.ok){
   if(stage===7&&!/^for\s+\w+\s+in\s+range\s*\(\s*days\s*\)\s*:/m.test(editor.value)){
    feedback('Используй цикл for с range(days), чтобы списать паёк за каждый день.');return
   }
   if(stage===6&&(!/^if\s*[^\n]+:/m.test(editor.value)||!/^else\s*:/m.test(editor.value))){
    feedback('Используй обе ветви if и else.');return
   }
   if(stage===2&&!/^\s*#\s*print\s*\(\s*(['"])Связи нет\1\s*\)/u.test(editor.value)){
    feedback('Вывод верный, но старая команда потеряна. Верни её и поставь # в начале.');return
   }
   success()
  }
  else if(data.failed!==undefined){
   const [values,expected]=l.cases[data.failed];
   const shown=JSON.stringify(data.actual.replace(/\n$/,'')).slice(0,100);
   feedback((data.failed?'При '+Object.entries(values).map(([k,v])=>k+' = '+v).join(', ')+'. ':'')+'Ожидалось «'+expected+'», получено '+shown+'. '+l.tip)

  }
 }
}
function failed(reason){
 clearTimeout(timeoutId);runnable=false;engine='Python недоступен';lock(false);message(String(reason),'error')
}
function stop(){
 clearTimeout(timeoutId);worker.terminate();message('Выполнение остановлено. Код сохранён.');boot()
}
function execute(check){
 if(!runnable||busy)return;
 if(destination())return;
 const quest=lessons[stage];
 if(step<quest.at){step=quest.at;showStep()}
 check=step===quest.at;save();
 clearOutput();message('Выполнение…','empty');lock(true);
 timeoutId=setTimeout(stop,7000);
 worker.postMessage({src:editor.value,check,cases:lessons[stage].cases})
}
$('run').onclick=()=>busy?stop():execute(false);$('check').onclick=()=>execute(true);
