function paint(c,f){
 const {actor,ease,draw}=LoreActing
 const {oval:O,line:L}=draw(c)
 const sky=c.createLinearGradient(0,0,0,540)
 ;['#645c99','#ff9e86','#ffe2ab'].forEach((v,i)=>sky.addColorStop(i/2,v))
 c.fillStyle=sky;c.fillRect(0,0,960,540);O('#ffe5a7',745,186,88)
 for(let j=0;j<2;j++)for(let i=0;i<13;i++){
 const x=i*93-45*j,y=216+j*134+70*Math.sin(i*17+j)
 c.fillStyle=j?'#3c487b':'#947099';c.fillRect(x,y,87,540-y);c.fillRect(x+11,y-26,9,26)
 L('#efdff4',4,x,y,x+87,y)
 for(let k=0;k<4;k++)for(let n=0;n<6;n++){
 c.fillStyle=(i*k+n)%5?'#ffffff21':'#ffce94';c.fillRect(x+7+k*20,y+13+n*27,10,14)
 }
 }
 L('#363355',3,-10,57,150,108,360,136,675,123,970,46)
 // Each channel can anticipate or trail the same beat independently.
 function track(keys){
 let v=keys[0][1]
 for(let i=1;i<keys.length;i++)v+=(keys[i][1]-keys[i-1][1])*ease(f,keys[i-1][0],keys[i][0])
 return v
 }
 const yaw=track([[0,0],[20,0],[25,.07],[44,-.7],[51,-.63],[63,-.63],[77,-1],[94,-1],[118,.78],[126,.66],[144,.66],[157,1],[174,1],[193,.29],[200,.35],[211,.35],[226,-.04],[236,0]])
 const chest=track([[0,0],[28,0],[55,-.4],[69,-.4],[86,-.82],[99,-.82],[130,.51],[148,.51],[166,.86],[180,.86],[205,.18],[217,.18],[239,0]])
 const gaze=track([[0,0],[14,0],[18,-1],[51,-.35],[61,-.35],[65,-1],[88,-.6],[93,1],[122,.25],[141,.25],[145,1],[174,.52],[179,-.85],[206,-.1],[225,0]])
 const alarm=track([[0,0],[15,0],[20,.46],[55,.08],[88,.08],[95,1],[132,.6],[160,.3],[176,.3],[193,0]])
 const blink=Math.max(...[32,82,105,183,217].map(k=>Math.exp(-((f-k)**2)/3)))
 const nod=track([[0,0],[24,-2],[34,5],[49,0],[89,0],[94,-3],[106,6],[119,-2],[127,0],[178,0],[188,7],[200,0],[218,3],[233,0]])
 const tilt=track([[0,0],[27,.04],[51,-.08],[78,0],[96,-.09],[121,.08],[134,0],[168,.035],[196,-.1],[233,.03]])
 c.save();c.translate(480,666);c.scale(3.29,3.29)
 actor(c,{x:0,y:0,t:f/30,yaw,chest,tilt,nod,alarm,blink,gaze,smile:ease(f,193,211)})
 c.restore()
}
