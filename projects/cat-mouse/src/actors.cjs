const {sin,cos,PI}=Math, ink='#15141f',iv='#fff9ea'
module.exports=(c,cast)=>{
 const group=(x,y,r,s,h,fn)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,h);fn();c.restore()}
 function paint(p,f,l,w){if(f){c.fillStyle=f;c.fill(p)}if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke(p)}}
 const {Path2D}=require('@napi-rs/canvas')
 const path=(s,f,l,w=3)=>paint(new Path2D(s),f,l,w)
 const oval=(x,y,a,b,f,l,w=3,r=0)=>{let p=new Path2D;p.ellipse(x,y,a,b,r,0,PI*2);paint(p,f,l,w)}
 const line=(s,l=ink,w=3)=>path(s,null,l,w)
 const box=(x,y,w,h,r,f,l,b=2)=>{let p=new Path2D;p.roundRect(x,y,w,h,r);paint(p,f,l,b)}
 const grad=(y,h,...colors)=>{let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function actor(id,t,o){
 const pip=id==='pip',a=cast[id],{bob:b,lean:L,tilt,eye,blink,alarm,open,shrug:u,point,step,up}=o
 const hx=L*1.3,hy=-246+b,sy=-179+b
 const foot=(x,y,r)=>group(x,y,r,1,1,()=>{
 oval(4,-11,28,13,ink);path('M-22 -8 Q0 -3 30 -9 Q24 4 -16 0Z',iv,ink,1.8)})
 for(let i of [-1,1]){
 let x=i*42+(i>0?step*22:-step*9),y=i>0?-step*31:0
 if(!pip){const phase=o.walk, v=Math.min(1,Math.max(0,phase*2-(i<0?1:0)))
 x=i*42+151*(v-phase)/.92; y=-29*sin(v*PI)}
 line(`M0 ${b-99} Q${i*21+12+b*1.4} ${-51+b*.65} ${x} ${y-10}`,ink,16)
 foot(x,y,i>0?-step*.46:0)
 }
 if(pip){
 let r=sin(t*5)*5+o.wind*38
 group(L-13,sy-7,-.14,1,1,()=>{
 path(`M8 0 Q-55 ${-30-r} -136 ${-17-r} Q-109 ${-13-r} -98 ${-4-r} Q-125 ${-2-r} -148 ${22-r} C-76 ${-3-r} -60 ${53-r} 8 15Z`,grad(-20,53,'#ff5534','#ef1724'),ink,3.8)
 line(`M-8 12 Q-42 9 -67 ${-7-r*.6}`,ink,2.4)})
 }
 for(let i of [-1,1]){
 let v=u*(i>0?1:.87),p=i===1?point:0
 let ex=L+i*(53+14*v+3*p),ey=sy+56-20*v-24*p
 let wx=ex+i*(12+23*v+39*p),wy=ey+42-82*v-56*p
 if(!pip){wx+=step*18*i;wy-=step*19}
 if(!pip&&i===-1){wx-=8;wy-=o.reach*86;ex-=o.reach*17}
 line(`M${L+i*31} ${sy+12} L${ex} ${ey} ${wx} ${wy}`,ink,14)
 group(wx,wy,i*(v*.25+p*1.2),i,1,()=>{
 oval(0,0,15+4*v,15,ink)
 if(v>.12)for(let k=0;k<3;k++)oval(-9+10*k,-10*v,5.6, (12+(k===1?3:0))*v,ink,null,0,(k-1)*.29)
 if(p>.1)oval(0,-14*p,5,20*p,ink)
 })
 }
 group(L,sy,Math.atan2(L,78),1,1,()=>{
 path('M-24 -6 L-59 12 -46 42 -32 35 -35 81 Q0 90 35 81 L32 35 46 42 59 12 23 -6Z',grad(0,92,a.shirt,a.shirt,a.shadow),ink,3.4)
 line('M-32 35 L-30 27 M32 35 L30 27',ink,3)
 if(pip)path('M-29 -6 Q-9 10 34 -3 Q39 21 21 20 Q-17 18 -29 -6Z','#ff3030',ink,3.6)
 })
 group(hx,hy,tilt,1,1,()=>{
 oval(0,0,66,66,grad(-62,121,'#1c1b27','#101019'))
 let fx=eye*17
 for(let i of [-1,1]){
 let x=fx+i*21,y=-3-up*7,ry=Math.max(1,(17+alarm*6)*(1-blink))
 c.save();let p=new Path2D;p.ellipse(x,y,13+(alarm*2),ry,i*.06,0,PI*2);paint(p,iv);
 oval(x+eye*11,y-up*ry*.38,6.6,ry*.57,ink)
 c.restore()
 if(alarm>.27)line(`M${x-i*10} ${y-26} q${i*9} -8 ${i*18} -4`,iv,2.5)
 }
 group(fx*.87,30-up*9,0,1,1,()=>{
 if(open>.07){oval(0,0,8+open*6,2+open*10,iv);if(open>.5)oval(0,3,7,open*5,'#ff967a')}
 else if(alarm>.24)path('M-13 4 Q-2 -15 12 4 Q0 0 -13 4',iv)
 else line(pip?'M-12 -2 Q0 8 13 -4':'M-9 0 L9 0',iv,3.7)
 })
 })
 }
 return {group,oval,line,box,path,grad,actor}
}
