// Nachtpost durch fünf Gegenden. Die Kulisse wird einmal pro Ort gemalt.
games.push(function morgenrot(level){
 const rooms=[
  ['Hexenpost','Magnet','Brunnen','Postamt','Der Schlüssel liegt im Brunnen. Er ist aus Eisen.','Hol den Magneten vom Zaun und angle den Schlüssel.','Post für den Morgen! Leider schläft er noch.'],
  ['Pilzchor','Bass','Sopran','Tenor','Sing vom tiefsten zum höchsten Ton. Größe zählt!','Groß, mittel, klein – der Chor wartet auf dich.','Zugabe? Lieber nicht. Der Wald ist jetzt wach.'],
  ['Nebelschleuse','Westventil','Mitte','Ostventil','Öffne nur die äußeren Rohre. Blau heißt offen.','Dreh jedes Rad einmal. Die Mitte muss dunkel sein.','Der Nebel zieht ab. Ganz ohne Kündigungsfrist.'],
  ['Teeküche','Glut','Kessel','Quellwasser','Erst den Durst löschen, dann einheizen und rühren.','Wasser in den Kessel, Glut darunter, dann umrühren.','Ein Wecktee! Stark genug für einen Himmelskörper.'],
  ['Sternwarte','Stunde −','Glocke','Stunde +','Wecke die Sonne zwei Stunden vor acht.','Stelle sechs Uhr ein und läute die Glocke.','Zugestellt! Und wer bringt mich jetzt ins Bett?']
 ]
 const [title,...words]=rooms[level-1],xs=[49,166,265]
 let time=0,focus=-1,msg=words[3],stage=0,delay=0,hour=3,valves=[false,true,false]
 function act(i){
  if(delay||i<0)return
  if(i===3){msg=words[4];return}
  beep([220,660,440][i])
  function solve(){delay=145;msg=words[5];beep(880)}
  if(level===3){
   valves[i]=!valves[i]
   if(valves[0]&&!valves[1]&&valves[2])solve()
   else msg=words[3]
  }else if(level===5){
   if(i!==1){hour=(hour+(i?0:10))%12+1;msg=words[3]}
   else if(hour===6)solve()
   else msg='Die Sonne murmelt „Noch fünf Minuten …“'
  }else{
   const order={1:[0,1,2],2:[0,2,1],4:[2,0,1]}[level]
   if(i===order[stage]){
    if(++stage===3)solve()
    else msg={
     1:['Magnet am Seil. Was könnte ich damit angeln?','Der Schlüssel! Jetzt ab ins Postamt.'],
     2:['Brumm! Jetzt etwas höher …','Fast! Wer piepst am höchsten?'],
     4:['Wasser im Kessel. Noch ziemlich kalt.','Es brodelt! Jetzt im Kessel rühren.']
    }[level][stage-1]
   }else if(level===2){stage=0;msg='Schief! Noch mal vom tiefsten Ton an.'}
   else msg=level===1&&i===2?'Verschlossen. Wer versenkt denn einen Schlüssel?':words[3]
  }
 }
 const scene=document.createElement('canvas')
 scene.width=320;scene.height=148
 const g=scene.getContext('2d')
 let seed=level*113
 function rand(n){seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647)}
 const dark='#15152f',wood='#71394a',light='#e48454',cream='#ffdf90'
 function paint(c){
  const b=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
  function oval(x,y,w,h,color){
   for(let j=-h;j<=h;j++){
    const r=Math.round(w*Math.sqrt(1-j*j/(h*h)))
    b(x-r,y+j,r*2+1,1,color)
   }
  }
  function glow(x,y,r,color){
   const grad=c.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,color);grad.addColorStop(1,'transparent')
   b(x-r,y-r,2*r,2*r,grad)
  }
  return {b,oval,glow}
 }
 function landscape(){
  const {b,oval,glow}=paint(g)
  const [sky,haze,far,near,grass]=[
   ['#251c53','#fe977f','#704576','#35345d','#21605b'],
   ['#082646','#60ecbd','#247485','#154159','#207061'],
   ['#302143','#df7956','#804052','#40283e','#524054'],
   ['#522041','#feb358','#bc5347','#672e49','#773f46'],
   ['#171547','#b470bf','#634487','#362958','#41406d']
  ][level-1]
  const grad=g.createLinearGradient(0,0,0,100)
  grad.addColorStop(0,sky);grad.addColorStop(1,haze);b(0,0,320,148,grad)
  for(let i=0;i<95;i++)b(rand(320),rand(68),1,1,cream)
  glow(125,37,48,'#ffb866aa');oval(125,37,14,14,'#fff2bd')
  for(let k=0;k<2;k++){
   for(let x=0;x<320;x++){
    const y=65+k*20+Math.floor(10*Math.sin(x/22+k)+6*Math.sin(x/9))+rand(4)
    b(x,y,1,60,k?near:far)
    if(rand(9)===0)for(let j=0;j<20;j++)b(x-j/4,y-17+j,1+(j>>1),1,k?near:far)
   }
  }
  for(const x of [88,97,105,194,204,217]){
   const y=47+rand(25)
   b(x,y,10,46,near)
   for(let j=0;j<17;j++)b(x+5-j*.42,y-16+j,1+Math.floor(j*.84),1,dark)
   for(let j=0;j<3;j++)b(x+4,y+3+j*8,2,4,cream)
  }
  b(0,110,320,40,grass)
  for(let x=0;x<320;x++)b(x,107-rand(6),1,12,grass)
  for(let i=0;i<700;i++)b(rand(320),109+rand(39),1+rand(6),1,[dark,near,far][rand(3)])
  for(let j=0;j<23;j++){
   const x=137-j*6
   b(x,108+j,12+j*13,1,far)
   for(let i=0;i<7;i++)b(x+rand(12+j*13),108+j,rand(7),1,near)
  }
  if(level<=2){
   for(const x of [6,28,305,317]){
    for(let j=0;j<120;j++){
     let u=x+8*Math.sin(j/26+x)
     b(u-9,j,19,1,dark);b(u+3,j,4,1,wood)
    }
    for(let i=0;i<100;i++){
     const u=x+rand(88)-44,y=rand(44)-12
     oval(u,y,15,9,dark);oval(u,y-5,13,7,grass)
    }
   }
  }
  if(level===1){
   b(226,66,79,49,wood);b(229,67,72,43,'#bc6650')
   for(let j=0;j<6;j++)b(229,70+j*7,72,2,wood)
   b(285,24,10,34,wood);b(283,23,14,4,light)
   for(let j=0;j<54;j++){
    const x=265-j*.99+Math.sin(j/12)*7
    b(x,17+j,j*2+1,1,dark)
    if(j%6<5)for(let k=1;k<j*2;k+=6)b(x+k,17+j,5,1,j%6===0?light:k<j?'#bd4153':'#862e50')
   }
   for(const x of [240,290,265]){
    const y=x===265?49:86
    glow(x,y,24,'#ff9922');oval(x,y,7,8,wood);oval(x,y,5,6,gold)
    b(x-5,y,11,1,wood);b(x,y-6,1,13,wood)
   }
   oval(265,89,13,15,dark);b(252,89,27,26,dark)
   for(let i=0;i<5;i++)b(254+i*5,88,4,25,wood)
   b(274,100,2,3,gold)
   for(let x=20;x<80;x+=12)b(x,87+rand(7),6,26,wood)
   b(18,96,66,4,light)
   for(let x of [147,182])b(x,66,5,45,wood)
   for(let j=0;j<18;j++)b(166-j*1.5,53+j,1+j*3,1,j%4?wood:light)
   b(165,70,2,27,cream)
   for(let j=0;j<4;j++)for(let k=0;k<5;k++)b(143+k*9,94+j*5,8,4,j?'#82718a':'#cfa997')
   oval(165,94,22,4,dark)
  }
  if(level===3||level===4){
   for(let x=0;x<320;x+=24){
    b(x,0,23,9,wood);b(x,10,23,4,near)
   }
   for(let x of [0,78,214,300])for(let y=0;y<110;y+=9)b(x,y,15,8,near)
   if(level===3)for(let x of xs){
    b(x-11,0,22,114,dark);b(x-9,0,18,114,wood);b(x-6,0,3,114,light)
    for(let y=18;y<100;y+=31)b(x-13,y,26,4,light)
   }
   else b(12,112,296,7,light)
  }
  for(let x of xs)oval(x,115,23,3,dark)
  for(let i=0;i<130;i++){
   let x=rand(320),y=144+rand(10)-Math.floor(Math.abs(x-160)/10)
   oval(x,y,7,5,dark);b(x,y-6,3,2,i%5?grass:light)
  }
 }
 landscape()
 function draw(){
  ctx.save();ctx.scale(2,2);ctx.drawImage(scene,0,0)
  const {b,oval,glow}=paint(ctx)
  const bob=Math.round(Math.sin(time/14))
  if(level===1){
   if(!stage){
    glow(49,87,20,'#ffb15699')
    oval(49,92,10,9,pink);oval(49,92,5,4,dark)
    b(39,81,21,11,dark)
    for(let x of [39,54]){b(x,80,6,13,pink);b(x,80,6,5,white)}
   }else if(stage>=2){b(252,87,26,28,gold);glow(265,95,36,'#ffb134')}
  }
  xs.forEach((x,i)=>{
   if(level===2){
    let h=[47,17,31][i],y=111-h+bob
    const cap=[pink,gold,mint][i]
    glow(x,y,38,cap+'88')
    oval(x,112-h/2,9,h/2+3,cream)
    oval(x,y,23,14,cap);oval(x,y+5,23,6,wood)
    for(let a of [-12,0,12])oval(x+a,y-6,3,2,white)
    for(let a of [-4,3])b(x+a,y+10,2,3,dark)
    if([0,2,1].indexOf(i)<stage)label('♪',x,y-19,cream,14)
   }
   if(level===3){
    b(x-6,22,12,35,valves[i]?mint:dark)
    oval(x,89,18,18,light);oval(x,89,15,15,dark)
    b(x-16,87,33,5,wood);b(x-2,73,5,33,wood)
    oval(x,89,6,6,valves[i]?mint:cream)
   }
   if(level===5){
    b(x-18,98,36,17,wood);b(x-21,96,42,4,light)
    oval(x,79,20,20,cream);oval(x,79,18,18,dark)
    if(i===1){
     oval(x,77,9,10,gold);b(x-12,84,25,3,light);oval(x,89,2,2,gold)
     label(hour+' Uhr',x,48,white,13)
    }else label(i?'+' : '−',x,86,cream,22)
   }
  })
  if(level===4){
   const x=stage>=2?166:49
   glow(x,95,35,'#ff7111')
   for(let j=0;j<20;j++)oval(x+Math.round(Math.sin(j*4)*10),100-j+bob,12-j/2,6,j<10?gold:light)
   oval(166,89,26,20,dark);oval(166,79,28,7,wood);oval(166,78,25,4,stage?mint:dark)
   oval(265,99,15,14,'#4095cb');b(258,75,14,25,'#4095cb');b(256,74,18,4,cream);b(257,92,4,10,mint)
  }
  if(delay&&level===5){
   const p=1-delay/145
   glow(125,75-38*p,130*p+1,'#ffbd40');oval(125,Math.round(75-38*p),16,16,'#fffada')
   b(0,0,320,148,'rgba(255,154,42,'+p*.32+')')
  }
  // Tilda mit Federhut und Posttasche
  oval(106,125,13,3,dark)
  b(100,119,5,6,wood);b(109,119,6,6,wood)
  ctx.save();ctx.translate(105,103+bob)
  for(let j=0;j<15;j++){b(-5-j/2,3+j,12+j,1,dark);b(-3-j/2,3+j,9+j,1,j<12?'#159f99':mint)}
  b(-7,-8,15,13,wood);b(-3,-8,12,11,'#ffbf86');b(5,-5,2,4,dark)
  b(-10,3,18,3,gold);b(-15,5,12,2,light)
  for(let j=0;j<14;j++)b(-10+j*.24,-23+j,2+j,1,'#ad3257')
  b(-13,-11,25,3,pink);b(-7,-14,11,3,gold)
  for(let j=0;j<10;j++)b(3+j,-13-j,4,2,mint)
  b(-10,10,10,8,wood);b(-9,10,8,4,light);b(-6,13,2,2,gold)
  ctx.restore()
  for(let j=0;j<26;j++){
   let x=(j*73+time/10)%320,y=61+Math.sin(j*12+time/40)*49
   glow(x,y,4,'#ffed7477');b(x,y,1,1,cream)
  }
  ctx.restore()
  box(0,296,640,104,dark);box(0,296,640,2,light)
  words.slice(0,3).forEach((name,i)=>{
   const x=xs[i]*2
   box(x-72,256,144,31,focus===i?gold:'#19132de8')
   label(name,x,278,focus===i?dark:cream,17)
  })
  label(title.toUpperCase(),119,326,gold,18)
  const status=['', ['Leere Tasche','Magnet am Seil','Schlüssel','Post geöffnet'][stage],
    stage+' / 3 Töne',valves.filter(Boolean).length+' offen',['Leerer Kessel','Kaltes Wasser','Heißer Tee','Wecktee'][stage],hour+' Uhr'][level]
  label(status,362,326,mint,17)
  box(509,304,119,31,focus===3?gold:wood);label('Tipp ?',568,326,focus===3?dark:white,17)
  const lines=msg.match(/.{1,55}(?:\s|$)/g)
  lines.forEach((s,i)=>label(s.trim(),320,lines.length===1?371:358+23*i,white,18))
 }
 return {fullCanvas:true,draw,
  point(x,y,click){
   focus=y>=300?(x>=500&&y<343?3:-1):y>=40?xs.findIndex(u=>Math.abs(u*2-x)<88):-1
   $('canvas').style.cursor=focus>=0?'pointer':'default'
   if(click)act(focus)
  },
  tick(){
   if(delay){
    if(!--delay){
     if(level===5){delay=1;finish(true)}
     else{select(7,level+1);startRound()}
    }
    return
   }
   time++
   if(tap.has('r'))focus=(focus+1)%4
   if(tap.has('l'))focus=focus<1?3:focus-1
   if(tap.has('f'))act(focus<0?0:focus)
  }}
})
