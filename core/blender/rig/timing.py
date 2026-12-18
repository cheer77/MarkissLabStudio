# Seconds = output / 30. The retiming curve is shared with the sound engine.
timing=[(0,0),(32,34),(39,43),(48,54),(51,58),(63,70),(73,84),(87,101),(95,110),(103,121),(114,139),(123,151),(137,171),(150,191),(158,202),(165,211),(169,214),(177,224),(182,233),(185,235),(196,249),(211,266),(223,281),(238,296),(249,311),(261,333),(269,340),(287,358),(307,379),(323,395),(337,410),(354,425),(368,440),(378,450),(450,522)]
def source_time(o):
 if o<=0:return 0
 if o>=450:return 522
 i=next(i for i in range(len(timing)-1) if timing[i+1][0]>o)
 a,b=timing[i:i+2]
 def rate(i):
  (x,y),(xx,yy)=timing[max(0,i-1)],timing[min(i+1,len(timing)-1)]
  return (yy-y)/(xx-x)
 d=b[0]-a[0];u=(o-a[0])/d
 return a[1]+(b[1]-a[1])*u*u*(3-2*u)+d*u*(1-u)*((1-u)*rate(i)-u*rate(i+1))
def screen_time(t):
 a=0;b=450
 for j in range(23):
  v=(a+b)*.5
  if source_time(v)<t:a=v
  else:b=v
 return (a+b)*.5
