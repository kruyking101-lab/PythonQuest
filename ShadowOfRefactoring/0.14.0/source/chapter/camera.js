// Панорама собирается один раз на маршрут. Перекрытие скрывает стык фонов.
const camera=(()=>{
 const strip=surface(3072,1024),layer=surface(1536,1024),previous=surface(1536,1024)
 let key='',since=-1e5,approach=false,route=0
 function prepare(n){
  route=n
  strip.clearRect(0,0,2688,1024)
  strip.drawImage(n===12?imgs[18]:imgs[4],0,0,1536,1024)
  if(n===2){
   strip.drawImage(imgs[7],354,545,530,260)
   strip.drawImage(imgs[2],744,448,512,448)
   strip.fillStyle='#97ffff';strip.font='bold 64px monospace';strip.textAlign='center'
   strip.fillText(stoneText||'Свет',986,695,295)
  }
  layer.clearRect(0,0,1536,1024)
  tile(layer,17,1)
  const seam=layer.createLinearGradient(0,0,255,0)
  seam.addColorStop(0,'transparent');seam.addColorStop(1,'black')
  layer.globalCompositeOperation='destination-in';layer.fillStyle=seam;layer.fillRect(0,0,1536,1024);layer.globalCompositeOperation='source-over'
  strip.drawImage(layer.canvas,768,0)
  layer.clearRect(0,0,1536,1024)
  const dest=n===12?imgs[21]:n===7?imgs[0]:imgs[4]
  if(n===104)tile(layer,17,2)
  else if(n===114)tile(layer,18,5)
  else if(n===119)tile(layer,17,4)
  else if(n===125)layer.drawImage(imgs[32],0,0,1536,1024)
  else layer.drawImage(dest,0,0,1536,1024)
  if(n===8)layer.drawImage(imgs[7],430,540,515,250)
  const mask=layer.createLinearGradient(0,0,204,0)
  mask.addColorStop(0,'transparent');mask.addColorStop(1,'black')
  layer.globalCompositeOperation='destination-in';layer.fillStyle=mask;layer.fillRect(0,0,1536,1024)
  layer.globalCompositeOperation='source-over';strip.drawImage(layer.canvas,1536,0)
 }
 function track(ms,player,u){
  const progress=u<.1?u*u/.18:u>.9?1-(1-u)**2/.18:(u-.05)/.9
  const dx=1536*progress
  g.drawImage(strip.canvas,-dx,0);atmosphere(ms,"forest")
  const x=345+153*progress,fast=route===8
  const size=1
  g.save();g.translate(x,867);g.scale(size,size);g.translate(-x,-867)
  g.fillStyle='#08091188';g.beginPath();g.ellipse(x,870,94,14,0,0,7);g.fill()
  visuals.trail(player,x,ms/1000,true,progress*2.4)
  g.restore()
 }
 function begin(ms,next){
  if(next!==key){
   if(key){previous.drawImage(view,0,0);since=ms;approach=next==='walk'||key==='walk'}
   key=next
  }
 }
 function finish(ms){
  const alpha=1-ease((ms-since)/(approach?270:470))
  if(alpha>0){g.save();g.globalAlpha=alpha;g.drawImage(previous.canvas,0,0);g.restore()}
 }
 return {prepare,begin,finish,track}
})()
