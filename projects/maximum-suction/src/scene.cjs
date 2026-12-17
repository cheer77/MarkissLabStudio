const {state}=require('./moves.cjs')
const {view,keys}=require('../../../core/adventure/contact.cjs')
const players=require('../../../core/adventure/players.cjs')
const lab=require('./lab.cjs')
const board=require('./board.json')
function camera(f){
 const k=(...v)=>keys(f,...v)
 if(f<90)return board.shots.dial.wide
 if(f<360)return [k(90,569,154,475,201,414),k(90,-148,171,-125),k(90,1.34,180,1.75,244,1.75,350,1.75)]
 if(f<510)return [k(360,612,421,732,480,755),k(360,-163,443,-182),k(360,1.28,431,1.53,497,1.46)]
 if(f<660)return [k(510,635,578,585,659,399),k(510,-147,574,-126,651,-151),k(510,1.22,581,1.33,650,1.76)]
 return [k(660,393,727,389,791,402),-149,k(660,1.78,724,1.84,812,1.86)]
}
function painter(c,cast,observe){
 const {api,actor,hat,fingertips}=players(c,cast),{backdrop,rail,gear}=lab(c,api)
 function draw(f,w,style='color'){
   const m=state(f),cam=camera(f)
   c.save();view(c,cam,w)
   if(style==='color'){
     backdrop((cam[0]-580)*.19)
     for(const [x,y,r] of [[m.cg.x,0,66],[m.pg.x,0,56],[m.kg.x,m.kg.y<-68?-91:0,49]])api.oval(x,y,r,7,'#23405540')
     gear(m);rail()
   }
   if(style==='lineup'){
     actor({...m.cat,g:{...m.cg,x:125},fin:true},0)
   }
   const brim=()=>{
     observe?.('hat')
     hat('pip',m.hat)
     if(f>=575&&f<=733){
       const [x,y]=m.kg.world(m.kit.pose.arms[0].end)
       api.oval(x+2,y,7,5,cast.kit.glove,'#162337',2.4,-.23)
     }
   }
   observe?.('kit')
   actor(m.kit,m.t)
   if(m.owner==='kit'&&f<701)brim()
   observe?.("pip")
   actor(m.pip,m.t)
   observe?.("cat")
   actor(m.cat,m.t)
   if(m.owner!=='kit'||f>=701)brim()
   if(f>=773&&f<=824){observe?.("paw");fingertips(m.cg,m.cat.arms[1])}
   c.restore()
 }
 return draw
}
exports.painter=painter
exports.camera=camera
exports.create=({canvas,cast,tl})=>{
 const draw=painter(canvas.getContext('2d'),cast)
 return (_,s)=>draw(Math.round(s.t*tl.fps)*30/tl.fps,tl.width)
}
