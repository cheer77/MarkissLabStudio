// Original cut-paper illustration plates. Coordinates in local design units.
import sharp from 'sharp';
import fs from 'node:fs';
const out=import.meta.dirname+'/../images/';
let seed=502;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const P=(d,f,s='none',w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const R=(x,y,w,h,f,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"/>';
const E=(x,y,a,b,f)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'"/>';
const G=(t,b,o=1)=>'<g transform="'+t+'" opacity="'+o+'">'+b+'</g>';
const at=(x,y,b,k=1)=>G('translate('+x+' '+y+') scale('+k+')',b);
const grad=(id,...colors)=>'<linearGradient id="'+id+'" x2="0" y2="100%">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
const fill=id=>'url(#'+id+')';
const ink='#241a30',deep='#192239',honey='#ffcc70',cream='#ffe8aa',tile='#b9543b';
const defs=grad('sky','#48557c','#fc9372','#ffe896','#ffd7a2')+grad('sun','#fffde0','#ffda7c')+
grad('oven','#bc4b24','#ff8b23','#ffd468')+grad('wall','#342238','#9d4840','#df8952')+
grad('brick','#dc7450','#843338')+grad('crust','#ffd16b','#df7626','#853123')+
grad('face','#f68c4e','#ffbd77','#ed8751')+grad('hair','#552838','#291a30','#1f182b')+
grad('shirt','#3ca69c','#20627a','#203251')+grad('wood','#a64f34','#431b2c')+
grad('cloth','#f07848','#bd3935','#761f35');
async function plate(name,art,w=1600,h=900,scale=1.5){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w*scale+'" height="'+h*scale+'" viewBox="0 0 '+w+' '+h+'"><defs>'+defs+'</defs>'+art+'</svg>';
 const {data,info}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 // Pigment fixed to each painted surface.
 for(let i=0;i<data.length;i+=4){
   const grain=(rand()+rand()-1)*13;
   for(let j=0;j<3;j++)data[i+j]=Math.min(255,Math.max(0,data[i+j]+grain));
 }
 await sharp(data,{raw:info}).png().toFile(out+name+'.png');
}
function pine(x,y,k,color){
 return at(x,y,P('M-16 0 Q7 -155 -10 -225 L-74 -272 L-8 -240 L20 -318 L9 -228 L77 -265 L12 -214 L6 0Z',color)+
 rep(42,i=>{const a=rand()*2-1;return E(a*103,-255-rand()*45*(1-a*a),20+rand()*36,12+rand()*20,color)}),k);
}
function town(y,col,shade,roof,k){
 return rep(28,i=>{
   const w=60+rand()*65;
   return at(i*71-60,y-rand()*102,R(0,0,w,370,col)+R(w*.6,0,w*.4,370,shade)+
    P('M-9 0 L12 -16 H'+(w-15)+' L'+(w+7)+' 0Z',roof)+R(0,0,w,6,shade)+
    rep(6,j=>R(11+(j%3)*w*.28,17+Math.floor(j/3)*36,10,19,shade)),k)
 });
}
await plate('dawn',R(0,0,1600,900,fill('sky'))+E(1125,365,136,136,fill('sun'))+
 rep(30,i=>G('',E(rand()*1600,120+rand()*320,25+rand()*176,rand()*8,'#ffecba'),.32))+
 P('M0 464 Q145 329 287 391 T611 417 Q830 285 1030 420 Q1310 484 1600 307 V900 H0Z','#ce7d75')+
 P('M0 518 Q111 391 350 470 T850 483 Q1198 343 1600 468 V900 H0Z','#aa626c')+
 town(542,'#f8ac70','#ce7160','#ad4c4a',1)+pine(1235,546,.48,'#995363')+pine(1340,550,.34,'#995363')+
 rep(16,i=>at(i*116-20,527,R(-8,-18,116,22,'#ac5251')+P('M0 180 V0 H116 V180 H95 V57 A40 40 0 0 0 15 57 V180Z','#b85b56')))+town(679,'#ac5960','#763851','#80354a',1.3));
const arch=(lit)=>R(-2,0,65,84,lit?'#efa96b':'#ac5753')+
 P('M10 80V37A21 23 0 0 1 52 37V80Z',lit?'#984349':'#552b42')+
 P('M18 80V41Q21 15 44 20Q11 2 10 38V80Z',lit?'#74303b':'#362439')+
 R(-2,6,7,70,lit?'#ffcd81':'#cc7260')+R(-5,6,14,6,lit?'#ffdb90':'#da835b')+R(-3,75,10,6,'#73354a')+
 R(-2,0,65,5,lit?'#ba5641':'#71364b')+R(-2,0,65,2,honey);
let arena='';
for(let i=0;i<17;i++){
 const a=-1.52+i*.18,b=a+.18,x=641+454*Math.sin(a),w=454*(Math.sin(b)-Math.sin(a));
 const y=223+80*Math.cos(a);
 arena+=G('matrix('+w/61+' '+(80*(Math.cos(b)-Math.cos(a))/61)+' 0 1 '+x+' '+y+')',
   R(-1,0,64,415,i>9?'#ffb96a':'#a24e50')+
   rep(3,j=>at(0,70+83*j,arch(i>9)))+R(-1,0,64,7,'#6e3043')+R(-1,0,64,3,cream)+
   R(20,25,17,29,i>9?'#974143':'#582a43')+R(1,8,7,60,i>9?'#ffe285':'#d27659')+
   R(0,64,63,5,'#733047')+R(0,-24,3,24,'#773c4c'));
}
await plate('forum',arena+town(691,'#d47954','#773447','#ae433a',1)+pine(1310,740,1.15,'#443149')+
pine(1450,680,.86,'#493149')+pine(215,705,.83,'#493149')+town(830,'#974342','#47243c','#70253a',1.18));
function roof(x,y,s){
 return at(x,y,P('M0 0 H500 L665 200 H-124Z','#80253a')+
 rep(6,j=>rep(12,i=>at(i*49-42-j*12,y*0+j*32,P('M0 0L-12 37Q8 52 41 36L49 0Z',i%3?'#ac4137':'#933737')+P('M4 0L-9 34Q-2 44 6 36L16 0Z','#e47242')+P('M-8 39L4 2','none','#ffb062',3))))+
 R(-146,208,703,72,ink),s);
}
await plate('terrace',roof(50,669,1.2)+roof(1070,723,1.3)+pine(193,893,1.83,deep)+pine(1477,947,1.55,deep)+
 P('M0 826L760 916L1600 800V900H0Z',ink));
const jug=(x,y,k)=>at(x,y,P('M-21 -160C-87 -199 -87 -86 -39 -86 M19 -160C86 -199 87 -86 39 -86','none','#6d2c37',14)+
 P('M-24 -175H24Q9 -134 38 -113C81 -77 28 -30 16 -9H25V0H-25V-9H-16C-31 -28 -78 -82 -38 -113Q-12 -140 -24 -175Z',fill('brick'),ink,4)+
 P('M-15 -164Q-9 -122 -29 -105Q-47 -78 -30 -59Q-34 -93 -12 -107Z','#f69955')+
 R(-28,-180,56,10,'#ee9454',4)+P('M-48 -94Q0 -80 48 -94M-51 -85Q0 -70 51 -85','none',ink,5),k);
function loaf(){
 return E(0,15,139,65,'#632436')+E(0,-2,140,68,fill('crust'))+
 rep(8,i=>G('scale(1 .49) rotate('+i*45+')',P('M0 0Q35 -8 129 1Q80 13 0 0','#9c3922')+
 P('M12 -5Q60 -17 118 -6','none','#ffdb83',5)))+
 rep(58,i=>{const a=rand()*6.28,r=rand()*114;return E(Math.sin(a)*r,Math.cos(a)*r*.43,1+rand()*3,1.6,i%2?'#ffdc8c':'#ac492a')});
}
let bakery=R(0,0,1600,900,fill('wall'))+rep(200,i=>G('',R(rand()*1600,rand()*900,30+rand()*97,rand()*36,'#ffb465',6),.07))+
 rep(5,i=>R(i*410-50,0,49,900,'#422137'))+R(0,90,1600,64,ink)+R(0,149,1600,8,'#ba5340')+
 P('M615 0L0 375V294L470 0ZM955 0L1600 415V344L1100 0Z','#331d30')+
 R(0,241,605,500,'#532438')+R(25,257,504,448,'#2c1a31')+
 rep(2,i=>R(0,439+210*i,593,33,'#873340')+R(0,439+210*i,599,8,'#fa9550'))+
 jug(153,436,1.05)+jug(274,435,.73)+jug(412,439,1.1)+at(152,593,loaf(),.74)+at(326,619,loaf(),.48)+at(340,560,loaf(),.53)+
 P('M600 800V585A409 409 0 0 1 1418 585V800Z',fill('brick'),ink,12)+
 rep(17,i=>G('translate(1009 586) rotate('+(i*180/17-90)+')',P('M0 -396L72 -390L54 -309L0 -310Z',i%3?'#ae4133':'#d65d36','#622737',4)+P('M6 -319L55 -317','none','#f5984f',6)))+
 P('M703 675V585A306 306 0 0 1 1315 585V675Z','#39172a')+
 P('M733 666V586A280 267 0 0 1 1285 586V666Z',fill('oven'))+
 rep(4,i=>R(610,662+i*65,800,55,i%2?'#6a2733':'#4a1f2c'))+R(572,661,880,28,'#fdac54')+
 jug(1492,775,1.7)+R(0,786,1600,130,ink);
await plate('bakery',bakery);
await plate('bench',R(0,699,1600,201,fill('wood'))+R(0,699,1600,10,'#ffb461')+
 rep(76,i=>G('',E(rand()*1600,730+rand()*169,10+rand()*178,1+rand()*3,ink),.39))+
 jug(176,761,2.25)+jug(1492,788,1.56)+at(1325,788,loaf(),1.06)+at(296,816,loaf(),1.23));
await plate('bread',at(160,94,loaf()),320,190,4);
function boy(mood,closed){
 const hungry=mood==='grin', sleepy=mood==='sleep';
 const tunic=P('M52 808Q56 574 169 535L270 492L365 504Q521 534 549 622L584 810Z',fill('shirt'),ink,9)+
 P('M155 546Q86 615 67 772L131 809L174 643L205 726L199 604L318 672L445 557L537 703L513 602L374 508Z','#19506a')+
 P('M65 778Q90 622 192 541L153 546Q55 591 42 790Z','#ef9358')+
 P('M163 542Q202 659 325 695Q431 644 458 548L423 531L301 614L199 523Z',ink)+
 P('M169 534Q211 638 324 675Q411 638 449 545L429 535L319 650L190 525Z',honey)+
 P('M202 505Q235 594 325 630Q400 582 426 518L364 498L355 411L237 406L245 495Z','#c76040',ink,8)+
 P('M251 498L374 570L390 513L356 408L239 414Z','#823037')+
 P('M215 530Q246 645 318 716Q419 601 412 540','none',ink,6)+
 E(318,725,36,39,ink)+E(318,724,31,32,'#df7931')+E(314,717,26,26,honey)+
 P('M295 720L316 699L335 720L314 733Z','#bb5629')+
 P('M93 750L162 621L129 760M437 700L464 591L513 768L467 669L452 788','#388885');
 const eye=(x,y,k)=>at(x,y,
   (closed?P('M-38 2Q-8 25 36 -1','none',ink,9):
   P('M-39 6Q-37 -39 -1 -43Q39 -47 41 2Q28 42 -8 34Q-37 29 -39 6Z','#fff3cf',ink,5)+
   E(hungry?13:7,hungry?6:-1,24,32,'#893a25')+E(hungry?14:7,hungry?4:-4,18,26,ink)+
   E(1,-16,8,9,'#fffae5')+E(19,5,3,3,cream)+
   (sleepy?P('M-45 0Q-5 -3 47 -10L44 -48L-1 -62L-43 -38Z','#f59452')+P('M-43 0L42 -9','none',ink,8):
   P('M-41 -1Q-33 -49 6 -44Q37 -40 42 -5','none',ink,8)))+
   G('translate(0 '+(sleepy?10:hungry?-12:0)+') rotate('+(hungry?12:-6)+')',
   P('M-48 -57Q-14 -91 35 -66L33 -55Q-11 -64 -48 -51Z',ink))+
   P('M-19 42Q-3 49 14 42','none','#cb6044',4),k);
 const face=E(288,267,203,222,fill('hair'))+
 P('M142 262Q130 91 319 104Q487 116 486 270L478 340Q500 402 423 455Q366 510 290 478Q173 447 156 363Z',fill('face'),ink,8)+
 P('M157 280Q160 393 282 456Q346 489 389 467Q359 510 269 469Q194 436 151 358Z','#d16444')+
 P('M173 288L214 277L233 210Q291 243 326 207Q405 230 453 196L476 260L482 216L404 127L205 158Z','#dc6842')+
 E(156,343,52,55,'#f19555')+P('M190 329C159 267 80 292 109 357Q129 404 176 392','none',ink,8)+
 P('M127 339Q142 309 169 345Q137 342 159 370','none','#a34136',9)+
 P('M140 313Q106 325 133 360','none',honey,6)+
 E(260,380,42,19,'#ef7750')+E(447,369,27,15,'#ed774c')+
 eye(282,310,1.08)+eye(429,302,.91)+
 P('M361 317Q363 343 389 354L368 368L351 364','#dd6947','#9c3d32',5)+
 P('M365 343L378 354L357 354',cream)+
 (hungry?P('M292 390Q339 413 418 385Q386 468 312 422Z',ink,ink,6)+
 P('M307 396Q360 410 405 392L390 406Q347 416 315 406Z','#fff6cf')+
 P('M330 426Q351 413 381 424Q359 442 330 426','#f47d68'):
 sleepy?P('M334 416Q363 403 388 412','none',ink,7):E(361,411,16,19,ink)+E(364,418,10,7,'#f98164'))+
 rep(9,i=>E(i<6?229+i*11:420+(i-6)*11,367+(i*7%17),3.7,3,'#a64231'))+
 P('M200 359L247 339L228 352L257 345L214 370L229 357Z','#ffe3aa')+
 P('M470 334Q490 390 425 439','none','#ffda7c',6);
 const locks=P('M105 284C35 248 47 177 87 154Q66 95 158 90Q177 15 266 50Q333 2 384 62Q481 29 487 119Q555 159 482 233L447 181Q409 223 335 190Q277 243 230 200Q213 267 181 262L167 310L129 275Z',fill('hair'),ink,9)+
 P('M86 200Q39 130 153 94Q104 99 108 64Q127 88 164 72Q213 20 278 59Q319 -2 395 64Q471 39 489 117Q423 53 375 98Q337 50 287 98Q232 56 184 131Q126 125 86 200Z','#73333a')+
 P('M82 160Q95 110 166 95Q198 29 273 57Q325 11 379 63Q306 26 286 81Q211 53 187 112Q129 118 82 160Z','#bf553b')+
 P('M87 238Q149 257 141 194Q181 210 207 174Q146 193 156 148M222 191Q260 217 307 164Q271 167 264 126M335 183Q386 224 451 160Q386 194 365 130M114 235L162 303L180 234',ink)+
 P('M109 180Q138 140 172 149M207 103Q229 85 247 103M308 97Q334 69 373 114M409 100Q449 81 466 116','none','#9a4438',7)+
 P('M87 232Q45 221 52 166Q57 193 87 185M482 155Q533 164 535 128Q549 199 481 203',ink);
 return tunic+G('rotate('+(sleepy?5:hungry?7:-4)+' 300 472)',face+locks);
}
for(const mood of ['sleep','alert','grin'])for(const closed of [false,true])
 await plate(mood+(closed?'Shut':''),boy(mood,closed),620,800,2);
