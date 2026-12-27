"""Every position on the playfield of Last Invention, in table units (50 = one ball, 1 unit = 0.54 mm).
Read by the table build, the art, the Blender model and the game. python tools/layout.py writes build/layout.json."""
import json,math,os
W,H=952.94,2164.7
C=437 # centre line of the flippers
mx=lambda x:2*C-x
M=lambda pts:[(round(mx(p[0]),1),)+tuple(p[1:]) for p in pts][::-1]
def arc(cx,cy,r,a0,a1,z0=None,z1=None,n=24,centre=False):
    """Points on a circle from angle a0 to a1 (degrees, 0 = east, 90 = toward the player); with z0 and z1 also a height."""
    out=[]
    for i in range(n+1):
        a=math.radians(a0+(a1-a0)*i/n);p=(round(cx+r*math.cos(a),1),round(cy+r*math.sin(a),1))
        if z0 is not None:p+=(round(z0+(z1-z0)*i/n,1),)
        out.append(p+((cx,cy,p[2]),) if centre else p)
    return out

# ---- the loop: a closed lane round the Core. A ball that enters on one side leaves on the other,
# unless the diverter there is shut: then it goes under the middle ramp and round again
RING=(C,620);RC,RI,RO=140,105,175 # centre; radius of the lane's middle, of the island, of the outer wall
_r=lambda r,a0,a1,n=12:arc(RING[0],RING[1],r,a0,a1,n=n)
ISLAND=_r(RI,0,345,23)
GATE=(-142,-124) # the gap in the outer wall where balls from the bumpers drop into the loop (the right one mirrors it)
RING_N=_r(RO,GATE[1],-180-GATE[1],28)+_r(RO+8,-180-GATE[1],GATE[1],28)
GATES={'GateL':[_r(RO+4,*GATE,1)[0],_r(RO+4,*GATE,1)[1]],'GateR':M([_r(RO+4,*GATE,1)[0],_r(RO+4,*GATE,1)[1]])}
# solid ground under the side ramps, between the orbits and the loop
ISLE_L=[(112,690),(112,560),(127,440),(163,340),(222,232),(284,172),(299,184),(299,300),(234,335),(234,452),*_r(RO,GATE[0],-180,10),(257,690)]
ISLE_R=[(762,690),(762,560),(747,440),(716,340),(684,250),(580,292),(640,335),(640,452),*M(_r(RO,GATE[0],-180,10))[::-1],(617,690)][::-1]
# the wedges between the loop lanes and the middle ramp; the loop's last quarter runs behind them
WEDGE_L=[(326,945),(322,752),*_r(RO,131,106,5),(380,800),(372,945)]
# the loop's outer wall on the player's side; it runs under the middle ramp
RING_S=_r(RO,131,49,24)+_r(RO+8,49,131,24)
WEDGE_R=M(WEDGE_L)
GUIDES={'GuideLO':[(112,690),(118,935)],'GuideLR':[(257,690),(230,940)],'GuideRR':[(644,940),(617,690)],'GuideRO':[(756,935),(762,690)]}
DIVERT={'DivL':_r(RO,131,180,10)+_r(RO+7,180,131,10)}
DIVERT['DivR']=M(DIVERT['DivL'])[::-1] # shut: the lane is closed and the ball is turned into the last quarter
BOOST=(C,RING[1]-RC) # where the loop pushes a passing ball
POSTS=[(118,938),(756,938)]
DIVIDERS=[(391,215,300),(483,215,300)]
LANES={'G':(345,268),'P':(437,268),'U':(529,268)}
BUMPERS=[(316,366),(558,366),(443,404)] # none of them straight under a lane: a ball that drops on the middle of one comes straight back
SAUCERS={'Terminal':(349,985),'Lab':(525,985)} # left: starts stages. right: prompts and the arcade
MAGNET=(437,1150)
DISC=(437,1500,54) # the board: a disc in the playfield that turns and throws the ball. x, y, radius
UPFLIP=(818,1252)
DROPS={'R':(395,992),'E':(437,992),'D':(479,992)}
# standup targets: x, y, the way they face
DATA=[('D',40,1000,90),('A',40,1046,90),('T',40,1092,90),('A2',40,1138,90)] # all four stand above the seed box: at 1175 the last one stood behind its wall and no ball ever reached it
AGI=[('A',834,1035,-90),('G',834,1100,-90),('I',834,1165,-90)]
# the seed: a captive ball that faces the right flipper and the upper flipper, and its housing
SEED=(100,1262);_a=(.635,.772);_m=lambda s,t:(round(SEED[0]+_a[0]*s-_a[1]*t,1),round(SEED[1]+_a[1]*s+_a[0]*t,1))
SEEDBOX=[(24,1146),_m(-88,-36),_m(12,-36),_m(12,-28),_m(-60,-28),_m(-60,28),_m(12,28),_m(12,36),(24,1312)]
SEEDPINS=[_m(15,-23),_m(15,23)] # two thin pins keep the captive ball in; a ball from the right flipper hits it full on
SEEDHIT=_m(-28,0)

