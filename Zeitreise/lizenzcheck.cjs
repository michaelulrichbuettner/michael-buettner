const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(name,'utf8')
const tar=(archive,name)=>require('node:child_process').execFileSync('tar',['-xOf',archive,name],{encoding:'utf8'})
const clean=s=>s.replace(/\r/g,'').trim()
process.chdir(__dirname)
const page=read('../zeitreise.html')
function linked(name){
 assert(page.includes('href="Zeitreise/'+name+'"'),name+' ist nicht verlinkt')
 assert(fs.existsSync(name),name+' fehlt')
}
for(const line of clean(read('SHA256SUMS.txt')).split('\n')){
 const [hash,name]=line.split('  ')
 linked(name)
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(name)).digest('hex'),hash,name)
}
for(const [archive,file,license] of [
 ['stockfish-10.0.2.tgz','package/Copying.txt','stockfish-LICENSE.txt'],
 ['gnugo-3.8.tar.gz','gnugo-3.8/COPYING','stockfish-LICENSE.txt'],
 ['chess-1.4.0.tgz','package/LICENSE','chess-LICENSE.txt'],
 ['go.tgz','package/LICENSE','go-wrapper-LICENSE.txt']
]){
 linked(license)
 assert.equal(clean(read(license)),clean(tar(archive,file)),archive)
}
for(const file of ['chess.js','stockfish-local.js','go-engine.js','schach.js','go.js','engine-build.cjs','prepare-engines.cjs','ENGINE-BAU.txt','SHA256SUMS.txt'])linked(file)
const chess=tar('chess-1.4.0.tgz','package/dist/esm/chess.js').split('export {')[0]
assert.ok(read('chess.js').includes(chess))
assert.ok(clean(read('chess.js')).includes(clean(read('chess-LICENSE.txt'))))
assert.ok(clean(read('go-engine.js')).includes(clean(read('go-wrapper-LICENSE.txt'))))
assert(read('index.html').includes('../zeitreise.html#lizenzen')&&page.includes('id="lizenzen"'))
require('./engine-build.cjs')
console.log('Lizenztexte, Archive, Browserfassungen und Links OK')
