// Die Jahreszahlen stehen für die Stationen der Reise, nicht für Patent- oder Erfindungsdaten.
const epochen=[
 ['Elektronisches Duell','Frühe Videospiele machten aus wenigen hellen Strichen einen Sportplatz. Die Elektronik erkannte Treffer und zählte die Punkte für beide Spieler.'],
 ['Bewegte Formationen','Weltraum-Shooter ließen ganze Gegnerreihen gemeinsam vorrücken. Mit jeder Lücke veränderten sich die Schussbahnen und damit die sicheren Plätze.'],
 ['Verfolgung im Labyrinth','In Labyrinthspielen bekamen Gegner unterschiedliche Bewegungsregeln. So konnte eine Figur den Spieler verfolgen, während eine andere ihm den Weg abschnitt.'],
 ['Spiel aus einfachen Regeln','Bei fallenden Bausteinen entsteht die Herausforderung aus den eigenen Entscheidungen. Jede Lücke verändert die Möglichkeiten für den nächsten Stein.'],
 ['Scrollende Spielwelt','Seitlich scrollende Spiele verschoben den Bildausschnitt mit der Figur. Dadurch konnten sich Landschaften über viele Bildschirmbreiten erstrecken.'],
 ['Animation und Timing','Gezeichnete Einzelbilder machten die Bewegungen der Kämpfer lesbar. Wer den Ansatz eines Tritts erkannte, konnte im richtigen Moment blocken.'],
 ['Räumliche Perspektive','Frühe Ego-Shooter berechneten aus einem Grundriss, welche Wände im Blickfeld lagen. Beim Drehen entstand so der Eindruck, selbst im Raum zu stehen.'],
 ['Zeigen und Klicken','Grafikabenteuer machten Gegenstände im Bild direkt anklickbar. Wer einen Schlüssel benutzen wollte, konnte ihn auswählen, ohne einen Textbefehl zu erraten.'],
 ['Kettenreaktionen','Farbpuzzles verbanden das Zielen mit der Frage, welche Kugeln zusammenhängen. Ein einziger Treffer konnte eine ganze Gruppe von ihrer Aufhängung lösen.'],
 ['Kampf in der Tiefe','Polygonfiguren ließen sich aus wechselnden Kamerawinkeln zeigen. Mit der Zeit kam zur Vorwärts- und Rückwärtsbewegung auch das Ausweichen in die Tiefe hinzu.'],
 ['Strategie in Echtzeit','Aufbau, Rohstoffgewinnung und Gefechte liefen gleichzeitig weiter. Ein Befehl an eine ganze Gruppe ersparte das Steuern jeder einzelnen Einheit.'],
 ['Suche im Variantenbaum','1996 gewann Deep Blue eine Partie gegen Schachweltmeister Garri Kasparow. Spezielle Schachchips halfen dem Rechner, mögliche Zugfolgen zu prüfen und Stellungen zu bewerten.'],
 ['Vernetzte Wirtschaft','Aufbaustrategiespiele verknüpften Arbeitskräfte, Vorräte und Produktion. Ein zusätzliches Haus konnte über mehrere Schritte die Versorgung einer ganzen Siedlung verändern.'],
 ['Offene Stadt','Eine frei befahrbare Stadt machte die Wahl der Route zum Teil des Spiels. Die Kamera folgte dem Fahrzeug durch ein zusammenhängendes Straßennetz.'],
 ['Tempo und Perspektive','Rennspiele verbanden bewegliche Kameras mit der Berechnung von Geschwindigkeit und Bodenhaftung. Kurven und Fahrbahnränder waren aus der Fahrerperspektive schon vor dem Lenken sichtbar.'],
 ['Bewegliche Landschaft','In räumlichen Kletterspielen konnten bewegte Figuren selbst zum begehbaren Gelände werden. Jede Bewegung des Körpers veränderte den Weg nach oben.'],
 ['Veränderbare Welten','Blockwelten speicherten Gelände als einzelne veränderbare Bausteine. Spieler konnten damit Wege bauen, die beim Entwurf der Welt noch gar nicht existierten.'],
 ['Lernen und Vorausplanen','2016 besiegte AlphaGo Lee Sedol mit 4 zu 1. Neuronale Netze schlugen aussichtsreiche Züge vor und bewerteten Stellungen, damit die Suche gezielt vielversprechende Varianten verfolgen konnte.'],
 ['Flug in drei Dimensionen','Moderne Flugsimulationen verbinden räumliche Darstellung mit der Wirkung einzelner Bauteile. Eine andere Tragfläche verändert auch das Flugverhalten.'],
 ['Ein Gegner, der sich anpasst','Adaptive Gegner nutzen frühere Aktionen, um den nächsten Spielzug abzuschätzen. In Rückkehr merkt sich der Gegenspieler, in welchem Winkel du den Ball zurückspielst.']
]


