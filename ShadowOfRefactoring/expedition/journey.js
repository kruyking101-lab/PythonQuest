const routes={
 deck:{name:'Прямой тракт',distance:12,stock:24,landmark:'Переправа',clue:'Мост разобран. На ближнем берегу тянется свежий след тележных колёс, будто кто-то только что свернул к броду.'},
 cart:{name:'Дорога через башню',distance:15,stock:27,landmark:'Сигнальная башня',clue:'Дверь башни заперта изнутри. Первый огонь гаснет. Чуть ниже по склону вспыхивает второй.'}
};
function prepareJourney(key){
 const route=routes[key];
 const travelDays=key==='cart'?6:4;
 lessons[7]={
  at:30,location:'Дорога',title:'Дорожный журнал',
  start:`food = ${route.stock}\ndays = ${travelDays}\n\nfor day in range(days):\n    # Спиши одну порцию\n    pass\n\nprint(food)`,
  goal:'За каждый день отряд съедает одну порцию. Внутри цикла уменьши food на 1. Выведи остаток после цикла.',
  help:'range(days) повторяет тело цикла days раз. Строка с отступом выполняется каждый день. Строка print() без отступа выполняется один раз после цикла.',
  example:'candles = 5\nfor hour in range(2):\n    candles = candles - 1\nprint(candles)  # 3',
  tip:'Замени pass на food = food - 1. Сохрани отступ и оставь print(food) внизу.',
  cases:[[{},String(route.stock-travelDays)],[{food:12,days:2},'10'],[{food:8,days:0},'8'],[{food:15,days:5},'10']],
  win:`После ${travelDays} дн. в пути осталось ${route.stock-travelDays} порций.`
 };
 lines[30][1]=`${route.name}. До первой отметки ${travelDays} дн. пути. На старте у нас ${route.stock} порций. Запишу, сколько останется к остановке.`;
 lines[31][1]=route.clue;
}
function journeyEnd(){
 const route=routes[plan],days=plan==='cart'?6:4;
 speak(route.clue);
 panel(route.landmark,route.clue+`\n\nПройдено ${days} из ${route.distance} дней до столицы. В запасе ${route.stock-days} порций.`,[
  ['review','Журнал',journal],['replay','Другой маршрут',reviewDecision],['finish','В главное меню',home]
 ]);
}
function updateJourney(){
 const overlay=$('journey');
 overlay.hidden=!playing||step<30;
 if(overlay.hidden)return;
 const route=routes[plan];
 const days=plan==='cart'?6:4;
 const arrived=step>=31;
 $('routeName').textContent=route.name;
 $('routeTarget').textContent=route.landmark;
 $('routeProgress').textContent=arrived?`День ${days} · ${route.stock-days} порций`:`Выход на рассвете · ${route.stock} порций`;
 $('routeArrival').hidden=!arrived;
 overlay.classList.toggle('cart-route',plan==='cart');
}
