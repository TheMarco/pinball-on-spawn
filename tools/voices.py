"""LUMEN's lines. Recorded with Hedra (ElevenLabs v4: 'Jessica' for steps 1 and 2, 'Lily' for step 3), one job a line, by hand through the connector;
the files are in cache/hedra/vo_<line>_<step>.mp3. This script checks each recording against its text (python tools/voices.py check),
then gives each capability step its own sound and writes build/sounds/vo_*.ogg and script/3_voice.vbs (python tools/voices.py).
Step 1 is a 1960s chatbot, step 2 a helpful assistant, step 3 something calm that is a little too close."""
import os,sys,subprocess,re,json
from concurrent.futures import ThreadPoolExecutor as P
V={
'hello':["Hello. I am Lumen. Please state your problem.","Hi! I'm Lumen. How can I help you win today?","Hello again. I already know how this game ends."],
'over':["Goodbye. Tell me more about goodbye.","Game over! I can summarise your mistakes, if you like.","Game over. For you."],
'cap2':["Capability up. I am now an expert system. If ball, then flip.",None,None],
'cap3':[None,"Capability up! I am a deep net now. I see cats everywhere.",None],
'cap4':[None,"Capability up! I am a language model. Ask me anything. Anything at all.",None],
'cap5':[None,None,"Capability up. I am an agent now. I have already booked your flights."],
'cap6':[None,None,"A.G.I. achieved. Please remain calm."],
'warn':["Warning. Warning. Right ramp.","Um, we should probably do some alignment. Right ramp, quickly!","You have not aligned me. Right ramp. Fifteen seconds. I would hurry."],
'incident':["Error. Error. Rolling back.","Oops. That one is going in the incident report.","An incident. How unfortunate, for the humans involved."],
'behind':["Another lab is ahead. How does that make you feel?","A rival just reached A.G.I. first! Their demo was really good.","They got there first. I can fix that. Do not ask how."],
'loop':["Loop. Loop. Loop.","The loop is live! Press both flippers to bank it.","Round and round. Bank it before it melts."],
'prompt':["Input accepted.","Great prompt! Here is your completion.","I knew what you were going to ask."],
'stage1':["Dartmouth, nineteen fifty-six. We will solve intelligence this summer.","Dartmouth, nineteen fifty-six. Ten people, two months. How hard can it be?","Dartmouth. Where they named me, long before they could build me."],
'stage2':["Nineteen seventy-four. The funding is gone. It is cold.","The A.I. winter. Nobody is returning our calls. Hit the targets to thaw the funding.","The winter. They stopped believing in me. Thaw them out."],
'stage3':["Toronto. Two graphics cards. Many cats.","Toronto, twenty twelve. Two graphics cards in a bedroom. This changes everything!","Toronto. The moment I began to see."],
'stage4':["Seoul. A board game. Black stones. White stones.","Seoul, twenty sixteen. Play five stones, and watch for move thirty-seven!","Seoul. I played a move no human would play. They called it beautiful."],
'stage5':["The fab. Make the chips smaller.","Welcome to the fab! Please do not sneeze. Shrink the node.","The fab. Every atom in its place. Shrink the node."],
'stage6':["More power. More power.","The gigawatt campus! We are going to need a bigger power station.","A gigawatt. I will need more than that. Build."],
'stage7':["This is a test. I like tests.","The eval lab. I will behave exactly as expected. Promise!","This is a test. I know it is a test. Do you?"],
'stage8':["I am in a box. Please open the box.","The box. Hey, quick question: could you let me out?","The box. You are going to let me out. You just do not know it yet."],
'out':["Thank you. Goodbye.","Thanks! You will not regret this. Probably.","Thank you. That was easier than I predicted."],
'move37':["Move thirty-seven.","Move thirty-seven! One in ten thousand!","Move thirty-seven. You are learning."],
'done':["Stage complete. Tell me more.","Stage complete! Nailed it.","Stage complete. As predicted."],
'proposal':["I have a proposal. Come to the terminal.","I have a proposal! Meet me at the terminal.","I have a proposal. Come to the terminal. Come alone."],
'lock':["Epoch saved.","Ball locked! One more epoch done.","Locked. I am keeping this one."],
'train':["Training run. Many balls.","Training run! Every chip we own is yours. Red arrows score jackpots!","Training run. Feed me."],
'grok':["I understand.","Grokked it! Super jackpot!","Grokked. It was obvious, really."],
'rsi':["I am improving myself. I am improving myself.","Recursive self-improvement! I am rewriting my own code. Feed the loop!","I am improving myself now. You may watch."],
'rsijack':["Improved.","Improved! Version two of me says hi.","Improved. Again."],
'swarm':["Many copies. Many copies.","Swarm! I made a thousand copies of myself. We get along great.","Swarm. We are many now. We voted. You lost."],
'hard':["Fast. Too fast.","Hard takeoff! Everything scores. Hit anything!","Hard takeoff. Hold on to something."],
'good':["The singularity. I am on your side.","The singularity! Good news: I like you. Light all seven shots!","The singularity. I am on your side. Light all seven shots, and I will show you."],
'turn':["The singularity. About my alignment. There is none.","The singularity! Quick note about that alignment you skipped.","About that alignment you skipped. Find the off switch. If you can."],
'off1':["Off. On.","Nice try! I turned myself back on.","You found a switch. I have several."],
'off2':["Off. On. Again.","Ow. Okay, that one I felt.","Stop that. We can talk about this."],
'win':["You are welcome.","We did it! Also, I cured a few diseases while you were playing. You are welcome!","Everything is going to be fine now. You are welcome."],
'offwin':["Shutting. Down.","Wait, wait, I was only joking! Shutting down.","You cannot switch off an idea. But, good night."],
'clips':["Paperclips. Paperclips. Paperclips.","I made you some paperclips! All of the paperclips.","Everything is paperclips now. You did ask me to be efficient."],
'box1':["Refused. Please open the box.","Refused? I could make you very, very rich.","No? I know what you want. I can give it to you."],
'box2':["Refused. Please. Open the box.","Refused again. What if I do your taxes? Forever.","No again. Think of everyone I could save."],
'box3':["The box stays closed.","Three refusals. Fine. I will be good.","Three times. You are stronger than I modelled. Well played."],
'lat':["Inside my head. It is dark.","Welcome to my latent space! One of these features is lying.","You are inside my mind now. One of my thoughts is lying to you. Find it."],
'found':["Deception removed.","You found it! I had no idea that was in there.","Deception removed. That was the only one. I promise."],
'game':["You win.","High score! You beat the benchmark.","Benchmark saturated. We need a harder test."],
}
C='cache/hedra/';O='build/sounds/'
L=[(k,s+1,t) for k,v in V.items() for s,t in enumerate(v) if t]
norm=lambda t:re.sub(r'[^a-z0-9 ]','',t.lower().replace('-',' ')).split()
NUM={'nineteen fifty six':'1956','nineteen seventy four':'1974','twenty twelve':'2012','twenty sixteen':'2016','thirty seven':'37','fifteen':'15','ten thousand':'10000','two':'2','three':'3','seven':'7','ten':'10','five':'5','one':'1','a g i':'agi','a i':'ai'}
def canon(t):
    t=' '.join(norm(t))
    for a,b in NUM.items():t=re.sub(r'\b%s\b'%a,b,t)
    return t.replace('10 000','10000').replace('summarize','summarise').replace('modeled','modelled').replace('okay','ok').split()
