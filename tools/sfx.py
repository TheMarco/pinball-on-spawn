"""The machine's own electronic sounds, made here from sine waves and noise: python tools/sfx.py   (needs ffmpeg). Also converts the music in cache/hedra."""
import numpy as np,os,subprocess,wave,glob,sys
from concurrent.futures import ThreadPoolExecutor as P
SR=44100;O='build/sounds/';T='cache/sfx/';os.makedirs(O,exist_ok=True);os.makedirs(T,exist_ok=True);rng=np.random.default_rng(11);tau=2*np.pi
t_=lambda d:np.arange(int(SR*d))/SR
hz=lambda n:440*2**((n-69)/12)
def env(d,a=.004,r=None,k=None):
    t=t_(d);e=np.minimum(1,t/a)*np.minimum(1,(d-t)/(r or .02))
    return e*np.exp(-t/k) if k else e
def fm(n,d,ratio=2,idx=2,k=.15,v=1):
    f=hz(n) if n<200 else n;t=t_(d);return v*env(d,k=k)*np.sin(tau*f*t+idx*np.exp(-t/(k*.7))*np.sin(tau*f*ratio*t))
def sweep(f0,f1,d,shape=1,v=1,harm=(1,.35,.18),wob=0,k=None):
    t=t_(d);q=(t/d)**shape;f=f0*(f1/f0)**q*(1+wob*np.sin(tau*9*t));ph=np.cumsum(f)/SR
    return v*env(d,a=.01,r=d*.3,k=k)*sum(a*np.sin(tau*ph*(i+1)) for i,a in enumerate(harm))
def noise(d,lo,hi,k=None,v=1,a=.002):
    n=int(SR*d);F=np.fft.rfft(rng.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);F[(f<lo)|(f>hi)]*=.02;x=np.fft.irfft(F,n);x/=np.abs(x).max()+1e-9
    return v*x*env(d,a=a,r=d*.2,k=k)
def nsweep(d,f0,f1,q=6,v=1): # noise through a moving band: whooshes
    n=int(SR*d);x=rng.standard_normal(n);y=np.zeros(n);lp=bp=0.0;t=np.arange(n)/n
    fc=f0*(f1/f0)**t;F=2*np.sin(np.pi*np.minimum(fc,SR/6.5)/SR)
    for i in range(n):
        lp+=F[i]*bp;hp=x[i]-lp-bp/q;bp+=F[i]*hp;y[i]=bp
    return v*y/np.abs(y).max()*np.sin(np.pi*t)**.7
def mix(*L):
    n=max(int(o*SR)+len(x) for o,x in L);y=np.zeros(n)
    for o,x in L:i=int(o*SR);y[i:i+len(x)]+=x
    return y
def echo(x,d=.11,g=.35,n=4):
    y=np.zeros(len(x)+int(SR*d*n));
    for i in range(n+1):j=int(SR*d*i);y[j:j+len(x)]+=x*g**i
    return y
def crush(x,bits=5,hold=6):
    y=np.round(x*2**bits)/2**bits;return np.repeat(y[::hold],hold)[:len(x)]
