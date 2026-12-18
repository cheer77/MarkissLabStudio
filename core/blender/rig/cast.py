def ramp(t,l,h):return smooth((t-l)/(h-l))
def bump(t,a,b,c,d):return ramp(t,a,b)-ramp(t,c,d)
def capsule(n,c,z):
 return shape(n,c,z,[(cos(pi*i/16),sin(pi*i/16)) for i in range(32)])
def strip(a,b,obj,w):
 link(obj,a,b,w)
class Person:
 def __init__(self,n,table,shirt,shade,trim,z):
  layer(n);self.collection=col
  self.tab=table;self.hero=table!=red;self.p=table==pip
  c,back,rim=('14162c','32314e','535078') if self.hero else ('d83336','9f2439','ff7644')
  self.shadow=shape('Grounding','e99853',-76+z*.01)
  self.center=shape('Contact','c06147',-71+z*.01)
  self.legs=[Limb('Leg A',back,z+1,True,shade),Limb('Leg B',c,z+3,True,trim)]
  self.arms=[Limb('Arm A',back,z,False,shade),Limb('Arm B',c,z+7,False,trim)]
  self.spine=[line(shirt if self.hero else c,'Flexible torso',z+5+i*.06) for i in range(8)]
  self.hem=line(shade,"Ribbing",z+5.68) if self.hero else None
  self.neck=line(c,'Neck',z+4.8)
  self.face=shape('Head',c,z+10);self.light=shape('Rim',rim,z+9.9)
  if self.hero:
   self.sleeves=[line(shirt if i else shade,'Jersey',z+(8 if i else .71)) for i in range(2)]
  self.eyes=[(shape('Eye','fffbea',z+10.3),shape('Iris',c,z+10.4),shape('Brow',c,z+10.6,sq)) for _ in range(2)]
  self.lids=[shape('Blink', 'fffbea',z+10.62,sq) for _ in range(2)]
  self.mouth=shape('Mouth','fffbea',z+10.3)
  if not self.hero:self.cross=[shape('Out',trim,z+10.7+i*.01,sq) for i in range(4)]
  if not self.hero:
   self.mask=empty('Cinder • mask')
   self.mask.location.z=z+10.82
   def part(name,color,vs,depth):poly(name,color,vs,depth,self.mask)
   part('Cowl','321d38',[(-33,-7),(-12,-5),(2,-9),(33,-4),(30,-18),(21,-28),(10,-34),(-1,-36),(-16,-32),(-29,-22)],0)
   part('Edge','563049',[(-33,-7),(-12,-5),(2,-9),(33,-4),(32,-9),(2,-14),(-12,-10),(-32,-12)],.02)
   part('Fang L','ffcb58',[(-23,-14),(-13,-16),(-7,-27),(-14,-24)],.04)
   part('Fang R','ffcb58',[(-3,-16),(9,-14),(-4,-26),(-10,-28)],.04)
   self.sash=line('391e39','Belt',z+5.9)
   self.buckle=shape('Cinder • badge','ffd36c',z+6.01,sq)
 def draw(self,t,hands,load=0):
  x,y,a,lx,ly,rx,ry,ax,ay,bx,by=sample(self.tab,t)
  if self.hero and t<35:
   # Exact support for one full half-cycle. Minimum jerk swing plus toe lift.
   step=int(t//10);u=t/10-step
   h=(-606 if self.p else -802)+92*step
   gain=1-ramp(t,29,35)
   stride=u**3*(10+u*(-15+6*u))
   swinging=(h-46+184*stride,9+19*sin(pi*u)**2)
   locked=(h+46,9)
   feet=(*swinging,*locked) if step%2==0 else (*locked,*swinging)
   lx,ly,rx,ry=[mix(i,j,gain) for i,j in zip((lx,ly,rx,ry),feet)]
   y=mix(y,106-4.1*cos(2*pi*u)-1.4*sin(2*pi*u),gain)
   for_arm=sin(t*pi/10-.45)
   ay+=gain*4*for_arm;by-=gain*4*for_arm
   a+=gain*(1.9*sin(t*pi/10)+(2 if self.p else -1))
  if self.p:
   y+=31*bump(t,158,168,174,183)+4*bump(t,80,89,98,106)
   if t>418:
    rx= mix(163,207,ramp(t,418,425));ry=9+12*bump(t,418,421,421,425)
   a+=7*bump(t,452,462,466,479)-5*bump(t,486,498,501,515)
  elif self.hero:
   if t>417:
    lx=mix(-20,7,ramp(t,417,425));ly=9+11*bump(t,417,421,421,425)
   a+=5*bump(t,465,473,475,491)
   y-=13*bump(t,126,136,140,151)
   x+=25*bump(t,198,211,216,225)
   y+=6*bump(t,198,211,216,225)
  else:
   y+=3*bump(t,470,474,475,481)-2*bump(t,481,483,484,490)
  y+=1.35*sin(.24*t+(.1 if self.p else 2))*ramp(t,343,365) if self.hero else 0
  hip=V(x,y);a=-rad(a)
  u=rot(V(0,1),a);f=rot(V(1,0),a)
  # Curvature follows angular velocity, compressed stance and individual beats.
  lag=sample(self.tab,t-2.6)[2]+a*180/pi
  bend=4.8*sin(t*.31)*(1-ramp(t,28,40))+max(-12,min(12,-lag*.33))
  if self.p:
   bend+=11*bump(t,36,44,55,63)-10*bump(t,68,76,108,124)+19*bump(t,201,211,214,224)-12*bump(t,224,231,235,243)
  elif self.hero:bend+=12*bump(t,77,86,106,119)-10*bump(t,235,246,254,265)
  else:bend+=10*bump(t,71,81,106,125)-14*bump(t,230,240,255,269)-13*bump(t,291,308,321,334)
  # A restrained continuous centreline. Lean comes from hips, not waist bulge.
  bend=5.1*math.tanh(bend/14)
  face=1 if self.hero else -1
  shoulder=hip+u*(66-abs(bend)*.14)
  neckReach=60 if self.hero else 56
  if self.p:neckReach-=7*bump(t,160,169,174,181)
  head=shoulder+u*neckReach+f*(face*2.2-bend*.86)
  head.y=max(36,head.y)
  def spine(q):return hip.lerp(shoulder,q)+f*(4*bend*q*(1-q))
  for j,part in enumerate(self.spine):
   q=j/8
   drawline(part,spine(q),spine(q+.125), (15.8+1.85*q-.7*sin(q*pi)) if self.hero else 10.1)
  if self.hem:drawline(self.hem,hip-f*12.3-u*5,hip+f*12.3-u*5,2.1)
  drawline(self.neck,shoulder,head,7.8)
  self.landmarks=(hip,shoulder,head,spine(.5))
  if self.tab==red and t>340:head.y+=2*sin((t-340)*.25)*ramp(t,440,460)
  turn=face
  if not self.hero:turn+=2*ramp(t,317,333)
  move(self.shadow,x,3,111-min(ly,ry)*.32,6.6)
  move(self.center,x,2,76-min(ly,ry)*.24,4)
  if self.tab==kit:
   if 125<=t<=205:
    lx,ly=sample([(125,-308,9),(137,-308,9),(144,-264,30),(150,-247,9),(164,-247,9),(171,-207,25),(178,-181,9),(205,-181,9)],t)
    rx,ry=sample([(125,-240,13),(130,-208,9),(150,-208,9),(157,-162,28),(162,-150,9),(175,-150,9),(182,-119,21),(188,-105,9),(205,-105,9)],t)
  if self.tab==red:
   if 125<=t<=198:
    lx,ly=sample([(125,184,9),(135,221,23),(140,234,9),(151,234,9),(159,275,26),(165,290,9),(180,290,9),(188,318,20),(194,328,9),(198,328,9)],t)
    rx,ry=sample([(125,119,13),(130,124,9),(142,124,9),(149,163,22),(155,175,9),(168,175,9),(176,209,23),(182,226,9),(207,226,9)],t)
  if self.tab==red:
   # Preserve the pivot until the kick retracts
   if 194<t<224:lx=328+6*ramp(t,219,224)
  if self.p and 179<t<198:
   lx=163+21*ramp(t,184,190);ly+=6*bump(t,184,187,187,190)
  if self.p and 202<=t<=214:
   lx,ly,rx,ry=184,9,67,9
  for i,(l,end) in enumerate(zip(self.legs,[V(lx,ly),V(rx,ry)])):
   l.draw(hip+f*(3.3*(i*2-1)),end,turn,face,a)
  for i,(arm,end) in enumerate(zip(self.arms,[V(ax,ay),V(bx,by)])):
   if hands:end=end.lerp(hands[i],load)
   if self.p and i==1:
    end+=V(9,-12)*bump(t,199,205,225,230)
    end+=V(-16,-11)*bump(t,246,253,271,280)
   end.y=max(11,end.y)
   root=shoulder+f*((i*2-1)*7*face)
   arm.draw(root,end,-face,face,a)
   spans.append(((end-root).length,F,self.tab is kit,self.tab is red,i))
   if self.hero:
    drawline(self.sleeves[i],root,root+arm.axis*16,11.4)
  strikes=([43,81,192,233,425] if self.p else [86,109,265,299,425]) if self.hero else [110,233,253,285,333,340]
  squash=sum(.091*max(0,1-abs(t-e)/3.3) for e in strikes)
  if self.hero:a+=-.28*bump(t,278,294,416,423)+.11*bump(t,90,110,190,205)
  a+=.10*math.tanh(lag/17)
  if self.hero:
   a-=.19*bump(t,442,457,496,516)
   a+=.20*bump(t,461,471,473,484)
  u=rot(V(0,1),a);f=rot(V(1,0),a)
  if not self.hero:
   move(self.mask,*head,1+squash,1-squash,a)
   waist=spine(.18)
   axis=rot(V(1,0),-rad(sample(self.tab,t)[2]))
   drawline(self.sash,waist-axis*9,waist+axis*9,5.1)
   move(self.buckle,*(waist-axis*4),4.4,4.4,a+pi/4)
  move(self.face,*head,34*(1+squash),35*(1-squash),a)
  move(self.light,*(head+V(face*1.6,2)),34.6*(1+squash),35.5*(1-squash),a)
  out=0 if self.hero else ramp(t,331,333)*(1-bump(t,480,482,489,494))
  surprise=(bump(t,37,42,60,67)+bump(t,278,297,330,359)*.64+bump(t,396,406,420,427)*.74) if self.hero else bump(t,118,124,186,198)+bump(t,230,235,256,266)+bump(t,282,285,328,332)
  focus=(bump(t,66,74,269,282) if self.hero else 1-surprise)
  blink=1-out
  for q in ([17,65,112,191,255,340,423] if self.p else [25,75,111,250,302,363,424]):
   blink*=.07+.93*smooth(abs(t-q)/1.8)
  if self.hero:blink*=1-.92*bump(t,481,483,484,487)
  if not self.hero:surprise+=bump(t,480,482,489,494)
  for i,(e,iris,brow) in enumerate(self.eyes):
   base=head+f*((-4+22*i)*face)+u*3
   h=(10.4+surprise*2.7)*blink
   move(self.lids[i],*base,7*(1-blink)*(1-out),1.25,a+.12*face*(2*i-1))
   move(e,*base,7.8*blink,h,a)
   look=-2*ramp(t,275,296)
   move(iris,*(base+f*(3.6-surprise*1.4)*face+u*(look+2.6*bump(t,463,469,474,482))),3.7*blink,5.2*blink,a)
   move(brow,*(base+u*(h+1-4.9*focus)),9,3.8*focus*blink,a+face*(.36 if i else -.36))
   if not self.hero:
    for j,k in enumerate(self.cross[i*2:i*2+2]):move(k,*base,8*out,2.1*out,a+.78+j*pi/2)
  if self.hero and t>494:surprise=.7*ramp(t,494,505)
  move(self.mouth,*(head+f*8*face-u*15),3.8*surprise,4.3*surprise,a)
spans=[]
