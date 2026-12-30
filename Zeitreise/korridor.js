// Korridor · S Start, K Schlüssel, E Schleuse, D Drohne, A Munition, + Energie
const sectors=[
 ['#########',
  '#S..D..K#',
  '#..##.#.#',
  '##.##...#',
  '#..A..#.#',
  '#E..D...#',
  '#########'],
 ['##########',
  '#S...D...#',
  '#.###.##.#',
  '#..A#..#K#',
  '###.##D#.#',
  '#E#....#.#',
  '#...D.+..#',
  '##########'],
 ['###########',
  '#S...D#..E#',
  '#..##.#.#.#',
  '##.A#..D#.#',
  '#..##.###.#',
  '#D....#.+.#',
  '#.###.#.#D#',
  '#K..#...#.#',
  '###########'],
 ['############',
  '#S..D.#...K#',
  '###.#.#.##.#',
  '#..A#...D#.#',
  '#.#####.##D#',
  '#D..+.#....#',
  '#.#.#.###.##',
  '#.#D#...#A.#',
  '#E..#.#..D.#',
  '############'],
 ['#############',
  '#S...D#...D.#',
  '#.#.#.#.###.#',
  '#.#A#...#K#.#',
  '#D#####.#.#.#',
  '#...D.#.D...#',
  '###.#.#.###D#',
  '#E#.#.+...#.#',
  '#.#.#####.#.#',
  '#...D..A#...#',
  '#############']
]
games.push(function corridor(level){
 const map=sectors[level-1],items=[]
 let x=1.5,y=1.5,angle=0,hp=100,ammo=15,key=false,t=0,cool=0,hurt=0,notice='',until=0
 map.forEach((row,j)=>[...row].forEach((kind,i)=>{
  if('KEDA+'.includes(kind))items.push({kind,x:i+.5,y:j+.5,hp:level>=4?3:2,lock:0})
 }))
 const wall=(a,b)=>map[Math.floor(b)][Math.floor(a)]==='#'
 const distance=o=>Math.hypot(o.x-x,o.y-y)
 const tell=s=>{notice=s;until=t+65}
 // DDA: Schnitt mit der jeweils nächsten Gitterkante.
 let side,offset
 function cast(dx,dy){
  let i=Math.floor(x),j=Math.floor(y)
  const sx=dx<0?-1:1,sy=dy<0?-1:1,ux=1/Math.abs(dx),uy=1/Math.abs(dy)
  let a=(dx<0?x-i:i+1-x)*ux,b=(dy<0?y-j:j+1-y)*uy,d
  do{
   if(a<b){d=a;a+=ux;i+=sx;side=0}
   else{d=b;b+=uy;j+=sy;side=1}
  }while(map[j][i]!=='#')
  offset=(side?x+d*dx:y+d*dy)%1
  return d
 }
 const visible=o=>cast(o.x-x,o.y-y)>=1
 function tick(){
  t++;cool--;hurt--
  angle+=axis()*Math.PI/60
  const dx=Math.cos(angle),dy=Math.sin(angle)
  const step=(Number(down('u'))-Number(down('d')))/16
  const clear=(a,b)=>!wall(a-.18,b-.18)&&!wall(a+.18,b-.18)&&!wall(a-.18,b+.18)&&!wall(a+.18,b+.18)
  if(clear(x+dx*step,y))x+=dx*step
  if(clear(x,y+dy*step))y+=dy*step
  const bots=items.filter(o=>o.kind==='D'&&distance(o)<7&&visible(o))
  if(down('f')&&cool<=0){
   if(ammo){
    cool=12;ammo--;beep(175)
    const bot=bots.filter(o=>(o.x-x)*dx+(o.y-y)*dy>0&&Math.abs((o.x-x)*dy-(o.y-y)*dx)<.35)
     .sort((a,b)=>distance(a)-distance(b))[0]
    if(bot){
     bot.hit=t
     if(!--bot.hp){bot.kind='';beep(75)}
    }
   }else tell('MUNITION LEER')
  }
  for(const o of items){
   if(o.kind==='D'){
    if(bots.includes(o)){
     if(++o.lock>=145-level*12){
      o.lock=0;hp=Math.max(0,hp-6-level*2);hurt=10;beep(105)
      if(!hp)return finish(false)
     }
    }else o.lock=0
   }else if(o.kind&&distance(o)<.51){
    if(o.kind==='E'){
     if(key)return finish(true)
     tell('SCHLÜSSEL FEHLT');continue
    }
    if(o.kind==='K'){key=true;tell('SCHLÜSSEL · ZUR SCHLEUSE')}
    if(o.kind==='A'){ammo+=10;tell('+10 MUNITION')}
    if(o.kind==='+'){if(hp===100)continue;hp=Math.min(100,hp+40);tell('+ ENERGIE')}
    o.kind='';beep(720)
   }
  }
 }
 const view=document.createElement('canvas')
 view.width=320;view.height=176
 const c=view.getContext('2d'),depth=new Float32Array(320),frame=c.createImageData(320,176)
 function pixel(i,j,r,g,b,s){
  const n=4*(j*320+i),p=frame.data
  p[n]=r*s;p[n+1]=g*s;p[n+2]=b*s;p[n+3]=255
 }
 function draw(){
  const dx=Math.cos(angle),dy=Math.sin(angle)
  for(let i=0;i<320;i++){
   const k=(i-160)/200,rx=dx-k*dy,ry=dy+k*dx
   const d=depth[i]=cast(rx,ry),h=100/d,u=Math.floor(offset*64)
   const light=(side?.76:1)/(1+d*.16)
   for(let j=0;j<176;j++){
    if(Math.abs(j-88)<h){
     const v=Math.floor(32+(j-88)*32/h)
     const seam=u<2||v<3||v>60||v===41||v===52
     let s=light*(seam?.32:u===2||v===3?1.35:.87+((u*31+v*17)%11)/80)
     if(v>=7&&v<=10&&u>6&&u<57)pixel(i,j,96,255,242,1.3*light)
     else if(v>42&&v<52&&((u+v)%16)<8)pixel(i,j,255,124,44,s)
     else if(v>17&&v<33&&u>14&&u<50)pixel(i,j,44,59,80,s*(v%3===0?1.7:.6))
     else pixel(i,j,97,118,149,s)
    }else{
     const z=100/Math.abs(j-88),a=(x+rx*z)%1,b=(y+ry*z)%1
     const f=(a<.024||b<.024?.46:1)/(1+z*.29)
     if(j<88&&a>.32&&a<.68&&b>.42&&b<.58)pixel(i,j,185,241,255,f*2)
     else if(j<88)pixel(i,j,48,61,85,f)
     else pixel(i,j,103,87,104,f)
    }
   }
  }
  c.putImageData(frame,0,0)
  for(const o of items.filter(o=>o.kind).sort((a,b)=>distance(b)-distance(a))){
   const z=(o.x-x)*dx+(o.y-y)*dy
   if(z<.12)continue
   const mid=160+200*((o.y-y)*dx-(o.x-x)*dy)/z,scale=12/z
   const tile=(a,b,w,h,color)=>{
    c.fillStyle=color
    for(let i=Math.max(0,Math.round(mid+a*scale));i<Math.min(320,Math.round(mid+(a+w)*scale));i++){
     if(depth[i]>z)c.fillRect(i,Math.round(88+b*scale),1,Math.ceil(h*scale))
    }
   }
   const ink='#111525'
   if(o.kind==='D'){
    const bob=Math.sin(t*.07+o.x)*.5
    tile(-5,bob-1,10,2,ink)
    for(const a of [-5,3]){
     tile(a,bob-2,2,4,'#c34456');tile(a,bob+2,2,.6,mint)
    }
    tile(-3,bob-2,6,4,ink);tile(-2,bob-2.5,4,1,'#ff8366')
    tile(-2,bob-.9,4,1.6,t-o.hit<6?white:'#ff284d')
    tile(-.6,bob-.8,1.2,1.2,white)
    tile(-3,bob-3.5,6*o.lock/(145-level*12),.4,gold)
   }else if(o.kind==='E'){
    tile(-7,-8,14,17,ink)
    const color=key?mint:pink
    for(const a of [-6,.3])tile(a,-6,5.7,14,'#425877')
    tile(-6,-7.5,12,1,color);tile(-2,-1,4,2,color)
   }else if(o.kind==='K'){
    tile(-4,-2,4,4,gold);tile(-3,-1,2,2,ink);tile(0,-.5,4,1,gold)
    tile(3,0,1,2,gold);tile(1,0,1,1.5,gold)
   }else{
    tile(-3,4,6,4,ink);tile(-2,5,4,2,o.kind==='A'?gold:mint)
    if(o.kind==='+')tile(-.6,4,1.2,4,mint)
   }
  }
  ctx.imageSmoothingEnabled=false;ctx.drawImage(view,0,0,640,352)
  if(hurt>0)box(0,0,640,352,'#ff17374d')
  const recoil=cool>7&&cool<=12?8:0
  if(cool>=10&&cool<=12)sprite('1-1-1/-111-/11111',300,210,gold,8)
  for(let i=0;i<12;i++){
   box(294-i*4,235+i*10+recoil,52+i*8,11,'#141727')
   box(300-i*3,239+i*10+recoil,40+i*6,10,'#4e6378')
  }
  box(302,246+recoil,36,98,'#212c46');box(309,261+recoil,22,6,ammo?mint:pink)
  for(const n of [-12,6]){box(320+n,175,6,2);box(319,176+n,2,6)}
  const size=8
  box(9,9,map[0].length*size+8,map.length*size+8,'#080e20e0')
  map.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='#')box(13+i*size,13+j*size,size,size,'#57708a')}))
  for(const o of items)if(o.kind)box(10+o.x*size,10+o.y*size,6,6,({K:gold,E:mint,D:pink,A:'#ffa264','+':white})[o.kind])
  box(10+x*size,10+y*size,6,6);box(11+x*size+dx*6,11+y*size+dy*6,4,4,mint)
  box(0,352,640,48,'#111627')
  label('ENERGIE '+hp,96,383,hp<31?pink:mint,20)
  label('MUN '+ammo,305,383,ammo?white:pink,20)
  label(key?'ZUR SCHLEUSE':'SCHLÜSSEL SUCHEN',510,383,key?mint:gold,19)
  if(t<until){box(163,16,314,32,'#101427');label(notice,320,38,gold)}
 }
 return {tick,draw}
})


