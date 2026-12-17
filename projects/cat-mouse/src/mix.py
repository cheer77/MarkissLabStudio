import numpy as np,json,wave,subprocess as sp
from pathlib import Path
R=48000; rng=np.random.default_rng(815); audio=Path('../audio')
cues=json.load(open('cues.json'));c={k:v/60 for k,v in cues.items()}
bed=np.zeros((18*R,2));fx=bed.copy();music=bed.copy();voice=bed.copy();pi=np.pi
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
 t=time(18);bed[:,j]=noise(t,124)*.003*np.sin(pi*t/18)**.3
# pizzicato chase in D minor
for i,m in enumerate([38,50,53,57,38,53,62,65,45,57,61,64,69,72,76,81]):
 a=i*.163;note(a,m,.105 if i%4==0 else .058,.46,(-1)**i*.26)
 if i%4==0:note(a,m+12,.05,.38,.06)
for a,m in [(4.35,50),(4.83,57),(5.15,65),(5.39,64),(6,46),(6.32,58),(6.82,62),(7.13,65),(7.44,69),(7.97,45),(8.44,64),(8.61,69),(9.21,61),(9.68,57),(11.19,50),(12.98,57),(13.28,62),(13.58,65),(13.88,69),(14.18,72),(14.48,76),(14.78,79),(15.08,81),(15.44,74),(15.73,69),(16.1,62),(17.54,74),(17.65,81)]:
 note(a,m,.075 if m<60 else .056,.83,.21 if m>60 else -.23,int(m>=64))
 if m<60:note(a,m-12,.075,1.15,-.1)
for a,m in [(13.28,38),(13.88,46),(14.48,43),(15.08,45),(15.44,50),(17.54,50)]:
 for i in [0,12,19]:note(a,m+i,.042,.85,-.3)
wo(0,1.22,.043,18,0,1.4);wo(.89,1.8,.032,5,0,1.3)
t=time(2.7);put(0,tone(1250-550*t/2.7+35*np.sin(53*t))*np.sin(t*pi/2.7)**2,.013,-.27)
wo(1.23,.29,.04,33,.2);wo(c['slide']-.05,.78,.09,68,0,-1.7)
thud(c['hit'],.37,63,-.18);thud(2.722,.18,171,-.12)
t=time(1.28);put(2.7,(tone(367+88*np.cos(t*67)*np.exp(-3.9*t))+.34*tone(712+50*np.cos(t*67)))*np.exp(-3.55*t)*(.66+.34*np.cos(t*67)),.146,-.28)
for f in [946,1893,3312]:put(2.7,np.sin(2*pi*f*t)*np.exp(-t*8),.049,.14)
for a in [4.38,5.75,c['peek'],6.96,c['step'],c['palms'],10.04,11.45,12.7,17.2]:wo(a-.11,.27,.021,24,.14)
thud(7.23,.088,108);thud(7.49,.114,88)
for a in [6.24,8.52,8.63,c['tap']]:
 t=time(.18);put(a,tone(350+480*np.exp(-32*t))*np.exp(-t*34),.091)
wo(c['pull']-.3,.78,.044,54,-.22,-.65);thud(16.34,.073,91,-.21)
wo(17.39,.42,.023,28,.15);thud(17.61,.12,124,.2)
# voiced feline chirp, moving formants, breath and glottal jitter
t=time(.634);u=t/t[-1]
f=np.interp(u,[0,.09,.19,.32,.49,.69,.92,1],[418,475,633,686,638,474,397,333])+7*np.sin(t*84)+3*noise(t,110)
ph=np.cumsum(f)*2*pi/R
x=np.zeros_like(t)
for i in range(1,15):
 g=lambda mu,w:np.exp(-((i*f-mu)/w)**2)
 gain=(.47*g(530,250)+.76*g(900+450*np.sin(pi*u),430)+.48*g(2500+760*np.cos(pi*u),530)+.18*g(4600,550)+.08/i)
 x+=np.sin(i*ph+.42*i)*gain
x=np.tanh(.84*x+noise(t,3)*.033)*np.interp(u,[0,.08,.19,.48,.75,.9,1],[0,.32,.86,.75,.43,.15,0])
save('chirp.wav',x);put(c['mew'],x,.154,.07)
lips={};subs='';takes=[]
def stamp(n):
 ms=round(n/48);return '00:00:%02d,%03d'%(ms//1000,ms%1000)
for i,l in enumerate(json.load(open('story.json'))['lines']):
 id=l['id'];a=l['at'];x=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(audio/(id+'.wav')),'-ar','48000','-f','f32le','-']),'<f4')
 x=x*.102/np.std(x);put(a,x,1,.1 if not i else -.1,voice)
 e=np.array([np.std(x[j:j+800]) for j in range(0,len(x),800)])
 lips[id]=np.minimum(.99,np.convolve(e,[.22,.56,.22],'same')*6.2).tolist()
 start=round(a*R);end=start+len(x)
 subs+=f"{i+1}\n{stamp(start)} --> {stamp(end)}\n{l['line']}\n\n"
 takes.append(dict(id=id,start=start,end=end,speed=[1.03,.94][i],words=list(zip(l['line'].split(),[0,8000,15840,25200] if not i else [0,9200,23600,34200]))))
json.dump(takes,open(audio/'takes.json','w'));voice.mean(axis=1).astype('<f4').tofile(audio/'voice.f32')
open('../render/The Cat Has the Mouse.en.srt','w').write(subs)
json.dump(lips,open('sound.json','w'))
for arr,name in [(music,'score'),(fx,'effects'),(bed,'air')]:save(name+'.wav',arr)
mix=bed+fx+voice+music
for d,g in [(.058,.096),(.112,.064),(.177,.037)]:
 n=round(d*R);mix[n:]+=(music+fx+voice)[:-n,::-1]*g
mix[-4800:]*=np.linspace(1,0,4800)[:,None]
save('mix.wav',np.tanh(1.8*mix)*.89)
