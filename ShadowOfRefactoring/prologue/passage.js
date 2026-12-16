// Контур, петли и порог привязаны к единственному рисунку ворот 1536 × 1024.
const arch=new Path2D('M582 648 L582 448 C582 344 670 266 778 266 C886 266 970 344 970 448 L970 648 Z');
let openArch;
function passage(t){
 if(t>=2.8&&openArch){world.drawImage(openArch,560,250);return}
 const f=Math.min(1,Math.max(0,(t-.55)/2.25));
 const angle=(1-Math.cos(Math.PI*f))*.68;
 world.save();world.clip(arch);
 const night=world.createRadialGradient(776,536,3,776,536,270);
 night.addColorStop(0,'#527a82');night.addColorStop(.34,'#153148');night.addColorStop(1,'#050919');
 world.fillStyle=night;world.fillRect(560,250,432,406);
 // Каменная галерея за створками. Глубина читается по повторяющимся сводам.
 for(let i=0;i<4;i++){
  const r=157-i*31;
  world.save();world.globalAlpha=.20-i*.03;
  for(let j=0;j<16;j++){
   const angle=(j+.5)*Math.PI/16;
   world.save();world.translate(776-r*Math.cos(angle),535-r*1.31-r*Math.sin(angle));
   world.rotate(angle);world.drawImage(background,330,325+56*(j%3),86,65,-r*.14,-r*.096,r*.28,r*.19);world.restore();
  }
  for(const side of [-1,1])world.drawImage(background,333,392,77,206,776+side*r-r*.135,535-r*1.31,r*.27,r*1.93);
  world.restore();
  world.strokeStyle=['#0c1021','#121f32','#182d40','#233c50'][i];
  world.lineWidth=r*.13;
  world.beginPath();world.moveTo(776-r,542+r*.65);world.lineTo(776-r,535-r*1.31);
  world.arc(776,535-r*1.31,r,Math.PI,Math.PI*2);
  world.lineTo(776+r,542+r*.65);world.stroke();
 }
 world.drawImage(background,690,764,406,225,560,545,432,105);
 const shade=world.createLinearGradient(0,545,0,650);
 shade.addColorStop(0,'#335469');shade.addColorStop(.55,'#08182ab5');shade.addColorStop(1,'#03081845');
 world.fillStyle=shade;world.fillRect(560,545,432,105);
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const x=776+side*(119-i*37),y=430+i*36;
   const width=22-i*7;
   world.drawImage(background,487,370,55,78,x-width/2,y-width/2,width,width*1.16);
   glow(x,y,46-i*12,'#ff8a2078');
  }
  // Проецируем доски вокруг вертикальных петель, сохраняя петли и кольца на створках.
  const hinge=side<0?582:970;
  function project(d){
   const scale=1/(1+d*Math.sin(angle)/990);
   return [776+(hinge-side*d*Math.cos(angle)-776)*scale,scale]
  }
  for(let i=0;i<194;i+=2){
   const [x,k]=project(i),[end]=project(i+2);
   world.drawImage(background,hinge-side*i-(side>0?2:0),260,2,390,Math.min(x,end),535-275*k,Math.abs(end-x)+.65,390*k);
  }
  const [edge,k]=project(194);
  world.fillStyle='#100e19';world.fillRect(edge-(side>0?7:0),535-275*k,7,390*k);
 }
 world.restore();
 if(t>=2.8){
  const cache=surface(432,406);
  cache.drawImage(view,560,250,432,406,0,0,432,406);
  openArch=cache.canvas;
 }
}
