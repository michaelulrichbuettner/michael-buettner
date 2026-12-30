// Zehnerstelle = Reihe, Einerstelle = Spalte. Nur gemeinsame Kanten verbinden Würfel.
games.push(function buildWorld(level){
 const [gems,reefs,budget]=[
  [[],[],11],
  [[24],[34,35],10],
  [[22,46],[33,35,25,26,44],11],
  [[12,55,17],[23,24,34,36,46,47],14],
  [[51,13,56,18],[22,32,34,35,37,47,45,24,27],16]
 ][level-1]
 const blocks=new Set(),land=new Set([30,39,...gems])
 const cells=Array.from({length:70},(_,i)=>i).filter(i=>i%10>0&&i%10<9)
 const pos=id=>[320+(id%10-4.5-Math.floor(id/10)+3)*36,201+(id%10-4.5+Math.floor(id/10)-3)*18]
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const islands=[10,20,30,40,50,19,29,39,49,59]
 const tiles=[...islands,...cells].sort((a,b)=>pos(a)[1]-pos(b)[1])
 const ripples=[],route=[]
 let frame=0,ending=0
 let cursor=31,t=0,hint='',until=0,connected=new Set([30])
 function toggle(id){
  if(land.has(id)||reefs.includes(id))return
  if(blocks.has(id))blocks.delete(id)
  else if(blocks.size<budget)blocks.add(id)
  else{hint='Keine Würfel übrig · Brücke umbauen';until=t+110;return}
  ripples.push({id,start:frame,placed:blocks.has(id)})
  until=0;beep(280+blocks.size*25)
  connected=new Set([30])
  const from=new Map()
  for(const a of connected)for(const b of [a-1,a+1,a-10,a+10]){
   if(!connected.has(b)&&Math.abs(b%10-a%10)<=1&&(land.has(b)||blocks.has(b))){connected.add(b);from.set(b,a)}
  }
  if([...land].every(b=>connected.has(b))){
   for(let id=39;id!==undefined;id=from.get(id))route.unshift(id)
   finish(true)
  }
 }
 function point(x,y,click){
  const id=cells.find(i=>{
   const [u,v]=pos(i)
   return Math.abs(x-u)/36+Math.abs(y-v)/18<=1
  })
  if(id===undefined)return
  cursor=id
  if(click)toggle(id)
 }
 function tick(){
  t++;frame++
  for(const [k,d] of [['u',-10],['d',10],['l',-1],['r',1]])if(tap.has(k)&&cells.includes(cursor+d))cursor+=d
  if(tap.has('f'))toggle(cursor)
 }
 // Orthografische Projektion. Ein Rasterfeld ist 72 × 36, alle Höhen nach oben.
 const themes=[
  ['Lagune','#b5de55','#4d9d35','#246442','#10527a','#39dcca'],
  ['Ahornbucht','#ffb43f','#d96228','#8d392f','#214662','#65cbc2'],
  ['Frostfjord','#efffff','#92cbd1','#3d7585','#11375b','#72d9eb'],
  ['Kirschhain','#ffdbd8','#f57b93','#984368','#263f73','#4ccecb'],
  ['Abendriff','#ffc957','#e7783a','#87384c','#242356','#579bb3']
 ]
 const [region,leaf,green,forest,deep,shallow]=themes[level-1]
 const grass=level===3?['#eefbff','#aed5db','#558b9c']:level===5?['#dcaf55','#968141','#615131']:['#c2e663','#85bb37','#48783d']
 let seed=1
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function path(points){
  ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y)
  ctx.closePath()
 }
 function poly(color,...points){path(points);ctx.fillStyle=color;ctx.fill()}
 function line(color,w,...points){
  ctx.beginPath();for(const p of points)ctx.lineTo(...p)
  ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
 }
 function diamond(x,y,r){return [[x-r,y],[x,y-r/2],[x+r,y],[x,y+r/2]]}
 function cube(x,y,r,h,top,l,rgt){
  poly(l,[x-r,y-.2],[x,y+r/2-.2],[x,y+r/2+h],[x-r,y+h])
  poly(rgt,[x-.3,y+r/2-.2],[x+r,y-.2],[x+r,y+h],[x-.3,y+r/2+h])
  poly(top,...diamond(x,y,r))
 }
 function glow(x,y,w,h,tint){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h)
  const g=ctx.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,tint);g.addColorStop(1,tint.slice(0,7)+'00')
  ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 // Ein gekacheltes Lichtmuster für die unter der Oberfläche gebrochenen Sonnenstrahlen.
 const light=document.createElement('canvas')
 light.width=512;light.height=256
 const c=light.getContext('2d'),img=c.createImageData(512,256)
 for(let j=0;j<256;j++)for(let i=0;i<512;i++){
  const u=i*Math.PI/256,v=j*Math.PI/128
  const a=u*5+.45*Math.cos(8*v+Math.sin(u*3))+.16*Math.sin(u*15+v*9)
  const b=v*5+.56*Math.sin(7*u+v)+.15*Math.sin(12*v-7*u)
  const f=Math.abs(Math.sin(a)+Math.sin(b)+.47*Math.cos(a-b))
  const k=(j*512+i)*4
  img.data[k]=207;img.data[k+1]=255;img.data[k+2]=240
  img.data[k+3]=12+100*Math.exp(-f*13)+16*Math.cos(b+u*4)
 }
 c.putImageData(img,0,0)
 const sea=ctx.createLinearGradient(0,0,120,400)
 sea.addColorStop(0,deep);sea.addColorStop(.52,shallow);sea.addColorStop(1,deep)
 function water(age){
  bg(sea)
  glow(311,203,280,191,'#00235bb5')
  glow(548,53,206,149,level===5?'#ff8b6699':'#fff6b977')
  for(const id of islands){
   const [x,y]=pos(id)
   glow(x,y+15,111,61,shallow+'bc')
   poly('#f2d89c87',...diamond(x+4,y+11,48))
  }
  for(const [x,y] of [[15,63],[613,133],[94,336],[540,348],[418,43],[45,267]]){
   glow(x,y,60,35,shallow+'c2')
   for(let i=0;i<24;i++){
    const u=x+random()*69-34,v=y+random()*28-14
    poly(i%2?'#0c73765e':'#f3d87c44',...diamond(u,v,random()*14+4))
   }
  }
  for(let i=0;i<12;i++){
   const u=700-(i*137+age*.48)%800,v=229+Math.sin(i*17)*84+Math.cos(i+age*.02)*9
   poly('#062e4280',[u-9,v],[u,v-3],[u+11,v],[u,v+3])
   poly('#072e4b7a',[u+7,v],[u+15,v-3],[u+15,v+3])
  }
  ctx.globalAlpha=.48
  for(let i=-1;i<3;i++)for(let j=-1;j<3;j++)
   ctx.drawImage(light,Math.floor(i*320+(age*.15)%320),Math.floor(j*160+(age*.043)%160),320,160)
  ctx.globalAlpha=.23
  for(let i=-1;i<3;i++)for(let j=0;j<3;j++)
   ctx.drawImage(light,Math.floor(i*401-(age*.21)%401),j*201,401,201)
  ctx.globalAlpha=1
  for(let i=0;i<340;i++){
   const u=random()*645,v=random()*400,w=random()*10
   ctx.globalAlpha=.08+.46*Math.max(0,Math.sin(age*.045+i))**4
   box(u+Math.cos(age*.028+i)*3,v,w,1,white)
  }
  ctx.globalAlpha=1
  for(const id of cells){
   const [x,y]=pos(id)
   poly('#042c4c48',...diamond(x,y,36))
   path(diamond(x,y,35));ctx.strokeStyle='#e2ffff65';ctx.lineWidth=.85;ctx.stroke()
   poly('#e2ffff8a',...diamond(x,y,2))
  }
 }
 function island(x,y,id){
  cube(x,y+10,36,12,'#ba8144','#b88850','#70483a')
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const u=x+s*(i*6+3),v=y+17-i*3
   const color=s<0?'#e4ad6866':'#462e3255'
   poly(color,[u-3,v+8],[u+3,v+8-s*3],[u+3,v+13-s*3],[u-3,v+13])
  }
  cube(x,y+3,36,9,grass[2],grass[1],grass[2])
  cube(x,y,36,5,...grass)
  for(let i=0;i<34;i++){
   const a=random()*28-14,b=random()*28-14
   poly(i%2?'#ffffff35':'#435c261f',...diamond(x+a-b,y+(a+b)*.5,random()*4+1))
  }
  for(let i=0;i<6;i++){
   const u=x+random()*40-20,v=y+random()*8-4
   box(u,v-4,1,5,grass[2])
   box(u-1,v-5,3,3,i%2?white:'#ff8536')
  }
 }
 function pine(x,y,s){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s)
  poly('#17261655',[0,0],[-32,-2],[-39,4],[-14,7],[5,3])
  cube(0,-17,5,18,'#c38b54','#83522d','#503438')
  for(let j=0;j<4;j++){
   const r=21-j*4,v=-22-j*10
   cube(0,v,r,9,leaf,green,forest)
   for(let k=0;k<4;k++){
    const u=(random()-.5)*r
    cube(u,v-2,3,3,'#ffffff3b','#ffffff17','#00000018')
   }
  }
  cube(0,-61,5,8,leaf,green,forest)
  ctx.restore()
 }
 function flag(x,y,tint,age){
  poly('#1a252540',[x-4,y],[x-33,y+4],[x-26,y+6],[x+5,y])
  cube(x,y-7,10,7,'#f2ddaa','#a7754a','#643a30')
  cube(x,y-55,2.4,49,'#fff0ac','#a96631','#5c3422')
  cube(x,y-59,4,4,'#fff7c0','#ffc455','#d7743a')
  for(let j=0;j<31;j++){
   const v=y-53+Math.sin(j*.21-age*.07)*2
   box(x+j,v,1.3,20-Math.max(0,j-22)*.9,tint)
   box(x+j,v,1.3,1.3,'#ffffffbb')
   if(Math.cos(j*.21-age*.07)<0)box(x+j,v+2,1.3,15,'#14283d33')
  }
 }
 function crystal(x,y,on,age){
  const v=y-25+Math.sin(age*.054+x)*2.8
  const colors=on?['#caffee','#34feca','#078f81']:['#fffbd1','#ffc21a','#ff690e']
  cube(x,y-4,13,5,'#4e5562','#383950','#20293d')
  glow(x,v,39,39,colors[1]+'d9')
  poly(colors[0],[x,v-18],[x-11,v],[x,v+14])
  poly(colors[1],[x,v-18],[x+11,v],[x,v+14])
  poly(colors[2],[x+11,v],[x,v+14],[x,v+2])
  poly('#ffffff',[x,v-18],[x-2,v-3],[x-9,v])
  for(let j=0;j<5;j++)box(x+14*Math.cos(j*2.7+age*.02),v+10-(age*.28+j*13)%37,2,2,white)
 }
 function rocks(x,y,id){
  for(const [a,b,r,h] of [[-11,0,13,12],[2,-3,16,24],[13,4,9,9],[-6,7,8,7]]){
   cube(x+a,y+b-h,r,h+7,'#bacacf','#778998','#354761')
   cube(x+a,y+b-h-2,r-2,3,'#d7e5df','#94a6b0','#536275')
   line('#2b3c5977',1.3,[x+a+4,y+b-h+6],[x+a+2,y+b-h+10],[x+a+4,y+b+4])
  }
 }
 function bridge(x,y,on){
  cube(x,y+3,35,11,'#aa7848','#7d4929','#4f3030')
  cube(x,y,35,4,'#aa7848','#e7ad61','#875138')
  for(let j=0;j<5;j++){
   const u=x-28+7*j,v=y-j*3.5
   const col=on?['#ffcf80','#edaa58','#f4bd6f'][j%3]:'#b99e8b'
   poly(col,[u-6,v],[u+.5,v-3.25],[u+34,v+13.5],[u+27.5,v+16.75])
   line('#61341655',.75,[u+1,v+1],[u+13,v+7])
   for(const a of [2,25])box(u+a,v+a*.5-2,2,2,'#733921')
  }
  if(on)line('#ffebad',1.4,[x-34,y],[x,y-17],[x+34,y])
 }
 function hud(text,x,y,size,color=white){
  ctx.fillStyle=color;ctx.font='700 '+size+'px "Segoe UI",sans-serif';ctx.textAlign='center';ctx.fillText(text,x,y)
 }
 function panel(x,y,w,h){
  ctx.fillStyle='#08283bea';ctx.strokeStyle='#c1ffff49';ctx.lineWidth=1
  ctx.beginPath();ctx.roundRect(x,y,w,h,9);ctx.fill();ctx.stroke()
 }
 function walker(){
  const at=Math.min(route.length-1,ending/10)
  const [u,v]=pos(route.length?route[Math.floor(at)]:30)
  const [a,b]=pos(route.length?route[Math.min(route.length-1,Math.floor(at)+1)]:30)
  const x=u+(a-u)*(at%1)-9,y=v+(b-v)*(at%1)+7
  const step=Math.sin(at*Math.PI*2)*2
  for(const s of [-1,1])cube(x+s*3,y-5-s*step,3,5,'#52423d','#293446','#192335')
  cube(x,y-14,6,9,'#ffb837','#ff8a2c','#bc4a28')
  cube(x,y-22,7,9,'#ffc890','#ffbd87','#b96941')
  cube(x,y-26,8,6,'#653d26','#45232a','#301d22')
  box(x+3,y-18,2,2,'#26242e')
 }
 function draw(){
  const age=still?0:frame
  seed=2371
  ctx.save();ctx.lineJoin='round'
  water(age)
  for(const id of tiles){
   const [x,y]=pos(id)
   if(land.has(id)||islands.includes(id)||blocks.has(id)||reefs.includes(id)){
    glow(x-8,y+12,49,26,'#06283caa')
    poly('#08233260',...diamond(x-7,y+13,36))
   }
  }
  for(const id of tiles){
   const [x,y]=pos(id)
   seed=id*7387+4
   if(islands.includes(id)||gems.includes(id)){
    island(x,y,id)
    if(id===30||id===39)flag(x,y,id===30?mint:pink,age)
    else if(gems.includes(id))crystal(x,y,connected.has(id),age)
    else{
     pine(x+4,y,id===10?.7:.72+random()*.29)
     pine(x-14,y+3,.44)
    }
   }else if(reefs.includes(id))rocks(x,y,id)
   else if(blocks.has(id)){
    const drop=ripples.findLast(e=>e.id===id&&e.placed)
    bridge(x,y-(drop&&!still?Math.max(0,8-frame+drop.start)**2*.36:0),connected.has(id))
   }
  }
  if(!route.length){
   const [x,y]=pos(cursor)
   const blocked=land.has(cursor)||reefs.includes(cursor)
   if(!blocked&&!blocks.has(cursor))poly('#fff8d449',...diamond(x,y,33))
   path(diamond(x,y,34));ctx.lineWidth=2.5
   ctx.shadowBlur=8;ctx.shadowColor='#103447';ctx.strokeStyle=blocked?pink:'#fff7dd';ctx.stroke();ctx.shadowBlur=0
   if(!blocked)hud(blocks.has(cursor)?'−':'+',x,y+6,21)
  }
  for(const e of ripples){
   const f=(frame-e.start)/28
   if(still||f>1)continue
   const [x,y]=pos(e.id)
   ctx.globalAlpha=1-f
   ctx.beginPath();ctx.ellipse(x,y+6,20+f*30,10+f*15,0,0,7);ctx.lineWidth=1.6;ctx.strokeStyle=white;ctx.stroke()
   for(let i=0;i<10;i++){
    const a=6.28*i/10
    box(x+Math.cos(a)*(26+20*f),y+Math.sin(a)*16-18*Math.sin(f*Math.PI),3,3,white)
   }
   ctx.globalAlpha=1
  }
  while(ripples.length&&frame-ripples[0].start>28)ripples.shift()
  walker()
  panel(12,10,161,34);panel(450,10,178,34)
  cube(32,23,11,8,'#ffdc90','#dd9044','#955333')
  hud((budget-blocks.size)+' / '+budget+' Würfel',105,33,16)
  if(gems.length){
   poly(gold,[469,16],[477,27],[469,38],[461,27])
   hud(gems.filter(i=>connected.has(i)).length+' / '+gems.length+' Kristalle',551,33,16)
  }else hud('01   /   '+region,539,33,16,mint)
  const message=route.length?'Brücke fertig!':t<until?hint:connected.has(39)?'Verbinde noch alle Kristalle':region+'   ·   Türkis → Rot'
  const w=Math.max(216,message.length*8.6+28)
  panel(320-w/2,359,w,33);hud(message,320,381,15,route.length?mint:white)
  ctx.restore()
 }
 return {tick,draw,point,get remaining(){return budget-blocks.size},animate(state){
  if(state==='ready'&&!still){frame++;draw()}
  if(state==='won'&&ending<route.length*10){
   ending=still?route.length*10:ending+1;frame++;draw()
  }
 },goal:'Baue eine Brücke von der türkisen zur roten Fahne. Die Würfel müssen sich an einer Kante berühren.'+(gems.length?' Verbinde auch alle goldenen Kristalle. Graue Felsen sind gesperrt.':'')+' Entfernte Würfel bekommst du zurück.'}
})
