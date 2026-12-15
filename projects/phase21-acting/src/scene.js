// Pose-to-pose exposures. The SVG stays separate from shot timing.
const xml=await (await fetch('/acting.svg')).text()
const svg=new DOMParser().parseFromString(xml,'image/svg+xml')
const el=id=>svg.getElementById(id)
const attr=(id,k,v)=>el(id).setAttribute(k,v)
const put=(id,x,y,r=0,s=1)=>attr(id,'transform','translate('+x+' '+y+') rotate('+r+') scale('+s+')')
const img=new Image(),frame=document.createElement('canvas')
frame.width=1920;frame.height=1080
const ctx=frame.getContext('2d')
window.device='SVG / Canvas'
const smooth=gsap.parseEase('sine.inOut')
// frame, head x/y, angle, ball x/y, gaze offsets, brow lift
const poses=[
 [0,311,267,7,672,438,13,12,1],
 [14,318,277,10,672,444,14,12,2],
 [35,321,248,-4,600,275,14,6,9],
 [43,324,252,-2,605,286,15,7,7],
 [57,347,250,6,604,283,15,5,11],
 [69,352,251,7,604,282,15,4,11],
 [76,358,265,9,599,291,14,4,2],
 [82,272,228,-11,702,370,15,6,9],
 [86,281,235,-8,685,365,14,5,8],
 [87,367,300,-9,788,473,13,10,0],
 [95,390,326,-6,774,480,13,11,-4],
 [111,391,324,-6,774,480,13,11,-4],
 [126,405,304,-3,764,465,13,10,8],
 [143,408,302,-3,761,461,14,10,9],
 [150,383,272,3,774,460,14,11,15],
 [158,390,285,1,769,464,14,10,13],
 [170,394,284,1,765,460,14,10,13],
 [183,413,305,6,745,430,14,9,6],
 [197,414,301,6,745,428,14,9,6]]
window.draw=async t=>{
 const f=Math.round(t*30),k=poses.findIndex(p=>p[0]>=f),a=poses[Math.max(0,k-1)],b=poses[k]
 const u=smooth((f-a[0])/(b[0]-a[0]||1))
 const [,x,y,r,X,Y,g,h,l]=a.map((v,i)=>v+(b[i]-v)*u)
 const close=f>=87,s=close?1.46:1
 put('head',close?x:Math.min(x,335),y+(close?5:0),r,s)
 attr('angle','href',close?'#front':'#profile')
 put('orb',X,Y,0,close?1.42:1)
 put('star',0,0,f<76?-12+f*.23:4)
 attr('sleeve','d','M435 398 Q492 395 '+(X-140)+' '+(Y+93)+' l94 51 Q496 662 419 555')
 put('left',close?-57:-13,-1,0,close?1:1.04)
 put('right',close?57:99,close?-1:-5,0,close?1:.86)
 const left=f>=78&&f<146,right=f>=78&&f<116,blink=f>=23&&f<=25||f>=171&&f<174
 for(const [id,shut] of [['L',left],['R',right]])attr(id,'href',shut||blink?'#shut':'#eye')
 const peek=f>=116&&f<137
 const edge=peek?18-84*smooth((f-116)/21):-70
 attr('opening','y',edge)
 attr('lid','opacity',peek?1:0)
 put('lid',0,edge,0,Math.sqrt(Math.max(.04,1-(edge/70)**2)))
 svg.querySelector('.pupil').setAttribute('transform','translate('+g+' '+h+') scale(.93)')
 attr('brows','d',close?
 (left?'M-88 -38 Q-62 -54 -29 -32':'M-87 -68 q22 '+(-l-4)+' 49 -5')+
 (right?' M29 -32 Q59 -54 88 -38':' M34 -68 q23 '+(-l-6)+' 49 -1'):
 'M-44 -67 q28 '+(-l-4)+' 54 3 M79 -66 q18 '+(-l-4)+' 36 0')
 put('snout',close?0:54,35)
 attr('mouth','fill',f>=146&&f<174||f>=69&&f<87?'#592534':'none')
 attr('mouth','d',f>=174?'M-30 21 Q-17 42 0 23 Q17 42 30 21':f>=146||f>=69&&f<87?'M-10 33 C-10 14 10 14 10 33 C10 48 -10 48 -10 33':left?'M-21 29 q7 -9 14 -2 t14 0 t14 0':'M-19 23 Q-5 34 0 21 Q8 34 19 23')
 const light=Math.max(0,Math.min(1,(f-63)/15))
 attr('light','opacity',light)
 attr('shine','opacity',light*(.36+.13*Math.cos(f*.19)))
 attr('glints','opacity',light)
 attr('flash','opacity',Math.max(0,1-Math.abs(f-82)/7))
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
 await img.decode()
 ctx.drawImage(img,0,0)
 return frame.toDataURL('image/jpeg',.98).split(',')[1]
}
