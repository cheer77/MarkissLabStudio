"""Portable Moonstep props. Positive X is the flight axis, origin is the grip."""
from math import sin,cos,pi,atan2
from .solve import point
def strip(c,a,b,r):
    x,y=a
    u,v=b
    t=atan2(v-y,u-x)
    h,k=-r*sin(t),r*cos(t)
    return [c,[[x-h,y-k],[u-h,v-k],[u+h,v+k],[x+h,y+k]]]

def disc(c,x,y,r):
    return [c,[[x+r*cos(i*pi/12),y+r*sin(i*pi/12)] for i in range(24)]]

def bat(length=56):
    return [strip('221a31',(-6,0),(length,0),6),strip('863538',(-5,0),(length,0),4),
      strip('f38c43',(0,2),(length-1,2),1),
      *[strip('ffd562',(x,-5),(x,5),2) for x in (4,10,length-6,length-1)]]

def chain(length=21):
    return [strip('252039',(0,0),(length,0),2),*[disc('ffdc85',x,0,2.1) for x in range(0,length+1,5)]]

def bell():
    return [disc('582138',0,0,12),disc('ff9d25',0,0,10),disc('ffda56',0,2,8),
       disc('fff7c0',-3,5,3),strip('713039',(-9,-2),(9,-2),1),disc('713039',0,-4,2)]

def arrow():
    return [strip('2e1d35',(0,0),(128,0),3.2),strip('ffc05e',(0,0),(128,0),1.25),
      ['242138',[[118,-10],[144,0],[118,10],[123,0]]],['fff7cc',[[122,7],[139,0],[125,0]]],
      *[['c63438',[[0,0],[-8,s*9],[15,s*9],[26,0]]] for s in (-1,1)]]

def bow():
    parts=[]
    for s in (-1,1):
        p=[(0,0),(-2,s*25),(-12,s*47),(-31,s*70),(-33,s*80)]
        for a,b in zip(p,p[1:]):
            parts.extend([strip('3b2135',a,b,5),strip('c45a36',a,b,3),disc('ffdf75',*b,3)])
    return parts+[strip('ffd075',(0,-14),(0,14),5)]

def linked(handle,angle,bend,tip):
    a=[*handle,angle]
    b=point(a,56)+[bend]
    c=point(b,21)+[tip]
    return a,b,c,point(c,56)+[tip]
