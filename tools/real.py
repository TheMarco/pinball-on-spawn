"""Recorded-sounding mechanical sounds in place of the synthesized ones: python tools/real.py   (after tools/mech.py, before tools/mp3.py)
Takes come from cache/hedra/real_<name>.mp3. Each is cut to start on its hit, faded at its tail and set to the peak of the sound it replaces.
Sounds without a good take (popper, rubber, spinner) stay synthesized."""
import subprocess,numpy as np,wave,os
SR=44100;M='build/mech/';C='cache/hedra/real_'
# target file: (take, pitch, keep ms after the hit or None for all)
MAP={'fx_flipperup':('flipperup',1,None),'fx_flipperdown':('flipperdown',1,68),
 'fx_bumper1':('bumper1',1,None),'fx_bumper3':('bumper1',.94,None),'fx_bumper2':('bumper2',1,None),'fx_bumper4':('bumper2',1.06,None),
 'left_slingshot':('slingshot',1,None),'right_slingshot':('slingshot',1.04,None),'target':('target',1,None),
 'metalhit2':('metalhit',.92,None),'metalhit_medium':('metalhit',1,None),'metalhit_thin':('metalhit',1.1,None),
 'flip_hit_1':('fliphit',.95,None),'flip_hit_2':('fliphit',1,None),'flip_hit_3':('fliphit',1.06,None),
 'fx_collide':('collide',1,42),'plunger':('plunger',1,None),'plungerpull':('plungerpull',1,None),'drain':('drain',1,None),
 'ballrelease':('ballrelease',1,None),'kicker_enter_center':('kickerenter',1,None),'knocker':('knocker',1,None),
 'fx_ball_drop':('balldrop',1,None),'gate':('gate',1,None),'gate4':('gate',1.07,None)}
def read(f,rate=SR):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(rate),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(np.float64)
def peak(f):
    w=wave.open(f);x=np.frombuffer(w.readframes(w.getnframes()),np.int16);return np.abs(x).max()/32768
n=0
for out,(take,pitch,keep) in MAP.items():
    src=C+take+'.mp3';dst=M+out+'.wav'
    if not os.path.exists(src) or not os.path.exists(dst):print('skip',out);continue
    x=read(src,int(SR/pitch));e=np.sqrt(np.convolve(x*x,np.ones(220)/220,'same'));p=e.max()
    a=max(0,int(np.argmax(e>p*.06))-110)                      # 2.5 ms before the hit
    live=np.where(e>p*.02)[0];b=min(len(x),live[-1]+2200)
    if keep:b=min(b,a+int(SR*keep/1000))
    y=x[a:b].copy();f=min(len(y)//3,1500 if not keep else 500);y[:44]*=np.linspace(0,1,44);y[-f:]*=np.linspace(1,0,f)**2
    y=y/np.abs(y).max()*peak(dst)
    w=wave.open(dst,'w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y*32767).astype(np.int16).tobytes());w.close();n+=1
print(n,'mechanical sounds replaced')
# the replay and match knock is the same knocker (tools/sfx.py makes an electronic one; this replaces it)
if os.path.exists(M+'knocker.wav'):
    subprocess.run(['ffmpeg','-v','error','-y','-i',M+'knocker.wav','-c:a','libvorbis','-q:a','5','build/sounds/sfx_knock.ogg'],check=True);print('sfx_knock from the knocker')
