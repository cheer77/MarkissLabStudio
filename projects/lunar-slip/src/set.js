const clamp=x=>Math.max(0,Math.min(1,x))
const ramp=(t,a,b)=>clamp((t-a)/(b-a))
function ellipse(c,x,y,w,h,color,line=0){
 c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2)
 if(line){c.lineWidth=line;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function gradient(c,a,b,...colors){
 const g=c.createLinearGradient(0,a,0,b)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function glow(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 ellipse(c,x,y,r,r,g)
}
function moonMap(){
 const map=document.createElement('canvas');map.width=map.height=640
 const c=map.getContext('2d')
 c.translate(320,320)
 ellipse(c,0,0,311,311,'#86eaff');c.clip()
 const g=c.createRadialGradient(-130,-148,6,-65,-92,390)
 ;['#edffff','#93ecfc','#4caecd','#1a517d','#3294b7'].forEach((a,i)=>g.addColorStop(i/4,a))
 c.fillStyle=g;c.fillRect(-320,-320,640,640)
 let seed=73
 function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
 for(const [x,y,r] of [[-110,-64,108],[47,-126,69],[125,-60,62],[92,55,43],[-90,66,35],[-215,15,65],[195,-182,40]]){
  glow(c,x,y,r*1.35,'#0b537ebd')
  for(let i=0;i<60;i++){
   const a=random()*6.28,d=random()*r
   ellipse(c,x+d*Math.cos(a),y+d*Math.sin(a),r*random()*.44,r*random()*.48,'#18517b11')
  }
 }
 for(let i=0;i<460;i++){
  const x=random()*620-310,y=random()*620-310,r=1+random()**5*23
  const w=Math.max(.24,Math.sqrt(Math.max(0,1-(x*x+y*y)/98000)))*r
  ellipse(c,x,y+2,w,r,'#cfffff50');ellipse(c,x,y,w,r,'#11457266')
  ellipse(c,x+1,y+2,w*.85,r*.8,'#a3f6ff42')
 }
 for(let y=-310;y<310;y+=6)c.fillRect(-320,y,640,1)
 ellipse(c,0,0,308,308,'#ceffff',5)
 return map
}
const map=moonMap()
export function bench(c,t,button,press){
 const light=1-ramp(t,2.82,3.04),power=1-ramp(t,2,2.11)
 c.save()
 c.fillStyle=gradient(c,822,1070,'#556380','#27344f','#162038');c.fillRect(-500,822,3100,500)
 c.fillStyle='#8ba3bf';c.fillRect(-500,822,3100,4)
 for(let i=-1;i<6;i++){
  c.beginPath();c.moveTo(i*430,828);c.lineTo(i*550-300,1250);c.lineWidth=3;c.strokeStyle='#121b3855';c.stroke()
 }
 c.fillStyle=gradient(c,998,1120,'#9bafd0','#333d60','#141932','#212b4a');c.fillRect(-500,998,3100,280)
 c.fillStyle='#80e5ee';c.fillRect(-500,1024,3100,3)
 c.save();c.translate(1520,873)
 ellipse(c,10,19,284,54,'#111831ae')
 for(const [y,w,col] of [[0,242,'#0c1024'],[-8,240,'#455477'],[-22,240,'#141b35'],[-34,240,'#526789'],[-41,228,'#a0b9cf'],[-44,218,'#223253'],[-45,181,'#091830']])
  ellipse(c,0,y,w,w*.187,col)
 ellipse(c,0,-46,166,29,light?'#74ffff':'#38536c',5)
 for(let x=-144;x<=144;x+=36){c.fillStyle=light?'#72faff':'#334967';c.fillRect(x,-1-x*x*.00043,19,5)}
 if(light){
  c.globalAlpha=light
  glow(c,0,-40,321,'#1cfbff65')
  c.fillStyle=gradient(c,-483,-42,'#26caff06','#20e4ff26','#83ffff92')
  c.beginPath();c.moveTo(-143,-48);c.lineTo(-244,-490);c.lineTo(244,-490);c.lineTo(143,-48);c.fill()
  for(let i=0;i<4;i++){const k=((i/4+t*.6)%1+1)%1;c.globalAlpha=(1-k)*light;ellipse(c,0,-46-184*k,142+40*k,24,'#99fcff',2)}
 }
 c.restore()
 const vanish=ramp(t,2.77,3.03),flash=Math.sin(vanish*Math.PI)
 c.save();c.translate(1520,379+Math.sin(t*3)*9)
 if(vanish<1){
  glow(c,0,0,394,'#42dfff8c')
  c.save();c.scale(1+flash*.14-vanish**6,Math.max(.008,(1-vanish)**2))
  c.shadowBlur=42;c.shadowColor='#69ffff';c.rotate(t*.087)
  c.drawImage(map,-234,-234,468,468);c.restore()
  c.globalAlpha=.72*(1-vanish)
  c.rotate(-.27)
  ellipse(c,0,0,293,76,'#b1fdff',2)
  ellipse(c,293*Math.cos(t*2),76*Math.sin(t*2),7,7,'#fff')
 }
 c.restore()
 const burst=ramp(t,2.91,3.58)
 if(burst>0&&burst<1){
  c.save();c.translate(1520,382);c.globalAlpha=(1-burst)**2
  glow(c,0,0,312,'#baffffff')
  for(let i=0;i<43;i++){
   const a=i*2.4,r=(1-(1-burst)**3)*(135+i%7*34)
   ellipse(c,Math.cos(a)*r,Math.sin(a)*r*.69,3+i%4,3,'#cfffff')
  }
  c.restore()
 }
 // Cap travels vertically between the fixed bezel and the paw.
 c.translate(button,904);c.shadowBlur=0
 ellipse(c,0,5,162,36,'#10142c9e')
 for(const [y,r,col] of [[-3,135,'#111427'],[-14,135,'#4e5471'],[-30,135,'#96a4bd'],[-36,132,'#424961'],[-39,114,'#111429']])ellipse(c,0,y,r,r*.244,col)
 for(let i=-2;i<=2;i++){c.fillStyle=power?'#ffbf57':'#63ffeb';c.fillRect(i*23-6,1,13,5)}
 const cap=press-904+16
 c.shadowBlur=22;c.shadowColor='#ff633699'
 c.fillStyle=gradient(c,cap,cap+66,'#ff553b','#a31834','#64132c')
 c.fillRect(-95,cap,190,-41-cap)
 ellipse(c,0,-41,95,21,'#78192a')
 ellipse(c,0,cap,95,24,'#ffb272')
 ellipse(c,0,cap+3,91,21,gradient(c,cap-20,cap+21,'#ffae63','#ff5245','#fc2639'))
 ellipse(c,-20,cap-8,43,4,'#fff6bb88')
 c.restore()
}