# ---- the Core: three nested rings on the island. centre x, y, z, radius. The off switch is in the middle of it
CORE=(C,620,172,90)
# ---- the server tower in the back left corner: x, y, radius, height
TOWER=(135,180,30,244)
# ---- the microscope: the lens ring the right ramp runs through. x, y, z, radius
LENS=(660,302,170,44)

# ---- ramps: x, y, height of the floor
RAMP_L=[(173,940,0),(172,800,28),(172,690,48),(178,560,60),(192,460,68),(210,405,72)]
RAMP_R=[(701,940,0),(702,800,31),(702,690,56),(696,560,86),(686,430,117),(668,330,142)]
RAMP_C=[(437,965,0),(437,880,30),(437,790,63),(437,735,84),(437,705,92)] # TAKEOFF: it ends in the air
# ---- rails: the centre of the ball. The game carries the ball along them, with a speed that follows from its height
RAILS={
 # SCALE: from the left ramp round the server tower, over the black box and down the right side to the right flipper
 'RailL':[(210,400,97),(202,340,98),(168,285,99),(105,262,100),*arc(135,180,66,150,630,101,214,40,True)[1:],(250,98,219),(437,90,220),(620,100,215),(730,150,198),(775,250,170),(775,400,138),(775,640,100),(774,900,88),(767,1120,85),(762,1310,78),(744,1440,60)],
 # ALIGN: from the right ramp through the lens, across the back and down the left side to the left flipper
 'RailR':[(668,336,168),(660,302,168),(600,270,167),(437,262,166),(270,270,165),(200,292,164),(120,345,158),(70,440,150),(53,600,140),(53,900,133),(53,1120,124),(56,1250,100),(62,1330,72),(96,1395,64),(130,1445,60)],
 # TAKEOFF: the ball leaves the middle ramp, flies into the Core, comes out of its side and rides down the right wall to the upper flipper
 'RailC':[(437,700,118),(437,668,150),(437,636,168),(437,620,172),(470,606,174),(527,612,170),(610,690,160),(700,785,154),(775,835,152),(835,872,146),(842,950,122),(840,1050,88),(832,1130,66)]}
FLIGHT=3 # RailC: up to this point the ball is in the air; the next point is the middle of the Core, where it can be held

# ---- the black box: a shelf of smoked glass across the back, with latent space inside it
BOX=(250,26,624,205,112,180) # x0, y0, x1, y1, floor, top of the glass
_bx=lambda u,v:(round(BOX[0]+(BOX[2]-BOX[0])*u,1),round(BOX[1]+(BOX[3]-BOX[1])*v,1))
BFLIP=[(_bx(.5,.84)[0]-58,_bx(.5,.84)[1]),(_bx(.5,.84)[0]+58,_bx(.5,.84)[1])]
# the arc of features stands clear of the side walls and of the two guides, by more than a ball everywhere: on the first arc the outer two stood inside the guides and the next two pinched the ball against them
FEATURES=[(round(C+118*math.cos(math.radians(a)),1),round(112+62*math.sin(math.radians(a)),1)) for a in (-170,-143,-117,-90,-63,-37,-10)]
BHOLE=_bx(.5,.42);BDRAIN=_bx(.5,.97);BIN=_bx(.08,.42);BBUMP=[_bx(.3,.48),_bx(.7,.48)]

