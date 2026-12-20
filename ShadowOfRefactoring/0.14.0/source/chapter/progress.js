const saveKey='shadow.06.checkpoint'
let notice=''
function readSave(){
 try{
 const s=JSON.parse(localStorage.getItem(saveKey))
 if(s?.version===1&&lessons[s.stage]&&Array.isArray(s.drafts))return s
 }catch{}
}
function checkpoint(end=false){
 if(scene==="arena"||(done&&!end)||animating||busy||!scene)return
 const data={version:1,watch:scene==="watch"?route2:null,topics:[...opened],end,stage,life,mana,foes,blows,scene,place,smithVisit,lit,shard,potions,encounter,stoneText,drafts,weapon:visuals.current()}
 try{localStorage.setItem(saveKey,JSON.stringify(data));notice=''}catch{notice='Браузер запретил запись'}
}
function restore(){
 const s=readSave()
 if(!s||busy||animating)return
 $('settings').close()
 resetJourney();for(const index of s.topics||[])opened.add(index)
 ;({stage,life,mana,foes,scene,place,smithVisit,lit,shard,potions,encounter,stoneText}=s)
 blows.splice(0,blows.length,...s.blows)
 drafts.splice(0,drafts.length,...s.drafts)
 strike=null;walking=0;visuals.equip(s.weapon);syncEquipment()
 if(s.watch){
 route2=s.watch;route2.locks=route2.locks.filter(n=>locks[n]);epic=-1;motion=null
 if(route2.finished)return finale()
 if(route2.hub)return hub()
 return go(route2.index,true)
 }
 if(s.end)return ending()
 if(stage===17)updatePotion()
 lesson(stage)
}
function ending(){
 talk([['Глава I завершена','Мира, Лука и возница вернулись домой. Осколок остался у меня.','Глава II']],watchStart)
 checkpoint(true)
}
function updatePotion(){
 lessons[17][2]='health = '+life+'\nattack = 27\narmor = 8\n'
 lessons[17][1]=potions?warning:'Зелья больше нет. Мне хватит обычного удара. Выведу damage, вычтя armor из attack.'
}
function syncEquipment(){
 const power=visuals.current()===1?20:27
 lessons[9][2]='attack = '+power+'\narmor = 5\n'
 lessons[10][1]='У меня '+power+' урона на двоих. Распределю его между damage_1 и damage_2 и выведу оба числа по порядку.'
 lessons[10][4]='damage_1 = 12\ndamage_2 = '+(power-12)+'\nprint(damage_1)\nprint(damage_2)'
}
function changeWeapon(id){
 if(![9,10].includes(stage)||done||busy||animating)return
 visuals.equip(id);syncEquipment()
 if(drafts[9])drafts[9]=drafts[9].replace(/^attack\s*=\s*\d+/m,'attack = '+(id===1?20:27))
 drawAt=performance.now();lesson(stage);visuals.inventory()
}
function journal(){
 const list=$('log');list.replaceChildren()
 const s=readSave()
 $('resume').disabled=!s||busy||animating
 $('resume').textContent=s?'Продолжить · '+(s.watch?.finished?'Финал':s.watch?.hub?'Деревня':s.watch?.board?locks[s.watch.board.n]:s.end?'Финал':lessons[s.stage][0]):'Нет сохранения'
 $('saved').textContent=notice||'Автосохранение в начале задания и при вводе кода'
 if(scene==='arena'){$('saved').textContent='Тренировка не меняет сохранение кампании.';list.textContent='Бой с волками · свободная тактика';return}
 if(scene==='watch'){
 list.textContent='Мёртвый дозор • '+route2.jobs.length+'/4 зданий • '+route2.locks.length+'/2 загадок • Улики '+(route2.clues||[]).length+'/3';for(const i of route2.clues||[]){const row=document.createElement('p');row.textContent=clues[i][3];list.append(row)};if(route2.clues?.length===3)list.append('Схема башни. Слева вверху прямая, под ней тупик вниз. Нижние углы направляют свет вверх.')
 return
 }
 const n=shard?18:scene==='gate'||scene==='town'&&smithVisit&&stage<8?8:stage
 for(const [k,label] of [[0,'Пробудить камень'],[3,'Пережить нападение'],[7,'Одолеть стаю'],[8,'Взять меч кузнеца'],[9,'Найти следы повозки'],[10,'Освободить Луку'],[11,'Расчистить тропу'],[13,'Спасти Миру'],[18,'Вернуться с осколком']]){
 if(k>n)break
 const row=document.createElement('div')
 row.textContent=(k<n||k===18&&scene==='town'?'✓ ':'◆ ')+label
 list.prepend(row)
 }
}
$('resume').onclick=restore
editor.addEventListener('input',()=>checkpoint())
