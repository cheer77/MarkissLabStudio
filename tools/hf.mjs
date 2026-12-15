import {root,executablePath} from './browser.mjs';
import {spawnSync} from 'node:child_process';
const cache=root+'/.cache/hf';
const env={...process.env,HOME:cache,HYPERFRAMES_CACHE_DIR:cache,HYPERFRAMES_NO_TELEMETRY:'1',HYPERFRAMES_NO_UPDATE_CHECK:'1'};
if(executablePath) env.HYPERFRAMES_BROWSER_PATH=executablePath;
const run=spawnSync(process.execPath,[root+'/node_modules/hyperframes/bin/hyperframes.mjs',...process.argv.slice(2)],{env,stdio:'inherit'});
process.exitCode=run.status??1;
