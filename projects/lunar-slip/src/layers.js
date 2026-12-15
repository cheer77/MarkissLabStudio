const edge=[[363,708],[390,717],[440,715],[484,724],[533,730],[585,738],[643,750],[705,761],[717,766],[730,782],[760,795],[818,802],[884,799],[916,815]]
function farCut(image,arm){
 const canvas=document.createElement('canvas')
 canvas.width=1122;canvas.height=1402
 const c=canvas.getContext('2d')
 c.drawImage(image,0,0)
 const data=c.getImageData(0,0,1122,1402),px=data.data
 const raw=px.slice()
 for(let y=0;y<1402;y++){
  const j=edge.findIndex(pair=>pair[0]>y)
  const cut=j<1?1122:edge[j-1][1]+(edge[j][1]-edge[j-1][1])*(y-edge[j-1][0])/(edge[j][0]-edge[j-1][0])
  let right=900
  while(right>cut&&raw[4*(1122*y+right)+3]<150)right--
  for(let x=0;x<1122;x++){
   const k=4*(1122*y+x)
   if(arm){
    if(j<1){px[k+3]=0;continue}
    const under=Math.max(0,Math.min(33,(y-363)*.32,(715-y)*.51))
    const z=x-cut+under
    if(z<0){px[k+3]=0;continue}
    const span=Math.max(7,Math.min(right-cut-4,62))
    if(z<under+span && under>0&&right-cut>12){
     const u=z/(under+span)
     const source=cut+5+(span-5)*u
     const src=4*(1122*y+Math.floor(source))
     const frac=source%1
     const dark=Math.min(1,z/2.5)*(.76+.24*u)
     for(let q=0;q<3;q++){
      const ink=[50,34,36][q]
      const color=raw[src+q]*(1-frac)+raw[src+4+q]*frac
      px[k+q]=ink+(color-ink)*dark
     }
     px[k+3]=raw[src+3]*Math.min(1,z+0.3)
    }
   }else if(j>0){
    const dist=cut-x
    if(dist<0)px[k+3]=0
    else if(dist<2.2&&y>379&&y<718){
     for(let q=0;q<3;q++)px[k+q]=[49,31,34][q]
     px[k+3]=Math.min(255,dist*255)
    }
   }
  }
 }
 c.putImageData(data,0,0)
 return canvas
}
// Source-space paths. Fill only the small areas covered by adjacent layers in the drawing.
const sleeve='M220 306L310 294 355 331Q407 320 443 392Q472 460 433 499L426 512Q436 529 402 542Q414 560 388 576L396 597L392 622L383 657L242 665Z'
const lower='M255 614Q273 587 312 582Q377 577 391 602L391 618L378 651L365 676L355 703L353 738L362 758Q378 772 379 790L386 804Q396 847 366 837L355 814L353 801L349 826L355 840Q385 864 374 881L364 883Q363 897 349 894Q348 910 312 894L268 869L265 755Z'
const hand='M211 402L313 396L352 342Q441 331 448 447L423 533L382 581L394 616L362 681L350 744L367 757L383 775L399 842L375 906L246 916L220 751Z'
const tailPath='M44 748H258L269 860L259 910L309 926L278 1056H38Z'
const rim='M420 688L543 696L512 881L390 868Z'
const hem='M279 1076Q357 1008 513 1081Q580 908 598 717Q652 739 721 715L783 1104L860 1077L864 0H890V-2H175V980Z'
const nearLeg='M604 710Q579 893 514 1082Q431 1045 373 1046L369 1076L356 1109L277 1178L259 1396H505L488 1182L540 1093L650 822L681 707Z'
const farLeg='M590 699L715 705L741 860L749 917L728 1032L711 1081L820 1220L836 1377H565L560 1135L575 1077L584 1050L575 975Z'
function canvas(){
 const a=document.createElement('canvas');a.width=1122;a.height=1402
 return a.getContext('2d')
}
function cut(c,img,path){
 c.save();c.clip(new Path2D(path));c.drawImage(img,0,0);c.restore()
}
function fill(c,path,color,stroke=false){
 const shape=new Path2D(path)
 c.fillStyle=color;c.fill(shape)
 if(stroke){c.lineWidth=2;c.strokeStyle='#39272a';c.stroke(shape)}
}
function grad(c,x,y,w,...colors){
 const g=c.createLinearGradient(x,y,x+w,y)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
export function layers(image){
 const base=farCut(image,false),out={}
 const add=id=>{const c=canvas();out[id]=c.canvas;return c}
 const tail=add('tail')
 cut(tail,base,tailPath)
 const lining=add('lining')
 fill(lining,'M280 1066Q289 1108 506 1084Q694 1060 782 1102L821 1031L709 746H390Z',grad(lining,273,900,520,'#b19b90','#402f30','#846e63','#bba497'),true)
 const pants=add('seat')
 fill(pants,'M433 662H751L752 808L611 924L464 887Z','#372626')
 const back=add('backLeg')
 fill(back,'M535 705L687 687L731 1008L608 1071L567 984Z',grad(back,530,900,165,'#211517','#563b30','#49312c'))
 cut(back,base,farLeg)
 const leg=add('leg')
 // A shaded underlap continues behind the coat when the knee advances.
 fill(leg,'M365 1089Q368 1027 417 923L470 718L599 708L587 876L516 1090Q449 1068 365 1089Z',grad(leg,374,1010,147,'#402920','#694838','#42291f'),true)
 fill(leg,'M373 1051L415 936L548 867L519 922L438 985L514 967L507 1042L463 1013Z','#493026')
 fill(leg,'M394 1035L447 1009L487 1033L511 1036L494 1101L414 1082L360 1098Z','#32201e')
 fill(leg,'M389 1032L405 963L492 912L451 969Z','#5a3c31')
 fill(leg,'M391 1054L443 1022L503 1058L502 1089L432 1067Z','#3d271f')
 cut(leg,base,nearLeg)
 // Soften the fixed shadow formerly cast by the coat on the exposed thigh.
 leg.save();leg.globalCompositeOperation='source-atop'
 const knee=leg.createLinearGradient(380,997,404,1129)
 knee.addColorStop(0,'#49302800');knee.addColorStop(.52,'#50342cbc');knee.addColorStop(1,'#56332900')
 leg.fillStyle=knee;leg.fillRect(350,979,165,169)
 fill(leg,'M412 1066L514 1001L500 1034L477 1042L435 1082L381 1092Z','#35221d72')
 leg.restore()
 out.far=farCut(image,true)
 const body=add('body')
 cut(body,base,hem)
 body.clearRect(0,710,265,366)
 body.save();body.globalCompositeOperation='destination-out'
 fill(body,sleeve,'black');fill(body,hand,'black');fill(body,tailPath,'black')
 body.restore()
 // Coat continuation under the arm and hand; fixed grain follows the same mesh.
 body.save();body.globalCompositeOperation='destination-over'
 fill(body,'M337 346L385 327L472 389L459 522L403 587L351 546Z',grad(body,346,460,96,'#ceb7ae','#937872','#d8c6b8'))
 fill(body,'M378 714L420 726L377 950L307 933Q334 830 378 714Z',grad(body,310,820,96,'#b3978c','#eedcd0','#cdb5aa'),true)
 body.restore()
 // Blend the missing strip of fabric below the wrist into the existing long fold.
 body.save()
 body.globalCompositeOperation='destination-out'
 fill(body,'M244 679L385 693Q349 797 306 939L213 951Z','#000')
 body.restore()
 body.save()
 const panel='M380 704Q346 797 306 939L331 939L395 843L406 755Z'
 const cloth=grad(body,310,812,92,'#c2a89d','#ebd9ce','#f6e8df')
 body.clip(new Path2D(panel))
 body.fillStyle=cloth;body.fillRect(300,685,120,264)
 fill(body,'M412 713L387 854L320 948L369 853Z','#c6aea3')
 fill(body,'M380 705L400 742L375 793L345 841Z','#e7d4cb')
 body.restore()
 body.beginPath();body.moveTo(385,693);body.quadraticCurveTo(348,797,306,938);body.strokeStyle='#493536';body.lineWidth=2;body.stroke()
 const pocket=add('pocket')
 cut(pocket,base,rim)
 pocket.save();pocket.globalCompositeOperation='source-atop'
 const depth=grad(pocket,405,820,116,'#5b332213','#ffffff00','#ffebce13','#61392b18')
 pocket.fillStyle=depth;pocket.fillRect(380,669,175,226);pocket.restore()
 const upper=add('upper')
 cut(upper,base,sleeve)
 upper.save();upper.globalCompositeOperation='destination-out'
 fill(upper,'M240 557Q319 606 396 560L427 671H236Z','#000')
 upper.restore()
 upper.save();upper.globalCompositeOperation='destination-over'
 fill(upper,'M279 567Q287 536 336 532Q385 540 388 582Q392 617 360 620Q280 649 269 571Z',grad(upper,267,550,120,'#ac9089','#e0ccc4','#876c62'),true)
 upper.restore()
 const fore=add('fore')
 cut(fore,base,lower)
 fore.save()
 fore.globalCompositeOperation='destination-out'
 fill(fore,'M371 651L392 622L412 606L394 683Z','#000')
 fill(fore,'M231 663L265 639L273 689L273 764L225 766Z','#000')
 fore.restore()
 const shade=add('opening')
 fill(shade,'M421 690Q470 667 541 699L516 724L430 709Z','#513736',true)
 return out
}
