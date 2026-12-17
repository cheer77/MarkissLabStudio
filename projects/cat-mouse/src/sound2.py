import numpy as np,json,wave,subprocess as sp
from pathlib import Path
R=48000; rng=np.random.default_rng(5401); audio=Path('../audio')
cues=json.load(open('beats.json'));c={k:v/60-18 for k,v in cues.items()}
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
def swish(a,p,length,v,hard):
 t=time(length)
 u=t/length;env=(np.sin(pi*u)**2)*(0.48+u)
 wind=.58*noise(t,47)+.25*noise(t,11)+.13*noise(t,3)
 f=880 if hard else 438
 wind+=.32*tone(f*(1.1-.79*u)+noise(t,140)*17)
 for j in range(2):
  i=round((a-length*.77)*R);fx[i:i+len(t),j]+=wind*env*v*np.sqrt(1+(2*j-1)*np.clip(p+(u-.5)*(-1 if p>0 else 1),-.94,.94))
def contact(a,p,bass,level,dry):
 t=time(.38)
 y=tone(bass*(1+2.7*np.exp(-56*t)))*np.exp(-17*t)
 y+=noise(t,25)*.37*np.exp(-37*t)+noise(t,4)*dry*np.exp(-89*t)
 y+=.3*tone(2.44*bass*(1+.9*np.exp(-61*t)))*np.exp(-31*t)
 put(a,y*np.minimum(1,t*2800),level,p)
 put(a+.021,noise(t,15)*np.exp(-26*t),level*.21,p)
def steel(a,p,f):
 t=time(1.02)
 x=sum(tone(f*k+5*sinus)*np.exp(-t*(4+1.6*k))/k**.64 for k,sinus in [(j,np.sin(t*37*j)) for j in [1,1.017,1.53,2.77,4.52,6.37]])
 put(a,x,.069,p);put(a,noise(t,2)*np.exp(-78*t),.124,p)
for i,(name,a) in enumerate(c.items()):
 p={'leftLand':-.69,'rightLand':.69,'swoop':.32,'trip':-.4,'feet':.57,'catchPole':-.55,'staff':-.44,'boot':.43,'cross':.37,'guard':-.36,'hook':.38,'low':-.41,'heel':.31,'sweep':-.25,'push':.4,'pushB':-.39,'double':.25,'doubleB':-.26}.get(name,0)
 if name=='blink':continue
 if name=='tap':
  contact(a,.08,278,.097,.21);ring(a,1470,.022);continue
 if name in ['high','swoop','rush','dash','spring','lift']:
  swish(a,p,.42,.074,True);continue
 landing=name in ['leftLand','rightLand','feet','ground','roll','slam','bounce']
 heavy=name in ['bonk','boot','push','pushB','double','smack','slam','heel']
 if not landing:swish(a,p,.23+.024*(i%4),.065,not heavy)
 if name=='clash':
  steel(a,0,998);steel(a+.031,.25,1478);contact(a,0,121,.19,.54)
 elif name in ['catchPole','staff','cross','guard','block','feint','guardB']:
  contact(a,p,145+i%4*22,.19,.58)
  if name in ['catchPole','staff']:ring(a,748,.064,p)
 elif landing:
  contact(a,p,62 if name!='bounce' else 91,.245 if name!='bounce' else .116,.39)
  contact(a+.053,p+.04,124,.082,.36)
  wo(a,.24,.026,19,p)
 else:
  contact(a,p,56 if heavy else 102,.33 if heavy else .21,.56)
  if heavy:contact(a+.036,p,94,.12,.27)
 if name=='bonk':ring(a+.017,445,.073)
for a,p in [(3.38,.34),(3.75,.48),(4.38,.09),(4.72,-.3),(6.13,-.45),(10.86,.24),(13.06,.43),(13.23,-.52),(16.76,.46)]:swish(a,p,.34,.052,True)
for a,p in [(1.74,.61),(2.84,-.35),(6.95,.36),(7.81,-.4),(8.64,.48),(11.3,-.24),(12.23,.29),(14.1,.38),(15.55,-.52),(17,.49),(17.12,-.51),(18.28,.19)]:contact(a,p,113,.076,.25)
wo(2.98,1.36,.055,12,-.3,-.65);wo(12.81,.94,.037,17,0,.8);wo(16.74,.99,.049,19,-.1,-.38)
save('V2-fx.wav',fx);save('V2-score.wav',music)
gain=np.ones(len(music))
for a in c.values():
 i=int(a*R);gain[i:i+10080]*=np.linspace(.52,1,10080)
mix=bed+fx+music*gain[:,None]
for d,g in [(.038,.107),(.081,.069),(.151,.05)]:
 n=round(d*R);mix[n:]+=(music+fx)[:-n,::-1]*g
mix[:1500]*=np.linspace(0,1,1500)[:,None];mix[-3400:]*=np.linspace(1,0,3400)[:,None]
save('combatV2.wav',.84*np.tanh(1.79*mix))
