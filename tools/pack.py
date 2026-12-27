"""Packs the baked machine for the game: python tools/pack.py [mesh] [skin] [light] [env] [show] [sound] (default: all), then writes the store files.
Skin, 8192x4656 at full size: playfield | parts | cabinet and room, with the side art and the backglass in the gaps."""
import numpy as np,json,sys,os,struct,zipfile,hashlib,glob,math,io,zlib
sys.path[:0]=[os.path.dirname(os.path.abspath(__file__))]
from PIL import Image,ImageDraw
import layout
B='build/bake/';K='build/pack/';G='spawn/game/';W0,H0=8192,4656;want=sys.argv[1:] or['mesh','skin','light','env','show','sound'];os.makedirs(K+'out',exist_ok=True)
REG=dict(pf=(0,0,2048,4656),main=(2048,0,4096,4096),room=(6144,0,2048,2048),blade=(2048,4100,4096,540),backglass=(6148,2052,2040,1454),rampL=(6148,3510,512,1140),rampR=(6664,3510,512,1140),rampC=(7180,3510,512,1140))
def load(n):
    f=B+n+'_dn.npy';f=f if os.path.exists(f) else B+n+'.npy';return np.load(f).astype(np.float32)
def srgb(a):a=np.clip(a,0,1);return np.where(a<=.0031308,a*12.92,1.055*a**(1/2.4)-.055)
def u8(a):return (np.clip(a,0,1)*255+.5).astype(np.uint8)
def enc(a,m):return u8((np.clip(a,0,m)/m)**(1/2.2))
def fit(a,w,h):return np.asarray(Image.fromarray(a).resize((w,h),Image.LANCZOS if a.shape[1]>w else Image.BICUBIC))
def webp(a,n,q=86,ll=False):
    im=Image.fromarray(a);im.save(K+'out/'+n,'WEBP',quality=100 if ll else q,method=5,lossless=ll,exact=True);print(n,im.size,os.path.getsize(K+'out/'+n)//1024,'KB')
MX=dict(room=4,gi=6,mono=3,flash=6)
GR={'pf':0,'main':1,'room':2}
if 'mesh' in want:
    mats=json.load(open(K+'mats.json'));QP=(-1500,-3000,-1100,20) # position in table units: (p*100-origin)*20 as u16 where it fits, else the far room at a coarser step
    lum=lambda a:a[:,:3]@np.array([.2126,.7152,.0722],np.float32)
    def octa(n):
        n=n/np.maximum(np.abs(n).sum(1,keepdims=True),1e-9);p=n[:,:2].copy();s=n[:,2]<0;q=(1-np.abs(n[:,1::-1]))*np.where(n[:,:2]>=0,1,-1);p[s]=q[s];return np.round(np.clip(p,-1,1)*32767).astype(np.int16)
    out={}
    def pack(name,groups):
        P,N,U,PID,EM,ME,CO,RO,KI,LT,I=[[] for _ in range(11)];base=0
        for g in groups:
            d=np.load(K+'raw_%s.npz'%g);M=mats[g];tri=d['tri'];n=len(d['pos']);cm=np.zeros(n,np.int32);ce=np.zeros(n,np.int32)
            for c in range(3):cm[tri[:,c]]=d['mat']
            if 'emit' in d.files:
                for c in range(3):ce[tri[:,c]]=d['emit']
            pid=d['pid'] if 'pid' in d.files else np.zeros(n,np.int32);pos=d['pos']*100;uvk='uv_atlas' if g in('main','room') else [k for k in d.files if k.startswith('uv_')][0];uv=d[uvk].copy();uv[:,1]=1-uv[:,1];art=d['uv_uv'].copy() if 'uv_uv' in d.files else uv.copy();art[:,1]=1-art[:,1]
            kind=np.zeros(n,np.int32);nm=[m['n'] for m in M];met=np.zeros(n);co=np.zeros(n);ro=np.zeros(n)
            for i,m in enumerate(M):
                s=cm==i;met[s]=m['metal'];co[s]=m['coat'];ro[s]=m['rough'];b=m['n'].split('.')[0]
                if b=='backglass':kind[s]=1;uv[s]=art[s]
                if b=='dmd':kind[s]=2
                if b=='sky':kind[s]=3
                if b=='pano':kind[s]=4
                if b=='sund':kind[s]=5
                if b=='acrylic':kind[s]=6
                if b.startswith('clearRamp'):kind[s]=8+'LRC'.index(b[-1])
                if b.startswith('printRamp'):kind[s]=11+'LRC'.index(b[-1])
                if b.startswith('neon'):kind[s]=14
                if b=='smoked':kind[s]=20
                if b=='lens':kind[s]=21
            rg=np.array([REG[g] if g in REG else (0,0,W0,H0)]*n,float)
            for k,r in((1,'backglass'),(11,'rampL'),(12,'rampR'),(13,'rampC')):rg[kind==k]=REG[r]
            s=kind==1;uv[s]=art[s];s=(kind==7)|(kind>=11)&(kind<14);uv[s]=art[s]
            if g in REG or True:
                q=~np.isin(kind,(2,3,4,5));uv[q]=(uv[q]*rg[q][:,2:]+rg[q][:,:2])/(W0,H0)
            if g in('wire','neon'):uv[kind!=7]=0
            if g=='wire':
                A=[np.load(B+'wire_%s.npy'%k)[0].astype(np.float32) for k in('albedo','rough','room','gi','sun','led','box','flash0','flash1','flash2')]
                L=np.concatenate([A[0][:,:3],A[1][:,:1],A[2][:,:3],A[3][:,:3]]+[lum(a)[:,None] for a in A[4:]],1)
                # one value for all corners that share a point and a direction: this also evens out the noise
                key=np.column_stack([d['vert'],np.round(d['nrm']*40).astype(np.int32),cm]);_,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.ravel();c=np.bincount(inv).astype(np.float32);S=np.stack([np.bincount(inv,np.minimum(L[:,j],12))/c for j in range(L.shape[1])],1).astype(np.float32);L=S[inv]
                # and a little of the neighbours', along the mesh
                nv=d['vert'].max()+1;E=np.concatenate([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]);u=S.shape[0];e0=inv[E[:,0]];e1=inv[E[:,1]]
                X=S.copy()
                for _ in range(2):
                    w=np.ones(u);Y=X.copy()
                    for j in range(4,S.shape[1]):Y[:,j]+=np.bincount(e0,X[e1,j]*.5,u)+np.bincount(e1,X[e0,j]*.5,u)
                    w+=np.bincount(e0,minlength=u)*.5+np.bincount(e1,minlength=u)*.5;X[:,4:]=(Y/w[:,None])[:,4:]
                L=X[inv];w=np.zeros((n,5,4),np.uint8);w[:,0,:3]=u8(srgb(L[:,:3]));w[:,0,3]=u8(L[:,3]);w[:,1,:3]=enc(L[:,4:7],MX['room']);w[:,2,:3]=enc(L[:,7:10],MX['gi']);w[:,3,:3]=enc(L[:,10:13],MX['mono']);w[:,4,:3]=enc(L[:,13:16],MX['flash'])
            else:
                w=np.zeros((n,5,4),np.uint8)
                if g in('neon','clear'):
                    c=np.array([(m['ec'] if g=='neon' else m['col']) if isinstance(m['col'],list) else [1,1,1,1] for m in M],np.float32)[:,:3];w[:,0,:3]=u8(srgb(c[cm]))
            for a,b in((P,pos),(N,octa(d['nrm'])),(U,uv),(PID,pid),(EM,ce),(ME,met),(CO,co),(RO,ro),(KI,kind),(LT,w)):a.append(b)
            I.append(tri.ravel()+base);base+=n
        P,N,U,PID,EM,ME,CO,RO,KI,LT=[np.concatenate(a) for a in(P,N,U,PID,EM,ME,CO,RO,KI,LT)];I=np.concatenate(I)
        far=(np.abs(P[:,0]-476)>1500)|(P[:,1]<-3000)|(P[:,1]>400)|(P[:,2]<-1000)|(P[:,2]>1700);sc=np.where(far,1.,16.)[:,None] # near parts: 1/16 of a table unit; the room: whole units
        O=np.where(far[:,None],np.array([-8000,-12000,-4000.]),np.array([-1060,-3000,-1000.]));Q=np.clip(np.round((P-O)*sc),0,65535).astype(np.uint16);print('  worst position error near',np.abs(Q/sc+O-P)[~far].max() if (~far).any() else 0)
        V=np.zeros(len(P),dtype=[('p','<u2',3),('id','u1'),('em','u1'),('n','<i2',2),('uv','<u2',2),('m','u1'),('c','u1'),('r','u1'),('k','u1')]);V['p']=Q;V['id']=PID;V['em']=EM;V['n']=N;V['uv']=np.round(np.clip(U,0,1)*65535);V['m']=np.round(ME*255);V['c']=np.round(CO*255);V['r']=np.round(RO*255);V['k']=KI|(far*128)
        raw=np.concatenate([V.view(np.uint8).reshape(len(V),20)]+([LT.reshape(len(V),20)] if name=='wire' else []),1);
        _,first,inv=np.unique(raw.view([('',np.void,raw.shape[1])]).ravel(),return_index=True,return_inverse=True);inv=inv.ravel()
        idx=inv[I].reshape(-1,3);idx=idx[(idx[:,0]!=idx[:,1])&(idx[:,1]!=idx[:,2])&(idx[:,0]!=idx[:,2])]
        order=np.full(len(first),-1,np.int64);fl=idx.ravel();uq,fi=np.unique(fl,return_index=True);seq=uq[np.argsort(fi)];order[seq]=np.arange(len(seq));idx=order[idx].astype(np.uint32);raw=raw[first][seq]
        # planar bytes and index steps pack far better
        di=np.diff(idx.ravel().astype(np.int64),prepend=0).astype(np.int32);zz=((di<<1)^(di>>31)).astype(np.uint32);blob=struct.pack('<4sIII',b'MESH',len(raw),idx.size,raw.shape[1])+raw.T.tobytes()+zz.view(np.uint8).reshape(-1,4).T.tobytes()
        c=zlib.compressobj(9,zlib.DEFLATED,-15);z=c.compress(blob)+c.flush();open(K+'out/%s.mesh'%name,'wb').write(z);print(name,len(raw),'vertices',idx.size//3,'triangles',len(blob)//1024,'KB ->',len(z)//1024,'KB');out[name]=dict(v=len(raw),i=int(idx.size))
    pack('solid',['pf','main','room','glow_dmd']);pack('wire',['wire','neon']);pack('clear',['clear']);json.dump(out,open(K+'counts.json','w'))
def place(dst,a,r,W):k=W/W0;x,y,w,h=[int(round(v*k)) for v in REG[r]];dst[y:y+h,x:x+w]=fit(a,w,h)
if 'skin' in want:
    src={}
    for g in('pf','main','room'):src[g]=u8(srgb(np.load(B+g+'_albedo.npy').astype(np.float32)[...,:3]))
    for g,f in(('blade','blade'),('backglass','backglass'),('rampL','hi_ramp_l'),('rampR','hi_ramp_r'),('rampC','hi_ramp_c')):src[g]=np.asarray(Image.open('blender/tex/%s.png'%f).convert('RGB'))
    for W,n,q in((8192,'skin.webp',84),(4096,'skin_s.webp',80)):
        a=np.zeros((H0*W//W0,W,3),np.uint8)
        for r,s in src.items():place(a,s,r,W)
        webp(a,n,q)
    a=np.zeros((1164,2048,3),np.uint8) # roughness; and in green the print on the ramps
    for g in('pf','main','room'):
        r=u8(np.load(B+g+'_rough.npy').astype(np.float32)[...,:1].repeat(3,2));place(a,r,g,2048)
    b=np.zeros_like(a)
    for r,f in(('rampL','l'),('rampR','r'),('rampC','c')):place(b,np.asarray(Image.open('blender/tex/hi_ramp_%s.png'%f))[...,3:].repeat(3,2),r,2048)
    a=np.maximum(a,b);webp(a,'rough.webp',88)
    # inserts: which light, how much of the pixel it covers, and the glow it throws on the wood around it
    w,h=1024,2328;k=w/layout.W;ids=np.zeros((h,w),np.uint8);cov=np.zeros((h,w),np.float32);halo=np.zeros((h,w),np.float32);yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    for i,(n,(x,y,s,r,t,c)) in enumerate(layout.L.items()):
        X=(xx+.5)/k-x;Y=(yy+.5)/k-y
        if s=='round':d=np.hypot(X,Y)-r
        else:
            a=math.radians(t);U=(X*math.cos(a)+Y*math.sin(a))/r;V=(-X*math.sin(a)+Y*math.cos(a))/r;p=[(0,-1.25),(1,.05),(.5,.05),(.5,1.15),(-.5,1.15),(-.5,.05),(-1,.05)];d=np.full((h,w),1e9,np.float32);ins=np.zeros((h,w),bool);box=(abs(X)<130)&(abs(Y)<130);u,v=U[box],V[box];dd=np.full(u.shape,1e9);ii=np.zeros(u.shape,bool)
            for (ax,ay),(bx,by) in zip(p,p[1:]+p[:1]):
                q=np.clip(((u-ax)*(bx-ax)+(v-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2),0,1);dd=np.minimum(dd,np.hypot(u-ax-q*(bx-ax),v-ay-q*(by-ay)));e=(ay>v)!=(by>v)
                with np.errstate(all='ignore'):ii^=e&(u<(bx-ax)*(v-ay)/(by-ay+1e-12)+ax)
            d[box]=np.where(ii,-dd,dd)*r
        g=np.exp(-np.maximum(d,0)/(8+r*.5));m=g>np.maximum(halo,.02);m|=d<.6;ids[m]=i+1;halo[m]=np.maximum(g[m],0);cov=np.maximum(cov,np.clip(.5-d*k,0,1))
    webp(np.dstack([ids,u8(cov),u8(halo)]),'insert.webp',ll=True)
if 'light' in want:
    lum=np.array([.2126,.7152,.0722],np.float32);X=lambda g,p:load(g+'_'+p)[...,:3];LW=4096
    def sheet(f,n,q=88):
        for w,suf in((LW,''),(2048,'_s')):
            a=np.zeros((H0*w//W0,w,3),np.uint8)
            for g in('pf','main','room'):
                s=f(g)
                if s is not None:place(a,s,g,w)
            webp(a,n+suf+'.webp',q)
    mono=lambda g,ps,m:np.dstack([enc(X(g,p)@lum,m) if os.path.exists(B+g+'_'+p+'.npy') else np.zeros(np.load(B+g+'_room.npy',mmap_mode='r').shape[:2],np.uint8) for p in ps])
    sheet(lambda g:enc(X(g,'room'),MX['room']),'la');sheet(lambda g:enc(X(g,'gi'),MX['gi']) if g!='room' else None,'lb');sheet(lambda g:mono(g,('sun','led','box'),MX['mono']),'lc');sheet(lambda g:mono(g,('flash0','flash1','flash2'),MX['flash']) if g!='room' else None,'ld')
if 'env' in want:
    from PIL import ImageFilter
    def blur(a,s): # on the sphere, roughly: wider steps toward the poles
        h,w=a.shape[:2]
        if s<=0:return a
        o=np.empty_like(a)
        f=np.fft.rfft(a,axis=1);k=np.arange(f.shape[1])
        for y in range(h):c=max(.06,math.sin(math.pi*(y+.5)/h));q=s/c*w/360;o[y]=np.fft.irfft(f[y]*np.exp(-2*(math.pi*k*q/w)**2)[:,None],w,axis=0)
        q=s*h/180;r=int(q*3)+1;g=np.exp(-.5*(np.arange(-r,r+1)/q)**2);g/=g.sum();p=np.pad(o,((r,r),(0,0),(0,0)),'edge');return np.stack([(p[y:y+2*r+1]*g[:,None,None]).sum(0) for y in range(h)])
    rows=[]
    for n in('envroom','envgi','envbox'):
        a=np.minimum(np.load(B+n+'.npy').astype(np.float32)[...,:3],24);rows.append(np.hstack([a]+[blur(a,s) for s in(4,14,34)]))
    webp(enc(np.vstack(rows),12),'env.webp',92)
if 'show' in want: # the display pictures
    # the display, one byte a dot from a shared palette of 255 colours; 192x64 whole scenes, glyphs and sprites
    F=[];names=[];lst=sorted(glob.glob('build/images/dmd_*.png'))+sorted(glob.glob('build/images/dg_*.png'))+sorted(glob.glob('build/images/ds_*.png'))
    for f in lst:
        im=Image.open(f).convert('RGBA');n=os.path.basename(f)[:-4];z=2 if n[:3]=='dmd' else 4;a=np.asarray(im)[z//2::z,z//2::z];F.append(a);names.append((n,a.shape[1],a.shape[0]))
    al=np.concatenate([a.reshape(-1,4) for a in F]);print('display',len(F),'pictures',al.shape[0]//1024,'K dots, colours',len(np.unique(al[:,:3],axis=0)))
    lit=al[al[:,3]>127][:,:3];pim=Image.fromarray(lit[::7][:4000000//1].reshape(1,-1,3)).quantize(255,method=Image.MEDIANCUT);pal=np.array(pim.getpalette()[:765],np.uint8);u,inv=np.unique((lit.astype(np.uint32)<<np.array([16,8,0],np.uint32)).sum(1),return_inverse=True);uc=np.stack([u>>16&255,u>>8&255,u&255],1).astype(np.int32);near=np.concatenate([((uc[i:i+512,None]-pal.reshape(-1,3)[None].astype(np.int32))**2).sum(2).argmin(1) for i in range(0,len(uc),512)]);px=np.zeros(len(al),np.uint8);px[al[:,3]>127]=near[inv.ravel()]+1
    blob=struct.pack('<I',0)+b'\0\0\0'+pal.tobytes().ljust(765,b'\0')+px.tobytes();c=zlib.compressobj(9,zlib.DEFLATED,-15);z=c.compress(blob)+c.flush();open(K+'out/dots.bin','wb').write(z);print('dots',len(blob)//1024,'KB ->',len(z)//1024,'KB')
    open(G+'dotnames.js','w').write('// made by tools/pack.py: name, width, height of every display picture\nexport default '+json.dumps(' '.join('%s:%d:%d'%n for n in names))+';\n')
