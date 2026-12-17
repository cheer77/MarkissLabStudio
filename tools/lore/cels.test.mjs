import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compileCels} from '../../library/animations/cels.mjs'
function scene(){
  const pose={owner:'fox',view:'side',emotion:'alert',action:'tap',role:'key',source:'page',
    contacts:[{object:'bell',feature:'paw',point:[2,4],target:[3,4],tolerance:1}]}
  return {frames:6,fps:30,cast:{fox:{identity:'rust',active:'paw',anchor:'tail',style:'chalk',model:'fox'}},
    poses:{a:pose,b:{...pose,role:'between'}},shots:[{intent:'listen',camera:[1,1,0,0],background:'woods',frames:6,
      tracks:[{place:[0,0,40],owner:'fox',view:'side',contact:'bell',exposures:[['a',2],['b',4]]}]}]}
}
test('non-human, random access to a held drawing',()=>{
  const plan=compileCels(scene())
  assert.deepEqual([5,2,1,0,2].map(n=>plan.timeline[n].layers[0]),['b','b','a','a','b'])
})
test('overlap an independent object track',()=>{
  const s=scene()
  s.cast.twig={identity:'bent',active:'tip',anchor:'root',model:'branch',style:'chalk'}
  s.poses.c={owner:'twig',action:'sway',emotion:'quiet',view:'still',source:'leaf',role:'key'}
  s.shots[0].tracks.push({owner:'twig',place:[0,0,80],view:'still',exposures:[['c',6]]})
  assert.deepEqual(compileCels(s).timeline[2].layers,['b','c'])
})
for (const [why,mutate] of Object.entries({
  detached:p=>p.poses.a.contacts[0].point[0]=6,
  missing:p=>p.poses.a.contacts=[],
  side:p=>p.poses.a.contacts[0].feature='other',
  mirror:p=>p.poses.a.mirror=true,
  view:p=>p.poses.b.view='rear',
  stretch:p=>p.poses.b.transform={scaleY:2},
  cutout:p=>p.poses.a.parts=['paw'],
  duration:p=>p.frames++,
  missingCel:p=>delete p.poses.b,
  fractional:p=>p.shots[0].tracks[0].exposures[1][1]=.5,
  short:p=>p.shots[0].tracks[0].exposures.pop(),
  identity:p=>delete p.cast.fox.identity
}))test('reject '+why,()=>{const p=scene();mutate(p);assert.throws(()=>compileCels(p))})
