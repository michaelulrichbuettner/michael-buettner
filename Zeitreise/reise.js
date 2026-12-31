const $=s=>document.querySelector(s), ctx=$('canvas').getContext('2d')
const chapters=[
[1972,'Lichtduell','Du spielst links. Hol dir zuerst drei Punkte. Nur durch die Lücke in der Mitte kommt der Ball auf die andere Seite.','↑ ↓   Schläger bewegen','ud'],
[1978,'Sternenwache','Fange alle {anzahl} Sonden vor der Landung ab. Du hast drei Schilde.','← →   Fliegen · Leertaste   Feuern','lrf'],
[1980,'Nachtkurier','Die Stadt wird zum Labyrinth. Sammle alle goldenen Pakete und weiche den Patrouillen aus.','Pfeiltasten   Richtung wählen','ludr'],
[1984,'Stapelwerk','Jetzt zählt jeder freie Platz. Fülle drei Reihen komplett, bevor der Stapel die Decke erreicht.','← →   Schieben · ↑   Drehen · ↓   Senken · Leertaste   Fallen lassen','ludrf'],
[1985,'Wolkenlauf','Die Welt scrollt mit dir. Springe von Insel zu Insel bis zum Leuchtfeuer. Du hast drei Versuche.','← →   Laufen · Leertaste   Springen','lrf'],
[1987,'Ring frei','Du kämpfst links in Türkis. Gewinne durch K. o. oder führe nach 45 Sekunden. Blocke den Angriff und kontere, wenn die Deckung fällt.','← → Laufen · ↑ Springen · ↓ Blocken · A Schlag · S Tritt','lrudpk'],
[1993,'Korridor','Hol den goldenen Schlüssel und lauf zur türkis markierten Schleuse. Die roten Drohnen feuern, sobald ihr Balken voll ist. Orange Kisten liefern Munition, weiße Kreuze Energie.','↑ ↓ Laufen · ← → Drehen · Leertaste Feuern','ludrf'],
[1993,'Morgenrot','Tilda von der Nachtpost muss den Sonnenaufgang zustellen. Löse in jeder der fünf Gegenden ein Rätsel.','Dinge anklicken oder antippen · ← → Auswählen · Leertaste Benutzen','lrf'],
[1994,'Bubbles','Verbinde mindestens drei gleiche Kugeln. Alles ohne Halt fällt mit. Räume das Feld vor Ablauf der Zeit und bleib über der roten Linie. Nutze auch die Seitenwände!','← → Zielen · Leertaste Schießen · Oder ins Feld klicken oder tippen','lrf'],
[1994,'Arena','Du kämpfst in Türkis. Weiche der roten Spur seitlich aus und kontere sofort für Extraschaden. Gewinne durch K. o. oder führe nach 45 Sekunden.','→ Annähern · ← Zurück · ↑ ↓ Seitenschritt · A Schlag · S Tritt · Leertaste Block','lrudpkf'],
[1995,'Außenposten','Zerstöre das rote HQ und schütze dein eigenes. Die Raffinerie erhöht den Ertrag. Baue ein Werk für neue Panzer. Der Turm verteidigt deine Basis.','1–7 oder Schaltflächen · Tippe auf die Karte für einen Gruppenbefehl. Für Einzelbefehle zuerst einen Panzer antippen. Die Einheiten feuern selbstständig.','1234567'],
[1996,'Kobaltblau','Du spielst Weiß. Setze den Computer matt. Wähle deine Figur und dann eines der markierten Zielfelder.','Figur und Zielfeld antippen · Pfeile und Leertaste · 1–5 Gegner vor dem ersten Zug wählen','ludrf'],
[1997,'Siedlung','','1–3 Alle zu Holz, Stein oder Korn · 4 Arbeit verteilen · 5 Haus · 6 Mühle · H steht für Holz, S für Stein.','123456'],
[1997,'Fluchtfahrt','Fahre mit dem gelben Auto durch die türkisen Tore. Die Karte zeigt das nächste Ziel und die Verfolger in Rot. Beim dritten Zusammenstoß ist die Fahrt vorbei.','Pfeil antippen zum Losfahren. Die nächste Richtung vor der Kreuzung wählen. Leertaste für Turbo.','ludrf'],
[2003,'Küstenrennen','','↑ Gas halten · ↓ Bremsen · ↓ Bremsen · ← → Lenken','ludr'],
[2010,'Der Wanderer','Folge dem Wanderer. Wenn er sich niederlässt, klettere über die hellen Felskanten seines Schweifs bis zu den Vögeln. Nimm dir Zeit.','← → Gehen · Leertaste oder ↑ Springen · Für kurze Sprünge die Richtung früh loslassen.','lrf'],
[2015,'Bauwelt','','Feld antippen oder mit Pfeiltasten wählen. Leertaste setzt oder entfernt einen Würfel.','ludrf'],
[2016,'Go · Zug 37','Du setzt Schwarz. Umringe weiße Gruppen, um sie zu schlagen. Steine und umschlossene freie Punkte zählen. Weiß erhält 6,5 Punkte. Spiele tote Gruppen aus und passe zum Schluss. Zwei Pässe beenden die Partie.','Klick oder Pfeile und Leertaste · P passen · 1–5 Gegner vor dem ersten Zug wählen','ludrfx'],
[2023,'Aufwind','Fliege durch alle Ringe. Der gelbe Pfeil zeigt zum nächsten Tor. Ein Häkchen bedeutet, dass du auf Kurs bist. Halte die Höhe zwischen 0 und 312 Metern.','1–4 Ausstattung · Leertaste Start und Boost · ← → Steuern · ↑ Steigen · ↓ Sinken','ludrf'],
['Heute','Rückkehr','Wie 1972 spielst du links bis drei Punkte. Triff den Ball am Rand des Schlägers, um den Winkel zu ändern. Dein Gegner merkt sich deine Rückschläge.','↑ ↓ Schläger bewegen · Spiele durch die goldene Lücke.','ud']]
const tips=[
 'Kehre nach jedem Schlag in die Mitte zurück. So erreichst du beide Ecken schneller.',
 'Halte die Feuertaste gedrückt und räume zuerst die tiefsten Sonden ab.',
 'Wähle die nächste Richtung schon vor der Kreuzung. Beobachte vor allem die Kreuzungen mit den Patrouillen.',
 'Baue möglichst flach. Lass keine leeren Felder unter einem Stein.',
 'Springe erst kurz vor der Kante ab. Beobachte die Blumen, bevor du auf die nächste Insel wechselst.',
 'Blocke den Angriff und antworte sofort mit einem Schlag aus kurzer Distanz.',
 'Behalte die Munition im Blick. Nutze Wände als Deckung, bis die Drohne geschossen hat.',
 'Die Beschriftungen unter den Gegenständen sind ebenfalls anklickbar. „Tipp“ gibt einen Hinweis zur aktuellen Gegend.',
 'Ziele auf die Verbindung zur Decke. So fallen auch Kugeln anderer Farben mit herunter.',
 'Weiche der Angriffsspur zur Seite aus und geh direkt danach zum Konter über.',
 'Sichere zuerst dein Einkommen mit einer Raffinerie. Sammle mehrere Panzer für den Angriff auf das HQ.',
 'Ein Punkt zeigt ein freies Zielfeld, ein Rahmen einen möglichen Schlag. Bringe zuerst Springer und Läufer ins Spiel.',
 'Baue früh Häuser für mehr Arbeitskräfte. Wechsle nach dem Bau der Mühle auf Korn.',
 'Gib die Richtung vor der Kreuzung ein. Halte den Turbo für lange Geraden bereit.',
 'Lenke schon am Kurveneingang gegen. Lass bei dichtem Verkehr kurz das Gas los.',
 'Warte, bis der Wanderer ruht. Lass für kurze Sprünge die Richtung früh los.',
 'Plane den Weg von beiden Fahnen aus. Diagonal benachbarte Würfel verbinden sich nicht.',
 'Freie Nachbarpunkte oben, unten, links und rechts halten eine Gruppe am Leben. Verbinde bedrohte Steine und umschließe freie Flächen.',
 'Im Hangar wechseln ← und → Flügel und Motor. Starte mit ↑ oder der Leertaste. Spare den Boost für gerade Abschnitte.',
 'Wechsle die Höhe deiner Rückschläge, damit dein Gegner deine nächste Richtung schlechter vorhersagt.'
]
let data={best:[0,0,0,0,0],at:0,level:1},mode,game,tone,audio,on=false
try{Object.assign(data,JSON.parse(localStorage.getItem('zeitreise-v1')))}catch{}
const validLevel=n=>Number.isInteger(n)&&n>=1&&n<=5
if(!Array.isArray(data.best))data.best=[]
if(!Number.isInteger(data.at)||data.at<0||data.at>=data.best.length)data.at=0
if(!validLevel(data.level))data.level=1
if(!validLevel(data.room))data.room=1
// In der Ausgabe mit 16 Kapiteln lag das Finale direkt hinter Bauwelt.
if(data.best.length===16){
 data.best.splice(15,0,0)
 if(data.at===15)data.at=16
}
if(data.best.length>7&&data.best.length<18){
 data.best.splice(7,0,0)
 if(data.at>=7)data.at++
}
if(data.best.length>11&&data.best.length<19){
 data.best.splice(11,0,0)
 if(data.at>=11)data.at++
}
if(data.best.length===19){
 data.best.splice(17,0,0)
 if(data.at>=17)data.at++
}
if(data.at>=chapters.length)data.at=0
data.best=chapters.map((_,i)=>validLevel(data.best[i])?data.best[i]:0)
const held=new Set(),tap=new Set(),down=k=>held.has(k)||tap.has(k)
function beep(hz){
 if(!on||!audio)return
 const o=audio.createOscillator(),g=audio.createGain()
 o.type='square';o.frequency.value=hz;o.connect(g);g.connect(audio.destination)
 g.gain.value=.035;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.09)
 o.start();o.stop(audio.currentTime+.1)
}
$('#sound').onclick=()=>{audio??=new AudioContext();audio.resume();on=!on;$('#sound').textContent=on?'Ton an':'Ton aus';beep(540)}
function persist(){
 try{localStorage.setItem('zeitreise-v1',JSON.stringify(data));$('#save').textContent='Lokal gespeichert'}
 catch{$('#save').textContent='Nur für diese Sitzung'}
}
function select(i,l=i===7?data.room||1:1){
 game?.dispose?.()
 $('#tip').open=false
 if(i===7)data.room=l
 stopMorph()
 const from=data.at
 const old=i!==from&&!matchMedia('(prefers-reduced-motion: reduce)').matches?snapshot():null
 data.at=i;data.level=l;persist()
 const canvas=$('canvas'),scale=(i===11||i>=15)?2:1
 canvas.parentElement.classList.toggle('landscape',scale===2)
 if(canvas.width!==640*scale||from===18&&i!==18){
  canvas.width=640*scale;canvas.height=400*scale
  ctx.setTransform(scale,0,0,scale,0,0)
 }
 game=games[i](l);game.draw()
 canvas.setAttribute('aria-label',chapters[i][1]+' · Spielfeld')
 canvas.setAttribute('aria-describedby','keys')
 $('canvas').style.cursor=game.point?'crosshair':'default'
 setupPad(i,chapters[i][4])
 show('ready')
 if(old)morph(old,from,i)
}
function setupPad(i,controls){
 $('#pad').replaceChildren()
 $('#pad').classList.toggle('orders',!!game.command)
 for(const k of controls){
  const b=document.createElement('button')
  if(game.command){
   b.textContent=k+' · '+game.orders[k-1]
   b.onclick=()=>{startRound();if(mode==='play')game.command(+k)}
   $('#pad').append(b)
   continue
  }
  b.textContent=({p:'Schlag',k:'Tritt',l:'←',r:'→',u:'↑',d:'↓',f:['','Feuer','','Fall','Sprung','','Feuer','Aktion','Schuss'][i]})[k]
  if(i===5&&k==='d')b.textContent='Block'
  if(i===11&&k==='f')b.textContent='Zug'
  if(i===9&&k==='f')b.textContent='Block'
  if(i===13&&k==='f')b.textContent='Turbo'
  if(i===15&&k==='f')b.textContent=game.view?'Fertig':'Sprung'
  if(i===17&&k==='f')b.textContent='Setzen'
  if(k==='x')b.textContent='Pass'
  if(i===18&&k==='f')b.textContent='Start / Boost'
  if(i===16&&k==='f')b.textContent='Bauen'
  const direction={l:'Links',r:'Rechts',u:'Oben',d:'Unten'}
  if(direction[k]&&b.textContent.length===1)b.setAttribute('aria-label',direction[k])
  b.onpointerdown=e=>{b.classList.add('active');startRound();if(mode==='play'){b.setPointerCapture(e.pointerId);held.add(k);tap.add(k==='x'?'pass':k)}}
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{held.delete(k);b.classList.remove('active')}
  $('#pad').append(b)
 }
}
function pointAtField(e){
 if(!game.point||mode==='pause'||mode==='won'||!e.isPrimary)return
 const rect=e.currentTarget.getBoundingClientRect()
 const y=(e.clientY-rect.top)*400/rect.height
 const shoot=e.type==='pointerdown'&&e.button===0
 if((!game.command&&!game.fullCanvas&&y>=354)||(!shoot&&e.pointerType!=='mouse'))return
 if(shoot)startRound()
 if(mode==='play'||mode==='ready'){
  game.point((e.clientX-rect.left)*640/rect.width,y,shoot)
  if(mode!=='play')game.draw()
 }
}
$('canvas').onpointermove=$('canvas').onpointerdown=pointAtField
function startRound(){
 stopMorph()
 if(mode==='lost'){game.dispose?.();game=games[data.at](data.level)}
 if(mode==='ready'||mode==='lost')show('play')
}
function finish(win){
 if(mode!=='play')return
 if(win){data.best[data.at]=Math.max(data.level,data.best[data.at]);persist()}
 if(!game.quiet)beep(win?880:95)
 show(win?'won':'lost')
}
function centerYear(){
 const bar=$('nav'),current=bar.children[data.at]
 bar.scrollLeft=current.offsetLeft-(bar.clientWidth-current.offsetWidth)/2
}
function scrollTimeline(dir){
 const nav=$('nav')
 nav.scrollBy({left:dir*Math.max(128,nav.clientWidth*.8),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
}
$('#earlier').onclick=()=>scrollTimeline(-1)
$('#later').onclick=()=>scrollTimeline(1)
window.addEventListener('resize',centerYear)
function show(m){
 mode=m;held.clear();tap.clear()
 if(m!=='play')for(const button of document.querySelectorAll('#pad .active'))button.classList.remove('active')
 const {at:i,level:l,best}=data,[year,title,goal,keys]=chapters[i]
 $('nav').replaceChildren(...chapters.map(([y,name],j)=>{
  const b=document.createElement('button')
  const year=document.createElement('strong'),caption=document.createElement('span'),steps=document.createElement('div')
  year.textContent=y+(best[j]?' ✓':'')
  caption.textContent=name
  steps.className='steps'
  const value=j===7&&!best[j]?data.room-1:best[j]
  for(let n=0;n<5;n++){
   const mark=document.createElement('em')
   if(n<value)mark.className='passed'
   steps.append(mark)
  }
  b.title=y+' · '+name+' · '+(j===7?'Gegenden gelöst ':'Höchste Stufe ')+value+' von 5'
  b.setAttribute('aria-label',b.title)
  b.append(year,caption,steps)
  if(j===i){b.className='current';b.setAttribute('aria-current','true')}
  b.onclick=()=>select(j);return b
 }))
 centerYear()
 $('#meta').textContent=year+(i===7?' / Gegend ':' / Stufe ')+l+' von 5'
 $('h2').textContent=title
 $('#era h3').textContent=year+' · '+epochen[i][0]
 $('#era div').textContent=epochen[i][1]
 const solved=best.filter(Boolean).length
 const complete=solved===chapters.length
 $('#total').textContent=solved+' / '+chapters.length+' geschafft'
 $('progress').max=chapters.length
 $('progress').value=solved
 $('#record').textContent=best[i]?'Bestwert '+best[i]+'/5':i===7?'Gegend '+l+'/5':'Noch offen'
 $('#tip div').textContent=tips[i]
 $('#tip').hidden=m==='won'
 $('#status').textContent=({ready:'',play:'',pause:'Pause',won:complete?'Reise geschafft!':'Runde geschafft!',lost:game.result||'Runde verloren'})[m]
 const next=chapters[i+1]?.slice(0,2).join(' · ')
 $('p').textContent=m==='won'?(complete?'Du hast alle '+chapters.length+' Kapitel geschafft!':i===7?'Die Sonne ist aufgegangen! Weiter zu Bubbles oder noch einmal von vorn?':!next?'Wähle oben ein Jahr ohne Häkchen oder spiele hier weiter.':'Weiter zu '+next+' oder hier die nächste Herausforderung wagen?'):game.goal||goal
 if(m!=='won'&&i===1)$('p').textContent=goal.replace('{anzahl}',10+2*l)+(l>=3?' Goldene Schüsse zielen auf deine Position. Bleib in Bewegung!':'')
 if(m!=='won'&&i===2)$('p').textContent+=l<=2?' Dein Schild schützt bei der ersten Berührung für 1,5 Sekunden.':' Ab Stufe 3 fährst du ohne Schild.'
 if(m!=='won'&&i===4)$('p').textContent='Springe über die grantigen Blumen zum Leuchtfeuer. Türkise Pfeile markieren bewegliche Inseln.'+(l>=2?' Die Blumen strecken sich nach dir!':'')
 if(game.view&&m!=='won')$('#tip div').textContent='Ziehe den Blick nach unten, um den Rand der Plattform zu sehen. Du kannst nicht herunterfallen.'
 $('#keys').textContent=(game.view?'← → Drehen · ↑ ↓ Gehen · Ziehen zum Umsehen · Leertaste Fertig':keys)+(m==='play'||m==='pause'?' · Esc Pause / Weiter':'')
 if(m==='ready'||m==='lost')$('#keys').textContent+=' · '+(m==='lost'?'Neustart':'Start')+' per Tastendruck oder oben das Jahr wechseln.'
 const actions={
 ready:[['Runde starten ▶',startRound]],
 play:[['Pause  Ⅱ',()=>show('pause')],game.view&&['Aussicht beenden',()=>finish(true)]],
 pause:[['Weiter ▶',()=>show('play')],[i===7?'Gegend neu starten':'Neu beginnen',()=>select(i,l)]],
 lost:[['Erneut versuchen',startRound]],
 won:[next?['Weiter zu '+next+' →',()=>select(i+1)]:['Zurück nach 1972',()=>select(0)],l<5&&['Schwerer · Stufe '+(l+1),()=>select(i,l+1)],i===7?['Von vorn',()=>select(i,1)]:['Noch einmal',()=>select(i,l)]]
 }[m].filter(Boolean)
 ;['primary','second','third'].forEach((id,j)=>{
  const b=$('#'+id);b.hidden=!actions[j]
  if(actions[j])[b.textContent,b.onclick]=actions[j]
 })
}
const keys={KeyA:'p',KeyS:'k',ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',Space:'f'}
window.onkeydown=e=>{
 if(e.target.matches?.("summary")&&["Space","Enter"].includes(e.code))return
 if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
 if((mode==='ready'||mode==='lost')&&!e.repeat){
  if((e.key==='Enter'||e.code==='Space')&&e.target.closest?.('button,summary'))return
  if(keys[e.code]||e.key==='Enter'||e.key.length===1){
   e.preventDefault()
   startRound()
  }
 }
 if(e.code==='Escape'&&!e.repeat&&['play','pause'].includes(mode))show(mode==='play'?'pause':'play')
 if(data.at===17&&e.code==='KeyP'&&!e.repeat&&mode==='play')tap.add('pass')
 const k=(game.command||data.at===18||data.at===17||data.at===11)&&/^[1-7]$/.test(e.key)?e.key:keys[e.code];if(!k||mode!=='play')return
 e.preventDefault();if(!e.repeat){held.add(k);tap.add(k)}
}
window.onkeyup=e=>held.delete(keys[e.code]||e.key)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')show('pause')})
window.onblur=()=>{if(mode==='play')show('pause')}
let last=0,acc=0
function frame(now){
 acc+=Math.min(100,now-last);last=now
 let redraw=false
 while(acc>=1000/60){
  if(mode==='play'){game.tick();tap.clear();redraw=true}else game.animate?.(mode)
  acc-=1000/60
 }
 if(redraw)game.draw()
 requestAnimationFrame(frame)
}
select(data.at,data.level);requestAnimationFrame(frame)
