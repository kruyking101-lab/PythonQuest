const chapters=[
 ['Вывод','Как увидеть результат программы?',
 'Python выполняет инструкции сверху вниз. Встроенная функция print выводит переданное ей значение. Скобки после имени означают вызов функции. То, что мы передаём внутрь, называется аргументом.',
 'print(7)\nprint(42)','7\n42',
 'Сначала выполняется первая строка. Затем print переводит курсор на новую строку, поэтому 42 появляется ниже. Пустой вызов print() просто переводит строку.',
 'Что изменится, если поменять строки местами?','Сначала появится 42, затем 7. Важно писать print со строчной p. Python различает большие и маленькие буквы.'],
 ['Строки','Как записать текст?',
 'Строка — последовательность символов. В неё могут входить буквы, цифры и пробелы. В коде границы строки обозначают парными кавычками. Можно выбрать одинарные или двойные.',
 'print("Добрый день")\nprint(\'007\')','Добрый день\n007',
 'Кавычки указывают, где начинается и заканчивается текст. В вывод они не попадают. Вторая строка сохраняет оба нуля, потому что цифры здесь являются символами.',
 'Почему print(Утро) может вызвать NameError?','Без кавычек Python ищет значение с именем Утро. Если такого имени ещё нет, возникает ошибка. Для текста подойдёт print("Утро").'],
 ['Переменные','Как запомнить значение?',
 'Переменная — имя, по которому программа обращается к значению. В записи pages = 24 знак = означает присваивание. Python сначала вычисляет правую часть, затем связывает результат с именем слева.',
 'pages = 24\nprint(pages)\npages = 36\nprint(pages)','24\n36',
 'Первый вызов читает число 24. После нового присваивания то же имя указывает на 36. Имя может содержать буквы, цифры и знак подчёркивания. Начинать с цифры нельзя. pages и Pages — разные имена.',
 'Что выведет print("pages") после этих строк?','Слово pages. В кавычках оно становится строкой. Для получения числа 36 нужен вызов print(pages).'],
 ['Вычитание','Как сохранить результат расчёта?',
 'Выражение объединяет значения и операции. Оператор минус вычитает правое число из левого. Вместо чисел можно использовать имена переменных.',
 'total = 50\nused = 12\nleft = total - used\nprint(left)','38',
 'В третьей строке Python находит значения total и used, вычисляет 50 − 12 и записывает результат в left. Исходные числа остаются прежними. Кавычки вокруг выражения превратили бы его в текст.',
 'Что произойдёт, если затем написать used = 20 и снова вывести left?','Останется 38. Чтобы получить 30, нужно ещё раз выполнить left = total - used.'],
 ['Несколько имён','Как разделить общее количество?',
 'Каждой части можно дать собственное имя. Цифра в конце помогает различать похожие имена. Сам Python не связывает эти переменные между собой.',
 'total = 15\nbox_1 = 6\nbox_2 = total - box_1\nprint(box_1)\nprint(box_2)','6\n9',
 'Сначала определено общее количество. Затем задана первая часть, а вторая вычислена как остаток. Два вызова print показывают значения в порядке вывода.',
 'Что получится, если в начале задать box_1 = 11?','Первая строка вывода покажет 11, а вторая 4. Вместе они дают исходные 15.']
];
const library=document.createElement('dialog');
library.id='library';
library.innerHTML=`<div id="spread">
<section id="theory" tabindex="0"></section>
<section id="practice" tabindex="0">
<h2>Пример</h2>
<textarea id="sample" aria-label="Пример Python" spellcheck="false" autocapitalize="off"></textarea>
<div class="tools"><button id="tryCode">▶ Запустить</button><button id="original">Сбросить</button></div>
<h3>Вывод</h3><pre id="answer" aria-live="polite"></pre>
<p id="analysisText"></p><h3>Попробуй сам</h3><p id="experiment"></p>
<details><summary id="question"></summary><p id="solution"></p></details>
</section></div><div id="tabs"></div><button class="return">Вернуться</button>`;
document.body.append(library);
library.insertAdjacentHTML("beforeend",'<button id="mobilePage">Практика →</button>');
$("mobilePage").onclick=()=>{$("mobilePage").textContent=library.classList.toggle("practical")?"← Теория":"Практика →"};
const skip=document.createElement('button');
skip.id='skip';skip.textContent='DEV · Пропустить';
$('moves').before(skip);
skip.onclick=()=>{
 if(done||busy||animating)return;
 if(scene==="arena")return;
 if(stage<=2)stoneText=['10','Привет','Свет'][stage];
 resolveTurn(stage===7?[...foes]:undefined)
};
const experiments=[
 'Добавь третью строку print(6 + 2). Сначала предположи, что появится внизу.',
 'Замени текст на своё имя. Сохранятся ли пробелы внутри кавычек?',
 'Замени 24 на 18 и снова запусти пример. Какая строка вывода изменилась?',
 'Измени used на 55. Почему теперь ответ отрицательный?',
 'Поменяй местами только две последние строки. Изменились ли сами значения?'
];
const extras=[
 'Вызов print может принимать несколько аргументов через запятую. Например, print(2, 3) покажет два числа через пробел. Вызов print(2 + 3) сначала вычислит сумму и покажет 5.',
 'Одинарные кавычки удобно использовать внутри двойных и наоборот. Например, print(\'Книга «Python»\') сохранит ёлочки в тексте. Начальная и конечная кавычки в коде должны совпадать.',
 'Если записать copy = pages, второе имя получит текущее значение. Последующее присваивание pages = 100 изменит только pages. Такой порядок важен, когда программа хранит старое и новое значения.',
 'В записи left = left - 1 сначала используется прежнее значение left. Затем результат становится новым значением. Если имя ещё не было определено, Python сообщит об ошибке NameError.',
 'Понятные имена помогают проверить вычисления. Например, если total равно 15, то после распределения можно вывести print(box_1 + box_2) и сравнить сумму с исходным количеством.'
];
const samples=[],results=[];
let lastTopic=0,positions={},opened=new Set(),trial=null;
try{
 const stored=JSON.parse(localStorage.getItem('shadow.reader')||'{}');
 positions=stored.positions||{};
 opened=new Set(JSON.parse(localStorage.getItem('shadow.topics')||'[]'));
 if(opened.has(stored.index))lastTopic=stored.index
}catch{}
function remember(){
 if(library.open)positions[lastTopic]=[$('theory').scrollTop,$('practice').scrollTop];
 try{
 localStorage.setItem('shadow.reader',JSON.stringify({positions,index:lastTopic}));
 localStorage.setItem('shadow.topics',JSON.stringify([...opened]))
 }catch{}
}
function lessonTopic(n){return n>=18?trials[n-18].topic:[0,1,1,2,2,2,3,4,5,3,4,6,7,8,9,7,10,11][n];
}
function study(n){
 const index=lessonTopic(n)
 if(opened.has(index))return;
 opened.add(index);openBook(index)
}
const arithmetic=[3,5,6,7]
function openBook(index){
 const math=arithmetic.includes(index),available=arithmetic.filter(i=>opened.has(i))

 const turning=library.open; if(!turning){library.classList.remove('practical');$('mobilePage').textContent='Практика →'}
 if(turning&&index===lastTopic)return;
 const turn=turning&&!(math&&arithmetic.includes(lastTopic))?leaf(index>lastTopic):null;
 if(turning)remember();
 lastTopic=index;
 $('spread').style.backgroundImage='url('+imgs[8].src+')';
 $('tabs').replaceChildren();
 const symbols=['()','""','=','−','x,y','+','×','-=','≥','if','else','♥','∧','↻','∀','…','■','↪'];
 symbols.forEach((symbol,i)=>{
  if(arithmetic.includes(i)&&i!==3)return
  const group=i===3
  const button=document.createElement('button');
  button.disabled=group?!available.length:i!==0&&!opened.has(i);
  button.textContent=group?(button.disabled?'±':'Арифметика'):button.disabled?symbol:chapters[i][0];
  button.setAttribute('aria-pressed',group?math:i===index);
  button.onclick=()=>openBook(group?(math?index:available[0]):i);
  $('tabs').append(button)
 });
 const [name,title,intro,code,result,analysis,question,answer]=chapters[index];
 $('theory').innerHTML='<h2>'+name+'</h2><h3>'+title+'</h3><p>'+intro+'</p><h3>Как это работает</h3><p>'+analysis+'</p><h3>Ещё один пример</h3><p>'+extras[index]+'</p>';
 if(math){
 const top=document.createElement('div')
 top.className='operations'
 for(const k of available){
 const b=document.createElement('button')
 b.textContent=({3:'− Вычитание',5:'+ Сложение',6:'× Умножение',7:'Обновление'})[k]
 b.setAttribute('aria-pressed',k===index);b.onclick=()=>openBook(k)
 top.append(b)
 }
 const root=$('theory');root.querySelector('h2').textContent='Арифметика'
 root.querySelector('h2').after(top)
 if(index===7)root.insertAdjacentHTML('beforeend','<h3>Короткая запись</h3><p>x += 3 означает x = x + 3 для числа x. Аналогично работают -= и *=. Важно, что изменённое значение сохраняется под тем же именем.</p>')
 }
 addReview(index)
 $('sample').value=samples[index]??code;
 $('answer').textContent=results[index]??result;
 $('analysisText').textContent='В исходном примере. '+analysis;
 $('experiment').textContent=experiments[index];
 $('question').textContent=question;$('solution').textContent=answer;
 $('solution').closest('details')?.removeAttribute('open');
 if(!turning)library.showModal();
 $('tabs').querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
 const [left,right]=positions[index]||[0,0];
 $('theory').scrollTop=left;$('practice').scrollTop=right;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 if(turn)turn();
 if(!turning)$('spread').animate([{opacity:0},{opacity:1}],200)
 }
 remember()
}
library.querySelector('.return').onclick=()=>{remember();library.close()};
for(const id of ['practice','theory'])$(id).onscroll=remember;
$('sample').oninput=()=>{samples[lastTopic]=$('sample').value;$('answer').textContent=results[lastTopic]='Запусти изменённый пример.'};
$('original').onclick=()=>{
 $('sample').value=samples[lastTopic]=chapters[lastTopic][3];
 $('answer').textContent=results[lastTopic]=chapters[lastTopic][4]
};
function finishTrial(text){
 const index=trial;
 trial=null;clearTimeout(timeoutId);
 results[index]=text;
 if(lastTopic===index)$('answer').textContent=text;
 $('tryCode').textContent='▶ Запустить';
 $('sample').readOnly=$('original').disabled=false
}
$('tryCode').onclick=()=>{
 if(trial!==null){finishTrial('Остановлено');worker.terminate();boot();return}
 if(!runnable||busy){$('answer').textContent='Python занят. Повтори запуск через секунду.';return}
 trial=lastTopic;
 $('sample').readOnly=$('original').disabled=true;
 $('tryCode').textContent='■ Стоп';
 timeoutId=setTimeout(()=>$('tryCode').click(),7000);
 worker.postMessage({src:$('sample').value,check:false})
};
library.onclose=()=>{if(trial!==null)$('tryCode').click()};
function leaf(forward){
 const spread=$('spread');
 const lastBefore=lastTopic;
 spread.querySelectorAll('.leaf').forEach(e=>e.remove());
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
 const mobile=matchMedia('(max-width:800px)').matches;
 const sheet=document.createElement('div');
 sheet.className='leaf';
 sheet.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden';
 const page=document.createElement('div');
 page.style.cssText='height:100%;position:absolute;overflow:hidden;backface-visibility:hidden;width:'+(mobile?100:50)+'%;'+(forward?'right:0;transform-origin:left':'left:0;transform-origin:right');
 const copy=spread.cloneNode(true);
 copy.removeAttribute('id');copy.className='oldSpread';
 copy.style.cssText=spread.style.cssText+';position:absolute;top:0;height:100%;width:'+(mobile?100:200)+'%;'+(forward?'right:0':'left:0');
 for(const el of copy.querySelectorAll('[id]')){el.classList.add('copy-'+el.id);el.removeAttribute('id')}
 copy.inert=true;page.append(copy);sheet.append(page);
 return ()=>{
  spread.append(sheet);
  for(const id of ['practice','theory'])copy.querySelector('.copy-'+id).scrollTop=positions[lastBefore]?.[id==='practice'?1:0]||0;
  const turn=page.animate([{transform:'perspective(1400px) rotateY(0deg)'},{transform:'perspective(1400px) rotateY('+(forward?-90:90)+'deg)',filter:'brightness(.68)'}],{duration:330,easing:'ease-in-out'});
  turn.onfinish=()=>sheet.remove()
 }
}

