import numpy as np,json,wave,subprocess as sp
from pathlib import Path
R=48000; rng=np.random.default_rng(815); audio=Path('../audio')
cues=json.load(open('fight-cues.json'));c={k:v/60-18 for k,v in cues.items()}
bed=np.zeros((22*R,2));fx=bed.copy();music=bed.copy();voice=bed.copy();pi=np.pi
def save(f,x):
 with wave.open(str(audio/f),'wb') as w:
  w.setparams((1 if x.ndim==1 else 2,2,R,0,'NONE',''));w.writeframes((np.clip(x,-1,1)*32766).astype('<i2').tobytes())
def put(a,x,v,p=0,b=None):
 if b is None:b=fx
 i=round(a*R);n=min(len(x),len(b)-i)
 b[i:i+n]+=x[:n,None]*v*np.sqrt(np.array([1-p,1+p]))
def time(d):return np.arange(round(d*R))/R
def tone(f):return np.sin(np.cumsum(f)*2*pi/R)
def noise(t,n):
 x=np.convolve(rng.standard_normal(len(t)),np.ones(n)/np.sqrt(n),'same')
 return x
def wo(a,d,v,n,p,sw=0):
 t=time(d);x=noise(t,n)*np.sin(pi*t/d)**2
 for j in range(2):
  b=fx[:,j];i=round(a*R);b[i:i+len(x)]+=x*v*np.sqrt(1+(-1 if j==0 else 1)*(p+sw*(t/d-.5)))
def thud(a,v,f,p=0):
 t=time(.49);x=(tone(f*(1+2*np.exp(-56*t)))*np.exp(-13*t)+noise(t,9)*np.exp(-73*t)*.54)*np.minimum(1,t*1200)
 put(a,x,v,p)
def note(a,m,v=.07,d=.52,p=0,mode=0):
 t=time(d);f=440*2**((m-69)/12);q=2*pi*f*t+.012*np.sin(32*t)
 x=sum(w*np.sin(q*k)*np.exp(-t*(4+1.6*k)/d) for k,w in ([(1,1),(2,.48),(3,.23),(4,.15),(5,.1)] if not mode else [(1,1),(3.98,.36),(9.7,.12)]))
 put(a,x*np.minimum(1,t*380),v,p,music)
for j in range(2):
 t=time(22);bed[:,j]=noise(t,124)*.003*np.sin(pi*t/22)**.3
def drum(a,f,g,d,p=0):
 t=time(d);x=tone(f*(1+1.6*np.exp(-53*t)))+.35*tone(1.59*f*(1+.34*np.exp(-61*t)))+.33*noise(t,6)*np.exp(-78*t)
 put(a,x*np.exp(-5*t/d)*np.minimum(1,t*1200),g,p,music)
def slap(a,g,p):
 t=time(.32);put(a,(noise(t,2)*.56+tone(204+190*np.exp(-60*t)))*np.exp(-t*23),g,p,music)
def bow(a,m,g,d,p):
 t=time(d);f=440*2**((m-69)/12)
 y=np.zeros_like(t)
 for det in [1,.994,1.005]:
  q=t*2*pi*f*det+.055*np.sin(t*35)
  y+=sum(np.sin(q*i+.1*i*i)/i for i in range(1,9))
 put(a,y/3*np.minimum(t/.021,1)*np.minimum((d-t)/.074,1)*(.78+.18*np.cos(t*38)),g,p,music)
def ring(a,f,g,p=0):
 t=time(.86)
 y=sum(np.sin(t*2*pi*f*i)*np.exp(-t*(4+2*i))/np.sqrt(i) for i in [1,1.49,2.32,3.54,5.63])
 put(a,y,g,p)
