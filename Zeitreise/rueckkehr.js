// Das Duell von 1972 auf einem perspektivisch projizierten, beleuchteten Spielfeld.
games.push(function returnDuel(level){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let x=161,y=128,a=200,b=200,vx=4.4+level*.5,vy=1.8,p=0,q=0,t=0
 let target=200,previous=0,count=0,forecast=200,serve=0,celebrate=0
 const h=55-3*level,speed=1.15+.38*level,history=[[],[],[]],trail=[],sparks=[]
 const project=(u,v)=>[320+(u-320)*(.81+.00043*v),61+v*.763]
 function burst(color){
  if(!reduced)for(let i=0;i<16;i++)sparks.push({x,y,vx:Math.cos(i*2.4)*(2+i%4),vy:Math.sin(i*2.4)*3,age:0,color})
 }
 function reflect(z){
  const n=((z-8)%768+768)%768
  return 8+Math.min(n,768-n)
 }
 function learn(){
  // Erst nach der Prognose wird der aktuelle Winkel in die Stichprobe aufgenommen.
  const band=history[Math.min(2,Math.floor(y/134))]
  const estimate=band.length?band.reduce((s,n)=>s+n,0)/band.length:0
  forecast=reflect(y+estimate*550)
  band.push(vy/vx)
  if(band.length>5)band.shift()
  count++;previous=t
 }
 function tick(){
  t++
  a=clamp(a+7*(down('d')-down('u')),h,400-h)
  for(const s of sparks){s.x+=s.vx;s.y+=s.vy;s.age++}
  while(sparks.length&&sparks[0].age>18)sparks.shift()
  if(serve>0){serve--;return}
  if(vx>0){
   const weight=Math.min(.65,count*.1)*Math.max(0,1-(t-previous)/64)
   target=x<320?forecast*.6+80:(1-weight)*reflect(y+vy*(600-x)/vx*(.12+level*.05))+weight*forecast
  }else target=200
  b=clamp(b+clamp(target-b,-speed,speed),41,359)
  trail.unshift([x,y]);if(trail.length>16)trail.pop()
  const old=x
  x+=vx;y+=vy
  if(y<8||y>392){y=clamp(y,8,392);vy=-vy;beep(260);burst(white)}
  if((old-320)*(x-320)<=0&&old!==320&&(y<75||y>325)){
   x=old;vx=-vx;burst(gold);beep(300)
  }
  if(vx<0&&old>44&&x<=44&&Math.abs(y-a)<=h+7){
   x=44;vx=-vx;vy=clamp((y-a)*6.8/h,-7,7)
   learn();burst(mint);beep(490)
  }else if(vx>0&&old<596&&x>=596&&Math.abs(y-b)<=48){
   x=596;vx=-vx;vy=clamp((y-b)*.13+Math.sin(t*.07)*1.5,-6,6)
   burst(pink);beep(370)
  }
  if(x<0||x>640){
   if(x>640)p++;else q++
   x=320;y=200;vx=-Math.abs(vx);vy=(p+q)%2?2.45:-2.1
   serve=36;trail.length=0;beep(145)
   if(p===3||q===3)finish(p===3)
  }
 }
 const cyan='#45f8ed',rose='#ff497e',amber='#ffbf4a'
 const court=document.createElement('canvas')
 court.width=1280;court.height=800
 const base=court.getContext('2d')
 base.scale(2,2)
 const path=(c,pts,ink,w=0)=>{
  c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)
  if(w){c.lineWidth=w;c.strokeStyle=ink;c.stroke()}
  else{c.closePath();c.fillStyle=ink;c.fill()}
 }
 function gradient(c,x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function glow(c,x,y,w,h,color){
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function field(){
  const c=base
  let seed=127
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  c.fillStyle='#030713';c.fillRect(0,0,640,400)
  for(const s of [-1,1]){
   const color=s<0?cyan:rose
   glow(c,320+s*244,34,232,138,color+'69')
   for(let j=0;j<6;j++){
    const u=320+s*(100+j*42)
    path(c,[[u,0],[u+s*72,0],[u+s*6,77]],gradient(c,0,0,0,70,'#afdcff00',color+'34'))
   }
   for(let i=0;i<1300;i++){
    const u=rand()*320,v=rand()*51
    c.fillStyle=i%4?color:'#ffffff';c.globalAlpha=rand()**3*.9
    c.fillRect(320+s*u,v,rand()*2.2,rand()*1.4)
   }
   c.globalAlpha=1
   for(let i=0;i<14;i++){
    const u=320+s*(100+i*16)
    c.fillStyle=i%3?color:'#fff';c.fillRect(u,43,11,2)
   }
   for(let i=0;i<28;i++){
    const y=65+12*i,u=320+s*(273+i*2.39)
    path(c,[[u,y],[u+s*40,y-20]],i%4?color+'44':color,2)
   }
  }
  const corners=[[0,0],[640,0],[640,400],[0,400],[0,0]].map(([u,v])=>project(u,v))
  c.lineJoin='round'
  for(const [w,col] of [[31,'#151931'],[27,'#78809a'],[25,'#101324'],[19,'#393c59'],[13,'#040816'],[3,'#daefff']])
   path(c,corners,col,w)
  path(c,corners,gradient(c,0,62,0,367,'#23344b','#111e34','#0a1121','#1b233a'))
  c.save();c.clip()
  for(let i=0;i<2;i++){
   const col=i?rose:cyan,xx=i?610:30
   glow(c,xx,190,228,360,col+'46')
   glow(c,xx,300,108,235,col+'33')
   for(let j=0;j<26;j++){
    const u=320+(i?1:-1)*(65+rand()*224)
    glow(c,u,66,2+rand()*7,40+rand()*130,col+'25')
   }
  }
  for(let i=0;i<14000;i++){
   c.fillStyle=i%2?'#a1caef11':'#00071822'
   c.fillRect(rand()*640,60+rand()*305,rand()*5,.65)
  }
  for(let j=0;j<24;j++)for(let i=0;i<34;i++){
   const p=project(i*20+(j%2)*10,j*17.3)
   c.fillStyle='#d3e8ff48';c.fillRect(...p,1.3,1)
  }
  for(const r of [78,84,108]){
   c.beginPath();c.ellipse(320,214,r,r*.79,0,0,7)
   c.strokeStyle=r===84?'#acc6e655':'#95b0ce22';c.lineWidth=1;c.stroke()
  }
  for(let i=0;i<72;i++){
   const a=i*Math.PI/36
   const pt=r=>[320+Math.cos(a)*r,214+Math.sin(a)*r*.79]
   path(c,[pt(90),pt(i%6?93:99)],'#bed4ec66',1)
  }
  for(let y=0;y<400;y+=13)path(c,[project(320,y),project(320,y+5)],'#b0c2d590',1.3)
  for(const s of [0,640]){
   const col=s?rose:cyan
   for(const d of [0,66]){
    const u=s?s-d:d
    path(c,[project(u,0),project(u,400)],col,d?.7:5)
   }
   for(let i=0;i<32;i++){
    const u=s?625:15
    path(c,[project(u,i*13),project(u,i*13+6)],col+'af',2)
   }
  }
  c.restore()
  for(const y of [0,400])for(let i=0;i<40;i++){
   const col=i<20?cyan:rose
   const pts=[project(i*16,y),project(i*16+12,y)]
   c.shadowColor=col;c.shadowBlur=10;path(c,pts,col,3);c.shadowBlur=0
   path(c,pts,'#ffffff',.9)
  }
  path(c,[[195,0],[445,0],[420,44],[398,53],[242,53],[220,44]],'#050b16')
  path(c,[[195,0],[220,44],[242,53],[398,53],[420,44],[445,0]],'#9baac0',1)
 }
 field()
 function slab(u,v,k,color){
  const [x1,y1]=project(u,v-k),[x2,y2]=project(u,v+k)
  const [mx,my]=project(u,v),length=Math.hypot(x2-x1,y2-y1)
  ctx.save();ctx.translate(mx,my-6);ctx.rotate(-Math.atan2(x2-x1,y2-y1))
  glow(ctx,0,9,65,length,color+'99')
  function shell(x,y,w,h,r,fill){
   ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
  }
  const top=-length/2
  shell(-10,top+7,20,length,5,'#050a19')
  shell(-10,top+3,20,length,5,gradient(ctx,-10,0,10,0,'#1d3346',color,'#09192c'))
  shell(-10,top,20,length,5,gradient(ctx,-10,0,10,0,'#fafcff','#536482','#121b2d','#8296ad','#142335'))
  shell(-7,top+2,14,length-4,4,'#0c1826')
  ctx.shadowBlur=18;ctx.shadowColor=color
  shell(-4,top+6,8,length-12,3,color);ctx.shadowBlur=0
  shell(-2,top+7,2,length-14,1,'#ffffffce')
  for(const s of [-1,1])shell(-6,s*(length/2-4)-1,12,2,1,'#cfdeeb')
  ctx.restore()
 }
 function caption(s,u,v,size,color){
  ctx.fillStyle=color;ctx.font='700 '+size+'px "Segoe UI",sans-serif';ctx.textAlign='center';ctx.fillText(s,u,v)
 }
 function draw(){
  ctx.save()
  ctx.drawImage(court,0,0,640,400)
  const [u,v]=project(x,y),team=vx>0?cyan:rose
  ctx.globalCompositeOperation='lighter'
  for(const [i,j,c] of [[30,a,cyan],[610,b,rose],[320,38,amber],[320,362,amber]]){
   const [px,py]=project(i,j)
   glow(ctx,px,py,90,82,c+'45')
   glow(ctx,px,py+34,14,81,c+'43')
  }
  glow(ctx,u,v,92,58,team+'70')
  glow(ctx,u,v+9,23,10,'#c7fcff88')
  ctx.globalCompositeOperation='source-over'
  for(const j of [37,363])slab(320,j,37,amber)
  slab(30,a,h,cyan);slab(610,b,41,rose)
  if(!reduced){
   ctx.lineCap='round'
   for(let i=1;i<trail.length;i++){
    const points=trail.slice(0,i+1).slice(-2).map(([m,n])=>{const [sx,sy]=project(m,n);return [sx,sy-7]})
    ctx.globalAlpha=(1-i/16)*.76
    path(ctx,points,team,14-i*.84);path(ctx,points,'#ffffff',4-i*.22)
   }
   ctx.globalAlpha=1
   for(const s of sparks){
    ctx.globalAlpha=1-s.age/19
    path(ctx,[project(s.x,s.y),project(s.x+s.vx*2,s.y+s.vy*2)],s.color,1.7)
   }
   ctx.globalAlpha=1
  }
  glow(ctx,u,v-7,30,30,'#f2ffffee')
  const ball=ctx.createRadialGradient(u-3,v-11,.4,u,v-7,10)
  ball.addColorStop(0,'#fff');ball.addColorStop(.63,'#e0faff');ball.addColorStop(.9,team);ball.addColorStop(1,'#fff')
  ctx.fillStyle=ball;ctx.beginPath();ctx.arc(u,v-7,10,0,7);ctx.fill()
  for(const s of [-1,1]){
   const score=s<0?p:q,col=s<0?cyan:rose
   caption(s<0?'DU':'CPU',320+s*82,21,12,col)
   caption(score,320+s*32,40,38,white)
   for(let j=0;j<3;j++)box(316+s*(70+j*11),30,8,4,j<score?col:'#3a475f')
  }
  caption('∶',320,34,22,'#7085a8')
  caption('1 9 7 2     /     H E U T E',320,395,10,'#aac1de')
  if(p===3){
   ctx.globalAlpha=Math.min(1,.5+celebrate/60)
   box(56,134,528,144,'#080e20f5')
   label('Die Technik hat sich verändert.',320,172,mint,22)
   label('Die Freude am Spielen ist geblieben.',320,204,white,21)
   label('Danke für die gemeinsame Zeitreise!',320,251,gold,17)
   ctx.globalAlpha=1
  }
  ctx.restore()
 }
 return {tick,draw,get ballY(){return y},get paddleY(){return a},animate(state){
  if(state==='won'&&celebrate<32){celebrate=reduced?32:celebrate+1;draw()}
 }}
})



