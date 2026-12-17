import numpy as np,onnxruntime as ort,wave
from kokoro_onnx import Kokoro
ort.disable_telemetry_events()
m='models/markiss-tts/'
k=Kokoro(m+'kokoro-v1.0.onnx',m+'voices-v1.0.bin')
for id,voice,text,speed in [('pip','am_fenrir','Did you do that?',1.03),('kit','am_michael','I thought you did.',.94)]:
 x,r=k.create(text,voice=voice,speed=speed,lang='en-us')
 i=np.where(abs(x)>.006)[0];x=x[max(0,i[0]-600):i[-1]+1600]
 print(id,len(x)/r)
 with wave.open('projects/cat-mouse/audio/'+id+'.wav','wb') as w:
  w.setparams((1,2,r,0,'NONE',''));w.writeframes((x*26000/max(abs(x))).astype('<i2').tobytes())
