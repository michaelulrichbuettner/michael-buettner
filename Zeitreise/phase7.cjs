const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict')
const root=path.dirname(__dirname)
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH})
 try{
 for(const name of fs.readdirSync(root).filter(n=>n.endsWith('.html'))){
  const html=fs.readFileSync(path.join(root,name),'utf8')
  if(html.includes('class="nav"'))assert.equal(html.match(/href="zeitreise.html"[^>]*>Unterhaltung<\/a>/g)?.length,1,name)
 }
 for(const local of [true,false]){
  const p=await b.newPage({hasTouch:true,reducedMotion:'reduce'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  if(!local)await p.route('**/*',route=>{
   const u=new URL(route.request().url()),file=path.resolve(root,'.'+u.pathname)
   if(u.hostname!=='zeitreise.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort()
   return route.fulfill({path:file})
  })
  await p.goto(local?require('url').pathToFileURL(root+'/zeitreise.html').href:'https://zeitreise.test/zeitreise.html')
  const f=p.frames()[1]
  assert.equal(await p.locator('.nav [aria-current]').textContent(),'Unterhaltung')
  assert.equal(await p.locator('h1').textContent(),'Unterhaltung')
  assert.equal(await p.locator('h2#zeitreise').textContent(),'Zeitreise')
  for(const href of await p.locator('a[href^="Zeitreise/"]').evaluateAll(links=>links.map(a=>a.getAttribute('href'))))assert(fs.existsSync(path.join(root,href)),href)
  await p.keyboard.press('ArrowUp')
  await f.waitForFunction(()=>mode==='play',null,{timeout:3500})
  for(const width of [1200,375,768,320]){
   await p.setViewportSize({width,height:920})
   for(const i of [0,9,10,11,17,18,19]){
    await f.evaluate(i=>select(i),i)
    await f.waitForFunction(()=>Math.abs(innerHeight-document.body.getBoundingClientRect().height)<2,null,{timeout:5000})
    const actual=await f.evaluate(()=>Math.ceil(document.body.getBoundingClientRect().height))
    const rect=await p.locator('iframe').boundingBox()
    assert(Math.abs(rect.height-actual)<3,[width,i,rect.height,actual].join('/'))
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(!local&&i===0&&[375,1200].includes(width))await p.screenshot({path:__dirname+'/Web'+width+'.jpg',quality:92,fullPage:true})
   }
  }
  await p.locator('[data-set-theme="dark"]').click()
  assert.equal(await p.locator('[data-set-theme="dark"]').getAttribute('aria-pressed'),'true')
  await f.locator('nav button').nth(4).tap()
  await f.locator('#pad button').first().tap()
  assert(await f.evaluate(()=>mode==='play'&&data.at===4))
  await p.goto(p.url()+'#lizenzen')
  await p.waitForSelector('#lizenzen[open] a[href="Zeitreise/ENGINE-BAU.txt"]',{timeout:3000})
  assert.deepEqual(errors,[])
  console.log(local?'Datei OK':'Website OK')
  await p.close()
 }
 }finally{await b.close()}
})()
