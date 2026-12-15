import fs from 'node:fs';
const name='test';
fs.mkdirSync('results',{recursive:true});
const files=fs.readdirSync('results',{withFileTypes:false});
const max=Math.max(0,...files.map(f=>Number(f.match(/^test-v([0-9]+)[.]mp4$/)?.[1]||0)));
const out=name+'-v'+(max+1)+'.mp4';
process.argv=[process.execPath,'render.mjs','projects/smoke',out];
await import('./render.mjs');
