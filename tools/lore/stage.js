window.prepare = async ({scene,files,characters,seed})=>{
  const canvas=document.querySelector('canvas'),W=canvas.width,H=canvas.height;
  const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  const images=new Map();
  await Promise.all(files.map(async id=>{
    const im=new Image();im.src='/'+id;await im.decode();images.set(id,im);
  }));
  const {ease,lerp,state,fx}=motion;
  const planes=['background','midground','character','foreground'];
  window.draw=f=>{
    if(!Number.isInteger(f)||f<0||f>=scene.frames)throw Error('Bad frame');
    const shot=scene.shots.find(s=>f<s.out),n=f-shot.in,u=n/Math.max(1,shot.out-shot.in-1);
    const {stage,camera:a}=shot,b=a.to??a,k=ease(u),z=lerp(a.zoom,b.zoom,k);
    const items=stage.sprites.map(s=>[s,state(s,shot,n)]);
    const track=items.find(([s])=>s.target===a.track);
    const dx=lerp(a.x,b.x,k)-.5+(track?track[1].x-track[0].x:0);
    const dy=lerp(a.y,b.y,k)-.5+(track?track[1].y-track[0].y:0);
    c.fillStyle='#23192c';c.fillRect(0,0,W,H);
    c.imageSmoothingQuality='high';
    for(const [s,v] of items.sort(([s],[r])=>planes.indexOf(s.plane)-planes.indexOf(r.plane))){
      const id=v.image??characters.find(ch=>ch.id===s.target)?.assets[0]??s.target;
      const im=images.get(id);
      const rect=s.atlas?Hybrid.cel(s.atlas,n,im.width,im.height):[0,0,im.width,im.height];
      const fit=s.fit==='cover'?Math.max(W/rect[2],H/rect[3]):
        s.fit==='contain'?Math.min(W/rect[2],H/rect[3]):H/rect[3];
      const w=rect[2]*fit*s.size*v.scale,h=rect[3]*fit*s.size*v.scale;
      c.save();
      c.translate(W/2+(a.shake??0)*Math.sin(n*2.7),H/2+(a.shake??0)*Math.sin(n*4.1));
      c.scale(z,z);c.translate((v.x-.5-dx*s.depth)*W,(v.y-.5-dy*s.depth)*H);
      c.rotate(v.rotation*Math.PI/180);c.scale(v.flip,v.breath);c.globalAlpha=v.opacity;
      c.translate(-w*(s.anchorX??.5),-h*(s.anchorY??.5));
      if(s.mask){
        c.beginPath();
        if(s.mask==='circle')c.ellipse(w/2,h/2,w/2,h/2,0,0,Math.PI*2);
        else c.roundRect(0,0,w,h,[w/2,w/2,0,0]);
        c.clip();
      }
      if(s.shadow){c.shadowColor='rgba(23,9,29,'+s.shadow+')';c.shadowBlur=15;c.shadowOffsetY=12}
      c.drawImage(im,...rect,0,0,w,h);c.restore();
    }
    if(stage.performances){
      c.save();
      c.translate(W/2,H/2);c.scale(z*H/540,z*H/540);
      c.translate(-(.5+dx)*540*W/H,-(.5+dy)*540);
      for(const keys of stage.performances)LoreActing.perform(c,keys,n);
      c.restore();
    }
    for(const e of stage.effects)fx(c,e,u,n/30,W,H,seed);
    c.save();
    if(stage.night){c.fillStyle='rgba(8,15,62,'+stage.night*k+')';c.fillRect(0,0,W,H)}
    const l=stage.light;
    if(l){
      const g=c.createRadialGradient(l.x*W,l.y*H,0,l.x*W,l.y*H,H*.85);
      g.addColorStop(0,l.color);g.addColorStop(1,l.color+'00');
      c.globalCompositeOperation='screen';c.globalAlpha=lerp(l.strength,l.end,k);
      c.fillStyle=g;c.fillRect(0,0,W,H);
    }
    c.restore();
    const p=ease(Math.min(1,n/14));
    c.save();c.fillStyle='#23192c';
    if(stage.transition==='fade'){c.globalAlpha=1-p;c.fillRect(0,0,W,H)}
    if(stage.transition==='iris'){c.beginPath();c.rect(0,0,W,H);c.arc(W/2,H/2,Math.hypot(W,H)*p/2,0,Math.PI*2);c.fill('evenodd')}
    if(stage.transition==='wipe')c.fillRect(p*W,0,W,H);
    c.restore();
  };
};
