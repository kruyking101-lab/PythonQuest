// Запасы вычисляются из этапа и решения. Перезагрузка не списывает материалы повторно.
const plans={
 deck:{name:'Настил',loss:0,capacity:24,detail:'Мешки подняли над водой. Все 30 порций сухие, но на плечах отряд унесёт только 24.'},
 cart:{name:'Телега',loss:3,capacity:30,detail:'Телега готова. Вода под дверью испортила 3 порции из 30. Телега выдержит 30.'}
};
let plan='';
function ledger(n,key){
 const fixed=n>=21,decision=n>=22?plans[key]:null;
 const dry=30-(decision?.loss||0);
 const cargo=decision?Math.min(dry,decision.capacity):0;
 return {wood:18-(fixed?12:0)-(decision?6:0),stone:8-(fixed?4:0),dry,cargo,extra:cargo-24,remaining:dry-cargo};
}
function cargoQuest(key){
 const {capacity,detail}=plans[key],{dry,cargo}=ledger(22,key);
 return {at:22,location:'Склад',title:'Сборы в дорогу',
  start:'food = '+dry+'\nlimit = '+capacity+'\n\n',
  cases:[[{},String(cargo)],[{food:14,limit:20},'14'],[{food:40,limit:17},'17'],[{food:20,limit:20},'20']],
  goal:'Выведи меньшее из двух чисел — сухой запас food и предел груза limit.',
  help:'Функция min(a, b) возвращает меньшее число. Еды нельзя взять больше, чем осталось или чем отряд способен унести.',
  example:'bags = 9\nplaces = 7\nprint(min(bags, places))',
  tip:'Передай food и limit через запятую в min(), затем выведи результат.',
  win:'Отряду выдано '+cargo+' порций. На путь нужно 24.',detail}
}
function applyPlan(key){
 plan=key;
 if(key){
  lessons[5]=cargoQuest(key);prepareCouncil(key);
  lines[22][1]=plans[key].detail;
  lines[23][1]=key==='cart'?'Три дня в запасе. Успеем проверить старую дорогу. А к складу до зимы придётся вернуться.':'Шесть порций оставим деревне сверх зимнего запаса. В пути нельзя терять ни дня.';
 }
}
function commitPlan(key){
 if(step!==21)return;
 applyPlan(key);advance()
}
function reviewDecision(){
 drafts.length=5;
 applyPlan('');
 step=21;showStep();
}
function chapterPanel(){
 if(step===32){journeyEnd();return true}
 if(step===29){councilEnd();return true}
 if(step===21){
  speak('Крыша держит. На что пустим оставшиеся доски?',true);
  panel('Шесть досок','Крыша и основание готовы. Снизу у двери прибывает вода. Успеем сделать что-то одно.\n\nНастил сохранит 30 порций. Пешком отряд унесёт 24.\n\nТелега вместит 30 порций, но без настила промокнут 3. В дорогу нужно 24.',[
   ['deck','Сделать настил',()=>commitPlan('deck')],['cart','Собрать телегу',()=>commitPlan('cart')]]);
  return true
 }
 if(step!==24)return false;
 const r=ledger(step,plan);
 speak('В таверне уже собирается совет. Пора решать, кому идти к столице.',true);
 panel('Склад восстановлен',plans[plan].name+' · '+r.cargo+' порций в пути\n'+(r.extra?'Запас на задержку — '+r.extra+' дня.':'Запаса на задержку нет.')+'\nВ деревне осталось '+(54+r.remaining)+' порций. На зиму нужно 54.\n\nВ таверне зажгли свечи. Совет ждёт твоего отчёта.',[
 ['tavern','В таверну',advance],['compare','Изменить решение',reviewDecision],['review','Журнал',journal],['finish','В главное меню',home]]);
 return true
}
