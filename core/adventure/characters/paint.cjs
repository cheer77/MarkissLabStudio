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
 return {group,oval,line,box,path,grad}
}
