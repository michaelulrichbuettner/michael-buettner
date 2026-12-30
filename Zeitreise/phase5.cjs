const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH})
 try{
  const p=await browser.newPage({hasTouch:true,reducedMotion:'reduce'})
  const errors=[],requests=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',req=>requests.push(req.url()))
  await p.goto(require('url').pathToFileURL(__dirname+'/index.html').href)
  assert(!requests.some(url=>/stockfish-local|go-engine|cumulus/.test(url)))
  for(const [width,height] of [[320,568],[390,844],[740,360],[768,1024],[1024,768],[1440,900]]){
   await p.setViewportSize({width,height})
   const issues=await p.evaluate(()=>{
    const list=[]
    chapters.forEach(([,title],i)=>{
     for(let l=1;l<=5;l++){
      select(i,l)
      if(morphLayer||!$('#era div').textContent||$('.current span').textContent!==title||document.querySelectorAll('nav .steps em').length!==100)list.push(title+' Zeitleiste')
      if(!$('#keys').textContent||!$('p').textContent||!$('#tip div').textContent)list.push(title+' Hinweise')
      if(document.documentElement.scrollWidth>innerWidth)list.push(title+' Breite')
      if(l===1)for(const button of document.querySelectorAll('#pad button')){
       if(button.scrollWidth>button.clientWidth+1||button.offsetWidth<42||button.offsetHeight<44)list.push(title+' '+button.textContent+' '+button.offsetWidth+'/'+button.scrollWidth)
      }
      startRound();game.tick();game.draw();show('pause')
     }
    })
    return [...new Set(list)]
   })
   console.log(width,issues)
   assert.deepEqual(issues,[])
  }
  await p.setViewportSize({width:360,height:800})
  await p.evaluate(()=>select(17))
  await p.locator('#pad button').last().tap()
  await p.waitForFunction(()=>game.state.done)
  assert(await p.evaluate(()=>game.state.count===2))
  await p.evaluate(()=>localStorage.setItem('zeitreise-v1',JSON.stringify({best:null,at:400,level:-3,room:'2'})))
  await p.reload()
  assert(await p.evaluate(()=>data.at===0&&data.level===1&&data.room===1&&data.best.length===20))
  await p.evaluate(()=>{select(4,3);startRound();finish(true);select(4,1);startRound();finish(true)})
  await p.reload()
  assert(await p.evaluate(()=>$('progress').value===1&&data.best[4]===3))
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('Escape')
  assert(await p.evaluate(()=>mode==='pause'&&!held.size))
  await p.keyboard.press('Escape')
  assert(await p.evaluate(()=>mode==='play'))
  assert.equal(await p.locator('nav .current .passed').count(),3)
  await p.emulateMedia({reducedMotion:'no-preference'})
  await p.evaluate(()=>select(6))
  assert.equal(await p.locator('.morph').count(),1)
  await p.keyboard.press('ArrowUp')
  assert(await p.evaluate(()=>!morphLayer&&mode==='play'))
  await p.evaluate(()=>{select(10);select(15);select(19)})
  await p.waitForFunction(()=>!morphLayer)
  assert.equal(await p.locator('.morph').count(),0)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
