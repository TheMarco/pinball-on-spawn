"""Hedra over its MCP endpoint, with the key from .env (never printed).
   python tools/hedra.py call <tool> '<json args>'      one tool call, prints the answer
   python tools/hedra.py fetch                          polls every job in cache/hedra/jobs.tsv and downloads what is ready to cache/hedra/<name>.<ext>
   Other scripts: from hedra import call, submit, fetch"""
import json,os,sys,time,urllib.request,subprocess
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');D=R+'/cache/hedra/';JOBS=D+'jobs.tsv'
KEY=[l.split('=',1)[1].strip() for l in open(R+'/.env') if l.startswith('HEDRA_API_KEY=')][0]
def call(tool,args,tries=4):
    body=json.dumps({'jsonrpc':'2.0','id':1,'method':'tools/call','params':{'name':tool,'arguments':args}}).encode()
    for t in range(tries):
        try:
            q=urllib.request.Request('https://mcp.hedra.com/mcp',body,{'Authorization':'Key '+KEY,'Content-Type':'application/json','Accept':'application/json, text/event-stream'})
            s=urllib.request.urlopen(q,timeout=90).read().decode()
            if s.lstrip().startswith('event:') or '\ndata:' in s or s.startswith('data:'):s=[l[5:].strip() for l in s.splitlines() if l.startswith('data:')][-1]
            r=json.loads(s)
            if 'error' in r:raise RuntimeError(json.dumps(r['error'])[:400])
            c=r['result'];txt=''.join(x.get('text','') for x in c.get('content',[]))
            if c.get('isError'):raise RuntimeError(txt[:600])
            return c.get('structuredContent') or json.loads(txt)
        except RuntimeError:raise
        except Exception as e:
            if t==tries-1:raise
            time.sleep(3+3*t)
def jobs():
    return dict(l.rstrip('\n').split('\t')[:2] for l in open(JOBS) if '\t' in l) if os.path.exists(JOBS) else {}
def submit(name,tool,args):
    """one job per name: a name that is already in jobs.tsv or already downloaded is not sent again"""
    J=jobs()
    if name in J or have(name):return J.get(name)
    a=dict(args);a['idempotency_key']=('li-'+name)[:255]
    r=call(tool,a);j=r['job']['job_id'];open(JOBS,'a').write(name+'\t'+j+'\n');return j
def have(name):
    return [f for f in os.listdir(D) if f.rsplit('.',1)[0]==name and not f.endswith('.tsv')]
def fetch(wait=True,quiet=False):
    bad={}
    while True:
        todo=[(n,j) for n,j in jobs().items() if not have(n) and n not in bad]
        if not todo:break
        busy=0
        for i in range(0,len(todo),4):
            part=todo[i:i+4];r=call('get_generations',{'job_ids':[j for _,j in part],'wait_seconds':0})
            for (n,j),x in zip(part,r['jobs']):
                x=x.get('job') or x;st=x.get('status')
                if st=='COMPLETED':
                    o=x['outputs'][0];e={'audio/mpeg':'mp3','audio/wav':'wav','image/png':'png','image/jpeg':'jpg','image/webp':'webp','video/mp4':'mp4'}.get(o.get('content_type'),'bin')
                    urllib.request.urlretrieve(o['url'],D+n+'.'+e)
                    if not quiet:print('got',n+'.'+e,x.get('cost'))
                elif st in('FAILED','CANCELLED','CANCELED'):bad[n]=json.dumps(x.get('error'))[:300];print('FAILED',n,bad[n])
                else:busy+=1
        if not busy or not wait:break
        time.sleep(8)
    return bad
if __name__=='__main__':
    if sys.argv[1]=='call':print(json.dumps(call(sys.argv[2],json.loads(sys.argv[3]) if len(sys.argv)>3 else {}),indent=1)[:6000])
    elif sys.argv[1]=='fetch':print('failed:',fetch())
