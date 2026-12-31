// Aufruf mit Node und Playwright, optional CHROME_PATH setzen
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH})
 try{
 const page=await browser.newPage({hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.goto(require('url').pathToFileURL(__dirname+'/index.html').href)
 const years=page.locator('nav button')
 assert.equal(await page.locator('nav button:enabled').count(),20)
 assert.match(await years.nth(12).textContent(),/Siedlung/)
 assert.match(await years.nth(13).textContent(),/Fluchtfahrt/)
 assert.match(await years.nth(8).textContent(),/Bubbles/)
 assert.match(await years.nth(9).textContent(),/Arena/)
 await years.nth(4).click()
 await page.keyboard.press('ArrowRight')
 assert(await page.evaluate(()=>mode==='play'&&data.at===4))
 await page.evaluate(()=>finish(true))
 assert.equal(await page.textContent('#status'),'Runde geschafft!')
 await years.nth(2).click()
 await page.keyboard.press('a')
 await page.evaluate(()=>finish(false))
 await page.keyboard.press('Space')
 assert(await page.evaluate(()=>mode==='play'&&data.at===2))
 await years.nth(1).click()
 await page.keyboard.press('Enter')
 await page.evaluate(()=>finish(false))
 await years.nth(0).click()
 assert(await page.evaluate(()=>mode==='ready'&&data.at===0&&!data.best[1]))
 await page.evaluate(()=>localStorage.removeItem('zeitreise-v1'))
 await page.reload()
 await page.click('#primary')
 await page.keyboard.press('Escape')
 assert.equal(await page.textContent('#status'),'Pause')
 await page.reload()
 for(let i=0;i<6;i++){
 const result=await page.evaluate(i=>{
  if(data.at!==i)throw Error('Station '+data.at)
  $('#primary').click()
  const step=(...ks)=>{held.clear();for(const k of ks){held.add(k);tap.add(k)}game.tick();tap.clear()}
  if(i===0){
   let a,y
   const rect=ctx.fillRect.bind(ctx)
   ctx.fillRect=(x,b,w,h)=>{if(w===12&&h===12)y=b+6;else if(w===12&&x===26)a=b+h/2;rect(x,b,w,h)}
   for(let t=0;t<5000&&mode==='play';t++){game.draw();step(y>a?'d':'u')}
   ctx.fillRect=rect
  }
  if(i===2)for(const k of 'ddddddddrrrrrrrruurrlllluuuurrrrlluurrrrrrrrddddddddllllrluuuullddlllluullrruurruullll'){for(let j=0;j<6;j++)step();step(k)}
  if(i===3)for(const x of [0,0,0,6,4,4,3,6,2,2]){
   for(let j=0;j<Math.abs(x-3);j++)step(x<3?'l':'r')
   step('f')
  }
  if(i===1)for(let t=0;t<5000&&mode==='play';t++)step('f',Math.floor((t+60)/120)%2?'l':'r')
  if(i===4)for(let t=0;t<500&&mode==='play';t++)step('r',...[26,77,127,181,236,291,345].includes(t)?['f']:[])
  if(i===5)for(let t=0;t<1000&&mode==='play';t++)step('r',...(t<35?[]:[(t-35)%36<16?'k':'d']))
  game.draw()
  const outcome=mode
  if(i!==5){
   if(mode!=='won')throw Error('Kein Sieg '+i)
   $('#second').click()
   if(data.level!==2)throw Error('Stufe')
   show('play');finish(true);$('#primary').click()
  }
  return outcome
 },i)
 assert.equal(result,'won');console.log(i,result)
 await page.reload()
 }
 for(let l=1;l<=5;l++){
  const modeAtContact=await page.evaluate(l=>{
   select(2,l);startRound()
   const contact=8*(16-2*l)
   for(let t=1;t<=contact+6&&mode==='play';t++){
    if(t===Math.floor(contact/7)*7-21)tap.add('r')
    game.tick();tap.clear()
   }
   game.draw()
   return mode
  },l)
  assert.equal(modeAtContact,l<=2?'play':'lost','Nachtkurier Schild '+l)
 }
 await page.evaluate(()=>select(5))
 await page.setViewportSize({width:360,height:740})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=360&&data.at===5))
 assert.equal(await page.textContent('#status'),'')
 await page.waitForFunction(()=>data.best.slice(0,6).every(Boolean)&&$('nav').scrollLeft>0,null,{timeout:2000})
 await years.nth(6).click()
 await page.keyboard.press('ArrowUp')
 assert(await page.evaluate(()=>mode==='play'&&data.at===6))
 const routes=["FFFFFFRFFFFRFFFFFF","FFFFFFFRFFFFFRFFFFFFFRF","FRFFFFRFLFFRRFFRFFFFLFFRFFLFFRFF","FFFFRFFLFFLFFRFFFRRFFFLFFRFFRFFLFFLFFRFFLFFFFF","FFFFRFFLFFRFFLFFLFFRRFFRFFLFFRFFRFFLFFLFFFFRFFRFF"]
 for(const [index,path] of routes.entries()){
  const result=await page.evaluate(({index,path})=>{
   select(6,index+1);startRound()
   const grid=sectors[index].map(row=>[...row])
   let x=1,y=1,dir=0
   for(const action of path){
    held.clear()
    if(action==='F'){
     const [dx,dy]=[[1,0],[0,1],[-1,0],[0,-1]][dir]
     x+=dx;y+=dy
     if(grid[y][x]==='D'){
      held.add('f')
      for(let j=0;j<(index>=3?25:13)&&mode==='play';j++)game.tick()
      held.clear();grid[y][x]='.'
     }
    }else dir=(dir+(action==='R'?1:3))%4
    held.add(({F:'u',L:'l',R:'r'})[action])
    for(let j=0;j<(action==='F'?16:30)&&mode==='play';j++){
     game.tick()
    }
    game.draw()
   }
   return mode
  },{index,path})
  assert.equal(result,'won','Korridor '+(index+1))
 }
 await page.click('#primary')
 assert(await page.evaluate(()=>data.at===7&&mode==='ready'))
 await page.locator('canvas:not(.morph)').tap()
 await page.keyboard.press('ArrowLeft')
 await page.keyboard.press('Space')
 for(const [index,list] of [[530,98,332,530],[530,98,530,332],[332,530,98],[530,98,332],[332,530,530,530,332]].entries()){
  if(index===1){
   await years.nth(1).click()
   await page.reload()
   await years.nth(7).click()
  }
  assert(await page.evaluate(n=>data.level===n&&!data.best[7],index+1))
  await page.evaluate(xs=>{
   startRound();tap.clear()
   for(const x of xs){game.point(x,182,true);game.draw()}
   for(let t=0;t<146&&mode==='play';t++)game.tick()
  },list)
 }
 assert(await page.evaluate(()=>mode==='won'&&data.best[7]===5))
 await page.click('#primary')
 assert(await page.evaluate(()=>data.at===8&&mode==='ready'))
 const field=page.locator('canvas:not(.morph)')
 await field.tap()
 assert(await page.evaluate(()=>mode==='play'))
 await years.nth(8).click()
 await field.click()
 assert(await page.evaluate(()=>mode==='play'))
 const shots=[
  [9,-9,-9,-11],
  [-14,-16,-14,-33,0,-4,53,18,9,19,13],
  [5,-12,6,11,13,-14,-27,15,-12],
  [-17,4,7,9,-2,18,11,12,9,2,-7,-19,-15,7,3],
  [-17,-17,-17,-9,-17,-39,4,19,-5,7,2,15,-18,18,-11,7,-19,11,-6,-12,-15]
 ]
 for(const [index,angles] of shots.entries()){
  const result=await page.evaluate(({index,angles})=>{
   select(8,index+1);startRound()
   let last=0
   for(const target of angles){
    if(mode!=='play')break
    held.add(target>last?'r':'l')
    for(let i=0;i<Math.abs(target-last);i++)game.tick()
    held.clear();tap.add('f');game.tick();tap.clear()
    for(let i=0;i<80&&mode==='play';i++)game.tick()
    game.draw();last=target
   }
   return [mode,$('#status').textContent]
  },{index,angles})
  assert.deepEqual(result,['won','Runde geschafft!'],'Bubbles '+(index+1))
 }
 await page.click('#primary')
 assert.equal(await page.textContent('h2'),'Arena')
 await page.keyboard.press('ArrowUp')
 assert(await page.evaluate(()=>mode==='play'&&data.at===9))
 // Steuerwechsel in Spielschritten: heranlaufen, seitlich ausweichen, kontern.
 const fights=[
  '0r 21u 59k 60r 105 121u 151k 152 169r 194 221u 251k 252 269r 293 321u 359k 360',
  '0r 20u 54k 55r 99 108u 134k 135 152r 175 196u 222k 223 240r 262 284u 318k 319',
  '0r 19u 49k 50r 93 95u 125k 126 143r 168 171u 193k 194 211r 233 247u 277k 278',
  '0r 18u 44k 45r 86u 112k 113r 155u 181k 182r 222u 248k 249r',
  '0r 17u 39k 40r 80u 102k 103r 144u 166k 167r 207u 229k 230r'
 ]
 for(const [index,moves] of fights.entries()){
  const result=await page.evaluate(({index,moves})=>{
   select(9,index+1);startRound()
   const commands=new Map(moves.split(' ').map(m=>[parseInt(m),m.replace(/[0-9]/g,'')]))
   for(let frame=0;frame<500&&mode==='play';frame++){
    if(commands.has(frame)){
     held.clear()
     if(commands.get(frame))held.add(commands.get(frame))
    }
    game.tick()
    if(frame%12===0)game.draw()
   }
   return [mode,$('#status').textContent]
  },{index,moves})
  assert.deepEqual(result,['won','Runde geschafft!'],'Arena '+(index+1))
  await page.evaluate(()=>{for(let n=0;n<4;n++)game.animate('won')})
 }
 await page.click('#primary')
 assert.equal(await page.textContent('h2'),'Außenposten')
 assert.equal(await page.locator('#pad button').count(),7)
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=360))
 await page.locator('#pad button').nth(1).tap()
 await page.keyboard.press('1')
 await page.locator('#pad button').nth(3).click()
 assert(await page.evaluate(()=>mode==='play'&&data.at===10))
 const bounds=await field.boundingBox()
 await field.tap({position:{x:bounds.width*117/640,y:bounds.height*178/400}})
 await field.tap({position:{x:bounds.width*.48,y:bounds.height*.45}})
 await page.keyboard.press('Escape')
 assert.equal(await page.textContent('#status'),'Pause')
 for(let l=1;l<=5;l++){
  const result=await page.evaluate(l=>{
   select(10,l);startRound()
   const orders=new Map([[60,'2'],[120,'1'],[180,'3'],[1600,'6']])
   for(let t=0;t<4200&&mode==='play';t++){
    if(orders.has(t))tap.add(orders.get(t))
    if(t>=240&&t%90===0)tap.add('4')
    game.tick();tap.clear()
    if(t%120===0)game.draw()
   }
   return [mode,$('#status').textContent]
  },l)
  assert.deepEqual(result,['won','Runde geschafft!'],'Außenposten '+l)
 }
 await page.click('#primary')
 assert.equal(await page.textContent('h2'),'Kobaltblau')
 for(let l=1;l<=5;l++){
  await page.evaluate(l=>{
   select(11,l);startRound()
   game.point(220,306,true);game.point(220,218,true)
  },l)
  await page.waitForFunction(()=>game.board.history().length===2,null,{timeout:15000})
 }
 assert(await page.evaluate(()=>{
  function play(fen,a,b){
   select(11);startRound();game.board.load(fen)
   for(const s of [a,b])game.point(46+44*'abcdefgh'.indexOf(s[0]),42+44*(8-s[1]),true)
   game.draw()
  }
  play('4k3/8/8/8/8/8/8/4K2R w K - 0 1','e1','g1')
  if(game.board.get('f1')?.type!=='r')return false
  play('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2','e5','d6')
  if(game.board.get('d5'))return false
  play('4k3/P7/8/8/8/8/8/4K3 w - - 0 1','a7','a8')
  game.point(600,300,true)
  if(game.board.get('a8')?.type!=='n'||game.result!=='Remis')return false
  play('7k/8/5KQ1/8/8/8/8/8 w - - 0 1','g6','g7')
  return mode==='won'&&data.best[11]===1
 }))
 await page.click('#primary')
 assert.equal(await page.textContent('h2'),'Siedlung')
 assert.equal(await page.locator('#pad button').count(),6)
 await page.locator('#pad button').first().tap()
 assert(await page.evaluate(()=>mode==='play'&&data.at===12&&document.documentElement.scrollWidth<=360))
 await page.keyboard.press('4')
 for(let l=1;l<=5;l++){
  const result=await page.evaluate(l=>{
   select(12,l);startRound()
   for(let n=0;n<5400&&mode==='play';n++){
    if(n%60===0){tap.add('5');tap.add('6')}
    game.tick();tap.clear()
    if(n%120===0)game.draw()
   }
   return mode
  },l)
  assert.equal(result,'won','Siedlung '+l)
 }
 await page.click('#primary')
 assert.equal(await page.textContent('h2'),'Fluchtfahrt')
 await page.locator('#pad button').last().tap()
 assert(await page.evaluate(()=>mode==='play'&&data.at===13))
 for(let l=1;l<=5;l++){
  const result=await page.evaluate(l=>{
   select(13,l);startRound()
   for(let n=0;n<2800&&mode==='play';n++){
    const turbo=l===5
    const k={0:'r',110:'u',250:'r',460:'d',740:'l',1020:'u',1230:'r'}[n+(turbo&&n>=182?28:0)]
    if(k)tap.add(k)
    if(turbo&&n>=140&&n<182)held.add('f')
    else held.clear()
    game.tick();tap.clear()
    if(n%60===0)game.draw()
   }
   return [mode,$('#status').textContent]
  },l)
  assert.deepEqual(result,['won','Runde geschafft!'],'Fluchtfahrt '+l)
 }
 await page.click('#primary')
 assert.equal(await page.textContent('h2'),'Küstenrennen')
 await page.keyboard.press('ArrowUp')
 assert(await page.evaluate(()=>mode==='play'&&data.at===14))
 assert(await page.evaluate(()=>{
  select(14);startRound();held.add('u')
  for(let n=0;n<46*60&&mode==='play';n++)game.tick()
  return mode==='lost'
 }))
 for(let l=1;l<=5;l++){
  const result=await page.evaluate(l=>{
   select(14,l);startRound()
   for(let n=0;n<3000&&mode==='play';n++){
    if(n%8===0){
     held.clear();held.add('u')
     if(Math.abs(game.offset)>.48)held.add(game.offset>0?'l':'r')
    }
    game.tick()
    if(n%120===0)game.draw()
   }
   return mode
  },l)
  assert.equal(result,'won','Küste '+l)
 }
 await page.click('#primary')
 assert.equal(await page.textContent('h2'),'Der Wanderer')
 await page.locator('#pad button').last().tap()
 assert(await page.evaluate(()=>mode==='play'&&data.at===15&&document.documentElement.scrollWidth<=360))
 for(let l=1;l<=5;l++){
  const result=await page.evaluate(l=>{
   const wait=l===5?0:6
   select(15,l);startRound()
   let was=-1,delay=0
   for(let n=0;n<1600&&!game.view;n++){
    const {x,support:i,ledges,summit,y}=game.climb
    held.clear()
    if(n<601){held.add('r');game.tick();continue}
    if(i>=0&&was!==i){was=i;delay=wait}
    const p=ledges[was+1],target=p?p.x+p.w/2:summit+10
    if(y===354&&was!==-1)break
    if((i>=0||y===354)&&delay--<=0){
     if(target-x>101&&i>=0){
      if(x<ledges[i].x+ledges[i].w-4)held.add('r')
      game.tick();continue
     }
     tap.add('f')
    }
    if(Math.abs(x-target)>1.4)held.add(x<target?'r':'l')
    game.tick();tap.clear()
   }
   held.clear()
   if(!game.view)throw Error('Aufstieg '+l)
   const view=game.view
   game.draw()
   const start=view.position
   held.add('r')
   for(let n=0;n<220;n++)game.tick()
   held.clear();held.add('u')
   for(let n=0;n<180;n++)game.tick()
   held.clear();game.draw()
   const [x,z,yaw]=view.position
   if(mode!=='play'||yaw<2*Math.PI||z===start[1]||Math.hypot(x/6.2,z/4.7)>1.001||data.best[15]!==l)throw Error('Aussicht '+l)
   tap.add('f');game.tick();tap.clear()
   return [mode,$('#status').textContent]
  },l)
  assert.deepEqual(result,['won','Runde geschafft!'],'Wanderer '+l)
 }
 await page.click('#primary')
 assert.equal(await page.textContent('h2'),'Bauwelt')
 await page.evaluate(()=>Promise.all(document.querySelector('.screen').getAnimations().map(a=>a.finished)))
 const area=await field.boundingBox()
 await field.tap({position:{x:area.width*194/640,y:area.height*138/400}})
 assert(await page.evaluate(()=>mode==='play'&&data.at===16&&game.remaining===10&&$('canvas').width===1280))
 await field.click({position:{x:area.width*194/640,y:area.height*138/400}})
 assert.equal(await page.evaluate(()=>game.remaining),11)
 const bridges=[
  [31,32,33,34,35,36,37,38],
  [31,32,33,23,25,26,36,37,38],
  [31,32,42,52,53,54,55,56,36,37,38],
  [31,32,22,13,14,15,16,27,37,38,25,35,45],
  [31,41,52,53,43,33,23,14,15,16,17,28,38,26,36,46]
 ]
 for(const [index,path] of bridges.entries()){
  const result=await page.evaluate(({index,path})=>{
   select(16,index+1);startRound()
   const press=k=>{tap.add(k);game.tick();tap.clear()}
   press('f');press('f')
   let cursor=31
   for(const id of path){
    while(Math.floor(cursor/10)!==Math.floor(id/10)){
     const d=id>cursor?10:-10
     press(d>0?'d':'u');cursor+=d
    }
    while(cursor!==id){
     const d=id>cursor?1:-1
     press(d>0?'r':'l');cursor+=d
    }
    press('f');game.draw()
   }
   if(mode==='won'){
    for(let i=0;i<4;i++)game.animate('won')
    game.draw()
   }
   return mode
  },{index,path})
  assert.equal(result,'won','Bauwelt '+(index+1))
 }
 await page.click('#primary')
 assert.equal(await page.textContent('h2'),'Go · Zug 37')
 assert(await page.evaluate(()=>{
  const b=Array(81).fill(0)
  for(const i of [1,9,19])b[i]=1
  for(const i of [2,10,12,20])b[i]=2
  const seen=new Set([b.join('')]),m=goMove(b,11,1,seen)
  return m.taken===1&&!goMove(m.a,10,2,seen)&&!goMove(b.map(v=>v===2?0:v),0,2,seen)&&goScore(b).area[0]===1
 }))
 for(let l=1;l<=5;l++){
  await page.evaluate(l=>{select(17,l);startRound();game.point(120,122,true)},l)
  await page.waitForFunction(()=>game.state.count===2)
  await page.keyboard.press('p')
  await page.waitForFunction(()=>game.state.count===4)
  assert(await page.evaluate(()=>!game.state.failed))
 }
 assert(await page.evaluate(()=>{
  select(17);startRound()
  const original=Math.random
  let seed=42
  Math.random=()=> (seed=seed*16807%2147483647)/2147483647
  try{
   const seen=new Set()
   for(let j=0;j<130&&mode==='play';j++){
    const {b}=game.state
    seen.add(b.join(''))
    const opts=goOptions(b,1,seen).sort((a,b)=>b.value-a.value)
    const [,black,white]=goScore(b).points
    if(black>white||!opts.length)game.point(500,340,true)
    else {const i=opts[0].i;game.point(42+i%9*39,44+(i/9|0)*39,true)}
    if(game.state.busy)seen.add(game.state.b.join(''))
    for(let k=0;k<23&&game.state.busy;k++)game.tick()
   }
   game.draw()
   return mode==='won'&&game.state.done&&data.best[17]===1
  }finally{Math.random=original}
 }))
 await page.click('#primary')
 assert.equal(await page.textContent('h2'),'Aufwind')
 await page.evaluate(()=>Promise.all(document.querySelector('.screen').getAnimations().map(a=>a.finished)))
 await page.waitForFunction(()=>cloudBank.every(img=>img.naturalWidth===880))
 assert(await page.evaluate(()=>cloudBank.every(img=>img.naturalWidth===880)&&$('canvas').width===1280))
 const hangar=await field.boundingBox()
 for(const [x,y] of [[115,298],[310,298],[115,350],[310,350],[515,340]]){
  await field.tap({position:{x:hangar.width*x/640,y:hangar.height*y/400}})
 }
 await page.waitForFunction(()=>game.position>0)
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('aufwind-config'))),[2,1,1,1])
 await years.nth(18).click()
 for(const key of ['1','2','3','4'])await page.keyboard.press(key)
 await page.waitForFunction(()=>localStorage.getItem('aufwind-config')==='[0,2,0,2]',null,{timeout:2500})
 for(let l=1;l<=5;l++){
  const result=await page.evaluate(l=>{
   select(18,l);startRound()
   tap.add('f')
   game.tick();tap.clear()
   let prev=game.height,old=game.lateral
   for(let n=0;n<2000&&mode==='play';n++){
    const dx=game.nextGate.x-game.lateral-8*(game.lateral-old)
    const dy=game.nextGate.y-game.height-8*(game.height-prev)
    held.clear()
    if(Math.abs(dx)>1)held.add(dx>0?'r':'l')
    if(Math.abs(dy)>1)held.add(dy>0?'d':'u')
    old=game.lateral
    prev=game.height;game.tick()
    if(n%80===0)game.draw()
   }
   return mode
  },l)
  assert.equal(result,'won','Aufwind '+l)
 }
 await page.click('#primary')
 assert.equal(await page.textContent('h2'),'Rückkehr')
 assert(await page.evaluate(()=>$('canvas').width===1280))
 await page.keyboard.press('ArrowDown')
 assert(await page.evaluate(()=>mode==='play'&&data.at===19&&document.documentElement.scrollWidth<=360))
 for(let l=1;l<=5;l++){
  const result=await page.evaluate(l=>{
   select(19,l);startRound()
   for(let n=0;n<4000&&mode==='play';n++){
    const diff=game.ballY-game.paddleY+[26,36,36,32,26][l-1]
    held.clear()
    if(Math.abs(diff)>3.5)held.add(diff>0?'d':'u')
    game.tick()
    if(n%80===0)game.draw()
   }
   game.draw()
   return [mode,$('#status').textContent]
  },l)
  assert.deepEqual(result,['won','Reise geschafft!'],'Rückkehr '+l)
 }
 await page.click('#primary')
 assert.equal(await page.textContent('h2'),'Lichtduell')
 await page.reload()
 assert(await page.evaluate(()=>data.best.length===20&&data.best.every(Boolean)&&data.best[19]===5&&data.at===0))
 assert(await page.evaluate(()=>data.best[14]===5&&data.best[15]===5))
 assert(await page.evaluate(()=>data.best[12]===5&&data.best[13]===5))
 assert(await page.evaluate(()=>{
  select(12,5);startRound()
  for(let n=0;n<3600;n++)game.tick()
  if(mode!=='lost')return false
  select(13,5);startRound()
  for(let n=0;n<1000&&mode==='play';n++){
   const k={0:'r',110:'u',250:'r',460:'d'}[n]
   if(k)tap.add(k)
   game.tick();tap.clear()
  }
  return mode==='lost'
 }))
 assert(await page.evaluate(()=>{
  select(10,5);startRound()
  for(let n=0;n<3000&&mode==='play';n++)game.tick()
  return mode==='lost'&&data.best[10]===5
 }))
 await page.reload()
 assert(await page.evaluate(()=>data.best[8]===5&&data.best[9]===5))
 assert(await page.evaluate(()=>{
  select(9);startRound();held.add('f')
  for(let n=0;n<2699;n++)game.tick()
  if(mode!=='play')return false
  game.tick()
  return mode==='lost'&&$('#status').textContent.includes('Gleichstand')
 }))
 assert(await page.evaluate(()=>{
  select(8,5);startRound()
  for(let n=0;n<4199;n++)game.tick()
  if(mode!=='play')return false
  game.tick()
  return mode==='lost'
 }))
 await page.reload()
 assert(await page.evaluate(()=>data.best[6]===5))
 const checks=await page.evaluate(()=>{
  const original=sectors[0]
  // Isolierter Gang mit einer Drohne hinter einer massiven Wand.
  sectors[0]=['########','#SE.#D.#','########']
  select(6,1);startRound()
  sectors[0]=original
  const messages=[],drawText=ctx.fillText.bind(ctx)
  ctx.fillText=(s,...args)=>{messages.push(s);drawText(s,...args)}
  held.add('u')
  for(let n=0;n<16;n++)game.tick()
  game.draw()
  for(let n=0;n<16;n++)game.tick()
  held.clear();held.add('f')
  for(let n=0;n<220;n++)game.tick()
  game.draw()
  ctx.fillText=drawText
  const covered=mode==='play'&&messages.includes('SCHLÜSSEL FEHLT')&&
   messages.includes('MUNITION LEER')&&messages.filter(s=>s==='ENERGIE 100').length===2
  select(6,1);startRound()
  for(let n=0;n<2000&&mode==='play';n++)game.tick()
  return covered&&mode==='lost'
 })
 assert(checks)
 await page.evaluate(()=>localStorage.setItem('zeitreise-v1',JSON.stringify({best:Array(19).fill(2),at:17,level:2})))
 await page.reload()
 assert(await page.evaluate(()=>data.at===18&&data.best[18]===2&&!data.best[17]))
 await page.evaluate(()=>localStorage.setItem('zeitreise-v1',JSON.stringify({best:Array(18).fill(2),at:11,level:2})))
 await page.reload()
 assert(await page.evaluate(()=>data.at===12&&data.best[12]===2&&!data.best[11]))
 await page.evaluate(()=>localStorage.setItem('zeitreise-v1',JSON.stringify({best:Array(17).fill(2),at:7,level:2})))
 await page.reload()
 assert(await page.evaluate(()=>data.at===8&&data.best[8]===2&&!data.best[7]&&data.best.length===20))
 await page.evaluate(()=>localStorage.setItem('zeitreise-v1',JSON.stringify({best:[...Array(15).fill(1),4],at:15,level:4})))
 await page.reload()
 assert(await page.evaluate(()=>data.at===19&&data.level===4&&data.best[19]===4&&!data.best[18]))
 await page.evaluate(()=>localStorage.setItem('zeitreise-v1',JSON.stringify({best:[1,2,3,4,5],at:4,level:3})))
 await page.reload()
 assert.deepEqual(await page.evaluate(()=>data.best),[1,2,3,4,5,...Array(15).fill(0)])
 await years.nth(5).click()
 await page.keyboard.press('a')
 assert(await page.evaluate(()=>mode==='play'&&data.at===5))
 for(let l=1;l<=5;l++){
  const result=await page.evaluate(l=>{
   select(5,l);startRound()
   const start=l===4?38:35,period=l===5?53:36
   for(let t=0;t<2700&&mode==='play';t++){
    held.clear();held.add('r')
    if(t>=start)held.add((t-start)%period<16?'k':'d')
    game.tick()
    if(t%20===0)game.draw()
   }
   return [mode,$('#status').textContent]
  },l)
  assert.deepEqual(result,['won','Runde geschafft!'])
 }
 assert(await page.evaluate(()=>{
  select(5);startRound();held.add('d')
  for(let t=0;t<2699;t++)game.tick()
  if(mode!=='play')return false
  game.tick();game.draw()
  return mode==='lost'&&data.best[5]===5
 }))
 for(const i of [1,4])for(let l=1;l<=5;l++){
  const result=await page.evaluate(([i,l])=>{
   select(i,l);startRound()
   const period=[120,120,120,118,110][l-1]
   for(let t=0;t<2000&&mode==='play';t++){
    held.clear()
    if(i===1){
     held.add('f')
     held.add(Math.floor((t+60)/period)%2?'l':'r')
    }else{
     held.add('r')
     if([26,77,127,181,236,291,345].includes(t)||(l===5&&t===387))tap.add('f')
    }
    game.tick();tap.clear()
    if(t%30===0)game.draw()
   }
   return mode
  },[i,l])
  assert.equal(result,'won','Spiel '+i+' Stufe '+l)
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