# D minor, 150 BPM. Broken strings trade phrases with tuned drums.
for bar,m in enumerate([38,38,34,36,38,31,33,38,34,33,38]):
 a=.5+1.6*bar
 for j in range(8):
  q=a+.2*j
  if 9.41<q<10.66 or 15.97<q<16.46:continue
  if j in [0,3,4,6]:drum(q,62 if j%4==0 else 96,.126 if j%4==0 else .069,.43)
  if j in [2,6]:slap(q,.045,.18)
  if j%2==1:
   t=time(.099);x=noise(t,1);put(q,np.diff(x)*np.exp(-49*t[:-1]),.013,-.27,music)
  st=3 if m in [38,31] else 4
  melody=[0,7,12,st+12,7,12,19,12][j]
  note(q,m+melody,.058,.49,-.23)
  if j in [0,3,6]:bow(q,m,.057,.27,.12)
  if bar in [1,3,4,7,8,9,10] and j in [0,2,3,5,6]:
   pitch=m+24+[0,7,st,7,0,12,7,st][j]
   bow(q,pitch,.034,.22,.33);note(q,pitch+12,.025,.32,-.17,1)
  if j==7 and bar in [2,4,8,9]:
   for i in range(3):drum(q+i*.057,130-19*i,.075,.22,-.3+.3*i)
for a,m in [(0.08,74),(.27,69),(5.16,74),(5.46,77),(5.76,81),(9.5,81),(9.81,77),(10.12,74),(10.43,69),(18.22,50),(18.62,57),(19.11,65),(19.46,64),(20.49,69),(21.42,74),(21.53,81)]:
 note(a,m,.061,.86,.22,1)
for m in [38,50,53,57,62]:bow(17.6,m,.032,.59,.19)
wo(.19,1.15,.048,44,-.17,.77)
for key,pan,d in [('entry',-.57,.6),('entryB',.58,.59),('high',.32,.42),('jab',-.31,.39),('lift',.34,.4),('sweep',.23,.54),('land',.55,.47),('second',-.3,.35),('tripHit',-.19,.28),('bump',.03,.22),('floor',-.08,.37),('snatch',-.46,.36),('spin',-.37,.44),('block',-.26,.32),('clang',-.24,.28),('pin',-.26,.49),('launch',.43,.44),('kick',.08,.38),('crash',0,.46),('bounce',-.33,.26),('click',0,.18)]:
 a=c[key];wo(a-d*.78,d,.045 if key!='click' else .016,38,pan,-.62 if key in ['high','sweep','kick','block'] else .52)
 if key in ['high','jab','sweep','second','spin','launch']:
  t=time(d);put(a-d*.76,tone(790-430*t/d)*np.sin(pi*t/d)**3,.029,pan)
 if key in ['entry','entryB','land','floor','crash','bounce','drop','tripHit','kick','bump','pin']:
  thud(a,.29 if key in ['land','kick','floor','crash'] else .17,61 if key!='bump' else 114,pan)
  thud(a+.039,.094,147,pan)
 if key in ['snatch','block','clang','pin','click']:
  thud(a,.145,247,pan);ring(a,{'snatch':954,'block':1255,'clang':945,'pin':684,'click':1682}[key],.084 if key!='click' else .027,pan)
for a in [1.48,1.8,3.86,4.59,6.64,7.53,9.98,10.87,12.12,13.4,15.48,17.92,18.19]:
 thud(a,.063,97)
for a in [5.26,5.6,8.94,9.38,9.83,10.22,11.65,11.92,16.56,16.9]:wo(a,.335,.033,13,0,1.15)
wo(7.98,1.85,.044,9,-.15,-.98);wo(14.55,.79,.023,4,-.14);wo(16.1,.56,.05,12,.1,-.82)
thud(18.2,.12,87);ring(18.2,386,.04,.48)
save('fight-score.wav',music);save('fight-effects.wav',fx)
mix=bed+music+fx
for d,g in [(.047,.094),(.096,.065),(.171,.034)]:
 n=round(d*R);mix[n:]+=(music+fx)[:-n,::-1]*g
mix[:1500]*=np.linspace(0,1,1500)[:,None];mix[-3400:]*=np.linspace(1,0,3400)[:,None]
save('battle.wav',np.tanh(1.68*mix)*.86)
