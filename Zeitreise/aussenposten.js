// Außenposten – feste Bauplätze und freie Marschziele auf einer Karte.
games.push(function outpost(level){
 let tickNo=0,cash=340,serial=0,wave=0,selected=null,goal=null,queue=0
 let report='Bau zuerst ein Panzerwerk.',until=220
 const allies='#36eed3',enemy='#ff5750'
 const base=(x,y,hp,red,type)=>({x,y,hp,max:hp,red,type,cool:0})
 const home=base(70,206,410,false,'HQ'),fort=base(565,190,200+level*62,true,'HQ')
 const sites=[[73,305,'Mine'],[151,254,'Werk'],[171,136,'Turm']]
 const buildings=[home,fort],tanks=[],effects=[]
 const building=type=>buildings.find(b=>b.type===type&&b.hp>0)
 const own=()=>tanks.filter(a=>!a.red&&a.hp>0)
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const interval=()=>[630,535,470,405,350][level-1]
 const color=o=>o.red?enemy:allies
 function note(text){report=text;until=tickNo+110}
 function spawn(red){
  const n=serial++,work=building('Werk')
  const tank=base(red?515:work?188:117,red?144+n%4*32:work?239+n%3*20:178,red?52+level*6:95,red,'Panzer')
  Object.assign(tank,{id:n,target:red?home:goal,angle:red?Math.PI:0,body:red?Math.PI:0})
  tanks.push(tank)
 }
 spawn(false)
 for(let i=0;i<Math.ceil(level/2);i++)spawn(true)
 if(level>=3)buildings.push(base(475,246,85+level*14,true,'Wache'))
 const costs=[85,120,105,65]
 function command(k){
  if(k===5){selected=null;note('Alle Panzer ausgewählt');return}
  if(k===6){selected=null;move(fort);return}
  if(k===7){selected=null;move({x:215,y:202});return}
  if(k<1||k>4)return
  if(k<=3&&building(sites[k-1][2]))return note('Gebäude steht bereits')
  if(k===4){
   if(!building('Werk'))return note('Zuerst Panzerwerk bauen')
   if(own().length+queue>=12)return note('Maximal 12 Panzer')
  }
  if(cash<costs[k-1])return note('Zu wenig Erz')
  cash-=costs[k-1]
  if(k===4){queue++;note('Panzer in Produktion')}
  else{
   const [x,y,type]=sites[k-1]
   buildings.push(base(x,y,165,false,type))
   note(['','Raffinerie aktiv · +12 Erz/s','Werk bereit · Panzer bauen','Turm aktiv'][k])
  }
  beep(500)
 }
 function move(dest){
  if(!selected)goal=dest
  for(const a of own())if(!selected||a===selected)a.target=dest
  note(selected?'Einzelbefehl':'Gruppenbefehl');beep(345)
 }
 function point(x,y,click){
  if(!click||y<38||y>361)return
  const tank=own().sort((a,b)=>dist(a,{x,y})-dist(b,{x,y}))[0]
  if(tank&&dist(tank,{x,y})<17){
   selected=selected===tank?null:tank
   note(selected?'Panzer gewählt · Ziel setzen':'Alle Panzer ausgewählt');return
  }
  const plot=sites.findIndex(([u,v])=>Math.abs(u-x)<27&&Math.abs(v-y)<23)
  if(plot>=0&&!building(sites[plot][2]))return command(plot+1)
  move(dist(fort,{x,y})<39?fort:{x:clamp(x,22,618),y:clamp(y,60,340)})
 }
 let progress=0
 function tick(){
  tickNo++
  for(let i=1;i<=7;i++)if(tap.has(String(i)))command(i)
  if(tickNo%60===0)cash+=building('Mine')?12:5
  if(queue&&building('Werk')&&++progress>=115){progress=0;queue--;spawn(false);beep(600)}
  if(tickNo%interval()===0){
   spawn(true);wave++
   if(level>=4&&wave%3===0)spawn(true)
   note('Verstärkung für Rot!')
  }
  const units=[...tanks,...buildings]
  for(const a of units){
   if(a.hp<=0)continue
   const mobile=a.type==='Panzer',tower=['Wache','Turm'].includes(a.type)
   if(!mobile&&!tower)continue
   a.cool--
   const reach=mobile?101:139
   let victim=null,near=reach
   for(const b of units){
    if(a.red===b.red||b.hp<=0)continue
    const d=dist(a,b)
    if(d<=near){near=d;victim=b}
   }
   // Ein explizites Marschziel hat Vorrang vor dem automatischen Feuer.
   if(mobile&&!a.red&&a.target&&a.target!==fort&&dist(a,a.target)>30)victim=null
   if(victim){
    a.angle=Math.atan2(victim.y-a.y,victim.x-a.x)
    if(a.cool<=0){
     a.cool=mobile?(a.red?62-level*3:43):36
     victim.hp=Math.max(0,victim.hp-(mobile?(a.red?7+level:14):a.red?10:17))
     effects.push({x:a.x,y:a.y,u:victim.x,v:victim.y,t:tickNo,boom:!victim.hp})
     beep(victim.hp?105:65)
    }
   }else if(mobile&&a.target){
    const d=dist(a,a.target)
    if(d>4){
     a.body=a.angle=Math.atan2(a.target.y-a.y,a.target.x-a.x)
     const speed=a.red?.48+level*.045:.93
     a.x+=Math.cos(a.angle)*speed;a.y+=Math.sin(a.angle)*speed
    }
   }
   if(mobile){
    for(const b of units){
     if(a===b||b.hp<=0)continue
     const d=dist(a,b),space=b.type==='Panzer'?25:38
     if(d<space){
      const theta=d?Math.atan2(a.y-b.y,a.x-b.x):a.id*2.4
      a.x+=Math.cos(theta)*(space-d)*.18;a.y+=Math.sin(theta)*(space-d)*.18
     }
    }
    a.x=clamp(a.x,15,625);a.y=clamp(a.y,55,344)
   }
  }
  for(const list of [tanks,buildings])for(let i=list.length-1;i>=0;i--)if(!list[i].hp)list.splice(i,1)
  if(selected&&!selected.hp)selected=null
  while(effects.length&&effects[0].t+26<tickNo)effects.shift()
  if(!home.hp||!fort.hp)finish(!!home.hp)
 }
 const terrain=document.createElement('canvas')
 terrain.width=320;terrain.height=200
 const c=terrain.getContext('2d')
 let seed=level*453
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function patch(x,y,w,h,tint){c.fillStyle=tint;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
 patch(0,0,320,200,['#a88b58','#908553','#af744d','#78825c','#857068'][level-1])
 for(let i=0;i<370;i++){
  const x=rand()*320,y=rand()*200
  for(let j=0;j<20;j++)patch(x+rand()*19,y+rand()*10,5,3,i%2?'#43351412':'#fff1c211')
 }
 for(let x=0;x<320;x++){
  const y=95+11*Math.sin(x*.033+level)
  patch(x,y,1,18,'#45372538')
  for(const n of [3,13])patch(x,y+n,1,2,'#f5cb8766')
 }
 for(let i=0;i<1500;i++)patch(rand()*320,rand()*200,2,1,i%3?'#3b2c2133':'#f1de9b44')
 for(let i=0;i<90;i++){
  const x=rand()*320,y=i%2?175-rand()*14:24+rand()*13
  patch(x-5,y,13,4,'#352f28');patch(x-4,y-5,10,7,'#564337')
  patch(x-3,y-7,8,4,'#d7ad71');patch(x+2,y-5,4,5,'#855c45')
 }
 for(const [x,y] of [[16,142],[305,62]])for(let j=0;j<38;j++){
  const u=x+rand()*18-9,v=y+rand()*11-5
  patch(u,v,4,3,'#905225');patch(u,v-2,3,3,'#ffb627');patch(u,v-2,2,1,'#fff797')
 }
 function bar(o,w,h){
  box(o.x-w/2-1,o.y-h-1,w+2,6,'#151c1c')
  box(o.x-w/2,o.y-h,w*o.hp/o.max,4,color(o))
 }
 function drawBuilding(b){
  const x=b.x,y=b.y,hq=b.type==='HQ',w=hq?58:44,tint=color(b)
  box(x-w/2+5,y-9,w,36,'#332c2788')
  box(x-w/2,y-18,w,38,'#262c31');box(x-w/2+2,y-16,w-4,27,'#67716c')
  box(x-w/2+3,y-15,w-6,5,'#aab1a0');box(x-w/2+2,y+10,w-4,5,tint)
  if(hq){
   box(x-17,y-24,34,32,'#2c3435');box(x-13,y-22,26,19,'#9baba2')
   for(let i=-1;i<=1;i++)box(x+i*8-3,y-18,6,9,tint)
   box(x-25,y-45,3,38,'#282528')
   for(let i=0;i<18;i++)box(x-22+i,y-45+Math.sin(tickNo*.1+i*.25)*2,1,10,tint)
   label('HQ',x,y+6,white,13)
  }else if(b.type==='Mine'){
   for(let j=0;j<3;j++){box(x-17+j*12,y-27,10,31,'#454341');box(x-16+j*12,y-26,8,7,gold)}
   for(let j=0;j<6;j++)box(x+9+Math.sin(j)*4,y-28-(tickNo*.3+j*5)%30,7,6,'#e2d4b670')
  }else if(b.type==='Werk'){
   box(x-14,y-8,28,26,'#24262b')
   for(let i=0;i<3;i++)box(x-12,y-6+i*5,24,3,'#555f63')
   if(queue)box(x-20,y+19,40*progress/115,4,gold)
  }else{
   ctx.save();ctx.translate(x,y);ctx.rotate(b.angle??0)
   box(-12,-12,24,24,'#303c40');box(-8,-8,16,16,tint)
   for(const i of [-6,2])box(5,i,28,4,'#171c1c')
   ctx.restore()
  }
  bar(b,w,hq?34:33)
 }
 function drawTank(a){
  const tint=color(a)
  ctx.save();ctx.translate(a.x,a.y)
  if(!a.red&&(!selected||selected===a)){
   ctx.strokeStyle=selected?white:allies;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(0,1,17,14,0,0,7);ctx.stroke()
  }
  ctx.rotate(a.body)
  box(-12,-8,26,21,'#34291fa0')
  for(const j of [-10,5]){
   box(-12,j,24,6,'#1d2224')
   for(let i=-10;i<12;i+=5)box(i,j+1,2,4,'#69716a')
  }
  box(-11,-6,22,13,a.red?'#883427':'#205957');box(-9,-5,17,3,tint)
  ctx.rotate(a.angle-a.body);box(-7,-6,14,13,'#152126');box(-6,-5,11,10,tint)
  box(2,-2,18,5,'#161b1f');box(4,-2,14,2,'#b7bda0');ctx.restore()
  bar(a,24,20)
 }
 function draw(){
  ctx.imageSmoothingEnabled=false;ctx.drawImage(terrain,0,0,640,400)
  for(const [i,[x,y,type]] of sites.entries())if(!building(type)){
   box(x-26,y-20,52,40,'#162320a8');ctx.strokeStyle=allies;ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.strokeRect(x-26,y-20,52,40);ctx.setLineDash([])
   label(type==='Mine'?'ERZ':type.toUpperCase(),x,y-2,white,14);label(costs[i],x,y+14,gold,14)
  }
  const target=selected?selected.target:goal
  if(target){
   ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.beginPath();ctx.arc(target.x,target.y,28+4*Math.sin(tickNo*.12),0,7);ctx.stroke()
  }
  buildings.forEach(drawBuilding);tanks.forEach(drawTank)
  for(const e of effects){
   const age=tickNo-e.t
   if(age<7){
    const s=age/7;box(e.x+(e.u-e.x)*s-3,e.y+(e.v-e.y)*s-2,7,5,gold)
   }else if(e.boom||age<13)for(let i=0;i<13;i++){
    const d=(age-6)*(e.boom?1.4:.9)
    box(e.u+Math.sin(i*12)*d-3,e.v+Math.cos(i*12)*d-3,7,7,age>18?'#443e39':i%2?gold:'#f45026')
   }
  }
  box(0,0,640,38,'#142327');box(0,361,640,39,'#142327')
  label('ERZ '+cash,70,26,gold,19);label('+'+(building('Mine')?12:5)+'/s',164,26,white,16)
  label('PANZER '+own().length+(queue?'  +'+queue:''),319,26,allies,18)
  label('WELLE IN '+Math.ceil((interval()-tickNo%interval())/60)+' s',534,26,'#ff9480',17)
  label(tickNo<until?report:selected?'Einzelbefehl · Ziel wählen':'Alle Panzer · Ziel wählen',320,387,white,18)
 }
 const orders=['Raffinerie','Werk','Turm','Panzer'].map((name,i)=>name+' '+costs[i])
 return {tick,draw,point,command,orders:[...orders,'Alle','Angriff','Rückzug']}
})

