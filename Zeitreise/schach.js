// Kobaltblau · Weiß spielt von unten. Stockfish läuft in einem eigenen Worker.
let stockfishReady
function loadStockfish(){
 return stockfishReady??=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='stockfish-local.js'
  script.onload=resolve
  script.onerror=()=>{stockfishReady=null;reject()}
  document.head.append(script)
 })
}
games.push(function schach(level){
 const board=new ChessRules(),files='abcdefgh',square=i=>files[i%8]+(8-(i>>3))
 const ranks=['Lehrling','Verein','Turnier','Meister','Großrechner']
 const navy='#081932',blue='#134588',ice='#d6ebfb',cyan='#5feaf9'
 let cursor=52,from=null,targets=[],promotion=null,last=null,reply=null,worker=null,wait=0,clock=0,error=false
 const history=[]
 let disposed=false
 function dispose(){disposed=true;worker?.terminate();worker=null}
 async function think(){
  wait=32
  if(level<=2){
   const moves=board.moves({verbose:true})
   const value={p:1,n:3,b:3,r:5,q:9}
   const score=m=>m.san.includes('#')?100:(value[m.captured]||0)+(m.promotion?8:0)+(m.san.includes('+')?.6:0)
   if(level===2&&Math.random()<.85){
    const high=Math.max(...moves.map(score))
    reply=pick(moves.filter(m=>score(m)===high))
   }else reply=pick(moves)
   return
  }
  if(!worker){
   try{await loadStockfish()}catch{error=true;return}
   if(disposed)return
   const url=URL.createObjectURL(new Blob([engineSource],{type:'text/javascript'}))
   worker=new Worker(url);URL.revokeObjectURL(url)
   worker.onerror=()=>{error=true;dispose()}
   worker.onmessage=e=>{
    const m=/^bestmove ([a-h][1-8])([a-h][1-8])([qrbn]?)/.exec(e.data)
    if(m)reply={from:m[1],to:m[2],promotion:m[3]||undefined}
   }
   worker.postMessage('uci')
   worker.postMessage('setoption name Skill Level value '+[0,0,0,2,10,20][level])
   worker.postMessage('ucinewgame')
  }
  worker.postMessage('position startpos moves '+history.join(' '))
  worker.postMessage('go '+['','','','depth 4','depth 9','movetime 3500'][level])
 }
 function pick(list){return list[Math.floor(Math.random()*list.length)]}
 function move(m){
  last=board.move(m);history.push(last.lan)
  from=null;targets=[];promotion=null;reply=null
  beep(last.captured?245:480)
  if(board.isGameOver()){
   dispose()
   const mate=board.isCheckmate()
   api.result=mate?'Schachmatt':board.isStalemate()?'Remis · Patt':'Remis'
   finish(mate&&last.color==='w')
  }else if(last.color==='w')think()
 }
 function choose(i){
  if(board.turn()!=='w'||board.isGameOver())return
  const to=square(i),m=targets.find(a=>a.to===to)
  if(m){
   if(m.promotion)promotion={to,index:0}
   else move(m)
  }else{
   from=board.get(to)?.color==='w'&&from!==to?to:null
   targets=from?board.moves({square:from,verbose:true}):[]
  }
 }
 function change(n){if(!history.length&&n>=1&&n<=5&&level!==n){select(11,n);startRound()}}
 function promote(i){move({from,to:promotion.to,promotion:'qrbn'[i]})}
 function tick(){
  clock++
  if(wait>0)wait--
  if(reply&&!wait){move(reply);return}
  for(let n=1;n<=5;n++)if(tap.has(String(n)))return change(n)
  const dx=+tap.has('r')-tap.has('l'),dy=+tap.has('d')-tap.has('u')
  if(promotion){
   promotion.index=(promotion.index+dx+4)%4
   if(tap.has('f'))promote(promotion.index)
  }else if(board.turn()==='w'){
   cursor=clamp(cursor%8+dx,0,7)+8*clamp((cursor>>3)+dy,0,7)
   if(tap.has('f'))choose(cursor)
  }
 }
 function point(x,y,click){
  if(!click)return
  if(promotion){
   if(x>=404&&x<624&&y>=272&&y<334)promote(Math.floor((x-404)/55))
  }else if(x>=404&&x<624&&y>=95&&y<143)change(1+Math.floor((x-404)/44))
  else if(x>=24&&x<376&&y>=20&&y<372){
   cursor=Math.floor((x-24)/44)+8*Math.floor((y-20)/44);choose(cursor)
  }
 }
 function piece(type,x,y,isWhite){
  ctx.save()
  ctx.font='38px "Segoe UI Symbol","DejaVu Sans",serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  const s='♚♛♜♝♞♟︎'['kqrbnp'.indexOf(type)]+'\uFE0E'
  ctx.lineWidth=isWhite?2.8:1;ctx.strokeStyle=isWhite?navy:'#99bcdd'
  ctx.strokeText(s,x,y);ctx.fillStyle=isWhite?'#fff9e6':'#06122a';ctx.fillText(s,x,y)
  ctx.restore()
 }
 // Bei ruhendem Brett bleiben die letzten Pixel im Canvas erhalten.
 let previousFrame
 function draw(){
  const frameKey=[history.length,cursor,from,promotion?.index,error,api.result,board.turn()==='b'?clock>>2:0].join('|')
  if(previousFrame===frameKey)return
  previousFrame=frameKey
  bg('#041127')
  for(let j=0;j<100;j++)box(390,j*4,250,1,'#0c2546')
  box(20,16,360,360,blue)
  const pieces=board.board().flat(),check=board.inCheck()
  for(let i=0;i<64;i++){
   const x=24+i%8*44,y=20+(i>>3)*44,s=square(i),p=pieces[i]
   let color=(i%8+(i>>3))%2?'#5279a9':ice
   if(last&&(s===last.from||s===last.to))color='#80cbbc'
   if(from===s)color=gold
   if(check&&p?.type==='k'&&p.color===board.turn())color=pink
   box(x,y,44,44,color)
   if(p)piece(p.type,x+22,y+23,p.color==='w')
   if(targets.some(m=>m.to===s)){
    if(p){ctx.strokeStyle='#ffae18';ctx.lineWidth=4;ctx.strokeRect(x+2,y+2,40,40)}
    else{ctx.fillStyle='#063c65';ctx.beginPath();ctx.arc(x+22,y+22,6,0,7);ctx.fill()}
   }
   if(cursor===i&&board.turn()==='w'){ctx.strokeStyle='#ff9913';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,42,42)}
   if(i<8){label(files[i],x+22,393,ice,15);label(8-i,10,48+i*44,ice,15)}
  }
  for(let j=0;j<7;j++)box(405,20+j*5,36,3,cyan)
  label('KOBALT',532,45,white,30)
  label('1996  /  PHILADELPHIA',514,78,cyan,16)
  for(let j=0;j<5;j++){
   box(404+44*j,99,40,39,j+1===level?cyan:blue)
   label(j+1,424+44*j,126,j+1===level?navy:white,21)
  }
  label(ranks[level-1],514,166,white,19)
  const busy=board.turn()==='b'&&!board.isGameOver()
  box(404,184,218,58,navy)
  label(error?'Engine-Fehler':api.result|| (busy?'Rechnet …':check?'Schach!':'Weiß am Zug'),513,214,gold,18)
  for(let j=0;j<18;j++)box(415+j*11,225,8,5,busy&&(clock/4+j)%18<7?cyan:blue)
  if(promotion){
   label('Umwandlung',514,263,ice,16)
   for(let i=0;i<4;i++){box(404+i*55,273,51,54,i===promotion.index?gold:blue);piece('qrbn'[i],430+i*55,300,true)}
  }else{
   label(history.length?'LETZTE ZÜGE':'GEGNER WÄHLEN',514,270,cyan,15)
   if(!history.length){
    label('1 – 5 vor dem',514,305,white,18);label('ersten Zug',514,328,white,18)
   }
   history.slice(-3).forEach((m,j)=>label(((history.length-Math.min(3,history.length)+j)%2?'Schwarz ':'Weiß    ')+m.slice(0,2)+'–'+m.slice(2),514,295+j*23,ice,16))
  }
  label(level>2?'Stockfish 10':'Lokaltraining',514,378,cyan,15)
 }
 const api={draw,tick,point,dispose,fullCanvas:true,board}
 return api
})
