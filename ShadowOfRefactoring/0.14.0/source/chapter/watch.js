const towns=['Кузница','Охотничий домик','Лечебница','Таверна']
const watchNames=['Кузнец','Мира','Лекарь','Хозяин таверны','Медведь','Савелий','Каменный часовой','Эхо','Последний дозорный']
const nextState=()=>({jobs:[],locks:[],bonus:[],index:0,hub:false,finished:false})
let route2=nextState(),room='square',motion=null,epic=-1,units=[]
function watchLoad(cut){
 units=Array.from({length:9},(_,i)=>{
 const edges=i>=6?[0,325,835,1254]:[0,418,836,1254],r=Math.floor(i/3),c=i%3
 return cut(15,edges[c],[0,419,839][r],edges[c+1]-edges[c],[419,420,415][r])
 })
}
function tile(ctx,n,i,w=1536,h=1024,rows=3){
 const a=imgs[12+n],sx=a.width/2,sy=a.height/rows
 ctx.drawImage(a,sx*(i%2),sy*Math.floor(i/2),sx,sy,0,0,w,h)
}
function watchHUD(){
 const n=route2.index
 if(!done&&fights[n]&&['mill','road','fort','hall'].includes(room)){
 const [max]=fights[n],hp=motion?.hp??max
 $('enemy').parentElement.hidden=false
 $('enemy').parentElement.querySelector('b').hidden=true
 $('enemy').textContent=(n===30?'Щит ':'♥ ')+Math.max(0,hp)+' / '+max
 $('enemy').style.background='linear-gradient(to right,#85263e '+Math.max(0,100*hp/max)+'%,#171724 0)'
 }else $('enemy').style.background=''
 $('part').textContent='ГЛАВА II'
 document.querySelector('.title').textContent=room==='hub'?'Последний оплот':room==='end'?'Под башней':room==='square'?'Возвращение':room==='study'?'Великий разлом':n<4?towns[n]:n<9?'Лесопилка':n<14?'Подвал':n<19?'Имперский тракт':n<25?'Застава':'Башня дозора'
}
function watchPaint(ms,player){
 const n=route2.index,t=ms/1000,title=$('mission').textContent
 if(walking){camera.begin(ms,'walk');camera.track(ms,player,clamp((ms-walking)/2400));camera.finish(ms);return}
 camera.begin(ms,'II/'+room+'/'+epic)
 face.clearRect(0,0,336,412);face.drawImage(player,...actors[0].crop,0,0,336,412)
 const backgrounds={study:[18,2],inn:[18,0],clinic:[18,1],mill:[17,2],cell:[17,3],road:[18,5],fort:[17,4],tower:[18,3],hall:[17,5],end:[18,4]}
 if(epic>=0)tile(g,19,epic,1536,1024,4)
 else if(backgrounds[room])tile(g,...backgrounds[room])
 else visuals.backdrop(({square:14,hub:12,forge:7,lodge:11,gate:20})[room]??14)
 if(epic<0)atmosphere(ms,room)
 if(mechanism){
 visuals.trail(player,211,t,false)
 if(room==='cell')visuals.sprite(units[0],1330,867,409)
 drawMechanism(ms);camera.finish(ms);return
 }
 if(room==='gate'&&route2.locks.includes(25)){
 g.save();g.shadowBlur=25;g.shadowColor=g.fillStyle='#63fff4';g.fillRect(765,233,6,612);g.restore()
 }
 if(room==='hub'){
 for(const [j,[x,y]] of pins.entries()){
 g.fillStyle='#11131eeb';g.strokeStyle='#c99957';g.lineWidth=4;g.beginPath();g.roundRect(x-156,y-39,312,78,10);g.fill();g.stroke()
 g.fillStyle=route2.jobs.includes(j)?'#7ce5d1':'#ffdc99';g.font='bold 34px Georgia';g.textAlign='center';g.fillText((route2.jobs.includes(j)?'✓ ':'')+towns[j],x,y+11,292);g.textAlign='start'
 }
 }else if(epic<0){
 const k=motion?clamp((ms-motion.start)*speedWatch/620):0,hit=Math.sin(Math.PI*k)
 const enemy=title==='Мира'?-1:room==='mill'?3:room==='road'?4:room==='fort'?5:room==='hall'?6:-1
 const foe=enemy===6&&motion&&k>.56&&k<.94?7:enemy
 if(enemy>=0&&!(done&&[8,18].includes(n)&&title==="Странница")){
 const im=units[foe],h=[0,0,0,378,525,410,514,433][foe]
 const x=1060-(motion?.loss?215:0)*Math.sin(Math.PI*clamp((k-.53)*2.2))
 g.save();if(k>.41&&k<.56)g.filter='brightness(1.7)'
 visuals.sprite(im,x,864+(enemy===5?18*Math.sin(t*3):0),h+4*Math.sin(t*4));g.restore()
 if(motion?.kind==='rune')drawRune(930,595,k)
 if(motion)burst(930,525,k*620-285,motion.damage,'#a5efff')
 }
 if(motion){
 g.save();g.translate(0,866);g.scale(1.27,1.27);g.translate(0,-571)
 actor(k<.2?1:k<.36?3:k<.58?4:k<.8&&motion.loss?6:0,210+106*hit,0,0);g.restore()
 }else visuals.trail(player,room==='gate'?340:395,t,false)
 const people={clinic:1,inn:2,cell:0}
 if(room in people)visuals.sprite(units[people[room]],1030,868,455+2*Math.sin(t*3))
 }
 const citizen={road:title==='Мира'?1:undefined,square:title==='Мира'?1:0,study:4,lodge:1,forge:0}[room]
 if(citizen!==undefined)visuals.npc(citizen,t%4/4,epic<0,title!=='Странница')
 if(title==='Савелий'||title==='Незнакомец')tile(face,16,title==='Незнакомец'?3:n>=14?1:0,336,412,2)
 if(['Лекарь','Хозяин таверны','Последний дозорный'].includes(title)){
 const im=units[title==='Лекарь'?1:title==='Хозяин таверны'?2:6]
 face.drawImage(im,im.width*.18,0,im.width*.66,im.height*.42,0,0,336,412)
 }
 camera.finish(ms)
}
const pins=[[238,522],[905,786],[1290,473],[699,308]]
view.addEventListener('click',e=>{
 if(scene!=='watch'||room!=='hub'||!route2.hub)return
 const r=view.getBoundingClientRect()
 const j=pins.findIndex(([x,y])=>Math.abs(x-e.offsetX*1536/r.width)<156&&Math.abs(y-e.offsetY*1024/r.height)<48)
 if(j>=0&&!route2.jobs.includes(j))visit(j)
})
function watchStart(){
 resetJourney();route2=nextState();scene='watch';room='square';stage=18;epic=-1
 drafts.length=18;foes=[];strike=null;shard=true;visuals.equip(2);life=30;mana=10;potions=1
 clearOutput();editor.value='';$('symbols').replaceChildren()
 talk([['Кузнец','Мира! Я ведь просил дождаться охотников.'],['Мира','А я просила починить колесо ещё осенью. Осторожнее, отец… Рёбра.'],['Странница','На запястье снова светятся линии. Старейшина заметил.','К старейшине']],()=>{room='study';talk([['Старейшина','Осколок заверни. У отца после дозора на руках остались такие же следы. Хочешь знать, что случилось с башней?','Слушать']],()=>legendPage(0))})
}
const historyPages=['Когда-то с этой дороги было видно столицу. На закате её крыши горели, точно угли.','Каменные исполины строили мосты. Чтобы сдвинуть скалу, хватало нескольких строк.','Хранителей языка звали Архитекторами. Они решили, что смогут вернуть миру всё утраченное.','Под столицей они собрали машину. В день испытания велели никому не выходить из домов.','В полдень небо разошлось надвое. Теперь мы зовём тот день Великим разломом.','От столицы перестали приходить вести. А потом пришёл приказ вернуться домой.','Беженцы шли мимо этих стен до самых холодов. Никто из них не видел, кто отправил приказ.','На башню ушли двенадцать дозорных. Вернулся только мой отец. Перед смертью он просил меня никогда больше не зажигать огонь.']
function legendPage(i){
 epic=i;show('Старейшина',historyPages[i],'',[['Далее ›',()=>i===7?hub():legendPage(i+1)],['К утру',hub]])
}
function hub(){
 epic=-1;room='hub';route2.hub=true
 const buttons=towns.flatMap((name,j)=>route2.jobs.includes(j)?[]:[[name,()=>visit(j)]])
 if(!buttons.length)buttons.push(['В путь',()=>approach(4)])
 buttons.push(['Ночной гость',evidence])
 show('Утро','До выхода на тракт мне нужно подготовиться. Мира ждёт у охотничьего домика.','Готово '+route2.jobs.length+' из 4',buttons);checkpoint(true)
}
function visit(n){
 room=['forge','lodge','clinic','inn'][n];route2.index=n;route2.hub=false
 talk([[watchNames[n],['За Мирку я в долгу. Дай меч, поправлю кромку. А под ткань пока не заглядывай.','Посмотри на следы когтей. До такой высоты я даже рукой не достану.','Мой помощник растерялся. Помоги ему прочесть сигналы на лечебном амулете.','У перевозчика на мосту фонарь. Как погаснет — паром ушёл. Если что, есть брод.'][n]]],()=>go(n))
}
const events={
4:[['Мира','У лесопилки цепь натянута поперёк дороги. Слышишь скрежет?','Отскочить']],
9:[['Мира','Клетки открывали снаружи. Кто-то выпускал зверей.'],['Странница','На столе журнал. «Образец 17. Сбежал в направлении моста». Камнеклык…'],['Савелий','Закройте… дверь. Они возвращаются на стук.']],
12:[['Савелий','Я смотрел за лесопилкой. Человек в сером платил за живых зверей. Потом стали исчезать люди. Он твердил одно слово. Восстановление.']],
14:[['Мира','Я отведу Савелия в деревню. Дальше держись старого тракта.'],['Странница','Каменная статуя повернула голову. На груди загорелись три печати.']],
19:[['Странница','Одиннадцать жетонов. А двенадцатый? На стене нацарапано «Если услышите наши голоса — не открывайте».']],
21:[['Эхо','Открывай, девочка. Я знаю, что ты там.'],['Странница','Голос старейшины. Но я видела, как он остался в деревне.']],
25:[['Странница','Кольцо дозорного согрелось на пальце. Под камнем нашёлся медальон. Теперь я вижу замок.']],
30:[['Последний дозорный','Принадлежность к Ордену. Назовите имя, звание, цель прибытия.'],['Странница','Я зажгла огонь. Мне нужно знать, кому он подал сигнал.'],['Последний дозорный','Источник сигнала обнаружен. Нарушитель установлен.']]
}
function go(n,resume=false){
 route2.index=n;route2.hub=false;stage=n+18
 room=n<4?['forge','lodge','clinic','inn'][n]:n<9?'mill':n<14?'cell':n<19?'road':n<25?'fort':n===25?'gate':n<30?'tower':'hall'
 const run=()=>lesson(n+18)
 const puzzle=()=>locks[n]&&!route2.locks.includes(n)?riddle(n):run()
 if(!resume&&events[n])talk(events[n].map(a=>a.slice()),puzzle);else puzzle()
}
const fights=trials.map(t=>t.combat?.hp)
async function completeWatch(){
 const n=route2.index
 window.scrollTo(0,0)
 if(n<4){route2.jobs.push(n);return hub()}
 if(n===13)mana=0
 if(n===24)mana=15
 if(n===29){life=29;potions=0}
 if(n===8||n===18)life=30
 if(n===32)return finale()
 if(n===13)return talk([['Савелий','Боль отпускает… Слышишь? Впервые за неделю я слышу реку.']],()=>approach(14))
 if(n===18||n===8)return talk([['Странница','Перевяжу раны. Можно идти дальше.']],()=>approach(n+1))
 approach(n+1)
}
function finale(){
 room='end';route2.finished=true;checkpoint(true)
 talk([['Последний дозорный','Сколько… прошло времени?'],['Странница','Семьдесят лет.'],['Последний дозорный','Значит, я не успел. Возьми мой медальон. Внизу ты поймёшь, почему мы остались.'],['Под башней','На карте вспыхивают огни. Доступно узлов — 47 из 48. Обнаружены несовместимые формы жизни.'],['Протокол восстановления','До начала очистки — 27 дней. За спиной раздаются шаги.'],['Незнакомец','Признаться, я рассчитывал, что ты доберёшься сюда немного раньше.'],['Глава II завершена','Продолжение — «Пепел империи».','Повторить главу']],watchStart)
}
$('jumpWatch').onclick=()=>{if(busy||animating)return;$('settings').close();watchStart()}
let pausedWatch=false,speedWatch=1,singleStep=false
function playback(){
 const buttons=$('moves');buttons.replaceChildren()
 const pause=document.createElement('button'),step=document.createElement('button'),fast=document.createElement('button')
 pausedWatch=singleStep=false
 pause.textContent='Пауза';step.textContent='Шаг';fast.textContent='×'+speedWatch
 pause.onclick=()=>{pausedWatch=!pausedWatch;pause.textContent=pausedWatch?'Дальше':'Пауза'}
 step.onclick=()=>{pausedWatch=singleStep=true;pause.textContent='Дальше'}
 fast.onclick=()=>{speedWatch=speedWatch===1?2:1;fast.textContent='×'+speedWatch}
 buttons.append(pause,step,fast)
}
async function approach(n){
 if(![4,14,19,25].includes(n))return go(n)
 camera.prepare(100+n);walking=performance.now();animating=true;moves()
 window.scrollTo(0,0);await wait(2400);walking=0;animating=false;go(n)
}
