const {sin,cos,PI,exp,abs,max,min}=Math
const TAU=2*PI, ink='#101632',white='#fff4d2',ice='#89faff',lit='#53ffc0',red='#ff495e',gold='#ffd356'
const bell=(t,a,w)=>exp(-(((t-a)/w)**2))
const add=([x,y],a,b)=>[x+a,y+b]
const blend=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u)
function blocking(t,q,M,{rush:a,pride:b}){
 const E=(k,d=.45,off=0)=>M.ease(t,q[k]+off,q[k]+off+d)
 const window=(k,d,h)=>E(k,d)*(1-E(k,d,h))
 const move=(b,k,x,d,run)=>M.travel(t-q[k],[x,560],1,b,{distance:d,steps:b.steps,duration:b.duration,run})
 let first=move(a,'run',70,600,true),other=move(b,'walk',-150,580,false)
 const rock=window('shake',.22,1.08)*sin(20*t)
 const scan=window('scan',.54,1.55),go=window('pass',.6,1.3)
 const offer=E('draw',1.22)*(1-E('meet',.55,.28)),share=E('choose',.96)*(1-E('thanks',.58,.22))
 first.lean+=.2*(go+scan)-.28*bell(t,q.reject+.24,.2)-.27*(offer+share)+.12*rock
 first.bob+=3*sin(t*3)+8*bell(t,q.reject+.5,.25)+7*offer+6*share
 const salute=window('salute',.38,1.57),empty=window('empty',.45,.95)
 const handing=E('meet',.7,-.7)*(1-E('plug',.65,.23))
 other.lean+=.23*handing-.18*salute+.28*window('search',.38,1.22)+.09*sin(3*t)*empty
 other.bob+=2*sin(3*t+.5)+14*bell(t,q.arrive,.16)+9*window('search',.33,1.34)
 const A=M.skeleton(first,a),B=M.skeleton(other,b)
 const aim=window('show',.94,12)
 const pull=E('disconnect',1.65), unplug=E('disconnect',.42,-.42)
 const present=window('notice',.52,1.53)
 const handA=add(A.shoulder,77+20*(scan+go)+12*rock-33*share-49*present,10+11*rock+12*A.swing+29*share+21*pull+38*present)
 const phoneA=add(handA,17,-23)
 const tail=add(phoneA,0,49)
 const handB=add(B.shoulder,87,27)
 const phoneB=add(handB,17,-23)
 const portB=add(phoneB,0,49)
 const plug=[522,418],meet=[548,389]
 let left=add(A.shoulder,-31-47*A.swing,87-15*A.speed)
 left=blend(left,add(tail,-21,6),E('notice',.74))
 left=blend(left,meet,E('draw',1.55)*(1-E('meet',.68,.22)))
 left=blend(left,add(A.shoulder,-51,62),E('meet',.65,.27))
 const mainTip=blend(tail,portB,E('disconnect',2.02))
 mainTip[1]+=52*sin(PI*E('disconnect',2.02))
 left=blend(left,mainTip,unplug*(1-E('thanks',.6,.24)))
 left=blend(left,add(A.shoulder,-77,-48),window('echo',.38,1.04))
 const socket=blend(meet,[522,388],E('plug',.9,-.9))
 socket[1]-=27*sin(PI*E('plug',.9,-.9))
 const handle=[B.x+30,393]
 let right=blend(handle,add(B.shoulder,72,-64),salute)
 right=blend(right,add(B.shoulder,9+22*sin(t*21),80+7*sin(t*22)),window('search',.33,1.22))
 right=blend(right,add(B.shoulder,102,-23),empty)
 right=blend(right,socket,handing)
 right=blend(right,add(B.shoulder,12,23),window('show',.44,.44))
 right=blend(right,handB,E('show',.65,.43))
 let far=add(B.shoulder,-54-36*B.swing,94)
 far=blend(far,add(B.shoulder,-88,-17),empty+window('echo',.4,1.05))
 far=blend(far,[B.x-20,422],window('button',.38,.35))
 const grip=t<q.meet?left:blend(socket,plug,E('plug',.18,-.04))
 if(t>=q.meet&&t<q.meet+.2)M.pair([A,a],[B,b],meet)
 const hands=(pose,b,x,y)=>[M.carry(pose,b,x,1),M.carry(pose,b,y,-1)]
 const aHands=hands(A,a,left,handA),bHands=hands(B,b,far,right)
 const glance=E('walk',.3,1.4)-E('pass',.32,-1)+E('think',.3)-window('notice',.2,1.49)
 return {A,B,aHands,bHands,phoneA,phoneB,handle,aim,grip,mainTip,glance,rock,salute,empty,share,go}
}
exports.blocking=blocking
exports.create=({motion:M,tl,cast})=>{
 const q=tl.cues
 let c
 function box(x,y,w,h,r,fill,edge,b=4){
   c.beginPath();c.roundRect(x,y,w,h,r)
   if(fill){c.fillStyle=fill;c.fill()}
   if(edge){c.lineWidth=b;c.strokeStyle=edge;c.stroke()}
 }
 function dot(x,y,r,h,fill,edge,b=4){
   c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.fillStyle=fill;c.fill()
   if(edge){c.strokeStyle=edge;c.lineWidth=b;c.stroke()}
 }
 function line(pts,col,width){
   c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineJoin='round';c.lineCap='round';c.strokeStyle=col;c.lineWidth=width;c.stroke()
 }
 function polygon(pts,col){
   c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()
 }
 function label(txt,x,y,n,col){
   c.fillStyle=col;c.font='900 '+n+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y)
 }
 function gradient(y,h,...colors){
   const g=c.createLinearGradient(0,y,0,y+h)
   colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function local(x,y,r,fn){c.save();c.translate(x,y);c.rotate(r);fn();c.restore()}
 function glow(x,y,r,col){
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
   dot(x,y,r,r,g)
 }
 const wrap=(v,m)=>(v%m+m)%m
 function depot(t){
   box(-400,-300,2300,880,0,gradient(-150,590,'#0e1336','#334180','#db6893','#ffbd89'))
   dot(958,127,61,61,'#ffe9b7');glow(958,126,180,'#ffb98655')
   for(let j=0;j<52;j++){
     let x=j*43-300,h=54+wrap(j*134.8,170)
     box(x,370-h,45,h,0,j%2?'#383469':'#262952')
     line([[x+29,377-h],[x+29,337-h]],'#2c2d5a',3)
     for(let k=0;k<14;k++)if((k+j)%4!==2)box(x+6+k%3*12,378-h+Math.floor(k/3)*14,6,6,1,k%3?'#8bc2ef':'#ffc489')
   }
   for(let j=0;j<230;j++){
     let x=wrap(44.2*j-31*t,1630)-200,y=wrap(78.1*j+423*t,514)-64
     line([[x,y],[x-3,y+22]],'#c5fcff44',1.15)
   }
   for(let x=-270;x<1650;x+=172){
     box(x,-150,8,563,0,'#1c2753')
     line([[x,-20],[x+170,176]],'#162045',7)
   }
   const shift=380*(1-M.ease(t,0,6))
   local(shift,0,0,()=>{
     box(-650,303,2120,196,48,gradient(303,196,'#c7e9ed','#7995c9','#374476'),ink,6)
     box(-650,321,2108,99,19,'#26284c')
     for(let j=0;j<16;j++){
       const x=1365-j*134
       if(j%4===2){
         box(x,316,100,172,7,'#58719e',ink,4)
         for(let i=0;i<2;i++)box(x+7+45*i,334,39,67,6,'#ffd7a0',ink,3)
         line([[x+49,320],[x+49,486]],ink,3)
       }else{
         box(x,333,113,72,8,gradient(330,80,'#ffac72','#ffe8a6'),ink,3)
         polygon([[x+25,335],[x+55,335],[x+10,399],[x+3,399]],'#fff9cd99')
         for(let k=0;k<2;k++){
           let xx=x+30+52*k,yy=381+7*sin(j*4+k+t*.8)
           dot(xx,yy,12,14,'#754666');dot(xx,402,23,9,'#754666')
         }
       }
     }
     box(-530,434,1984,8,0,'#ff7959')
   })
   for(let x=-218;x<1650;x+=438){
     box(x,-50,37,537,0,gradient(0,452,'#191a3e','#344879','#141b38'))
     box(x+5,0,4,474,0,'#6180a6')
     line([[x+20,227],[x+20,180],[x+134,27]],'#191d42',21)
     box(x-6,426,49,65,6,ink)
     box(x-4,442,44,7,0,gold)
   }
   box(-400,-300,2200,341,0,ink)
   for(let x=-190;x<1550;x+=376){
     box(x,41,277,9,3,ice);glow(x+136,43,196,'#6fedff41')
   }
   box(-400,477,2300,541,0,gradient(477,325,'#536494','#273555','#111936'))
   for(let i=-9;i<15;i++)line([[774+75*i,477],[774+420*i,821]],'#192142',2.6)
   for(let j=0;j<6;j++)line([[-300,477+j*j*12],[1700,477+j*j*12]],'#1b2649',3)
   box(-300,489,2000,7,0,'#ffb957')
   for(let j=0;j<120;j++){
     let x=wrap(j*58.37,1820)-240,y=496+wrap(181*j,284)
     box(x,y,20+32*cos(j)**2,2,1,j%2?'#ffcd842d':'#9feefe29')
   }
   for(let j=0;j<2;j++){
     const x=80+925*j
     line([[x+22,0],[x+22,101]],ink,6);line([[x+210,0],[x+210,101]],ink,6)
     box(x,84,252,84,13,ink,'#506390',4)
     box(x+10,94,58,63,8,gold);label('7',x+39,127,44,ink)
     label('23:59',x+142,127,40,white)
     line([[x+206,127],[x+235,127],[x+222,114],[x+235,127],[x+222,140]],gold,6)
   }
   local(526,121,0,()=>{
     line([[0,-130],[0,0]],ink,9);dot(0,0,57,57,white,ink,8)
     for(let i=0;i<12;i++)local(0,0,PI*i/6,()=>line([[0,-46],[0,-40]],ink,3))
     line([[-9,-28],[0,0],[-4,-37]],ink,6)
     local(0,0,TAU*(t+11)/60,()=>line([[0,9],[0,-42]],red,3))
     dot(0,0,4,4,ink)
   })
 }
 function gate(t){
   let u=M.ease(t,q.open,q.open+.57),fail=t>=q.reject&&t<q.pass
   let col=t>=q.pass?lit:fail?red:ice
   dot(880,563,147,16,'#11183188')
   local(864,434,-1.47*u,()=>{
     box(0,-12,211,28,10,white,ink,5)
     for(let j=0;j<5;j++)polygon([[20+38*j,-9],[40+38*j,-9],[28+38*j,13],[8+38*j,13]],red)
   })
   box(811,334,101,227,17,'#24345b',ink,6)
   box(815,351,63,198,9,gradient(351,190,'#9ccde2','#6188b8','#29416e'))
   box(794,338,96,116,17,ink,'#5478a1',4)
   box(800,344,84,104,12,'#121733',col,3)
   if(fail){line([[825,377],[859,411]],red,10);line([[859,377],[825,411]],red,10)}
   else if(u||t>=q.pass)line([[820,397],[838,411],[864,372]],lit,9)
   else for(let j=0;j<3;j++)line([[820+j*14,379],[829+j*14,395],[820+j*14,411]],ice,4)
   glow(844,395,93,col+'44');box(832,480,28,6,3,col)
   line([[899,370],[899,529]],'#7697c0',4)
 }
 function bolt(x,y,s,col){
   local(x,y,0,()=>{c.scale(s,s);polygon([[-1,-23],[-15,4],[-1,4],[-6,23],[16,-6],[3,-6],[10,-23]],col)})
 }
 function phone(pos,state,t){
   local(...pos,0,()=>{
     box(-30,-50,60,100,9,'#354467',ink,4)
     const on=state==='ticket'||state==='pass'
     box(-26,-46,52,91,6,on?white:'#101528')
     if(on){
       box(-26,-46,52,23,4,state==='pass'?'#18ba8e':red)
       label(state==='pass'?'2%':'1%',-7,-34,14,white)
       box(7,-39,12,9,1,null,white,1.5);box(9,-37,2,5,0,white)
       for(let i=0;i<13;i++)for(let j=0;j<13;j++){
         const a=i>8?12-i:i,b=j>8?12-j:j
         if((a<4&&b<4&&(i<4||j<4))?a===0||b===0||a===3||b===3:(i*74+j*61+i*j*17)%19<9)box(i*3-19.5,j*3-15,3.15,3.15,0,ink)
       }
       box(-18,31,36,3,1,'#334777')
     }else if(state!=='dead'){
       const color=state==='low'?red:lit
       box(-14,-18,28,38,4,null,color,3);box(-5,-23,10,5,1,color)
       if(state==='low')box(-11,12,22,5,1,color)
       else bolt(0,0,.72,lit)
       glow(0,0,64,color+'44')
     }
     box(-9,-47,18,3,1,ink)
   })
 }
 function bank(x,t){
   local(x,0,0,()=>{
     dot(35,560,111,12,'#0a142799')
     for(let k of [-22,94]){dot(k,549,13,13,ink);dot(k,549,6,6,'#8894b9')}
     box(0,393,60,45,8,null,ink,12);box(0,393,60,45,8,null,'#719dbd',4)
     box(-54,419,177,119,23,'#345982',ink,6)
     box(119,453,19,53,6,gold,ink,6)
     box(-54,419,156,119,20,'#bcdcef',ink,5)
     box(-42,433,133,91,12,ink)
     for(let j=0;j<4;j++){
       let on=t>=q.cells+.13*j
       box(-35+j*31,441,26,75,5,on?'#1de6ab':'#263759')
       if(on)box(-33+j*31,444,21,6,2,'#acffdb')
     }
     bolt(23,480,1.62,ink);bolt(23,480,1.15,white)
     box(80,414,24,8,3,ink)
     box(-31,419,22,7,3,t>q.button?lit:red,ink,2)
     line([[113,442],[113,509]],'#77bbdb',4)
   })
 }
 function body(p,b,gaze,worry,smile,t,tilt){
   const {hip,shoulder,legs,feet}=p
   dot(p.x,564,86,14,'#0d15377f')
   for(const [i,l] of legs.entries()){
     line([hip,l.joint,l.end],ink,22);line([hip,l.joint,l.end],i?'#394567':'#283152',11)
     local(...l.end,feet[i].angle,()=>{
       box(-14,-13,41,21,8,i?b.coat:b.shadow,ink,5)
       box(-13,2,40,6,3,white);line([[1,-7],[7,-7]],white,3)
     })
   }
   local(...hip,p.lean,()=>{
     const d=b.torso
     box(-29,-d-2,58,d+9,17,b.shadow,ink,6)
     box(-14,-d,42,d-1,12,b.coat)
     line([[12,-d+8],[12,-5]],ink,3)
     box(-26,-13,56,13,5,ink)
     box(-20,-32,23,14,4,b.shadow,ink,3)
     if(b.hat==='phones'){
       const v=p.speed
       const y=-d+6
       line([[-19,y],[-40,y-3],[-59,y+18-v*28],[-66-v*34,y+19-v*24+5*sin(9*t)]],ink,20)
       line([[-19,y],[-40,y-3],[-59,y+18-v*28],[-66-v*34,y+19-v*24+5*sin(9*t)]],b.trim,12)
       box(-39,-d-14,79,31,14,b.coat,ink,5)
       line([[11,-d+11],[18,-d+34]],white,3)
     }else{
       polygon([[-23,-d],[24,-d],[7,-d+37]],white)
       polygon([[0,-d+3],[14,-d+3],[12,-d+29],[6,-d+37],[1,-d+28]],'#94344f')
       line([[-28,-d+2],[6,-d+40],[27,-d+4]],ink,5)
     }
   })
   const r=b.radius,young=b.hat==='phones'
   local(shoulder[0]+sin(p.lean)*27,shoulder[1]-r+4,tilt+p.lean*.27,()=>{
     dot(0,-2,r,r,ink,ink,5)
     dot(2,-4,r-3,r-4,gradient(-r,r*1.9,'#354467','#17203d','#111532'))
     if(young){
       dot(-8,-9,r+6,r+4,b.shadow,ink,5)
       dot(3,-2,r-2,r-3,ink)
       c.beginPath();c.arc(-3,-7,r+1,3.04,TAU-.34);c.strokeStyle=gold;c.lineWidth=9;c.stroke()
       dot(-51,4,18,24,b.trim,ink,5)
       dot(-51,4,10,16,b.coat);line([[-55,-2],[-55,9]],white,3)
       line([[-32,-53],[-19,-59]],white,4)
     }else{
       box(-47,-81,91,58,14,b.coat,ink,5)
       box(-44,-56,86,18,1,b.shadow)
       box(-59,-43,129,20,10,b.coat,ink,5)
       box(-51,-40,95,5,2,'#acfff0')
       box(19,-62,15,17,3,gold,ink,3)
     }
     const blink=max(...(young?[2.48,5.51,7.77,11.31,18,22.4,26.26,30.77,36.55,41.25]:[13.8,16.3,19.5,23.05,29.3,34.8,37.22,42.4]).map(a=>bell(t,a,.07)))
     local(6+gaze*12,worry*5,0,()=>{
       for(let i of [-1,1]){
         let x=i*16,h=(1-blink)*(15+4*worry-3*smile)
         if(h<3)line([[x-8,4],[x,6],[x+8,4]],white,3)
         else{
           dot(x,2,9+worry*2,h,white)
           dot(x+gaze*4,2+3*worry,3.6,min(7,h*.52),ink)
         }
         line([[x-i*7,-16-5*worry],[x+i*7,-20+5*worry]],b.trim,3.6)
       }
       if(worry>.67)dot(0,29,6,5+3*worry,'#080d27','#ad5762',2)
       else {c.beginPath();c.moveTo(-9,27);c.quadraticCurveTo(0,23+smile*18,11,26-smile*4);c.strokeStyle=white;c.lineWidth=3.5;c.stroke()}
     })
   })
 }
 function arm(p,l,b){
   line([p.shoulder,l.joint,l.end],ink,23)
   line([p.shoulder,l.joint,l.end],b.coat,13)
   line([blend(p.shoulder,l.joint,.12),blend(p.shoulder,l.joint,.8)],b.trim,2.4)
 }
 function hand([x,y],b){
   box(x-12,y-11,25,23,9,b.trim,ink,4)
   line([[x-7,y+2],[x,y+2]],ink,2)
   line([[x+2,y-5],[x+6,y-5]],white,2)
 }
 function cord(from,to,slack){
   const x=(from[0]+to[0])/2,y=min(547,max(from[1],to[1])+slack)
   for(const [col,w] of [[ink,10],[gold,5]]){
     c.beginPath();c.moveTo(...from)
     c.bezierCurveTo(from[0],y,x+12,y,x,y-6)
     c.bezierCurveTo(x-15,y-4,to[0],y,to[0],to[1])
     c.strokeStyle=col;c.lineWidth=w;c.stroke()
   }
 }
 return (ctx,s)=>{
   c=ctx;c.lineJoin=c.lineCap='round'
   const {t}=s,E=(k,d=.34,off=0)=>M.ease(t,q[k]+off,q[k]+off+d)
   const {A,B,aHands,bHands,phoneA,phoneB,handle,aim,grip,mainTip,glance,rock,salute,empty,share,go}=blocking(t,q,M,cast)
   const {rush:a,pride:b}=cast
   const panic=E('flat')*(1-E('notice'))+E('second')*(1-E('choose'))
   const proud=salute+E('thanks')
   depot(t);gate(t)
   const bl=E('empty')*(1-E('meet'))+E('second')*(1-E('thanks'))
   if(t>=q.walk){
   body(B,b,1-1.6*empty,bl,proud,t,-.16*salute+.15*empty+.24*bl+.18*bell(t,q.thanks+.4,.2))
   bank(B.x,t)
   arm(B,bHands[0],b);hand(bHands[0].end,b)
   }
   body(A,a,1-2*glance,panic,E('charge')*(1-E('second'))+E('choose'),t,rock*.12+.14*panic-.12*go+.28*bell(t,q.echo+.32,.23))
   if(t>=q.walk)arm(B,bHands[1],b)
   for(let l of aHands)arm(A,l,a)
   const state=t<q.flat?'ticket':(t>=q.flash&&t<q.flash+.84)?'low':t<q.charge?'dead':t<q.pass?'live':'pass'
   phone(phoneA,state,t)
   if(t>q.show+.43){
     c.save();c.beginPath();c.rect(B.x+43,114,250,404);c.clip()
     phone(add(bHands[1].end,17,-23),t>=q.thanks?'live':t>=q.second?'low':'dead',t)
     c.restore()
   }
   const unroll=E('draw',.54)
   const end=blend(add(mainTip,-21,6),grip,E('draw',.15,-.15))
   cord(mainTip,end,39+27*unroll+13*sin(t*4)*(1-unroll))
   if(unroll>.1){
     box(end[0]-6,end[1]-14,12,16,2,white,ink,2)
     box(end[0]-8,end[1]-3,16,13,3,gold,ink,3)
   }
   for(const k of [q.charge,q.thanks,q.flat,q.second]){
     const f=(t-k)/.48
     if(f<=0||f>1)continue
     const [x,y]=k===q.second||k===q.thanks?phoneB:phoneA
     for(let i=-1;i<=1;i++)local(x,y,-.55+i*.51,()=>line([[0,-55-f*24],[0,-72-f*7]],k===q.second||k===q.flat?red:gold,5*(1-f)))
   }
   if(t>=q.walk)hand(bHands[1].grip,b)
   hand(aHands[1].grip,a);hand(aHands[0].grip,a)
   if(t>=q.draw&&t<q.plug-.04){
     const x=grip[0],y=grip[1]
     local(x,y,PI*E('plug',.39,-.95),()=>{
       box(-6,-23,12,15,2,gold,ink,2)
       box(-4,-30,8,7,1,white,ink,2)
     })
   }
 }
}
