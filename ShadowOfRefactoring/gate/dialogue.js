const editor=$('code'),stage=0,drafts=[],lessons=[{cases:[[{},'Пробуждение']],tip:'Проверь регистр и пробелы.'}];
let worker,workerURL,busy=false,runnable=false,timeoutId,engine='';
const clock=()=>performance.now()/1000;
let spokenAt=0,line='',guardSpeaking=false,step=-3,playing=false;
function speak(text,guard=false){
 guardSpeaking=guard;line=text;spokenAt=clock();
 $('mission').textContent=guard?'Стражник':hero?'Странник':'Странница';
 $('tale').textContent=text;
}
function syllable(t){
 const position=(t-spokenAt)*12,letter=line[Math.floor(position)];
 if(!letter||/[\s.,…?!—]/.test(letter))return 0;
 return (/[ауоыиэяюёе]/i.test(letter)?8:2.5)*(.4+.6*Math.sin(Math.PI*(position%1)))
}
function panel(title,text,buttons){
 document.body.classList.add('cover');
 $('legend').textContent=title;$('story').textContent=text;
 $('choices').replaceChildren();
 for(const [id,label,action] of buttons){
  const b=document.createElement('button');b.className='metallic';b.id=id;
  b.textContent=label;b.onclick=action;$('choices').append(b);
 }
}
function caption(){
 $('part').textContent='ПРОЛОГ   ·   У ВОРОТ';
 $('task').hidden=$('forward').hidden=true;
 $('tip').hidden=true;
}
function home(){
 playing=false;caption();opened=false;hero=checkpoint?.hero??0;
 speak('Сквозь дождь видны запертые ворота. За стеной кто-то с усилием вращает рукоять подъёмника.',true);
 $('mission').textContent='У ворот';
 const buttons=[['newGame','Новая игра',()=>checkpoint?$('restart').showModal():selectHero()]];
 if(checkpoint)buttons.unshift(['resume','Продолжить',()=>begin(checkpoint)]);
 panel('Последний оплот','Семьдесят лет после Великого разлома.\nНа дороге к крепости гаснет последний свет.',buttons);
}
function selectHero(){
 panel('Выбор героя','Кто подойдёт к воротам?',[
  ['girl','Странница',()=>begin({hero:0,step:-3,code:'print("")'})],
  ['boy','Странник',()=>begin({hero:1,step:-3,code:'print("")'})],
  ['cancel','Назад',home]]);
 for(const [i,id] of ['girl','boy'].entries()){
  const pic=surface(148,165);
  pic.drawImage(actors[i].art,...actors[i].crop,0,0,148,165);
  $(id).prepend(pic.canvas);
  $(id).onmouseenter=$(id).onfocus=()=>{hero=i;speak('Впереди огни. Может быть, здесь получится переждать дождь.')};
 }
}
function begin(data){
 hero=data.hero;step=data.step;editor.value=data.code;highlight();clearOutput();playing=true;
 openingTime=-10;showStep();
}
function showStep(){
 save();caption();opened=step>challenge;
 if(step<0){
  speak('Резкий треск. На дорогу падает обломок зубчатого колеса.');
  $('mission').textContent='У ворот';
  panel('Вступление · '+(4+step)+' / 3',introPage(step+3,hero),[
   ['more',step===-1?'Подойти к воротам':'Дальше ›',advance],['skipIntro','К воротам',()=>{step=0;showStep()}]]);
  return;
 }
 if(step===lines.length){
  speak('У нас только одни ворота.',true);
  panel('Печать снята','За стеной затихает эхо второго засова. Стражник долго смотрит в темноту, потом кивает в сторону кузницы.\n\nПервое задание пройдено. Продолжение — «Два огня».',[
   ['review','Журнал',journal],['finish','В главное меню',home]]);
  return;
 }
 document.body.classList.remove('cover');
 const [role,text]=lines[step];speak(text,role==='Стражник');
 $('tip').hidden=false;
 $('forward').hidden=step===challenge;
 $('forward').textContent=step===lines.length-1?'Завершить сцену ›':'Дальше ›';
 $('task').hidden=step!==challenge;
 $('task').textContent='Выведи слово «Пробуждение» с помощью print().';
 if(step===challenge){editor.setSelectionRange(7,7);if(innerWidth>760)editor.focus()}
}
function advance(){step++;showStep()}
function success(){
 if(step>challenge){feedback('Камень уже пробуждён.');return}
 openingTime=clock();step=challenge+1;showStep();
 feedback('Верно! Печать снята.');
}
function journal(){
 $('history').replaceChildren();
 lines.slice(0,Math.max(0,step+1)).forEach(([role,text],i)=>{
  const p=document.createElement('p');p.textContent=role+' — '+text;$('history').append(p);
  if(i===challenge){const code=document.createElement('pre');code.textContent=opened?'✓ Пробуждение':'Цель · Вывести «Пробуждение»';$('history').append(code)}
 });
 if(!$('history').children.length)$('history').textContent='Здесь появятся реплики у ворот.';
 $('journal').showModal()
}
function controls(){
 $('forward').onclick=advance;
 $('yes').onclick=selectHero;
 $('home').onclick=()=>{$('settings').close();home()};
 $('log').onclick=journal;
 const portrait=document.querySelector('.portrait');
 portrait.onclick=()=>speak(line,guardSpeaking);
 portrait.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();portrait.click()}};
 $('menu').onclick=()=>{
  $('home').disabled=busy;$('log').disabled=!playing;
  $('settings').showModal()
 };
 for(const id of Object.keys(options)){
  const button=$(id);
  button.setAttribute('aria-pressed',options[id]);
  button.onclick=()=>{
   options[id]=!options[id];button.setAttribute('aria-pressed',options[id]);
   if(id==='still')$('settings').close();
  }
 }
 $('again').onclick=()=>{$('settings').close();portrait.click()};
 $('book').onclick=$('tip').onclick=()=>{
  $('concept').textContent='Вывод текста';
  $('explain').textContent='Функция print() выводит на экран то, что записано в скобках. Текст заключай в кавычки.';
  $('example').textContent='print("Свет")';
  $('tipText').textContent='Замени слово Свет на Пробуждение. Нажми «Запустить» или «Проверить решение».';
  $('read').showModal()
 };
 $('backCode').onclick=()=>{$('read').close();editor.focus()};
 $('reset').onclick=()=>$('confirm').showModal();
 $('revert').onclick=()=>{editor.value='print("")';highlight();clearOutput();save()};
 $('erase').onclick=clearOutput;
 editor.addEventListener('input',save);
}
async function start(assets){
 controls();load();
 try{
  workerURL=URL.createObjectURL(new Blob([$('engine').textContent],{type:'text/javascript'}));boot()
 }catch(e){failed(e)}
 const images=await Promise.all(assets.map(async src=>{const img=new Image();img.src=src;await img.decode();return img}));
 background=images[0];actors.forEach((a,i)=>cutout(images[i===2?2:1],a));
 home();requestAnimationFrame(animate)
}
