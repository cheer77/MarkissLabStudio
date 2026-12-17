// Browser library. No accumulated clock or frame-to-frame random state.
(() => {
  const {sin,cos,PI}=Math, tau=2*PI;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const ease=gsap.parseEase('power1.inOut');
  const lerp=(a,b,u)=>a+(b-a)*u;
  function channel(keys,f){
    const i=keys.findIndex(k=>k.frame>=f);
    if(i<=0)return keys[i===0?0:keys.length-1].value;
    const a=keys[i-1],b=keys[i];
    return lerp(a.value,b.value,ease((f-a.frame)/(b.frame-a.frame)));
  }
  function state(s,shot,f){
    const {target}=s, t=f/30, length=shot.out-shot.in;
    const v={x:s.x,y:s.y,scale:1,rotation:0,opacity:s.opacity??1};
    for(const a of shot.animation)if(a.target===target)v[a.property]=channel(a.keys,f);
    const reaction=f>=s.react?(f-s.react)/30:0;
    const bounce=sin(reaction*14)*Math.exp(-reaction*5);
    v.rotation+=bounce*8+(s.wind??0)*sin(3*t)+sin(2.4*t)*(s.idle??0);
    v.breath=s.plane==='character'?1:1+sin(3*t)*.012*(s.idle??0)+.04*bounce;
    v.flip=1;
    if(s.enter)v.opacity*=ease(clamp(f/s.enter));
    if(s.exit)v.opacity*=ease(clamp((length-1-f)/s.exit));
    const pose=s.poses?.findLast(p=>p.frame<=f);
    v.image=(s.blink?.some(b=>f>=b&&f<b+4)&&pose?.closed)||pose?.image;
    return v;
  }
  function fx(c,e,u,t,W,H,seed){
    const X=e.x*W,Y=e.y*H,R=e.size*H;
    c.save(); c.translate(X,Y); c.lineCap='round';
    const rand=i=>{const x=sin(seed+i*14.37)*43758;return x-Math.floor(x)};
    if(e.type==='route'||e.type==='clock'){
      c.strokeStyle='#ffcb70';c.lineWidth=R*.04;c.beginPath();
      if(e.type==='route'){
        const steps=u*(e.points.length-1);
        for(let i=0;i<e.points.length;i++){
          const a=e.points[Math.max(i-1,0)],b=e.points[i],p=clamp(steps-i+1);
          c.lineTo(R*lerp(a.x,b.x,p),R*lerp(a.y,b.y,p));
          if(i>steps)break;
        }
      }else{
        c.arc(0,0,R,0,tau);c.moveTo(0,0);c.lineTo(.8*R*sin(tau*u),-.8*R*cos(tau*u));
      }
      c.stroke();
    }else for(let i=1;i<=e.count;i++){
      const a=rand(i),b=rand(i+520),p=(rand(i+1200)+t*(.22+.24*b))%1;
      c.globalAlpha=sin(PI*p)*(.25+.55*b);
      c.fillStyle=c.strokeStyle='#ffedbb';c.lineWidth=1+b*2;c.beginPath();
      const x=(a-.5)*R,y=(p-.5)*H;
      switch(e.type){
        case 'snow': c.arc(x+sin(i+t)*26,y,2+4*b,0,tau);break;
        case 'rain': c.moveTo(x,y);c.lineTo(x-9,y+42);c.stroke();break;
        case 'wind': c.moveTo((p-.5)*R,(a-.5)*H);c.lineTo((p-.46)*R,(a-.5)*H-6);c.stroke();break;
        case 'dust': c.arc(x+20*sin(i+t),-y,1+b*3,0,tau);break;
        case 'smoke': {
          const xx=x*.65+R*.09*sin(i+t*2), yy=-R*p;
          const g=c.createRadialGradient(xx,yy,0,xx,yy,R*(.08+p*.19));
          g.addColorStop(0,'#fff3d928');g.addColorStop(1,'#ffefe500');
          c.fillStyle=g;c.fillRect(xx-R*.3,yy-R*.3,R*.6,R*.6);break;
        }
        case 'fire': {
          const h=R*(.28+b*.6+.09*sin(i+8*t));
          c.fillStyle=i%2?'#ff8b21':'#ffe273';c.moveTo(x-R*.13,0);
          c.quadraticCurveTo(x-R*.1,-h*.5,x+sin(t*5+i)*R*.15,-h);
          c.quadraticCurveTo(x,-h*.55,x+R*.14,0);break;
        }
      }
      c.fill();
    }
    c.restore();
  }
  window.motion={ease,lerp,state,fx};
})();
