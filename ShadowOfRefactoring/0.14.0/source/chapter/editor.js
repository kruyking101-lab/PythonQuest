function highlight(){
 const code=editor.value;drafts[stage]=code;
 $('numbers').textContent=code.split('\n').map((_,i)=>i+1).join('\n');
 const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const re=/(#[^\n]*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|[\p{L}_][\p{L}\d_]*|\d+)/gu;
 $('colour').innerHTML=code.split(re).map((token,i)=>{
  if(i%2===0)return escape(token);
  const c=token.startsWith('#')?'comment':/^["']/.test(token)?'str':/^\d/.test(token)?'num':/^(attack|guard|potion|rune|print|strip|if|else|for|in|True|False|def|return|while|len|range)$/.test(token)?'fn':'var';
  return '<span class="'+c+'">'+escape(token)+'</span>'
 }).join('')+'\n';syncScroll()
}
function syncScroll(){
 $('colour').scrollTop=$('numbers').scrollTop=editor.scrollTop;$('colour').scrollLeft=editor.scrollLeft
}
editor.onscroll=syncScroll;
editor.oninput=()=>{highlight();$('next').hidden=true;$('result').hidden=true};
editor.onkeydown=e=>{
 if(!editor.readOnly&&e.key==='Tab'&&!e.shiftKey){e.preventDefault();editor.setRangeText('    ',editor.selectionStart,editor.selectionEnd,'end');editor.oninput()}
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
 busy=running;moves();editor.readOnly=running;
 $('check').disabled=running||!runnable;$('reset').disabled=running;
 $('run').classList.toggle('running',running);$('run').disabled=!runnable;$('run').innerHTML=running?'■ Остановить':'<span>▶</span> Запустить';
 $('runtime').textContent=running?'Выполнение…':engine;moves()
}
function boot(){
 runnable=false;engine='Загрузка Python…';lock(false);
 worker=new Worker(workerURL);
 worker.onerror=e=>failed(e.message);
 worker.onmessage=({data})=>{
  if(data.loadError){failed(data.loadError);return}
  if(data.ready){engine='●  Python '+data.ready;runnable=true;lock(false);return}
  if(trial!==null){finishTrial((data.output||"")+(data.error?(explainPython(data.error,$('sample').value)?.hint||'')+'\n'+data.error:'')||"Нет вывода");return}
  clearTimeout(timeoutId);lock(false);
  const l=lessons[stage];
  if(stage<=2){
   stoneText=data.error?'':(data.output||'').trim();
   if(stoneText && innerWidth<761)window.scrollTo(0,0)
  }
  if(data.error){
   showProblem(data)
   return
  }
  if(data.combat){playCombat(data);return}
  message(data.output||'Нет вывода. Добавь print().',data.output?'':'empty');
  if(data.ok)resolveTurn(data.damage);
  else if(data.failed!==undefined)feedback(data.reason||lessons[stage][3]);
 }
}
function failed(reason){
 clearTimeout(timeoutId);runnable=false;engine='Python недоступен';lock(false);message(String(reason),'error')
}
function stop(){
 clearTimeout(timeoutId);worker.terminate();message('Выполнение остановлено. Код сохранён.');boot()
}
function execute(check){
 if(!runnable||busy||trial!==null)return;
 if(done||animating)return;
 clearOutput();message('Выполнение…','empty');lock(true);
 timeoutId=setTimeout(stop,7000);
 worker.postMessage({src:editor.value,check,stage,trial:trials[stage-18],power:visuals.current()===1?20:27,life,mana,potions})
}
$('run').onclick=()=>busy?stop():execute(false);$('check').onclick=()=>execute(true);

function explainPython(error,src){
 const line=Number(error.match(/(?:Строка |line )(\d+)/)?.[1])
 if(!line)return null
 const row=src.split('\n')[line-1]||''
 const name=error.match(/NameError: name '([^']+)'/)?.[1]
 let hint, topic=2
 if(name){
  const names=Array.from(src.matchAll(/^\s*([\p{L}_][\p{L}\d_]*)\s*=(?!=)/gmu),m=>m[1])
  const similar=names.find(n=>n!==name&&(n.toLowerCase()===name.toLowerCase()||[...n,...name].some((_,i)=>{
   const a=n.slice(0,i)+n.slice(i+1),b=name.slice(0,i)+name.slice(i+1)
   return a===name||b===n||a===b
  })))
  if(name.toLowerCase()==='print'){topic=0;hint='Python различает регистр. Функция вывода пишется print с маленькой p.'}
  else if(names.includes(name))hint='Имя «'+name+'» ещё не получило значение. Проверь порядок строк и выполнилось ли присваивание.'
  else if(similar)hint='Python не знает имя «'+name+'». В коде есть «'+similar+'». Сравни написание по буквам.'
  else {topic=1;hint='Python ищет значение имени «'+name+'». Если это текст, нужны кавычки. Если переменная, ей нужно заранее присвоить значение.'}
 }else if(/IndentationError|TabError/.test(error)){
  topic=9;hint=error.includes('unexpected indent')?'У строки лишний отступ. Выровняй её с командами того же уровня.':'Отступ показывает, какие строки выполняются вместе. Внутри блока добавь четыре пробела. Не смешивай пробелы с табуляцией.'
 }else if(error.includes('SyntaxError')){
  if(error.includes('expected \':\'')){topic=9;hint='После условия или заголовка цикла нужно двоеточие. Следующая команда пишется с отступом.'}
  else if(error.includes('string literal')){topic=1;hint='Строка не закончена. Найди открывающую кавычку и поставь такую же после текста.'}
  else if(/closed|unmatched|parenthesis/.test(error)){topic=0;hint='Проверь пары скобок. Вложенные скобки закрываются изнутри наружу.'}
  else hint='Python не смог разобрать запись. Проверь знаки в этой строке и в конце предыдущей.'
 }else if(error.includes('ZeroDivisionError')){topic=3;hint='Делитель оказался равен нулю. Выведи его через print перед вычислением и проверь, откуда взялось это значение.'}
 else if(error.includes('TypeError')&&error.includes('str')&&/int|float/.test(error)){topic=1;hint='Здесь встретились текст и число. Для вычислений нужно число без кавычек. Для вывода разных значений можно использовать print("Итого", 5).'}
 else if(error.includes('IndexError')){topic=null;hint='Такого элемента нет. Нумерация начинается с нуля. У трёх элементов индексы при счёте от начала — 0, 1 и 2.'}
 if(!hint)return null
 return {line,topic,hint:'Строка '+line+' · '+hint}
}
function showProblem(data){
 const src=editor.value,info=explainPython(data.error,src)
 if(!info)return message((data.output||'')+data.error,'error')
 message(info.hint+'\n','error')
 const action=(label,fn)=>{
  const btn=document.createElement('button')
  btn.textContent=label;btn.onclick=fn
  btn.style.cssText='width:auto;height:auto;padding:5px 9px;margin:4px 5px 4px 0;font:15px Georgia;color:#ffe2a0;background:#262231;border:1px solid #af824c'
  $('output').append(btn)
 }
 action('К строке '+info.line,()=>{
  editor.focus()
  if(editor.value!==src)return
  const lines=src.split('\n'),start=lines.slice(0,info.line-1).reduce((a,s)=>a+s.length+1,0)
  editor.setSelectionRange(start,start+(lines[info.line-1]||'').length)
  editor.scrollTop=Math.max(0,(info.line-2)*parseFloat(getComputedStyle(editor).lineHeight))
  syncScroll()
 })
 if(opened.has(info.topic))action('Книга · '+chapters[info.topic][0],()=>openBook(info.topic))
 const details=document.createElement('details'),title=document.createElement('summary')
 title.textContent='Сообщение Python';title.style.cursor='pointer'
 details.append(title,document.createTextNode(data.error))
 $('output').append(details)
 if(data.output)$('output').append(document.createTextNode('\n'+data.output))
}
