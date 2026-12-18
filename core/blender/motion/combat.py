"""Combat V1. Local poses face +X, angles clockwise. Adapt to the V3 rig at solve time."""
from math import sin, cos, pi, hypot
from .solve import ACT, ease, mix, point, sample, ik, sat

# dx, hip height, spine, neck, rear/lead wrist relative to shoulder.
POSES = {
 'guard': (0,94,.16,.07, 32,9,65,-10),
 'read': (-6,100,-.04,-.11, 12,-41,58,-26),
 'load': (-14,74,-.23,.04,-33,-29,66,8),
 'wind': (-18,83,-.31,-.15, 44,20,-42,-23),
 'cross': (19,89,.54,.24, 21,19,97,5),
 'jab': (11,96,.31,.16, 94,7,30,18),
 'parry': (2,93,.09,.04, 30,11,45,19),
 'meet': (6,94,.22,.11, 18,-18,83,10),
 'check': (4,95,.25,.12, 27,-12,82,9),
 'block': (4,91,.18,.01, 31,8,66,29),
 'brace': (-15,78,-.31,-.06, 28,15,53,28),
 'flinch': (-17,87,-.57,-.61, -28,12,48,-34),
 'tip': (-19,77,-.86,-.57, -43,36,66,19),
 'fold': (12,62,.93,.6, 25,-34,-32,-53),
 'duck': (1,43,1.31,1.06, 44,-37,-43,-41),
 'spring': (-9,58,.49,.25, -68,-38,-47,-58),
 'lift': (5,102,-.15,-.25, 29,65,58,50),
 'low': (12,50,-.49,-.15, -45,-63,71,-6),
 'relax': (0,104,.02,-.04, 25,-80,-23,-83),
 'aim': (0,94,.06,.02, -14,16,91,14),
 'loose': (-6,96,-.13,-.04, -59,4,91,14),
 'catch': (9,93,.31,.12, 42,20,88,17),
 'down': (0,21,-1.47,-1.32,-49,-13,64,15),
 'sit': (0,24,-.67,-.23,-47,-52,65,-15),
 'daze': (0,19,-1.32,-1.28,-47,-15,66,-12)
}
NAMES=('guard-phrase','tuck-flip','back-handspring','deck-fall')
def controls(a, rig, origin, prev, g):
    p=a['parameters']
    n=a['end']-a['start']+1
    x,y=origin
    face=-1 if rig=='Ember' else 1
    sign=face*p.get('reverse',1)
    d=p.get('distance',0)
    keys=[[f,*(POSES[val] if isinstance(val,str) else val)] for f,val in p['poses']]
    feet=[prev['Foot.'+key][:] if prev else [x+(i*2-1)*36*face,y+9,0]
          for i,key in enumerate(('Far','Near'))]
    eyes,brow,mouth=ACT[a['emotion']][:3]
    for t in range(n):
        u=t/(n-1)
        time=a['start']+t+p.get('phase',0)
        dx,hy,ang,neck,ax,ay,bx,by=sample(keys,t)
        amount=p.get('breath',1)
        hy+=amount*1.6*sin(time*.108)
        dx+=amount*2.6*sin(time*.073)
        neck+=amount*.028*sin(time*.125-.5)
        h=x+sign*dx
        if p.get("push_frames"):
            tension=ease((t-n+9)/8)
            h=h+(x-h)*tension
            hy=hy+(102-(n-t)*g*p['push_frames']/7200-hy)*tension
            ang*=1-tension
            neck*=1-tension
        hands=None
        soles=[q[:] for q in feet]
        motion=a['motion']
        if motion=='deck-fall':
            h=x+d*(1-(1-u)**1.45)
            for i in range(2):
                k=ease((u-.14*i)/(.87-.14*i))
                soles[i]=mix(feet[i],[x+d+sign*(67+29*i),y+9,0],k)
                soles[i][1]+=(55+15*i)*sin(pi*k)
                # The support detector captures the entire last 0.03 of the heel arc.
                if soles[i][1] <= y+9.03:
                    soles[i] = feet[i][:] if k < .5 else [x+d+sign*(67+29*i),y+9,0]
        if motion=='tuck-flip':
            # Hip follows a ballistic arc. The angular rate peaks in the tuck.
            hy=102+g*(n-1)**2/7200*u*(1-u)
            h=x+d*u
            spin=p['spin']
            theta=2*pi*spin*(.38*u+.62*ease(u))
            tuck=sin(pi*u)**1.35
            ang=theta+.38*spin*tuck
            neck=theta+.79*spin*tuck
            soles=[]
            for i in range(2):
                fx=(feet[i][0]-x)*sign
                xx=fx*(1-tuck)+(43+28*i)*tuck
                yy=-93+(83-23*i)*tuck
                soles.append([h+sign*(xx*cos(theta)+yy*sin(theta)),y+hy+yy*cos(theta)-xx*sin(theta),-sign*theta])
            ax,ay,bx,by=18+26*tuck,48-117*tuck,48+17*tuck,52-97*tuck
        if motion=='back-handspring':
            # Push from toes, catch on two hands, shoulder drive, snap down.
            h=x+d*u
            hy,ang,neck=sample([[0,100,-.23,-.33],[.22,149,-1.24,-1.57],
                [.42,179,-2.62,-2.91],[.52,162,-3.22,-3.35],[.62,175,-3.88,-4],
                [.84,130,-5.51,-5.45],[1,99,-6.05,-6.1]],u)
            hands=[]
            for i in range(2):
                foot=feet[i]
                angle=ang+.23-.75*sin(pi*u)+.25*i*sin(pi*u)
                k=ease(u/.16)*ease((1-u)/.16)
                base=foot[0]+(d if u>.5 else 0)
                soles[i]=mix([base,y+9,0],[h+sign*((2*i-1)*23*cos(angle)-96*sin(angle)),
                    y+hy-96*cos(angle)-23*(2*i-1)*sin(angle),-sign*angle],k)
                palm=[x+d*.52+sign*(14-29*i),y+11]
                start=[h+sign*(22-46*i+121*sin(ang)),y+hy+126*cos(ang)]
                if prev:
                    start=mix(prev['Hand.'+('Near' if i else 'Far')][:2],start,ease(u/.22))
                hands.append(mix(start,palm,ease((u-.17)/.265)*ease((.8-u)/.205)))
        if 'kick' in p:
            side=p.get('side',1)
            fx,fy,rot=sample(p['kick'],t)
            k=ease(t/5)*ease((n-1-t)/6)
            soles[side]=mix(feet[side],[x+sign*fx,y+fy,-rot*sign],k)
        hip=[h,y+hy]
        chest=point(hip,sign*64*sin(ang),64*cos(ang))
        head=point(chest,sign*54*sin(neck),54*cos(neck))
        head[1]=max(y+36,head[1])
        s=dict(Hip=hip,Chest=chest,Head=head+[-neck*sign],
               Bend=point(mix(hip,chest,.5),sign*(-4*sin(ang)+1.4*sin(time*.135)),2*sin(ang)),
               Expression=[eyes,brow,mouth])
        for i,k in enumerate(('.Far','.Near')):
            sx,sy=[(ax,ay),(bx,by)][i]
            wrist=hands[i] if hands else point(chest,sign*(sx+amount*2*sin(time*.135+i)),sy+amount*3*sin(time*.115+i))
            wrist[1]=max(y+11,wrist[1])
            if motion=='back-handspring':
                reach=hypot(wrist[0]-chest[0],wrist[1]-chest[1])
                wrist=mix(chest,wrist,min(1,118/max(reach,1)))
                if soles[i][1]<=y+9.03:
                    soles[i]=[feet[i][0]+(d if u>.5 else 0),y+9,0]
            s['Hand'+k]=wrist+[0]
            s['Foot'+k]=soles[i]
        ik(s,face,y)
        yield s


def crouch_exit(row,u,y):
    # Stay folded under a long weapon instead of standing into its shaft.
    weight=ease((u-.7)/.24)
    if weight:
        x=row['Hip'][0]
        for k,dx,dy in [('Hip',0,43),('Bend',31,52),('Chest',62,60),('Head',109,86),
                        ('Hand.Far',106,23),('Hand.Near',19,19)]:
            row[k][:2]=mix(row[k][:2],[x+dx,y+dy],weight)
        row['Head'][2]+=(-2*pi-1.06-row['Head'][2])*weight
