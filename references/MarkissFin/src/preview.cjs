// Optional recreation of the timing/demo takes. Production voices use separate files.
const {execFileSync:run}=require('node:child_process'), path=require('node:path')
const lines=require('./story.json')
for(let [i,l] of lines.entries()){
 const text=(l.spoken||l.line).replace(/[^a-zA-Z .?!,]/g,' ')
 const hz=[15550,15550,15300,15520,15800,15450][i]
 const tempo=[.96,.965,.94,.98,1.025,.93][i]
 run('ffmpeg',['-nostdin','-loglevel','error','-n','-f','lavfi','-i','flite=voice=rms:text='+text,'-af',
 'asetrate='+hz+',aresample=48000,atempo='+tempo+',silenceremove=start_periods=1:start_duration=0.01:start_threshold=-54dB:start_silence=0.032,areverse,silenceremove=start_periods=1:start_duration=0.02:start_threshold=-58dB:start_silence=0.05,areverse',
 path.join(process.argv[2],l.id+'.wav')])
}
