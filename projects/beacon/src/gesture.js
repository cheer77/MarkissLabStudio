function paint(c,f){
 const S=(a,b)=>{let t=Math.max(0,Math.min(1,(f-a)/(b-a)));return t*t*t*(10+t*(-15+6*t))}
 const u=S(14,45)-S(63,84)+S(91,108)-S(125,149)
 const prep=S(2,13)-S(13,25)
 const lag=Math.sin(f*.14)*2+6*(S(39,46)-S(46,56)+S(102,110)-S(110,119))
 const x=482+434*u-20*prep+lag,y=669+17*u-31*Math.sin(u*Math.PI)+4*Math.cos(f*.11)
 const a=-.041+.175*(1-S(13,42)+S(65,86)-S(91,106)+S(128,149))-.085*Math.sin(Math.PI*u)+.054*prep+.018*Math.sin(.15*f)
 const ink='#170f16'
 function shape(d,fill,stroke=ink,w=2){
 const p=new Path2D(d)
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
 return p
 }
 function line(d,col,w=1.5){shape(d,null,col,w)}
 function oval(x,y,w,h,col){
 c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
 }
 function glow(x,y,r,col){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ff912000')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 c.drawImage(plate,0,0)
 const cover=Math.min(1,Math.max(0,(x+471-1038)/120))
 c.save()
 c.beginPath();c.rect(0,799,1672,142);c.clip()
 c.filter='blur(23px)'
 oval(x+67,852,337,47,'rgba(9,8,17,'+(.31+.38*cover)+')')
 oval(1112,895,112,83,'rgba(18,9,20,'+(.35*cover)+')')
 c.restore()
 glow(1097,675,241,'rgba(255,154,36,'+(.14*(1-cover))+')')
 c.save()
 c.translate(x,y);c.rotate(a)
 // Cuff and sleeve overlap at the wrist. The lower contour stays over the sill.
 const elbow=317-x
 const coat=c.createLinearGradient(0,-95,0,135)
 coat.addColorStop(0,'#e69532');coat.addColorStop(.24,'#93551e');coat.addColorStop(.64,'#60351c');coat.addColorStop(1,'#201621')
 const sleeve='M -44 -86 Q -90 -128 -144 -91 Q '+(elbow+74)+' -103 '+elbow+' -110 L '+(elbow-44)+' -153 Q '+(elbow-102)+' -188 '+(elbow-123)+' -98 Q '+(elbow-147)+' 27 '+(elbow-106)+' 97 Q '+(elbow-48)+' 136 '+(elbow+28)+' 119 L -102 119 L -41 99Z'
 c.save();c.clip(shape(sleeve,coat,ink,4))
 shape('M-122 -90 Q-199 -21 -161 79 L-202 126 L-185 41 L-211 -10 L-156 -72 L-244 -102Z','#301b17',null)
 shape('M-285 -111 L-321 -50 L-284 -9 L-311 -74 L-224 -97 L-351 -102 L-416 -38Z','#382120',null)
 shape('M-780 23 L-495 87 L-417 42 L-347 106 L-204 73 L-249 104 L-72 88 L-90 171 L-780 171Z','#29191abe',null)
 for(let j=0;j<4;j++)line('M '+(elbow-104+j*20)+' -79 q 11 31 54 43','#492819',2)
 for(let i=0;i<5;i++)line('M '+(-253-i*79)+' -94 q -42 29 -15 64','#2d1414a0',2)
 for(let i=0;i<145;i++){
 let X=-i*67%724,Y=(i*127)%213-99
 oval(X,Y,1.8,3.8,'#25161a99');oval(X+.6,Y+1,1,1.4,'#ffcc6d99')
 }
 c.restore()
 const grad=c.createLinearGradient(0,-122,0,114)
 ;['#ed9551','#a95936','#673324','#472225','#35202a'].forEach((col,i)=>grad.addColorStop(i/4,col))
 // Dorsal view, thumb tucked above index. Four individually drawn phalange chains.
 let hand=shape('M-92 -61 L22 -67 Q65 -72 103 -102 L155 -134 Q179 -156 211 -145 L264 -128 Q286 -119 274 -103 L357 -102 Q395 -98 422 -92 Q450 -86 444 -67 Q442 -57 425 -52 L469 -45 Q497 -41 491 -21 Q489 -6 459 -2 L445 0 Q473 5 463 26 Q460 38 438 40 L376 48 Q400 56 391 74 Q386 85 357 87 L269 98 L211 107 Q169 112 112 95 Q53 79 11 76 L-99 72Z',grad,ink,3)
 c.save();c.clip(hand)
 const warmth=c.createRadialGradient(1098-x,-13,15,1098-x,-13,309)
 warmth.addColorStop(0,'#fc542240');warmth.addColorStop(1,'#ff480000')
 c.fillStyle=warmth;c.fillRect(-110,-180,630,330)
 shape('M22 -65 Q116 -92 186 -149 L300 -130 L310 -101 L225 -96 L175 -80 L93 -50Z','#783120',null)
 shape('M-90 45 Q59 41 102 48 L187 21 L270 36 L212 38 L158 72 L228 61 L410 68 L404 117 L-103 119Z','#2317226e',null)
 for(const d of ['M425 -52 Q322 -54 224 -48 L154 -28','M445 0 L349 2 L296 -2 L232 4 L189 1','M376 48 L305 49 L245 55 L202 49','M290 -103 L225 -102 Q179 -91 171 -70']){
 line(d,'#371815',2.4)
 }
 for(const [X,Y,w] of [[438,-74,36],[484,-24,39],[457,20,36],[386,68,31]]){
 c.save();c.translate(X,Y)
 shape('M0 -5 Q-11 -16 -'+w+' -11 Q-'+(w+7)+' 0 -'+w+' 11 Q-9 13 0 6Z','#c0745399','#58261f',1.4)
 line('M-4 -5 Q-14 -10 -27 -8','#ffc681ac',2)
 for(let j of [61,121]){
 line('M-'+j+' -13 q-8 9 -3 20 m-4 -14 l-2 7','#461e1cbb',1.4)
 line('M-'+(j-3)+' -9 l-2 5','#fa9b5980',1)
 }
 c.restore()
 }
 for(let i=0;i<4;i++){
 let Y=-73+48*i
 line('M 22 '+Y*.36+' Q 131 '+Y*.55+' 204 '+Y,'#30162088',4)
 line('M 74 '+(Y*.49-4)+' L 194 '+(Y-3),'#ea946738',3)
 line('M 191 '+(Y-10)+' q 14 -8 28 1','#f4975d77',2)
 }
 let rim=c.createRadialGradient(1098-x,-5,40,1098-x,-5,310)
 rim.addColorStop(0,'#fff7b5');rim.addColorStop(.42,'#ffb74a');rim.addColorStop(1,'#e26f3410')
 c.strokeStyle=rim;c.lineWidth=8;c.stroke(hand)
 c.lineWidth=25;c.globalAlpha=.12;c.stroke(hand);c.globalAlpha=1
 line('M75 -84 L176 -145 L209 -143 L260 -127 M302 -99 L359 -98 L416 -89','#ffd28b',3)
 for(let j=0;j<3900;j++)oval((j*91.13)%620-110,(j*71.37)%264-150,.87,.79,'#160d1417')
 c.restore()
 shape('M-134 -87 Q-80 -113 -34 -92 L-11 -78 Q-36 -14 -18 84 L-37 108 L-117 121 Q-155 43 -134 -87',coat,ink,3)
 line('M-44 -92 Q-69 7 -45 104 M-54 -92 Q-79 7 -55 104','#301917',2)
 line('M-130 -86 Q-82 -107 -41 -90','#ffbd5b',3)
 oval(-84,41,17,19,ink);oval(-84,40,13,14,'#5e3b2a');oval(-87,32,7,3,'#b98547')
 c.restore()
 for(let i=0;i<54;i++){
 let X=(i*239+f*3)%1690,Y=(i*537+f*(24+i%11))%970
 line('M'+X+' '+Y+' l2 22','#a5d6ff29',1.3)
 }
 for(let i=0;i<11;i++){
 const u=((f+i*19)%33)/33
 c.beginPath();c.ellipse(190+i*123,860+i%3*13,23*u,4*u,0,0,7);c.strokeStyle='rgba(170,207,230,'+.38*(1-u)+')';c.stroke()
 }
}
