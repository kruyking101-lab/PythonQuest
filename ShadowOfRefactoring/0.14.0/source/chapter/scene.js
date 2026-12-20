const centers=[239,596,947,1300,239,596,947,1300];
function extract(index){
 const sprite=document.createElement('canvas');
 sprite.width=294;sprite.height=436;
 const c=sprite.getContext('2d');
 c.drawImage(sheet,centers[index]-147,index<4?13:520,294,436,0,0,294,436);
 const image=c.getImageData(0,0,294,436);
 const p=image.data;
 for(let k=0;k<p.length;k+=4){
  const light=Math.min(p[k],p[k+1],p[k+2]);
  if(light>116&&p[k]-p[k+2]<39)p[k+3]=Math.max(0,Math.min(255,(158-light)*6));
 }
 c.putImageData(image,0,0);
 return sprite
}
const feet=[247,248,253,247,503,506,503,505,730,731,704,730,993,990,989,991];
const clamp=x=>Math.max(0,Math.min(1,x));
function ease(x){
 x=clamp(x);
 return x*x*(3-2*x)
}
function actor(index,x,lift,breath){
 const base=feet[index],top=Math.floor(index/4)*256;
 const height=base-top;
 g.fillStyle='rgba(3,9,18,.55)';
 g.beginPath();g.ellipse(x,573,(index<8?101:143)-lift*.27,13,0,0,7);g.fill();
 g.save();
 if(index===14)g.filter='saturate('+clamp(1-(performance.now()-strike.start-1900)/750)+')';
 if(index<8){g.translate(x,571-lift);g.scale(1.48,1.48);g.translate(-x,lift-571)}
 g.drawImage(sheet,index%4*384,top,384,height+3,x-192,571-lift-height-breath,384,height+3+breath);
 if(index<8)visuals.arm(index,x,571-lift);g.restore()
}
let sheet,frames,strike=null,stoneText='';

