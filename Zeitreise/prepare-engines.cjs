// Vorbereiten der lokalen Quellen, ohne Compileraufruf oder Netzwerkzugriff.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const root=fs.mkdtempSync(path.resolve('engine-src-'))
function extract(file,folder){
 const dest=path.join(root,folder)
 fs.mkdirSync(dest)
 execFileSync('tar',['-xf',path.join(__dirname,file),'-C',dest,'--strip-components=1'])
}
extract('stockfish-source.tgz','fish')
extract('gnugo-3.8.tar.gz','go')
extract('go.tgz','port')
const read=name=>fs.readFileSync(path.join(root,name),'utf8').replace(/\r/g,'')
const write=(name,s)=>fs.writeFileSync(path.join(root,name),s,{mode:0o755})
function edit(name,pattern,value){
 const s=read(name)
 if(!pattern.test(s))throw Error(name+' passt nicht zur erwarteten Version')
 write(name,s.replace(pattern,value))
}
edit('go/utils/gg_utils.c',/gg_gettimeofday\(void\)\n\{[\s\S]*?\n\}/,'gg_gettimeofday(void)\n{\n  return 0;\n}')
edit('port/gnugowrapper.c',/   if \(i < 0 \|\| i >= boardSize\)[\s\S]*?return -2;/,`   int move = 0;
   if (i != -1) {
     if (i < 0 || i >= boardSize || j < 0 || j >= boardSize) return -1;
     move = POS(i, j);
     if (!is_allowed_move(move, globalGameInfo.to_move)) return -2;
   }`)
const preamble=`#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
`
const build=read('fish/build.sh')
if(!build.includes('make COMP=emscripten ARCH=js build -B -j2'))throw Error('Stockfish-Version')
write('fish-js.sh',preamble+`cd fish/src
make clean
make COMP=emscripten ARCH=js build -B -j2
cat ../preamble.js stockfish.js > ../../stockfish.js
`)
let go=read('port/rebuild_gnugo_with_em.sh')
go=go.slice(go.indexOf('mkdir -p')).replace(/^find .+$/gm,'')
 .replaceAll('$SELF/gnugo-3.8','$SELF/go')
 .replaceAll('$SELF/local/gnugo-3.8','$SELF/go')
 .replaceAll('$SELF/gnugowrapper.c','$SELF/port/gnugowrapper.c')
 .replace(/^ar cru /gm,'emar rcs ').replace(/^emar cru /gm,'emar rcs ')
 .replace('-s ALLOW_MEMORY_GROWTH=1\nmv a.out.js $SELF/local/gnugo.js','-s ALLOW_MEMORY_GROWTH=1 -o $SELF/gnugo.js')
 .replace(/\$(SELF|A|B)\b/g,'"$&"')
if(!go.includes('/gnugo.js')||go.includes('/local/'))throw Error('Go-Port prüfen')
write('go-js.sh',preamble+`SELF=$PWD
cd go
mkdir -p dist
CFLAGS="-O2 -fcommon" ./configure --prefix="$PWD/dist" --without-readline --without-curses
make
cd ..
`+go)
const objects=new Set(),generated=[]
let folder=''
for(const line of go.split('\n')){
 if(line.startsWith('B='))folder=line.split('/').pop()
 if(line.startsWith('emcc ')&&line.includes(' -c ')){
  const [,obj,src]=line.match(/"\$A"\/(\w+\.o)\s+"\$B"\/(\w+\.c)/)
  objects.add(folder+'/'+obj)
  if(!fs.existsSync(path.join(root,'go',folder,src))){
   if(!read('go/'+folder+'/Makefile.in').includes(src))throw Error(src+' fehlt')
   generated.push(src)
  }
 }
 if(line.startsWith('emar '))for(const obj of line.trim().split(/\s+/).slice(3)){
  if(!objects.delete(folder+'/'+obj))throw Error('Archiv verweist auf fehlendes Objekt '+obj)
 }
}
if(objects.size)throw Error('Nicht verlinkt '+[...objects])
console.log(root,generated.length+' von make zu erzeugende C-Dateien')
