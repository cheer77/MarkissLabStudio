// Flat performance layer. Local origin at pelvis. Targets use stage coordinates.
window.LoreActing=(()=>{
 const ease=(t,a,b)=>{let u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
 function draw(c){
 const path=(color,...p)=>{c.fillStyle=color;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()}
 const oval=(color,x,y,r,h=r,a=0)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,a,0,7);c.fill()}
 const line=(color,w,...p)=>{c.beginPath();c.lineCap=c.lineJoin='round';c.lineWidth=w;c.strokeStyle=color;for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
 const group=(x,y,s,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
 return {path,oval,line,group}
 }
 function actor(c,{x,y,t,shift=0,grip,view,views,tilt=0,nod=0,distance=0,stride=110,speed=0,yaw=0,chest=yaw,lean=0,dip=0,smile=0,alarm=0,blink=0,gaze=0,target,coat='#21999c'}){
 const {path:P,oval:O,line:L,group:G}=draw(c)
 const ink='#161934',shade='#303664',skin='#ffaf79',white='#fff4db',red='#ff5138'
 const turns=window.LoreTurns
 if(view!==undefined){
   if(!turns||!Number.isInteger(view)||Math.abs(view)>3)throw Error('Fixed drawing unavailable')
   yaw=view/3
   tilt=lean*.65
 }
 const phase=distance/stride, bob=speed*6*Math.sin(phase*Math.PI*2)+dip+1.6*Math.sin(t*4)
 x+=shift
 G(x,y+bob,1,0,()=>{
 function limb(a,b,r,sign,col,w){
 let dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,k=sign*Math.sqrt(Math.max(0,r*r-d*d/4))/d
 let joint=[a[0]+dx/2+dy*k,a[1]+dy/2-dx*k]
 L(ink,w+4,...a,...joint,...b);L(col,w,...a,...joint,...b)
 }
 for(let i of [1,-1]){
 let u=(phase+(i===1?1:0))%2,v=ease(u,.86,2)
 let fx=(.43-u+2*v)*stride*speed+i*19*(1-speed)-shift
 let fy=101-speed*48*Math.sin(Math.PI*Math.max(0,(u-.86)/1.14))
 limb([i*9,0],[fx,fy-bob],56,1,i===1?ink:shade,24)
 G(fx,fy-bob,1,.65*speed*Math.sin(v*Math.PI),()=>{
 L(ink,20,-3,0,15,3);L(white,6,-9,8,22,10);L(red,4,0,-5,7,-4)
 })
 }
 G(0,0,1,lean,()=>{
 function arm(i){
 let a=turns?[i*(30-13*Math.abs(chest))-9*chest, -62+5*i*chest]:[i*(30-16*Math.abs(chest)),-66]
 let swing=i*Math.cos(Math.PI*phase)
 const targetPoint=i<0?target:grip
 let b=targetPoint?[(targetPoint[0]-x)*Math.cos(lean)+(targetPoint[1]-y-bob)*Math.sin(lean),(targetPoint[1]-y-bob)*Math.cos(lean)-(targetPoint[0]-x)*Math.sin(lean)]:[a[0]+i*9+speed*(56*swing+19),10-speed*(76+32*swing)]
 limb(a,b,44,-1,i>0?'#115374':coat,26)
 O(ink,...b,15);O('#594777',b[0]+2,b[1]-3,11);O(ink,b[0]+7,b[1]-9,6)
 }
 arm(1)
 let tail=turns?2*Math.sin(4*t)+5*chest:Math.sin(12*t)*9
 P(red,-10,-80,-68-speed*45,-71+tail,-82-speed*50,-39+tail,-47,-54,0,-53)
 L(ink,69,0,-63,0,-7);L(coat,62,0,-65,0,-8)
 P('#116586',-32,-57,-10,-18,32,-27,34,11,-34,11)
 L('#88efcd',4,17*chest,-64,17*chest,9)
 L(ink,9,-30,10,31,10)
 if(turns)L(skin,26,4*chest,-72,8*yaw,-109)
 L(red,25,-31,-76,27,-71);L('#ff9951',5,-30,-81,20,-76)
 if(turns)G(7*yaw+3*chest,-124-4*alarm+nod,1,tilt-lean*.65,()=>turns.head(c,{view,views,yaw,blink,alarm,smile,gaze}))
 else G(6*yaw,-119+alarm*-6,1,-lean*.65+.045*Math.sin(t*5)-alarm*.12,()=>{
 O(ink,-6*yaw,-5,49,53);O(shade,-9*yaw,-20,42,33)
 O(ink,-26-6*yaw,-46,23,17);O(ink,-39,-25,17)
 O(skin,10*yaw,5,39,39);O('#ffca92',15*yaw,6,34,35)
 O(skin,-35,12,10,11);O('#df705a',-35,12,5)
 for(let i of [-1,1]){
 let q=1-Math.max(0,i*yaw)*.94,X=23*yaw+i*16*q,Y=7,h=(9+5*alarm)*(1-blink)
 O(white,X,Y,11*q,h);O(ink,X+gaze*4*q,Y,6*q,h*.96);O(white,X+gaze*4*q+2,Y-3,2*q,2*(1-blink))
 L(ink,3,X-10*q,Y-h+2,X-4*q,Y-h-1,X+9*q,Y-h+1)
 L(ink,4,X-9*q,-10-9*alarm-i*3,X+7*q,-10-9*alarm+i*3)
 O('#fb9073',X,22,8*q,3)
 }
 P('#d87157',27*yaw,10,35*yaw+3,17,26*yaw,19)
 L(ink,3,23*yaw-7,30-4*smile,23*yaw,30,23*yaw+7,30-5*smile);if(alarm>.1)O(ink,23*yaw,30,7,1.6+6*alarm)
 P(ink,-43,12,-48,-28,-14,-47,35,-36,48,-10,24,-19,30,-9,0,-23,-24,-8,-18,-21,-32,7)
 L('#574a77',4,-33,-29,-14,-38,3,-34)
 O('#ffbc4c',-36,22,4)
 })
 arm(-1)
 })
 })
 }
 function perform(c,keys,f,fps=30){
 const j=keys.findIndex(k=>k.frame>=f)
 const a=keys[j<0?keys.length-1:Math.max(0,j-1)], b=keys[j]||a
 const pose={t:f/fps,view:keys[0].view??0}
 if(keys.some(k=>(k.view??0)!==pose.view||k.yaw!==undefined))throw Error('Change view on a cut')
 for(const key of Object.keys(a)){
 if(key==='view')continue
 const u=a===b?0:key==='distance'?(f-a.frame)/(b.frame-a.frame):ease(f,a.frame,b.frame)
 const mix=(v,w)=>v+(w-v)*u
 pose[key]=(key==='target'||key==='grip')?a[key].map((v,i)=>mix(v,b[key][i])):mix(a[key],b[key])
 }
 if(!window.LoreTurns&&pose.view===0)delete pose.view
 actor(c,pose)
 }
 return {actor,ease,draw,perform}
})()