function prepareSprites(){
 sheet=imgs[5];
 frames=centers.map((_,i)=>extract(i));
 sheet=imgs[6]
}
async function animateTurn(hits){
 strike={start:performance.now(),before:[...foes],hits};
 await wait(1280);
 foes=foes.map((hp,i)=>Math.max(0,hp-hits[i]));
 hud();
 const loss=foes.reduce((sum,hp,i)=>sum+(hp?blows[i]:0),0);
 if(loss){
  await wait(1190);
  life=Math.max(0,life-loss);hud();
 }
 await wait(1050);
 return loss
}
function burst(x,y,age,amount,color){
 if(age<0||age>850||!amount)return;
 g.save();g.globalAlpha=1-age/850;
 g.fillStyle=color;g.shadowColor=color;g.shadowBlur=9;
 for(let i=0;i<23;i++){
  const r=(age+12)*(.1+i%6*.06);
  g.fillRect(x+Math.cos(i*2.4)*r,y+Math.sin(i*2.4)*r+age*age*.00024,5,4)
 }
 g.font='bold 54px Georgia';g.fillText('−'+amount,x-36,y-80-age*.13);g.restore()
}
function battle(ms){
 const elapsed=strike?(ms-strike.start)*(strike.speed||1):-1;
 const t=elapsed-Math.min(105,Math.max(0,elapsed-1280));
 const before=strike?.before||foes;
 const breath=Math.sin(ms*.005)*3;
 const pair=before.length===2;
 const hitIndex=before.findIndex((hp,i)=>hp&&strike?.hits[i]);
 const first=hitIndex>=0?hitIndex:before.findIndex(Boolean);
 const survivors=foes.some(Boolean);
 const focus=first===1?630:455;
 let poseIndex=0;
 if(t>415)poseIndex=1;
 if(t>610)poseIndex=2;
 if(t>970)poseIndex=3;
 if(t>1150)poseIndex=4;
 if(t>1490)poseIndex=3;
 if(t>1650)poseIndex=0;
 if(t>1900&&!survivors)poseIndex=5;
 if(t>2365&&survivors&&strike?.event?.loss!==0)poseIndex=t<2750?6:life?0:7;
 const windup=ease((t-330)/405)-ease((t-810)/270)
 const advance=ease((t-890)/370)-ease((t-1510)/525)
 const recoil=strike?.event?.loss===0?0:ease((t-2365)/205)-(life?ease((t-2690)/520):0)
 const special=strike?.event?.kind
 const support=special==='potion'||special==='guard'
 if(support&&t<2250)poseIndex=special==='guard'?2:0
 const x=support?255:255-34*windup+(focus-255)*advance-62*recoil;
 g.save();g.translate(0,158);g.scale(1.26,1.26);
 before.forEach((hp,i)=>{
  if(!hp)return;
  const home=pair?715+340*i:920;
  const jump=clamp((t-400)/680);
  const counter=foes[i]&&special!=="potion"?Math.sin(Math.PI*clamp((t-1910)/850)):0;
  const leap=!support&&first===i?Math.sin(Math.PI*jump):0;
  const pos=home-(support?0:home-focus-210)*jump*(1-ease((t-1350)/460))-150*leap-(home-495)*counter;
  let frame=t<0?8:t<400?9:leap>.1?10:11;
  if(t>=1280)frame=!foes[i]?(t<1550?12:t<1770?13:14):counter>.15?10:t<1550&&strike.hits[i]?12:8;
  if(scene==='hunt') visuals.enemy(ms,i,pos,t,counter,leap,foes[i]);else actor(frame,pos,leap*135+counter*65,frame===14?0:breath);
  if(pair&&foes[i]){
   g.fillStyle='#ffedc1';g.font='bold 34px Georgia';g.fillText(String(i+1),pos-20,345-leap*135-counter*65)
  }
  if(special==='rune'&&strike.hits[i])drawRune(pos,430,clamp((t-800)/950))
  if(strike?.hits[i])burst(pos-80,433,t-1280,Math.min(hp,strike.hits[i]),'#79eaff')
 });
 if(support)drawRune(255,415,clamp(t/2200),special==='potion'?'#88ffc0':'#ffdf94')
 if(!visuals.drawWeapon(ms))actor(poseIndex,x,scene==='hunt'?115*Math.sin(Math.PI*clamp((ms-dodgeAt)/1100)):0,poseIndex===7?0:-breath);
 if(survivors&&strike?.event?.loss!==0)burst(x,405,t-2365,strike?.event?.loss??foes.reduce((sum,h,i)=>sum+(h?blows[i]:0),0),'#ff9d81');
 g.restore()
}
function paint(ms){
 const t=ms/1000,a=actors[0],player=pose(a,t);
 if(scene==='watch')return watchPaint(ms,player);
 const u=walking?clamp((ms-walking)/2400):0;
 const town=scene==='town',forest=!town&&scene!=='gate';
 const combat=!!(!walking&&forest&&(foes.length||strike));
 const loc=visuals.location();
 camera.begin(ms,walking?'walk':[scene,loc,combat].join('/'));
 if(walking){
  camera.track(ms,player,u);camera.finish(ms)
  face.clearRect(0,0,336,412);face.drawImage(player,...a.crop,0,0,336,412);return
 }
 g.save();
 if(combat&&strike){
  const age=ms-strike.start;
  const z=1+.1*ease(age/900)*(1-ease((age-1550)/680));
  g.translate(760,710);g.scale(z,z);g.translate(-760,-710)
 }
 if(loc>=0)visuals.backdrop(loc);else g.drawImage(imgs[town?3:forest?4:0],0,0,1536,1024);
 if(forest&&loc<0){
 if(lit&&scene!=='gate'){
 g.save();g.shadowBlur=36;g.shadowColor='#00ceff';
 for(let i=0;i<8;i++){g.fillStyle=i%2?'#83edff':'white';g.fillRect(993+i*4,260,5,-18-14*Math.sin(i+t*9))}
 g.restore()
 }
 if(scene==='hunt'&&stage===9)g.drawImage(imgs[7],430,540,515,250);
 if(scene==='stone'||scene==='lit'){
 g.drawImage(imgs[7],354,545,530,260);
 g.save();g.translate(1000,875);
 g.drawImage(imgs[2],-256,-427,512,448);
 g.shadowColor='#00caff';g.shadowBlur=17+6*Math.sin(t*3);
 g.textAlign='center';g.fillStyle='#a0f6ff';g.font='bold 64px monospace';
 const text=stoneText.split('\n')[0];
 g.fillText(text.length>12?text.slice(0,11)+'…':text||'print()',-14,-180,295);
 g.restore()
 }
 }
 atmosphere(ms,({3:'trail',7:'forge',8:'web',9:'bridge',10:'trail',11:'lodge',12:'hub',14:'square'})[loc]||(scene==='gate'?'gate':'forest'));
 if(combat)battle(ms);
 else if(loc!==12){
 const far=loc===3||loc===10
 g.save()
 if(far){g.translate(0,290);g.scale(.66,.66)}
 const x=far?370:loc===14?415:smithVisit?395:(town||scene==='gate'||scene==='hunt'&&!walking?498:345)+u*202;
 g.fillStyle='#090d18aa';g.beginPath();g.ellipse(x,874,104,17,0,0,7);g.fill();
 visuals.trail(player,x,t,walking);g.restore()

 }
 g.restore();
 face.clearRect(0,0,336,412);face.drawImage(player,...a.crop,0,0,336,412);visuals.story(ms);camera.finish(ms)
}
