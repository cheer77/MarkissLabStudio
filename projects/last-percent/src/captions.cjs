// Optional sound captions, outside the picture.
const fs=require('node:fs')
const q=Object.fromEntries(require('./board.json').events.map(e=>[e.id,e.at]))
const rows=[
 ['run',2.45,'[Quick footsteps over a syncopated beat]'],
 ['flat',.83,'[Falling electronic tone]'],
 ['reject',1.22,'[Two short buzzes]'],
 ['shake',.85,'[Rattling]'],
 ['flash',.99,'[The same falling tone]'],
 ['roll',2.73,'[Wheels clatter across the tiles]'],
 ['arrive',1.27,'[Thump, then a bright chime]'],
 ['cells',1.14,'[Four rising notes]'],
 ['search',1.23,'[Rustling]'],
 ['draw',1.03,'[Soft swish]'],
 ['plug',1.49,'[Click, then four rising notes]'],
 ['pass',1.67,'[Chime and mechanical whir]'],
 ['second',1.19,'[The falling tone again]'],
 ['disconnect',1.17,'[Click. The beat drops out.]'],
 ['share',2.67,'[Click. Rising notes and a final chord.]']
]
const stamp=t=>new Date(Math.round(t*1000)).toISOString().slice(11,23).replace('.',',')
let end=0
const srt=rows.map(([k,d,text],i)=>{
 const t=q[k]
 if(!(t>=end&&t+d<=44))throw Error(k)
 end=t+d
 return [i+1,stamp(t)+' --> '+stamp(end),text,''].join('\n')
}).join('\n')
fs.writeFileSync('temporary/last-percent/Night2-sound.en.srt',srt,{flag:'wx'})