arp=lambda notes,step,d=.18,**k:mix(*[(i*step,fm(n,d,**k)) for i,n in enumerate(notes)])
bell=lambda n,d=.7,v=1:fm(n,d,ratio=3.5,idx=1.4,k=d*.3,v=v)+.4*fm(n+12,d,ratio=2,idx=.6,k=d*.2,v=v)
S={}
S['alarm']=np.concatenate([sweep(f,f,.16,harm=(1,.5,.33,.2),v=.9) for f in (880,660)*3])
S['aliup']=echo(arp([72,76,79,84],.07,d=.5,ratio=3,idx=1.1,k=.22)+0,d=.14,g=.3)
S['capup']=mix((0,arp([48,55,60,64,67,72,79],.055,d=.3,ratio=1,idx=3,k=.12)),(0,sweep(110,880,.5,shape=1.5,v=.35,harm=(1,.6,.4,.3))),(.4,bell(84,.8,.6)))
S['arcade']=crush(arp([72,76,79,84,79,84,88],.06,d=.12,ratio=1,idx=0,k=.2),4,8)
S['bonus']=fm(88,.07,ratio=2,idx=1,k=.03)
S['buoy']=crush(arp([79,86],.05,d=.1,ratio=1,idx=0,k=.1),4,6)
S['chain']=mix(*[(i*.045,fm(60+i*2,.09,ratio=4,idx=2,k=.03,v=.8)) for i in range(8)])
S['charge']=mix((0,sweep(90,1400,.7,shape=2,v=.6,wob=.02)),(0,nsweep(.7,300,5000,v=.4)))
S['checkpoint']=echo(arp([76,83],.11,d=.35,ratio=2,idx=1.2,k=.16),d=.16,g=.25,n=2)
S['cool']=sweep(2400,300,.6,shape=.6,v=.5,harm=(1,.2))+noise(.6,3000,9000,k=.25,v=.3)
S['dawn']=sum(sweep(hz(n),hz(n),1.6,v=.3,harm=(1,.3,.1))*np.sin(np.pi*t_(1.6)/1.6) for n in (60,64,67,72))
S['drop']=mix((0,fm(70,.12,ratio=1.4,idx=3,k=.04)),(0,noise(.09,200,2500,k=.03,v=.8)))
S['dropreset']=mix(*[(i*.07,mix((0,noise(.05,400,4000,k=.015)),(0,fm(45+i*3,.06,ratio=2.7,idx=2,k=.02,v=.6)))) for i in range(3)])
S['fail']=mix((0,sweep(330,70,.7,shape=.8,harm=(1,.7,.5,.4,.3),v=.8,wob=.03)),(0,noise(.5,60,400,k=.3,v=.3)))
S['feature']=echo(bell(91,.5,.8),d=.09,g=.4,n=3)
S['flight']=mix((0,nsweep(.9,400,7000,q=4,v=.8)),(0,sweep(200,1600,.9,shape=2.2,v=.35,harm=(1,.3))),(.75,bell(96,.5,.5)))
S['glitch']=crush(np.concatenate([fm(float(rng.uniform(200,3000)),.035,ratio=float(rng.uniform(.5,7)),idx=4,k=.2) for _ in range(14)]),3,10)
S['hurry']=np.concatenate([np.concatenate([fm(93,.06,ratio=1,idx=.5,k=.04),np.zeros(int(SR*.06))]) for _ in range(4)])
S['jackpot']=mix((0,arp([60,64,67,72,76,79,84,88,91,96],.045,d=.4,ratio=2,idx=2.2,k=.16)),(0,noise(.5,4000,12000,k=.2,v=.25)),(.45,echo(bell(96,.9,.7)+bell(91,.9,.5)+bell(84,.9,.5),d=.12,g=.45,n=5)),(0,sweep(55,110,.9,v=.5,harm=(1,.2),k=.5)))
S['knock']=mix((0,fm(33,.18,ratio=1.5,idx=5,k=.05)),(0,noise(.12,100,3000,k=.02)))
S['lap']=mix((0,sweep(500,2000,.16,shape=.7,v=.7,harm=(1,.4))),(.1,fm(96,.14,ratio=2,idx=1,k=.06,v=.7)))
S['lat']=mix((0,sweep(1800,60,1.1,shape=.5,v=.6,harm=(1,.5,.25),wob=.05)),(0,nsweep(1.1,6000,200,v=.4)),(.9,echo(bell(67,.9,.5)+bell(74,.9,.4)+bell(78,.9,.4),d=.17,g=.5,n=5)))
S['launch']=mix((0,nsweep(.5,300,6000,v=.7)),(0,sweep(120,900,.45,shape=1.6,v=.5)))
S['lock']=mix((0,noise(.1,150,2500,k=.03)),(0,fm(43,.5,ratio=2,idx=2,k=.2)),(.12,arp([67,74,79],.07,d=.3,ratio=3,idx=1,k=.14,v=.6)))
S['loopstart']=mix((0,sweep(60,700,.9,shape=1.8,v=.7,harm=(1,.6,.4,.3),wob=.01)),(0,nsweep(.9,200,4000,v=.3)),(.85,bell(88,.5,.6)))
S['magnet']=mix((0,sweep(50,50,.6,v=.7,harm=(1,.8,.6,.5,.4,.3))*(.6+.4*np.sin(tau*100*t_(.6)))),(0,noise(.6,2000,9000,v=.15)),(0,fm(1900,.05,ratio=.5,idx=6,k=.02)))
S['neuron']=mix((0,fm(76,.12,ratio=5,idx=3,k=.035)),(0,noise(.03,2000,9000,k=.008,v=.5)))
S['rail']=mix((0,noise(.5,1500,7000,v=.35)*(.6+.4*np.sin(tau*23*t_(.5)))),(0,fm(1244,.5,ratio=1.41,idx=1,k=.3,v=.3)))
S['rampup']=sweep(300,1200,.3,shape=1.3,v=.6,harm=(1,.4,.2))
S['roll']=noise(.4,300,2500,v=.5)*(.5+.5*np.sin(tau*17*t_(.4)))
S['save']=echo(arp([79,83,86,91],.05,d=.4,ratio=2,idx=.8,k=.2),d=.1,g=.4,n=4)
S['seed']=mix((0,fm(38,.5,ratio=1,idx=4,k=.14)),(0,noise(.06,300,5000,k=.015)),(.02,bell(62,.6,.5)))
S['shot']=mix((0,fm(84,.1,ratio=2,idx=1.5,k=.04)),(.05,fm(91,.14,ratio=2,idx=1,k=.06,v=.8)))
S['spawn']=mix(*[(i*.06,sweep(300+i*90,900+i*160,.09,v=.7,harm=(1,.3))) for i in range(6)])
S['stage']=mix((0,fm(36,1.2,ratio=1,idx=6,k=.4)),(0,noise(.4,80,6000,k=.1,v=.6)),(.05,arp([48,60,67,72,79],.06,d=.6,ratio=2,idx=2,k=.25,v=.6)),(.3,echo(bell(84,.9,.5),d=.15,g=.45,n=4)))
S['sunset']=sum(sweep(hz(n),hz(n-2),1.4,v=.3,harm=(1,.3,.1))*np.sin(np.pi*t_(1.4)/1.4) for n in (67,63,60,55))
S['takeoff']=mix((0,sweep(40,2400,1.6,shape=2.6,v=.6,harm=(1,.6,.4,.3,.2),wob=.015)),(0,nsweep(1.6,150,9000,q=3,v=.6)),(1.5,noise(.5,60,9000,k=.15)),(1.5,fm(33,.8,ratio=1,idx=7,k=.3)))
S['target']=mix((0,fm(81,.09,ratio=3,idx=1.5,k=.03)),(0,noise(.02,1500,8000,k=.006,v=.5)))
S['thaw']=mix(*[(float(rng.uniform(0,.35)),bell(int(rng.integers(88,104)),.25,float(rng.uniform(.3,.7)))) for _ in range(9)]+[(0,noise(.06,3000,12000,k=.02,v=.6))])
S['tick']=fm(2100,.03,ratio=.5,idx=2,k=.008)
S['type']=mix((0,noise(.03,1200,7000,k=.008)),(0,fm(220,.05,ratio=3.1,idx=2,k=.015,v=.6)))
S['whoops']=sweep(900,140,.5,shape=.7,v=.7,harm=(1,.5,.3),wob=.06)
def save(n,x,peak=.85):
    x=np.asarray(x,float);x=np.concatenate([x,np.zeros(600)]);x=x/(np.abs(x).max()+1e-9)*peak;x[-400:]*=np.linspace(1,0,400)
    w=wave.open(T+n+'.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
J=[]
for n,x in S.items():save(n,x);J.append(['ffmpeg','-v','error','-y','-i',T+n+'.wav','-c:a','libvorbis','-q:a','4',O+'sfx_'+n+'.ogg'])
# music: the same loudness for every track, and a short fade at both ends so that the loop does not click
for f in glob.glob('cache/hedra/mus_*.mp3'):
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
    J.append(['ffmpeg','-v','error','-y','-i',f,'-af','loudnorm=I=-17:TP=-1.5:LRA=11,afade=t=in:d=0.03,afade=t=out:st=%.2f:d=0.4,aresample=44100'%(d-.45),'-map_metadata','-1','-c:a','libvorbis','-q:a','5',O+os.path.basename(f)[:-4]+'.ogg'])
bad=[r.stderr for r in P(8).map(lambda j:subprocess.run(j,capture_output=True,text=True),J) if r.stderr]
print(len(S),'effects',len(J)-len(S),'songs',len(bad),'errors',bad[:1])
