// Adapt the immutable stand-alone pilot to the studio canvas API. Materialize
// only the derived module under temporary. Fail closed if its anchors change.
const fs=require('node:fs')
exports.create=({tl,temp})=>{
 const q=tl.cues
 const local=(id,shot)=>q[id]-tl.list.find(s=>s.name===shot).start/tl.fps
 let code=fs.readFileSync(__dirname+'/film.cjs','utf8')
 const edit=(a,b)=>{
   if(!code.includes(a))throw Error('Pilot revision changed: '+a)
   code=code.replaceAll(a,()=>b)
 }
 edit('../core/motion.cjs','../../library/animations/adventure.cjs')
 for(const f of ['story.json','shots.cjs','cast.json'])edit('./'+f,'../../projects/first-class/src/'+f)
 edit('E(l,.66,.9)*(1-E(l,1.48,1.69))','E(t,Q.claw,Q.claw+.24)*(1-E(t,Q.hide-.21,Q.hide))')
 edit('leap((l-.47)/.72,1)','leap((t-Q.takeoff)/(Q.land-Q.takeoff),1)')
 edit('E(l,.65,.79)','E(t,Q.breakBoard,Q.breakBoard+.14)')
 edit('const release=1.22,g=clip01((l-release)/1.07)','const release=l+Q.release-t,g=clip01((t-Q.release)/(Q.landBag-Q.release))')
 edit('26*max(0,l-1.42)**2','47*(1-exp(-(max(0,l-1.42)**2)))')
 edit('171+58*l+27*l*l','286+58*l+27*l*l')
 edit("if(bag){move(116",`box(-19,-11,53,14,2,'#fec747',ink,3)
 for(let i=0;i<4;i++)line([[-16+i*13,1],[-9+i*13,-10]],ink,5)
 if(bag){move(116`)
 edit('let q=E(l,.58,.73)','let q=E(t,Q.hear,Q.hear+.15)')
 edit("case 'decide':{",`case 'decide':{
   if(t>=Q.insert&&t<Q.back){
     // Match the toss geography. The open stern, striped lip and toe are in one shot.
     const boat=140+30*(t-Q.insert),dy=2*sin(t*4)
     ferry(boat,dy,1,t,true)
     pier(-1200,0,0)
     actor('pip',-56,0,t,{lean:.17,bend:.25,look:1,shock:.55})
     pier(-1200,0,0,false,0,true)
     break
   }`)
 edit('const look=ramp(l,0,-1,.49,-1,.62,1,1.04,1,1.17,-1)','const look=ramp(t,0,-1,Q.lookAcross,-1,Q.insert-.03,1,Q.back,1,Q.back+.12,-1)')
 edit("if(['listen','decide'].includes(name))","if(['listen','decide'].includes(name)&&!(t>=Q.insert&&t<Q.back))")
 edit('let shake=name===',`if(t>=Q.insert&&t<Q.back){cx=85;cy=-76;z=format==='wide'?2.02:1.4}
 let shake=name===`)
 edit('let r=E(l,.61,1.65),p=E(l,1.65,2.42)','let r=E(l,cueLocal.pull,cueLocal.lift),p=E(l,cueLocal.lift,cueLocal.ground)')
 edit('reach=E(l,0,.42)*(1-E(l,1.65,1.99))','reach=E(l,0,cueLocal.grip)*(1-E(l,cueLocal.lift,cueLocal.letGo))')
 // Counter the eight-unit hip shift with a fixed stance in world coordinates.
 edit('const {waist:w,shoulder:a,legs,arms}=pose',`const {waist:w,shoulder:a,legs,arms}=pose
 if(o.lock)for(let [i,leg] of legs.entries()){
   const fixed=solve(w,[(i?20:-20)+o.lock,-11],39,1)
   if(fixed.miss>.00001)throw Error('support')
   Object.assign(leg,fixed)
 }`)
 edit('let po={lean:','let po={lock:px-121,lean:')
 edit('const {rig,leap,camera,plan}', 'const {rig,leap,camera,plan,solve}')
 edit('128+8*sin(l*5))/.92','134+8*sin(l*5))/.92')
 edit('E(l,.95,1.24)','E(t,Q.smile,Q.smile+.29)')
 edit('f=E(l,1.06,1.35)','f=E(t,Q.reveal,Q.reveal+.29)')
 edit("module.exports={init,frame,grab,luggage,toss}",`module.exports={init,frame,grab,luggage,toss,setup(q,a,board){
   Q=q;cueLocal=a;Object.assign(shots,board)
 }};let Q,cueLocal`)
 const file=temp+'/pilot-'+require('node:crypto').createHash('sha256').update(code).digest('hex')+'.cjs'
 if(!fs.existsSync(file))fs.writeFileSync(file,code,{flag:'wx'})
 if(fs.readFileSync(file,'utf8')!==code)throw Error('Pilot adapter mismatch')
 const film=require(file)
 film.setup(q,Object.fromEntries(['pull','lift','ground','grip','letGo'].map(k=>[k,local(k,'help')])),Object.fromEntries(tl.list.map(s=>[s.name,s])))
 film.init(tl.mode,tl.width,tl.fps,{shots:tl.list.map(s=>[s.name,s.seconds,s.intent])})
 return (_,s)=>film.frame(s.start+Math.round(s.u*(s.end-s.start)))
}
