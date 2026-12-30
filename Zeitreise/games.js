const white='#fff7e2',gold='#ffd356',mint='#55ffe2',pink='#ff577e'
function box(x,y,w,h,c=white){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function bg(c='#080910'){box(0,0,640,400,c)}
function label(s,x,y,c=white,n=18){ctx.fillStyle=c;ctx.font='bold '+n+'px monospace';ctx.textAlign='center';ctx.fillText(s,x,y)}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),axis=()=>+down('r')-down('l')
function sprite(pattern,x,y,c,z=4){
 pattern.split('/').forEach((row,j)=>[...row].forEach((p,i)=>{if(p!=='-')box(x+i*z,y+j*z,z,z,c)}))
}
const games=[
function duel(l){
 let a=200,b=200,x=155,y=135,v=3.5+l*.55,w=1.6,p=0,q=0,t=0
 const h=51-l*3
 return {tick(){
  t++;a=clamp(a+6*(down('d')-down('u')),h,400-h)
  const speed=1+l*.52
  b=clamp(b+clamp(y+38*Math.sin(t/36)-b,-speed,speed),40,360)
  x+=v;y+=w
  if(y<6||y>394){y=clamp(y,6,394);w=-w;beep(220)}
  if(Math.abs(x-320)<Math.abs(v)+4&&(y<75||y>325)&&(x-320)*v<=0){v=-v;beep(280)}
  if((x<=44&&x>35&&v<0&&Math.abs(y-a)<h+6)||(x>=596&&x<605&&v>0&&Math.abs(y-b)<46)){
   w=4*(y-(v<0?a:b))/45;v=-v;beep(440)
  }
  if(x<0||x>640){
   if(x>640)p++;else q++
   x=320;y=200;v=-Math.abs(v);w=(p+q)%2?1.8:-2.3;beep(155)
   if(p===3||q===3)finish(p===3)
  }
 },draw(){
  bg('#090b0c')
  for(let j=0;j<400;j+=20)box(319,j,2,9,'#575859')
  for(const j of [0,325])box(316,j,8,75)
  const digits=['111/1-1/1-1/1-1/111','-1-/-1-/-1-/-1-/-1-','111/--1/111/1--/111','111/--1/111/--1/111']
  sprite(digits[p],234,26,white,10);sprite(digits[q],376,26,white,10)
  box(26,a-h,12,2*h);box(602,b-40,12,80);box(x-6,y-6,12,12)
 }}
},
function orbit(l){
 let x=320,t=0,hp=3,cool=0,shield=0,shots=[],bombs=[]
 const [count,drift,fall,delay,speed]=[
  [12,1.04,.077,84,2.4],[14,1.55,.105,61,3.1],[16,2.1,.14,46,3.8],
  [18,2.7,.18,35,4.5],[20,3.4,.225,26,5.2]
 ][l-1]
 const fleet=Array.from({length:count},(_,i)=>{
  const row=Math.floor(i/6),cols=Math.min(6,count-row*6)
  const home=320+(i%6-(cols-1)/2)*82
  return {home,x:home,y:74+row*48}
 })
 return {tick(){
  t++;shield--;x=clamp(x+axis()*5,20,620)
  if(--cool<=0&&down('f')){shots.push({x,y:350});cool=14;beep(660)}
  for(const s of fleet){s.x=s.home+82*Math.sin(t*drift/82);s.y+=fall}
  if(t%delay===0){
   const volley=t/delay
   const s=fleet[(volley*5+Math.floor(volley/5))%fleet.length]
   bombs.push({...s,vx:0})
   if(l>=3&&volley%(6-l)===0){
    const aim=clamp((x-s.x)*speed/(367-s.y),-2.6,2.6)
    bombs.push({...s,vx:aim,aimed:true})
   }
  }
  for(const s of shots){
   s.y-=7
   const j=fleet.findIndex(a=>Math.abs(a.x-s.x)<21&&Math.abs(a.y-s.y)<15)
   if(j>=0){fleet.splice(j,1);s.y=-1;beep(190)}
  }
  shots=shots.filter(s=>s.y>0)
  for(const b of bombs){
   b.x+=b.vx;b.y+=speed
   if(shield<=0&&Math.abs(x-b.x)<20&&Math.abs(367-b.y)<14){hp--;shield=65;beep(110)}
  }
  bombs=bombs.filter(b=>b.y<400)
  if(!fleet.length)finish(true)
  else if(!hp||fleet.some(a=>a.y>=340))finish(false)
 },draw(){
  bg('#100c27')
  for(let i=0;i<95;i++)box(i*193%640,(i*i*31+t/4)%400,2,2,'#7668a1')
  label('SCHILDE '+hp,90,30,mint);label('SONDEN '+fleet.length,548,30,gold)
  for(const s of fleet)sprite('--11111--/-11---11-/11--1--11/111111111/--11-11--/-11---11-',s.x-18,s.y-12,s.y<125?pink:gold)
  for(const s of shots)box(s.x-2,s.y,4,12,mint)
  for(const b of bombs)box(b.x-3,b.y,6,10,b.aimed?gold:pink)
  if(shield<=0||t%8<5)sprite('----1----/---111---/---111---/1-11111-1/111111111/11--1--11',x-18,355,mint)
 }}
},
function courier(l){
 const city=['.................','.###.###.###.###.','.....#.....#.....','.#.#.#.###.#.#.#.','.#.............#.','.###.#.###.#.###.','.....#.....#.....','.###.###.###.###.','.................']
 let x=0,y=0,t=0,dir='',wish='',shield=l<=2,grace=0
 const moves={l:[-1,0],r:[1,0],d:[0,1],u:[0,-1]}
 const parcels=new Set([4,8,12,16,34,40,44,50,72,80,102,108,112,118,136,140,144,148,152])
 const patrol=()=>[2,4,6].map((r,i)=>[i===1?2+Math.abs(Math.floor(t/(13-l))%24-12):[4,0,12][i],i===1?r:Math.abs((Math.floor(t/(16-l*2))+i*3)%16-8)])
 const hit=()=>patrol().some(([a,b])=>x===a&&y===b)
 function collision(){
  if(grace||!hit())return false
  if(!shield)return true
  shield=false;grace=90;beep(155)
  return false
 }
 return {tick(){
  t++
  if(grace)grace--
  for(const k in moves)if(tap.has(k))wish=k
  if(collision())return finish(false)
  if(t%7)return
  const can=k=>k&&city[y+moves[k][1]]?.[x+moves[k][0]]==='.'
  if(can(wish)){dir=wish;wish=''}
  if(can(dir)){x+=moves[dir][0];y+=moves[dir][1]}
  if(parcels.delete(y*17+x))beep(710)
  if(collision())finish(false);else if(!parcels.size)finish(true)
 },draw(){
  bg('#080f25');label('PAKETE  '+parcels.size,320,30,gold)
  if(l<=2)label(grace?'GESCHÜTZT':shield?'SCHILD 1':'SCHILD 0',526,30,shield||grace?mint:pink)
  ctx.save();ctx.translate(48,77)
  for(let j=0;j<9;j++)for(let i=0;i<17;i++){
   if(city[j][i]==='#'){box(i*34-16,j*34-16,33,33,'#4966ff');box(i*34-13,j*34-13,27,27,'#19265b')}
   if(parcels.has(j*17+i))box(i*34-5,j*34-5,10,10,gold)
  }
  for(const [a,b] of patrol())sprite('1---1/-111-/11-11/-111-/1---1',a*34-12,b*34-12,pink,5)
  if(grace){ctx.strokeStyle=mint;ctx.lineWidth=2;ctx.strokeRect(x*34-15,y*34-15,30,30)}
  sprite('--1--/-111-/11-11/11111/-1-1-',x*34-12,y*34-12,mint,5)
  ctx.restore()
 }}
},

function stack(l){
 const grid=Array.from({length:14},()=>Array(8).fill(null))
 const pieces=[[[0,0],[1,0]],[[0,0],[0,1],[1,1]],[[0,0],[1,0],[2,0]],[[0,0],[1,0],[0,1],[1,1]]]
 const colors=[mint,pink,gold,'#a896ff']
 let x=3,y=0,t=0,n=0,lines=0,p=pieces[0]
 const fits=(a,b,s=p)=>s.every(([i,j])=>grid[b+j]?.[a+i]===null)
 function tile(i,j,c){box(220+i*25,25+j*25,24,24,c);box(222+i*25,27+j*25,19,3,'#ffffff77')}
 return {tick(){
  t++
  if((tap.has('l')||tap.has('r')||t%7===0)&&fits(x+axis(),y))x+=axis()
  if(tap.has('u')){
   const max=Math.max(...p.map(a=>a[1])),r=p.map(([a,b])=>[max-b,a])
   if(fits(x,y,r))p=r
  }
  if(tap.has('f'))while(fits(x,y+1))y++
  if(tap.has('f')||t>=(down('d')?3:40-l*6)){
   t=0
   if(fits(x,y+1)){y++;return}
   for(const [i,j] of p)grid[y+j][x+i]=colors[n%4]
   for(let j=13;j>=0;j--)if(grid[j].every(Boolean)){
    grid.splice(j,1);grid.unshift(Array(8).fill(null));lines++;j++;beep(800)
   }
   n++;p=pieces[n%4];x=3;y=0
   if(lines>=3)finish(true);else if(!fits(x,y))finish(false)
  }
 },draw(){
  bg('#171034')
  label('REIHEN',108,165,mint);label(lines+' / 3',108,207,white,30)
  label('DANACH',526,165,gold)
  for(const [i,j] of pieces[(n+1)%4])tile(11+i,6.6+j,colors[(n+1)%4])
  grid.forEach((row,j)=>row.forEach((c,i)=>tile(i,j,c||'#282047')))
  let ghost=y;while(fits(x,ghost+1))ghost++
  for(const [i,j] of p){tile(x+i,ghost+j,'#655781');tile(x+i,y+j,colors[n%4])}
 }}
},
function run(l){
 let x=60,y=310,v=0,floor=0,hp=3,t=0
 const land=[[0,310,210],[275,260,150],[490,220,135],[700,290,160],[940,240,140],[1155,195,150],[1380,265,135],[1590,220,230]]
 const moving=[3,1,5,2,6,4].slice(0,[1,2,4,5,6][l-1])
 const flowers=[0,2,5,1,3,6,4,7].slice(0,[2,4,6,7,8][l-1])
 const base=land.map(a=>a[1])
 for(let i=1;i<7;i++)land[i][2]-=(l-1)*4
 function flower(i){
  const [a,b,w]=land[i]
  const rise=(l-1)*3*(1+Math.sin(t*(.04+l*.012)+i*2))
  return [i===7?1670:a+w-4,b-34-Math.round(rise)]
 }
 return {tick(){
  t++
  const previous=land.map(a=>a[1])
  for(const i of moving)land[i][1]=base[i]+(6+l*2)*Math.sin(t*(.021+l*.006)+i*2)
  x=clamp(x+axis()*4,12,1790)
  const old=y
  if(floor>=0){
   y=land[floor][1]
   if(tap.has('f')||tap.has('u')){v=-11;beep(520)}
  }
  v+=.48;y+=v;floor=-1
  land.forEach(([a,b,w],i)=>{
   if(x>=a-8&&x<=a+w+8&&old<=previous[i]&&y>=b){floor=i;y=b;v=0}
  })
  if(y>430||flowers.some(i=>{
   const [sx,sy]=flower(i)
   return Math.abs(x-sx)<18&&y>sy+4&&y-26<sy+28 ||
          Math.abs(x-sx)<9&&y>sy+26&&y-26<land[i][1]
  })){
   x=60;y=310;v=0;floor=0;t=0;land.forEach((a,i)=>a[1]=base[i])
   beep(120);if(!--hp)finish(false)
  }
  if(x>=1720&&floor===7)finish(true)
 },draw(){
  const cam=clamp(x-200,0,1180)
  bg('#558fee')
  for(let i=0;i<10;i++)box(0,100+i*30,640,30,'rgba(255,239,181,'+i/12+')')
  for(let i=0;i<6;i++)sprite('--111---/-11111--/11111111',(i*184-cam*.25-t*l*.14%1104+2208)%1104-80,56+i%3*32,white,9)
  for(let i=0;i<(l-1)*2;i++){
   const flap=Math.sin(t*.16+i)>0?'1---1/-1-1-/--1--':'--1--/-1-1-/1---1'
   sprite(flap,700-(i*137+t*(.4+l*.27)+cam*.4)%750,50+i*29%85+8*Math.sin(t*.05+i),'#35365b',3)
  }
  for(let i=-1;i<10;i++)for(let j=0;j<20;j++)box(i*150-cam*.45-j*6,174+j*10+i%2*65,12+j*12,12,'#4897ab')
  ctx.save();ctx.translate(-cam,0)
  for(const [a,b,w] of land){
   box(a,b,w,70,'#713c50');box(a,b,w,15,'#49be76');box(a,b,w,6,'#bef260')
   for(let i=8;i<w-10;i+=24)box(a+i,b+24+i%17,12,9,'#a95643')
  }
  for(const i of moving){
   const [a,b,w]=land[i]
   sprite('--1--/-111-/11111/-----/11111/-111-/--1--',a+w/2-7,b+24,mint,3)
  }
  for(const i of flowers){
   const [sx,sy]=flower(i),ink='#401934'
   box(sx-3,sy+22,6,land[i][1]-sy-22,'#155338')
   sprite('111-----111/-111---111-/--111-111--',sx-11,land[i][1]-8,'#16824d',2)
   sprite('---11-11---/-111111111-/-111111111-/11111111111/11111111111/-111111111-/11111111111/11111111111/-111111111-/---11-11---',sx-16,sy,ink,3)
   sprite('--11-11--/111111111/111111111/-1111111-/-1111111-/111111111/111111111/--11-11--',sx-13,sy+3,'#ff3159',3)
   box(sx-9,sy+7,19,16,gold)
   for(const side of [-1,1]){
    box(sx+side*5-2,sy+11,5,5,white)
    box(sx+side*4-1,sy+12,3,4,ink)
    box(sx+side*7-2,sy+8,5,3,ink)
    box(sx+side*3-2,sy+10,5,3,ink)
   }
   sprite('--111--/11---11',sx-6,sy+17,ink,2)
  }
  box(1720,135,6,85);sprite('--1--/-111-/11111/-111-',1705,110,gold,7)
  sprite('-111--/111111/-1111-/-1111-/-111--/11111-/-1-1-',x-12,y-28,'#432743')
  box(x-8,y-28,16,6,pink);box(x-4,y-19,10,5,white);box(x-8,y-12,13,8,gold)
  ctx.restore();label('VERSUCHE '+hp,87,30);label('ZIEL →',568,30)
 }}
}
]
