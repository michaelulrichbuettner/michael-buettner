// Straßennetz mit gepufferten Abbiegemanövern. Die Kamera bleibt nach Norden ausgerichtet.
games.push(function escapeDrive(level){
 const dirs={r:[1,0],l:[-1,0],d:[0,1],u:[0,-1]}
 const route=[[2,2],[2,0],[5,0],[5,4],[1,4],[1,1],[4,1]].slice(0,level+2)
 const span=210,limit=[46,47,48,46,43][level-1]*60
 const car=(x,y)=>({x:x*span,y:y*span,dir:'r',left:0})
 const player=car(0,2),police=[car(0,4),car(4,3),car(5,2),car(3,0)].slice(0,[1,2,2,3,4][level-1])
 let time=0,hp=3,inv=0,stage=0,boost=100,wish='',moving=false
 const legal=(o,k)=>{
  const [dx,dy]=dirs[k]
  return o.x+dx*span>=0&&o.x+dx*span<=span*5&&o.y+dy*span>=0&&o.y+dy*span<=span*4
 }
 function drive(o,speed){
  const [dx,dy]=dirs[o.dir],d=Math.min(o.left,speed)
  o.x+=dx*d;o.y+=dy*d;o.left-=d
  if(o.left===0){o.x=Math.round(o.x/span)*span;o.y=Math.round(o.y/span)*span}
 }
 function tick(){
  time++;inv--
  for(const k in dirs)if(tap.has(k)){wish=k;moving=true}
  if(!player.left&&moving){
   if(wish&&legal(player,wish)){player.dir=wish;wish=''}
   if(legal(player,player.dir))player.left=span
   else moving=false
  }
  const fast=down('f')&&boost>=1&&moving
  boost=clamp(boost+(fast?-1:.22),0,100)
  drive(player,fast?5:3)
  const [tx,ty]=route[stage]
  if(Math.hypot(player.x-tx*span,player.y-ty*span)<25){
   beep(720);stage++;boost=Math.min(100,boost+24)
   if(stage===route.length)return finish(true)
  }
  for(const [i,p] of police.entries()){
   if(!p.left){
    const [dx,dy]=dirs[player.dir],lead=i%2?100:0
    const score=k=>{
     const [a,b]=dirs[k]
     return Math.hypot(p.x+a*span-player.x-dx*lead,p.y+b*span-player.y-dy*lead)
    }
    p.dir=Object.keys(dirs).filter(k=>legal(p,k)).sort((a,b)=>score(a)-score(b))[0]
    p.left=span
   }
   drive(p,1.35+level*.24+i*.04)
   if(inv<=0&&Math.hypot(p.x-player.x,p.y-player.y)<28){
    inv=105;hp--;beep(95)
    if(!hp)return finish(false)
   }
  }
  if(time>=limit)finish(false)
 }
 const city=document.createElement('canvas')
 city.width=1800;city.height=1400
 const c=city.getContext('2d')
 c.translate(375,280)
 const tile=(x,y,w,h,tint)=>{c.fillStyle=tint;c.fillRect(x,y,w,h)}
 tile(-375,-280,1800,1400,'#136282')
 for(let i=0;i<1300;i++)tile(i*173%1800-375,i*997%1400-280,18,3,'#29889f')
 tile(-65,-65,1180,970,'#c4b799')
 for(let i=0;i<6;i++)tile(i*span-43,-52,86,944,'#383d51')
 for(let j=0;j<5;j++)tile(-52,j*span-43,1154,86,'#383d51')
 for(let i=0;i<=5;i++)for(let j=0;j<=4;j++){
  const x=i*span,y=j*span
  for(let n=0;n<6;n++){
   if(i<5)tile(x+51+n*20,y-1,11,3,'#e1c98a')
   if(j<4)tile(x-1,y+51+n*20,3,11,'#e1c98a')
   tile(x-30+n*11,y-40,6,9,'#9295a3')
   tile(x+31,y-30+n*11,9,6,'#9295a3')
  }
  if(i===5||j===4)continue
  const park=(i*3+j+level)%5===0
  tile(x+52,y+52,106,106,park?'#538955':'#594b57')
  if(!park){
   const roof=['#ab6251','#687797','#bc936e','#7c6382'][(i+j*3+level)%4]
   tile(x+50,y+48,98,98,roof);tile(x+55,y+53,88,88,'#202e4077')
   for(let k=0;k<4;k++){
    tile(x+62+k*19,y+62,14,34,'#364554')
    for(let n=0;n<4;n++)tile(x+64+k*19,y+64+n*8,10,5,'#92a7ad')
    tile(x+60+k*22,y+147,11,5,gold)
   }
   tile(x+104,y+107,30,26,roof)
  }
  for(let n=0;n<(park?10:2);n++){
   const u=x+62+(n*47)%85,v=y+134-(n*31)%73
   tile(u-6,v-4,23,21,'#203f38');tile(u-11,v-11,23,21,'#34724a')
   tile(u-8,v-10,15,12,'#8dae4a')
  }
 }
 function paintCar(o,cop){
  ctx.save();ctx.translate(o.x,o.y)
  const [a,b]=dirs[o.dir];ctx.rotate(Math.atan2(b,a))
  box(-18,-9,40,23,'#111728');box(-20,-10,40,20,cop?white:gold)
  box(-12,-9,23,18,'#152c42');box(-8,-8,13,16,cop?'#293954':'#ff9936')
  box(17,-9,4,6,white);box(17,4,4,6,white)
  for(const y of [-9,4])box(-21,y,4,5,pink)
  if(cop){
   const flip=time%20<10
   box(-4,-9,6,9,flip?'#ff1747':'#448dff');box(-4,0,6,9,flip?'#448dff':'#ff1747')
  }else if(down('f')&&boost>1&&moving){
   for(const y of [-7,3])box(-31,y,10+time%5,4,mint)
  }
  ctx.restore()
 }
 function draw(){
  const [a,b]=route[Math.min(stage,route.length-1)]
  const x=a*span,y=b*span
  ctx.save();ctx.translate(320-player.x,205-player.y)
  ctx.drawImage(city,-375,-280)
  ctx.strokeStyle=mint;ctx.lineWidth=5
  ctx.beginPath();ctx.arc(x,y,30+4*Math.sin(time*.12),0,7);ctx.stroke()
  label(stage===route.length-1?'ZIEL':String(stage+1),x,y+6,mint,18)
  police.forEach(p=>paintCar(p,true))
  if(inv<=0||time%10<6)paintCar(player,false)
  ctx.restore()
  if(inv>90)box(0,0,640,400,'#ff314c40')
  box(0,0,640,38,'#14192b');box(0,365,640,35,'#14192b')
  label('AUTO '+hp+'/3',79,26,gold);label('TORE '+stage+'/'+route.length,309,26,mint)
  label(Math.ceil((limit-time)/60)+' s',578,26,white)
  box(480,48,149,126,'#101427ed')
  for(let i=0;i<6;i++)box(494+i*24,61,3,99,'#687384')
  for(let j=0;j<5;j++)box(494,61+j*24,123,3,'#687384')
  const dot=(o,size,color)=>box(496+o.x/span*24-size/2,63+o.y/span*24-size/2,size,size,color)
  dot({x,y},14,mint);dot({x,y},8,'#0c2936')
  for(const p of police)dot(p,6,pink)
  dot(player,9,gold)
  label('TURBO',56,389,white,16);box(99,377,120,11,'#384256');box(99,377,boost*1.2,11,mint)
  const arrow={l:'←',r:'→',u:'↑',d:'↓'}
  label(!moving?'RICHTUNG WÄHLEN':wish?'ABBIEGEN '+arrow[wish]:'FAHRT '+arrow[player.dir],427,389,white,17)
 }
 return {tick,draw}
})

