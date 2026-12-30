// Node.js + tar. Ohne --write nur vergleichen.
const fs=require('node:fs'),path=require('node:path')
const unpack=(file,entry)=>require('node:child_process').execFileSync('tar',['-xOf',file,entry],{cwd:__dirname,encoding:'utf8',maxBuffer:20e6})
function output(name,source){
 const file=path.join(__dirname,name)
 if(process.argv.includes('--write'))fs.writeFileSync(file,source)
 else require('node:assert').ok(fs.readFileSync(file,'utf8')===source,name+' weicht ab')
 console.log(name+' OK')
}
output('stockfish-local.js',"// Stockfish.js 10.0.2 · GPLv3 · See stockfish-LICENSE.txt and ENGINE-BAU.txt. Packaged for Zeitreise on 2026-12-30. No warranty.\nconst engineSource="+JSON.stringify(unpack('stockfish-10.0.2.tgz','package/stockfish.js')))
let source=unpack('go.tgz','package/dist/gnugo.js')
const begin=source.indexOf('function Es(a,b){'),end=source.indexOf('if(!rf(a,n[1332603]))',begin)
if(begin<0||end<=begin||end-begin>600)throw Error('gnugo.js 1.0.0 erforderlich')
// moveTo(-1,0) als PASS (interne Position 0) zulassen und Erfolg zurückgeben.
source=source.slice(0,begin)+source.slice(begin,end).replace('a:{if','a:{if((a|0)==-1){a=0;d=0}else{if')+'}'+source.slice(end).replace('if(!rf(a,n[1332603]))','if(a&&!rf(a,n[1332603]))')
output('go-engine.js',"// GNU Go 3.8 © 1999–2009 Free Software Foundation · GPLv3 or later · See stockfish-LICENSE.txt and ENGINE-BAU.txt. No warranty.\n// gnugo.js 1.0.0 · Pass support and local worker packaging for Zeitreise, 2026-12-30. Wrapper license follows.\n/*\nMIT License\r\n\r\nCopyright (c) 2020 AILab\r\n\r\nPermission is hereby granted, free of charge, to any person obtaining a copy\r\nof this software and associated documentation files (the \"Software\"), to deal\r\nin the Software without restriction, including without limitation the rights\r\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\r\ncopies of the Software, and to permit persons to whom the Software is\r\nfurnished to do so, subject to the following conditions:\r\n\r\nThe above copyright notice and this permission notice shall be included in all\r\ncopies or substantial portions of the Software.\r\n\r\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\r\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\r\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\r\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\r\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\r\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\r\nSOFTWARE.\n*/\nwindow.goSource="+JSON.stringify(source))
