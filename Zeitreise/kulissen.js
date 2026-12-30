const venues=[
 ['BERGTEMPEL','RONIN','#ffcf69','#f34151','#761c43','#392444','#ffc867'],
 ['STAHLWERK','NIETE','#ffef96','#f99022','#873934','#283644','#ffb438'],
 ['NEONDACH','VOLT','#ffd6ff','#de52ed','#52288f','#212250','#fb61ec'],
 ['FREIHAFEN','ANKER','#ecffb6','#81c837','#234f3d','#294156','#5fe3ff'],
 ['KRATERRAND','MAGMA','#fff576','#ff4c21','#821038','#3e2036','#ff5533']
]
function arenaSky(level,t,yaw,poly){
 const ink='#14132b',accent=venues[level-1][6]
 const sky=ctx.createLinearGradient(0,55,0,215)
 sky.addColorStop(0,['#643793','#233147','#150e59','#448cc6','#4d112f'][level-1])
 sky.addColorStop(.75,['#ff9866','#d26138','#b038b3','#ffc67e','#ff4e17'][level-1])
 sky.addColorStop(1,ink);bg(sky)
 const drift=80*Math.sin(yaw),sun=320+drift
 function line(x,y,u,v,w,col){
  ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 if(level===1||level===4){
  ctx.fillStyle='#ffedb3';ctx.beginPath();ctx.arc(sun,114,42,0,7);ctx.fill()
  for(let i=0;i<8;i++)box((i*129+t*.18)%840-170,80+i*11,136,4,'#ffe9c780')
 }
 for(let r=0;r<2;r++){
  const ridge=[[0,400]]
  for(let i=0;i<=640;i+=8){
   const a=i/640+yaw/(Math.PI*2)
   ridge.push([i,141+r*24+16*Math.sin(a*44)+13*Math.cos(a*18+r)+5*Math.sin(a*135)])
  }
  poly([...ridge,[640,400]],r?ink:'#37205288')
 }
 if(level===1){
  for(const x of [70+drift*.5,570+drift*.5]){
   box(x-6,92,12,126,'#b52742')
   for(let i=0;i<44;i++)box(x+i,100+4*Math.sin(t*.12+i*.17),1,23,i%13<3?gold:'#fa384d')
   for(let j=0;j<3;j++){
    const y=147-j*30,w=58-j*9
    box(x-w/2,y,w,26,'#791f39')
    for(let i=-1;i<=1;i++)box(x+i*12-3,y+4,6,12,gold)
    poly([[x-w,y-7],[x-w*.6,y-4],[x,y-24],[x+w*.6,y-4],[x+w,y-7],[x+w*.6,y+3],[x-w*.6,y+3]],ink)
   }
  }
  for(let i=0;i<23;i++)box((i*77+t*.7)%650,65+(i*61+t*.38)%156,5,3,'#ffbddd')
 }else if(level===2){
  for(let i=-1;i<8;i++){
   const x=i*102+drift
   box(x,62,12,142,ink);line(x,62,x+102,143,7,ink);line(x,143,x+102,62,7,ink)
   box(x+20,79,63,4,'#fff6bb')
  }
  box(0,146,640,40,'#302939')
  for(let i=0;i<6;i++){
   const x=(t*2+i*118)%754-114
   box(x,114,114,42,'#e39437');box(x,144,114,11,'#842944')
   for(let k=0;k<4;k++)box(x+7+k*27,120,21,17,'#243153')
  }
  box(0,155,640,8,ink)
 }else if(level===3){
  for(let i=-3;i<24;i++){
   const x=i*32+drift,y=86+Math.abs(i*47%70)
   box(x,y,30,135,ink);box(x,y,2,100,accent)
   for(let k=0;k<9;k++)box(x+6,y+6+k*7,16,2,(i+k)%3?'#3e3882':mint)
  }
  for(let i=0;i<36;i++)box((i*71+t*.9)%650,67+(i*33+t*3)%160,1,7,'#c9ddff80')
  for(let i=0;i<20;i++){
   const x=i*34,y=176+4*Math.sin(t*.12+i)
   box(x,y,11,26,'#44306a');box(x,y-8,10,9,'#ffb87b')
   line(x+8,y+7,x+17,y-11,4,ink);box(x+16,y-21,3,14,i%2?mint:pink)
  }
 }else if(level===4){
  box(0,144,640,130,'#13587b')
  for(let i=0;i<72;i++)box((i*43+t*.5)%660,146+i*29%68,17,2,'#8ce9fb')
  for(const x of [65+drift*.5,475+drift*.5]){
   line(x,176,x+23,77,10,ink);line(x+44,174,x+23,77,8,ink)
   line(x-25,99,x+125,99,9,ink);line(x+23,77,x+121,99,3,ink)
   const hook=x+85+22*Math.sin(t*.025)
   line(hook,99,hook,136,2,ink);box(hook-22,134,44,21,'#e75a30')
   for(let i=0;i<6;i++)box(hook-19+i*7,135,3,19,'#9b3c37')
  }
 }else{
  const x=sun
  poly([[x-176,184],[x-24,98],[x+24,98],[x+164,184]],'#551b39')
  for(let k=-2;k<=2;k++)for(let j=0;j<34;j++)box(x+k*j+Math.sin(j*.6+k)*5,98+j*2,7,4,(t+j)%13<5?gold:accent)
  for(let i=0;i<88;i++){
   const a=(i*17+t*.018)%1
   box(x+Math.cos(i*13)*a*280,99-145*a+245*a*a,4,4,i%2?gold:accent)
  }
 }
}
function arcadeTitle(s,x,y,size,color){
 ctx.save();ctx.translate(x,y);ctx.transform(1,0,-.19,1,0,0)
 ctx.font='1000 '+size+'px Arial';ctx.textAlign='center'
 ctx.strokeStyle='#140d2a';ctx.lineWidth=5;ctx.strokeText(s,0,0)
 ctx.fillStyle='#922352';ctx.fillText(s,2,3);ctx.fillStyle=color;ctx.fillText(s,0,0);ctx.restore()
}
