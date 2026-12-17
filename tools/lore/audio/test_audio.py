import unittest, tempfile, subprocess
from pathlib import Path
import numpy as np
from voice import RATE,cache_key,synth_line
from pipeline import srt,automation,probe,wav,asr
from verify import compare,phrase_check
from score import score,foley
class AudioQC(unittest.TestCase):
    def test_long_pcm(self):
        with tempfile.TemporaryDirectory() as tmp:
            d=Path(tmp)
            n=780*RATE
            with open(d/'silence.f32','wb') as f:f.truncate(4*n)
            wav(d/'silence.f32',d/'full.wav',1)
            self.assertEqual(int(probe(d/'full.wav')[0]['duration_ts']),n)
    def test_missing_word(self):
        t=[dict(id='q',start=0,words=[['Ancient',0],['Rome',12000]])]
        self.assertEqual(compare(t,[dict(text='Rome',start=.25)])['status'],'review')
    def test_gap(self):
        x=np.zeros(RATE*3)
        x[480:RATE]=.05;x[2*RATE:]=.04
        c=[dict(line='first',inSample=0,outSample=RATE),dict(line='second',inSample=2*RATE,outSample=3*RATE)]
        self.assertEqual(phrase_check(x,c)['status'],'pass')
        c[1]['inSample']-=RATE//2
        self.assertEqual(phrase_check(x,c)['status'],'review')
    def test_duck(self):
        env=automation(RATE*4,[dict(start=RATE,end=2*RATE)])
        self.assertEqual(env[0],0);self.assertEqual(env[110],1);self.assertEqual(env[260],0)
        self.assertGreater(env[95],0);self.assertGreater(env[210],0)
    def test_srt(self):
        c=dict(line='a',inSample=48000,outSample=96000,text='Rome')
        self.assertIn('00:00:01,000 --> 00:00:02,000',srt([c],96000))
        with self.assertRaises(ValueError):srt([c,c],96000)
    def test_overflow(self):
        profile=dict(delivery={'plain':[0,1,0]},speed=1,pitch=0,master={'highpass':65,'rms':.1})
        with self.assertRaisesRegex(ValueError,'pace'):
            synth_line(lambda *_:(np.ones(24000),24000,[0],'test'),'Constantinople',{'profile':'narration'},2000,profile)
    def test_cache(self):
        a=cache_key('v1','Hi',{},123)
        for args in [('v1','Bye',{},123),('v2','Hi',{},123),('v1','Hi',{'pace':1},123),('v1','Hi',{},321)]:
            self.assertNotEqual(a,cache_key(*args))
    def test_repeatable(self):
        np.testing.assert_array_equal(foley('step',np.random.default_rng(42)),foley('step',np.random.default_rng(42)))
    def test_invalid_frame(self):
        with self.assertRaises(ValueError):
            score({},dict(cues=[['a',1,'tap',-4,0]]),dict(scenes=[dict(id='a',startFrame=0,endFrame=1)]),3)
    def test_unavailable(self):
        with tempfile.TemporaryDirectory() as d:
            self.assertEqual(asr(Path(d),Path(d)/'missing.wav','en',[])['status'],'skipped')
if __name__=='__main__':unittest.main()
