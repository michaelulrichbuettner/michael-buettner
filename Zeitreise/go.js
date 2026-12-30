// 9 × 9, Flächenwertung, positionelles Superko
const goAdj=Array.from({length:81},(_,i)=>[i-9,i+9,i%9?i-1:-1,i%9<8?i+1:-1].filter(j=>j>=0&&j<81))
function goGroup(b,i){
 const stones=new Set([i]),edges=new Set()
 for(const s of stones)for(const j of goAdj[s]){
  if(b[j]===b[i])stones.add(j)
  else edges.add(j)
 }
 return {stones,edges,free:[...edges].filter(j=>!b[j]).length}
}
function goMove(b,i,c,seen){
 if(b[i]!==0)return null
 const a=b.slice()
 a[i]=c
 let taken=0
 for(const j of goAdj[i])if(a[j]===3-c){
  const g=goGroup(a,j)
  if(!g.free)for(const s of g.stones){a[s]=0;taken++}
 }
 const own=goGroup(a,i)
 if(!own.free||seen.has(a.join('')))return null
 return {a,i,taken,own}
}
function goScore(b){
 const area=b.slice(),done=new Set(),points=[0,0,6.5]
 b.forEach((v,i)=>{
  if(v||done.has(i))return
  const {stones,edges}=goGroup(b,i),colors=new Set([...edges].map(j=>b[j]))
  for(const s of stones){done.add(s);if(colors.size===1)area[s]=b[edges.values().next().value]}
 })
 for(const v of area)points[v]++
 return {points,area}
}
function goOptions(b,c,seen){
 const list=[]
 for(let i=0;i<81;i++){
  const m=goMove(b,i,c,seen)
  if(!m)continue
  let attack=0,rescue=0
  for(const j of goAdj[i]){
   if(b[j]===c&&goGroup(b,j).free===1)rescue+=goGroup(b,j).stones.size
   if(m.a[j]===3-c&&goGroup(m.a,j).free===1)attack+=goGroup(m.a,j).stones.size
  }
  const edge=Math.min(i%9,8-i%9,i/9|0,8-(i/9|0))
  const eye=goAdj[i].every(j=>b[j]===c)
  const risk=m.own.free===1?m.own.stones.size*11:0
  m.value=15*m.taken+6*rescue+4*attack-risk+(eye?-50:0)+Math.min(edge,2)+m.own.free*.55
  list.push(m)
 }
 return list
}
function goChoice(b,level,seen,passed){
 const moves=goOptions(b,2,seen)
 if(!moves.length)return -1
 const {points,area}=goScore(b)
 if(passed&&points[2]>points[1])return -1
 for(const m of moves){
  const noise=Math.random()
  if(level===1)m.rank=noise
  else if(level===2)m.rank=m.taken*5+noise*5
  else m.rank=m.value+noise*(level===3?5:1)
 }
 moves.sort((a,b)=>b.rank-a.rank)
 if(passed&&!moves.some(m=>!area[m.i]||m.taken))return -1
 if(level<4)return moves[0].i
 const top=moves.slice(0,10)
 for(const m of top){
  const enemy=goOptions(m.a,1,seen)
  m.rank-=.83*Math.max(0,...enemy.map(x=>x.value))
 }
 top.sort((a,b)=>b.rank-a.rank)
 return top[0].i
}
function goWorker(){
 Module._initializeGoGame(9,6,0,Date.now()&65535)
 onmessage=({data:i})=>{
  if(Module._moveTo(i<0?-1:Math.floor(i/9),i<0?0:i%9)!==0)return postMessage(-2)
  Module._genNextStep()
  for(let j=0;j<81;j++)if(Module._isLastMove(j/9|0,j%9))return postMessage(j)
  postMessage(-1)
 }
 postMessage('ready')
}
let goLoading
function loadGo(){
 return goLoading??=new Promise((resolve,reject)=>{
  const s=document.createElement('script')
  s.src='go-engine.js';s.onload=resolve;s.onerror=reject;document.head.append(s)
 })
}
games.push(function zug37(level){
 let b=Array(81).fill(0),last=-2,cursor=40,count=0,passed=false,busy=false,done=false,dead=false
 let worker,reply,delay=0,msg='Schwarz beginnt',score,failed=false
 const seen=new Set([b.join('')]),captures=[0,0,0]
 const names=['Keim','Bambus','Kiefer','Berg','Gipfel']
 function dispose(){dead=true;worker?.terminate()}
 function fallback(){
  if(dead)return
  failed=true;worker?.terminate();reply=goChoice(b,4,seen,passed)
 }
 async function think(i){
  busy=true;delay=22;reply=undefined
  if(level<5||failed){reply=goChoice(b,level,seen,passed);return}
  try{
   if(worker){worker.postMessage(i);return}
   await loadGo()
   if(dead)return
   const src='var Module={onRuntimeInitialized:'+goWorker.toString()+'};\n'+window.goSource
   const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}))
   worker=new Worker(url);URL.revokeObjectURL(url)
   worker.onerror=fallback
   worker.onmessage=e=>{
    if(dead)return
    if(e.data==='ready')worker.postMessage(i)
    else if(e.data===-2)fallback()
    else reply=e.data
   }
  }catch{fallback()}
 }
 function play(i,c){
  if(done||busy&&c===1)return
  if(i!==-1){
   const m=goMove(b,i,c,seen)
   if(!m){
    if(c===2){fallback();return}
    msg=b[i]?'Punkt besetzt':'Ko oder Selbstmord';return
   }
   b=m.a;captures[c]+=m.taken;seen.add(b.join(''))
  }
  count++;last=i;busy=false
  beep(i<0?250:c===1?405:570)
  if(i===-1&&passed){
   done=true;dispose();score=goScore(b)
   const [,black,white]=score.points
   msg=black>white?'Schwarz gewinnt':'Weiß gewinnt'
   api.result=msg;finish(black>white);return
  }
  passed=i===-1
  if(c===1)think(i)
  else msg=passed?'Weiß passt':'Du bist am Zug'
 }
 function choose(l){if(!count&&l!==level){select(17,l);startRound()}}
 function point(x,y,click){
  if(!click||busy||done)return
  if(x>=404&&x<624&&y>=105&&y<151)return choose(1+Math.floor((x-404)/44))
  if(x>=405&&x<621&&y>=312&&y<363)return play(-1,1)
  const a=Math.round((x-42)/39),d=Math.round((y-44)/39)
  if(a>=0&&a<9&&d>=0&&d<9){cursor=a+9*d;play(cursor,1)}
 }
 function tick(){
  if(busy){
   if(--delay<=0&&reply!==undefined)play(reply,2)
   return
  }
  for(let i=1;i<=5;i++)if(tap.has(String(i)))return choose(i)
  cursor=clamp(cursor%9+Number(tap.has('r'))-Number(tap.has('l')),0,8)+9*clamp((cursor/9|0)+Number(tap.has('d'))-Number(tap.has('u')),0,8)
  if(tap.has('pass'))play(-1,1)
  else if(tap.has('f'))play(cursor,1)
 }
 const jade='#73e0bf',ink='#09232a',paper='#fff3d8'
 function stone(x,y,c,r=18){
  ctx.save()
  const g=ctx.createRadialGradient(x-r*.36,y-r*.46,1,x,y,r)
  g.addColorStop(0,c===1?'#656777':'#ffffff')
  g.addColorStop(.58,c===1?'#21212b':'#f6f1e5')
  g.addColorStop(1,c===1?'#08080c':'#bcb6af')
  ctx.shadowColor='#220e0880';ctx.shadowBlur=5;ctx.shadowOffsetY=3
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
  ctx.restore()
 }
 // Bei ruhendem Brett bleiben die letzten Pixel im Canvas erhalten.
 let previousFrame
 function draw(){
  const frameKey=[count,cursor,busy,msg,failed,done].join('|')
  if(previousFrame===frameKey)return
  previousFrame=frameKey
  bg(ink)
  const wood=ctx.createLinearGradient(0,0,370,350)
  wood.addColorStop(0,'#ffdfa1');wood.addColorStop(.53,'#e6a957');wood.addColorStop(1,'#edc07c')
  box(12,16,372,374,'#99532c');box(12,13,372,372,wood)
  for(let i=0;i<116;i++)box(13+i*3.2,14,1.2,370,i%3?'#7137050a':'#ffeeb827')
  for(let j=0;j<9;j++){
   box(42+j*39,44,1,313,'#593612');box(42,44+j*39,313,1,'#593612')
   label('ABCDEFGHJ'[j],42+j*39,378,ink,13);label(9-j,26,49+j*39,ink,13)
  }
  b.forEach((v,i)=>{
   const x=42+i%9*39,y=44+(i/9|0)*39
   if([20,24,40,56,60].includes(i))box(x-3,y-3,7,7,ink)
   if(v)stone(x,y,v)
   if(score&&!v&&score.area[i])box(x-5,y-5,10,10,score.area[i]===1?ink:paper)
   if(i===last)box(x-4,y-4,8,8,'#ff6444')
   if(!done&&!busy&&i===cursor){
    ctx.strokeStyle='#b53214';ctx.lineWidth=2;ctx.strokeRect(x-18,y-18,36,36)
   }
  })
  stone(427,43,2,20);stone(444,53,1,16)
  label('ZUG 37',535,58,paper,34);label('SEOUL   /   2016',514,88,jade,15)
  for(let j=0;j<5;j++){
   box(404+44*j,106,40,42,j+1===level?jade:'#153941')
   label(j+1,424+44*j,134,j+1===level?ink:paper,21)
  }
  label(names[level-1],514,177,paper,19)
  label(busy?'Weiß überlegt …':msg,514,211,jade,18)
  label(done?'FLÄCHE + KOMI':'GEFANGENE STEINE',514,244,paper,15)
  for(let c=1;c<=2;c++){
   stone(423+(c-1)*104,275,c,14)
   label(String(score?score.points[c]:captures[c]).replace('.',','),471+(c-1)*104,282,paper,19)
  }
  box(405,312,216,49,busy?'#153941':jade)
  label(done?msg:passed&&!busy?'Auszählen · P':'Passen · P',513,344,busy?paper:ink,18)
  label(failed?'Ersatz · Stufe 4':level===5?'GNU Go 3.8':'9 × 9  /  Zug '+(count+1),514,386,failed?gold:jade,14)
 }
 const api={draw,tick,point,dispose,fullCanvas:true,get state(){return {b,count,busy,failed,done,score}}}
 return api
})
