const trials=[]
// Входы второй проверки меняются, результат вычисляется эталонной программой.
function task(topic,title,text,inputs,answer,rule='',hint=''){
 const values={},alt={}
 for(const token of inputs.split(' ')){
 const [name,a,b]=token.split(':');values[name]=+a;alt[name]=+b
 }
 const start=Object.entries(values).map(([k,v])=>k+' = '+v+'\n').join('')
 const sample=answer.replaceAll('|','\n').replaceAll('~','    ')
 trials.push({topic,alt,rule,ref:start+sample})
 lessons.push([title,text,start,hint||'Сохрани исходные имена и порядок вывода. Проверь решение с другими числами.',sample,rule?'Здесь пригодится '+rule+'. Проверь отступы внутри блока.':'Результат должен зависеть от исходных переменных.'])
}
task(7,'Заточка','Кузнец подправил лезвие. Прибавлю bonus к weapon через += и выведу weapon.','weapon:15:12 bonus:5:4','weapon += bonus|print(weapon)','+=')
task(8,'След на коре','Мира уверена, что метку оставил человек. Если height выше, чем reach, я выведу "Зверь". Иначе — "Человек".','height:190:145 reach:145:145','if height > reach:|~print("Зверь")|else:|~print("Человек")','if','При равенстве человек ещё дотянется до метки.')
task(10,'Последний флакон','У лекаря один флакон. Если heat не ниже 38, выведу "Жар". Иначе, если pulse выше 100, выведу "Пульс". Если ни то ни другое — "Ждать".','heat:37:39 pulse:108:110','if heat >= 38:|~print("Жар")|else:|~if pulse > 100:|~~print("Пульс")|~else:|~~print("Ждать")','if','Когда верны оба условия, важнее первое. Вторую проверку можно вложить в else.')
task(10,'Паром в тумане','Паром уйдёт через light минут. По мосту идти bridge, вброд — ford. Если успею по мосту, выведу "Мост". Если успею только вброд — "Брод". Иначе — "Ночлег".','bridge:9:5 ford:4:3 light:5:5','if bridge <= light:|~print("Мост")|else:|~if ford <= light:|~~print("Брод")|~else:|~~print("Ночлег")','if','Время на дорогу может быть равно оставшемуся времени.')
task(7,'Сломанная цепь','Медведь рвёт цепь! Уменьшу links на lost через -= и выведу остаток.','links:8:12 lost:5:4','links -= lost|print(links)','-=')
task(7,'Капкан','Цепь дрогнула. Могу усилить пружину через *= 2, только если она выдержит. Если удвоенная force больше limit, оставлю всё как есть. Выведу итоговую force.','force:6:9 limit:12:15','if force * 2 <= limit:|~force *= 2|print(force)','*=','Проверю допустимую силу до изменения переменной.')
task(12,'Брешь','Выведу, могу ли ударить. Нужно, чтобы dist было не больше reach и stamina была положительной.','dist:2:1 reach:3:2 stamina:4:0','print(dist <= reach and stamina > 0)','and')
task(12,'Отступление','Опасность, если hp меньше 10 или rage не меньше 5. Выведу результат.','hp:14:11 rage:6:3','print(hp < 10 or rage >= 5)','or')
task(13,'Бурый медведь','Пока hp выше нуля, вычитаю из hp разность attack и armor. После каждого удара вывожу hp, даже если вышло меньше нуля.','hp:80:58 attack:32:28 armor:7:8','while hp > 0:|~hp -= attack - armor|~print(hp)','while','Печать внутри цикла показывает каждый удар.')
task(13,'Шаги за стеной','За стеной кто-то повторяет мой стук. Пока knock больше нуля, выведу "Тук" на отдельной строке и уменьшу knock на 1. После цикла выведу "Тишина".','knock:3:0','while knock > 0:|~print("Тук")|~knock -= 1|print("Тишина")','while','Тишина наступит и тогда, когда число ударов равно нулю.')
task(13,'Образец 17','Из журнала вырвана страница missing. Переберу номера от first до last включительно через while. Вместо потерянного номера выведу "Пропуск".','first:14:3 last:18:7 missing:17:3','while first <= last:|~if first == missing:|~~print("Пропуск")|~else:|~~print(first)|~first += 1','while','После проверки любой страницы нужно увеличить номер.')
task(13,'Ржавые замки','Каждый рывок уменьшает прочность lock на 3. Через while посчитаю число рывков до разрушения. Выведу только его.','lock:13:18','moves = 0|while lock > 0:|~lock -= 3|~moves += 1|print(moves)','while')
task(12,'Живой голос','Очищение возможно, если infection больше нуля и mana не меньше cost. Выведу результат.','infection:60:44 mana:10:1 cost:2:2','print(infection > 0 and mana >= cost)','and')
task(13,'Савелий','Пока заражение положительно и хватает маны, снижаю infection на 12 и mana на cost. В конце выведу infection и mana на разных строках.','infection:60:48 mana:10:4 cost:2:2','while infection > 0 and mana >= cost:|~infection -= 12|~mana -= cost|print(infection)|print(mana)','while')
task(14,'Каменный часовой','На груди часового печати. Выведу их номера от 1 до seals включительно через for.','seals:3:5','for i in range(1, seals + 1):|~print(i)','for')
task(14,'Тяжёлые шаги','Каждый шаг приближает стража на два метра. Для steps шагов выведу пройденные расстояния 2, 4 и далее по одному на строку.','steps:4:6','for i in range(1, steps + 1):|~print(i * 2)','for')
task(15,'Сколы','Выведу нечётные номера плит от 1 до end включительно через range с шагом 2.','end:9:12','for i in range(1, end + 1, 2):|~print(i)','range')
task(15,'Обратный отсчёт','Выведу номера от start до 1 в обратном порядке.','start:5:7','for i in range(start, 0, -1):|~print(i)','range')
task(14,'Разбитая броня','Нанесу hits ударов по damage. Через for выведу hp после каждого удара.','hp:65:60 hits:3:4 damage:22:15','for i in range(hits):|~hp -= damage|~print(hp)','for')
task(15,'Жетоны','Выведу каждое третье число от 3 до limit включительно.','limit:11:15','for i in range(3, limit + 1, 3):|~print(i)','range')
task(16,'Пропавший','Переберу номера с 1 до total включительно. На missing остановлюсь через break. Выведу лишь предшествующие номера.','total:12:8 missing:6:3','for i in range(1,total+1):|~if i == missing:|~~break|~print(i)','break')
task(17,'Чужой голос','Выведу все номера от 1 до voices, кроме fake. Пропущу его через continue.','voices:5:7 fake:3:1','for i in range(1,voices+1):|~if i == fake:|~~continue|~print(i)','continue')
task(16,'Подражатель','От 1 до limit ищу первый номер, кратный key. Выведу его и остановлюсь через break.','limit:12:8 key:4:3','for i in range(1,limit+1):|~if i % key == 0:|~~print(i)|~~break','break','Остаток от деления i % key равен нулю у кратных чисел.')
task(17,'Ложные цели','Пропущу чётные отражения через continue. Выведу остальные номера с 1 до count.','count:6:9','for i in range(1,count+1):|~if i % 2 == 0:|~~continue|~print(i)','continue')
task(14,'Кольцо дозорного','Через for восстановлю по 1 мане за каждый из ticks тактов. Выведу итоговую mana.','mana:10:4 ticks:5:8','for i in range(ticks):|~mana += 1|print(mana)','for')
task(12,'Ворота','Мне нужны кольцо и медальон. Выведу, оба ли предмета на месте. Единица означает наличие.','ring:1:0 medal:1:1','print(ring == 1 and medal == 1)','and')
task(13,'Подъём','Пока steps больше нуля, поднимаюсь по 4 ступени. Выведу число таких подъёмов, последний может быть короче.','steps:30:20','n = 0|while steps > 0:|~steps -= 4|~n += 1|print(n)','while')
task(14,'Сигнал бедствия','Башня silent не отвечает. Переберу номера от 1 до towers включительно. Для молчащей башни выведу "SOS", для каждой другой — её номер.','towers:6:8 silent:4:8','for i in range(1,towers+1):|~if i == silent:|~~print("SOS")|~else:|~~print(i)','for','Граница range не входит в последовательность.')
task(16,'Сломанный контур','Выведу номера узлов от 1 до nodes включительно, остановившись сразу после вывода broken.','nodes:48:10 broken:5:8','for i in range(1,nodes+1):|~print(i)|~if i == broken:|~~break','break')
task(9,'Перед боем','Если health меньше 20, прибавлю potion. Выведу итоговое здоровье.','health:14:22 potion:15:8','if health < 20:|~health += potion|print(health)','if')
task(14,'I · Щит Империи','Циклом for сниму все layers слоёв щита. После каждого выведу оставшееся число, включая ноль.','layers:4:6','for i in range(layers-1,-1,-1):|~print(i)','for')
task(13,'II · Стальной натиск','Пока hp выше 60, убавляю hp на 40 и mana на 3. После каждого удара выведу hp. В конце выведу mana.','hp:180:140 mana:15:12','while hp > 60:|~hp -= 40|~mana -= 3|~print(hp)|print(mana)','while')
task(16,'III · Последний приказ','Переберу источники 1–8. На номере core прерву цикл через break. До него каждый раз вычту 20 из hp. Выведу итоговое hp.','core:4:3 hp:60:40','for i in range(1,9):|~if i == core:|~~break|~hp -= 20|print(hp)','break')
for(const [name,title,body,code,out,why,question,answer,experiment] of [
['Логика','Как объединить условия?','and требует выполнения обоих условий. Для or достаточно хотя бы одного. not меняет истину на ложь и наоборот.','x = 5\nprint(x > 0 and x < 10)','True','Число 5 находится между границами.','Что изменит or?','Достаточно одной верной части.','Попробуй x = 12.'],
['while','Сколько раз повторять?','Перед каждым повторением Python проверяет условие после while. Тело цикла пишут после двоеточия с отступом. Если условие сразу ложно, тело пропускается.','n = 3\nwhile n > 0:\n    print(n)\n    n -= 1','3\n2\n1','Вычитание приближает n к нулю. Без него цикл не закончится. Кнопка «Стоп» прервёт выполнение.','Как получить ноль?','Измени условие на n >= 0.','Перенеси print после цикла, убрав отступ.'],
['for','Как пройти последовательность?','Переменная после for по очереди получает значения из последовательности после in. range(3) даёт 0, 1, 2.','for i in range(3):\n    print(i + 1)','1\n2\n3','К каждому номеру добавляется единица.','Сколько проходов у range(0)?','Ни одного.','Выведи квадраты через i * i.'],
['range','Как задать шаг?','range(начало, граница, шаг) начинает с первого числа и не включает границу. По умолчанию шаг равен 1. Нулевой шаг недопустим.','for i in range(6, 0, -2):\n    print(i)','6\n4\n2','Отрицательный шаг уменьшает значение.','Как включить 0?','Сдвинь границу до -1.','Получи числа 1, 3, 5.'],
['break','Как прервать цикл?','break немедленно завершает ближайший цикл. Код после него в теле цикла не выполняется.','for i in range(6):\n    if i == 3:\n        break\n    print(i)','0\n1\n2','Тройка не напечатана. Отступ задаёт принадлежность строки к блоку.','Как вывести тройку?','Перенеси print перед проверкой.','Замени условие на i > 4.'],
['continue','Как пропустить шаг?','continue сразу переходит к следующей итерации. Оператор % вычисляет остаток от деления. Чётные числа делятся на 2 без остатка.','for i in range(5):\n    if i % 2 == 0:\n        continue\n    print(i)','1\n3','Чётные числа пропускаются.','Как оставить только чётные?','Замени == на !=.','Попробуй деление на 3.']
]){
 chapters.push([name,title,body,code,out,why,question,answer]);extras.push(answer);experiments.push(experiment)
}

