const editor=$('code'),drafts=[];
let stage=0;
let worker,workerURL,busy=false,runnable=false,timeoutId,engine='';
const clock=()=>performance.now()/1000;
let spokenAt=0,line='',guardSpeaking=false,step=-3,playing=false;
function speak(text,guard=false){
 guardSpeaking=guard;line=text;spokenAt=clock();
 $('mission').textContent=guard?(playing&&step>=17?'Мельник':playing&&step>=8?'Кузнец':'Стражник'):hero?'Странник':'Странница';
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
let shortcut=false;
function home(){
 shortcut=false;
 playing=false;updateMap();document.querySelector('.title').textContent='У ворот';$('chapter').textContent='ПРОЛОГ / I';caption();opened=false;hero=checkpoint?.hero??0;
 speak('Сквозь дождь видны запертые ворота. За стеной кто-то с усилием вращает рукоять подъёмника.',true);
 $('mission').textContent='У ворот';
 const buttons=[['newGame','Новая игра',()=>{shortcut=false;if(checkpoint)$('restart').showModal();else selectHero()}]];
 buttons.push(['councilStart','Сразу на совет',()=>{shortcut='council';if(checkpoint)$('restart').showModal();else selectHero()}]);
 buttons.push(['journeyStart','Сразу в путь',()=>{shortcut='journey';if(checkpoint)$('restart').showModal();else selectHero()}]);
 buttons.push(['repair','Сразу к ремонту',()=>{shortcut='repair';if(checkpoint)$('restart').showModal();else selectHero()}]);
 buttons.push(['quick','Сразу к кузнице',()=>{shortcut=true;if(checkpoint)$('restart').showModal();else selectHero()}]);
 if(checkpoint)buttons.unshift(['resume','Продолжить',()=>begin(checkpoint)]);
 panel('Последний оплот','Семьдесят лет после Великого разлома.\nНа дороге к крепости гаснет последний свет.',buttons);
}
function selectHero(){
 const first=shortcut==='repair'?20:shortcut?7:-3;
 const startAt=i=>{
  if(shortcut==='council'||shortcut==='journey'){
   const startPlan=key=>{
    applyPlan(key);
    const firstStep=shortcut==='journey'?30:24;
    begin({hero:i,step:firstStep,plan:key,code:lessons[currentLesson(firstStep)].start});
   };
   panel(shortcut==='journey'?'Перед выходом':'Перед советом','Как ты распределил доски? Выбор определит запас еды и путь отряда.',[['deckStart','Настил · 24 порции',()=>startPlan('deck')],['cartStart','Телега · 27 порций',()=>startPlan('cart')],['back','Назад',selectHero]]);
   return
  }
  begin({hero:i,step:first,code:lessons[currentLesson(first)].start})};
 panel('Выбор героя',shortcut==='council'?'Кто выступит на совете?':first===20?'Запасы пересчитаны. Кто возьмётся за ремонт?':shortcut?'Ворота уже открыты. Кто отправится к кузнецу?':'Кто подойдёт к воротам?',[
  ['girl','Странница',()=>startAt(0)],
  ['boy','Странник',()=>startAt(1)],
  ['cancel','Назад',home]]);
 for(const [i,id] of ['girl','boy'].entries()){
  const pic=surface(148,165);
  pic.drawImage(actors[i].art,...actors[i].crop,0,0,148,165);
  $(id).prepend(pic.canvas);
  $(id).onmouseenter=$(id).onfocus=()=>{hero=i;speak('Впереди огни. Может быть, здесь получится переждать дождь.')};
 }
}
function begin(data){
 applyPlan(data.plan||'');hero=data.hero;step=data.step;stage=currentLesson(step);
 drafts.splice(0,drafts.length,...(data.drafts||[]));
 editor.value=data.code;highlight();clearOutput();playing=true;
 openingTime=-10;showStep();
}
function showStep(){
 const nextStage=currentLesson(step);
 if(nextStage!==stage){
  stage=nextStage;editor.value=drafts[stage]??lessons[stage].start;highlight();clearOutput();
 }
 const quest=lessons[stage];
 save();caption();opened=step>3;updateMap();
 document.querySelector('.title').textContent=destination()?'Последний оплот':quest.location;
 $('part').textContent=(stage>=3?'ГЛАВА I':'ПРОЛОГ · 0'+(stage+1))+' / '+quest.title;
 $('chapter').textContent=step>=17?'ГЛАВА I · ПЕПЕЛ ИМПЕРИИ':'ПРОЛОГ / I';
 if(step<0){
  speak('Резкий треск. На дорогу падает обломок зубчатого колеса.');
  $('mission').textContent='У ворот';
  panel('Вступление · '+(4+step)+' / 3',introPage(step+3,hero),[
   ['more',step===-1?'Подойти к воротам':'Дальше ›',advance],['skipIntro','К воротам',()=>{step=0;showStep()}]]);
  return;
 }
 if(chapterPanel())return;
 const [role,text]=lines[step];speak(text,role!=='Вы');
 if(destination()){
  panel(destination(),text,[['travel',step===7?'К кузнецу':'На склад',advance],['review','Журнал',journal]]);
  return
 }
 document.body.classList.remove('cover');
 $('tip').hidden=false;
 $('forward').hidden=step===quest.at;
 $('forward').textContent=({6:'Войти в деревню ›',16:'До рассвета ›',19:'К ремонту ›',23:'Итоги ›',28:'Сверить карту ›',31:'Осмотреться ›'})[step]||'Дальше ›';
 $('task').hidden=step!==quest.at;
 $('task').textContent=quest.goal;
 if(step===quest.at){
  const pos=stage===2?0:stage===0?7:editor.value.length;
  editor.setSelectionRange(pos,pos);if(innerWidth>760)editor.focus()
 }
}
function advance(){
 if(busy)return;
 step++;showStep();
 if(innerWidth<=760)window.scrollTo(0,0)
}
function success(){
 const quest=lessons[stage];
 if(step!==quest.at)return;
 openingTime=clock();advance();feedback(quest.win);
}
function journal(){
 $('history').replaceChildren();
 lines.slice(0,Math.max(0,step+1)).forEach(([role,text],i)=>{
  const p=document.createElement('p');p.textContent=role+' — '+text;$('history').append(p);
  const n=lessons.findIndex(q=>q.at===i);
  if(n>=0&&drafts[n]!=null){
   const code=document.createElement('pre');
   code.textContent=(step>i?'✓ ':'Цель · ')+lessons[n].title+'\n'+(drafts[n]??'');
   $('history').append(code)
  }
 });
 if(!$('history').children.length)$('history').textContent='Здесь появятся реплики у ворот.';
 $('journal').showModal()
}
function controls(){
 for(const symbol of ['#','"','(',')','=','-','*',',','>',':']){
  const key=document.createElement('button');key.textContent=symbol;
  key.onclick=()=>{
   if(busy)return;
   editor.focus();editor.setRangeText(symbol,editor.selectionStart,editor.selectionEnd,'end');
   editor.dispatchEvent(new Event('input'))
  };
  $('symbols').append(key)
 }
 $('compareRoof').onclick=()=>{
  before=!before;$('compareRoof').textContent=before?'После ремонта':'До ремонта';
 };
 $('visit').onclick=$('forward').onclick=advance;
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
  const quest=lessons[playing?stage:0];
  $('concept').textContent=quest.title;
  $('explain').textContent=quest.help;
  $('example').textContent=quest.example;
  $('tipText').textContent=quest.tip;
  $('read').showModal()
 };
 $('backCode').onclick=()=>{$('read').close();editor.focus()};
 $('reset').onclick=()=>$('confirm').showModal();
 $('revert').onclick=()=>{editor.value=lessons[stage].start;highlight();clearOutput();save()};
 $('erase').onclick=clearOutput;
 editor.addEventListener('input',save);
}
async function start(assets){
 controls();load();
 try{
  workerURL=URL.createObjectURL(new Blob([$('engine').textContent],{type:'text/javascript'}));boot()
 }catch(e){failed(e)}
 const images=await Promise.all(assets.map(async src=>{const img=new Image();img.src=src;await img.decode();return img}));
 village=villageAfterEntry(images[3]);background=images[0];actors.forEach((a,i)=>cutout(images[i>=2?2:1],a));
 home();requestAnimationFrame(animate)
}