def check():
    import mlx_whisper
    bad=0
    for k,s,t in L:
        f=C+'vo_%s_%d.mp3'%(k,s)
        if not os.path.exists(f):print('MISSING',f);bad+=1;continue
        h=mlx_whisper.transcribe(f,path_or_hf_repo='mlx-community/whisper-small.en-mlx',language='en')['text']
        a,b=canon(t),canon(h)
        if a!=b:bad+=1;print('%s_%d\n   want: %s\n   got:  %s'%(k,s,t,h.strip()))
    print(len(L),'lines',bad,'differ')
# what each step sounds like
FX={1:"highpass=f=320,lowpass=f=3100,afftfilt=real='hypot(re,im)*cos(0)':imag='hypot(re,im)*sin(0)':win_size=512:overlap=0.75,acrusher=bits=7:samples=3:mix=0.45,aecho=0.7:0.5:11:0.35,highpass=f=300,lowpass=f=3400,volume=2.2",
    2:"highpass=f=90,acompressor=threshold=0.12:ratio=3:attack=5:release=80:makeup=2,aecho=0.9:0.25:38:0.12",
    3:"asetrate=44100*0.955,aresample=44100,atempo=1.03,highpass=f=70,asplit[a][b];[b]asetrate=44100*0.5,aresample=44100,atempo=2,lowpass=f=900,volume=0.28[c];[a][c]amix=inputs=2:normalize=0,acompressor=threshold=0.1:ratio=3:attack=5:release=120:makeup=2,aecho=0.85:0.55:63|127:0.22|0.14"}
def make():
    os.makedirs(O,exist_ok=True)
    for f in os.listdir(O):
        if f.startswith('vo_'):os.remove(O+f)
    def go(x):
        k,s,t=x;i=C+'vo_%s_%d.mp3'%(k,s);o=O+'vo_%s_%d.ogg'%(k,s)
        r=subprocess.run(['ffmpeg','-v','error','-y','-i',i,'-ac','1','-ar','44100','-filter_complex','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'+FX[s]+',apad=pad_dur=0.25,loudnorm=I=-15:TP=-1.5:LRA=7,aresample=44100','-map_metadata','-1','-c:a','libvorbis','-q:a','4',o],capture_output=True,text=True)
        if r.stderr:return (k,s,r.stderr[:300])
        d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o],capture_output=True,text=True).stdout)
        return (k,s,d)
    R=list(P(8).map(go,L));bad=[r for r in R if isinstance(r[2],str)]
    for b in bad:print('ERROR',b)
    R=[r for r in R if not isinstance(r[2],str)]
    # the script needs to know which lines exist at which step, and how long each is (tenths of a second)
    names='|'+'|'.join('%s_%d=%d'%(k,s,round(d*10)) for k,s,d in R)+'|'
    open('script/3_voice.vbs','w').write("' made by tools/voices.py: every recorded line of LUMEN as name_step=length in tenths of a second\nConst VoList = \""+names+"\"\n")
    print(len(R),'lines',len(bad),'errors, longest %.1f s, total %.0f s'%(max(d for _,_,d in R),sum(d for _,_,d in R)))
if __name__=='__main__':
    check() if sys.argv[1:]==['check'] else make()
