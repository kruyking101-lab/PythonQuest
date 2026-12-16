const $=id=>document.getElementById(id);
function surface(w,h){
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 return canvas.getContext('2d');
}
// Координаты лиц приведены к началу каждого фрагмента листа.
const actors=[
 {rect:[0,0,500,1268],neck:285,belt:574,eyes:[[305,206,11],[345,208,7]],mouth:[327,247,15],crop:[189,105,214,262]},
 {rect:[500,0,524,1268],neck:255,belt:554,eyes:[[264,179,11],[301,180,7]],mouth:[283,220,15],crop:[137,75,216,265]},
 {rect:[424,1182,171,321],belt:156},
 {rect:[143,36,172,321],belt:145,faceOffset:[4,-10]},
 {rect:[152,424,151,325],belt:160,faceOffset:[-5,-8]}
];
function cutout(image,actor){
 const [x,y,w,h]=actor.rect, ctx=surface(w,h);
 ctx.drawImage(image,x,y,w,h,0,0,w,h);
 const pixels=ctx.getImageData(0,0,w,h),d=pixels.data;
 for(let i=0;i<d.length;i+=4){
  // Блик на шлеме близок по цвету к фону листа.
  if(actor===actors[2]&&Math.abs(i/4%w-90)<17&&i/4>w*11&&i/4<w*30)continue;
  const floor=i/4>w*(h-(h>500?48:17));
  const r=d[i],g=d[i+1],b=d[i+2];
  if(r>(floor?94:145)&&b>(floor?77:126)&&Math.abs(r-b)<36&&Math.abs(g-b)<20)d[i+3]=0;
 }
 ctx.putImageData(pixels,0,0);
 actor.art=ctx.canvas;actor.ctx=surface(w,h);
}
function polygon(g,color,points){
 g.fillStyle=color;g.beginPath();
 for(const [x,y] of points)g.lineTo(x,y);
 g.closePath();g.fill()
}
function expression(g,a,blink,opening){
 for(const [x,y,w] of a.eyes){
  if(blink>0){
   const lid=y-5+10*blink;
   polygon(g,w>9?'#b87d5b':'#8a5339',[[x-w,y],[x-w+4,y-5],[x+w,y-6],[x+w,lid],[x,lid+1],[x-w,lid]]);
   polygon(g,'#391d18',[[x-w,lid-1],[x,lid],[x+w,lid-2],[x+w,lid],[x,lid+2],[x-w,lid+1]]);
  }
 }
 if(opening<1)return;
 const [x,y,w]=a.mouth;
 const h=Math.round(opening);
 polygon(g,'#693727',[[x-w,y+2],[x-6,y-2],[x+9,y-2],[x+w,y],[x+8,y+h+2],[x-6,y+h+1]]);
 polygon(g,'#28161b',[[x-w+1,y+2],[x-5,y-1],[x+9,y-1],[x+w,y+1],[x+7,y+h],[x-5,y+h-1]]);
 if(h>3)polygon(g,'#e0b691',[[x-9,y],[x+10,y-1],[x+8,y+1],[x-5,y+2]]);
 if(h>5)polygon(g,'#ad6052',[[x-5,y+h-1],[x+3,y+h-3],[x+7,y+h-1]]);
}
// Плечи и голова двигаются независимо. Нижняя часть тела всегда на прежнем месте.
function pose(a,t,voice=0,beat=0){
 const {ctx:g,art,belt,neck}=a,w=art.width,h=art.height;
 const lift=options.motion?Math.round((1+Math.sin(t*2.05+(neck?0:2)))*(neck?3:1)):0;
 g.clearRect(0,0,w,h);
 g.drawImage(art,0,belt-9,w,h-belt+9,0,belt-9,w,h-belt+9);
 const start=neck||0;
 g.drawImage(art,0,start,w,belt-start,0,start-lift,w,belt-start);
 if(neck){
  g.save();g.translate(267,neck-lift);
  g.rotate((options.motion?.027*Math.sin(t*1.65):0)+beat*.032);
  g.translate(-267,-neck);
  g.drawImage(art,0,0,w,neck+6,0,0,w,neck+6);
  const phase=(t+2.15)%3.81;
  expression(g,a,options.blink?Math.max(0,1-Math.abs(phase-2.96)/.15):0,voice);
  g.restore();
 }
 if(!neck){
  g.save();const [dx,dy]=a.faceOffset||[0,0];g.translate(dx,dy-lift);
  if(options.blink&&Math.abs((t+1)%4.1-2.2)<.09){
   g.fillStyle='#754b38';g.fillRect(93,35,8,3);g.fillRect(106,35,5,3);
   g.fillStyle='#281713';g.fillRect(93,37,8,1);g.fillRect(106,37,5,1);
  }
  if(voice>1)polygon(g,'#2d1717',[[97,53],[103,51],[109,52],[106,52+voice*.47],[100,53+voice*.4]]);
  g.restore();
 }
 return g.canvas;
}
