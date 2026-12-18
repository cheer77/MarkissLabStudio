def rounded(vertices,n=2):
 for _ in range(n):
  vertices=[(mix(x,a,k),mix(y,b,k)) for (x,y),(a,b) in zip(vertices,vertices[1:]+vertices[:1]) for k in (.21,.79)]
 return vertices

class Cat:
 def __init__(self):
  layer('08    |    Markiss');self.collection=col
  ink='302536';fur='938a89';stripe='534959';white='fff6e6';shadow='69606a'
  self.root=g=empty('Cat • route')
  def child(n,p,z):
   ob=empty(n);ob.parent=p;ob.location.z=z;return ob
  def part(n,c,z,form=disk,parent=g):return poly(n,c,form,z,parent)
  def stroke(n,c,z):
   return [part(n,c,z,sq),part(n,c,z+.001),part(n,c,z+.002)]
  self.sh=part('Cat shadow','c47359',-1)
  self.tail=[(stroke('Contour',ink,.02+i*.003),stroke('Ring',stripe if i//3%2 or i==17 else fur,.12+i*.004)) for i in range(18)]
  self.legs=[]
  for i in range(4):
   z=[.32,.56,2,2.38][i]
   legs=[]
   for j in range(3):
    legs.append((stroke('Limb contour',ink,z+j*.005),stroke(['Upper','Hock','Sock'][j],(white if i>=2 else 'd7cbd0') if j==2 else (shadow if i<2 else fur),z+.04+j*.008)))
   paw=child('Velvet paw',g,z+.1)
   ell(ink,0,0,8.5,5.75,0,paw)
   ell(white if i>=2 else 'e6d9d4',0,.1,6.65,4.21,.01,paw)
   for k in (0,3):ell('ae9591',k,-2.62,.45,1.48,.02,paw,.11)
   self.legs.append((legs,paw))
  # Chest and pelvis retain their volume while the back bends.
  self.back=[]
  for i in range(2):
   self.back.append((stroke('Spine outline',ink,1+i*.01),stroke('Back',fur,1.08+i*.01)))
  self.thigh=part('Haunch',fur,2.22)
  self.pelt=child('Tabby coat',g,1.25)
  for j in range(4):
   xx=-16+j*10
   poly('Tabby stripes',stripe,rounded([(xx-4,17),(xx+4,17),(xx+2,7+j%2*4),(xx-2,3+j%2*4)],2),j*.01,self.pelt)
  self.bib=part('Bib',white,2.24)
  self.chest=part('Ruff',white,2.25)
  self.head=h=child('Markiss • deadpan',g,4)
  def path(n,c,v,z,par=h,r=2):return poly(n,c,rounded(v,r),z,par)
  self.ears=[]
  for i in [-1,1]:
   e=child('Ear',h,.1);self.ears.append(e)
   for j,(c,w,size) in enumerate([(ink,14,25),(fur,11.9,21.5),('eea39e',8.4,17)]):
    path('Ear',c,[(-w,-4),(-.8*w,6),(i*w*.86,size),(i*w*1.04,size-.7),(w,2),(w,-5)],j*.03,e)
  contour=[(-32,1),(-27,18),(-14,24),(12,24),(27,18),(32,1),(35,-10),(26,-19),(11,-24),(-12,-24),(-28,-19),(-35,-10)]
  path('Cheeks',ink,contour,.24,h,3)
  path('Coat',fur,[(x*.939,y*.919) for x,y in contour],.26,h,3)
  path('Chin',white,[(-27,-13),(-21,-10),(-13,-12),(0,-5),(13,-12),(21,-10),(27,-13),(16,-21),(0,-22.5),(-16,-21)],.28)
  for i in (-1,0,1):
   x=9*i
   path('Mackerel',stripe,[(x-3.5,20.8-abs(i)),(x+3.5,20.8-abs(i)),(x+1-i*2.5,10+abs(i)*2),(x-1-i*2.5,9+abs(i)*2)],.29)
  for i in (-1,1):
   for j in (0,1):
    path('Cheek stripe',stripe,[(i*30,4-j*7),(i*31,-1-j*7),(i*21,-3-j*7)],.32)
  self.gaze=q=child('Muzzle and eyes',h,.41)
  for i in (-1,1):
   ell(white,6*i,-11.4,9.3,5.6,.03,q)
   for j in range(2):
    rect(ink,25*i,-10-j*4,25,.72,.10+.01*j,q,(.10-j*.3)*i)
   for xx,yy in ((10,-10),(12,-12),(8,-12)):ell('9d8281',xx*i,yy,.55,.55,.13,q)
  self.eyes=[];self.lids=[];self.glints=[]
  for i in (-1,1):
   eye=child('Lime',q,.25)
   form=rounded([(-10.2,4.7),(10.2,4.7),(9,-3),(5.5,-6.3),(0,-7.2),(-5.5,-6.3),(-9,-3)],2)
   poly('Eye outline',ink,form,.01,eye)
   poly('Iris','c1e47a',[(x*.82,y*.8) for x,y in form],.03,eye)
   iris=part('Pupil','251c2c',.07,disk,eye)
   self.glints.append(part('Catchlight','fffdf3',.08,disk,eye))
   rect(ink,0,4.2,20.3,1.65,.09,eye)
   brow=part('Brow',stripe,.6,disk,q)
   self.eyes.append((eye,iris,brow))
   self.lids.append(part('Closed eye',ink,.55,rounded([(-10,1),(0,-2),(10,1),(10,-1),(0,-5),(-10,-1)],2),q))
  path('Nose',ink,[(-4.3,-6),(4.3,-6),(0,-11)],.43,q,1)
  path('Rose','fc998e',[(-2.6,-7.1),(2.6,-7.1),(0,-9.6)],.45,q,1)
  self.jaw=part('Mew',ink,.39,disk,q)
  self.tongue=part('Mew','f49695',.41,disk,q)
  rect(ink,0,-11,1.2,2.7,.46,q)
  for i in (-1,1):
   path('Moustache',ink,[(0,-11.6),(i*3.5,-13),(i*7,-12.1),(i*6,-13.6),(i*3,-14.5),(0,-13)],.48,q)
 def draw(self,t):
  # Four-beat walk, phase in distance. The supporting paws remain in world space.
  x=sample([(0,-203),(48,-44),(116,139),(174,359),(210,503),(221,541),(231,550),(522,550)],t)[0]
  walk=1-ramp(t,215,231)
  sit=ramp(t,215,236)*(1-ramp(t,441,459))
  duck=bump(t,299,316,338,352)
  face=1-2*ramp(t,215,237)+ramp(t,352,374)+ramp(t,435,452)
  glance=1-2*ramp(t,211,219)+ramp(t,348,357)+ramp(t,425,437)
  phase=(x+203)/74
  y=13*(1-ramp(t,178,224))
  fly=clamp((t-463)/18)
  airborne=sin(pi*fly)
  gather=bump(t,448,458,459,463)
  squash=bump(t,481,483,484,490)
  rest=ramp(t,488,505)
  x+=115*fly-4*gather+2*bump(t,481,484,485,491)
  y+=30*fly+4*53*fly*(1-fly)
  move(self.root,x,y)
  move(self.sh,0,1.7,(60-17*sit)*(1-ramp(t,460,463)),3.6)
  breath=sin(t*.19)*.8
  # The pelvis and shoulder girdle alternate loading.
  hip=V(-25+37*sit-3*gather,36-15*sit+1.6*walk*sin(4*pi*phase)-6*duck-11*gather-8*squash-16*rest)
  sh=V(22-26*sit+2*walk*sin(2*pi*phase)+5*airborne,36+13*sit+breath-25*duck+1.8*walk*sin(4*pi*phase+2.03)-13*gather+9*sin(2*pi*fly)-11*squash-11*rest)
  middle=(hip+sh)*.5+V(3*sit,2+1.7*walk*sin(4*pi*phase-1.6)+4*gather-4*airborne)
  self.anchors=hip,middle,sh
  for j,(out,fill) in enumerate(self.back):
   a,b=(hip,middle,sh)[j:j+2]
   drawline(out,a,b,18.55+1.6*sit)
   drawline(fill,a,b,16.55+1.6*sit)
  move(self.pelt,*middle,(sh-hip).length/48,1,atan2(sh.y-hip.y,sh.x-hip.x))
  move(self.thigh,*(hip+V(0,-5)),12.5+2*sit,13)
  move(self.bib,*(sh+V(4*face,-6)),12,11+8*sit)
  move(self.chest,*(sh+V(6*face,1)),12,13)
  # Tail points follow a smooth arch with delayed tip response.
  tipwave=sin(t*.16-1.1)
  switch=ramp(t,201,231)
  curl=bump(t,281,292,304,327)
  wave=.5+.5*sin(.16*t)
  verts=[hip,hip+V(-21+3*tipwave,17+12*airborne),hip+V(-27+7*tipwave,42-16*airborne),hip+V(-17+11*tipwave,57-23*airborne),hip+V(-5+10*tipwave,54-24*airborne)]
  sitverts=[hip,V(35,10),V(57,7+2*wave),V(76+3*wave,13+22*curl),V(81-16*curl,20+32*curl+6*tipwave)]
  trailing=[hip,hip+V(-21,-3+7*airborne),hip+V(-40,1+12*airborne),hip+V(-59,10+18*airborne),hip+V(-70,6+27*airborne+4*tipwave)]
  self.tailpoints=[v.lerp(sitverts[i],switch).lerp(trailing[i],ramp(t,441,462)) for i,v in enumerate(verts)]
  for i,v in enumerate(self.tailpoints):v.y=max(7,v.y-15*sin(pi*switch)*i/4+19*sin(pi*ramp(t,441,462))*i/4)
  p=hip
  for j,(out,fill) in enumerate(self.tail):
   u=(j+1)*4/18;i=min(3,int(u));u-=i
   a,b,c,d=[self.tailpoints[min(4,max(0,k))] for k in (i-1,i,i+1,i+2)]
   q=b+(c-a)*(.5*u)+(2*a-5*b+4*c-d)*(.5*u*u)+(-a+3*b-3*c+d)*(.5*u**3)
   q.y=max(6.3,q.y)
   drawline(out,p,q,6.7-j*.055);drawline(fill,p,q,4.95-j*.055);p=q
  # A calm head, a double take and a delayed ear flick.
  nod=2.7*bump(t,286,292,297,309)-3*bump(t,380,388,390,398)+2.4*bump(t,395,400,404,411)
  head=sh+V(14-20*sit+6*ramp(t,353,372)*(1-ramp(t,438,454))+6*airborne+5*rest,17+11*sit-22*duck+nod+2*rest)
  head.y=max(26,head.y)
  tilt=-.03*walk+.035*sin(2*pi*phase-.6)*walk-.15*bump(t,287,294,301,315)+.14*bump(t,364,378,389,402)+.19*sin(fly*2*pi)-.11*rest
  move(self.head,*head,1,1-.045*duck,tilt)
  for j,e in enumerate(self.ears):
   i=j*2-1
   fold=.043*sin(t*.23+j)+.85*duck+.24*airborne
   fold+=.45*bump(t,282+2*j,285+2*j,287+2*j,297+2*j)
   if i<0:fold+=.8*bump(t,330,335,377,384)+.3*bump(t,384,387,388,392)
   move(e,i*18,11,1,1,-i*fold)
  move(self.gaze,face*5.25,.4+1.5*bump(t,283,290,304,313))
  blink=1
  for f in [39,121,199,237,325,342,385,416]:blink*=ramp(abs(t-f),.52,3.2)
  blink*=1-ramp(t,494,505)
  blink*=.79+.41*bump(t,282,286,299,308)+.14*bump(t,350,362,396,406)
  self.expression=(blink,glance,face,bump(t,395,399,401,409))
  for j,(eye,iris,brow) in enumerate(self.eyes):
   i=j*2-1
   move(eye,i*10.9,.9,1,max(.001,blink))
   move(iris,3.3*glance,-.8,2.7,4.2)
   move(self.glints[j],3.3*glance-1.22,1,1,1)
   move(self.lids[j],i*10.9,.8,1,1-smooth(blink/.45))
   move(brow,i*11,7+1.8*(j==0)*bump(t,281,289,308,318)+2.5*(j==1)*bump(t,369,375,392,402),6.2,.96,.08*i)
  voice=self.expression[-1]
  move(self.jaw,0,-14.4-1.8*voice,4.6*voice,4.3*voice)
  move(self.tongue,0,-15.4-3.65*voice,2.85*voice,1.17*voice)
  self.joints=[]
  for i,(pieces,paw) in enumerate(self.legs):
   front=i%2;near=i>=2
   anchor=sh if front else hip
   cyc=(phase+.5*near+.33*front)%1
   sw=clamp((cyc-.59)/.41)
   lift=sin(pi*sw)**1.65
   # Constant world contact until toe-off. Cubic return with zero world speed at both ends.
   stride=74*(.295-cyc+smooth(sw))
   stance=[20,2,-5,-18][i]
   foot=V(mix(22 if front else -24,stance,sit)+walk*stride,5.75+walk*11*lift)
   foot.x+=airborne*(17 if front else -16)+(4*gather-2*bump(t,481,484,485,491))
   foot.y+=airborne**2*(10 if front else 14)+(-6 if not front else 1)*fly**5
   foot.x+=fly*((-5 if near else 7) if front else (-6 if near else 6))
   if front:
    joint=anchor.lerp(foot,.43)+V(-6.3*(1-sit)-6*lift*walk+(-6 if near else 5)*sit,0)
    wrist=foot+V(-2.5-6*lift*walk,6.3)
   else:
    joint=anchor.lerp(foot,.38)+V(8+4*walk*lift-10*sit,2.6)
    wrist=foot+V(-7+3*sit,7)
   self.joints.append((joint,wrist,foot))
   for j,(outer,inner) in enumerate(pieces):
    a,b=(anchor,joint,wrist,foot)[j:j+2]
    w=([9.8,6.55,5.4] if not front else [7.6,6.1,5.3])[j]
    drawline(outer,a,b,w);drawline(inner,a,b,w-1.8)
   move(paw,*foot,1,1,-.28*walk*lift)
