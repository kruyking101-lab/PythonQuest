let village,before=false;
function showVillage(t,player,npc){
 const overview=destination()||step===11||step===19||step===24||step>=29;
 const store=step>=18;
 const image=before?village:currentVillage();
 const crop=step>=25?[410,54,810,540]:store?[628,453,690,460]:[78,232,600,400];
 if(overview){
  world.fillStyle='#0d141d';world.fillRect(0,0,1536,1024);
  world.drawImage(image,0,80,1536,864);
 }else world.drawImage(image,...crop,0,0,1536,1024);
 if(step<17){
  world.fillStyle=step===14?'#10162e77':'#1218393d';world.fillRect(0,0,1536,1024);
 }
 const light=(x,y,r,c)=>{
  if(overview)glow(x*.919,80+y*.919,r*.919,c);
  else glow((x-crop[0])*1536/crop[2],(y-crop[1])*1024/crop[3],r*1536/crop[2],c)
 };
 world.save();world.globalCompositeOperation='screen';
 light(250,513,71+6*Math.sin(12*t),'#ff8025d9');
 if(step>=11&&step<14){
  light(468,472,100,'#ffc438ff');light(468,472,22,'#fffad7');
  light(1320,46,80+22*Math.sin(t*4),'#ffb03eff');light(1320,46,19,'#fffddd');
 }
 world.restore();
 if(!overview&&step!==21&&!before){
  place(player,step>=25?663:store?468:1110,step>=25?662:store?946:861,step>=25?223:store?340:255);
  place(npc,step>=25?875:store?908:1310,step>=25?673:store?917:823,step>=25?216:store?322:254,true);
 }
 if(options.rain&&(step<17||step===22))drizzle(t)
}
function updateMap(){
 updateJourney();before=false;$('compareRoof').textContent='До ремонта';$('compareRoof').hidden=true;stockBar();
 const target=destination(),button=$('visit');
 button.hidden=!target;
 button.textContent=target+'  ›';
 button.classList.toggle('inn',step===24);
 button.classList.toggle('warehouse',step===17);
 const active=playing&&step>=7;
 $('mapBox').classList.toggle('panorama',active&&(!!target||([11,19,24,29].includes(step)||step>=30)));
 view.setAttribute('aria-label',active?target||lessons[stage].location:'Встреча у ворот');
}

// На панораме убираем закрытые створки из прохода после первой задачи.
function villageAfterEntry(image){
 const g=surface(1672,941);
 g.drawImage(image,0,0);
 g.save();
 const opening=new Path2D('M183 325 L183 257 Q184 197 247 196 Q310 197 311 257 L311 325 Z');
 g.clip(opening);
 g.fillStyle='#0b1120';g.fillRect(180,190,145,139);
 g.drawImage(image,468,4,105,157,209,224,76,86);
 g.drawImage(image,527,564,111,38,205,303,91,26);
 const fog=g.createLinearGradient(0,222,0,324);
 fog.addColorStop(0,'#0a101cff');fog.addColorStop(1,'#1b263e44');
 g.fillStyle=fog;g.fillRect(205,217,89,112);
 for(const x of [212,282]){
  g.fillStyle='#101723';g.fillRect(x,228,4,80);
  g.fillStyle='#ffc369';g.fillRect(x,275,4,7)
 }
 g.drawImage(image,183,193,63,133,183,193,25,133);
 g.drawImage(image,249,193,63,133,288,193,24,133);
 g.restore();
 return g.canvas;
}
