// Der Wanderer · Die Stufen des Schweifs sind zugleich die Kollisionsflächen.
games.push(function wanderer(level){
 const lake=saltLake()
 let seed=1
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function tint(x,y,w,h,...colors){
  const g=ctx.createLinearGradient(x,y,x+w,y+h)
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
  return g
 }
 function light(x,y,r){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#acfbe1c4');g.addColorStop(1,'#30ffd300')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 const ground=354,steps=4+level,rise=222/steps,gap=[0,67,81,86,91,96][level]
 const width=[0,58,46,39,33,27][level],swing=[0,0,0,10,17,25][level]
 const margin=[0,5,4,3,2,1][level]
 let support=-1,view=null,arrival=0
 const back=steps*gap,stop=340+level*28
 let t=0,x=63,y=ground,vy=0,standing=true,walk=0,grace=0,buffer=0
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const root=()=>465+Math.min(t,stop)*.55
 const rest=()=>clamp((t-stop)/105,0,1)
 const breathe=()=>Math.sin(t*.028)*2
 const body=()=>ground-222-(1-rest())*30+breathe()
 function terraces(){
  const wave=Math.max(0,t-stop-105)*[0,0,0,.033,.042,.053][level]
  return Array.from({length:steps},(_,i)=>{
   const phase=wave+i*2.35
   const drift=level<4?Math.sin(phase):.72*Math.sin(phase)+.28*Math.sin(phase*1.73+i)
   const amp=i===0?0:swing
   return {x:root()+gap*i+amp*drift,y:body()+(steps-1-i)*rise-(1-rest())*(steps-i)*7+
    amp*.46*Math.cos(phase*1.19),w:width}
  })
 }
 const end=()=>root()+back+144
 // Kurze, ausklingende Rauschimpulse. Keine weiterlaufende Tonschleife.
 function air(heavy){
  if(!on||!audio)return
  const size=Math.floor(audio.sampleRate*(heavy?.38:1.55))
  const sound=audio.createBuffer(1,size,audio.sampleRate),samples=sound.getChannelData(0)
  let v=0
  for(let i=0;i<size;i++){
   v=.978*v+.022*(Math.random()*2-1)
   samples[i]=v*(heavy?Math.exp(-6*i/size)*2.5:.21*Math.sin(Math.PI*i/size))
  }
  const src=audio.createBufferSource();src.buffer=sound;src.connect(audio.destination);src.start()
 }
 function tick(){
  if(view){
   arrival++
   view.tick()
   if(arrival>30&&tap.has('f'))finish(true)
   return
  }
  const before=terraces()
  t++
  const ledges=terraces()
  if(support>=0){
   x+=ledges[support].x-before[support].x
   y=ledges[support].y
  }
  if(t%78===1)air(false)
  if(t<stop&&t%52===0)air(true)
  const dir=axis()
  if(dir&&standing)walk+=.28
  if(tap.has('f')||tap.has('u'))buffer=7
  if(standing)grace=5
  if(buffer>0&&grace>0){vy=-7.55;grace=0;buffer=0;standing=false}
  buffer--;grace--
  x=clamp(x+dir*2.7,30,end()+64)
  if(rest()<1)x=Math.min(x,root()-30)
  else if(y>=ground&&standing&&x-dir*2.7<=root()+14)x=Math.min(x,root()+14)
  const old=y
  vy+=.34;y+=vy
  const platforms=[...ledges,{x:root()+back-19,y:body(),w:260}]
  standing=false
  const previous=support
  support=-1
  if(rest()===1&&vy>=0)for(const [i,p] of platforms.entries()){
   if(x>=p.x-margin&&x<=p.x+p.w+margin&&old<=(previous===i?p.y:before[i]?.y??p.y)+.65&&y>=p.y){
    y=p.y;vy=0;standing=true
    if(i===steps||i===steps-1&&x>=root()+back-19&&y<=body()+2){
     view=summit(level)
     data.best[15]=Math.max(level,data.best[15]);persist()
     held.clear();tap.clear()
     setupPad(15,'lrudf')
     show('play')
    }else support=i
    break
   }
  }
  if(y>=ground){
   if(x>root()+24){x=root()-30;buffer=0}
   y=ground;vy=0;standing=true
  }

 }
 function polygon(color,...pts){
  ctx.fillStyle=color;ctx.beginPath()
  for(const [u,v] of pts)ctx.lineTo(u,v)
  ctx.closePath();ctx.fill()
 }
 function ellipse(x,y,w,h,tint){
  ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*Math.PI);ctx.fillStyle=tint;ctx.fill()
 }
 function line(x,y,u,v,size,color){
  ctx.strokeStyle=color;ctx.lineWidth=size;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 function tree(x,y,s){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s)
  function branch(u,v,angle,len,r,n){
   const a=angle+.045*Math.sin(t*.027+u)*n/5
   const i=u+Math.cos(a)*len,j=v+Math.sin(a)*len
   line(u,v,i,j,r,'#382e2a');line(u+r*.38,v,i+r*.28,j,r*.2,'#ac7541')
   if(n){
    branch(i,j,a-.26-random()*.45,len*.73,r*.66,n-1)
    branch(i,j,a+.35+random()*.52,len*.68,r*.61,n-1)
   }else{
    for(let k=0;k<23;k++){
     const px=i+random()*21-12,py=j+random()*11-6
     ellipse(px,py,1+random()*4,1+random()*2,py<j-2?'#ffbc42d9':k%3?'#ac4b20ba':'#682b1caa')
    }
   }
  }
  branch(0,0,-1.92,21,6,5)
  ctx.restore()
 }
 function leg(x,top,phase,far){
  const a=Math.asin(Math.sin(phase))*2/Math.PI,lift=Math.max(0,Math.cos(phase))
  const knee=x-17+12*a,foot=x+14.3*a,h=ground-lift*19*(1-rest())
  const mid=(top+h)/2-12*lift
  const stone=far?'#515458':tint(x-22,top,42,5,'#121f2b','#314149','#172832'),edge=far?'#ad8663':'#936d4a'
  polygon(stone,[x-29,top],[x+26,top],[knee+15,mid],[foot+17,h-17],[foot+33,h],[foot-22,h],[knee-19,mid])
  polygon(edge,[x+12,top],[x+26,top],[knee+15,mid],[knee+5,mid+4])
  polygon(edge,[knee+5,mid+8],[knee+14,mid+3],[foot+17,h-17],[foot+5,h-13])
  for(let j=0;j<3;j++)line(foot-19,h-13-j*5,foot+14,h-16-j*5,2,'#b99958')
  ellipse(knee,mid,20,20,stone);ellipse(knee,mid,13,13,edge);ellipse(knee,mid,8,8,stone)
  if(!far){
   for(let j=0;j<20;j++){
    const a=j*Math.PI/10
    line(knee+15*Math.cos(a),mid+15*Math.sin(a),knee+19*Math.cos(a),mid+19*Math.sin(a),1.4,'#ba9963')
   }
   ellipse(knee,mid,3,3,'#9bede0');light(knee,mid,15)
   for(let i=0;i<36;i++){
    const d=random(),u=knee+(foot-knee)*d-13+random()*22,v=mid+(h-mid)*d
    line(u,v,u+2,v+random()*8,.6,'#ddc49645')
   }
  }
  ellipse(foot,ground,37,2,'#f8d7a480')
  if(t<stop)for(let i=0;i<10;i++)ellipse(foot-i*4,ground-random()*lift*17,4,2,'#ffdea352')
 }
 function giant(){
  const X=root()+back,Y=body(),phase=Math.min(stop,t)*Math.PI/52
  ellipse(X+92,ground+3,252,11,'#976c4d55')
  for(let i=0;i<4;i++){
   if(i===2)continue
   leg(X+[28,165,0,213][i],Y+79,phase+i*Math.PI,i<2)
  }
  leg(X+65,Y+78,phase,false)
  ctx.save();ctx.translate(X,Y)
  polygon('#1a2a31',[-46,36],[-11,0],[215,0],[280,33],[252,92],[191,111],[45,101],[-37,74])
  polygon('#746550',[-14,0],[202,0],[247,19],[38,27],[-40,47])
  for(let i=0;i<16;i++){
   const u=i*16-15,h=46+16*Math.sin(i*1.95)+random()*17
   const rock=tint(u-6,13,24,4,'#1b2b35','#34434a','#36464a','#9a7951')
   polygon(rock,[u-5,13],[u+18,11],[u+14,h],[u+8,h+18],[u-3,h+8])
   for(let j=0;j<14;j++){
    const k=u+random()*16-2,v=18+random()*(h-17)
    line(k,v,k-random()*3,v+random()*15,.65,j%2?'#131a2870':'#cfa26145')
   }
   if(i%3===0){
    line(u+4,32,u+3,h,1,'#80c8b3')
    ellipse(u+4,32,1.8,1.8,'#ccffee');light(u+4,32,9)
   }
  }
  for(let i=0;i<110;i++){
   const u=random()*235,len=8+random()*42
   line(u,7,u-4,len,.85,'#26352e')
   line(u-4,len,u-7+Math.sin(t*.03+i)*3,len+random()*18,.75,'#34422e')
  }
  // Gesenkter Kopf mit schmalem, leuchtendem Auge und zwei verwitterten Hörnern.
  ctx.save();ctx.translate(241,32+rest()*14);ctx.rotate(.06+.13*rest()+.03*Math.sin(t*.04))
  for(let i=0;i<2;i++){
   const h=i*19
   polygon(i?'#60594d':'#867257',[14+h,9],[-8+h,-38],[-36+h,-72],[-9+h,-58],[42+h,6])
  }
  polygon(tint(0,0,66,54,'#806243','#22313b','#0e202d'),[-14,8],[32,-16],[85,1],[103,33],[84,59],[35,54],[1,40])
  polygon(tint(18,-12,4,40,'#b8955f','#3c4544'),[0,5],[38,-14],[85,1],[99,28],[50,15])
  polygon('#3c4746',[35,21],[88,30],[76,54],[44,46])
  ellipse(55,20,12,4,'#1c3231');ellipse(55,20,7,2,'#a7fff0')
  light(55,20,20)
  for(let j=0;j<30;j++){
   const u=27+j*1.9
   line(u,47,u-5+Math.sin(j+t*.04)*2,60+random()*29,random()*2,'#293634')
  }
  for(let j=0;j<14;j++)line(5+j*5,-3+j*.56,13+j*5,9+j*.56,1,'#d7ad6c')
  for(let j=0;j<6;j++)line(23+j*9,25,15+j*9,42,.8,'#ad915d')
  ctx.restore()
  for(const u of [12,34,168,191,214]){
   const h=u<100?22:34
   polygon('#343f3e',[u,2],[u+1,-h],[u+8,-h-2],[u+10,1])
   line(u+8,-h,u+9,0,2,'#d4ac69')
   line(u-1,-h,u+10,-h,3,'#796343')
   if(u===168||u===191){
    ctx.beginPath();ctx.arc(u+16,-22,11,Math.PI,2*Math.PI);ctx.lineWidth=5;ctx.strokeStyle='#4b4c42';ctx.stroke()
   }
  }
  tree(102,2,1.2)
  for(let j=0;j<230;j++){
   const u=random()*246-9
   ellipse(u,4+random()*8,3+random()*6,random()*5,'#4b5434')
   line(u,6,u-4+Math.sin(t*.05+u)*2,-random()*12,.5+random(),j%3?'#ad933f':'#ffd370')
  }
  ctx.restore()
  const ledges=terraces()
  for(const [i,p] of ledges.entries()){
   const u=p.x,v=p.y,w=p.w
   const next=ledges[i+1]||{x:X,y:Y}
   polygon(tint(u,v,12,33,'#887450','#263943','#16232e'),[u,v],[u+w,v],[next.x+7,next.y+21],[next.x+13,next.y+38],[u+25,v+32],[u+6,v+21])
   polygon('#786845',[u,v],[u+w,v],[u+w-6,v+10],[u+8,v+16])
   line(u,v,u+w,v,4,'#c6af5d')
   line(u+5,v+3,u+15,v+10,1,'#524537')
   for(let j=0;j<w/5;j++)line(u+5*j,v,u+5*j-3,v-3-j%4,2,'#888844')
   for(let j=0;j<38;j++){
    const k=u+random()*w
    line(k,v,k+1-random()*3,v+6+random()*13,.7,'#19242d87')
    line(k,v,k-2,v-random()*6,.75,'#ffdb85')
   }
   ellipse(u+12,v+7,2,2,'#aeffdf');light(u+12,v+7,10)
  }
  if(level!==1)for(let i=0;i<23;i++){
   const q=X+140+i*4
   const v=Y-8-(i%3)*3
   const wing=-2
   line(q-5,v-wing,q,v,1.5,'#302f30');line(q,v,q+6,v-wing,1.5,'#302f30')
  }
 }
 function traveler(){
  const step=standing?Math.sin(walk)*5:4
  ctx.save();ctx.translate(x,y)
  for(const s of [-1,1])line(0,-10,s*step,0,3,'#312a2a')
  polygon('#781c20',[-14,-3],[-5,-18],[0,-24],[7,-5])
  polygon('#e64221',[-12,-5],[-3,-20],[4,-17],[-2,-6])
  polygon('#ee6533',[0,-23],[7,-6],[2,-9])
  ellipse(0,-22,5.5,6.6,'#a2271c');ellipse(2,-22,3.8,4.7,'#30262a')
  line(1,-23,5,-23,2,'#ffe693')
  for(let i=0;i<37;i++){
   const v=-19+Math.sin(i*.19-t*.12)*(1+i*.11)
   line(-i-3,v,-i-4,v+3-i*.05,1.5,'#ef3820')
  }
  ctx.restore()
 }
 function draw(){
  if(view&&(arrival>=30||still))return view.draw()
  const close=clamp((x-180)/450,0,1)
  const startScale=505/(root()+back+350-63)
  const zoom=startScale+(1.08-startScale)*close
  const cam=x-(87+close*101)/zoom
  seed=733
  lake.horizon(cam,t)
  const floor=306+close*43
  ctx.save();ctx.translate(-cam*zoom,floor-ground*zoom);ctx.scale(zoom,zoom)
  giant();traveler();ctx.restore()
  lake.water(cam,t,floor)
  if(view){ctx.save();ctx.globalAlpha=arrival/30;view.draw();ctx.restore()}
 }
 return {tick,draw,quiet:true,get view(){return view},get climb(){return {x,y,support,steps,ledges:terraces(),summit:root()+back-19}},
  get goal(){return view?view.goal:'Folge dem Wanderer. Wenn er ruht, springe über die hellen Kanten auf seinen Rücken. '+['','Die breiten Stufen bleiben ruhig.','Die Abstände sind größer und die Kanten schmaler.','Die Stufen schwingen. Lass dich mittragen.','Jede Kante bewegt sich in ihrem eigenen Rhythmus.','Warte, bis die schmalen Kanten einander entgegenkommen.'][level]},
  dispose(){view?.dispose()}}
})
