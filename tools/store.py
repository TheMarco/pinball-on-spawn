"""Zips the packed files into store files named by their contents and writes game/store.js"""
import zipfile,hashlib,io,os,json,glob
O='build/pack/out/';ST='build/store/';G='spawn/game/';os.makedirs(ST,exist_ok=True)
def z(files):
    b=io.BytesIO()
    with zipfile.ZipFile(b,'w',zipfile.ZIP_STORED) as f:
        for n in files:f.writestr(zipfile.ZipInfo(n.split('/')[-1],(2026,1,1,0,0,0)),open(n,'rb').read())
    b=b.getvalue();n='value.%s.zip'%hashlib.sha256(b).hexdigest();open(ST+n,'wb').write(b);return 'cdn/'+n,len(b)
keep={};q=lambda *n:[O+x for x in n]
P=dict(mesh=q('solid.mesh','clear.mesh','wire.mesh'),big=q('skin.webp','la.webp','lb.webp','lc.webp','ld.webp'),small=q('skin_s.webp','la_s.webp','lb_s.webp','lc_s.webp','ld_s.webp'),both=q('rough.webp','insert.webp','env.webp','dots.bin'))
N='build/pack/snd/'
P['fx']=sorted(glob.glob(N+'fx/*.mp3'));P['vo']=sorted(glob.glob(N+'vo/*.mp3'))
for i in range(20):
    if os.path.exists(N+'mus_%d.mp3'%i):P['mus%d'%i]=[N+'mus_%d.mp3'%i]
tot=0
for k,f in P.items():
    if all(os.path.exists(x) for x in f):keep[k],n=z(f);tot+=n;print(k,n//1024,'KB')
used={os.path.basename(v) for v in keep.values()}
for f in os.listdir(ST):
    if f.startswith('value.') and f not in used:os.remove(ST+f) # older packs of this same script
open(G+'store.js','w').write('// made by tools/store.py\nexport const STORE = '+json.dumps(keep,indent=1)+';\nexport const COUNTS = '+json.dumps(json.load(open('build/pack/counts.json')))+';\nexport const PARTS = '+json.dumps(json.load(open('build/bake/parts.json')))+';\n')
