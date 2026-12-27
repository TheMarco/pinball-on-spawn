"""The sounds a pinball machine makes, built from ringing modes and noise: python tools/mech.py outdir"""
import numpy as np,sys,wave,os
SR=44100;O=sys.argv[1]+'/';rng=np.random.default_rng(7)
T=lambda d:np.arange(int(SR*d))/SR
def modes(d,fs,seed=0):t=T(d);r=np.random.default_rng(seed);return sum(a*np.exp(-t/k)*np.sin(2*np.pi*f*t+r.uniform(0,6.28)*0) for f,a,k in fs)
def noise(d,lo,hi,k,a=1,at=.0005):
    n=int(SR*d);F=np.fft.rfft(rng.standard_normal(n));f=np.fft.rfftfreq(n,1/SR);F*=np.exp(-np.maximum(0,(lo-f)/max(lo,1)*4)**2)*np.exp(-np.maximum(0,(f-hi)/hi*3)**2);x=np.fft.irfft(F,n);x/=np.abs(x).max()+1e-9;t=T(d);return a*x[:len(t)]*np.exp(-t/k)*np.minimum(1,t/at)
def mix(*L):
    n=max(int(o*SR)+len(x) for o,x in L);y=np.zeros(n)
    for o,x in L:i=int(o*SR);y[i:i+len(x)]+=x
    return y
def body(x,g=.35): # the wooden cabinet answers every knock
    d=.22;t=T(d);ir=sum(a*np.exp(-t/k)*np.sin(2*np.pi*f*t) for f,a,k in((82,1,.05),(131,.8,.04),(188,.6,.035),(263,.5,.03),(371,.35,.022),(540,.25,.016)))+rng.standard_normal(len(t))*np.exp(-t/.018)*.25
    w=np.convolve(x,ir)[:len(x)+len(t)];w/=np.abs(w).max()+1e-9;y=np.zeros(len(w));y[:len(x)]=x;return y+g*w*np.abs(x).max()
def save(n,x,peak=.8):
    x=np.concatenate([x,np.zeros(400)]);x=x/np.abs(x).max()*peak;x[-300:]*=np.linspace(1,0,300);w=wave.open(O+n+'.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
thud=lambda f,d=.09,a=1:modes(d*3,[(f,a,d),(f*1.52,a*.5,d*.6),(f*2.3,a*.3,d*.35)])
click=lambda a=1,f=2600:noise(.03,f*.6,f*2.2,.003,a)
clank=lambda b,k,a=1:modes(k*4,[(b,a,k),(b*1.71,a*.7,k*.8),(b*2.43,a*.55,k*.6),(b*3.38,a*.35,k*.45),(b*4.9,a*.2,k*.3)])
save('fx_flipperup',body(mix((0,click(.9,1800)),(0,thud(118,.035,.9)),(.011,click(.7,3100)),(.012,thud(205,.02,.6)),(.0,noise(.07,300,2400,.014,.5))),.7),.85)
save('fx_flipperdown',body(mix((0,click(.4,1500)),(.022,thud(96,.03,.7)),(.022,click(.5,2100)),(.03,noise(.05,250,1500,.012,.3))),.5),.5)
for i,(f,b) in enumerate(((150,920),(168,1010),(141,870),(158,960)),1):save('fx_bumper%d'%i,body(mix((0,click(1,2300)),(0,thud(f,.045,1)),(.006,clank(b,.02,.35)),(.028,click(.5,1700)),(.03,thud(f*.8,.03,.5)),(0,noise(.1,400,3800,.02,.5))),.7),.9)
for n,f in(('left_slingshot',182),('right_slingshot',171)):save(n,body(mix((0,click(1,2700)),(0,thud(f,.03,.9)),(.004,noise(.08,700,5200,.013,.7)),(.02,click(.4,1900))),.55),.85)
for i,f in enumerate((228,262,205),1):save('rubber_hit_%d'%i,body(mix((0,thud(f,.022,1)),(0,noise(.04,200,1300,.008,.35))),.3),.6);save('flip_hit_%d'%i,body(mix((0,thud(f*.86,.02,1)),(0,noise(.03,300,1700,.006,.4))),.3),.55)
save('fx_rubber2',body(mix((0,thud(214,.026,1)),(0,noise(.04,200,1400,.009,.4))),.3),.6)
save('metalhit2',mix((0,clank(1480,.035,.6)),(0,click(.7,3600)),(0,thud(240,.02,.3))),.55);save('metalhit_medium',mix((0,clank(1130,.05,.7)),(0,click(.6,3000)),(0,thud(200,.025,.35))),.6);save('metalhit_thin',mix((0,clank(2350,.045,.6)),(0,click(.6,4800))),.5)
save('pinhit_low',mix((0,clank(1890,.02,.5)),(0,click(.8,3300)),(0,thud(260,.015,.4))),.55);save('target',body(mix((0,click(1,2500)),(0,clank(780,.018,.6)),(.002,thud(190,.025,.7)),(.013,click(.35,1500))),.5),.8)
save('gate4',mix((0,clank(3150,.03,.4)),(.05,clank(3020,.02,.2)),(.09,clank(3190,.015,.12)),(0,click(.4,5200))),.4);save('gate',mix((0,clank(2900,.03,.4)),(.06,clank(2980,.018,.2))),.4)
save('fx_spinner',mix((0,click(.8,2900)),(0,clank(2100,.012,.4)),(.012,click(.3,1800))),.45);save('fx_collide',mix((0,clank(4180,.012,.9)),(0,click(1,5200)),(0,clank(6900,.008,.5))),.7)
save('plunger',body(mix((0,click(1,1700)),(0,thud(104,.05,1)),(.004,clank(640,.05,.35)),(.0,noise(.3,500,3200,.07,.4)),(.05,clank(980,.06,.12))),.6),.9)
t=T(.8);save('plungerpull',sum(np.roll(np.pad(click(.35,2100+60*k),(0,len(t)-len(click()))),int(SR*.055*k)) for k in range(12))+noise(.8,300,1500,.6,.08),.3)
save('popper_ball',body(mix((0,click(1,1900)),(0,thud(126,.05,1)),(.004,noise(.12,400,3000,.025,.6)),(.03,clank(820,.03,.2))),.8),.95);save('ballrelease',body(mix((0,click(1,1800)),(0,thud(138,.04,1)),(.09,clank(1500,.03,.2)),(.12,thud(180,.03,.4))),.7),.75)
save('drain',body(mix((0,thud(150,.05,.8)),(.07,thud(120,.05,.7)),(.11,clank(700,.05,.3)),(.2,thud(100,.06,.8)),(0,noise(.4,150,900,.16,.4))),.6),.7);save('kicker_enter_center',body(mix((0,thud(160,.04,1)),(.045,thud(140,.035,.6)),(.08,thud(150,.03,.35)),(0,noise(.1,200,1200,.02,.4))),.5),.65)
save('knocker',body(mix((0,click(1,1400)),(0,thud(88,.07,1)),(0,thud(176,.05,.8)),(.0,noise(.12,200,2600,.022,.9))),1),1);save('fx_ball_drop',body(mix((0,thud(142,.05,1)),(.0,noise(.05,200,1600,.012,.5)),(.11,thud(150,.035,.45)),(.18,thud(154,.03,.2))),.6),.75)
