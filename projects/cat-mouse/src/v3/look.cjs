const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs'),draw=require('./scene.cjs').create({motion:require('../../../../core/adventure/motion.cjs')})
let ar=process.argv.slice(2).map(Number),w=ar.length===1?1280:384,h=w*9/16,n=Math.min(ar.length,3),out=createCanvas(w*n,h*Math.ceil(ar.length/n)),o=out.getContext('2d')
ar.forEach((t,i)=>{let a=createCanvas(w,h),c=a.getContext('2d');c.scale(w/1280,w/1280);draw(c,{t:t-18});o.drawImage(a,w*(i%n),h*Math.floor(i/n))})
fs.writeFileSync('../../../../temporary/cat-mouse-v3/look.jpg',out.toBuffer('image/jpeg',94))
