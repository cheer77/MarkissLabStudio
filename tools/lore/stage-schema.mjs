import {z} from 'zod';
const n=z.number(), unit=n.min(0).max(1), pos=n.positive(), id=z.string().min(1);
const obj=z.strictObject, xy={x:n,y:n};
export const cameraMotion={
  to: obj({x:unit,y:unit,zoom:pos}).optional(), track:id.optional(),
  shake:n.min(0).max(40).optional()
};
const sprite=obj({
  target:id, plane:z.enum(['background','midground','character','foreground']),
  ...xy, size:pos, depth:n, anchorX:unit.optional(),anchorY:unit.optional(),
  fit:z.enum(['cover','contain','height']).optional(), opacity:unit.optional(),
  shadow:unit.optional(),mask:z.enum(['circle','arch']).optional(),
  idle:unit.optional(), wind:n.optional(), enter:z.int().positive().optional(),
  exit:z.int().positive().optional(), 
  react:z.int().nonnegative().optional(), blink:z.array(z.int().nonnegative()).optional(),
  atlas:obj({columns:z.int().positive(),rows:z.int().positive(),holds:z.array(z.int().positive()).nonempty(),order:z.array(z.int().nonnegative()).optional()}).optional(),
  poses:z.array(obj({frame:z.int().nonnegative(),image:id,closed:id.optional()})).optional()
});
export const stage=obj({
  performances:z.array(z.array(obj({
    frame:z.int().nonnegative(),...xy,nod:n.optional(),view:z.int().min(-3).max(3).optional(),chest:n.min(-1).max(1).optional(),
    lean:n.optional(),dip:n.optional(),speed:unit.optional(),distance:n.optional(),
    gaze:n.min(-1).max(1).optional(),blink:unit.optional(),alarm:unit.optional(),smile:unit.optional(),
    shift:n.min(-32).max(32).optional(),grip:z.tuple([n,n]).optional(),
    target:z.tuple([n,n]).optional()
  })).nonempty().refine(keys=>keys.every((v,i)=>!i||v.frame>keys[i-1].frame&&v.view===keys[0].view&&
    Object.keys(v).sort().join()===Object.keys(keys[0]).sort().join()),'Use increasing frames and one fixed view and consistent pose fields')).optional(),
  sprites:z.array(sprite).min(1),
  light:obj({...xy,color:z.string().regex(/^#[a-fA-F0-9]{6}$/),strength:unit,end:unit}).optional(),
  effects:z.array(obj({type:z.enum(['snow','rain','smoke','fire','dust','wind','route','clock']),
    ...xy,size:pos,count:z.int().min(1).max(500),points:z.array(obj(xy)).min(2).optional()})),
  transition:z.enum(['cut','iris','fade','wipe']).optional(), night:unit.optional()
});
export function checkStage(shot,cast){
  if(!shot.stage)return;
  const length=shot.out-shot.in;
  const seen=new Set();
  for(const s of shot.stage.sprites){
    const assets=shot.cast.includes(s.target)?cast.get(s.target).assets:
      shot.layers.includes(s.target)?[s.target]:[];
    if(!assets.length||seen.has(s.target))throw Error('Missing or repeated sprite '+s.target);
    seen.add(s.target);
    if([s.react,...s.blink??[]].some(f=>f>=length))throw Error('Action outside shot');
    if(s.atlas&&(s.poses||(s.atlas.order?s.atlas.order.length!==s.atlas.holds.length||s.atlas.order.some(i=>i>=s.atlas.columns*s.atlas.rows):s.atlas.holds.length>s.atlas.columns*s.atlas.rows)||s.atlas.holds.reduce((a,b)=>a+b,0)!==length))throw Error('Invalid exposure sheet')
    let last=-1;
    for(const pose of s.poses??[]){
      if((last<0&&pose.frame!==0)||pose.frame<=last||pose.frame>=length||
         !assets.includes(pose.image)||(pose.closed&&!assets.includes(pose.closed)))throw Error('Invalid pose '+s.target);
      last=pose.frame;
    }
  }
  if(shot.camera.track&&!seen.has(shot.camera.track))throw Error('Tracking missing target');
  if(shot.animation.some(a=>!seen.has(a.target)))throw Error('Missing animated sprite');
  if(shot.stage.effects.some(e=>e.type==='route'&&!e.points))throw Error('Missing route');
}