# ---- lights: name -> x, y, shape, size, turn, colour
AMBER,CYAN,WHITE,RED,GREEN,VIOLET='#ffb020','#30e0ff','#f4f8ff','#ff3030','#40ff70','#b070ff'
A=lambda x,y,t,c=WHITE:(x,y,'arrow',28,t,c)
L={'aOrbL':A(67,934,0),'aRampL':A(171,985,0,AMBER),'aLoopL':A(270,985,0,VIOLET),'aRampC':A(437,1062,0),'aLoopR':A(604,985,0,VIOLET),'aRampR':A(703,985,0,CYAN),'aOrbR':A(807,975,0)}
L['aSeed']=(222,1411,'arrow',24,-39.5,VIOLET)
STAGES=['DARTMOUTH 1956','THE WINTER 1974','TORONTO 2012','SEOUL 2016','THE FAB','GIGAWATT CAMPUS','THE EVAL LAB','THE BOX']
DIE=(C,1235) # the chip in the middle of the playfield, between the two meters
FAN=(C,1575,152)
def stage(i,n=8):
    a=math.radians(-90+(i-(n-1)/2)*23);return (round(FAN[0]+FAN[2]*math.cos(a),1),round(FAN[1]+FAN[2]*math.sin(a),1))
for i in range(8):L['stage%d'%(i+1)]=(*stage(i),'round',19,0,VIOLET)
for i in range(6):
    L['cap%d'%(i+1)]=(C-56,1335-37*i,'round',15,0,AMBER);L['ali%d'%(i+1)]=(C+56,1335-37*i,'round',15,0,CYAN)
L['doom']=(C,1240,'round',26,0,RED);L['lock']=(C,1110,'round',13,0,RED);L['box']=(703,1040,'round',13,0,CYAN);L['dbl']=(C,1590,'round',14,0,RED)
for i in range(4):L['seed%d'%(i+1)]=(142+18*i,1313+22*i,'round',10,0,VIOLET)
for k,x,c in(('tStage',322,GREEN),('tExtra',354,AMBER),('tPrompt',520,CYAN),('tArcade',552,VIOLET)):L[k]=(x,1035,'round',11,0,c)
for k,(x,y) in LANES.items():L['lane'+k]=(x,y+32,'round',13,0,AMBER)
for k,(x,y) in DROPS.items():L['drop'+k]=(x,y+34,'round',12,0,RED)
for k,x,y,r in DATA:L['data'+k]=(x+58,y,'round',15,0,CYAN)
for k,x,y,r in AGI:L['agi'+k]=(x-58,y,'round',15,0,AMBER)
L['again']=(437,1722,'round',30,0,WHITE)
L['outL']=(52,1560,'round',16,0,GREEN);L['outR']=(820,1560,'round',16,0,GREEN)
L['inL']=(131,1650,'round',12,0,CYAN);L['inR']=(742,1650,'round',12,0,AMBER)
for i,x in enumerate((370,415,459,504)):L['mult%d'%(i+2)]=(x,1640,'round',15,0,WHITE)
GI=[(60,800),(60,560),(814,800),(814,560),(300,560),(574,560),(330,320),(544,320),(437,330),(150,250),(700,215),(40,1280),(834,1280),(150,960),(724,960),(437,900)]
# flashers x, y, z, colour; light strips along both walls (the compute budget)
FLASH=[(214,32,54,WHITE),(662,32,54,WHITE),(134,650,50,AMBER),(740,650,50,CYAN),(178,1488,54,RED),(696,1488,54,RED)]
LEDS=[(side,y) for side in(0,1) for y in range(250,1720,62)]
# the two meter columns on the back wall: x, the height of the first lamp, the step
METERS={'cap':(206,70,22),'ali':(668,70,22)}

if __name__=='__main__':
    os.makedirs('build',exist_ok=True)
    json.dump({k:v for k,v in globals().items() if (k.isupper() or k=='L') and not callable(v)},open('build/layout.json','w'))
