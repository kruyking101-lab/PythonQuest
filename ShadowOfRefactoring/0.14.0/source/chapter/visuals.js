const visuals=(()=>{
let pics,weapon=1,mode=0,walk
const pi=Math.PI,smooth=ease
function speed(fast){return fast?395:235}
function sheath(x,y,angle){
 const sword=weapon===2,L=sword?172:92
 g.save();g.translate(x,y);g.rotate(angle)
 if(!sword)g.scale(.83,.83)
 const brass=g.createLinearGradient(-10,0,10,0)
 for(const [p,c] of [[0,'#38201a'],[.22,'#b17b42'],[.44,'#f4cf88'],[.67,'#86502e'],[1,'#28171a']])brass.addColorStop(p,c)
 const leather=g.createLinearGradient(-11,0,11,0)
 for(const [p,c] of [[0,'#21161a'],[.3,'#72422c'],[.7,'#4e2a20'],[1,'#211419']])leather.addColorStop(p,c)
 function part(points,fill){
  g.beginPath();for(const pt of points)g.lineTo(...pt);g.closePath()
  g.fillStyle=fill;g.fill();g.lineWidth=1.65;g.strokeStyle='#201419';g.stroke()
 }
 const band=(w,y,h,c)=>part([[-w,y],[w,y],[w,y+h],[-w,y+h]],c)
 part([[-11,0],[11,0],[7,L-14],[0,L],[-7,L-14]],leather)
 g.setLineDash([3,4]);g.strokeStyle='#b8804a';g.lineWidth=1;g.beginPath();g.moveTo(-7,9);g.lineTo(-4,L-19);g.stroke();g.setLineDash([])
 part([[-8,L-19],[8,L-19],[7,L-10],[0,L+1],[-7,L-10]],brass)
 band(11,0,7,brass);band(11,22,9,leather);band(10,33,4,brass)
 band(5,-45,43,leather)
 for(let j=-41;j<-6;j+=6){g.strokeStyle='#a16e45';g.beginPath();g.moveTo(-4,j);g.lineTo(4,j+3);g.stroke()}
 band(7,-49,8,brass)
 const w=sword?21:14
 part([[-w,-3],[-7,-8],[7,-8],[w,-3],[w,1],[6,-2],[-6,-2],[-w,1]],brass)
 g.restore()
}
function restoreArm(img,path){
 g.save();g.clip(new Path2D(path));g.drawImage(img,0,0);g.restore()
}
function restGear(a){
 sheath(305,327,.31)
 g.save();g.translate(201,59);g.scale(.42,.42)
 restoreArm(a,'M128 581L183 581L181 683L194 723L180 784L127 780Z')
 g.restore()
}
const armMasks=[
 'M101 149L143 159L111 222L100 267L68 270L58 237Z',
 'M99 148L138 154L113 213L112 267L74 267L71 231Z',
 'M113 162L150 165L152 207L154 264L126 267L129 226Z',
 'M161 146L245 193L245 230L176 198Z',
 'M167 160L250 199L249 230L180 196Z',
 'M154 155L245 190L243 224L157 191Z',
 'M134 157L168 159L195 232L195 254L169 253Z',
 'M165 145L252 185L250 213L166 184Z'
]
function travel(t,fast){
 const cycle=t/(fast?.60:.80)%1, i=Math.floor(cycle*8),phase=cycle*2*Math.PI
 const feet=[434,436,433,436,436,436,434,436][i]
 const hip=[151,145,144,141,146,150,146,141][i]
 const lift=fast?Math.max(0,-Math.cos(phase*2))*13:0
 g.save();g.translate(305+4*Math.sin(phase*2),581-lift)
 g.scale(1.12,1.12);g.translate(-hip,-feet)
 if(fast){g.translate(hip,feet);g.rotate(.098);g.translate(-hip,-feet)}
 // Низ фиксируем на опорной ноге, верх переносит вес с задержкой.
 const waist=211
 g.drawImage(walk[i],0,waist,294,436-waist,0,waist,294,436-waist)
 g.save();g.translate(hip,waist)
 g.transform(1,0,.023*Math.sin(phase-.45),1+.011*Math.sin(2*phase),0,0)
 g.drawImage(walk[i],0,0,294,waist, -hip,-waist,294,waist)
 g.restore()
 sheath(hip+9,211,(fast?.88:.73)+.075*Math.sin(phase-.65)+.035*Math.sin(2*phase-.5))
 restoreArm(walk[i],armMasks[i])
 g.restore()
}

function blade(x,y,angle,scale=1,wrist=null){
 g.save();g.translate(x,y);g.scale(scale,scale);g.rotate(angle)
 const sword=weapon===2,L=sword?99:52,w=sword?4.8:4
 const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)}
 if(wrist!==null){
  rect(-16,-3,29,6,'#21151a')
  rect(-15,-2,26,3,'#70422d')
  for(let a=-14;a<11;a+=3)rect(a,-2,1,4,'#321d14')
  rect(-18,-4,5,8,'#21151a');rect(-17,-3,3,6,'#bb8850');rect(-17,-3,2,2,'#ffe3a1')
 }
 if(sword||wrist!==null||mode===3||mode===1||mode===6){
  g.save()
  if(mode===3){g.shadowColor='#00dfff';g.shadowBlur=19}
  polygon(g,'#211924',[[11,-w-1],[L-19,-w],[L+1,0],[L-19,w],[11,w+1]])
  polygon(g,mode===3?'#bcffff':'#c1cad1',[[12,-w],[L-19,1-w],[L,0],[12,0]])
  polygon(g,mode===3?'#1bd0ed':'#687384',[[12,0],[L,0],[L-19,w-1],[12,w]])
  polygon(g,'#fff4df',[[13,-w],[L-19,1-w],[L,0],[L-20,2-w],[13,2-w]])
  polygon(g,'#ffffffaa',[[13,0],[L-3,0],[13,1.2]])
  g.restore()
  const h=sword?11:6
  rect(8,-h,5,h*2,'#241820');rect(9,1-h,3,h*2-2,'#86502f');rect(10,1-h,1,h*2-3,'#e1b567')
  rect(9,1-h,3,2,'#ffdd90')
 }
 if(wrist!==null){
  g.rotate(wrist-angle)
  // Ладонь поверх обмотки, запястье совпадает с предплечьем.
  polygon(g,'#321a15',[[-7,-8],[5,-8],[10,-3],[8,6],[3,9],[-6,8],[-9,4]])
  polygon(g,'#cb8257',[[-6,-9],[3,-9],[8,-4],[7,4],[2,7],[-6,5],[-7,-1]])
  for(let i=0;i<4;i++){const k=-7+i*3.5,v=2-Math.abs(i-1);rect(k,v,3,5,'#85442b');rect(k,v,2.6,3.5,'#e19966')}
  polygon(g,'#a05635',[[3,-5],[9,-2],[8,5],[5,3]])
  polygon(g,'#f2ac75',[[2,-6],[8,-3],[8,2],[6,1]])
 }
 g.restore()
}
const hands=[[182,148,-.10],[510,174,2.48],[868,177,2.36],[1323,174,.5],[293,414,-.46],[538,406,.58],[890,418,.44],[1349,498,.052]]
function cut(n,x,y,w,h,neutral=false){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const a=c.getContext('2d');a.drawImage(pics[n],-x,-y)
 const p=a.getImageData(0,0,w,h),d=p.data
 let l=w,r=0,b=0,t=h
 for(let k=0;k<d.length;k+=4){
 const R=d[k],G=d[k+1],B=d[k+2],X=k/4%w,Y=Math.floor(k/4/w)
 if(neutral?R>144&&B>125&&Math.abs(R-B)<39&&Math.abs(G-B)<20:G>Math.max(R,B)+28){d[k+3]=0;continue}
 if(!neutral)d[k+1]=Math.min(G,Math.max(R,B)+9)
 if(d[k+3]>100){l=Math.min(l,X);r=Math.max(r,X);b=Math.max(b,Y);t=Math.min(t,Y)}
 }
 a.putImageData(p,0,0)
 if(neutral||n===2&&x===0&&y===0)origins.push([x+l,y+t]);
 const out=document.createElement('canvas');out.width=r-l+1;out.height=b-t+1;out.getContext('2d').drawImage(c,-l,-t);return out
}
function sprite(im,x,y,h,shadow=true){
 const w=im.width*h/im.height
 if(shadow){g.fillStyle='#02061280';g.beginPath();g.ellipse(x,y,w*.41,10,0,0,pi*2);g.fill()}
 g.drawImage(im,x-w/2,y-h,w,h)
}
function sparks(x,y,t,color){
 if(t<0||t>1)return
 g.save();g.globalAlpha=1-t;g.fillStyle=g.shadowColor=color;g.shadowBlur=12
 for(let k=0;k<38;k++){let d=t*(55+k%7*22);g.fillRect(x+d*Math.cos(2.4*k),y+d*Math.sin(2.4*k)+90*t*t,5,4)}
 g.restore()
}
let foes,hero,smith,folk
const faces=[[233,38,243,55],[242,123,264,146],[584,94,595,129],[974,119,995,155],[1357,98,1379,123]]
const tau2=4*pi,origins=[]
function load(){pics=imgs.slice(12);watchLoad(cut);walk=frames;
 const cells=(n,w,h)=>Array.from({length:(w.length-1)*(h.length-1)},(_,i)=>{const x=i%(w.length-1),y=Math.floor(i/(w.length-1));return cut(n,w[x],h[y],w[x+1]-w[x],h[y+1]-h[y])})
 foes=cells(0,[0,358,747,1076,1448],[0,358,731,1086])
 hero=cells(1,[0,384,768,1152,1536],[0,512,1024])
 smith=cells(2,[0,442,889,1330,1774],[0,444,887])
 folk=[smith[0],cut(5,0,0,398,907,true),cut(5,406,0,326,907,true),cut(5,735,0,414,907,true),cut(5,1160,0,376,907,true)]
}
function npc(i,t,onStage,speaking,position=1030){
 const im=folk[i],h=location()===3?304:464,x=location()===3?539:position
 const pulse=(speaking?3:1.5)*Math.sin(t*tau2),w=h*im.width/im.height,base=866
 if(onStage){
 g.save();g.translate(2*x,0);g.scale(-1,1)
 const mid=Math.floor(im.height*.53)
 g.fillStyle='#0006';g.beginPath();g.ellipse(x,base,w*.38,9,0,0,7);g.fill()
 g.drawImage(im,0,mid,im.width,im.height-mid,x-w/2,base-h+h*mid/im.height,w,h*(1-mid/im.height))
 const pivot=base-h+h*mid/im.height
 g.translate(x,pivot)
 const sway=[.009,.013,.018,.007,.006][i]
 g.transform(1,0,sway*Math.sin(2*pi*t)+(speaking?.009:0),1,0,0)
 g.drawImage(im,0,0,im.width,mid,-w/2,-h*mid/im.height-pulse,w,h*mid/im.height+pulse)
 g.restore()
 }
 if(!speaking)return
 if(i===3)return
 face.save();face.clearRect(0,0,336,412)
 const [ex,ey,mx,my]=faces[i],z=i?2.12:3.05
 face.translate(162,154+pulse*1.8);face.rotate(.023*Math.sin(t*12));face.scale(-z,z)
 const [ox,oy]=origins[i];face.translate(-ex,-ey);face.drawImage(im,ox,oy)
 const blink=Math.abs(t-.68)<.025
 if(blink){face.fillStyle='#ba8059';face.fillRect(ex-6,ey-3,13,6);face.fillStyle='#42261e';face.fillRect(ex-6,ey+1,13,1.5)}
 face.restore()
}
function enemy(ms,i,x,age,counter,leap,hp){
 const sp=stage===10,boss=stage>=13,kind=sp?2:boss?0:1
 const rush=Math.sin(pi*clamp((ms-dodgeAt)/1100))
 const dead=age>=1280&&!hp, hurt=age>=1280&&age<1600&&hp<previousHP(i)
 const f=dead&&age>1530?3:hurt?2:counter>.18||rush>.2||leap>.35?1:0
 const t=counter*.46,item=dead?2:0
 x-=rush*470
 const y=566-(dead?0:sp?65+18*Math.sin(ms*.005+i)-counter*60:leap*56+counter*24)
 g.save()
 const im=foes[kind*4+f],scale=(boss?1.24:sp?.79:.97)
 const h=im.height*scale
 if(sp&&!dead){g.strokeStyle='#c4eaff';g.lineWidth=2;g.beginPath();g.moveTo(710+i*340,-140);g.lineTo(x,y-h*.69);g.stroke()}
 sprite(im,x,y,h)
 const w=im.width*scale
 g.save()
 if(sp&&f===1&&item===0){
 const bite=smooth((t-.30)/.15)-smooth((t-.49)/.07)
 g.translate(x-w*.25,y-h*.48)
 for(const d of [-1,1]){
 g.save();g.translate(10*d,0);g.rotate(.12+bite*(.94+d*.26))
 const fang=new Path2D('M-6 0 Q-12 26 6 47 Q2 23 8 0 Z')
 g.fillStyle='#d7b887';g.strokeStyle='#331f20';g.lineWidth=2;g.fill(fang);g.stroke(fang);g.restore()
 }
 }
 g.restore();g.restore()
}
function arm(index,x,y){
 mode=stage===15?3:2
 const [hx,hy,angle]=hands[index]
 blade(x-192+hx%384,y-feet[index]+hy,angle)
}
function trail(player,x,t,moving,stepTime){
 g.save();g.translate(x-305,285)
 if(moving)travel(stepTime,scene==='road')
 else {g.drawImage(player,201,59,210,533);restGear(player)}
 g.restore()
}
function drawWeapon(ms){
 if(strike){drawAt=-5000;return false}
 if(library.open&&ms-drawAt<1050){drawAt=ms;return false}
 const t=(ms-drawAt)/1050
 if(t<0||t>=1)return false
 const k=t<.18?0:t<.39?1:t<.62?2:3
 sprite(hero[(2-weapon)*4+k],255+[0,3,12,49][k],572,363)
 return true
}
function backdrop(n){
 if(n===11)return tile(g,17,0);const im=pics[n],w=1024*im.width/im.height
 if(n===12)g.drawImage(im,0,0,1536,1024)
 else g.drawImage(im,(1536-w)/2,0,w,1024)
}
function location(){
 if(scene==='town')return smithVisit?7:['Площадь','Глава I завершена'].includes($('mission').textContent)?12:14
 if(scene!=='hunt')return -1
 if(place==='bridge'||stage>=13)return 9
 if(place==='cabin')return 11
 if(stage===11||stage===12)return stage===12||performance.now()-treeAt>620&&treeAt>0?3:10
 return stage===10?8:-1
}
function village(ms){
 const forge=$('moves').firstChild?.textContent==='В кузницу'
 const x=forge?254:729,y=forge?563:519
 g.save()
 g.fillStyle='#10141cec';g.strokeStyle='#dcb16a';g.lineWidth=4
 g.beginPath();g.roundRect(x-158,y-158,316,78,12);g.fill();g.stroke()
 g.fillStyle='#ffdf9b';g.font='bold 51px Georgia';g.textAlign='center'
 g.fillText(forge?'В кузницу':'Площадь',x,y-103)
 g.translate(x,y-46+5*Math.sin(ms*.004));g.rotate(Math.PI/4)
 g.shadowBlur=22;g.shadowColor='#40efff';g.fillStyle='#11a9bb'
 g.fillRect(-18,-18,36,36);g.strokeRect(-18,-18,36,36)
 g.restore()
}
function story(ms){
 const title=$('mission').textContent
 if(title==='Возница')tile(face,16,2,336,412,2);const map=location()===12
 if(map)village(ms)
 if(scene==='gate'){
 const guard=pose(actors[2],ms/1000)
 g.save();g.translate(1020,866);g.scale(-1,1);sprite(guard,0,0,481);g.restore()
 if(title==='Стражник'){
 face.save();face.clearRect(0,0,336,412);face.translate(336,0);face.scale(-1,1)
 face.drawImage(guard,48,0,86,105,0,0,336,412);face.restore()
 }
 }
 const i=['Кузнец','Мира','Лука','Возница','Старейшина'].indexOf(title)
 const bound=title==='Голос из паутины'
 if(!walking&&!foesActive()&&!bound){
 const companion=location()===14?4:map?i:smithVisit?0:place==='cabin'?3:place==='bridge'?1:scene==='hunt'&&stage>=10&&stage<=12?2:i
 if(location()===14&&!shard)npc(0,(ms/4300+.3)%1,true,i===0,1280)
 if(companion>=0)npc(companion,(ms/(3400+companion*230)+.17*companion)%1,!map,i===companion)
 }
 if(bound){
 g.save();g.translate(2060,0);g.scale(-1,1);sprite(smith[1],1030,866,464);g.restore()
 npc(2,ms%3600/3600,false,true)
 }
 if(title==='Лука'&&stage===10)sparks(1030,600,(ms-freeAt)/660,'#fff')
 g.save();g.translate(0,82);g.scale(1.42,1.42)
 if(stage===11&&treeAt){
 const u=(ms-treeAt)/620
 if(u<1){g.beginPath();g.moveTo(700,110);g.lineTo(700-u*420,110+u*420);g.strokeStyle='#acffff';g.lineWidth=10;g.shadowBlur=30;g.shadowColor='cyan';g.stroke()}
 sparks(520,393,u-1,'#78ffff')
 }
 g.restore()
}
function inventory(){
 journal();const box=$('pack');box.replaceChildren()
 if(scene==='watch'){const info=document.createElement('p');info.textContent='Улики · '+(route2.clues||[]).length+'/3'+(route2.index>=25?' • Кольцо дозорного':'')+(route2.index>13?' • Савелий спасён':'');box.append(info)}
 const labels=['Походный нож · +8','Меч кузнеца · +15','Зелье · +15 здоровья','Зелье маны','Жилет','Штаны','Сапоги','Осколок Скверны','Походная сумка']
 const ids=[8,0,4,5,6]
 if(scene==='watch'&&route2.jobs.includes(0))labels[1]='Стальной меч · +20';if(weapon===2||stage>=9&&scene==="hunt")ids.splice(1,0,1)
 if(place==='cabin')ids.push(3)
 if((place==='bridge'||place==='cabin')&&potions)ids.push(2)
 if(shard)ids.push(7)
 for(const id of ids){
 const row=document.createElement('div'),icon=document.createElement('canvas')
 icon.width=icon.height=80
 icon.getContext('2d').drawImage(pics[4],id%3*418,Math.floor(id/3)*418,418,418,0,0,80,80)
 row.append(icon,labels[id]+(id===weapon-1?' • экипировано':''))
 if(id<2&&id!==weapon-1&&[9,10].includes(stage)&&!done&&!animating&&!busy){
 const b=document.createElement('button');b.textContent='Взять';b.onclick=()=>changeWeapon(id+1);row.append(b)
 }
 box.append(row)
 }
}
return {sprite,npc,current:()=>weapon,load,enemy,trail,story,location,backdrop,arm,drawWeapon,inventory,equip:n=>weapon=n}
})()
let drawAt=-5000,treeAt=0,freeAt=0,smithVisit=false,place='',shard=false
function resetJourney(){mechanism=null;
 visuals.equip(1);smithVisit=shard=false;dodgeAt=-5000;potions=0;place='';treeAt=0;drawAt=-5000
}

function foesActive(){return foes.length>0}
function enterForge(e){
 const button=$('moves').firstChild
 if(visuals.location()!==12||scene!=='town'||smithVisit||button?.textContent!=='В кузницу')return
 if(e.type==='keydown'&&e.key!=='Enter')return
 if(e.type==='click'){
 const r=view.getBoundingClientRect(),x=(e.clientX-r.left)*1536/r.width,y=(e.clientY-r.top)*1024/r.height
 if(x>485||y<340||y>725)return
 }
 button.click()
}
view.addEventListener('click',enterForge)
view.addEventListener('keydown',enterForge)

function previousHP(i){return strike?.before[i]??foes[i]}
