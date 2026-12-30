// Offline-Renderer der Wolken für Aufwind. Ausführung: node Zeitreise/wolken.cjs
const fs=require('node:fs'),z=require('node:zlib')
const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(type,data){
 const b=Buffer.concat([Buffer.from(type),data])
 return Buffer.concat([u32(data.length),b,u32(z.crc32(b))])
}
function save(name,w,h,p){
 const ihdr=Buffer.concat([u32(w),u32(h),Buffer.from([8,6,0,0,0])])
 fs.writeFileSync(__dirname+'/'+name+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',ihdr),chunk('IDAT',z.deflateSync(p)),chunk('IEND',Buffer.alloc(0))]))
}
let seed=750
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const table=Float32Array.from({length:65536},()=>rand()-.5)
const mix=(a,b,t)=>a+(b-a)*t,smooth=x=>x*x*(3-2*x)
function noise(x,y,z){
 x+=500;y+=500;z+=500
 const i=x|0,j=y|0,k=z|0,n=i+j*137+k*1301
 const a=smooth(x-i),b=smooth(y-j),c=smooth(z-k)
 return mix(mix(mix(table[n&65535],table[(n+1)&65535],a),mix(table[(n+137)&65535],table[(n+138)&65535],a),b),
 mix(mix(table[(n+1301)&65535],table[(n+1302)&65535],a),mix(table[(n+1438)&65535],table[(n+1439)&65535],a),b),c)
}
const W=440,H=218,D=146,S=W*H
for(let stage=0;stage<3;stage++){
 const density=new Float32Array(S*D),light=new Float32Array(S*D)
 const balls=[]
 for(let i=0;i<31;i++){
  const a=i/30,r=15+Math.sin(a*Math.PI)*(18+rand()*34)
  balls.push([36+a*365,163-r*(.4+rand()*(stage===2?.35:1.04)),71+rand()*20,r])
 }
 for(let y=1;y<H;y++)for(let k=1;k<D-1;k++)for(let x=1;x<W-1;x++){
  const id=y*W+x+k*S
  let d=-100
  for(const [a,b,c,r] of balls){
   const f=r*r-((x-a)**2+(y-b)**2+(k-c)**2)
   d=Math.max(d,f/(2*r))
  }
  if(d>-30){
   let a=x/29,b=y/29,c=k/29
   for(let amp=32;amp>=.6;amp*=.53){
    d+=amp*noise(a,b,c)
    a=a*2.08+72;b=b*2.08+32;c=c*2.08+7
   }
   density[id]=Math.min(1,Math.max(0,d*.21),x/12,(W-x)/12,y/12,(H-y)/12)
  }
  const up=id-W+1
  light[id]=density[id]+.5*light[up]+.5*light[up+S]
 }
 const w=W*2,h=H*2,p=Buffer.alloc((w*4+1)*h)
 for(let y=0;y<h-2;y++)for(let x=0;x<w-2;x++){
  let alpha=0,r=0,g=0,b=0
  for(let k=D-2;k>0&&alpha<.998;k--){
   const id=(x>>1)+(y>>1)*W+k*S
   if(!density[id]&&!density[id+1]&&!density[id+W]&&!density[id+W+1])continue
   const fx=(x%2)/2,fy=(y%2)/2
   const amount=mix(mix(density[id],density[id+1],fx),mix(density[id+W],density[id+W+1],fx),fy)
   const lum=mix(mix(light[id],light[id+1],fx),mix(light[id+W],light[id+W+1],fx),fy)
   const direct=Math.exp(-lum*.18),scatter=Math.exp(-lum*.027)
   const da=(1-alpha)*amount*.32
   r+=da*(47+186*scatter+100*direct);g+=da*(66+119*scatter+86*direct);b+=da*(103+63*scatter+47*direct)
   alpha+=da
  }
  if(alpha>.001){
   const q=(w*4+1)*y+x*4+1
   const edge=Math.min(1,x/46,(w-x)/46,y/35,(h-y)/35)
   p[q]=Math.min(255,r/alpha);p[q+1]=Math.min(255,g/alpha);p[q+2]=Math.min(255,b/alpha);p[q+3]=255*alpha*smooth(edge)
  }
 }
 save('cumulus-'+stage,w,h,p)
}
