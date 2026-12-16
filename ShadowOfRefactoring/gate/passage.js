// Контур, петли и порог привязаны к единственному рисунку ворот 1536 × 1024.
const arch=new Path2D('M661 749 L665 308 C672 187 771 103 886 103 C1003 103 1098 180 1106 309 L1106 749 Z');
let openArch;
function passage(t){
 if(t>=2.8&&openArch){world.drawImage(openArch,640,90);return}
 const f=Math.min(1,Math.max(0,(t-.55)/2.25));
 const angle=(1-Math.cos(Math.PI*f))*.68;
 world.save();world.clip(arch);
 const night=world.createRadialGradient(885,610,3,885,610,355);
 night.addColorStop(0,'#527a82');night.addColorStop(.34,'#153148');night.addColorStop(1,'#050919');
 world.fillStyle=night;world.fillRect(640,90,500,665);
 // Каменная галерея за створками. Глубина читается по повторяющимся сводам.
 for(let i=0;i<4;i++){
  const r=190-i*39;
  world.save();world.globalAlpha=.20-i*.03;
  for(let j=0;j<16;j++){
   const angle=(j+.5)*Math.PI/16;
   world.save();world.translate(885-r*Math.cos(angle),620-r*1.31-r*Math.sin(angle));
   world.rotate(angle);world.drawImage(background,535,535+40*(j%3),90,68,-r*.14,-r*.096,r*.28,r*.19);world.restore();
  }
  for(const side of [-1,1])world.drawImage(background,548,502,77,206,885+side*r-r*.135,620-r*1.31,r*.27,r*1.93);
  world.restore();
  world.strokeStyle=['#0c1021','#121f32','#182d40','#233c50'][i];
  world.lineWidth=r*.13;
  world.beginPath();world.moveTo(885-r,625+r*.65);world.lineTo(885-r,620-r*1.31);
  world.arc(885,620-r*1.31,r,Math.PI,Math.PI*2);
  world.lineTo(885+r,625+r*.65);world.stroke();
 }
 world.drawImage(background,690,764,406,225,660,632,460,118);
 const shade=world.createLinearGradient(0,632,0,750);
 shade.addColorStop(0,'#335469');shade.addColorStop(.55,'#08182ab5');shade.addColorStop(1,'#03081845');
 world.fillStyle=shade;world.fillRect(650,632,480,120);
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const x=885+side*(119-i*37),y=493+i*42;
   const width=22-i*7;
   world.drawImage(background,465,351,83,96,x-width/2,y-width/2,width,width*1.16);
   glow(x,y,46-i*12,'#ff8a2078');
  }
  // Проецируем доски вокруг вертикальных петель, сохраняя петли и кольца на створках.
  const hinge=side<0?661:1107;
  function project(d){
   const scale=1/(1+d*Math.sin(angle)/990);
   return [885+(hinge-side*d*Math.cos(angle)-885)*scale,scale]
  }
  for(let i=0;i<224;i+=2){
   const [x,k]=project(i),[end]=project(i+2);
   world.drawImage(background,hinge-side*i-(side>0?2:0),96,2,654,Math.min(x,end),620-524*k,Math.abs(end-x)+.65,654*k);
  }
  const [edge,k]=project(224);
  world.fillStyle='#100e19';world.fillRect(edge-(side>0?7:0),620-524*k,7,654*k);
 }
 world.restore();
 if(t>=2.8){
  const cache=surface(500,665);
  cache.drawImage(view,640,90,500,665,0,0,500,665);
  openArch=cache.canvas;
 }
}
