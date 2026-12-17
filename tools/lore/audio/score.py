"""Original miniature score and Foley. All oscillators, transients and noise are generated locally."""
import numpy as np
from voice import RATE,valid

tau=2*np.pi
def clock(duration):
    return np.arange(round(duration*RATE))/RATE
def db(gain):return 10**(gain/20)
def place(bus,at,mono,peak,pan=0):
    valid(-1<=pan<=1 and -100<=peak<=0 and 0<=at<len(bus),'Invalid placement')
    n=min(len(bus)-at,len(mono))
    sample=mono[:n]*db(peak)/max(1e-8,np.max(np.abs(mono)))
    ramp=min(n//2,120)
    sample[:ramp]*=np.linspace(0,1,ramp)
    sample[-ramp:]*=np.linspace(1,0,ramp)
    bus[at:at+n]+=sample[:,None]*np.sqrt([1-pan,1+pan])
def hiss(rng,t,width=1):
    x=rng.normal(size=len(t))
    return np.convolve(x,np.ones(width)/width,'same') if width>1 else x
def pitch(t,f):return np.sin(tau*np.cumsum(f*np.ones_like(t))/RATE)
def note(midi,voice):
    hz=440*2**((midi-69)/12)
    if voice=='lyre':
        t=clock(1.48)
        x=sum(a*np.sin(tau*hz*t*k*(1+.00027*k*k)+.2*k)*np.exp(-t*(2.5+k*1.1))
              for k,a in enumerate([0,1,.43,.28,.13,.06,.04],start=0))
        return x*(1-np.exp(-510*t))+.17*np.sin(tau*hz*1.003*t)*np.exp(-3.3*t)
    t=clock(2.42)
    env=np.sin(np.pi*t/2.42)**1.35
    vibrato=.004*np.sin(tau*t*4.9)
    return env*(pitch(t,hz*(1+vibrato))+.3*pitch(t,2*hz*(1+vibrato))+.12*pitch(t,3.01*hz))
def rome(bus):
    # D minor question, opening into F, suspended fourth at the look, return to D.
    for i,(start,root,fifth) in enumerate([(0,50,57),(2.07,46,53),(4.34,41,48),(6.48,48,55),
            (8.53,43,50),(10.55,45,52),(13.26,46,53),(15.36,48,55),(17.16,50,57)]):
        for m,p in [(root,-.23),(fifth,.31)]:
            place(bus,round(start*RATE),note(m,'bow'),-31-(3 if m==fifth else 0)-(4 if i==5 else 0),p)
    motifs=[(.04,[69,65,62]),(2.17,[58,65,69,72,70]),(4.62,[57,60,65,69]),
            (6.56,[67,64,60,64]),(8.63,[55,62,65,67,70]),(10.68,[64,69]),
            (12.36,[76,74]),(13.78,[58,65,62]),(15.56,[60,67,70,69]),
            (17.23,[62,65,69,74,77])]
    for start,melody in motifs:
        for i,m in enumerate(melody):
            when=start+[0,.31,.64,1.08,1.49][i]
            sound=note(m,'lyre')
            level=-25.5-(4 if start in (10.68,12.36) else 0)-i*.45
            pan=(-.42,.34,-.16,.22,.05)[i]
            for delay,g,side in [(0,0,pan),(.051,-14,-pan),(.118,-20,pan)]:
                place(bus,round((when+delay)*RATE),sound,level+g,side)
def air(bus,rng):
    for i in range(0,len(bus),2*RATE):
        t=clock(4)
        for pan in (-.68,.68):
            wind=(hiss(rng,t,94)-hiss(rng,t,36)*.38)*np.sin(np.pi*t/4)**2
            place(bus,i,wind,-37,pan)
def foley(kind,rng):
    seconds={'paw':.13,'swish':.34,'air':1.4,'bird':.58,'fire':1.91,'wood':.47,'tap':.19,
             'cloth':.32,'inhale':.35,'step':.19,'whimper':.48,'crust':.45,'crumb':.13,
             'sniff':.14,'lick':.16,'chime':.94}
    t=clock(seconds[kind]);u=t/seconds[kind]
    env=np.sin(np.pi*u)**2
    if kind in ('paw','step','tap','crumb'):
        f={'paw':210,'step':135,'tap':265,'crumb':820}[kind]*rng.uniform(.89,1.08)
        return pitch(t,f*(1+.5*np.exp(-90*t)))*np.exp(-43*t)+hiss(rng,t,7)*np.exp(-25*t)+.18*hiss(rng,t)*np.exp(-50*abs(t-.041))
    if kind in ('air','swish','cloth','inhale','sniff'):
        w={'air':60,'swish':26,'cloth':11,'inhale':6,'sniff':4}[kind]
        return env*(hiss(rng,t,w)-hiss(rng,t,w*6))*(1+.2*np.sin(tau*17*t))
    if kind in ('fire','crust'):
        x=hiss(rng,t,19)*.14*env
        for _ in range(39 if kind=='fire' else 64):
            i=int((rng.random()**(1 if kind=='fire' else 2))*(len(t)-1400))
            a=t[:1400]
            x[i:i+1400]+=rng.random()*(hiss(rng,a,3)+.3*pitch(a,rng.uniform(320,1300)))*np.exp(-a*rng.uniform(120,390))
        if kind=='crust':x+=hiss(rng,t,8)*np.exp(-9*t)*.65
        return x
    if kind=='bird':return pitch(t,1800+1000*np.sin(10*u)+340*u)*env*np.maximum(0,np.sin(19*u))
    if kind=='wood':return env*(pitch(t,220+53*np.sin(5*u))*.16+hiss(rng,t,9))*(.8+.2*np.sin(39*u))
    if kind=='whimper':
        f=480+260*np.sin(3.2*u)+21*np.sin(44*u)
        return env*(pitch(t,f)+.29*pitch(t,2*f)+.09*pitch(t,3*f)+.15*hiss(rng,t,5))
    if kind=='lick':return env*(.53*pitch(t,490+980*u**3)+hiss(rng,t,4))
    if kind=='chime':return (pitch(t,1174.66)+.45*pitch(t,1760)+.18*pitch(t,2939))*np.exp(-5*t)
def score(buses,config,timeline,seed):
    rng=np.random.default_rng(seed)
    mode=config.get('score')
    valid(mode in (None,'rome'),'Unknown score')
    if mode=='rome':
        valid(timeline['frames']==588,'Rome cue sheet needs the locked 588-frame cut')
        rome(buses['music'])
        air(buses['ambience'],rng)
    scenes={s['id']:s for s in timeline['scenes']}
    events=[]
    for scene,frame,name,gain,pan in config.get('cues',[]):
        s=scenes[scene]
        valid(type(frame)==int and 0<=frame<s['endFrame']-s['startFrame'],'Cue outside scene')
        start=1600*(frame+s['startFrame'])
        bus='ambience' if name in ('air','fire','bird') else 'sfx'
        x=foley(name,rng)
        place(buses[bus],start,x,gain,pan)
        events.append(dict(scene=scene,frame=frame,kind=name,bus=bus,start=start,end=min(start+len(x),timeline['samples']),gainDb=gain,pan=pan))
    return events
