import {display} from './display.js'
const pack=await (await fetch('/character.json')).json()
const svg=await (await fetch('/layers.svg')).text()
const defs=svg.slice(svg.indexOf('<defs>'),svg.indexOf('</defs>')+7)
const img=new Image(),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
function wrap(w,h,body){
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w*2+'" height="'+h*2+'" viewBox="0 0 '+w+' '+h+'" stroke="#26203f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none">'+defs+body+'</svg>'
}
const place=(x,y,s,body)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+body+'</g>'
async function raster(data,png=false){
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(data)
 await img.decode();canvas.width=img.width;canvas.height=img.height;ctx.drawImage(img,0,0)
 return canvas.toDataURL(png?'image/png':'image/jpeg',.98).split(',')[1]
}
const backdrop=`<defs>
<radialGradient id="reef"><stop stop-color="#2f7894"/><stop offset="1" stop-color="#192345"/></radialGradient>
<radialGradient id="halo"><stop stop-color="#fffca9"/><stop offset=".35" stop-color="#ffdc60" stop-opacity=".55"/><stop offset="1" stop-color="#ffe179" stop-opacity="0"/></radialGradient></defs>
<rect width="960" height="540" fill="url(#reef)" stroke="none"/>
<g opacity=".36" stroke="#7eeed8"><path d="M56 540V0M893 0V540M0 457H960" stroke-width="12"/>
<circle cx="729" cy="199" r="151" stroke-width="9"/><circle cx="729" cy="199" r="136" stroke-width="2"/></g>
<path d="M0 540V393Q108 420 75 295Q146 338 110 452Q136 403 188 394L151 540M960 540V268Q873 347 904 444Q874 386 784 400L865 540" fill="#142040" stroke="none"/>`
const smooth=gsap.parseEase('sine.inOut')
window.device='Markiss SVG / Canvas'
window.draw=async t=>{
 const S=(a,b)=>smooth(Math.max(0,Math.min(1,(t-a)/(b-a))))
 const shock=S(1.16,1.51)-S(1.83,2.52),lift=S(2.44,3.98),happy=S(4.16,4.52)
 const close=t>=2.23,z=close?1.82:1.124,ox=close?362:383,oy=close?608:382
 const blink=Math.max(...[1.13,2.24,4.21,5.75].map(b=>Math.exp(-(((t-b)/.064)**2))))
 const bob=4*Math.sin(t*3)+9*(S(.9,1.18)-S(1.18,1.4))-6*shock
 const palm=[76+66*lift+26*Math.sin(lift*Math.PI),10-108*lift+6*(S(4.12,4.35)-S(4.35,4.72))+3*Math.sin(t*4),184-108*lift+7*(S(4.12,4.35)-S(4.35,4.72)),lift>.26?'open':'relaxed']
 const state={view:close?'quarter':'front',emotion:happy>.6?'joy':shock>.28?'surprise':t>.86?'curious':'neutral',
  lids:[blink,blink],gaze:[10*S(.68,.92),-6*S(.68,.92)+15*S(2.54,4.15)],nod:.06*Math.sin(t*2)-.14*shock+.13*happy,
  lean:-.115*shock+.055*happy,drop:bob,ears:15*shock-9*happy+3*Math.sin(t*4),tail:6*Math.sin(t*3)-14*(S(1.31,1.66)-S(1.66,2.38)),size:1-.34*shock+.12*happy,shock,happy,lift,
  hands:[[-68-31*shock,7-51*shock,168+44*shock,'relaxed'],palm]}
 let body=backdrop+(close?'':'<ellipse cx="383" cy="516" rx="131" ry="12" fill="#121833" opacity=".66" stroke="none"/>')
 for(let i=0;i<17;i++)body+='<circle stroke="#9de6ef" stroke-width="2" opacity=".27" cx="'+(100+i*173%752)+'" cy="'+(570-(i*87+t*21)%635)+'" r="'+(3+i%8)+'"/>'
 body+=place(ox,oy,z,display(pack,state))
 const a=S(.35,1.64),b=S(2.65,4.35)
 const x=1020-322*a-14*b+12*Math.sin(4*t)*(1-b),y=100-4*a+252*b+13*Math.sin(t*5)*(1-b)+5*Math.sin(t*4)
 body+=place(x,y,1+.12*Math.sin(t*6),`<circle r="93" fill="url(#halo)" stroke="none"/><path fill="#cbfbff" stroke-width="3" d="M0 0Q-39 -25 -17 -34Q-3 -35 0 0Q15 -43 26 -28Q30 -11 0 0"/><ellipse rx="18" ry="15" fill="#ffdd48" stroke-width="4"/><path d="M-9 -4v4M0 -4v4" stroke-width="3"/>`)
 return raster(wrap(960,540,body))
}
