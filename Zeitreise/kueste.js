// Weltkoordinaten in Metern. Die Kamera blickt entlang der Straßentangente.
games.push(function coast(level){
 const length=900+level*180,limit=[46,45,44,43,42][level-1]*60
 const wave=2*Math.PI/length,amplitude=13+level*2
 const road=z=>amplitude*(Math.sin(z*wave*3)+.29*Math.sin(z*wave*6))
 const slope=z=>amplitude*wave*(3*Math.cos(z*wave*3)+1.74*Math.cos(z*wave*6))
 let z=0,x=0,speed=0,t=0,steer=0,shake=0
 const traffic=Array.from({length:level*2+2},(_,i)=>({
  z:48+i*length/(level*2+2),x:[-2,2,2,-2,0][i%5],v:14+i%4*3,
  color:['#257bd4','#ea4a3e','#d7ecf4','#6139ad'][i%4]
 }))
 function tick(){
  t++;shake--
  const margin=Math.abs(x)>4.1
  speed=clamp(speed+(down('d')?-.68:down('u')?.34:-.14)-(margin?.72:0),0,56)
  if(margin&&down('u')&&!down('d'))speed=Math.max(speed,10)
  const step=speed/60
  steer+=(axis()-steer)*.24
  x+=steer*Math.min(.158,step*.42)-(slope(z+step)-slope(z))*speed*(.27+level*.045)
  x=clamp(x,-5,5)
  z+=step
  for(const a of traffic){
   a.z+=a.v/60
   if(!a.hit&&Math.abs(z-a.z)<3.9&&Math.abs(x-a.x)<1.9){
    speed*=.48;shake=16;a.hit=true;beep(107)
   }
  }
  if(z>=length)finish(true)
  else if(t>=limit)finish(false)
 }
 function poly(color,...pts){
  ctx.beginPath();for(const [a,b] of pts)ctx.lineTo(a,b)
  ctx.closePath();ctx.fillStyle=color;ctx.fill()
 }
 function car(project,paint,brake,turn){
  const pt=(a,h,b)=>project(a+turn*b,h,b)
  const quad=(c,...p)=>poly(c,...p.map(q=>pt(...q)))
  const dark='#121a2b'
  quad('#0a0a1480',[-1.2,0,-2.2],[1.2,0,-2.2],[1.2,0,2.1],[-1.2,0,2.1])
  for(const side of [-1,1]){
   const s=side
   quad('#12131b',[s*.64,.03,-1.92],[s*1,.03,-1.92],[s*1,.56,-1.92],[s*.64,.56,-1.92])
   quad(paint,[s*1,.25,-2],[s*1,.27,2],[s*.95,.77,2],[s*1,.88,-2])
   quad(dark,[s*.94,.8,-1.4],[s*.73,1.35,-.73],[s*.7,1.35,.8],[s*.96,.82,1.45])
  }
  quad(paint,[-1,.87,-2],[1,.87,-2],[.95,.77,2],[-.95,.77,2])
  quad(paint,[-.76,1.35,-.78],[.76,1.35,-.78],[.7,1.35,.84],[-.7,1.35,.84])
  quad('#15304b',[-.88,.88,-1.55],[.88,.88,-1.55],[.72,1.31,-.78],[-.72,1.31,-.78])
  quad('#46829e',[-.65,1.26,-.86],[.65,1.26,-.86],[.71,1.15,-1.05],[-.71,1.15,-1.05])
  function rear(a,b,h,k,c,d=-2){quad(c,[a,h,d],[b,h,d],[b,k,d],[a,k,d])}
  rear(-1,1,.22,.88,paint);rear(-.99,.99,.24,.39,dark)
  rear(-.93,.93,.53,.77,dark);rear(-.23,.23,.44,.62,white)
  for(const s of [-1,1]){
   rear(.47*s,.9*s,.58,.73,brake?'#fff39a':'#ff2037')
   rear(.64*s,.71*s,.87,1.04,dark,-1.8)
   rear(.66*s,.83*s,.24,.32,'#b3c2c6')
  }
  rear(-1.04,1.04,1.01,1.09,dark,-1.8)
 }
 function draw(){
  const sky=ctx.createLinearGradient(0,0,0,165)
  sky.addColorStop(0,'#1479c7');sky.addColorStop(1,'#ffefcc');bg(sky)
  const gradient=ctx.createLinearGradient(0,146,0,400)
  gradient.addColorStop(0,'#2478a5');gradient.addColorStop(1,'#42e4c4');box(0,146,640,254,gradient)
  const heading=slope(z),origin=road(z)
  const sun=177-heading*126
  ctx.fillStyle='#fffbda';ctx.beginPath();ctx.arc(sun,100,32,0,7);ctx.fill()
  for(let i=0;i<80;i++)box(sun+Math.sin(i*12)*i*1.6,148+(i*19+t*.12)%185,14+i*.3,2,'#ffffdf77')
  for(let i=0;i<6;i++){
   const u=276+i*100-heading*150,h=57+32*Math.sin(i*4)
   poly('#639199',[u-126,148],[u-12,148-h],[u+125,148])
   poly('#416a78',[u-12,148-h],[u+125,148],[u+42,148])
  }
  const P=(d,a,h=0)=>{
   const scale=420/(d+8)
   return [320+(road(z+d)-origin-d*heading+a-x*.8)*scale,146+(3.25-h)*scale]
  }
  const strip=(d,e,a,b,c)=>{
   const far=e+Math.min(.6,(e+8)**2/1365)
   poly(c,P(d,a),P(d,b),P(far,b),P(far,a))
  }
  const objects=[]
  for(let k=Math.floor(z)+175;k>=Math.floor(z)-3;k--){
   const d=k-z,e=d+1
   strip(d,e,4.7,250,'#7c9842')
   strip(d,e,-6.8,6.8,'#d7bb8c')
   strip(d,e,-5,5,k%4<2?'#505662':'#535966')
   for(const s of [-1,1]){
    strip(d,e,4.54*s,5*s,k%6<3?'#fbf2da':'#dc4438')
    strip(d,e,4.3*s,4.4*s,white)
   }
   if(k%8<4)strip(d,e,-.07,.07,white)
   if(k===length)for(let i=-9;i<9;i++)strip(d,e,i/2,(i+1)/2,i%2?white:'#1c2232')
   if(k%19===0&&d>0)objects.push({d,palm:true})
   if(k%8===0&&d>0)objects.push({d,post:true})
  }
  for(const a of traffic)if(a.z-z>-.2&&a.z-z<170)objects.push({d:a.z-z,a})
  if(length-z<175)objects.push({d:length-z,finish:true})
  for(const o of objects.sort((a,b)=>b.d-a.d)){
   const d=o.d,r=420/(d+8)
   if(o.a){car((a,h,b)=>P(d+b,a+o.a.x,h),o.a.color,false,0);continue}
   const [u,v]=P(d,o.palm?7.2:-5.55)
   if(o.finish){
    for(const s of [-1,1])box(P(d,s*5)[0],v-r*5,r*.14,r*5,'#252635')
    box(P(d,-5)[0],v-r*5,r*10,r*1.2,'#18314a')
    label('ZIEL',P(d,0)[0],v-4.1*r,white,r*.86)
   }else if(o.post){
    box(u,v-r,Math.max(1,r*.14),r,'#e5e9d8');box(u,v-r*.84,r*.14,r*.26,'#d55236')
   }else{
    poly('#805137',[u,v],[u+.31*r,v],[u-.44*r,v-5*r],[u-.62*r,v-5*r])
    for(let i=-3;i<=3;i++){
     const w=i*.78
     poly(i%2?'#17664a':'#499341',[u-.5*r,v-4.9*r],[u+(w*.55-.65)*r,v-(6-Math.abs(w)*.44)*r],[u+(w-.5)*r,v-(6.4-w*w*.43)*r],[u+(w*.45-.15)*r,v-5.22*r])
    }
   }
  }
  car((a,h,b)=>P(b,a+x,h),'#ffb51c',down('d'),steer*.13)
  if(shake>0)box(0,0,640,400,'#ff35232b')
  box(0,0,640,39,'#102038cf')
  label(Math.round(speed*3.6)+' KM/H',84,26,gold,19)
  label(Math.max(0,Math.ceil(length-z))+' M',320,26,white,19)
  label(((limit-t)/60).toFixed(1)+' S',562,26,limit-t<600?pink:mint,19)
  box(0,39,640,5,'#172531');box(0,39,Math.min(640,640*z/length),5,gold)
  if(shake>0||Math.abs(x)>4.1)label(shake>0?'KONTAKT':'SEITENSTREIFEN',320,80,gold,20)
 }
 return {tick,draw,get offset(){return x},goal:'Fahre '+length+' Meter in '+limit/60+' Sekunden. Halte in den Kurven gegen und überhole die anderen Autos. Kontakte und der Seitenstreifen kosten Tempo.'}
})

