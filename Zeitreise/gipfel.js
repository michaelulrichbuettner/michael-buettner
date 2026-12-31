// 360°-Höhenfeld mit perspektivischer Projektion, begehbarem Felsplateau und Tiefennebel
function summit(level){
 const name=['','Salzwüste','Seenlandschaft','Dschungel','Hochalpen','Auenland'][level]
 const desert=level===1,lake=level===2,jungle=level===3,alps=level===4,vale=level===5
 const canvas=$('canvas'),frame=document.createElement('canvas'),W=640,H=400,F=375
 frame.width=W;frame.height=H
 const g=frame.getContext('2d'),image=g.createImageData(W,H),pix=new Uint32Array(image.data.buffer)
 const {sin,cos,abs,min,max,floor,hypot}=Math
 const random=(x,y)=>{let n=Math.imul(x,1597334677)^Math.imul(y,3812015801)^level;n=Math.imul(n^(n>>>16),2246822519);return ((n^(n>>>13))>>>0)/4294967296}
 const lerp=(a,b,t)=>a+(b-a)*t,smooth=x=>x*x*(3-2*x)
 function noise(x,z){
  const u=floor(x),v=floor(z),a=smooth(x-u),b=smooth(z-v)
  return lerp(lerp(random(u,v),random(u+1,v),a),lerp(random(u,v+1),random(u+1,v+1),a),b)
 }
 const rgb=(r,g,b)=>0xff000000|min(255,max(0,r))|min(255,max(0,g))<<8|min(255,max(0,b))<<16
 const mix=(a,b,t)=>rgb(lerp(a&255,b&255,t),lerp(a>>8&255,b>>8&255,t),lerp(a>>16&255,b>>16&255,t))
 const color=hex=>rgb(hex>>16,hex>>8&255,hex&255)
 const [zenith,mist,water,low,high]=[
  [],[0x475873,0xf5c49e,0xb7abb0,0xf5e2ce,0x645669],
  [0x2868a1,0xffebcc,0x287a98,0x83a44c,0x244d49],
  [0x398da1,0xffe6aa,0x549489,0x346b31,0x123933],
  [0x14477c,0xd3edff,0x448aa4,0x48576a,0xfffcf8],
  [0x5683ac,0xffe4a4,0x468f94,0x99b844,0x38582b]
 ][level].map(color)
 // Mehrere Frequenzen liefern Wolken, Felsadern und Baumkronen.
 const cloudMap=new Float32Array(512*512)
 for(let j=0;j<512;j++)for(let i=0;i<512;i++){
  const a=i/58,b=j/58
  cloudMap[i+j*512]=noise(a,b)*.51+noise(a*2.1,b*2.1)*.26+noise(a*5,b*5)*.14+noise(a*13,b*13)*.09
 }
 const N=768,heights=new Float32Array(N*N),colors=new Uint32Array(N*N)
 const eye=[0,32,49,65,84,41][level]
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=i-384,z=j-384,r=hypot(x,z),k=j*N+i
  const n=noise(x/55,z/55),m=noise(x/23,z/23),small=noise(x/7,z/7),grain=random(i,j)
  const ridge=1-abs(n*2-1),hills=n*.65+m*.24+small*.11
  let h
  if(desert)h=r>220?max(0,(r-220)*.43*(hills-.24)):small*.29
  if(lake)h=(hills-.56)*54+max(0,r-165)*.4*ridge*hills
  if(jungle)h=3+31*hills+small*5+grain*1.5+max(0,n-.52)*86*min(1,r/145)
  if(alps){
   const spine=1-abs(2*noise(x/95+small*.03,z/86)-1)
   h=(.46*spine+.29*ridge+.18*(1-abs(m*2-1))+.07*small)**2*min(141,19+r*.52)+grain*.7
  }
  if(vale)h=hills*21+max(0,r-165)*.27*n
  const river=abs(x-21*sin(z*.039)-9*sin(z*.085)-6)
  if(jungle||vale)h=lerp(-1,h,smooth(clamp((river-(vale?5:3))/(vale?12:9),0,1)))
  if(h>2&&(jungle||lake||vale)){
   const grove=noise(x/9,z/9)
   if(jungle||grove>(lake?.54:.64))h+=jungle?3*noise(x/3,z/3):grain*2
  }
  heights[k]=max(0,h)
 }
 for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){
  const k=j*N+i,h=heights[k],grain=random(i,j)
  let c=mix(low,high,clamp(h/50,0,1))
  if(desert){
   const crack=abs(noise(i/6,j/6)-.48)
   c=h<1?mix(low,water,noise(i/36,j/18)*.44+(crack<.035?.24:0)):high
  }
  if(alps){
   const snow=clamp((h-62+noise(i/16,j/16)*18-abs(heights[k+1]-heights[k-1])*2)*.3,0,1)
   c=mix(h<24?color(0x395c50):low,high,snow)
  }
  if(vale&&h<32)c=mix(low,high,noise(i/12,j/12)*.48)
  if(lake&&h<1.6)c=color(0xe4c990)
  if((vale||lake)&&h>2&&noise((i-384)/9,(j-384)/9)>(lake?.54:.64))c=color(lake?0x204136:0x41602a)
  const slope=(heights[k+1]-heights[k-1]+heights[k+N]-heights[k-N])*.5
  const shade=alps?min(.65,max(0,slope*.19)):.18
  const shadow=heights[k+3+N*7]>h+4||heights[k+6+N*13]>h+8
  const light=clamp(-slope*(alps?.125:.135)+(.5-grain)*(desert?.04:.23)-(shadow?shade:0),-.76,.44)
  colors[k]=h===0?mix(water,mist,grain*.17):mix(c,light>0?color(0xffedb5):color(alps?0x214579:0x102542),abs(light))
 }
 const rock=Array.from({length:256},()=>new Uint32Array(256))
 for(let i=0;i<256;i++)for(let j=0;j<256;j++){
  const vein=sin(i*.15+j*.06+noise(i/21,j/21)*4)
  rock[i][j]=mix(color(0x253039),color(0xb1976e),.21+noise(i/37,j/30)*.49+random(i,j)*.13+vein*.06)
 }
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 let x=vale?-5.75:-.85,z=vale?1.54:1.64,yaw=.325,pitch=18,t=0,walk=0,dirty=true,drag=null
 function pointer(e){
  if(mode!=='play'||!e.isPrimary)return
  if(e.type==='pointerdown'){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
  else if(e.type==='pointermove'&&drag){
   yaw-=(e.clientX-drag[0])*3.6/canvas.clientWidth
   pitch=clamp(pitch+(e.clientY-drag[1])*500/canvas.clientWidth,-150,180)
   drag=[e.clientX,e.clientY];dirty=true
  }else drag=null
 }
 const events=['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture']
 for(const event of events)canvas.addEventListener(event,pointer)
 canvas.style.touchAction='none';canvas.style.cursor='grab'
 function dispose(){
  for(const event of events)canvas.removeEventListener(event,pointer)
  canvas.style.touchAction='';canvas.style.cursor='default'
 }
 function tick(){
  t++
  const turn=axis(),step=Number(down('u'))-Number(down('d'))
  yaw+=turn*.029
  if(step){
   x+=sin(yaw)*step*.064;z+=cos(yaw)*step*.064
   const scale=max(1,hypot(x/6.2,z/4.7))
   x/=scale;z/=scale;walk+=.14
  }
  if(turn||step)dirty=true
 }
 let horizon,sy,cy,initialized=false,refine=false
 function project(X,Y,Z){
  const a=X-x,b=Z-z,d=a*sy+b*cy
  if(d<.1)return null
  return [W/2+F*(a*cy-b*sy)/d,horizon+F*(eye-Y)/d,F/d]
 }
 // Weltkoordinaten relativ zur Augenhöhe. Alle Ringe sind räumliche Querschnitte.
 // Der Tiefenpuffer trennt die beiden Hörner, die Nackenplatten und den Felsboden.
 function stoneCrown(){
  const faces=[],depth=new Float32Array(W*H)
  const slate=0x465059,ochre=0xa47341,brass=0xe1a958,teal=0x68f9e3
  function shell(n,rows,material){
   let last
   rows.forEach(([cx,yy,cz,rx,ry,skew=0],j)=>{
    const ring=[]
    for(let i=0;i<n;i++){
     const a=2*Math.PI*i/n,ruffle=1+.046*sin(5*a+j*.6)+.027*cos(3*a-j)
     ring.push([cx+rx*cos(a)*ruffle,yy+ry*sin(a)*ruffle,cz+skew*sin(a)])
    }
    if(last)for(let i=0;i<n;i++){
     const k=(i+1)%n,c=material(j,i)
     faces.push([last[i],last[k],ring[i],c],[ring[i],last[k],ring[k],c])
    }
    last=ring
   })
  }
  // Hals und der nach vorn geneigte, kantige Schädel.
  shell(18,[[0,-3.3,5.24,1.56,1.56],[0,-4,7,1.55,1.35],[0,-4.55,10,1.8,1.3],
   [0,-4.7,11,2.4,1.8],[0,-4.5,12.5,2.72,2.16],[0,-4.8,14,2.26,1.83],
   [0,-5.3,16,1.45,1.32],[0,-5.15,16.9,.05,.05]],j=>j<4?slate:0x826b51)
  for(let j=0;j<7;j++){
   const z=5.38+j*.91,y=-1.85-.24*j+.06*cos(j),w=1.38-.12*sin(j)
   shell(12,[[0,y-.28,z,w*.82,.28],[0,y-.36,z+.22,w,.42],[0,y-.42,z+.91,w*.94,.31],[0,y-.6,z+1.12,w*.7,.02]],
    (k,i)=>k===1?(i===3&&j%2?teal:ochre):i===3?0x96744d:slate)
  }
  for(const s of [-1,1]){
   // Seitliche Schuppen am Hinterkopf.
   for(let j=0;j<3;j++){
    const h=s*(1.08+j*.45),y=-3.37-j*.29,z=9.6+j*.4
    shell(9,[[h,y-.6,z,.06,.05],[h,y-.35,z+.48,.53,.78],[h,y,z+1.55,.76,1.04],[h,y-.5,z+3.3,.46,.74]],
     k=>k===1?brass:k===2?0x51483e:0x76604a)
   }
   // Segmentierte, nach hinten geschwungene Hörner mit eingelassenen Metallringen.
   const sections=[]
   for(let j=0;j<=32;j++){
    const u=j/32,r=.68*(1-u)**.81*(j%3===0?1.06:1)
    sections.push([s*(1.68+2.06*u-.94*u*u),-3.34+2.42*u+.23*sin(5*u),12.8-4.2*u,r,r*.86,r*.37])
   }
   shell(14,sections,j=>[4,6,16,26].includes(j)?brass:j===5?teal:j>25?0xddc69a:j%3===0?0x544943:0x8c7657)
  }
  // Gewölbter Scheitel, pro Reihe ein schmaler Schlussstein.
  shell(16,[[0,-3.28,9.52,.04,.04],[0,-3.32,10.36,1.29,.94],[0,-3.34,10.55,1.38,1.03],
   [0,-3.44,11.67,1.82,1.39],[0,-3.52,12,1.9,1.47],[0,-3.82,13.4,1.9,1.21],[0,-4,14.4,1.52,.63]],
   (j,i)=>j===2||j===4?brass:i===4||i===3?0x987345:0x65594b)
  shell(8,[[0,-3.18,9.42,.02,.02],[0,-2.97,9.74,.22,.21],[0,-2.54,10.32,.08,.08]],()=>teal)
  function raster(a,b,c,base){
   const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],p=c[0]-a[0],q=c[1]-a[1],r=c[2]-a[2]
   let nx=v*r-w*q,ny=w*p-u*r,nz=u*q-v*p
   const sign=nx*(x-a[0])-ny*a[1]+nz*(z-a[2])<0?-1:1
   const factor=sign/(hypot(nx,ny,nz)||1)
   nx*=factor;ny*=factor;nz*=factor
   const face=base===teal?1:.38+.64*max(0,ny*.72+nx*.57+nz*.4)+.16*ny
   const projected=[a,b,c].map(([X,Y,Z])=>project(X,eye+Y,Z))
   if(projected.includes(null))return
   const [[ax,ay,az],[bx,by,bz],[cx,cy,cz]]=projected
   const x0=max(0,floor(min(ax,bx,cx))),x1=min(W-1,max(ax,bx,cx))
   const y0=max(0,floor(min(ay,by,cy))),y1=min(H-1,max(ay,by,cy))
   const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
   if(x1<x0||y1<y0||abs(det)<.001)return
   const red=base>>16,green=base>>8&255,blue=base&255
   for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
    const l=((by-cy)*(i-cx)+(cx-bx)*(j-cy))/det
    const m=((cy-ay)*(i-cx)+(ax-cx)*(j-cy))/det
    const n=1-l-m
    if(min(l,m,n)<-.0001)continue
    const k=j*W+i,d=az*l+bz*m+cz*n
    if(d<=depth[k])continue
    const X=(a[0]*az*l+b[0]*bz*m+c[0]*cz*n)/d
    const Z=(a[2]*az*l+b[2]*bz*m+c[2]*cz*n)/d
    if(Z<5.68&&X*X/49+Z*Z/30.25<1)continue
    depth[k]=d;range[k]=F/d
    const grain=random(floor(X*65),floor(Z*64))
    const f=face*(.89+grain*.19+.07*sin(31*X+Z*10+sin(7*Z)))
    const shine=max(0,face-.7)*55
    pix[k]=rgb(red*f+shine,green*f+shine*.79+5,blue*f+shine*.41+10)
   }
  }
  return ()=>{
   depth.fill(0)
   for(const [a,b,c,mat] of faces)raster(a,b,c,mat)
  }
 }
 const drawHead=stoneCrown()
 const range=new Float32Array(W*H),forest=[]
 if(!desert)for(let i=0;i<22000;i++){
  const a=floor(random(i,31)*464)-232,b=floor(random(i,34)*464)-232
  const d=hypot(a,b),h=heights[(384+b)*N+a+384]
  if(d<34||d>234||h<2||alps&&h>41)continue
  if(noise(a/9,b/9)<(jungle?.22:vale?.6:.51))continue
  forest.push([a,b,h,random(i,17)])
 }
 // Bäume sitzen auf dem Relief und verschwinden hinter näheren Bergrücken.
 function trees(){
  for(const [a,b,h,seed] of forest){
   const depth=(a-x)*sy+(b-z)*cy
   if(depth<20)continue
   const scale=F/depth,u=320+((a-x)*cy-(b-z)*sy)*scale
   if(u< -24||u>664)continue
   const foot=horizon+(eye-h)*scale,height=scale*(1.9+seed*3)*(jungle?1.39:1)
   const fog=clamp(depth/315,0,.8),pine=lake||alps
   const shadow=mix(color(jungle?0x0b372e:0x123436),mist,fog)
   const lit=mix(color(pine?0x527963:jungle?0x80a540:0x95ac41),mist,fog)
   for(let j=max(0,floor(foot-height));j<min(H,foot);j++){
    const f=(j-foot+height)/height
    const radius=height*(pine?.26*f*(.78+.22*sin(f*24)):f>.77?.038:.4*Math.sqrt(max(0,1-(f-.41)**2*6)))
    const r=radius*(.87+.19*random(j,floor(u)))
    for(let i=max(0,floor(u-r));i<min(W,u+r);i++){
     const k=j*W+i
     if(range[k]<depth-.8)continue
     const brightness=clamp(.39-f*.58+(i-u)/(r+1)*.29+random(i,j)*.41+seed*.15,0,1)
     pix[k]=mix(shadow,lit,brightness);range[k]=depth-.9
    }
   }
  }
 }

 function terrain(stride){
  range.fill(999)
  const sun=desert?.61:lake?.68:jungle?.1:.53,lightX=sin(sun),lightZ=cos(sun)
  for(let u=0;u<W;u+=stride){
   const k=(u-W/2)/F,dx=sy+cy*k,dz=cy-sy*k
   const norm=hypot(dx,dz),az=(dx*lightZ-dz*lightX)/norm,facing=(dx*lightX+dz*lightZ)>0
   let bottom=H
   // Schnitte durch das Relief, von nah nach fern mit verdeckten Bildzeilen.
   for(let d=24;d<365/norm&&bottom>0;d+=(stride===2?.94:.52)+d*.003){
    const X=384+x+dx*d,Z=384+z+dz*d,U=floor(X),V=floor(Z)
    if(U<1||V<1||U>=767||V>=767)break
    const id=V*N+U,fx=X-U,fz=Z-V
    const h=lerp(lerp(heights[id],heights[id+1],fx),lerp(heights[id+N],heights[id+N+1],fx),fz)
    const top=max(0,floor(horizon+(eye-h)*F/d))
    if(top>=bottom)continue
    let c=mix(mix(colors[id],colors[id+1],fx),mix(colors[id+N],colors[id+N+1],fx),fz)
    if(desert&&h<1&&facing)c=mix(c,color(0xffe7ac),.68*Math.exp(-az*az*140))
    if(h===0){
     const glow=facing?Math.exp(-az*az*100):0
     c=mix(water,mist,.12+.4*d/365+.13*random(floor(X*.4),floor(Z*2)))
     const far=heights[(V+floor(dz*12))*N+U+floor(dx*12)]
     if(far>1)c=mix(c,color(0x0c4552),min(.32,far*.034))
     c=mix(c,color(0xffefb7),glow*(.25+.6*random(U,V)))
    }
    const fog=clamp((d*norm-36)/340,0,1)
    c=mix(c,mist,fog*(.36+.56*fog))
    while(bottom>top){const at=--bottom*W+u;pix[at]=c;range[at]=d}
   }
   for(let v=0;v<bottom;v++){
    const up=(horizon-v)/F/norm
    let c=mix(mist,zenith,clamp(up*2.7,0,1))
    if(up>.025){
     const stretch=192/(up*5+1),ci=floor(256+dx*stretch/norm)+512*floor(256+dz*stretch/norm)
     const cloud=cloudMap[ci],edge=cloud-cloudMap[ci-1024]
     const vapor=mix(color(desert?0x9e7780:0x7696af),color(0xfff5dc),clamp(.65+edge*6+(cloud-.59),0,1))
     c=mix(c,vapor,smooth(clamp((cloud-.42)*4.3,0,1))*min(1,up*12)*(desert?.5:.91))
    }
    if(facing){
     const dist=az*az+(up-(desert?.058:.18))**2
     c=mix(c,color(0xfff2c9),dist<.00084?1:.91/(1+dist*83))
    }
    pix[v*W+u]=c
   }
  }
  if(stride===2)for(let k=0;k<pix.length;k+=2){pix[k+1]=pix[k];range[k+1]=range[k]}
  trees()
  drawHead()
  for(let u=0;u<W;u+=stride){
   const k=(u-W/2)/F,dx=sy+cy*k,dz=cy-sy*k
   const bob=still?0:sin(walk)*.028
   for(let v=max(0,Math.ceil(horizon+32));v<H;v++){
    const d=(1.68+bob)*F/(v-horizon),a=x+d*dx,b=z+d*dz
    const radius=a*a/49+b*b/30.25
    if(radius>1)continue
    const tx=128+a*18,tz=128+b*18,ix=floor(tx),iz=floor(tz)
    let c=rock[ix][iz]
    if(stride===1){
     c=mix(mix(c,rock[ix+1][iz],tx-ix),mix(rock[ix][iz+1],rock[ix+1][iz+1],tx-ix),tz-iz)
     c=mix(c,color(0xe5bd8a),random(floor(a*142),floor(b*142))*.085)
    }
    const ring=Math.sqrt(radius),angle=Math.atan2(a,b)
    const cut=abs(sin(angle*13+.04*sin(ring*23)))
    if(cut<.026||abs(ring-.79)<.005)c=mix(c,color(0x0c1421),.72)
    if(ring>.94)c=mix(c,color(0xedb568),cut<.09?.24:.6)
    if(ring>.88&&ring<.93){
     c=mix(c,color(0x101c25),.68)
     const band=abs(ring-.905)
     if(band<.003||abs(band-.019)<.0017)c=color(0x94dbcd)
     if(abs(cut-.48)+band*15<.22)c=color(0xe4b773)
    }
    if(abs(a)<1.9&&b>2)c=mix(c,color(0x091b29),.44*min(1,1.9-abs(a)))
    pix[v*W+u]=c;range[v*W+u]=d
    if(stride===2){pix[v*W+u+1]=c;range[v*W+u+1]=d}
   }
  }
  if(desert)g.putImageData(image,0,0)
 }
 function triangle(a,b,c,fill){
  g.fillStyle=fill;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c);g.closePath();g.fill()
 }
 function life(){
  const time=still?0:t/60
  const plants=[]
  for(let i=0;i<42;i++){
   const a=i*2.4,r=.93+random(i,2)*.055
   if(sin(a)>.955)continue
   const p=project(7*cos(a)*r,eye-1.68,5.5*sin(a)*r)
   if(p&&p[0]>-90&&p[0]<890)plants.push([...p,i])
  }
  for(const [u,v,s,i] of plants.sort((a,b)=>a[2]-b[2])){
   const size=s*(.12+random(i,1)*.25)*(jungle?2:1)
   g.save();g.translate(u,v);g.scale(size,size)
   for(let j=-4;j<=4;j++){
    const a=j*.24+.09*sin(time*1.6+i+j*.2),h=.5+random(i,j)
    triangle([-.09,0],[a*h,-h*(1-abs(a)*.56)],[.09,0],jungle?['#163b30','#308350','#77ad44'][(j+6)%3]:j%2?'#809443':'#465632')
    if(jungle){
     const y=-h*(1-abs(a)*.56)
     g.fillStyle=j%2?'#376936':'#417d43'
     g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(a*h-.27,y*.84,a*h,y)
     g.quadraticCurveTo(a*h+.27,y*.62,0,0);g.fill()
     triangle([0,0],[.021,0],[a*h,y],'#abc359')
     if(j===0)for(let n=0;n<5;n++)triangle([0,-.8-n*.09],[n%2?.2:-.23,-1-n*.09],[0,-.96-n*.09],n<3?'#df4026':'#ffb32c')
    }
    if(lake&&j===0){g.fillStyle='#704424';g.fillRect(a-.045,-h-.4,.09,.5)}
    if((alps||vale)&&j%3===0){
     g.fillStyle=alps?'#fff9ef':j?'#ffd759':'#f6f0bf'
     for(let q=0;q<6;q++){
      g.beginPath();g.arc(a*h+cos(q)*.09,-h*(1-abs(a)*.56)+sin(q)*.09,.065,0,7);g.fill()
     }
    }
   }
   g.restore()
  }
  for(let i=0;i<(alps?3:12);i++){
   const a=time*(alps?.085:.15)+i*.19+.16+(i>5?2.3:0)
   const p=project(sin(a)*(34+i),eye-2-i*.57+sin(a*3),cos(a)*(34+i))
   if(!p||p[0]<-50||p[0]>850)continue
   const [u,v,s]=p
   if(u>=0&&u<W&&v>=0&&v<H&&range[floor(v)*W+floor(u)]<F/s)continue
   g.save();g.translate(u,v);g.scale(s,s)
   const wing=alps?-.19:sin(time*(jungle?9:4)+i)*.47
   const feather=jungle?'#e62924':lake||vale?'#fffcf3':'#342722'
   for(const side of [-1,1]){
    g.save();g.scale(side,1)
    triangle([0,.1],[.48,wing*.65-.11],[.56,wing*.65+.1],feather)
    triangle([.36,wing*.65-.09],[alps?1.26:.88,wing],[.5,wing*.65+.12],jungle?'#1782ac':'#22303a')
    g.restore()
   }
   triangle([-.23,0],[.22,.04],[jungle?-.6:-.24,.15],jungle?'#ffac34':feather)
   if(lake||vale){
    // Hals und Schnabel der Wasservögel bzw. Störche
    g.strokeStyle='#fff9ea';g.lineWidth=.085;g.beginPath();g.moveTo(0,0)
    g.lineTo(.38,-.16);g.lineTo(.51,-.14);g.stroke()
    triangle([.48,-.18],[.48,-.1],[.81,-.12],vale?'#cc4219':'#ef9b34')
   }
   g.restore()
  }
 }
 function draw(){
  if(dirty||refine){
   const moving=dirty&&initialized
   dirty=false;sy=sin(yaw);cy=cos(yaw);horizon=125+pitch
   terrain(moving?2:1)
   refine=moving;initialized=true
  }
  if(!desert){
   g.putImageData(image,0,0)
   life()
  }
  ctx.drawImage(frame,0,0,640,400)
  if(t<210){
   ctx.save();ctx.globalAlpha*=min(1,(210-t)/50)
   box(212,22,216,34,'#0c1825aa');label(name,320,45,'#fff5df',18)
   ctx.restore()
  }
 }
 return {tick,draw,dispose,name,get position(){return [x,z,yaw]},
 goal:name+' · Du bist oben. Erkunde den Rücken des Wanderers und sieh dich in Ruhe um. Dein Erfolg ist gespeichert.'}
}
