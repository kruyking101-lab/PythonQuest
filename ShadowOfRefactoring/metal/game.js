const lessons=[
 {title:'Пропуск караула',location:0,
 story:'Кузнец нашёл пропуск у горна. Из-за лишних пробелов стража не узнаёт имя владельца.',
 task:'Убери пробелы по краям строки name и выведи имя через print().',
 start:'name = "  Крюков  "\n\nprint(name)',topic:'Строки и метод strip()',
 explain:'Строку записывают в кавычках. Метод .strip() возвращает копию строки без пробелов по краям. Пробелы внутри сохраняются.',
 example:'city = "  Белый город  "\nprint(city.strip())\n# Белый город',
 tip:'Попробуй вызвать .strip() у переменной name прямо внутри print().',
 cases:['  Крюков  ','  Лада','Ян   ','  Белый Волк  '].map(name=>[{name},name.trim()]),
 success:'Пропуск принят. Крюков оказался седьмым стражником. С мельницы пришла записка.'},
 {title:'Запись мельника',location:1,
 story:'Мельник насчитал на воде восемь теней. В списке караула семь имён. Сходятся ли показания?',
 task:'Сравни guards и shadows с помощью == и выведи результат сравнения.',
 start:'guards = 7\nshadows = 8\n\nprint(guards)',topic:'Проверка равенства',
 explain:'Один знак = присваивает значение. Два знака == сравнивают значения. Если они равны, Python вернёт True, иначе False.',
 example:'keys = 3\nlocks = 3\nprint(keys == locks)\n# True',tip:'Помести обе переменные внутрь print(), а между ними поставь ==.',
 cases:[[7,8],[4,4],[12,7],[0,0]].map(([guards,shadows])=>[{guards,shadows},guards===shadows?'True':'False']),
 success:'Показания расходятся. Камень у моста отозвался на руну равенства.'},
 {title:'Тайна у моста',location:2,
 story:'Знак на камне мерцает. Чтобы увидеть прошлое, назови число теней, у которых не было хозяина.',
 task:'Вычти количество стражников guards из числа теней shadows. Выведи разность.',
 start:'guards = 7\nshadows = 8\n\n# Сколько лишних теней?\n',topic:'Вычитание',
 explain:'Знак минус вычитает правое число из левого. Разность можно сохранить в переменной или сразу вывести.',
 example:'total = 12\nfound = 5\nleft = total - found\nprint(left)\n# 7',tip:'Первым запиши shadows. Из него нужно вычесть guards.',
 cases:[[7,8],[3,9],[8,8],[10,12]].map(([guards,shadows])=>[{guards,shadows},String(shadows-guards)]),
 success:'Одна лишняя тень. Камень показывает, как она уходит против течения к крепости.'}
];
const completed=new Set(),drafts=lessons.map(l=>l.start),editor=$('code');
let stage=0,worker,workerURL,busy=false,runnable=false,timeoutId,engine='';
function showPortrait(){
 const g=$('portrait').getContext('2d');g.clearRect(0,0,84,103);g.imageSmoothingEnabled=false;
 g.drawImage(sprites,25,hero*192,78,96,0,0,84,103)
}
function focusScene(){
 held.clear();pending=null;walking=false;route=[];sprint=false;
 const [,a,b]=places[lessons[stage].location];[x,y]=nearest(a,b,34);dir=stage===2?3:0;checkArrival();draw()
}
function loadLesson(i){
 if(busy)stop();
 stage=i;const l=lessons[i];
 $('part').textContent='Задание 0'+(i+1)+' / 03  ·  '+places[l.location][0];
 $('mission').textContent=l.title;$('tale').textContent=l.story;$('task').textContent=l.task;
 editor.value=drafts[i];editor.scrollTop=editor.scrollLeft=0;highlight();clearOutput();focusScene();
 if(completed.has(i))success();
}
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
editor.onscroll=syncScroll;editor.onfocus=()=>{held.clear();sprint=false};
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
function success(){
 completed.add(stage);seen.add(lessons[stage].location);finished=completed.size===3;
 feedback('✓ Все проверки пройдены. '+lessons[stage].success);
 $('next').hidden=false;$('next').textContent=stage===2?'Итоги главы':'Следующая задача →';
 $('next').scrollIntoView({block:'nearest'})
}
$('next').onclick=()=>{
 if(stage<2)loadLesson(stage+1);
 else{
  panel('Восьмая тень','Тень скрылась под стеной крепости. В деревне остался один вопрос. Кто привёл её к мосту?','✓ Строки и strip()\n✓ Сравнение значений\n✓ Вычитание','Глава завершена');
  action('Повторить главу',()=>{storyBox.close();completed.clear();seen.clear();finished=false;lessons.forEach((l,i)=>drafts[i]=l.start);loadLesson(0)});leave()
 }
};
function book(tip){
 const l=lessons[stage];$('concept').textContent=l.topic;$('explain').textContent=l.explain;
 $('example').textContent=l.example;$('tipText').textContent=tip?l.tip:'Верхние строки содержат исходные данные. При проверке они меняются, поэтому используй имена переменных.';
 $('read').showModal()
}
$('backCode').onclick=()=>{$('read').close();editor.focus()};
$('tip').onclick=()=>book(true);$('book').onclick=()=>book(false);
$('menu').onclick=()=>$('settings').showModal();
$('reset').onclick=()=>$('confirm').showModal();
$('revert').onclick=()=>{drafts[stage]=lessons[stage].start;editor.value=drafts[stage];highlight();clearOutput()};
$('erase').onclick=()=>{message('','empty');if($('next').hidden)$('result').hidden=true};
function lock(running){
 busy=running;editor.readOnly=running;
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
  if(data.ok)success();
  else if(data.failed!==undefined){
   const [values,expected]=l.cases[data.failed];
   const shown=JSON.stringify(data.actual.replace(/\n$/,'')).slice(0,100);
   feedback('Проверка '+(data.failed+1)+' из '+l.cases.length+' · '+Object.entries(values).map(([k,v])=>k+' = '+JSON.stringify(v)).join(', ')+'. Ожидалось «'+expected+'», получено '+shown+'. '+(data.failed?'Используй переменные вместо готового ответа.':l.tip))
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
 clearOutput();message('Выполнение…','empty');lock(true);
 timeoutId=setTimeout(stop,7000);
 worker.postMessage({src:editor.value,check,cases:lessons[stage].cases})
}
$('run').onclick=()=>busy?stop():execute(false);$('check').onclick=()=>execute(true);
loadLesson(0);
new ResizeObserver(resize).observe(view);
try{
 const src=$('engine').textContent;
 workerURL=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));boot()
}catch(e){failed(e)}
