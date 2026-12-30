// Versetzte Reihen mit je sechs möglichen Nachbarn.
games.push(function bubbles(level){
 const colors=['#ff5277','#44f1db','#ffce46','#b792ff','#52adff']
 const layouts=[
  ['000111222000','00112220011','  11    22  '],
  ['001122001122','00221122001',' 11 00 11 22',' 2  22  0  '],
  ['001122330011','02211330022',' 33 00 22 11',' 11 22 33 0','  0     1   '],
  ['001122334400','01122334400','220033114422',' 33 00 22 1',' 11 44 00 33'],
  ['001122334400','12233440011','330011442233','04411002233',' 22 33 11 44',' 0  44  2  ']
 ]
 const board=new Map(),particles=[]
 const X=id=>155+30*(id%12)+15*(Math.floor(id/12)%2)
 const Y=id=>34+26*Math.floor(id/12)
 const neighbors=id=>{
  const r=Math.floor(id/12),c=id%12,shift=r%2-1
  return [[r,c-1],[r,c+1],[r-1,c+shift],[r-1,c+shift+1],[r+1,c+shift],[r+1,c+shift+1]]
   .filter(([j,i])=>j>=0&&i>=0&&i<12-j%2).map(([j,i])=>j*12+i)
 }
 layouts[level-1].forEach((row,r)=>[...row].forEach((v,c)=>{if(v!==' ')board.set(r*12+c,+v)}))
 const available=()=>[...new Set(board.values())].sort()
 let counter=0
 function pick(){
  const palette=available()
  return palette[(counter++*7+level-1)%palette.length]
 }
 let color=pick(),next=pick(),angle=0,flight=null,time=0,falls=0,flash=0
 const limit=[120,100,90,80,70][level-1]*60
 function flood(seeds,match){
  const found=new Set(seeds)
  for(const id of found)for(const n of neighbors(id))if(board.has(n)&&match(n))found.add(n)
  return found
 }
 function remove(id,drop){
  const value=board.get(id)
  board.delete(id)
  for(let i=0;i<(drop?1:6);i++)particles.push({x:X(id),y:Y(id),vx:Math.cos(i)*2,vy:drop?1:-2-Math.sin(i)*3,value,drop,life:drop?65:22})
 }
 function land(id){
  board.set(id,color)
  const group=flood([id],n=>board.get(n)===color)
  if(group.size>=3){
   for(const n of group)remove(n,false)
   const anchored=flood([...board.keys()].filter(n=>n<12),()=>true)
   falls=board.size-anchored.size;flash=52
   for(const n of board.keys())if(!anchored.has(n))remove(n,true)
   beep(falls?920:650)
  }else beep(230)
  if(!board.size)return
  if(Y(id)>=316&&board.has(id))return finish(false)
  color=available().includes(next)?next:pick()
  next=pick()
 }
 // Vorschau und Flug nutzen dieselben Reflexionen und denselben Kontaktpunkt.
 function trace(){
  let x=320,y=354,vx=Math.sin(angle)*4,vy=-Math.cos(angle)*4
  const path=[]
  while(y>30){
   x+=vx;y+=vy
   if(x<155||x>485){x=2*(x<155?155:485)-x;vx=-vx}
   path.push([x,y])
   const contact=[...board.keys()].find(id=>(X(id)-x)**2+(Y(id)-y)**2<=29*29)
   if(contact===undefined&&y>34)continue
   const slots=contact===undefined?Array.from({length:12},(_,i)=>i):neighbors(contact)
   const distance=id=>(X(id)-x)**2+(Y(id)-y)**2
   const id=slots.filter(n=>!board.has(n)).sort((a,b)=>distance(a)-distance(b))[0]
   return {path,id,index:0}
  }
 }
 let guide=trace()
 function aim(a){
  if(flight)return
  angle=clamp(a,-1.23,1.23);guide=trace()
 }
 function fire(){
  if(!flight){flight=guide;beep(400)}
 }
 function ball(x,y,value,r=14){
  const tint=colors[value]
  const g=ctx.createRadialGradient(x-r*.32,y-r*.45,1,x,y,r)
  g.addColorStop(0,white);g.addColorStop(.38,tint);g.addColorStop(.76,tint);g.addColorStop(1,'#291949')
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
  ctx.strokeStyle=tint;ctx.lineWidth=1;ctx.stroke()
  ctx.fillStyle='#291949bb';ctx.font='bold '+Math.round(r*.92)+'px Arial';ctx.textAlign='center'
  ctx.fillText(['♥','◆','★','●','▲'][value],x,y+r*.48)
 }
 return {
  point(x,y,shoot){
   if(y>=354||!board.size)return
   aim(Math.atan2(x-320,354-y))
   if(shoot)fire()
  },
  tick(){
   if(board.size&&++time>=limit)return finish(false)
   flash--
   for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];p.x+=p.vx;p.y+=p.vy;p.vy+=.24
    if(--p.life<=0||p.y>400)particles.splice(i,1)
   }
   if(!board.size){
    if(!particles.length)finish(true)
    return
   }
   if(axis())aim(angle+axis()*.022)
   if(tap.has('f'))fire()
   if(flight){
    flight.index+=3
    if(flight.index>=flight.path.length){
     const id=flight.id;flight=null
     if(id===undefined)return finish(false)
     land(id)
     if(board.size)guide=trace()
    }
   }
  },
  draw(){
   bg('#19133a')
   for(let i=0;i<100;i++)box(i*157%640,i*i*47%400,2,2,'#7662a9')
   box(140,12,360,388,'#0e1028')
   for(const x of [133,500]){
    box(x,12,7,388,'#794acc');box(x+2,12,2,388,'#d7adff')
   }
   box(133,12,374,6,'#ab83ff')
   for(let j=142;j<500;j+=14)box(j,305,7,2,pink)
   label('ZEIT',66,68,white,16)
   const seconds=Math.ceil((limit-time)/60)
   label(seconds,66,106,seconds<=15?pink:mint,34)
   label('KUGELN',66,190,white,16);label(board.size,66,226,gold,30)
   label('DANACH',574,68,white,16);ball(574,114,next,22)
   if(flash>0&&falls){label('GELÖST',574,190,mint,16);label('+'+falls,574,220,mint,24)}
   for(const [id,value] of board)ball(X(id),Y(id),value)
   if(board.size&&!flight){
    for(let i=3;i<guide.path.length;i+=4){
     const [x,y]=guide.path[i];box(x-2,y-2,4,4,colors[color])
    }
    if(guide.id!==undefined){
     ctx.strokeStyle=colors[color];ctx.beginPath();ctx.arc(X(guide.id),Y(guide.id),14,0,2*Math.PI);ctx.stroke()
    }
   }
   for(const p of particles)if(p.drop)ball(p.x,p.y,p.value);else box(p.x,p.y,5,5,colors[p.value])
   box(272,382,96,12,'#7457be');box(287,368,66,14,'#bd93ff')
   if(board.size){
    const [x,y]=flight?flight.path[flight.index]:[320,354]
    ball(x,y,color)
   }
  }
 }
})

