const lines=[
 ['Стражник','Отойди от ворот! Ещё один зуб сломался. Придётся тебе ночевать в старой караулке.'],
 ['Вы','А камень у стены? На нём что-то написано.'],
 ['Стражник','Сколько себя помню, он тут стоит. Хоть одну букву можешь разобрать?'],
 ['Вы','Под грязью три знака… А ниже я могу прочесть надпись!'],
 ['Стражник','Вот ведь… А мы их каждое утро вшестером поднимали.'],
 ['Вы','Ты слышал? Там ещё один засов щёлкнул.'],
 ['Стражник','У нас только одни ворота.']
];
const challenge=3;
function introPage(index,hero){
 const breaks=[0,4,7,10];
 return introduction.slice(breaks[index],breaks[index+1]).join('\n\n')
 .replace('появился странник',hero?'появился странник':'появилась странница')
}
const storageKey='shadow.villageview.0.1';
let checkpoint=null;
function load(){
 try{
  const data=JSON.parse(localStorage.getItem(storageKey));
  if(data&&[0,1].includes(data.hero)&&Number.isInteger(data.step)&&data.step>=-3&&data.step<=lines.length&&typeof data.code==='string')checkpoint=data;
 }catch{}
}
function save(){
 checkpoint={hero,step,code:editor.value};
 try{localStorage.setItem(storageKey,JSON.stringify(checkpoint));$('saved').textContent='Прогресс сохранён в этом браузере.'}
 catch{$('saved').textContent='Сохранение доступно только до закрытия страницы.'}
}