function addReview(index){
 const cards=[
 ['print(3 + 4)','7','Сначала вычисляется выражение. Затем print показывает результат.'],
 ['print("3 + 4")','3 + 4','В кавычках записан обычный текст.'],
 ['a = 3\nb = a\na = 7\nprint(b)','3','Новое значение присвоено только a.'],
 ['print(9 - 4 - 2)','3','При равном приоритете вычитание выполняется слева направо.'],
 ['a, b = 2, 5\na, b = b, a\nprint(a)','5','Правая часть вычисляется до присваивания. Так можно поменять значения местами.'],
 ['a = 4\nb = a + 2\na = 8\nprint(b)','6','В b записан результат вычисления, он не пересчитывается автоматически.'],
 ['print(2 + 3 * 4)','14','Сначала умножение. Скобки в (2 + 3) * 4 изменят результат на 20.'],
 ['n = 5\nn += 3\nn *= 2\nprint(n)','16','После прибавления n равно 8. Удваивается новое значение.'],
 ['print(4 >= 4)','True','Равенство входит в границу.'],
 ['n = 5\nif n < 5:\n    print(1)\nprint(2)','2','Последняя строка вне блока. Она выполняется всегда.'],
 ['n = 0\nif n > 0:\n    print(1)\nelse:\n    print(2)','2','Ноль не больше нуля, поэтому сработает else.'],
 ['print("А")\nprint("Б")','А Б','Вызовы выполняются по порядку. Каждый выводит свою строку.'],
 ['print(3 > 2 and 2 > 2)','False','Для and нужны два истинных условия.'],
 ['n = 3\nwhile n > 0:\n    n -= 2\nprint(n)','-1','Проверка стоит перед шагом. После 1 получается −1, и цикл заканчивается.'],
 ['for i in range(2, 5):\n    print(i)','2 3 4','Правая граница не включается.'],
 ['for i in range(5, 0, -2):\n    print(i)','5 3 1','Шаг отрицательный. Следующее число уже меньше нуля.'],
 ['for i in range(4):\n    if i == 2:\n        break\n    print(i)','0 1','break завершает цикл до вывода двойки.'],
 ['for i in range(4):\n    if i == 2:\n        continue\n    print(i)','0 1 3','Пропускается только текущий шаг.']
 ]
 const [src,answer,why]=cards[index]
 const root=$('theory')
 root.insertAdjacentHTML('beforeend','<h3>Проверка по памяти</h3><p>Что появится на экране? Запиши строки вывода через пробел.</p><pre style="font:16px/1.5 monospace;white-space:pre-wrap;color:#362310;background:#75421514;padding:8px"></pre><form><input aria-label="Мой ответ" autocomplete="off" placeholder="Мой ответ" style="width:90%;padding:8px;font:16px Georgia;background:#ffefc9;color:#37240c;border:1px solid #885637"><button style="margin:8px 0;padding:7px 14px;background:#642738;color:#ffecbb;font:16px Georgia">Проверить</button><p aria-live="polite"></p></form>')
 const form=root.lastElementChild
 form.previousElementSibling.textContent=src
 form.onsubmit=e=>{
  e.preventDefault()
  const correct=form.elements[0].value.trim().replace(/\s+/g,' ')===answer
  form.lastElementChild.textContent=correct?'Верно! '+why:'Попробуй ещё раз. '+why
 }
}
