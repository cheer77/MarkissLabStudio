// Seven drawings in a common neck space. Clockwise from left temple:
// cheek, nose tip, lower lip, jaw controls, chin, opposite side.
// Eyes [centre, half aperture], ears [centre, radius], mouth, fringe and crown.
window.LoreTurns=(()=>{
const pulse=[
 {face:[-42,-19,-44,7,-53,15,-44,18,-43,36,-38,42,-30,42,-9,41,17,29,25,17,29,14,30,9,31,5,32,-21],
 eyes:[-42,0,-31,8],ears:[-40,0,9,10],nose:[-43,9,-51,15,-42,17],lip:[-37,6],
 fringe:[-48,-12,-36,-18,-41,-6,-22,-16,-15,2,-14,-13,1,14,5,-12,28,2,43,-17],crown:[7,-47,33,-29,-23,-39]},
 {face:[-41,-19,-42,7,-45,15,-41,18,-40,35,-34,43,-24,43,-6,43,23,30,29,18,32,14,33,10,34,6,33,-23],
 eyes:[-40,0,-22,11],ears:[-40,0,22,10],nose:[-37,8,-44,15,-35,18],lip:[-31,7],
 fringe:[-47,-10,-35,-19,-39,-9,-18,-19,-8,-3,-9,-17,9,8,13,-13,28,7,44,-14],crown:[-4,-48,32,-30,-24,-40]},
 {face:[-40,-20,-40,6,-40,14,-38,19,-35,34,-26,44,-13,44,5,44,29,32,35,19,37,15,37,11,38,5,36,-20],
 eyes:[-32,6,-4,11],ears:[-39,3,35,10],nose:[-18,9,-24,16,-16,18],lip:[-16,8],
 fringe:[-46,-7,-31,-19,-35,-8,-10,-21,0,-6,-4,-19,16,2,19,-16,33,10,44,-17],crown:[-17,-47,27,-33,-28,-36]},
 {face:[-38,-21,-39,6,-38,14,-36,19,-31,34,-15,44,0,44,16,44,31,34,36,19,38,14,39,10,39,6,38,-21],
 eyes:[-16,11,16,11],ears:[-38,9,38,9],nose:[-2,10,-4,16,4,18],lip:[0,8],
 fringe:[-43,9,-30,-19,-25,-6,-1,-23,10,-8,6,-20,29,-6,26,-18,42,6,45,-22],crown:[-26,-46,24,-33,-34,-32]},
 {face:[-36,-22,-38,5,-37,11,-35,19,-29,32,-5,44,13,44,26,44,35,34,38,19,40,14,40,11,40,6,40,-20],
 eyes:[4,11,32,6],ears:[-35,10,39,3],nose:[18,9,24,16,16,18],lip:[16,8],
 fringe:[-43,7,-27,-14,-16,1,10,-22,19,-7,16,-19,35,-6,31,-18,46,-7,45,-26],crown:[-31,-44,20,-35,-38,-26]},
 {face:[-33,-23,-34,6,-33,10,-29,18,-23,30,6,43,24,43,34,43,40,35,41,18,45,15,43,10,42,7,41,-19],
 eyes:[22,11,40,0],ears:[-22,10,40,0],nose:[37,8,44,15,35,18],lip:[31,7],
 fringe:[-43,-3,-28,-12,-14,9,2,-16,12,0,11,-19,37,-7,33,-18,48,-10,44,-29],crown:[-33,-40,15,-37,-39,-20]},
 {face:[-32,-21,-31,5,-30,9,-25,17,-17,29,9,41,30,42,38,42,43,36,44,18,53,15,48,11,44,7,42,-19],
 eyes:[31,8,42,0],ears:[-9,10,40,0],nose:[43,9,51,15,42,17],lip:[37,6],
 fringe:[-44,-8,-33,-11,-14,11,-2,-13,17,2,16,-16,41,-5,37,-17,48,-11,42,-28],crown:[-34,-39,10,-39,-39,-16]}
]
function sample(views,yaw){
 const p=3+3*Math.max(-1,Math.min(1,yaw)),i=Math.min(5,Math.floor(p))
 return Object.fromEntries(Object.entries(views[i]).map(([k,v])=>[k,v.map((x,j)=>x+(views[i+1][k][j]-x)*(p-i))]))
}
function head(c,{view,yaw,blink,gaze,alarm,smile,views=pulse}){
 const {face:f,eyes,ears,nose,lip,fringe,crown:h}=view===undefined?sample(views,yaw):views[view+3]
 const {path:P,oval:O,line:L}=window.LoreActing.draw(c)
 const ink='#161934',skin='#ffaf79',white='#fff4db'
 O(ink,-4*yaw,-6,49,52);O('#303664',-5*yaw,-24,41,30)
 O(ink,h[0],h[1],21,16);O(ink,h[2],h[3],16)
 c.beginPath();c.moveTo(...f.slice(0,2))
 for(let i=2;i<=6;i+=2)c.lineTo(f[i],f[i+1])
 c.bezierCurveTo(...f.slice(8,14));c.bezierCurveTo(...f.slice(14,20))
 for(let i=20;i<f.length;i+=2)c.lineTo(f[i],f[i+1])
 c.closePath();c.fillStyle='#ffca92';c.fill()
 c.lineWidth=1.5;c.strokeStyle=ink;c.stroke()
 c.save();c.clip()
 for(let j of [0,2]){
 const x=eyes[j],w=eyes[j+1]
 if(w<2.2)continue
 const y=7,r=(9+4*alarm-smile)*(1-blink),look=x+gaze*w*.32
 O('#fa9677',x,22,w*.74,3)
 c.save();c.beginPath();c.ellipse(x,y,w,r,0,0,2*Math.PI);c.fillStyle=white;c.fill();c.clip()
 O(ink,look,y,w*.57,10+alarm*3);O(white,look+1.6,y-3,1.9);c.restore()
 L(ink,2.7,x-w,y-r*.55,x-w*.45,y-r,x+w*.55,y-r,x+w,y-r*.6)
 L(ink,3.8,x-w*.84,-10-alarm*8+(j?2:-2),x+w*.84,-10-alarm*8+(j?-2:2))
 }
 P('#db7256',...nose)
 const [m,w]=lip
 const span=w*(1-.59*alarm)
 L(ink,2.6,m-span,29-4*smile,m,29,m+span,29-5*smile)
 O(ink,m,29,w*.86,alarm*6)
 c.restore()
 P(ink,-46,-26,-19,-47,20,-45,fringe[18],fringe[19],...Array.from({length:9},(_,i)=>fringe.slice(16-i*2,18-i*2)).flat())
 L('#574a77',3,h[4],h[5],h[4]+13,h[5]-7,h[4]+23,h[5]-6)
 for(let j of [0,2]){
 const x=ears[j],w=ears[j+1]
 if(w<.6)continue
 O(skin,x,12,w,Math.min(10,w*2));O('#df705a',x,12,w*.48,Math.min(5,w))
 if(j===0)O('#ffbc4c',x,22,Math.min(4,w))
 }
}
return {head,sample,pulse}
})()
