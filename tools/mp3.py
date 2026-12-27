"""All sounds as mp3 for the browser game: python tools/mp3.py   (mechanical sounds from tools/mech.py in build/mech)
Voices, music and the made effects are brought to one loudness each (LUFS); the short mechanical sounds keep their own level."""
import subprocess,glob,os,re
from concurrent.futures import ThreadPoolExecutor as P
O='build/pack/snd/'
for d in('fx','vo'):os.makedirs(O+d,exist_ok=True)
J=[(f,O+'fx/',1,'96k',None) for f in glob.glob('build/mech/*.wav')]+[(f,O+'fx/',1,'96k',-15) for f in glob.glob('build/sounds/sfx_*')]+[(f,O+'vo/',1,'72k',-17) for f in glob.glob('build/sounds/vo_*')]+[(f,O,2,'128k',-18) for f in glob.glob('build/sounds/mus_*')]
def loud(f):
    m=re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)
    return float(m[-1]) if m else -70
def body(f):
    # a made track that fades out at its end leaves a hole each time it goes round: it ends where it is last as loud as its middle
    import numpy as np
    s=np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',f,'-f','f32le','-ac','1','-ar','8000','-'],capture_output=True).stdout,dtype=np.float32)
    if len(s)<8000*14:return None
    r=np.sqrt(np.mean(s[:len(s)//8000*8000].reshape(-1,8000)**2,1));ok=np.nonzero(r>np.median(r)*.4)[0]
    return None if ok[-1]>=len(r)-2 else float(ok[-1]+1)
def go(j):
    f,o,c,b,want=j;af=[];pre=[];n=os.path.basename(f)
    if n.startswith('vo_'):pre=['silenceremove=start_periods=1:start_threshold=-38dB:start_silence=0.015']
    elif n.startswith('sfx_'):pre=['highpass=f=25','silenceremove=start_periods=1:start_threshold=-38dB:start_silence=0.015']
    elif n.startswith('mus_'):
        e=body(f)
        if e:pre=['atrim=end=%.2f'%e]
    if want is not None:
        l=loud(f)
        if l>-60:pre.append('volume=%.2fdB,alimiter=limit=%s:level=false'%(max(-14,min(14,want-l)),'0.8' if n.startswith('mus_') else '0.89'))
    if pre:af=['-af',','.join(pre)]
    return subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-map_metadata','-1',*af,'-ac',str(c),'-ar','44100','-b:a',b,o+os.path.basename(f).rsplit('.',1)[0].lower()+'.mp3'],capture_output=True).stderr
bad=[r for r in P(8).map(go,J) if r];print(len(J),'files',len(bad),'bad',bad[:1])
