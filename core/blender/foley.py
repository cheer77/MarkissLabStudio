import numpy as np


np.random.seed(510)
S=48000
T=lambda d:np.arange(int(S*d))/S
def reset(seconds):
 global m
 m=np.zeros((round(seconds*S),2))
 return m
sin=np.sin;pi=np.pi;exp=np.exp
def add(start,x,level=1,pan=0):

 i=round(start*S)
 if i<0:x=x[-i:];i=0
 if i>=len(m):return
 x=x[:len(m)-i]
 x=x*np.minimum(1,np.arange(len(x))[::-1]/(S*.009))
 m[i:i+len(x)]+=level*x[:,None]*np.sqrt([.5-.46*pan,.5+.46*pan])
def noise(t,f0,f1):
 f=np.fft.rfftfreq(len(t),1/S)
 y=np.fft.irfft(np.fft.rfft(np.random.randn(len(t)))*((f>=f0)&(f<=f1)),n=len(t))
 return y/np.std(y)
def tone(at,f,v,d=1,pan=0,bell=False):
 t=T(d)
 a=(1-exp(-t*650))
 y=np.zeros_like(t)
 for k,(ratio,gain) in enumerate([(1,1),(2.018,.42),(2.73,.27),(4.13,.14),(5.5,.1),(7.13,.07)] if bell else [(1,1),(2,.6),(3.01,.39),(4,.32),(5.02,.16),(7.01,.12),(11,.07)]):
  y+=sin(2*pi*f*ratio*(t+.0001*sin(17*t)+.00017*(1-exp(-42*t))))*gain*exp(-(3.8+k*1.35)*t/d)
 y+=noise(t,2200,6600)*exp(-160*t)*.28
 add(at,y*a,v,pan)
def drum(at,v,pitch=1,pan=0):
 t=T(.69)
 p=2*pi*pitch*(65*t+1.86*(1-exp(-t*48)))
 y=(sin(p)*exp(-9*t)+.57*sin(1.54*p)*exp(-12*t)+.3*sin(2.51*p)*exp(-17*t)+.17*noise(t,280,1400)*exp(-32*t)+.23*noise(t,1800,4100)*exp(-110*t))
 add(at,y*(1-exp(-1000*t)),v,pan)
def hit(f,v=1,pan=0,heavy=1):
 t=T(.55)
 p=2*pi*(49*t+2.55*(1-exp(-t*80)))/heavy
 y=sin(p)*exp(-t*11)+.53*sin(1.72*p)*exp(-19*t)+noise(t,110,610)*exp(-27*t)*.58
 y+=.43*noise(t,1240,9700)*exp(-t*66)+.33*noise(t,740,2400)*exp(-t*100)
 add((f-1)/60,y*(1-exp(-1800*t)),v,pan)
 for dt in [.009,.026,.043]:
  z=T(.1)
  add((f-1)/60+dt,noise(z,520,3800)*exp(-78*z),v*.18,pan*.5)
def air(f,d,v,p=0,fr=1):
 t=T(d);u=t/d
 x=noise(t,120*fr,700*fr)*.74+noise(t,640*fr,2300*fr)*.25+noise(t,2200,7000)*.05
 x=x*(sin(pi*u)**2.4)*(.5+u*.58)
 add((f-1)/60-d*.63,x,v,p)
def step(f,v,p=0):
 t=T(.17);add((f-1)/60,((sin(2*pi*(125*t+.87*(1-exp(-75*t))))+.72*noise(t,270,1150))*exp(-41*t)+.34*noise(t,2800,5700)*exp(-98*t)),v,p)
def wood(f,vol,p=0,base=700):
 t=T(.18)
 y=sin(2*pi*base*t)+.64*sin(2*pi*base*1.52*t)+.2*sin(2*pi*base*2.7*t)
 add((f-1)/60,y*exp(-37*t)+noise(t,2400,6700)*exp(-125*t)*.46,vol,p)
def steel(f,v,base):
 t=T(1.05)
 y=sum((1/k**.8)*sin(2*pi*t*base*k)*exp(-t*(4+1.6*k)) for k in [1,1.012,1.87,2.77,3.8])
 add((f-1)/60,(y+.7*noise(t,3200,8200)*exp(-t*40))*np.clip(t*550,0,1),v,.1)
def skid(f,d,v,p):
 t=T(d)
 a=(.6*noise(t,330,1700)+.3*noise(t,2000,4500))*sin(pi*t/d)**.65
 add((f-1)/60,a*(.8+.16*sin(321*t)),v,p)
def cat(f):
 # Vary glottal period and two formants independently
 t=T(.493);u=t/.493
 freq=np.interp(u,[0,.08,.17,.28,.45,.65,.79,.96,1],[365,475,577,602,550,455,384,294,271])*(1+.013*sin(2*pi*11*t)+.006*sin(2*pi*27*t))
 phase=2*pi*np.cumsum(freq)/S
 f1=np.interp(u,[0,.16,.29,.45,.62,.85,1],[500,610,1040,1255,998,575,435])
 f2=np.interp(u,[0,.2,.4,.58,.86,1],[2180,2390,2120,1740,1150,940])
 voice=0
 for h in range(1,17):
  w=freq*h
  v=(.48/h+.81*exp(-((w-f1)/310)**2)+.48*exp(-((w-f2)/375)**2)+.18*exp(-((w-3180)/600)**2))
  voice+=sin(phase*h+.2*h*h)*v
 amp=np.interp(u,[0,.065,.13,.26,.38,.54,.88,1],[0,.24,.68,1,.95,.81,.39,0])
 add((f-1)/60,amp*(voice+.044*noise(t,590,3400))*(1+.06*sin(2*pi*28*t)),.255,.02)


def render(cues, frames, path):
    """Mix list of [effect, one-based frame, ...parameters] cues into a stereo WAV."""
    import wave
    bus = reset(frames/60)
    effects = {fn.__name__:fn for fn in (hit, air, step, wood, steel, skid, cat, drum, tone)}
    for kind, frame, *args in cues:
        effects[kind]((frame-1)/60 if kind in ('tone','drum') else frame, *args)
    length = min(len(bus), 960)
    bus[-length:] *= np.linspace(1,0,length)[:,None]
    with wave.open(str(path), 'wb') as out:
        out.setparams((2,2,S,0,'NONE',''))
        out.writeframes((np.tanh(bus*1.35)*26000).astype('<i2').tobytes())
