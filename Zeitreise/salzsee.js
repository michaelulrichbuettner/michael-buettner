// Fernsicht über dem Salzsee. Die aufwendigeren Schichten entstehen einmal beim Laden.
function saltLake(){
 let seed=127
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function layer(w,h,paint){
  const el=document.createElement('canvas')
  el.width=w*2;el.height=h*2
  const c=el.getContext('2d');c.scale(2,2);paint(c)
  return el
 }
 const sky=layer(980,275,c=>{
  const g=c.createLinearGradient(0,0,0,265)
  for(const [y,col] of [[0,'#1b4357'],[.28,'#739498'],[.57,'#ffb171'],[.81,'#ffe9b6'],[1,'#e1ac84']])g.addColorStop(y,col)
  c.fillStyle=g;c.fillRect(0,0,980,275)
  for(let n=0;n<59;n++){
   const x=rnd()*990,y=rnd()*134,scale=.3+rnd()*.9
   for(let j=0;j<90;j++){
    const u=rnd(),h=Math.sin(u*Math.PI)*scale*20*rnd()
    c.fillStyle=j%3?'#283c5720':'#ffc08824'
    c.beginPath();c.ellipse(x+u*155*scale,y-h*.6,5+rnd()*23,h*.4+.4,0,0,7);c.fill()
   }
  }
  for(let i=0;i<380;i++){
   c.fillStyle='#ffedd788';c.fillRect(rnd()*980,rnd()**3*77,.2+rnd(),.8)
  }
 })
 const ridges=[0,1,2].map(n=>layer(1350,270,c=>{
  const edge=[],haze=c.createLinearGradient(0,93,0,265)
  haze.addColorStop(0,['#747780','#465965','#173d48'][n])
  haze.addColorStop(1,['#ffc697','#e9a47e','#996f5b'][n])
  let noise=0
  for(let i=0;i<2700;i++){
   const u=i*.5+340*n
   noise=noise*.91+(rnd()-.5)*3
   const h=Math.abs(Math.sin(u*.012+n*7)*Math.sin(u*.022+1))
   edge.push(193+n*26-h*(89-n*9)-8*Math.cos(u*.071)+noise)
  }
  c.beginPath();c.moveTo(0,270)
  edge.forEach((v,i)=>c.lineTo(i/2,v));c.lineTo(1350,270);c.closePath()
  c.fillStyle=haze;c.fill();c.clip()
  for(let i=0;i<2700;i++){
   const u=i/2,v=edge[i],k=(edge[i+6]||v)-v
   c.fillStyle=k>0?'#ffe4a529':'#19364728'
   c.beginPath();c.moveTo(u,v);c.lineTo(u+1,v);c.lineTo(u+12+rnd()*16,v+rnd()*65);c.fill()
  }
 }))
 const ruins=layer(1160,270,c=>{
  for(const [x,y,s] of [[133,174,1.3],[680,194,.86],[1040,135,1.55]]){
   c.save();c.translate(x,y);c.scale(s,s)
   for(let i=0;i<8;i++){
    const u=i*30,v=i===4?33:0
    c.fillStyle='#36464a'
    c.fillRect(u,v,7,90)
    if(i===4)continue
    c.fillRect(u-2,-4,11,6)
    if(i===3||i===7)continue
    c.beginPath();c.moveTo(u,0);c.lineTo(u+31,0);c.lineTo(u+31,23)
    c.bezierCurveTo(u+28,-2,u+8,-2,u+6,23);c.closePath();c.fill()
    c.fillStyle='#ffcc85';c.fillRect(u,-5,31,1)
    if(i%3===0){c.fillStyle='#334750';c.fillRect(u,-24,8,22);c.fillRect(u+2,-30,3,7)}
   }
   c.restore()
  }
 })
 const mirrored=document.createElement('canvas')
 mirrored.width=640;mirrored.height=150
 const m=mirrored.getContext('2d')
 const dust=layer(640,400,c=>{
  for(let i=0;i<24000;i++){
   c.fillStyle=i%2?'#fff5ce18':'#17253415'
   c.fillRect(rnd()*640,rnd()*400,.7,.7)
  }
  const shade=c.createRadialGradient(320,216,148,320,216,369)
  shade.addColorStop(0,'#07152200');shade.addColorStop(1,'#07152286')
  c.fillStyle=shade;c.fillRect(0,0,640,400)
 })
 function glow(x,y,r,color){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'#ffac4b00')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function horizon(cam,t){
  const sun=396-cam*.067
  ctx.drawImage(sky,-90-cam*.054-t%18000*.003,0,980,275)
  glow(sun,157,225,'#ffe99c');glow(sun,157,113,'#ffffe4')
  ctx.fillStyle='#fffde3';ctx.beginPath();ctx.arc(sun,157,26,0,7);ctx.fill()
  ctx.save()
  for(let i=0;i<3;i++){
   ctx.globalAlpha=.72+i*.1
   ctx.drawImage(ridges[i],-90-cam*(.054+.115*i),0,1350,270)
   if(i===1){ctx.globalAlpha=.62;ctx.drawImage(ruins,-72-cam*.192,0,1160,270)}
  }
  ctx.globalAlpha=1
  for(let j=0;j<16;j++){
   const u=sun-200+j*23
   ctx.fillStyle='#fff2ae0b';ctx.beginPath();ctx.moveTo(sun,131);ctx.lineTo(u,260);ctx.lineTo(u+6+j%4*5,260);ctx.fill()
  }
  const mist=ctx.createLinearGradient(0,189,0,263)
  mist.addColorStop(0,'#ffc07500');mist.addColorStop(1,'#ffe0ab')
  ctx.fillStyle=mist;ctx.fillRect(0,189,640,85)
  ctx.restore()
  const g=ctx.createLinearGradient(0,260,0,400)
  g.addColorStop(0,'#ffcc94');g.addColorStop(.4,'#a8937c');g.addColorStop(1,'#355361')
  ctx.fillStyle=g;ctx.fillRect(0,260,640,140)
  glow(sun,286,128,'#ffde87ad')
 }
 function water(cam,t,floor){
  const sun=396-cam*.067
  m.drawImage(ctx.canvas,0,(floor-150)*2,1280,300,0,0,640,150)
  ctx.save()
  for(let j=0;j<400-floor;j+=1.5){
   const u=Math.sin(j*27+t*.04)*(1+j*.052)
   ctx.globalAlpha=.52*(1-j/190)
   ctx.drawImage(mirrored,0,Math.floor(148-j*1.41),640,2,u,floor+j,640,1.6)
  }
  ctx.globalAlpha=1
  for(let i=0;i<820;i++){
   const z=(i*.618034)%1,y=262+z*z*138
   const u=(i*163.7-cam*z*.55+2000)%724-44
   ctx.fillStyle=Math.abs(u-sun)<12+z*55?'#fff6b8bf':i%3?'#ffdead47':'#254a5b35'
   ctx.fillRect(u+Math.sin(t*.023+i)*3,y,1+z*26*(.53+.47*Math.sin(i)),.3+z*.8)
  }
  for(let i=0;i<56;i++){
   const u=((i*193-t*(.25+i%4*.11)-cam*.48)%760+760)%760-60
   const v=72+i*73%311+Math.sin(t*.024+i)*6
   ctx.fillStyle='#ffedacbc';ctx.fillRect(u,v,.7+i%5*.55,1)
  }
  ctx.drawImage(dust,0,0,640,400)
  ctx.restore()
 }
 return {horizon,water}
}
