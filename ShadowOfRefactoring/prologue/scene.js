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

 world.drawImage(sprite,-w/2,-h,w,h);world.restore();
}
function draw(t){
 const time=options.still?0:t;
 const a=actors[hero],voice=options.still||guardSpeaking?0:syllable(t);
 const player=pose(a,time,voice,!options.still&&!guardSpeaking&&t>=spokenAt&&t<spokenAt+line.length/12?Math.sin((t-spokenAt)*4.3):0);
 const person=playing&&step>=17?4:playing&&step>=8?3:2;
 const guard=pose(actors[person],time,guardSpeaking&&playing&&step>=0&&!options.still?syllable(t):0);
 if(playing&&step>=7)showVillage(time,player,guard);else{
 world.drawImage(background,0,0);
 world.save();world.translate(1262,533);world.fillStyle='#17272c';world.beginPath();world.roundRect(-35,-56,70,113,30);world.fill();world.strokeStyle='#82ffe5';world.shadowBlur=12;world.shadowColor='#38fffb';world.lineWidth=4;
 for(let x=-27;x<24;x+=20){world.beginPath();world.moveTo(x,-13);world.lineTo(x+14,0);world.lineTo(x,13);world.stroke()}world.restore();
 const elapsed=options.still?5:t-openingTime;
 if(opened&&elapsed>.55)passage(elapsed);
 world.save();world.globalCompositeOperation='screen';
 for(const x of [512,1072])glow(x,400,172+13*Math.sin(time*9+x),'#ff951752');
 glow(1262,533,140,'#02e6e559');
 if(opened){
  glow(1262,533,220,'#29ffce9c');
  glow(780,655,230,'#37f5cd54');
  if(elapsed<1.5)glow(780,510,460,'rgba(49,255,218,'+Math.max(0,Math.sin(elapsed*2.09))*.73+')');
 }
 world.restore();
 place(guard,980,827,351,true);
 place(player,546,864,389);
 if(options.rain)drizzle(time);
 }
 face.clearRect(0,0,336,412);
 if(guardSpeaking){
  face.save();face.translate(336,0);face.scale(-1,1);
  face.drawImage(guard,person===4?36:48,0,86,105,0,0,336,412);face.restore()
 }else face.drawImage(player,...a.crop,0,0,336,412);
}
let lastFrame=-1;
function animate(ms){
 if(ms-lastFrame>=1000/20-1){draw(ms/1000);lastFrame=ms}
 requestAnimationFrame(animate)
}
