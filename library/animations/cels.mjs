// Exposure sheets for whole drawings. All coordinates in rendered shot space.
import assert from 'node:assert/strict'
const positive = n => Number.isSafeInteger(n) && n > 0
const finite = a => Array.isArray(a) && a.every(Number.isFinite)
export function compileCels(p) {
  assert(positive(p.frames) && positive(p.fps))
  const timeline = [], flags = [], used = new Set()
  for (const [name,lock] of Object.entries(p.cast)) {
    assert(lock.identity && lock.style && lock.active && lock.anchor && lock.model, name)
  }
  for (const [id,cel] of Object.entries(p.poses)) {
    const lock = p.cast[cel.owner]
    assert(lock && cel.view && cel.emotion && cel.action && cel.source, id)
    assert(['key','between','base'].includes(cel.role),id)
    assert(!cel.parts && !cel.transform && !cel.mirror, id)
    for (const c of cel.contacts ?? []) {
      assert(c.feature === lock.active || c.feature === lock.anchor, id)
      assert(c.object && finite(c.point) && finite(c.target) && c.target.length === 2 && c.point.length === 2)
      assert(Number.isFinite(c.tolerance) && c.tolerance >= 0)
      assert(Math.hypot(...c.point.map((v,i)=>v-c.target[i])) <= c.tolerance, 'contact '+id)
    }
  }
  for (const [index,shot] of p.shots.entries()) {
    const start = timeline.length
    assert(shot.intent && shot.background && positive(shot.frames))
    const rows = Array.from({length:shot.frames},(_,local)=>({index,local,layers:[]}))
    for (const track of shot.tracks) {
      let at = 0, prior
      assert(finite(track.place) && track.place.length===3 && track.place[2]>0)
      for (const [id,hold] of track.exposures) {
        const cel = p.poses[id]
        assert(cel && positive(hold) && at+hold<=shot.frames, 'exposure '+id)
        assert(cel.owner===track.owner && cel.view===track.view, 'view '+id)
        if (track.contact) assert(cel.contacts?.some(c=>c.object===track.contact), 'missing contact '+id)
        if (prior===id || hold>p.fps*.55) flags.push({frame:start+at,id,hold})
        prior=id
        used.add(id)
        for(let i=0;i<hold;i++)rows[at++].layers.push(id)
      }
      assert.equal(at,shot.frames,'exposure duration '+shot.intent)
    }
    for(const light of shot.lights??[]) {
      assert(finite(light) && light.length===6 && light[2]>0 && light[4]>0 && light[5]>=0)
    }
    assert(finite(shot.camera) && shot.camera.length===4 && shot.camera[0]>=1 && shot.camera[1]>=1)
    timeline.push(...rows)
  }
  assert.equal(timeline.length,p.frames)
  return {timeline,flags,used:[...used]}
}
