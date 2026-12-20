// Training occupies a separate lesson and never writes campaign checkpoints.
const arenaIndex=lessons.length
const training={hp:[12,18],reply:[6,9],hit:6,rune:12,cost:5,commands:['attack','rune','guard','potion']}
trials.push({topic:13,combat:training,rule:'',ref:'rune(1)\nrune(2)\nattack(2)'})
lessons.push(['Тренировка · Два волка','Мне нужно одолеть обоих. attack(1) бьёт на 6, rune(2) на 12 за 5 маны. После удара каждый живой волк отвечает. Номер цели выбираю сама.','# Сначала выберу цель\nattack(1)\n','Волк 2 опаснее, но волка 1 можно убрать одной руной. Какой порядок сбережёт больше здоровья?',trials.at(-1).ref,'Проверю health перед ударом. Если здоровье упало, potion() вернёт до 12 без ответа врагов.'])
function enterArena(){
 if(busy||animating||trial!==null)return
 $('settings').close();resetJourney();scene='arena';strike=null;lit=false
 foes=training.hp.slice();blows.splice(0,2,...training.reply)
 life=30;mana=10;potions=1;walking=0;lesson(arenaIndex)
}
$('train').onclick=enterArena
function combatUI(n){
 const spec=trials[n-18]?.combat
 $('check').textContent=spec?'В бой':'Проверить решение'
 if(!spec)return
 const arena=scene==='arena'
 $('task').textContent=arena?'Запустить — прогноз · В бой — выполнить':'Запустить — прогноз · В бой — выполнить'
 const help=document.createElement('button')
 help.textContent='Приёмы'
 help.onclick=()=>{
 $('concept').textContent='Боевые команды'
 $('explain').textContent=arena?'wolf1 и wolf2 — здоровье волков. attack(1) и rune(1) принимают номер цели. guard() уменьшает общий ответ на 10 и усиливает следующий удар на 6. Два блока подряд невозможны. potion() лечит на 12 без потери хода.':'hp — здоровье цели. '+lessons[n][1]
 $('example').textContent=arena?'while wolf2 > 0:\n    if health < 15 and potions > 0:\n        potion()\n    attack(2)':'print(hp)'
 $('tipText').textContent='health — моё здоровье, mana — мана, potions — число зелий. Запустить покажет прогноз. В бой разыграет весь код с начала.'
 $('read').showModal();$('read').scrollTop=0
 }
 $('moves').append(help)
 const words=arena?['attack(1)','attack(2)','rune(1)','rune(2)','potion()','guard()','health','wolf1','wolf2','mana','potions']:spec.commands.map(k=>k+(spec.targets?'(i)':'()'))
 for(const word of words.reverse()){
 const b=document.createElement('button');b.textContent=word
 b.onclick=()=>{if(editor.readOnly)return;editor.focus();editor.setRangeText(word,editor.selectionStart,editor.selectionEnd,'end');editor.oninput()}
 $('symbols').prepend(b)
 }
}
function logEntry(e,i){
 const action={guard:'Блок',attack:'Удар',potion:'Зелье',rune:'Руна'}[e.kind]
 return (i+1)+'. '+action+(e.damage?' → '+e.target+' (−'+e.damage+')':e.heal?' +'+e.heal:'')+' · ответ −'+e.loss+' · ♥ '+e.life+' · мана '+e.mana
}
async function playCombat(data){
 const arena=scene==='arena', events=data.combat
 const verdict=data.reason||'Победа · осталось здоровья '+events.at(-1).life
 const summary=(data.preview?'Прогноз · ':'')+verdict+ (events.length?'\nЦели · '+events.at(-1).foes.join(' / ')+'   Зелья · '+events.at(-1).potions:'')+'\n'+events.map(logEntry).join('\n')+'\n'+data.output
 if(data.preview||!events.length){message(summary);return}
 const initial={life,mana,potions,foes:[...foes]}
 animating=true;editor.readOnly=true;moves();playback();window.scrollTo(0,0)
 for(const [i,e] of events.entries()){
 while(pausedWatch&&!singleStep)await wait(50)
 singleStep=false
 const h=parseFloat(getComputedStyle(editor).lineHeight)||24
 $('colour').style.backgroundImage='linear-gradient(transparent '+(e.line-1)*h+'px,#5dddff38 '+(e.line-1)*h+'px,#5dddff38 '+e.line*h+'px,transparent '+e.line*h+'px)'
 $('colour').style.backgroundAttachment='local'
 editor.scrollTop=Math.max(0,h*(e.line-3));syncScroll()
 $('task').textContent=logEntry(e,i)
 if(arena){
 strike={start:performance.now(),before:foes.slice(),hits:foes.map((_,j)=>j===e.target-1?e.damage:0),event:e,speed:speedWatch}
 await wait(1280/strike.speed);foes=e.foes.slice();mana=e.mana;hud()
 await wait((e.loss?1190:360)/strike.speed)
 }else{
 motion={hp:e.foes[0],start:performance.now(),damage:e.damage,loss:e.loss,kind:e.kind}
 await wait(470/speedWatch)
 }
 life=e.life;mana=e.mana;potions=e.potions;hud()
 await wait((arena?1000:210)/(arena?strike.speed:speedWatch))
 }
 $('colour').style.backgroundImage='';animating=false;motion=null
 if(data.won&&!arena){message(summary);return completeWatch()}
 const retry=()=>{
 life=initial.life;mana=initial.mana;potions=initial.potions;foes=initial.foes;strike=null
 lesson(stage);message(summary)
 }
 show(data.won?'Победа':life?'Разбор боя':'Поражение',verdict,'Ходов · '+events.length+'     Мана · '+mana+'     Зелья · '+potions,[['Изменить код',retry],['Меню',()=>$('menu').click()]])
 message(summary)
}
function drawRune(x,y,t,color='#83f6ff'){
 g.save();g.translate(x,y);g.rotate(t*2);g.globalAlpha=Math.sin(Math.PI*t)
 g.strokeStyle=g.shadowColor=color;g.shadowBlur=22;g.lineWidth=5
 g.beginPath();g.arc(0,0,80+60*t,0,Math.PI*2);g.stroke()
 for(let j=0;j<2;j++){g.rotate(Math.PI/4);g.strokeRect(-62,-62,124,124)}
 g.restore()
}
