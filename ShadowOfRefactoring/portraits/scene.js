const view=$('view'),world=view.getContext('2d'),face=$('portrait').getContext('2d');
view.width=1536;view.height=1024;
let background,hero=0,opened=false,openingTime=0;
const options={motion:true,blink:true,rain:true,still:false};
function glow(x,y,r,colour){
 const fill=world.createRadialGradient(x,y,0,x,y,r);
 fill.addColorStop(0,colour);fill.addColorStop(1,'transparent');
 world.fillStyle=fill;world.fillRect(x-r,y-r,r*2,r*2);
}
function drizzle(t){
 world.strokeStyle='#b4e4ff54';world.lineWidth=1.6;world.beginPath();
 for(let i=0;i<380;i++){
  const y=(i*91.6+t*(635+i%7*70))%1080;
  const x=(i*179.24-y*.21+1560)%1600;
  world.moveTo(x,y);world.lineTo(x+4,y-19);
 }
 world.stroke();
 for(let i=0;i<38;i++){
  const life=(i*.48+t*1.83)%1;
  world.strokeStyle='rgba(178,224,255,'+(.49*(1-life))+')';
  world.beginPath();world.ellipse(i*397%1536,790+i*57%230,life*15,life*3,0,0,7);world.stroke()
 }
}
function place(sprite,x,y,h,flip=false){
 const w=h*sprite.width/sprite.height;
 world.save();world.translate(x,y);
 world.fillStyle='#080711ae';world.beginPath();world.ellipse(0,-10,w*.45,21,0,0,7);world.fill();
 if(flip)world.scale(-1,1);
 world.filter='contrast(113%) saturate(115%) brightness(89%)';
 world.drawImage(sprite,-w/2,-h,w,h);world.restore();
}
function draw(t){
 const time=options.still?0:t;
 const a=actors[hero],voice=options.still?0:syllable(t);
 const player=pose(a,time,voice,t>=spokenAt&&t<spokenAt+line.length/12?Math.sin((t-spokenAt)*4.3):0);
 const guard=pose(actors[2],time);
 world.drawImage(background,0,0);
 world.save();world.globalCompositeOperation='screen';
 for(const x of [506,1256])glow(x,400,172+13*Math.sin(time*9+x),'#ff951752');
 glow(1337,580,140,'#02e6e559');
 if(opened){
  const size=options.still?1:Math.min(1,Math.max(0,(t-openingTime)*1.3));
  world.fillStyle='#b2fff6';world.fillRect(888-4*size,750-645*size,8*size,645*size);
  for(let y=147;y<780;y+=80)glow(888,y,176*size+1,'#12cddc72');
  glow(888,765,333*size+1,'#31fcfaab');
 }
 world.restore();
 place(guard,1078,863,493,true);
 place(player,580,910,565);
 if(options.rain)drizzle(time);
 face.clearRect(0,0,336,412);
 face.drawImage(player,...a.crop,0,0,336,412);
}
let lastFrame=-1;
function animate(ms){
 if(ms-lastFrame>=1000/30-1){draw(ms/1000);lastFrame=ms}
 requestAnimationFrame(animate)
}
