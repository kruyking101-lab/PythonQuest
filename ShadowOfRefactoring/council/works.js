// Ремонт рисуется в координатах исходной панорамы, в том числе при приближении.
const variants=new Map();
function timber(g,x,y,w,h,i){
 const colors=['#966238','#865335','#a26a3e','#925d38'];
 g.fillStyle='#35241f';g.fillRect(x,y,w,h);
 g.fillStyle=colors[i%4];g.fillRect(x+1,y+1,w-2,h-2);
 // Волокна, сколы и тени по краям доски. Узор не меняется между кадрами.
 let seed=17+i*971+Math.round(x*13+y*7);
 const noise=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
 for(let j=0;j<w*h*.44;j++){
  const px=1+Math.floor(noise()*(w-3)),py=1+Math.floor(noise()*(h-2));
  g.fillStyle=noise()>.51?'#30152153':'#ffdfa442';
  g.fillRect(x+px,y+py,Math.min(w-px-1,Math.floor(noise()*6)+1),1)
 }
 g.fillStyle='#211a22aa';g.fillRect(x,y+h-3,w,3);
 g.fillStyle='#d3935e';g.fillRect(x+1,y+1,w-2,1);
 g.fillStyle='#60361f';
 for(let k=1;k<=4;k++)g.fillRect(x+2+(i*7+k*11)%(w*.58),y+2+(k*3)%(h-3),w*.28,1);
 for(const dx of [3,w-5])g.fillRect(x+dx,y+3,2,2)
}
function restoreRoof(g){
 g.save();g.transform(1,-.115,.64,1,1000,557);
 for(let row=2;row>=0;row--)for(let col=0;col<4;col++){
  timber(g,col*36,row*29,37,32,col+row*4)
 }
 timber(g,-2,-1,148,8,3);g.restore();
 for(let i=0;i<4;i++){
  const x=1104+i*20,y=750-i*3;
  g.fillStyle='#292328';g.fillRect(x,y,20,12);
  g.fillStyle=i%2?'#76685b':'#857567';g.fillRect(x+1,y,18,10);
  g.fillStyle='#b8a18e';g.fillRect(x+2,y,16,2)
 }
}
function buildDeck(g){
 g.save();g.transform(1,-.13,-.63,1,758,751);
 g.fillStyle='#281d1b';g.fillRect(0,3,144,51);
 for(let i=0;i<6;i++)timber(g,0,i*8,144,9,i);
 g.restore();
 // Переносим на настил мешки с того же склада.
 g.drawImage(village,772,710,98,43,760,713,98,43)
}
function buildCart(g){
 g.save();g.translate(1144,785);g.rotate(-.09);
 g.fillStyle='#1a1422a0';g.beginPath();g.ellipse(0,2,72,12,0,0,7);g.fill();
 for(let i=0;i<3;i++)timber(g,-57,-56+i*10,105,11,i);
 timber(g,-60,-27,162,8,2);
 for(const x of [-39,29]){
  g.save();g.translate(x,-16);g.scale(.9,1);
  g.strokeStyle='#291e19';g.lineWidth=7;g.beginPath();g.arc(0,0,18,0,7);g.stroke();
  g.strokeStyle='#b6814a';g.lineWidth=3;g.stroke();
  for(let i=0;i<4;i++){g.rotate(Math.PI/4);g.fillStyle='#986539';g.fillRect(-17,-1,34,2)}
  g.fillStyle='#322722';g.fillRect(-4,-4,8,8);g.restore()
 }
 g.restore()
}
function currentVillage(){
 if(step<21)return village;
 const key=step===21?'roof':plan;
 if(!variants.has(key)){
  const g=surface(1672,941);g.drawImage(village,0,0);restoreRoof(g);
  if(key==='deck')buildDeck(g);
  if(key==='cart')buildCart(g);
  variants.set(key,g.canvas)
 }
 return variants.get(key)
}
function stockBar(){
 const bar=$('stock');bar.hidden=!playing||step<20;
 if(bar.hidden||step>24){bar.hidden=true;return}
 const r=ledger(step,plan);
 bar.textContent='Доски '+r.wood+'   ·   Камень '+r.stone+(step>=23?'   ·   В пути '+r.cargo:'   ·   Порции '+r.dry);
 $('compareRoof').hidden=step<21
}
