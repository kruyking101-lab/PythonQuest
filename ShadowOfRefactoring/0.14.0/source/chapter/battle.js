const editor=$('code'),view=$('view'),g=view.getContext('2d'),face=$('portrait').getContext('2d');
view.width=1536;view.height=1024;
const options={motion:true,blink:true},drafts=[];
let worker,workerURL,busy=false,runnable=false,timeoutId,engine='',stage=2,hero=0,life,mana,done,animating=false,wolf,imgs;
let scene,foes,target,coins,item,walking=0,attackTime=-10,lit,page;
const blows=[10,18],wait=ms=>new Promise(r=>setTimeout(r,ms));
function moves(){
 $('jumpChapter').disabled=busy||animating;
 for(const b of $('moves').children)b.disabled=busy||animating||(b.id==='spell'&&mana<6);
 $('train').disabled=busy||animating;$('skip').hidden=done||scene==='arena';$('skip').disabled=busy||animating;$('restart').disabled=busy||animating;
 if(done||animating)$('check').disabled=$('run').disabled=$('reset').disabled=editor.readOnly=true
}
function show(title,text,task,buttons=[],lesson=null){
 updateNotes();done=lesson===null; $('tip').hidden=done;
 view.style.cursor=buttons[0]?.[0]==='В кузницу'?'pointer':'default';
 $('mission').textContent=title;$('tale').textContent=text;$('task').textContent=task;
 $('part').textContent=scene==='arena'?'ВОЛКИ':scene==='hunt'?'ГЛАВА I':scene==='town'?'ДЕРЕВНЯ':scene==='gate'?'ВОРОТА':'ПРОЛОГ';
 $('moves').replaceChildren();
 for(const [label,action,id,active] of buttons){
  const b=document.createElement('button');b.textContent=label;b.onclick=action;
  if(id)b.id=id;if(active)b.setAttribute('aria-pressed','true');$('moves').append(b)
 }
 if(!done){
 stage=lesson;editor.value=drafts[stage]??lessons[stage][2];highlight();
 editor.setSelectionRange(editor.value.length,editor.value.length);
 }
 if(scene==='hunt'&&!done&&foes.length){
 const note=stage>=13?'Зелья · '+potions+'   ⟡   ':'';
 $('task').textContent=note+(stage===13?'Оценка угрозы без расхода хода':'Проверить решение — сделать ход')
 }
 hud();lock(false);if(!done)checkpoint()
}
async function walk(next){
 camera.prepare(stage);animating=true;walking=performance.now();moves();window.scrollTo(0,0);
 await wait(2400);walking=0;animating=false;next()
}
function hud(){
 document.querySelector('.title').textContent=scene==='arena'?'Тренировка':scene==='town'?(smithVisit?'Кузница':'Последний оплот'):scene==='hunt'?(place==='bridge'?'У переправы':place==='cabin'?'Охотничий домик':stage===10?'Паучья чаща':stage>=11?'Лесной завал':'У повозки'):scene==='gate'?'У ворот':'Забытый тракт';
 $('who').hidden=true; $('enemy').parentElement.hidden=!foes.length;
 for(const [id,n,max,y,color] of [['hp',life,30,308,'#ac2232'],['mp',mana,scene==='watch'&&route2.index>=24&&mana>10?15:scene==='watch'&&route2.index>=25?15:10,507,'#245ca4']]){
 const bar=$(id);
 bar.style.backgroundImage='url('+imgs[9].src+')';
 bar.style.backgroundPosition='1.9% '+(y/704*100)+'%';
 bar.innerHTML='<i>'+n+' / '+max+'</i>';
 bar.firstChild.style.background='linear-gradient(#fff2,transparent 45%,#0005),linear-gradient(to right,'+color+' '+100*n/max+'%,#20151c 0)';
 }
 const box=$('enemy');
 box.previousElementSibling.hidden=true;
 box.replaceChildren();
 foes.forEach((hp,i)=>{
  const pair=foes.length===2;
  const stats=scene==='hunt'?{hp,max:encounter.max[i],armor:encounter.armor,mana:0}:{hp,max:scene==='arena'?training.hp[i]:pair?[8,12][i]:22,armor:pair?0:8,mana:0};
  const row=document.createElement('section');
  row.innerHTML='<strong>'+(i+1)+'</strong>';
  for(const [name,value,max,color] of [['♥',hp,stats.max,'#aa2737'],['Броня',stats.armor,stats.armor,'#697888'],['Мана',stats.mana,stats.mana,'#225aa9']]){
   if(!max)continue;
   const bar=document.createElement('b');
   bar.textContent=name+' '+value+' / '+max;
   bar.style.background='linear-gradient(to right,'+color+' '+value/max*100+'%,#16141d 0)';
   row.append(bar)
  }
  row.insertAdjacentHTML('beforeend','<small>Удар '+blows[i]+'</small>');
  box.append(row)
 });
 $('info').hidden=true;if(scene==='watch')watchHUD();

}
const lessons=[
 ['Первая команда','Знаки складываются в print(). Что, если я запущу эту строку? На камне должно появиться число 10.','print(10)','Выведи число 10.','print(10)'],
 ['Текст','Хочу увидеть слово Привет. Кажется, мне нужно заключить его в кавычки.','print(Привет)','Проверь регистр и кавычки.','print("Привет")'],
 ['Слово камня','Подо мхом проступило слово Свет. Попробую вывести его сама.','','Свет пишется с большой буквы.','print("Свет")'],
 ['Переменная','У меня 30 здоровья. Я запомнила это число под именем health. Попробую вывести его значение.','health = 30\n','Передай имя в print().','health = 30\nprint(health)'],
 ['Имя или значение?','А если мне нужно само слово health? Вспоминаю… Кавычки превратят имя в текст.','health = 30\nprint(health)','Нужно получить слово health.','health = 30\nprint("health")'],
 ['Сила атаки','Сила моего удара — 20. Мне надо сохранить её в attack и вывести значение.','','Сначала присвой число, затем выведи переменную.','attack = 20\nprint(attack)'],
 ['Первый удар','Броня поглотит часть удара. Мне надо вычесть armor из attack, сохранить разность в damage и вывести её.','attack = 20\narmor = 8\n','Используй имена переменных при вычитании и выводе.','attack = 20\narmor = 8\ndamage = attack - armor\nprint(damage)'],
 ['Стая','У меня до 20 урона. Распределю его между damage_1 и damage_2 и выведу оба значения по порядку, каждое с новой строки.','','Проверь имена, два вызова print и порядок вывода.','damage_1 = 8\ndamage_2 = 12\nprint(damage_1)\nprint(damage_2)']
];
let hint=0;
function lesson(n){
 hint=0;clearOutput();if(scene!=='arena')study(n);
 show(lessons[n][0],lessons[n][1],n===7?'Если хоть один выживет, он ответит.':'',[],n);
 if(n>=18)$('task').textContent='Мёртвый дозор · '+(n-17)+' / 33';
 const words=n>=8?tokens(n):n<3?['Свет','Привет','10']:n<5?['health','30']:n===5?['attack','20']:n===6?['attack','armor','damage','-']:['damage_1','damage_2','8','12','20','-'];
 const seen=Array.from({length:n},(_,i)=>lessonTopic(i)).filter(x=>x===lessonTopic(n)).length
 const bar=$('symbols')
 bar.replaceChildren()
 const toggle=document.createElement('button')
 const help=[]
 function level(k){
  for(const [button,rank] of help)button.hidden=rank<k
  toggle.textContent=k?'Все слова':'Свернуть'
  toggle.onclick=()=>level(k?0:Math.min(2,seen))
 }
 if(seen)bar.append(toggle)
 for(const token of ['print','(',')',...(n<5?['"']:[]),...words,...(n>=3?['=','↵']:[])]){
 const key=document.createElement('button');key.textContent=token==='    '?'Отступ':token;
 key.onclick=()=>{if(editor.readOnly)return;editor.focus();editor.setRangeText(token==='↵'?'\n':token,editor.selectionStart,editor.selectionEnd,'end');editor.oninput()};
 bar.append(key)
 const rank=['(',')','↵','    ','=',':','"'].includes(token)?2:/^[a-z_]/i.test(token)?1:0
 help.push([key,rank])
 }
 if(seen)level(Math.min(2,seen))
 combatUI(n)
}
function talk(lines,next){
 const [speaker,line,label]=lines.shift();
 if(speaker==='Лука'&&stage===10)freeAt=performance.now();
 if(speaker==='Возница'){place='cabin';potions=1}
 if(scene!=='watch'&&speaker==='Мира')place='bridge';
 show(speaker,line,'',[[label||'Далее  ›',()=>lines.length?talk(lines,next):next()]])
}
function restart(){stage=0;resetJourney();blows.splice(0,2,10,18);
 stoneText='';strike=null;scene='stone';lit=false;life=30;mana=10;foes=[];target=0;drafts.length=0;clearOutput();
 editor.value='';highlight();drafts.length=0;
 talk([['Забытый тракт','Третий день в пути. Ещё утром на дороге встречались повозки. Теперь даже птиц не слышно.','Осмотреть дорогу'],['Странница','Разбитая повозка… Кровь на траве. Следы уходят в лес.'],['Странница','Что это под корнями? Никогда не видела таких знаков. Но почему-то понимаю, что они означают.','Изучить print()']],()=>lesson(0))
}
function pair(teach=true){
 strike=null;drawAt=performance.now();scene='pair';foes=[8,12];blows[0]=10;if(teach)life=24;target=-1;drafts[7]='';if(teach)lesson(7)
}
async function resolveTurn(damage){if(scene==="watch")return completeWatch(damage);if(stage>=8)return advanceHunt(damage);
 window.scrollTo(0,0);
 if(stage===2){
 lit=true;scene='lit';
 return talk([['Странница','На башне вспыхнул огонь… Что я сейчас сделала?'],['Рычание','В кустах мелькнули голубые глаза. Странница вынимает походный нож.','Выйти на тропу']],()=>walk(()=>{drawAt=performance.now();scene='solo';foes=[22];blows[0]=6;lesson(3)}))
 }
 if(stage===5)return talk([['Вычитание','Нож острый, но шкура у него как броня. Мне нужно понять, сколько силы останется после удара.']],()=>lesson(6));
 if(stage<6)return talk([['Верно', ['Число 10 появилось в окне вывода. Теперь попробуем вывести текст.','Кавычки обозначили границы строки. В вывод они не попали.','','Python нашёл имя health и вывел связанное с ним число.','С кавычками получилось слово, без них — число.'][stage]]],()=>lesson(stage+1));
 animating=true;moves();
 const loss=await animateTurn(damage||[12]);
 animating=false;
 if(!life)return talk([['Поражение','Волки сняли '+loss+' здоровья. Мне нужно точнее распределить удар.','Повторить бой']],pair);
 if(loss&&stage===6){strike=null;return talk([['Укус','Он задел меня за руку. Потеряла 6 здоровья. У волка осталось 10. Ещё один удар!','Ударить снова']],()=>lesson(6))}
 if(loss)strike=null;
 if(loss)return talk([['Ответ стаи','Потеряно '+loss+' здоровья. У меня снова есть 20 урона.','Следующий ход']],()=>lesson(7));
 foes=[];
 if(stage===6)return talk([['Странница','Под шкурой светились такие же голубые жилы, как на камне…','По следам']],()=>walk(()=>{pair(false);talk([['Два волка','Их двое. Я могу задать урон для каждого. Цифра в конце имени подскажет мне, кого заденет удар.','Распределить урон']],()=>lesson(7))}));
 talk([['Тропа свободна','Сквозь ветви видны факелы на стене.','К воротам']],()=>walk(gate))
}
function gate(){
 strike=null;scene='gate';
 talk([['Стражник','Стой! Руки на виду!'],['Странница','Мне нужен ночлег. На тракте волки.'],['Стражник','Кровь на рукаве. Твоя?'],['Странница','Волк задел. Царапина.'],['Стражник','Странно… Волки уже несколько лет не подходили так близко к деревне.'],['Странница','С ними что-то не так. Под шкурой у них было голубое свечение.'],['Стражник','Светящиеся волки? Тебе и правда стоит отдохнуть. Открывай!'],['Странница','А что у вас случилось? Почему все на улице?'],['Стражник','Видишь тот огонь? Семьдесят лет башня стояла погасшей. А сегодня…'],['Стражник','Впрочем, сама услышишь. Вон старик уже начал свою любимую байку.','На площадь']],()=>{
 scene='town';
 talk([['Старейшина','Отец рассказывал мне эту легенду. Когда над лесом вновь вспыхнет древний огонь, среди нас появится тот, кому подвластен забытый язык.'],...legend.map(line=>['Старейшина',line.replace('появился странник','появилась странница')]),['Странница','Я зажгла огонь. На тракте был камень с надписью…'],['Кузнец','Ещё одна Избранная. Прошлой весной у нас уже был такой. Унёс двух лошадей и половину кассы.'],['Старейшина','Где именно ты нашла этот камень?'],['Странница','У разбитой повозки. На старом тракте.'],['Старейшина','Повозки?.. Сегодня утром по этой дороге отправились трое наших.','К площади'],['Площадь','Огонь в кузнице ещё горит. Надо расспросить кузнеца о повозке.','В кузницу']],beginHunt)
 })
}
async function start(assets){
 imgs=await Promise.all(assets.map(async src=>{let i=new Image();i.src=src;await i.decode();return i}));
 prepareSprites();visuals.load();cutout(imgs[25],actors[2]);actors.slice(0,2).forEach(a=>cutout(imgs[1],a));
 $('menu').onclick=()=>{visuals.inventory();$('settings').showModal()};
 $('restart').onclick=()=>{$('settings').close();restart()};
 document.querySelector('.portrait').onclick=()=>$('menu').click();
 $('book').onclick=()=>openBook(lastTopic);
 $('read').querySelector('small').textContent='Подсказка';
 $('tip').onclick=()=>{
 const l=lessons[stage];
 $('concept').textContent=done?'Книга знаний':l[0];
 $('explain').textContent=done?'Продвигайся кнопкой под репликой. На уроке запускай код для пробы. Проверка применяет решение.':[l[3],stage<3?'Строку окружают кавычки.':stage>=8?'Вторая подсказка • '+lessons[stage][5]:stage===7?'Каждый print выводит одну строку.':'Справа от = пишут значение или выражение.',l[1]][hint];
 $('example').textContent=done?'':hint===2?l[4]:hint===1?(stage>=8?'':stage<3?'print("Лес")':'a = 9\nb = 3\nprint(a - b)'):'';
 $('tipText').textContent=done?'':hint===2?'Разбери пример и повтори самостоятельно.':'Открой подсказку ещё раз для следующего шага.';
 if(!done)hint=Math.min(2,hint+1);$('read').showModal();$('read').scrollTop=0
 };
 $('backCode').textContent='К коду';$('backCode').onclick=()=>$('read').close();
 $('reset').onclick=()=>{drafts[stage]=undefined;lesson(stage)};$('erase').onclick=clearOutput;
 restart();if(readSave()) $("menu").click();workerURL=URL.createObjectURL(new Blob([$('engine').textContent],{type:'text/javascript'}));boot();
 let last=0;function frame(ms){if(ms-last>=30){paint(ms);last=ms}requestAnimationFrame(frame)}requestAnimationFrame(frame)
}