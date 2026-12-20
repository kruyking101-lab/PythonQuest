const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
let lively=true
try{lively=localStorage.getItem('shadow.ambient')!=='off'}catch{}
const airSwitch=document.createElement('button')
airSwitch.id='airSwitch';function airLabel(){airSwitch.textContent='Живой фон · '+(lively?'вкл':'выкл')}
airSwitch.onclick=()=>{lively=!lively;airLabel();try{localStorage.setItem('shadow.ambient',lively?'on':'off')}catch{}}
airLabel();$('resume').after(airSwitch)
function atmosphere(ms,key){
 if(!lively||reducedMotion.matches)return
 const t=ms/1000,s=Math.sin
 g.save()
 function glow(x,y,r,color){
 const light=g.createRadialGradient(x,y,0,x,y,r)
 light.addColorStop(0,color);light.addColorStop(1,'transparent')
 g.fillStyle=light;g.fillRect(x-r,y-r,2*r,2*r)
 }
 function fire(x,y,size){
 const f=1+.09*s(12*t+x)+.06*s(19*t)
 glow(x,y,size*f,'#ff912f69')
 for(let i=0;i<13;i++){
 const u=(t*(.33+i%4*.11)+i*.713)%1
 g.globalAlpha=1-u;g.fillStyle='#ffcb70'
 g.fillRect(x+size*(.15*s(i*19)+.13*u*s(i+t*2)),y-size*u*.96,3,5)
 }
 g.globalAlpha=1
 }
 function dust(count,color,rise){
 for(let i=0;i<count;i++){
 const x=(i*769.37+50*s(i+t*.42)+1550)%1536,y=(i*139.1+1024-(t*rise*(1+i%3*.45))%1024)%1024
 g.globalAlpha=.4+.36*s(i*16+t*1.6);g.fillStyle=color
 const w=2+i%4;g.fillRect(x,y,w,w)
 }
 g.globalAlpha=1
 }
 function smoke(x,y){
 for(let i=0;i<8;i++){
 const u=(i/8+t*.14)%1
 g.globalAlpha=.6*(1-u);glow(x+u*94+12*s(t+u*7),y-u*223,28+u*61,'#bfdaed77')
 }
 g.globalAlpha=1
 }
 function mist(){
 for(let i=0;i<5;i++){
 g.save();g.translate((i*513+t*31)%2510-490,675+46*s(i*8+t*.24));g.scale(1,.17)
 glow(0,0,490,'#a8def428');g.restore()
 }
 }
 if(['square','tower','gate','fort','hub'].includes(key)){
 g.strokeStyle='#b9dbfb52';g.lineWidth=2;g.beginPath()
 for(let i=0;i<105;i++){
 const y=(i*157+t*(670+i%7*80))%1100
 const x=(i*971+1840-y*.14)%1680
 g.moveTo(x,y);g.lineTo(x-4,y+27)
 }
 g.stroke()
 for(let i=0;i<16;i++){
 const u=(i*.671+t*1.5)%1
 g.strokeStyle='rgba(155,213,255,'+(.34-.33*u)+')';g.beginPath();g.ellipse(i*269%1536,840+i*63%180,1+26*u,1+6*u,0,0,7);g.stroke()
 }
 }
 if(key==='square'){smoke(1010,148);glow(764,405,190+12*s(4*t),'#ffb34e39')}
 if(key==='forge')fire(556,497,206)
 if(key==='lodge'){fire(131,670,131);fire(913,702,46)}
 if(key==='mill'){
  g.save();g.strokeStyle='#a1e2ff88';g.lineWidth=3
  for(const [x,y,w,h] of [[292,390,41,98],[170,466,62,107],[173,572,119,70],[238,641,169,61]]){
   for(let i=0;i<18;i++){
    const u=(i*.349+t*1.6)%1,dx=x+w*.48*s(i*8)
    g.beginPath();g.moveTo(dx,y+u*h);g.lineTo(dx-2,y+u*h+11);g.stroke()
    g.fillStyle='#b8e3fc88';g.fillRect(dx+6*s(u*8),y+h-17*s(u*Math.PI),4,3)
   }
  }
  g.restore()
 }
 if(key==='cell'){fire(147,260,83);fire(625,401,62)}
 if(key==='hall'){fire(114,609,91);fire(411,632,69);fire(1147,632,68)}
 if(key==='gate'){fire(375,386,98);fire(1161,386,98)}
 if(['study','inn','clinic','cell','lodge','forge'].includes(key))dust(42,'#ffe5a0',10)
 if(['road','forest','web','bridge','mill','fort','trail'].includes(key)){mist();dust(28,'#b2f6f7',18)}
 if(key==='bridge'){
 fire(1314,712,90)
 g.fillStyle='#a1edff70'
 for(let i=0;i<35;i++){
 const u=(t*.42+i*.61)%1
 g.fillRect(716+132*s(i*45)+u*50,674+112*u,5+18*u,2)
 }
 }
 if(key==='trail')smoke(1254,238)
 if(key==='hall'||key==='end'||key==='tower'){
 dust(57,'#58eeff',37);glow(768,403,295+60*s(t*2),'#47cfff40')
 }
 g.restore()
}