// Ein gemeinsames Raster verbindet die markanten Konturen beider Spielbilder.
let morphLayer, morphFrame
function stopMorph(){
 cancelAnimationFrame(morphFrame)
 morphLayer?.remove()
 morphLayer=null
}
function snapshot(){
 const image=document.createElement('canvas')
 image.width=640;image.height=400
 image.getContext('2d').drawImage($('canvas'),0,0,640,400)
 return image
}
function morph(old,from,to){
 const next=snapshot()
 const layer=morphLayer=document.createElement('canvas')
 layer.className='morph';layer.width=640;layer.height=400
 layer.setAttribute('aria-hidden','true')
 $('.screen').append(layer)
 const c=layer.getContext('2d')
 const small=document.createElement('canvas')
 small.width=160;small.height=100
 const s=small.getContext('2d',{willReadFrequently:true})
 function pixels(image){
  s.drawImage(image,0,0,160,100)
  return s.getImageData(0,0,160,100).data
 }
 // Lokale PNGs in Aufwind dürfen unter file:// gezeichnet, aber nicht ausgelesen werden.
 let a,b
 try{a=pixels(old);b=pixels(next)}catch(e){if(e.name!=='SecurityError')throw e}
 const out=s.createImageData(160,100)
 const spatial=[6,9,14,15,16,18,19].includes(to)
 const direction=to>from?1:-1
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
 // Die Zellmitten wandern zu kontrastreichen Kanten im jeweiligen Bild.
 function knots(data){
  const grid=[]
  for(let y=0;y<100;y+=10)for(let x=0;x<160;x+=10){
   let mass=1,u=0,v=0
   for(let j=1;j<10;j++)for(let i=1;i<10;i++){
    const p=((y+j)*160+x+i)*4+1
    const weight=Math.abs(data[p]-data[p-4])+Math.abs(data[p]-data[p-640])
    mass+=weight;u+=(i-5)*weight;v+=(j-5)*weight
   }
   grid.push([u/mass,v/mass])
  }
  return grid
 }
 const start=b&&knots(a),end=b&&knots(b)
 const time=performance.now()
 function render(now){
  const t=clamp((now-time)/1250,0,1)
  if(t===1)return stopMorph()
  const blend=smooth((t-.12)/.76)
  const warp=Math.sin(Math.PI*blend)
  if(!b){
   c.drawImage(old,0,0)
   for(let x=0;x<640;x+=4){
    const f=smooth((t-.32-direction*(x/640-.5)*.49)/.36)
    const inset=70*(1-f)*warp
    c.globalAlpha=f
    c.drawImage(next,x,0,4,400,x,inset,4,400-2*inset)
   }
   c.globalAlpha=1
  }else{
  for(let y=0;y<100;y++)for(let x=0;x<160;x++){
   const k=(y/10|0)*16+(x/10|0)
   const f=smooth((t-.32-direction*(x/160-.5)*.49)/.36)
   const du=(end[k][0]-start[k][0])*warp
   const dv=(end[k][1]-start[k][1])*warp
   const p=4*(clamp(Math.round(y-dv*f),0,99)*160+clamp(Math.round(x-du*f),0,159))
   const q=4*(clamp(Math.round(y+dv*(1-f)),0,99)*160+clamp(Math.round(x+du*(1-f)),0,159))
   const z=(y*160+x)*4
   // Im Übergang erscheinen erst Umrisse, dann Flächen und schließlich Details.
   const contour=q>=640?Math.min(1,(Math.abs(b[q+1]-b[q-3])+Math.abs(b[q+1]-b[q-639]))/70):0
   const middle=4*f*(1-f)
   for(let j=0;j<3;j++){
    const color=a[p+j]*(1-f)+b[q+j]*f
    const draft=spatial?contour*(j===0?75:255):Math.round(b[q+j]/85)*85
    out.data[z+j]=color+(draft-color)*middle*.66
   }
   out.data[z+3]=255
  }
  s.putImageData(out,0,0)
  c.imageSmoothingEnabled=false
  c.drawImage(small,0,0,640,400)
  // Schärfe und Farbtiefe des Zielspiels werden hinter der Welle sichtbar.
  for(let x=0;x<640;x+=8){
   const u=t-direction*(x/640-.5)*.49
   const detail=smooth((u-.51)/.24),original=1-smooth((u-.25)/.24)
   c.globalAlpha=detail||original
   if(c.globalAlpha)c.drawImage(detail?next:old,x,0,8,400,x,0,8,400)
  }
  }
  if(spatial){
   // Fluchtlinien ziehen das bisher flache Raster in die Tiefe.
   c.globalAlpha=warp*.52
   c.strokeStyle='#84fff1';c.lineWidth=1;c.beginPath()
   for(let i=-6;i<=6;i++){
    c.moveTo(320+i*70*(1-warp),345-170*warp)
    c.lineTo(320+i*70,346)
   }
   for(let i=1;i<=7;i++){
    const y=346-170*warp*(1-(i/8)**2)
    c.moveTo(0,y);c.lineTo(640,y)
   }
   c.stroke()
  }
  c.globalAlpha=Math.min(smooth(t*6),smooth((1-t)*6))
  c.fillStyle='#080e1bee';c.fillRect(0,346,640,54)
  c.textAlign='center';c.font='bold 19px monospace';c.fillStyle='#ffe1ac'
  c.fillText(chapters[from][0]+' → '+chapters[to][0]+'  ·  '+epochen[to][0],320,379,606)
  c.globalAlpha=1
  morphFrame=requestAnimationFrame(render)
 }
 render(time)
}
