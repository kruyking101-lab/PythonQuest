// Биты от младшего к старшему — север, восток, юг, запад.
const locks={9:'Печати клетки',25:'Световой контур'}
const circuit=[10,14,12,4,4,5,3,13,5,3,12,5,3,10,9,1]
const rotateMask=m=>((m<<1)&15)|(m>>3)
function neighbors(i){return [i,i-3,i+3,i%3?i-1:-1,i%3<2?i+1:-1].filter(j=>j>=0&&j<9)}
function toggle(a,i){for(const j of neighbors(i))a[j]^=1}
function initialBoard(n){
 if(n===9){const a=Array(9).fill(0);[0,2,4,5,7].forEach(i=>toggle(a,i));return a}
 return circuit.map((m,i)=>[0,3,1,1,3,0,2,1,1,2,0,0,2,1,1,3][i]===0?m:turns(m,[0,3,1,1,3,0,2,1,1,2,0,0,2,1,1,3][i]))
}
function turns(m,k){while(k-->0)m=rotateMask(m);return m}
function powered(a){
 const depth=Array(16).fill(-1),q=[]
 if(a[0]&8){q.push(0);depth[0]=0}
 for(const i of q)for(let d=0;d<4;d++){
 const j=i+[-4,1,4,-1][d]
 if(d===1&&i%4===3||d===3&&i%4===0)continue
 if(depth[j]===-1&&(a[i]&(1<<d))&&(a[j]&(1<<((d+2)%4)))){depth[j]=depth[i]+1;q.push(j)}
 }
 return depth
}
let mechanism=null
function riddle(n){
 const data=route2.board?.n===n?route2.board:{n,a:initialBoard(n),history:[]}
 route2.board=data
 mechanism={data,last:-1,stamp:0,finish:0,focus:0,tip:-1}
 show(locks[n],n===9?'Надо погасить все печати. Нажатие меняет выбранную печать и её соседей по вертикали и горизонтали.':'Поворачиваю плитки по часовой стрелке. Свет входит слева в верхнюю плитку. Мне нужно запитать весь замок.','',[
 ['Отменить ход',()=>turnPuzzle(-1)],['Сначала',()=>turnPuzzle(-2)],['Подсказка',puzzleTip]])
 view.style.cursor='pointer';view.setAttribute('aria-label',locks[n]+'. Стрелки выбирают плитку, Enter активирует её.')
 window.scrollTo(0,0);refreshPuzzle()
}
function refreshPuzzle(){
 const {a,n,history}=mechanism.data
 $('moves').firstChild.disabled=!history.length
 $('task').textContent=(n===9?'Погашено '+a.filter(x=>!x).length+' / 9':'Свет '+powered(a).filter(x=>x>=0).length+' / 16')+' · Ходов '+history.length
 updateNotes();checkpoint(true)
}
function puzzleTip(){
 const p=mechanism,{n,a}=p.data
 if(n===9){
 for(let m=1;m<512;m++){
 const b=a.slice()
 for(let j=0;j<9;j++)if(m&(1<<j))toggle(b,j)
 if(!b.some(Boolean)){p.tip=Math.log2(m&-m);break}
 }
 }else p.tip=a.findIndex((v,i)=>circuit[i]!==v)
 $('task').textContent=n===9?'Попробую золотую печать. Повторное нажатие отменяет её действие.':'Начну с золотой плитки. Выводы на краю должны смотреть внутрь замка, кроме входа света.'
}
async function turnPuzzle(i){
 const p=mechanism
 if(!p||p.finish||scene!=='watch')return
 const b=p.data,n=b.n
 p.tip=-1;p.last=i;p.stamp=performance.now()
 if(i===-1){if(!b.history.length)return;b.a=b.history.pop()}
 else if(i===-2){b.a=initialBoard(n);b.history=[]}
 else{
 b.history.push(b.a.slice());if(b.history.length>150)b.history.shift()
 p.focus=i
 if(n===9)toggle(b.a,i);else b.a[i]=rotateMask(b.a[i])
 }
 refreshPuzzle()
 if(n===9?b.a.some(Boolean):powered(b.a).includes(-1))return
 p.finish=performance.now();animating=true;moves()
 $('task').textContent=n===9?'Засов отходит. Путь к Савелию открыт.':'Цепь замкнулась. Ворота открываются.'
 await wait(1550)
 animating=false;mechanism=null;route2.board=null;route2.locks.push(n)
 view.setAttribute('aria-label','Игровая сцена');go(n,true)
}
function drawMechanism(ms){
 const p=mechanism,{n,a}=p.data,k=n===9?3:4,s=704/k
 const depth=n===25?powered(a):null,age=ms-p.stamp
 const exit=p.finish?ease((ms-p.finish-530)/830):0
 g.save();g.translate(768,507-990*exit)
 g.fillStyle='#080d17';g.shadowColor='#03040a';g.shadowBlur=42
 g.fillRect(-384,-384,768,768);g.shadowBlur=0
 function rim(x,y,w,h,c,l){g.strokeStyle=c;g.lineWidth=l;g.strokeRect(x,y,w,h)}
 rim(-380,-380,760,760,'#58381e',16);rim(-376,-376,752,752,'#e5b572',5);rim(-357,-357,714,714,'#926639',4)
 for(const px of [-365,365])for(const py of [-365,365]){
 g.fillStyle='#13131b';g.beginPath();g.arc(px,py,15,0,7);g.fill()
 g.fillStyle='#d5ae66';g.beginPath();g.arc(px-2,py-2,9,0,7);g.fill()
 }
 if(depth){
 g.shadowBlur=21;g.shadowColor=g.fillStyle='#62fffc';g.fillRect(-450,-272,112,16);g.shadowBlur=0
 }
 for(let i=0;i<a.length;i++){
 g.save();g.translate((i%k-(k-1)/2)*s,(Math.floor(i/k)-(k-1)/2)*s)
 const lit=depth?depth[i]>=0:!!a[i],color=lit?'#85fffb':'#88735c'
 const steel=g.createLinearGradient(0,-s/2,0,s/2)
 steel.addColorStop(0,'#444a55');steel.addColorStop(.52,'#202632');steel.addColorStop(1,'#11141c')
 g.fillStyle=steel;g.fillRect(-s/2+5,-s/2+5,s-10,s-10)
 rim(-s/2+6,-s/2+6,s-12,s-12,p.tip===i?'#ffcd56':document.activeElement===view&&p.focus===i?'#e1e9fa':'#58606a',p.tip===i?10:4)
 if(!depth){
 const brass=g.createRadialGradient(0,0,67,0,0,97)
 brass.addColorStop(0,'#1b1c28');brass.addColorStop(.59,'#5e4529');brass.addColorStop(.89,'#cfad6d');brass.addColorStop(1,'#0e111b')
 g.fillStyle=brass;g.beginPath();g.arc(0,0,97,0,7);g.fill()
 }
 if(depth&&p.last===i)g.rotate(-Math.PI*.5*(1-ease(age/240)))
 g.strokeStyle=color;g.lineCap='round';g.lineJoin='round';g.lineWidth=depth?15:11
 if(lit){g.shadowColor='#08e6ff';g.shadowBlur=16+6*Math.sin(ms*.006-i)}
 if(depth){
 for(let j=0;j<4;j++){
 if(a[i]&(1<<j)){
 g.beginPath();g.moveTo(0,0);g.lineTo(0,-s/2);g.stroke()
 if(lit){g.fillStyle='white';g.beginPath();g.arc(0,-((ms*.09-depth[i]*24+900)%88),5,0,7);g.fill()}
 }
 g.rotate(Math.PI/2)
 }
 g.fillStyle=lit?'#f0ffff':'#b79262';g.rotate(Math.PI/4);g.fillRect(-15,-15,30,30)
 }else{
 g.beginPath();g.arc(0,0,84,0,7);g.stroke()
 g.stroke(new Path2D('M0 -61 L34 -12 L0 33 L-34 -12 Z M0 33 V63 M-48 18 L0 52 L48 18'))
 if(p.last>=0&&neighbors(p.last).includes(i)){
 const u=clamp((age-(p.last===i?0:100))/430)
 g.globalAlpha=1-u;g.strokeStyle='#ffdc8c';g.beginPath();g.arc(0,0,12+97*u,0,7);g.stroke()
 }
 }
 g.restore()
 }
 g.restore()
}
view.addEventListener('click',e=>{
 if(!mechanism||scene!=='watch')return
 const k=mechanism.data.n===9?3:4,r=view.getBoundingClientRect()
 const x=Math.floor(((e.clientX-r.left)*1536/r.width-416)*k/704),y=Math.floor(((e.clientY-r.top)*1024/r.height-155)*k/704)
 if(x>=0&&x<k&&y>=0&&y<k)turnPuzzle(y*k+x)
})
view.addEventListener('keydown',e=>{
 const p=mechanism;if(!p||scene!=='watch')return
 const k=p.data.n===9?3:4,d={ArrowRight:1,ArrowLeft:-1,ArrowDown:k,ArrowUp:-k}[e.key]
 if(d)p.focus=(p.focus+d+k*k)%(k*k)
 else if(e.key==='Enter'||e.key===' ')turnPuzzle(p.focus)
 else return
 e.preventDefault()
})
// Улики можно собрать в любом порядке. В журнале остаётся запись.
const clues=[
 ['Следы','road','Мира','Видишь, как глубоко вдавлены каблуки? К лесопилке шли налегке, обратно несли тяжёлый груз.'],
 ['Клеймо','forge','Кузнец','На обломке цепи — моя зарубка. Я делал эти цепи для клеток. На прошлой неделе их забрал человек в сером.'],
 ['Постоялец','inn','Хозяин таверны','Серый плащ? Расплатился имперской монетой. Попросил не будить его до заката. В комнате я нашёл схему замка.']
]
function evidence(){
 const known=route2.clues??=[]
 if(known.length===3){
 route2.hub=false;room='study'
 return talk([['Странница','Он вывозил из клеток что-то тяжёлое по ночам. На схеме отмечен вход света в башню. Сохраню её в журнале.','На площадь']],hub)
 }
 const choices=[]
 clues.forEach(([label,where,who,line],i)=>{
 if(known.includes(i))return
 choices.push([label,()=>{
 room=where;route2.hub=false
 talk([[who,line,'Записать']],()=>{known.push(i);hub();evidence()})
 }])
 })
 show('Ночной гость','Кто заказал цепи на лесопилку? Могу проверить следы и расспросить местных.','Улики '+known.length+' / 3',[...choices,['Позже',hub]])
 route2.hub=false
}
const fieldNotes=document.createElement('section')
fieldNotes.id='fieldNotes'
const sidePanel=document.querySelector('aside.frame')
sidePanel.append(fieldNotes)
function updateNotes(){
 sidePanel.classList.toggle('mechanical',!!mechanism&&scene==='watch')
 if(!mechanism||scene!=='watch')return
 const {n,a,history}=mechanism.data,cell=n===9
 const lit=cell?a.filter(x=>!x).length:powered(a).filter(x=>x>=0).length
 const clues=route2.clues||[]
 fieldNotes.innerHTML='<small>ДНЕВНИК СТРАННИЦЫ</small><h2>'+locks[n]+'</h2><p>'+
 (cell?'На дверце нет замочной скважины. Под пылью — девять знаков. Стоит коснуться одного, как вспыхивают соседние.':'От кольца тянется нить света. Она обрывается там, где каналы соседних плиток не совпадают.')+
 '</p><div class="meter"></div><strong>'+(cell?'Погашено печатей':'Плиток под током')+' · '+lit+' из '+a.length+'</strong><h3>Наблюдение</h3><p>'+
 (cell?'Угловая печать меняет три знака, центральная — пять. Если нажать дважды на одно место, всё вернётся в исходное состояние.':'Каждое нажатие поворачивает плитку на четверть оборота. Свет входит через левый край верхнего ряда. Начну с тупиков и углов.')+
 '</p><h3>'+(clues.length===3?'Ночной гость · улика':'След последнего хода')+'</h3><p>'+
 (clues.length===3?(cell?'На обломке цепи — клеймо деревенского кузнеца. Похоже, я нашла клетки из его рассказа.':'На схеме из таверны первая плитка лежит горизонтально. Под ней короткий канал смотрит вниз.'):(mechanism.last<0?'Пока ни одного нового следа.':'Ряд '+(1+Math.floor(mechanism.last/Math.sqrt(a.length)))+' · место '+(1+mechanism.last%Math.sqrt(a.length))))+
 '</p><small>ХОДОВ · '+history.length+'</small>'
 const meter=fieldNotes.querySelector('.meter')
 for(let j=0;j<a.length;j++)meter.appendChild(document.createElement('i')).className=j<lit?'full':''
}