// Проверяем также редкие исходы и границы условий.
trials[2].extra=[{heat:37,pulse:100},{heat:38,pulse:99}]
trials[3].extra=[{bridge:8,ford:7,light:5},{bridge:7,ford:5,light:5}]
trials[6].extra=[{dist:4,reach:3,stamina:2}]
trials[7].extra=[{hp:9,rage:0},{hp:10,rage:4}]
trials[25].extra=[{ring:1,medal:0}]
trials[29].extra=[{health:20,potion:10}]

// Интерактивные бои используют те же номера уроков и темы книги.
function encounterTask(n,hp,hit,reply,text,ref,options={}){
 const t=trials[n],l=lessons[18+n]
 t.combat={hp:[hp],hit,reply:[reply],commands:['attack'],...options}
 t.ref=ref
 const note=['hp = '+hp,...Object.entries(options.inputs||{}).map(([k,v])=>k+' = '+v)].join(', ')
 l.splice(1,5,text,'# '+note+'\n','hp — здоровье противника. После моей команды оно обновится само.',ref,'Использую '+t.rule+'. '+note)
}
encounterTask(8,80,25,8,'У медведя 80 здоровья. Пока hp больше нуля, буду бить через attack(). Мой удар снимает 25, ответ — 8. Значение hp обновляется само.','while hp > 0:\n    attack()')
encounterTask(18,65,22,6,'У часового 65 здоровья. Нанесу hits ударов командой attack() через for. Мой урон 22, ответ 6.','for i in range(hits):\n    attack()',{inputs:{hits:3}})
encounterTask(23,30,10,5,'Переберу номера от 1 до count включительно. Чётные отражения пропущу через continue. По остальным ударю по порядку командой attack(i). Ответ снимает 5.','for i in range(1, count + 1):\n    if i % 2 == 0:\n        continue\n    attack(i)',{inputs:{count:6},targets:[1,3,5]})
encounterTask(30,4,1,0,'В щите layers слоёв. Сниму их циклом for, по одному за вызов attack().','for i in range(layers):\n    attack()',{inputs:{layers:4}})
encounterTask(31,180,20,9,'Пока hp врага выше 60, применю rune(). Руна снимает 40 и стоит 3 маны. Обычный attack() снимает 20. Ответ стоит мне 9 здоровья.','while hp > 60:\n    rune()',{floor:60,cost:3,rune:40,commands:['attack','rune']})
encounterTask(32,60,20,0,'Переберу узлы от 1 до 8. У ядра core остановлюсь через break. До него каждый узел отключу по порядку командой attack(i).','for i in range(1, 9):\n    if i == core:\n        break\n    attack(i)',{inputs:{core:4},targets:[1,2,3]})
