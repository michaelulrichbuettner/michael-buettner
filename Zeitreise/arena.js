// Weltkoordinaten in der Bodenebene. Die Kamera folgt der Achse zwischen den Kämpfern.
games.push(function arena(level){
 const [place,name,light,paint,shade,floor,accent]=venues[level-1]
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
 let intro=calm?90:0,outro=0
 const unit=x=>({x,z:0,hp:100,attack:null,guard:false,stun:0,stride:0})
 const hero=unit(-1.85),cpu=unit(1.85)
 const range=()=>Math.hypot(cpu.x-hero.x,cpu.z-hero.z)
 const facing=(f,g)=>Math.atan2(g.z-f.z,g.x-f.x)
 let t=0,yaw=0,turn=0,wait=0,counter=0,impact=null,message='',until=0,jabs=0
 function shift(f,a,forward,side=0){
  f.x+=Math.cos(a)*forward-Math.sin(a)*side
  f.z+=Math.sin(a)*forward+Math.cos(a)*side
  const factor=Math.max(1,Math.hypot(f.x,f.z)/4.3)
  f.x/=factor;f.z/=factor
 }
 function announce(s){message=s;until=t+27}
 function begin(f,g,kick){
  const wind=(kick?17:9)+(f===cpu?25-level*4:0)
  f.attack={kick,aim:facing(f,g),age:0,wind,reach:kick?1.98:1.55,
   bonus:f===hero&&counter>t}
  if(f===hero){
   jabs=kick||f.attack.bonus?0:jabs+1
   counter=0
  }
 }
 function advance(f,g){
  f.guard=false;f.stride=0
  if(f.stun){f.stun--;return}
  if(f.attack){
   const a=f.attack
   if(++a.age>=a.wind+(a.kick?24:16))f.attack=null
   return
  }
  const theta=facing(f,g),d=range()
  let forward=0,side=0
  if(f===hero){
   if(down('f')){f.guard=true;return}
   if(down('p')||down('k'))return begin(f,g,down('k'))
   forward=axis()*.065
   side=(down('d')-down('u'))*.082
  }else{
   const incoming=hero.attack
   if(level>1&&incoming&&incoming.age>=13-level*2&&incoming.age<=incoming.wind&&d<2.1&&!incoming.bonus){
    if(level>=4&&turn%3===1){shift(f,theta,0,.085);return}
    if((turn+t-incoming.age)%6<level-1){f.guard=true;return}
   }
   if(d<1.78&&t>=wait){
    begin(f,g,d>1.47||turn%3===0)
    turn++;wait=t+112-level*12
    return
   }
   if(d>1.42)forward=.026+.006*level
   else if(level>=3&&t<wait-6)side=(turn%2?1:-1)*.037
  }
  if(forward||side){
   shift(f,theta,Math.min(forward,Math.max(0,d-1.05)),side)
   f.stride=Math.sin(t*.29)
  }
 }
 function strike(f,g){
  const a=f.attack
  if(!a||a.age!==a.wind)return
  const diff=facing(f,g)-a.aim,d=range()
  const lateral=Math.abs(d*Math.sin(diff))
  if(d>a.reach||Math.cos(diff)<0||lateral>.62){
   if(f===cpu&&lateral>.62&&d<2.3){counter=t+28;announce('KONTER!');beep(760)}
   return
  }
  const block=g.guard
  if(g===cpu&&level>=3&&!a.kick&&!a.bonus&&jabs>=7-level){
   jabs=0;f.stun=24;f.attack=null;g.attack=null
   begin(g,f,false);announce('PARIERT');beep(345)
   return
  }
  if(!block){
   const special=f===cpu&&(level===5||level===2&&!a.kick||level===4&&a.kick)
   const damage=(a.kick?18:12)+(a.bonus?12:0)+(special?4:0)
   g.hp=Math.max(0,g.hp-damage)
   g.stun=a.kick?14:10;g.attack=null
   if(a.bonus)announce('KONTER +12')
  }
  shift(g,a.aim,block?.08:a.kick?.45:.22)
  impact={x:g.x,z:g.z,y:a.kick?1:1.4,at:t,color:block?mint:gold}
  beep(block?300:a.kick?85:145)
 }
 function tick(){
  t++
  advance(hero,cpu);advance(cpu,hero)
  strike(hero,cpu);strike(cpu,hero)
  const delta=facing(hero,cpu)-yaw
  yaw+=.13*Math.atan2(Math.sin(delta),Math.cos(delta))
  if(!hero.hp||!cpu.hp||t===2700){
   finish(hero.hp>cpu.hp)
   if(hero.hp===cpu.hp)$('#status').textContent='Gleichstand – erneut versuchen'
  }
 }
 // Perspektivische Projektion, kleine Polygonflächen von hinten nach vorn zeichnen.
 let cx,cz,zoom,cos,sin,faces=[]
 function project([x,y,z]){
  const u=(x-cx)*cos+(z-cz)*sin,v=(z-cz)*cos-(x-cx)*sin
  const depth=zoom-v*.93-y*.36
  return [320+645*u/depth,243+645*(v*.36-y*.93)/depth,depth]
 }
 function poly(points,color){
  ctx.fillStyle=color;ctx.beginPath()
  for(const [x,y] of points)ctx.lineTo(x,y)
  ctx.closePath();ctx.fill()
 }
 function ground(points,color){poly(points.map(project),color)}
 function disc(x,z,r,color){
  ground(Array.from({length:32},(_,i)=>[x+r*Math.cos(i*Math.PI/16),0,z+r*Math.sin(i*Math.PI/16)]),color)
 }
 function drawUnit(f,g,bright,mid,dark){
  const a=f.attack,angle=a?a.aim:facing(f,g),co=Math.cos(angle),si=Math.sin(angle)
  const win=outro&&f.hp>g.hp?Math.min(1,outro/32):0
  const fall=f.hp?0:Math.min(1,outro/36)
  const width=f===hero?1:[.92,1.28,.85,1.18,1.06][level-1]
  const local=(u,y,v)=>{
   const b=fall*1.52,h=y*(f===hero?1:[1,.94,1.06,1,1.04][level-1])
   const forward=width*u*Math.cos(b)-h*Math.sin(b)+.6*fall
   return [f.x+co*forward-si*v*width,h*Math.cos(b)+u*Math.sin(b)+.32*fall,f.z+si*forward+co*v*width]
  }
  function face(points,color){
   const p=points.map(q=>project(local(...q)))
   faces.push({p,color,d:p.reduce((s,v)=>s+v[2],0)/p.length})
  }
  // Ein Gelenk verbindet zwei achteckige Querschnitte.
  function part(start,end,r,s,palette){
   const [x,y,z]=start,[u,v,w]=end
   const angle=Math.atan2(v-y,u-x)
   function section([i,j,k],radius){
    return Array.from({length:8},(_,n)=>{
     const h=Math.cos(n*Math.PI/4)*radius
     return [i-Math.sin(angle)*h,j+Math.cos(angle)*h,k+Math.sin(n*Math.PI/4)*radius]
    })
   }
   const lo=section(start,r),hi=section(end,s)
   for(let i=0;i<8;i++){
    const j=(i+1)%8
    face([lo[i],lo[j],hi[j],hi[i]],palette[[1,0,1,2,2,1,0,1][i]])
   }
   face(hi,palette[0]);face(lo,palette[2])
  }
  const armor=[bright,mid,dark],steel=['#8b9abe','#38405e','#151632'],glow=[white,bright,mid]
  const extend=a&&!outro?clamp(Math.min((a.age-a.wind+6)/6,(a.wind+10-a.age)/7),0,1):0
  const kick=a?.kick?extend:0,punch=a&&!a.kick?extend:0
  const lean=f.stun?-.24:f.guard?-.1:a&&a.age<a.wind-6?-.12:.05+.21*punch-.19*kick
  const hip=.83+.028*Math.sin(t*.1+f.x)-(f.guard?.12:0),chest=hip+.53
  for(const sign of [-1,1]){
   const k=sign===1?kick:0,step=f.stride*sign
   const knee=[sign*.23+.13+step*.13+k*.47,.49+k*.63,sign*.15]
   const ankle=[sign*.36+step*.21+1.12*k,.12+Math.max(0,step)*.13+.92*k,sign*.19]
   part([0,hip,sign*.1],knee,.17,.13,steel)
   part(knee,ankle,.15,.09,armor)
   part(ankle,[ankle[0]+.22,ankle[1]-.02,ankle[2]],.115,.1,steel)
  }
  part([0,hip-.09,0],[lean*.5,hip+.2,0],.22,.19,steel)
  part([0,hip+.02,0],[0,hip+.09,0],.23,.23,glow)
  part([lean*.5,hip+.18,0],[lean,chest+.05,0],.2,.31,armor)
  part([lean,chest+.03,0],[lean+.04,chest+.22,0],.13,.12,steel)
  part([lean+.04,chest+.15,0],[lean+.04,chest+.42,0],.16,.19,armor)
  part([lean+.12,chest+.26,0],[lean+.12,chest+.34,0],.16,.16,steel)
  part([lean+.17,chest+.29,0],[lean+.17,chest+.32,0],.128,.128,glow)
  if(f===hero||level===1){
   part([lean,chest+.34,0],[lean,chest+.39,0],.213,.21,glow)
   part([lean-.13,chest+.34,0],[lean-.54,chest+.26+.07*Math.sin((t+intro)*.14),0],.066,.03,armor)
  }
  if(f===cpu){
   if(level===1)part([lean,chest+.4,0],[lean,chest+.62,0],.33,.025,armor)
   if(level===3)part([lean,chest+.37,0],[lean-.21,chest+.62,0],.13,.02,glow)
   if(level===4)part([0,hip+.05,0],[-.07,hip-.29,0],.22,.34,armor)
   if(level===5)for(const side of [-1,1])part([lean,chest+.4,side*.1],[lean+.22,chest+.65,side*.25],.087,.01,glow)
  }
  for(const sign of [-1,1]){
   const p=sign===1?punch:0
   const shoulder=[lean,chest,sign*.29]
   const elbow=[lean+.09+p*.46,chest-.32+p*.34,sign*.33]
   const fist=[lean+(f.guard?.36:.47)+p*.53,chest+(f.guard?.26:sign*.09)+p*.04,sign*(f.guard?.13:.22)]
   if(win){elbow[1]+=.57*win;fist[1]+=.75*win;fist[0]-=.36*win}
   if(f===cpu&&level===2)part(shoulder,[lean,chest+.15,sign*.34],.24,.19,armor)
   part(shoulder,elbow,.16,.09,steel)
   part(shoulder,[lean+.02,chest-.14,sign*.31],.19,.17,armor)
   part(elbow,fist,.105,.14,armor)
   part(fist,[fist[0]+.13,fist[1]+.03,fist[2]],f===cpu&&level===2?.23:.15,.12,f.guard?glow:steel)
  }
 }

 function draw(){
  const entry=t===0?1-intro/90:0
  const camera=yaw+entry*.58+(calm?0:.18*Math.sin(outro/36))
  cos=Math.cos(camera);sin=Math.sin(camera)
  cx=(hero.x+cpu.x)/2;cz=(hero.z+cpu.z)/2
  zoom=Math.max(7.6+Math.max(0,range()-3.7)*1.5,5.2+cx*sin-cz*cos)
  zoom+=entry*2
  ctx.save()
  const age=impact?t+outro-impact.at:99
  if(!calm&&age<9)ctx.translate(Math.sin(age*4)*(9-age)*.55,0)
  arenaSky(level,t+intro+outro,camera,poly)
  // Raster auf einer kreisförmigen Plattform, hintere Kante und Leuchtstreifen.
  disc(0,0,4.95,accent);disc(0,0,4.87,floor)
  for(let i=0;i<110;i++){
   const a=i*2.4,r=Math.sqrt(i/110)*4.65,x=r*Math.cos(a),z=r*Math.sin(a)
   ground([[x,0,z],[x+.19,0,z],[x+.19,0,z+.04],[x,0,z+.04]],'#ffffff12')
  }
  for(let i=-4;i<=4;i++){
   const span=Math.sqrt(4.85**2-i*i)
   for(const flip of [false,true]){
    const points=[[i,0,-span],[i+.024,0,-span],[i+.024,0,span],[i,0,span]]
    ground(flip?points.map(([x,y,z])=>[z,y,x]):points,'#58477d')
   }
  }
  for(const r of [2.4,4.4]){
   for(let j=0;j<64;j++){
    const point=(k,d)=>[d*Math.cos(k*Math.PI/32),0,d*Math.sin(k*Math.PI/32)]
    ground([point(j,r),point(j+1,r),point(j+1,r+.042),point(j,r+.042)],j%4?'#7462aa':'#f3bf83')
   }
  }
  for(const f of [hero,cpu]){
   disc(f.x,f.z,.55,'#110e2cbf')
   if(f.attack&&f.attack.age<f.attack.wind){
    const a=f.attack
    const lane=(d,w)=>[f.x+d*Math.cos(a.aim)-w*Math.sin(a.aim),0,f.z+d*Math.sin(a.aim)+w*Math.cos(a.aim)]
    for(const length of [a.reach,a.reach*a.age/a.wind]){
     ground([lane(0,-.62),lane(length,-.62),lane(length,.62),lane(0,.62)],f===cpu?'#ff365a75':'#37ddc944')
    }
   }
  }
  faces=[]
  drawUnit(hero,cpu,'#7effef','#1acabd','#185574')
  drawUnit(cpu,hero,light,paint,shade)
  faces.sort((a,b)=>b.d-a.d)
  for(const face of faces)poly(face.p,face.color)
  if(impact&&age<15){
   const [x,y]=project([impact.x,impact.y,impact.z])
   for(let i=0;i<20;i++){
    const r=age*(3+i%5)+8,u=Math.cos(i*2.4),v=Math.sin(i*2.4)
    poly([[x+u*r,y+v*r],[x+u*r*.55-v*3,y+v*r*.55+u*3],[x+u*r*.55+v*3,y+v*r*.55-u*3]],i%2?white:impact.color)
   }
  }
  ctx.restore()
  box(0,0,640,60,'#100e29')
  arcadeTitle('DU',46,25,22,mint);arcadeTitle(name,561,25,21,light)
  for(const x of [22,368])box(x,34,250,14,'#48365c')
  box(22,34,hero.hp*2.5,14,mint);box(618-cpu.hp*2.5,34,cpu.hp*2.5,14,paint)
  label(String(Math.ceil((2700-t)/60)).padStart(2,'0'),320,44,white,35)
  const over=!hero.hp||!cpu.hp||t>=2700
  const note=over?(hero.hp===cpu.hp?'GLEICHSTAND':hero.hp>cpu.hp?'SIEG':'NIEDERLAGE'):
   t<until?message:hero.guard?'BLOCK':cpu.attack&&cpu.attack.age<cpu.attack.wind?'↑  AUSWEICHEN  ↓':''
  if(!t)arcadeTitle('0'+level+' / '+place,320,353,32,accent)
  if(over)arcadeTitle(outro<30&&(!hero.hp||!cpu.hp)?'K. O.':note,320,351,45,gold)
  else if(note){box(193,340,254,36,'#15102ad9');label(note,320,365,gold,21)}
 }
 return {tick,draw,animate(state){
  if(state==='ready'&&intro<90){intro++;draw()}
  if((state==='won'||state==='lost')&&outro<85){outro=calm?85:outro+1;draw()}
 }}
})

