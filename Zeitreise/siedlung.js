// Die Arbeit wird auf Holz, Stein und Korn verteilt. Jede Lieferung zählt erst am Dorfplatz.
games.push(function settlement(level){
 const plots=[[235,130],[398,122],[202,221],[375,243],[285,301],[461,211]]
 const fields=[[89,134],[538,113],[520,284]]
 const required=level+1,grain=8+6*level,limit=(85-5*level)*60
 let time=0,focus=3,houses=0,mill=false,notice='',until=0
 const stock=[10,4,0],people=[]
 const orders=['Holz','Stein','Korn','Verteilen','Haus 16H 6S','Mühle 12H 8S']
 function hire(){
  const n=people.length
  people.push({job:focus===3?n%3:focus,phase:n*19%120})
 }
 hire();hire();hire()
 function tell(s){notice=s;until=time+90}
 function command(k){
  if(k<=4){
   focus=k-1
   beep(310);return
  }
  if(k===5&&houses===required)return tell('Alle Häuser stehen')
  if(k===6&&mill)return tell('Die Mühle läuft bereits')
  const wood=k===5?16:12,stone=k===5?6:8
  if(stock[0]<wood||stock[1]<stone)return tell('Es fehlen '+Math.max(0,wood-stock[0])+' Holz und '+Math.max(0,stone-stock[1])+' Stein')
  stock[0]-=wood;stock[1]-=stone
  if(k===5){houses++;hire();tell('Ein neues Haus · +1 Arbeitskraft')}
  else{mill=true;tell('Mühle · doppelter Kornertrag')}
  beep(670)
 }
 function tick(){
  time++
  for(let k=1;k<=6;k++)if(tap.has(String(k)))command(k)
  people.forEach((p,i)=>{
   if(++p.phase>=120){
    stock[p.job]+=p.job===2&&mill?4:2
    p.phase=0;p.job=focus===3?i%3:focus
   }
  })
  if(houses===required&&mill&&stock[2]>=grain)finish(true)
  else if(time>=limit)finish(false)
 }
 function point(x,y,click){
  if(!click)return
  const near=([a,b])=>Math.hypot(x-a,y-b)<59
  const field=fields.findIndex(near)
  if(field>=0)command(field+1)
  else if(near([122,278]))command(6)
  else if(plots.slice(houses,required).some(near))command(5)
  else if(near([308,189]))command(4)
 }
 const poly=(points,color)=>{
  ctx.fillStyle=color;ctx.beginPath()
  for(const [x,y] of points)ctx.lineTo(x,y)
  ctx.closePath();ctx.fill()
 }
 function diamond(x,y,w,h,tint){poly([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],tint)}
 function tree(x,y){
  box(x-3,y-17,6,19,'#503720')
  for(let i=0;i<3;i++){
   const h=y-6-i*11,w=17-i*3
   poly([[x-w,h],[x,h-27],[x+w,h]],'#174636')
   poly([[x-w,h],[x,h-27],[x,h-3]],i===2?'#89b440':'#438141')
  }
 }
 function cottage(x,y,big=false){
  ctx.save();ctx.translate(x,y);if(big)ctx.scale(1.25,1.25)
  diamond(7,3,44,17,'#455b30')
  poly([[-28,-36],[0,-25],[0,9],[-28,-2]],'#a87446')
  poly([[0,-25],[28,-36],[28,-2],[0,9]],'#ffe0a2')
  for(const u of [-28,-4,24])box(u,-34,4,35,'#684029')
  box(6,-14,10,19,'#58301e');box(-18,-20,8,11,gold)
  box(-17,-62,8,23,'#814330')
  poly([[-35,-32],[0,-66],[0,-20]],big?'#153d65':'#973b26')
  poly([[0,-66],[35,-32],[0,-20]],big?'#357da6':'#ed7840')
  for(let j=1;j<=3;j++)box(3,-53+j*8,6*j,2,big?'#245473':'#c55829')
  if(big){
   box(-1,-82,3,21,'#663f29')
   for(let j=0;j<20;j++)box(j,-82+Math.sin(j*.33+time*.1)*2,1,11,mint)
  }
  ctx.restore()
 }
 function draw(){
  bg('#87a850')
  for(let j=0;j<14;j++)for(let i=0;i<13;i++)diamond(i*58+j%2*29,j*29,30,15,['#86a84f','#88ac51','#83a44c'][(i*7+j*j)%3])
  for(let i=0;i<340;i++)box(i*233%640,i*i*7%397,4,2,i%5?'#739345':'#e0c369')
  for(let j=0;j<400;j+=3){
   const x=5+23*Math.cos(j*.025)
   box(0,j,x+33,4,'#ecd78c');box(0,j,x+24,4,'#4898b8')
   if(j%15===0)box(x+8+Math.sin(time*.06+j)*7,j,10,2,'#90d4d2')
  }
  for(const [x,y] of [...fields,...plots.slice(0,required),[122,278]]){
   for(let j=0;j<=32;j++)diamond(308+(x-308)*j/32,190+(y-190)*j/32,13,7,'#c6af71')
  }
  for(let j=0;j<4;j++)for(let i=0;i<4;i++)tree(51+i*25+j%2*13,82+j*20)
  for(let i=0;i<14;i++){
   const x=489+i*43%106,y=77+i*11%63
   diamond(x,y,26,13,'#525b55');diamond(x-3,y-7,22,10,'#b3b4a1')
  }
  diamond(520,289,92,53,'#8e632b')
  for(let i=0;i<12;i++)for(let j=0;j<11;j++){
   const x=520+(i-j)*7,y=245+(i+j)*4
   box(x,y-10,3,11,'#bd832e');box(x+Math.sin(time*.05+i)*2,y-13,5,8,gold)
  }
  for(let i=0;i<required;i++){
   const [x,y]=plots[i]
   if(i<houses)cottage(x,y)
   else{diamond(x,y,37,18,'#75543c');diamond(x,y,31,14,'#b89058');label('+',x,y+6,white,22)}
  }
  cottage(308,185,true)
  if(mill){
   cottage(122,278)
   ctx.save();ctx.translate(124,239);ctx.rotate(time*.023)
   for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);box(-2,0,4,40,'#613c2c');box(2,10,9,30,white)}
   ctx.restore()
  }else{diamond(122,278,50,24,'#674d35');label('MÜHLE',122,284,white,16)}
  people.forEach(({job,phase},i)=>{
   const ratio=1-Math.abs(phase-60)/60,[a,b]=fields[job]
   const x=308+(a-308)*ratio+(i%3-1)*9,y=199+(b-199)*ratio+Math.sin(phase*.5)*2
   box(x-5,y-4,10,7,'#513929');box(x-5,y-12,10,10,mint);box(x-4,y-19,8,8,'#ffca91')
   box(x-6,y-21,12,4,'#673b29')
   if(phase>60)box(x+3,y-13,7,8,['#854124','#c2ccc7',gold][job])
  })
  for(let i=0;i<3;i++){
   const [x,y]=fields[i]
   box(x-40,y+16,80,22,'#1d3524');label(orders[i].toUpperCase(),x,y+32,focus===i?gold:white,15)
  }
  box(0,0,640,40,'#182c28');box(0,355,640,45,'#182c28')
  label('HOLZ '+stock[0],66,26,white,17);label('STEIN '+stock[1],193,26,white,17)
  label('KORN '+stock[2]+'/'+grain,337,26,gold,17);label('HAUS '+houses+'/'+required,483,26,mint,17)
  label(Math.ceil((limit-time)/60)+' s',595,26,limit-time<900?pink:white,18)
  label(time<until?notice:people.length+' Leute · '+(focus===3?'Arbeit verteilt':'Ziel: '+orders[focus])+' · Mühle '+(mill?'✓':'fehlt'),320,383,white,17)
 }
 return {command,orders,point,tick,draw,goal:'Baue '+required+' Häuser und eine Mühle. Lagere '+grain+' Korn vor Ablauf der Zeit ein. Jedes Haus bringt eine Arbeitskraft. Die Mühle verdoppelt den Kornertrag.'}
})

