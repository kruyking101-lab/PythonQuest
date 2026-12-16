const editor=$('code'),stage=0,drafts=[],lessons=[{cases:[[{},'Пробуждение']],tip:'Проверь регистр и пробелы.'}];
let worker,workerURL,busy=false,runnable=false,timeoutId,engine='';
const clock=()=>performance.now()/1000;
let spokenAt=0,line='';
function speak(text){
 line=text;spokenAt=clock();$('tale').textContent=text;
}
// Длительность гласных и паузы определяются буквами текущей строки.
function syllable(t){
 const position=(t-spokenAt)*12,letter=line[Math.floor(position)];
 if(!letter||/[\s.,…?!—]/.test(letter))return 0;
 return (/[ауоыиэяюёе]/i.test(letter)?8:2.5)*(.4+.6*Math.sin(Math.PI*(position%1)))
}
function choose(index){
 hero=index;
 $('girl').setAttribute('aria-pressed',!hero);$('boy').setAttribute('aria-pressed',!!hero);
 $('mission').textContent=hero?'Странник':'Странница';
 $('part').textContent='ПРОЛОГ  ·  У ВОРОТ';
 $('task').textContent=opened?'Печать снята. Задание выполнено.':'Выведи слово «Пробуждение» с помощью print().';
 speak(opened?'Слышишь? За воротами щёлкнул ещё один замок…':hero?'Я видел эти знаки. Камень ждёт, когда я назову слово.':'Три знака на камне… Кажется, я знаю, как разбудить ворота.');
}
function success(){
 opened=true;openingTime=clock();choose(hero);
 feedback('Верно! Руна отозвалась на твой код.');
}
function reset(){
 opened=false;choose(hero);editor.value='print("")';highlight();clearOutput();
 editor.setSelectionRange(7,7);
}
function controls(){
 $('girl').onclick=()=>choose(0);$('boy').onclick=()=>choose(1);
 const portrait=document.querySelector('.portrait');
 portrait.onclick=()=>speak(line);
 portrait.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();speak(line)}};
 $('menu').onclick=()=>$('settings').showModal();
 for(const id of Object.keys(options)){
  const button=$(id);
  button.setAttribute('aria-pressed',options[id]);
  button.onclick=()=>{
   options[id]=!options[id];button.setAttribute('aria-pressed',options[id]);
   if(id==='still')$('settings').close();
  }
 }
 $('again').onclick=()=>{$('settings').close();speak(line)};
 $('book').onclick=$('tip').onclick=()=>{
  $('concept').textContent='Вывод текста';
  $('explain').textContent='Функция print() выводит на экран то, что записано в скобках. Текст заключай в кавычки.';
  $('example').textContent='print("Свет")';
  $('tipText').textContent='Замени слово Свет на Пробуждение. Нажми «Запустить», затем «Проверить решение».';
  $('read').showModal()
 };
 $('backCode').onclick=()=>{$('read').close();editor.focus()};
 $('reset').onclick=()=>$('confirm').showModal();$('revert').onclick=reset;$('erase').onclick=clearOutput;
}
async function start(assets){
 controls();reset();
 try{
  workerURL=URL.createObjectURL(new Blob([$('engine').textContent],{type:'text/javascript'}));boot()
 }catch(e){failed(e)}
 const images=await Promise.all(assets.map(async src=>{const img=new Image();img.src=src;await img.decode();return img}));
 background=images[0];actors.forEach((a,i)=>cutout(images[i===2?2:1],a));
 choose(0);requestAnimationFrame(animate)
}
