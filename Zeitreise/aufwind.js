let cloudBank
function loadClouds(){
 cloudBank??=[0,1,2].map(n=>{
 const img=new Image()
 img.src='cumulus-'+n+'.png'
 return img
})
}
// Flugrichtung +Z, X quer zur Strecke, Y nach unten. Kamera hinter dem Flugzeug.
games.push(function glide(level){
 loadClouds()
 const options=[['Kurzflügel','Segelflügel','Sportflügel'],['Solo','Twin','Triple'],['Klassisch','Doppelleitwerk'],['Arktis','Lagune','Sonnengelb','Rubin']]
 const categories=['Flügel','Triebwerk','Leitwerk','Lackierung']
 const config=[1,0,0,0]
 try{
  const saved=JSON.parse(localStorage.getItem('aufwind-config'))
  options.forEach((list,i)=>{if(Number.isInteger(saved?.[i])&&list[saved[i]])config[i]=saved[i]})
 }catch{}
 let x=0,y=200,z=0,vx=0,vy=0,t=0,clock=0,passed=0,flight=false,boost=100,boosting=false
 let model,ended='',rollout=0
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const radius=62-level*5
 const gates=Array.from({length:level+3},(_,i)=>({
  x:Math.cos(i*1.78+level*.62)*(58+level*9),
  y:200+Math.sin(i*2.35+level)*(42+level*4),z:455+i*(450-20*level)
 }))
 const mass=()=>1+[0,.18,.09][config[0]]+config[1]*.19+.08*config[2]
 const speed=()=>2.05+level*.14+config[1]*.31-[0,.21,.08][config[0]]
 const agility=()=>Math.max(.17,[.245,.19,.225][config[0]]*(1+.14*config[1])/mass())
 const stability=()=>.901-.032*config[2]
 const wind=d=>Math.sin(d/128+level)*(.024+.007*level)
 function equip(k){
  config[k]=(config[k]+1)%options[k].length
  model=null
  try{localStorage.setItem('aufwind-config',JSON.stringify(config))}catch{}
  beep(290+80*k)
 }
 function tick(){
  t++
  if(!flight){
   for(let i=0;i<4;i++)if(tap.has(String(i+1)))equip(i)
   if(tap.has('l'))equip(0)
   if(tap.has('r'))equip(1)
   if(tap.has('u')||tap.has('f'))flight=true
   return
  }
  boosting=down('f')&&boost>=1
  boost=clamp(boost+(boosting?-1:down('f')?0:.19),0,100)
  const dz=speed()*(boosting?1.48:1)
  const turbulence=wind(z)*(config[2]?.5:1)
  vx=vx*stability()+axis()*agility()+turbulence*.48
  vy=vy*stability()+(down('d')-down('u'))*agility()-turbulence+[.012,-.009,0][config[0]]
  const oldX=x,oldY=y
  x=clamp(x+vx,-225,225);y+=vy;z+=dz
  const gate=gates[passed]
  if(y<49||y>361){ended='Flugzone verlassen';return finish(false)}
  if(z>=gate.z){
   const f=(gate.z-z+dz)/dz
   if(Math.hypot(oldX+f*(x-oldX)-gate.x,oldY+f*(y-oldY)-gate.y)>radius){
    ended='Tor verfehlt';return finish(false)
   }
   passed++;beep(520+passed*40)
   if(passed===gates.length){ended='Kurs geschafft';finish(true)}
  }
 }
 const peaks=document.createElement('canvas')
 peaks.width=2360;peaks.height=490
 const c=peaks.getContext('2d')
 c.scale(2,2)
 let seed=873
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let row=0;row<3;row++){
  const g=c.createLinearGradient(0,0,0,235)
  g.addColorStop(0,['#f9d6c1','#878aac','#2e4a6b'][row])
  g.addColorStop(1,['#fdceb0','#cca8a7','#284268'][row])
  const skyline=[]
  let jag=0
  for(let i=0;i<2360;i++){
   const u=i*.5+row*312
   jag=jag*.89+rand()*2.2-1.1
   const h=Math.abs(Math.sin(u*.012)*Math.cos(u*.028))
   skyline.push(113+row*37-86*h+6*Math.cos(u*.095)+jag)
  }
  c.save();c.beginPath();c.moveTo(0,246)
  skyline.forEach((v,i)=>c.lineTo(i/2,v));c.lineTo(1180,246);c.closePath();c.clip()
  c.fillStyle=g;c.fillRect(0,0,1180,246)
  for(let i=0;i<2340;i++){
   const v=skyline[i],u=i/2
   c.fillStyle=skyline[i+11]>v?'#fff5ef4d':'#26366324'
   c.beginPath();c.moveTo(u,v);c.lineTo(u+1.6,v+1)
   c.lineTo(u-22*rand()+6,v+6+rand()*48);c.fill()
  }
  c.restore()
 }
 function cloud(n,u,v,w,opacity){
  const img=cloudBank[n]
  if(!img.naturalWidth)return
  ctx.globalAlpha=opacity;ctx.drawImage(img,u,v,w,w*.495);ctx.globalAlpha=1
 }
 function atmosphere(){
  const drift=z*.021+clock*.018
  const sky=ctx.createLinearGradient(0,0,0,330)
  sky.addColorStop(0,'#103264');sky.addColorStop(.33,'#478ec1')
  sky.addColorStop(.57,'#ffb08d');sky.addColorStop(.8,'#ffdac1');sky.addColorStop(1,'#71688b')
  bg(sky)
  const sun=512-z*.026
  for(let i=0;i<10;i++)cloud(i%3,(i*143+2400-drift*.53)%1200-280,33+i*73%109,90+i%4*58,.14)
  const light=ctx.createRadialGradient(sun,157,17,sun,157,244)
  light.addColorStop(0,'#fffddf');light.addColorStop(.14,'#ffdd9ad9');light.addColorStop(.6,'#ffad733f');light.addColorStop(1,'#ff935900')
  box(0,0,640,400,light)
  ctx.fillStyle='#fffee3';ctx.beginPath();ctx.arc(sun,157,22,0,7);ctx.fill()
  for(let j=0;j<9;j++)cloud(j%3,(j*135+2180-drift)%1080-245,158+Math.sin(j)*17,248,.76)
  ctx.drawImage(peaks,-z*.135,158,1180,245)
  for(let i=0;i<9;i++){
   const u=(i*204+3672-z*.24-clock*.036)%1836-370
   cloud(i%3,u,231+Math.sin(i*7)*34,374,.9)
  }
  for(let j=0;j<6;j++){
   const u=(j*369+6642-z*.52-clock*.057)%2214-630
   cloud((j+2)%3,u,263+Math.sin(j*4)*46,640,1)
  }
  const shade=ctx.createLinearGradient(0,0,0,400)
  shade.addColorStop(0,'#071c3ba1');shade.addColorStop(.3,'#10204f00')
  shade.addColorStop(.59,'#11143300');shade.addColorStop(1,'#0c183cd6')
  box(0,0,640,400,shade)
 }
 function textAt(s,x,y,size,color=white,weight=600,align='left'){
  ctx.font=weight+' '+size+'px "Segoe UI", Arial, sans-serif'
  ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(s,x,y)
 }
 function panel(x,y,w,h,r,fill,border='#ffffff38'){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r)
  ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=border;ctx.lineWidth=.8;ctx.stroke()
 }

 function hangar(){
  textAt('AUFWIND',26,42,26,'#fff',800)
  textAt('KONFIGURATION    /    0'+level,28,61,11,'#ccedff')
  textAt('Masse   '+mass().toFixed(2).replace('.',','),611,36,14,'#fff',650,'right')
  textAt('Tempo   '+Math.round(speed()*60)+' m/s',611,55,12,'#dcf6ff',600,'right')
  const age=still?0:clock+t
  model(333,147,2.25,-.53+.25*Math.sin(age*.014),.54+.04*Math.sin(age*.017),-.08,true,age)
  panel(12,267,616,123,17,'#071c35ee')
  for(let i=0;i<4;i++){
   const u=22+i%2*211,v=275+Math.floor(i/2)*55
   panel(u,v,204,49,9,'#16314a')
   textAt((i+1)+'   '+categories[i].toUpperCase(),u+11,v+16,10,'#9cc1da')
   textAt(options[i][config[i]],u+10,v+38,17,'#fff',650)
   textAt('›',u+182,v+33,23,mint)
  }
  panel(446,275,171,104,10,'#8dfde5')
  textAt('Starten',531,323,21,'#09223b',750,'center')
  textAt('LEERTASTE',531,345,11,'#164151',650,'center')
 }
 function course(){
  const depth=z+rollout
  const camX=x*.84,camY=y*.86-12
  const project=(u,v,d)=>{
   const f=350/(d-depth+125)
   return [320+(u-camX)*f,143+(v-camY)*f]
  }
  // Unter dem Kurs läuft ein Fluss durch ein in die Tiefe projiziertes Tal.
  function bank(d,n){
   const u=82*Math.sin(d*.007)
   const k=Math.abs(n)
   const side=Math.sign(n)
   const height=26*Math.cos(d*.031+n)+42*Math.sin(d*.012+n)
   const offset=k<3?0:12*Math.sin(d*.083+n*32)+6*Math.cos(d*.145+n*2)
   return project(u+side*[0,66,85,125,190,268,355,505,790][k],454-[0,0,9,20,37,59,80,109,130][k]+height*k*.16+offset,d)
  }
  function facet(a,b,c,r,g,bv,fog){
   ctx.fillStyle=ctx.strokeStyle='rgb('+[r+(244-r)*fog,g+(183-g)*fog,bv+(157-bv)*fog].map(Math.round).join(',')+')'
   ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.closePath()
   ctx.lineWidth=.65;ctx.stroke();ctx.fill()
  }
  let far
  for(let i=Math.floor(depth/18)+68;i>=Math.floor(depth/18)-2;i--){
   const d=i*18
   const fog=clamp((d-depth)/1200,0,1)
   const near=Array.from({length:17},(_,j)=>bank(d,j-8))
   if(far)for(let n=0;n<16;n++){
    const a=near[n],b=near[n+1],c=far[n+1],e=far[n]
    const river=n===7||n===8,beach=n===6||n===9
    const light=river?Math.sin(i*12)*7:beach?12:Math.max(-18,Math.min(50,(a[1]-e[1])*1.5+Math.sin(n*17+i)*14))
    const [r,g,h]=river?[44,138,169]:beach?[142,130,114]:n<7?[56,88,103]:[24,55,78]
    facet(a,b,c,r+light,g+light,h+light,fog)
    facet(a,e,c,r+light+9,g+light+7,h+light+6,fog)
   }
   far=near
  }
  const mist=ctx.createLinearGradient(0,151,0,260)
  mist.addColorStop(0,'#ffdea000');mist.addColorStop(.4,'#ffdbb99c');mist.addColorStop(1,'#ffb07500')
  box(0,151,640,110,mist)
  if(!still){
   ctx.lineWidth=boosting?1.5:.85
   for(let j=0;j<68;j++){
    const dz=(j*173-depth%480+480)%480
    const a=project(x+Math.cos(j*2.4)*143,y+Math.sin(j*2.4)*88,dz)
    const b=project(x+Math.cos(j*2.4)*143,y+Math.sin(j*2.4)*88,dz+(boosting?27:8))
    ctx.strokeStyle='rgba(233,250,255,'+(.6*(1-dz/480))+')'
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()
   }
  }
  const passedNear=[]
  function hoop(g,i,front){
   const delta=g.z-depth
   if(delta< -99||delta>1290)return
   const [u,v]=project(g.x,g.y,g.z),r=350*radius/(delta+125)
   const col=i<passed?'#97ff9c':i===passed?'#62fff3':'#d7efff'
   ctx.save();ctx.translate(u,v)
   ctx.globalAlpha=clamp(1-delta/1510,.17,1)
   const width=clamp(r*.087,2,34)
   function arc(a,b,w,color){
    ctx.beginPath();ctx.arc(0,0,r,a,b)
    ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
   }
   arc(0,7,width*1.4,'#10233b')
   ctx.shadowBlur=front?21:8;ctx.shadowColor=col
   arc(0,7,width*.79,col);ctx.shadowBlur=0
   arc(0,7,width*.22,'#ffffff')
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    arc(a-.038,a+.038,width*1.49,'#29415b')
    arc(a-.026,a+.026,width*.42,col)
   }
   if(i===passed&&delta>180){
    ctx.fillStyle='#061d34c9';ctx.beginPath();ctx.arc(0,0,10,0,7);ctx.fill()
    textAt(String(i+1),0,4,12,white,700,'center')
   }
   ctx.restore()
  }
  for(let i=gates.length-1;i>=0;i--){
   const g=gates[i]
   if(g.z>=depth)hoop(g,i,false)
   else passedNear.push(i)
  }
  const [u,v]=project(x,y,depth)
  const roll=clamp(vx*.26,-.64,.64)
  if(boosting&&!still){
   const trail=ctx.createLinearGradient(0,v,0,v+105)
   trail.addColorStop(0,'#61f9ffac');trail.addColorStop(1,'#0ebafa00')
   ctx.fillStyle=trail
   for(const side of [-1,1]){
    const tip=[47,72,59][config[0]]*side
    ctx.beginPath();ctx.moveTo(u+tip,v+tip*roll)
    ctx.lineTo(u+tip*1.6-vx*20,v+105);ctx.lineTo(u+tip-6*side,v+tip*roll+3);ctx.fill()
   }
  }
  model(u,v,.87,-Math.PI/2+vx*.061,.29-vy*.07,roll,boosting,t)
  for(const i of passedNear)hoop(gates[i],i,true)
  const gate=gates[passed]
  if(gate&&!ended){
   const dx=gate.x-x,dy=gate.y-y,angle=Math.atan2(dy,dx)
   const aligned=Math.hypot(dx,dy)<=radius
   ctx.save();ctx.translate(u,v-54)
   ctx.fillStyle='#082034d9';ctx.beginPath();ctx.arc(0,0,12,0,7);ctx.fill()
   if(aligned)textAt('✓',0,5,16,mint,700,'center')
   else{
    ctx.rotate(angle);ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(-5,-6);ctx.lineTo(-2,0);ctx.lineTo(-5,6);ctx.fillStyle=gold;ctx.fill()
   }
   ctx.restore()
  }
  panel(12,11,166,35,13,'#0b223ce0')
  textAt('Tore   '+passed+' / '+gates.length,26,34,15,'#fff',700)
  textAt(Math.max(0,Math.ceil((gate?.z??z)-z))+' m',165,34,14,mint,600,'right')
  panel(452,11,176,35,13,'#0b223ce0')
  textAt(wind(z)>0?'↑ Wind':'↓ Wind',466,34,14,white)
  textAt('Höhe '+Math.round(361-y)+' m',615,34,14,y<85||y>325?gold:white,600,'right')
  panel(206,356,228,33,13,'#0b223cd9')
  textAt('BOOST',220,377,12,white);box(274,369,141,6,'#42617c');box(274,369,1.41*boost,6,mint)
  if(ended){panel(179,126,282,54,14,'#0b223ce8');textAt(ended,320,160,20,white,700,'center')}
 }
 function draw(){
  ctx.save()
  model??=sailplane(...config)
  ctx.translate(-x*.075,(200-y)*.058)
  ctx.translate(320,200);ctx.scale(1.09,1.09);ctx.translate(-320,-200)
  atmosphere()
  ctx.restore()
  ctx.save()
  if(flight)course();else hangar()
  ctx.restore()
 }
 function point(px,py,click){
  if(!click||flight||py<275||py>379||px<22||px>617)return
  if(px>=446)flight=true
  else equip((px<233?0:1)+(py>=330?2:0))
 }
 return {tick,draw,point,fullCanvas:true,animate(state){
  if(state==='ready'&&(!still||clock<4)){clock++;draw()}
  if(state==='won'&&rollout<102){rollout=still?102:rollout+speed();draw()}
 },get height(){return y},get lateral(){return x},get nextGate(){return gates[passed]},get position(){return z}}
})
