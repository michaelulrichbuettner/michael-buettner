// Lokales Koordinatensystem: Nase +X, oben +Y, Spannweite entlang Z.
function sailplane(wing,motor,fin=0,paintId=0){
 const hull=[],engines=[]
 const pearl=[[218,233,238],[21,47,83],[255,166,28],[186,31,52]][paintId]
 const copper=[[254,90,25],[45,244,227],[38,44,55],[255,230,167]][paintId]
 const dark=[29,46,64],glass=[26,74,110],trim=[85,124,145]
 const span=[47,72,59][wing]
 function face(color,...points){hull.push({color,points})}
 function shell(rings,paint,sections=32){
  const loops=rings.map(([x,y,z,h,w])=>Array.from({length:sections},(_,i)=>{
   const a=i/sections*2*Math.PI
   return [x,y+h*Math.cos(a),z+w*Math.sin(a)]
  }))
  for(let n=1;n<loops.length;n++)for(let i=0;i<sections;i++){
   const j=(i+1)%sections
   face(paint(Math.floor(i*16/sections),n,sections),loops[n-1][i],loops[n-1][j],loops[n][j],loops[n][i])
  }
 }
 shell([[-55,3,0,1.3,1.6],[-46,2,0,3.8,3.5],[-31,1,0,5,5],[-16,0,0,6.7,6.2],
 [0,0,0,8,7.8],[17,0,0,7.7,7.5],[30,-.3,0,5.9,6.3],[43,-1,0,3.1,3.6],[56,-2,0,.15,.1]],
 (i,n)=>n===2?copper:i===4||i===11?copper:i>=5&&i<=10?dark:pearl)
 shell([[-5,5,0,.2,.3],[7,6,0,5.7,5.5],[15,6,0,6.1,5.9],[16,6,0,6,6],[24,5.2,0,4.2,5],[34,3,0,.15,.15]],
 (i,n)=>n===3?dark:i===1||i===14?trim:glass)
 for(const s of [-1,1]){
  function foil(bands){
   for(let j=1;j<bands.length;j++){
    const [z,a,b,h,col]=bands[j-1],[u,c,d,k]=bands[j]
    const lo=[a,h,z*s],hi=[b,h,z*s],left=[c,k,u*s],right=[d,k,u*s]
    const m=[a+(b-a)*.64,h+1.6,z*s],n=[c+(d-c)*.64,k+1.3,u*s]
    face(col,lo,left,n,m);face(col,m,n,right,hi)
    face(trim,[a,h-1,z*s],[c,k-1,u*s],left,lo)
    face(dark,[b,h-1,z*s],[d,k-1,u*s],right,hi)
    face(dark,[a,h-1,z*s],[c,k-1,u*s],[d,k-1,u*s],[b,h-1,z*s])
   }
  }
  foil([[3,-28,16,0,pearl],[13,-29,9,.2,dark],[15,-29,8,.35,pearl],
   [span*.65,-33,-9,2,pearl],[span*.72,-34,-13,2.4,copper],
   [span*.78,-35,-16,3,dark],[span*.82,-36,-18,3.3,pearl],
   [span,-39,-27,4,copper],[span+2,-44,-38,12]])
  foil([[2,-55,-33,3,pearl],[18,-58,-47,5,copper],[23,-59,-51,6]])
  const root=fin?14:2,tip=fin?23:4
  face(dark,[-52,4,s*root],[-58,21,s*tip],[-51,21,s*tip],[-30,3,s*root])
  face(copper,[-58,21,s*tip],[-60,25,s*(tip+1)],[-53,25,s*(tip+1)],[-48,21,s*tip])
  face(pearl,[-53,10,s*(root*.6+tip*.4)],[-55,16,s*(root*.3+tip*.7)],[-51,16,s*(root*.3+tip*.7)],[-45,10,s*(root*.6+tip*.4)])
 }
 for(const s of [[0],[-1,1],[-1,0,1]][motor]){
  const z=s*15,y=motor?-2:-4
  shell([[-41,y,z,4,4],[-37,y,z,4.5,4.5],[-34,y,z,5,5],[-31,y,z,5,5],[-18,y,z,5,5],[-9,y,z,3.4,3.4],[-7,y,z,3.4,3.4]],
   (i,n)=>[dark,trim,dark,copper,pearl,pearl,dark][n],12)
  engines.push([-41,y,z])
 }
 const surface=document.createElement("canvas")
 let depth,image
 function render(cx,cy,scale,yaw,bank,pitch,power,clock){
  const sy=Math.sin(yaw),ay=Math.cos(yaw),sb=Math.sin(bank),ab=Math.cos(bank)
  const sp=Math.sin(pitch),ap=Math.cos(pitch)
  function project([x,y,z]){
   const roll=scale<=1?pitch:0
   const vertical=y*Math.cos(roll)-z*Math.sin(roll),lateral=z*Math.cos(roll)+y*Math.sin(roll)
   const u=x*ay-lateral*sy,w=x*sy+lateral*ay,h=vertical*ab-w*sb,d=vertical*sb+w*ab
   const f=scale*300/(300-d)
   return scale<=1?[cx+u*f,cy-h*f,d]:[cx+(u*ap+h*sp)*f,cy+(u*sp-h*ap)*f,d]
  }
  if(largePreview())for(const e of engines){
   const [x,y]=project(e),r=scale*(power?37:11)
   ctx.save();ctx.translate(x,y);ctx.rotate(pitch+sy*sb);ctx.scale(1,.17)
   const flame=ctx.createRadialGradient(0,0,0,0,0,r)
   flame.addColorStop(0,'#ffffff');flame.addColorStop(.24,'#77faff');flame.addColorStop(1,'#06b5ff00')
   ctx.fillStyle=flame;ctx.fillRect(-r,-r,r*1.1,r*2)
   ctx.restore()
  }
  // Pixelgenaue Tiefenprüfung verhindert, dass die Unterseite eines langen
  // Flügels durch die Oberseite oder den Rumpf gezeichnet wird.
  function largePreview(){return scale>1}
  const large=largePreview(),ratio=large?2:3
  const w=large?1024:548,h=large?610:408
  if(surface.width!==w){
   surface.width=w;surface.height=h
   image=surface.getContext('2d').createImageData(w,h)
   depth=new Float32Array(w*h)
  }
  const pixels=image.data
  pixels.fill(0);depth.fill(-Infinity)
  function raster(a,b,c,color){
   const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2]
   const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
   const nz=ux*vy-uy*vx
   if(Math.abs(nz)<.001)return
   const nx=(uy*vz-uz*vy)*ratio*scale,ny=(uz*vx-ux*vz)*ratio*scale
   const len=Math.hypot(nx,ny,nz)*Math.sign(nz)
   const light=Math.max(0,(nx*.49-ny*.85+nz*.18)/len)
   const glint=Math.pow(Math.max(0,(nx*.32-ny*.55+nz*.77)/len),20)
   const l=.47+.61*light
   const left=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),right=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0])))
   const top=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),bottom=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])))
   for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
    const dx=i-a[0],dy=j-a[1]
    const u=(dx*vy-dy*vx)/nz,v=(ux*dy-uy*dx)/nz
    if(u<0||v<0||u+v>1)continue
    const z=a[2]+u*uz+v*vz,k=j*w+i
    if(z<depth[k])continue
    depth[k]=z
    const reflection=glint*79+Math.max(0,1-Math.abs(j/h-.47)*7)*(color===glass?48:13)
    pixels[k*4]=color[0]*l+reflection
    pixels[k*4+1]=color[1]*l+reflection+5
    pixels[k*4+2]=color[2]*l+reflection+10
    pixels[k*4+3]=255
   }
  }
  for(const {color,points} of hull){
   const p=points.map(point=>{
    const [x,y,z]=project(point)
    return [(x-cx)*ratio+w/2,(y-cy)*ratio+h/2,z]
   })
   raster(p[0],p[1],p[2],color)
   raster(p[0],p[2],p[3],color)
  }
  surface.getContext('2d').putImageData(image,0,0)
  ctx.save()
  ctx.drawImage(surface,cx-w/(2*ratio),cy-h/(2*ratio),w/ratio,h/ratio)
  if(!large)for(const e of engines){
   const [x,y]=project(e),r=power?18:10
   const glow=ctx.createRadialGradient(x,y,0,x,y,r)
   glow.addColorStop(0,'#ffffff');glow.addColorStop(.24,'#44e9ff');glow.addColorStop(1,'#08aaff00')
   ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
  if(clock%84<9){
   for(const s of [-1,1]){
    const [x,y]=project([-41,12,s*(span+2)])
    ctx.fillStyle=s===1?'#ff3e1a':'#5cffea';ctx.beginPath();ctx.arc(x,y,scale,0,7);ctx.fill()
   }
  }
  ctx.restore()
 }
 return render
}


