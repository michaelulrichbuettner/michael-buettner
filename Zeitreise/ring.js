// Ring frei · ein Spielschritt entspricht 1/60 Sekunde
games.push(function ring(level){
 const fighter=x=>({x,y:0,v:0,hp:100,guard:false,stun:0,attack:null,walk:0})
 const hero=fighter(155),rival=fighter(485)
 let time=0,decision=0,guardUntil=0,wait=0,sequence=0,spark
 const gap=()=>rival.x-hero.x
 function move(f,dir,jump,block,key){
  f.walk=0;f.guard=false
  if(f.y||f.v){f.y=Math.max(0,f.y+f.v);f.v=f.y?f.v-.48:0}
  if(f.stun){f.stun--;return}
  if(f.attack){
   if(++f.attack.age>=f.attack.end)f.attack=null
   return
  }
  if(block&&!f.y){f.guard=true;return}
  if(jump&&!f.y)f.v=9
  if(key){
   const kick=key==='k',wind=(kick?14:7)+(f===rival?12-2*level:0)
   f.attack={age:0,kick,wind,end:wind+(kick?24:15)}
   return
  }
  f.walk=dir
  f.x+=dir*(f===hero?3.5:1.55+.36*level)
 }
 function cpu(){
  const d=gap(),a=hero.attack
  if(!rival.attack&&!rival.stun&&time>=decision){
   decision=time+22-level*4
   if(level>1&&a&&a.age<a.wind&&d<112&&++sequence%5<level-1){
    guardUntil=time+a.wind-a.age+3
    wait=guardUntil
   }
  }
  const block=time<guardUntil
  let dir=d>88?-1:0,key
  if(!block&&!rival.attack&&!rival.stun){
   if(time>=wait){
    if(d<=95){
     key=d>73||sequence%3===0?'k':'p'
     sequence++
     wait=time+87-level*10+(key==='k'?16:0)
    }else if(level>=4&&d<125&&hero.y>35)dir=1
   }else if(level>=3&&d<92)dir=1
  }
  move(rival,dir,false,block,key)
 }
 function strike(f,target,sign){
  const a=f.attack
  if(!a||a.age!==a.wind)return
  const reach=a.kick?100:78
  if(gap()>reach||target.y-f.y>(a.kick?48:78)||f.y-target.y>(a.kick?54:31))return
  const blocked=target.guard
  spark={x:target.x-sign*20,y:325-target.y-(a.kick?50:77),at:time,blocked}
  if(!blocked){
   target.hp=Math.max(0,target.hp-(a.kick?18:11))
   target.stun=a.kick?14:9
   target.attack=null
  }
  target.x=clamp(target.x+sign*(blocked?5:a.kick?23:12),35,605)
  beep(blocked?310:a.kick?88:132)
 }
 const pixels=document.createElement('canvas')
 pixels.width=320;pixels.height=200
 const c=pixels.getContext('2d'),ink='#1b1436'
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function limb(x,y,u,v,width,color){
  const n=Math.max(Math.abs(x-u),Math.abs(y-v),1)
  for(let i=0;i<=n;i++)rect(x+(u-x)*i/n-width/2,y+(v-y)*i/n-width/2,width,width,color)
 }
 function arena(){
  const sky=['#31205e','#54267b','#793483','#a54283','#d4527e','#ff7369','#ffab65']
  sky.forEach((s,i)=>rect(0,i*16,320,16,s))
  for(let j=-27;j<=27;j++){
   const w=Math.round(Math.sqrt(729-j*j))
   if(j<4||j%5!==0)rect(160-w,66+j,w*2,1,j<0?'#ffeb99':'#ffb55b')
  }
  for(let i=0;i<32;i++){
   const h=7+(i*19%29)
   rect(i*10,100-h,11,h,ink)
   for(let j=4;j<h;j+=5)rect(i*10+2,100-h+j,4,2,(i+j)%3?'#713c81':'#ff935e')
  }
  rect(0,98,320,62,'#342052')
  for(let r=0;r<3;r++)for(let i=0;i<29;i++){
   const x=i*12-r*5,y=101+r*12+Math.round(2*Math.sin(time*.09+i*7+r))
   const color=['#66509b','#b34d78','#457a98','#392d65'][(i*3+r)%4]
   rect(x,y,6,6,ink);rect(x+1,y+2,4,4,'#de937e');rect(x-1,y+6,8,7,color)
   if((i+r)%3===0)limb(x+5,y+7,x+9,y-2,3,color)
  }
  rect(0,148,320,52,'#534682')
  for(let i=-5;i<=5;i++)limb(160+i*33,148,160+i*54,200,1,'#9078b4')
  for(const y of [151,162,178,198])rect(0,y,320,1,'#9078b4')
  for(const x of [4,307])rect(x,96,9,65,ink)
  for(const y of [111,128,144]){
   rect(0,y,320,3,ink);rect(0,y,320,1,y===111?pink:white)
  }
 }
 function drawFighter(f,sign,color,dark,skin){
  const a=f.attack,step=Math.round(f.walk*4*Math.sin(time*.32))
  const extend=a&&a.age>=a.wind-2&&a.age<a.wind+6
  const kick=extend&&a.kick,punch=extend&&!a.kick
  const lean=f.stun?-6:f.guard?-2:extend?5:a?-4:1
  const bob=f.guard?4:Math.round(Math.sin(time*.13+sign))
  c.save();c.translate(Math.round(f.x/2),163);c.scale(sign,1)
  rect(-18,-2,37,4,'#302257');c.translate(0,-Math.round(f.y/2))
  function part(x,y,u,v,w,col){
   limb(x,y,u,v,w+2,ink);limb(x,y,u,v,w,col)
  }
  const hip=-23+bob,shoulder=-39+bob
  part(0,hip,-9,-14,7,dark)
  part(-9,-14,-14+step,-3,6,dark)
  rect(-18+step,-4,12,5,ink)
  const foot=kick?41:f.y?8:14+step,fy=kick?-26:f.y?-11:-3
  part(0,hip,kick?20:11,kick?-27:-17,8,color)
  part(kick?20:11,kick?-27:-17,foot,fy,6,dark)
  rect(foot-3,fy-3,10,6,ink);rect(foot-2,fy,9,2,white)
  part(0,hip,lean,shoulder,14,dark)
  part(3,hip-3,lean+3,shoulder,8,color)
  rect(-8,hip-2,17,3,ink);rect(1,hip-2,5,3,gold)
  const head=lean+2
  rect(head-7,shoulder-15,14,14,ink)
  rect(head-4,shoulder-11,11,9,skin)
  rect(head-8,shoulder-16,12,5,ink)
  rect(head-7,shoulder-12,15,2,color)
  rect(head+2,shoulder-9,5,2,white);rect(head+4,shoulder-9,2,2,ink)
  rect(head+4,shoulder-4,3,1,ink)
  function fist(x,y){
   rect(x-4,y-4,10,10,ink);rect(x-3,y-3,8,7,color);rect(x-2,y-3,5,2,white)
  }
  const hand=punch?32:f.guard?13:a?8:17,hy=shoulder+(punch?0:f.guard?-8:1)
  part(lean+3,shoulder,punch?18:11,shoulder+(punch?0:8),6,skin)
  part(punch?18:11,shoulder+(punch?0:8),hand,hy,5,skin);fist(hand,hy)
  part(lean-5,shoulder,lean-8,shoulder+10,6,skin)
  part(lean-8,shoulder+10,lean+2,shoulder+1,5,skin);fist(lean+2,shoulder+1)
  if(a&&a.age<a.wind-2)rect(head-1,shoulder-23,3,5,gold)
  c.restore()
 }
 return {tick(){
  time++
  move(hero,axis(),tap.has('u'),down('d'),down('p')?'p':down('k')?'k':null)
  cpu()
  hero.x=clamp(hero.x,35,553);rival.x=clamp(rival.x,87,605)
  if(gap()<52){
   hero.x=clamp((hero.x+rival.x-52)/2,35,553);rival.x=hero.x+52
  }
  strike(hero,rival,1);strike(rival,hero,-1)
  if(!hero.hp||!rival.hp||time>=2700){
   finish(hero.hp>rival.hp)
   if(hero.hp===rival.hp)$('#status').textContent='Gleichstand – erneut versuchen'
  }
 },draw(){
  arena()
  drawFighter(hero,1,mint,'#167f93','#ffb17a')
  drawFighter(rival,-1,pink,'#a32e62','#cd765b')
  if(spark&&time-spark.at<8){
   for(let i=0;i<8;i++){
    const r=3+time-spark.at
    rect(spark.x/2+r*Math.cos(i*.785),spark.y/2+r*Math.sin(i*.785),3,3,spark.blocked?mint:gold)
   }
  }
  ctx.imageSmoothingEnabled=false;ctx.drawImage(pixels,0,0,640,400)
  box(0,0,640,68,ink)
  label('DU',47,26,mint);label('CPU 0'+level,565,26,pink)
  for(const x of [24,364])box(x,36,252,18,'#48365a')
  box(24,36,hero.hp*2.52,18,mint);box(616-rival.hp*2.52,36,rival.hp*2.52,18,pink)
  label(String(Math.ceil((2700-time)/60)).padStart(2,'0'),320,48,gold,36)
  if(!hero.hp||!rival.hp||time===2700)label(hero.hp===rival.hp?'GLEICHSTAND':hero.hp>rival.hp?'SIEG':'NIEDERLAGE',320,378,white,26)
 }}
})


