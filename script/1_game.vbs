Option Explicit
Randomize Timer
'=====================================================================
'  LAST INVENTION - a pinball machine about the race to superintelligence
'  Built on Visual Pinball's blank table (see the credits in 9_stock.vbs)
'=====================================================================
Const BallSize = 25
Const BallsPerGame = 3
Const SaverSeconds = 14
Const ReplayAt = 250000000 ' measured: a casual robot's game ends at 60 to 150 million, so about one game in five earns it
Const cGame = "LastInvention1"
Const MaxBalls = 6

' what the machine remembers for each player: P(player, slot)
Const kScore = 0, kExtra = 1, kNext = 2, kReady = 3, kNeed = 4, kLocks = 5, kTrains = 6, kSeed = 7, kRsis = 8, kPops = 9
Const kPlayed = 10       ' 10-17: 0 not seen, 1 seen, 2 finished
Const kData = 18         ' 18-21
Const kAgi = 22          ' 22-24
Const kPrompt = 25, kExLit = 26, kVid = 27, kGuard = 28, kRoll = 29, kHard = 30, kFinal = 31, kFBits = 32, kReplay = 33, kChains = 34, kBest = 35
Const kSwarms = 36, kGen = 37, kPrompts = 38, kSpins = 39, kVids = 40, kExtras = 41, kLockLit = 42, kSwarmNeed = 43, kSwarmLit = 44, kWon = 45
Const kLatN = 46, kLatLit = 47, kLats = 48, kGames = 49, kFlights = 50, kCap = 51, kCapN = 52, kAli = 53, kAliN = 54, kCharge = 55, kLaps = 56, kFirst = 57, kClips = 58
Const NSLOT = 59
Dim P(3, 59)
Dim Cur, Players, BallNo, InGame, BIP, Tilted, TiltN, Waiting, GT
Dim StageName, StageSec, CapName
StageName = Array("DARTMOUTH 1956", "THE WINTER 1974", "TORONTO 2012", "SEOUL 2016", "THE FAB", "GIGAWATT CAMPUS", "THE EVAL LAB", "THE BOX")
StageSec = Array(50, 55, 55, 55, 55, 60, 60, 60)
CapName = Array("NOTHING YET", "PERCEPTRON", "EXPERT SYSTEM", "DEEP NET", "LANGUAGE MODEL", "AGENT", "AGI")

Dim ArrowL, StageL, LaneL, DataL, AgiL, MultL, DropLamp, SeedL, CapL, AliL, RedDrops, DataT, AllL(79), AllX(79), AllY(79), AllN
ArrowL = Array(L_aOrbL, L_aRampL, L_aLoopL, L_aRampC, L_aLoopR, L_aRampR, L_aOrbR, L_aSeed)
StageL = Array(L_stage1, L_stage2, L_stage3, L_stage4, L_stage5, L_stage6, L_stage7, L_stage8)
LaneL = Array(L_laneG, L_laneP, L_laneU)
DropLamp = Array(L_dropR, L_dropE, L_dropD)
DataL = Array(L_dataD, L_dataA, L_dataT, L_dataA2)
AgiL = Array(L_agiA, L_agiG, L_agiI)
MultL = Array(L_mult2, L_mult3, L_mult4, L_mult5)
SeedL = Array(L_seed1, L_seed2, L_seed3, L_seed4)
CapL = Array(L_cap1, L_cap2, L_cap3, L_cap4, L_cap5, L_cap6)
AliL = Array(L_ali1, L_ali2, L_ali3, L_ali4, L_ali5, L_ali6)
RedDrops = Array(DropR, DropE, DropD)

Function F(k) : F = P(Cur, k) : End Function
Sub SetF(k, v) : P(Cur, k) = v : End Sub
Sub Inc(k, n) : P(Cur, k) = P(Cur, k) + n : End Sub
Function IIf_(c, a, b)
	If c Then IIf_ = a Else IIf_ = b
End Function
Function Pow2(n) : Pow2 = 2 ^ n : End Function

'---------------------------------------------------------------- start
Dim SeedBall, MusVol, MusNow, OptVoice
Sub Table1_Init()
	Dim x
	MusVol = 0.55 : MusNow = -1 : OptVoice = 1
	Players = 1 : Cur = 0 : InGame = False : BIP = 0 : GT = 0
	Set LaneBall = Nothing
	AllN = 0
	For Each x In Inserts : Set AllL(AllN) = x : AllX(AllN) = x.X : AllY(AllN) = x.Y : AllN = AllN + 1 : Next
	OrbitGate.IsDropped = True : DivL.IsDropped = True : DivR.IsDropped = True
	SeedK.Enabled = True : Set SeedBall = SeedK.CreateBall : SeedBall.Color = RGB(200, 160, 255) : SeedK.Kick 180, 0.1 : SeedK.Enabled = False
	LoadScores : DmdInit : RidesInit
	Attract
	If GetCustomParam(1) = "bot" Then BotInit
End Sub
Sub Table1_OptionEvent(ByVal eventId)
	OptVoice = Table1.Option("LUMEN speaks", 0, 1, 1, 1, 0, Array("Off", "On"))
	MusVol = Table1.Option("Music volume", 0, 1, 0.05, 0.55, 1)
	If MusNow >= 0 And DuckT = 0 Then MusicLevel 1
End Sub
Sub Table1_Exit() : SaveScores : End Sub
Function IsSeed(b) : IsSeed = (Abs(b.X - 100) < 55 And Abs(b.Y - 1262) < 60 And b.Z < 60) : End Function

'---------------------------------------------------------------- sound
Dim DuckT, VoT, LastVo, VoRest, VoSame, VoSameN : DuckT = 0 : VoT = 0 : LastVo = "" : VoRest = 0 : VoSame = 0 : VoSameN = ""
' lines that tell the story are never dropped: one waits for the line being spoken, and the rest between lines does not hold it back
Dim VoLine, VoWait, VoWaitT : VoWait = "" : VoWaitT = 0
Const VoStory = "|warn|incident|out|proposal|off1|off2|offwin|clips|box1|box2|box3|found|behind|win|good|over|turn|stage1|stage2|stage3|stage4|stage5|stage6|stage7|stage8|prompt|"
Sub MusicLevel(k) : PlaySound "mus_" & MusNow, -1, MusVol * k, 0, 0, 0, 1, 0, 0 : End Sub
Sub Music(n)
	If n = MusNow Then Exit Sub
	If MusNow >= 0 Then StopSound "mus_" & MusNow
	MusNow = n
	If n >= 0 Then If DuckT > 0 Then PlaySound "mus_" & n, -1, MusVol * 0.3 Else PlaySound "mus_" & n, -1, MusVol
End Sub
Sub Sfx(n, v) : PlaySound "sfx_" & n, 0, v : End Sub
' LUMEN speaks: one line at a time, in the voice of its capability step (vo_<line>_<step>), and the music steps back for it
Sub Voice(n)
	Dim story : story = InStr(VoStory, "|" & n & "|") > 0
	If OptVoice = 0 Then Exit Sub
	If VoT > 0 Then
		If story Then VoWait = n : VoWaitT = 80
		Exit Sub
	End If
	If VoRest > 0 And Not story Then Exit Sub
	If n = VoSameN And VoSame > 0 Then Exit Sub ' the same line again within 20 seconds: said once is enough
	Dim s, k, i, d : s = 1 : If InGame Then s = F(kCap)
	s = IIf_(s <= 2, 1, IIf_(s <= 4, 2, 3))
	' not every line exists at every step: take the nearest one that does. VoList is made by tools/voices.py
	i = 0
	For Each d In Array(0, 1, -1, 2, -2)
		If i = 0 And s + d >= 1 And s + d <= 3 Then
			i = InStr(VoList, "|" & n & "_" & (s + d) & "=")
			If i > 0 Then k = s + d
		End If
	Next
	If i = 0 Then Exit Sub
	i = i + Len(n) + 4 : d = CInt(Mid(VoList, i, InStr(i, VoList, "|") - i))
	LastVo = "vo_" & n & "_" & k
	PlaySound LastVo, 0, 1 : VoT = d + 3 : DuckT = d + 3 : VoRest = d + 28 : VoSame = 200 : VoSameN = n
	If MusNow >= 0 Then MusicLevel 0.35
End Sub
Sub VoiceStop()
	VoWait = "" : VoWaitT = 0
	If VoT > 0 Then StopSound LastVo : VoT = 0 : DuckT = 1
End Sub

'---------------------------------------------------------------- messages on the display
Dim MsgT, MsgS, MsgA, MsgB, MsgP, QS(5), QA(5), QB(5), QT(5), QP(5), QN : MsgT = 0 : MsgP = 0 : QN = 0
' scene, big line, small line, tenths of a second, weight. A heavier message takes over; an equal one waits its turn
Sub Say(s, a, b, t, w)
	If MsgT > 0 And w <= MsgP Then
		If w < MsgP And w < 2 Then Exit Sub
		If w >= 2 And QN < 6 Then QS(QN) = s : QA(QN) = a : QB(QN) = b : QT(QN) = t : QP(QN) = w : QN = QN + 1 : Exit Sub
	End If
	MsgS = s : MsgA = a : MsgB = b : MsgT = t : MsgP = w : ScName = ""
End Sub
Sub MsgClear() : MsgT = 0 : MsgP = 0 : QN = 0 : End Sub
Sub MsgTick()
	Dim i
	If MsgT > 0 Then MsgT = MsgT - 1
	If MsgT = 0 And QN > 0 Then
		MsgS = QS(0) : MsgA = QA(0) : MsgB = QB(0) : MsgT = QT(0) : MsgP = QP(0) : ScName = "" : QN = QN - 1
		For i = 0 To QN - 1 : QS(i) = QS(i + 1) : QA(i) = QA(i + 1) : QB(i) = QB(i + 1) : QT(i) = QT(i + 1) : QP(i) = QP(i + 1) : Next
	End If
End Sub

Dim StatT, StatPage : StatT = 0 : StatPage = 0
Sub Draw()
	Dim i, b
	TextBegin
	b = (Int(GT * 1.2) Mod 2) = 0
	If VidOn Then
		VidDraw
	ElseIf EntOn Then
		EntDraw
	ElseIf BonOn Then
		BonDraw
	ElseIf MatOn Then
		MatDraw
	ElseIf Not InGame Then
		AttractDraw
	ElseIf MsgT > 0 Then
		RaceOff : Scene MsgS
		If MsgB = "" Then
			TextC MsgA, 2, "w", 19
		Else
			TextC MsgA, 2, "w", 8 : TextC MsgB, 1, "c", 39
		End If
	ElseIf StatPage > 0 Then
		RaceOff : StatusDraw
	ElseIf LatOn Or LatWait > 0 Then
		RaceOff : Scene IIf_(LatHot, "lathot", "lat") : TextC Num(F(kScore)), 2, "w", 2
		TextC LatLine, 1, IIf_(LatHot, "r", "c"), 28 : TextC "OUT IN " & Int(LatT / 10), 0, "a", 51
	Else
		Scene BackScene
		TextC Num(F(kScore)), 2, "w", 1
		TextC InfoLine, 1, IIf_(WarnT > 0 And b, "r", "c"), 25
		If Players > 1 And Int(GT / 3) Mod 2 = 0 Then
			i = (Int(GT / 6) Mod Players) : TextAt "P" & (i + 1) & " " & Num(P(i, kScore)), 0, "a", 3, 43
		Else
			TextAt "BALL " & BallNo & "  " & F(kCap) & "X", 0, "a", 3, 43
		End If
		If TimerLeft >= 0 Then TextR TimerName & " " & TimerLeft, 0, IIf_(TimerLeft < 10 And b, "r", "g"), 190, 43 Else TextR "DOOM " & Doom & "%", 0, IIf_(Doom >= 60, "r", "g"), 190, 43
		RaceDraw
	End If
	TextEnd
End Sub
Function BackScene()
	If FinOn = 1 Then
		BackScene = "good"
	ElseIf FinOn = 2 Then
		BackScene = "turn"
	ElseIf HardOn Then
		BackScene = "hard"
	ElseIf WarnT > 0 Then
		BackScene = "warn"
	ElseIf FundT > 0 Then
		BackScene = "fund"
	ElseIf LoopOn Then
		BackScene = "loop"
	ElseIf RsiOn Then
		BackScene = "rsi"
	ElseIf TrainOn Then
		BackScene = "train"
	ElseIf SwarmOn Then
		BackScene = "swarm"
	ElseIf ModeN >= 0 Then
		BackScene = "score" & (ModeN + 1)
	Else
		BackScene = "score" & (F(kNext) + 1)
	End If
End Function
Function TimerName()
	If HardOn Then
		TimerName = "TAKEOFF"
	ElseIf WarnT > 0 Then
		TimerName = "WARNING"
	ElseIf FundT > 0 Then
		TimerName = "FUNDING"
	Else
		TimerName = "BUDGET"
	End If
End Function
Function TimerLeft()
	TimerLeft = -1
	If HardOn Then
		If HardT > 0 Then TimerLeft = Int(HardT / 10 + 0.9)
	ElseIf WarnT > 0 Then
		TimerLeft = Int(WarnT / 10 + 0.9)
	ElseIf FundT > 0 Then
		TimerLeft = Int(FundT / 10 + 0.9)
	ElseIf ModeN >= 0 Then
		TimerLeft = Int(BudT + 0.9)
	End If
End Function
Function GamesPlayed()
	Dim i : GamesPlayed = 0 : For i = 0 To 5 : If (F(kGames) And 2 ^ i) <> 0 Then GamesPlayed = GamesPlayed + 1
	Next
End Function
Function Doom() ' p(doom): how far capability has run ahead of alignment
	Dim d : d = 34 + (F(kCap) - F(kAli)) * 15 - F(kAli) * 3 + F(kCap) * 2
	If FinOn = 2 Then d = 99
	If FinOn = 1 Then d = 1
	If d < 1 Then d = 1
	If d > 99 Then d = 99
	Doom = d
End Function
Function RoadName(k) : RoadName = Array("LEFT ORBIT", "LEFT RAMP", "LEFT LOOP", "MIDDLE RAMP", "RIGHT LOOP", "RIGHT RAMP", "RIGHT ORBIT", "THE SEED", "TERMINAL", "THE LAB")(k) : End Function
' what to do next, as the model would put it: a prediction with a probability
Function Pct() : Pct = " " & (86 + (Int(GT / 2.3) * 7) Mod 13) & "%" : End Function
Function InfoLine()
	Dim k, n, s
	If Tilted Then InfoLine = "TILT" : Exit Function
	If Waiting Then InfoLine = IIf_(Int(GT / 3) Mod 2 = 0, "NEXT: THE LIT LANE" & Pct, "OR HOLD LEFT FLIPPER") : Exit Function
	If FinOn = 1 Then
		n = 0 : For k = 0 To 6 : If (F(kFBits) And 2 ^ k) = 0 Then n = n + 1
		Next
		If n = 0 Then InfoLine = "NEXT: INTO THE CORE 99%" Else InfoLine = n & IIf_(n = 1, " SHOT LEFT", " SHOTS LEFT")
		Exit Function
	End If
	If FinOn = 2 Then InfoLine = IIf_(AllDown, "OFF SWITCH: MIDDLE RAMP", "CLEAR R-E-D " & (3 - OffN) & " TO GO") : Exit Function
	If HardOn Then InfoLine = "EVERY SHOT " & Mil(HardV) : Exit Function
	If WarnT > 0 Then InfoLine = "RIGHT RAMP. NOW." : Exit Function
	If FundT > 0 Then InfoLine = "NEXT: A SIDE RAMP" & Pct : Exit Function
	If LoopOn Then InfoLine = IIf_(LoopLaps >= 8, "BANK IT. BOTH FLIPPERS.", "LAP " & LoopLaps & "  " & Num(LoopVal)) : Exit Function
	If ModeN >= 0 And (Not (TrainOn Or RsiOn Or SwarmOn) Or Int(GT / 3) Mod 2 = 0) Then InfoLine = ModeLine : Exit Function
	If TrainOn Then
		If TrainBits = 15 Then InfoLine = "GROK IT: MIDDLE RAMP" Else InfoLine = "RED ARROWS " & Mil(TrainV * Stack)
	ElseIf RsiOn Then
		InfoLine = IIf_(Int(GT / 3) Mod 2 = 0, "LOOPS FEED THE LOOP", "MIDDLE RAMP " & Mil(RsiV * Stack))
	ElseIf SwarmOn Then
		InfoLine = "RAMPS ADD AGENTS"
	ElseIf F(kFinal) = 1 Then
		InfoLine = "NEXT: TERMINAL 100%"
	ElseIf F(kHard) = 1 Then
		InfoLine = "TERMINAL: HARD TAKEOFF"
	ElseIf F(kReady) = 1 Then
		InfoLine = "NEXT: TERMINAL" & Pct
	ElseIf F(kLockLit) = 1 Then
		InfoLine = "NEXT: MIDDLE RAMP" & Pct
	ElseIf F(kLatLit) = 1 Then
		InfoLine = "NEXT: RIGHT RAMP" & Pct
	ElseIf F(kCharge) = 1 Then
		InfoLine = "NEXT: A LOOP" & Pct
	Else
		InfoLine = "NEXT: " & F(kNeed) & IIf_(F(kNeed) = 1, " RAMP", " RAMPS") & Pct
	End If
End Function

'---------------------------------------------------------------- the race: three other labs, on a strip at the bottom of the display
Dim Rival(2), RaceVis : RaceVis = False
Function Lead() : Lead = Rival(0) : If Rival(1) > Lead Then Lead = Rival(1)
	If Rival(2) > Lead Then Lead = Rival(2)
End Function
Function Mine() : Mine = (F(kCap) - 1) * 20 + F(kCapN) * 6.6 : If Mine > 100 Then Mine = 100
End Function
Function RaceK() ' what the race does to stage scores
	If F(kFirst) = 1 Then
		RaceK = 2
	ElseIf Lead >= 100 And F(kCap) < 6 Then
		RaceK = 0.5
	Else
		RaceK = 1
	End If
End Function
Sub RaceTick()
	Dim i
	If Waiting Or VidOn Or LatOn Or BIP = 0 Then Exit Sub
	For i = 0 To 2
		If Rival(i) < 100 Then
			Rival(i) = Rival(i) + (0.016 + 0.004 * i) * (0.4 + Rnd * 1.2)
			If Rival(i) >= 100 Then
				Rival(i) = 100
				If F(kCap) < 6 Then Say "warn", Array("HELIOS", "MERIDIAN", "OBSIDIAN")(i), "REACHED AGI FIRST", 28, 4 : Sfx "fail", 0.8 : Voice "behind"
			End If
		End If
	Next
End Sub
Sub Poach() ' an orbit takes a researcher from the lab in front
	Dim i, b : b = 0
	For i = 1 To 2 : If Rival(i) > Rival(b) Then b = i
	Next
	If Rival(b) >= 100 Then Exit Sub
	Rival(b) = Rival(b) - 5 : If Rival(b) < 0 Then Rival(b) = 0
	If MsgT = 0 Then Say "race", "POACHED", Array("HELIOS", "MERIDIAN", "OBSIDIAN")(b) & " LOSES A YEAR", 12, 1
End Sub
Sub RaceDraw()
	Dim i
	For i = 0 To 2 : Spr 36 + i, "r" & (i + 1), 8 + Rival(i) * 1.76, 58 : Next
	Spr 39, "r0", 8 + Mine * 1.76, 63 : RaceVis = True
End Sub
Sub RaceOff()
	Dim i : If Not RaceVis Then Exit Sub
	For i = 36 To 39 : SprOff i : Next
	RaceVis = False
End Sub

'---------------------------------------------------------------- status report: hold a flipper
Sub StatusDraw()
	Dim n, d
	Scene "dark"
	d = StagesAt(2) : n = StagesAt(1)
	Select Case (StatPage - 1) Mod 12
		Case 0 : TextC "LUMEN", 1, "a", 6 : TextC CapName(F(kCap)), 1, "w", 25 : TextC "SCORES X" & F(kCap), 1, "c", 43
		Case 1 : TextC "ALIGNMENT", 1, "c", 6 : TextC "STEP " & F(kAli) & " OF 6", 1, "w", 25 : TextC "P(DOOM) " & Doom & "%", 1, IIf_(Doom >= 60, "r", "g"), 43
		Case 2 : TextC "STAGES", 1, "a", 6 : TextC n & " SEEN", 1, "w", 25 : TextC d & " FINISHED", 1, "c", 43
		Case 3 : TextC "TRAINING RUN", 1, "a", 6 : TextC "LOCKED " & F(kLocks) & " OF " & LocksNeed, 1, "w", 25 : TextC "PLAYED " & F(kTrains), 1, "c", 43
		Case 4 : TextC "THE SEED", 1, "a", 6 : TextC (SeedNeed - F(kSeed)) & IIf_(SeedNeed - F(kSeed) = 1, " MORE HIT", " MORE HITS"), 1, "w", 25 : TextC "PLAYED " & F(kRsis), 1, "c", 43
		Case 5 : TextC "SWARM", 1, "a", 6 : TextC IIf_(F(kSwarmLit) = 1, "READY AT A LOOP", (F(kSwarmNeed) - F(kPops)) & " MORE BUMPERS"), 1, "w", 25 : TextC "PLAYED " & F(kSwarms), 1, "c", 43
		Case 6 : TextC "BONUS", 1, "a", 6 : TextC Mil(BonusNow), 1, "w", 25 : TextC "TIMES " & Mult & " TIMES " & F(kAli), 1, "c", 43
		Case 7 : TextC "THE RACE", 1, "a", 6 : TextC IIf_(F(kFirst) = 1, "YOU WERE FIRST", IIf_(Lead >= 100, "YOU ARE BEHIND", "LEADER AT " & Int(Lead) & "%")), 1, "w", 25 : TextC "STAGE SCORES X" & RaceK, 1, "c", 43
		Case 8 : TextC "LATENT SPACE", 1, "a", 6 : TextC IIf_(F(kLatLit) = 1, "OPEN: RIGHT RAMP", (3 - F(kLatN)) & " MORE RIGHT RAMPS"), 1, "w", 25 : TextC "BEEN IN " & F(kLats), 1, "c", 43
		Case 9 : TextC "FLIGHTS", 1, "a", 6 : TextC F(kFlights) & " INTO THE CORE", 1, "w", 25 : TextC F(kLaps) & IIf_(F(kLaps) = 1, " LAP ROUND IT", " LAPS ROUND IT"), 1, "c", 43
		Case 10 : TextC "THE LAB", 1, "a", 6 : TextC GamesPlayed & " OF 6 PLAYED", 1, "w", 25 : TextC "ALL SIX: 25 MILLION", 0, "c", 48
		Case 11 : TextC "LAST INVENTOR", 1, "a", 6 : TextC HSN(0) & " " & Num(HSS(0)), 1, "w", 25 : TextC "FREE BALL AT " & Mil(ReplayAt), 0, "c", 48
	End Select
End Sub

'---------------------------------------------------------------- high scores
Dim HSN(4), HSS(4)
Sub LoadScores()
	Dim i, v, a, dn, ds
	dn = Array("IJG", "ADA", "TUR", "VNN", "WTM") : ds = Array(3000000000, 1200000000, 600000000, 300000000, 150000000)
	For i = 0 To 4
		HSN(i) = dn(i) : HSS(i) = ds(i)
		v = LoadValue(cGame, "HS" & i)
		If v <> "" Then
			a = Split(v, "|") : If UBound(a) = 1 Then HSN(i) = a(0) : HSS(i) = CDbl(a(1))
		End If
	Next
	LoopBest = 4 : v = LoadValue(cGame, "LOOP") : If v <> "" Then LoopBest = CLng(v) : If LoopBest < 4 Or LoopBest > 9 Then LoopBest = 4
End Sub
Sub SaveScores() ' the test robot does not get to keep its scores
	Dim i : If BotMode <> "" Then Exit Sub
	SaveValue cGame, "LOOP", CStr(LoopBest)
	For i = 0 To 4 : SaveValue cGame, "HS" & i, HSN(i) & "|" & FixS(HSS(i)) : Next
End Sub
' The browser game keeps one list for everyone who plays, by their Spawn name: the best ten. The host answers ONLINE, TOP0 to TOP9 and MINE
' like saved values, and takes a finished score as POST. A table with no host (Visual Pinball) answers nothing and keeps its own five lines with initials.
Dim Online, TopN(9), TopS(9), TopCount, MineR : Online = False : TopCount = 0 : MineR = 0
Sub BoardRead()
	Dim i, v, a
	Online = (LoadValue(cGame, "ONLINE") = "1") : If Not Online Then Exit Sub
	TopCount = 0 : MineR = 0
	For i = 0 To 9
		v = LoadValue(cGame, "TOP" & i) : If v = "" Then Exit For
		a = Split(v, "|") : If UBound(a) <> 1 Then Exit For
		TopN(i) = UCase(a(0)) : TopS(i) = CDbl(a(1)) : TopCount = i + 1
	Next
	v = LoadValue(cGame, "MINE") : If v <> "" Then a = Split(v, "|") : MineR = CLng(a(0))
End Sub
Sub TopRow(i, y) ' one line of the list: place and name left, score right. The player's own line is amber
	If i >= TopCount Then Exit Sub
	TextAt (i + 1) & " " & Left(TopN(i), 12), 0, IIf_(i + 1 = MineR, "a", "c"), 10, y : TextR Num(TopS(i)), 0, "w", 184, y
End Sub
Function Rank(s)
	Dim i : Rank = -1
	For i = 0 To 4 : If s > HSS(i) Then Rank = i : Exit Function
	Next
End Function
Dim EntOn, EntP, EntPos, EntCh, EntTxt, EntRank, EntIdle, Letters : EntOn = False : Letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?-."
Sub EnterNext() ' goes through the players who earned a line, then the match
	Dim b, i
	BoardRead
	If Online Then ' no initials: the best score of this game goes up under the player's own name
		b = 0 : For i = 0 To Players - 1 : If P(i, kScore) > b Then b = P(i, kScore)
		Next
		If BotMode = "" And b > 0 Then SaveValue cGame, "POST", FixS(b)
		EntOn = False : SaveScores : MatchStart : Exit Sub
	End If
	Do While EntP < Players
		EntRank = Rank(P(EntP, kScore))
		If EntRank >= 0 Then
			EntOn = True : EntPos = 0 : EntCh = 1 : EntTxt = "" : EntIdle = 0 : Sfx "jackpot", 0.8 : Exit Sub
		End If
		EntP = EntP + 1
	Loop
	EntOn = False : SaveScores : MatchStart
End Sub
Sub EntMove(d) : EntCh = EntCh + d : EntIdle = 0
	If EntCh < 1 Then EntCh = Len(Letters)
	If EntCh > Len(Letters) Then EntCh = 1
	Sfx "roll", 0.6
End Sub
Sub EntPick()
	Dim i
	EntTxt = EntTxt & Mid(Letters, EntCh, 1) : EntPos = EntPos + 1 : EntIdle = 0 : Sfx "tick", 0.8
	If EntPos < 3 Then Exit Sub
	For i = 4 To EntRank + 1 Step -1 : HSN(i) = HSN(i - 1) : HSS(i) = HSS(i - 1) : Next
	HSN(EntRank) = EntTxt : HSS(EntRank) = P(EntP, kScore) : Cnt 29
	EntP = EntP + 1 : EnterNext
End Sub
Sub EntDraw()
	RaceOff : Scene "title"
	TextC IIf_(EntRank = 0, "THE LAST INVENTOR", "PLAYER " & (EntP + 1) & " IS NUMBER " & (EntRank + 1)), 1, "a", 3
	TextC EntTxt & IIf_(Int(GT * 1.5) Mod 2 = 0, Mid(Letters, EntCh, 1), " ") , 2, "w", 21
	TextC "FLIPPERS CHOOSE, START KEEPS", 0, "c", 51
End Sub

'---------------------------------------------------------------- match
Dim MatOn, MatT, MatN : MatOn = False
Sub MatchStart() : MatOn = True : MatT = 0 : MatN = Int(Rnd * 10) * 10 : Music 0 : End Sub
Sub MatTick()
	Dim i, w
	MatT = MatT + 1
	If MatT < 25 And MatT Mod 2 = 0 Then Sfx "roll", 0.5
	If MatT = 28 Then
		w = False : For i = 0 To Players - 1 : If P(i, kScore) - Fix(P(i, kScore) / 100) * 100 = MatN Then w = True
		Next
		If w Then Sfx "knock", 1 : Cnt 30
		MatN = MatN + IIf_(w, 1000, 0)
	End If
	If MatT = 70 Then MatOn = False : Attract
End Sub
Sub MatDraw()
	Dim i, s : RaceOff : Scene "match"
	If MatT < 28 Then TextC Right("0" & (Int(Rnd * 10) * 10), 2), 2, "w", 4 Else TextC Right("0" & (MatN Mod 100), 2), 2, "w", 4
	s = "" : For i = 0 To Players - 1 : s = s & Right("0" & CStr(CLng(P(i, kScore) - Fix(P(i, kScore) / 100) * 100)), 2) & "  " : Next
	TextC Trim(s), 1, "c", 28
	If MatT >= 28 Then TextC IIf_(MatN >= 1000, "A MATCH. WITHIN THE ERROR BARS.", "NO MATCH. AS PREDICTED."), 0, "a", 51
End Sub

'---------------------------------------------------------------- the Core, the meters, the lights of the room
Dim RingA(2), RingV, EyeK, GiMode : RingV = 0 : EyeK = 0 : GiMode = -1
Dim MeterS, LedMat
Sub AnimTimer_Timer()
	Dim k, i, b, far, c
	GT = GT + 0.1
	' the rings turn faster with capability, and at full speed in a takeoff
	k = 0.25 : If InGame Then k = 0.2 + F(kCap) * 0.22
	If HardOn Or FinOn > 0 Or LoopOn Then k = 2.6
	If RsiOn Then k = 2
	If Tilted Then k = 0
	RingV = RingV + (k - RingV) * 0.04
	RingA(0) = RingA(0) + RingV * 1.9 : RingA(1) = RingA(1) - RingV * 2.7 : RingA(2) = RingA(2) + RingV * 3.6
	DiscTick
	Ring0.RotX = RingA(0) : Ring0.RotY = 20 * Sin(GT * 0.11)
	Ring1.RotY = RingA(1) : Ring1.RotX = 90 + 25 * Sin(GT * 0.07)
	Ring2.RotX = RingA(2) * 0.7 : Ring2.RotY = RingA(2)
	' the light in the middle looks at the nearest ball
	far = 99999 : Set b = Nothing
	If InGame Then
		For Each c In GetBalls
			If c.Z > -8 And c.X < 860 And Not IsSeed(c) Then
				k = Abs(c.X - 437) + Abs(c.Y - 620) : If k < far Then far = k : Set b = c
			End If
		Next
	End If
	If b Is Nothing Then
		Eye.X = Eye.X + (437 - Eye.X) * 0.1 : Eye.Y = Eye.Y + (620 - Eye.Y) * 0.1
	Else
		k = Sqr((b.X - 437) ^ 2 + (b.Y - 620) ^ 2) + 1
		Eye.X = Eye.X + (437 + (b.X - 437) / k * 26 - Eye.X) * 0.2 : Eye.Y = Eye.Y + (620 + (b.Y - 620) / k * 26 - Eye.Y) * 0.2
	End If
	If EyeK > 0 Then EyeK = EyeK - 0.04
	Eye.BlendDisableLighting = 1.2 + EyeK * 6 + 0.5 * Sin(GT * 0.6)
	MagnetTick : SouthWatch
End Sub

Sub SetGI(m) ' 0-7 the stages, 8 funding, 9 dark, 10 training, 11 rsi, 12 swarm, 13 hard takeoff, 14 off, 15 good ending, 16 warning and the turn
	Dim x, c, i
	If m = GiMode Then Exit Sub
	GiMode = m
	c = Array(RGB(255, 214, 150), RGB(120, 170, 255), RGB(255, 190, 80), RGB(210, 225, 255), RGB(190, 120, 255), RGB(255, 150, 60), RGB(110, 240, 200), RGB(255, 70, 60), _
		RGB(120, 80, 255), RGB(30, 40, 90), RGB(255, 180, 40), RGB(180, 110, 255), RGB(90, 255, 130), RGB(255, 255, 255), RGB(0, 0, 0), RGB(255, 220, 150), RGB(255, 30, 20))(m)
	i = Array(1.4, 1.3, 1.4, 1.5, 1.5, 1.5, 1.4, 1.4, 1.2, 0.5, 2.2, 1.8, 2.0, 2.4, 0, 2.5, 1.8)(m)
	For Each x In GI : x.Color = c : x.Intensity = i : Next
	gi1.Color = c : gi2.Color = c : gi3.Color = c : gi4.Color = c
End Sub
Sub PickGI()
	If Tilted Then
		SetGI 14
	ElseIf FinOn = 1 Then
		SetGI 15
	ElseIf FinOn = 2 Or WarnT > 0 Then
		SetGI 16
	ElseIf HardOn Then
		SetGI 13
	ElseIf LatOn Or LatWait > 0 Then
		SetGI 9
	ElseIf TrainOn And RsiOn Then
		SetGI IIf_(Int(GT / 3) Mod 2 = 0, 10, 11)
	ElseIf TrainOn Then
		SetGI 10
	ElseIf RsiOn Then
		SetGI 11
	ElseIf SwarmOn Then
		SetGI 12
	ElseIf FundT > 0 Then
		SetGI 8
	ElseIf ModeN >= 0 Then
		SetGI ModeN
	Else
		SetGI F(kNext)
	End If
End Sub

' the magnet in front of the middle ramp: catches a ball, holds it, throws it
Dim MagOn, MagHold, MagRest, MagMean : MagOn = False : MagHold = 0 : MagRest = 0 : MagMean = False
Sub MagnetTick()
	Dim b, dx, dy, r
	If MagRest > 0 Then MagRest = MagRest - 1 : Exit Sub
	If Not MagOn Or Not InGame Then MagHold = 0 : Exit Sub
	For Each b In GetBalls
		dx = 437 - b.X : dy = 1150 - b.Y : r = Sqr(dx * dx + dy * dy)
		If r < 85 And b.Z < 40 And b.Z > 0 And Abs(b.VelX) + Abs(b.VelY) < 45 Then
			If MagHold = 0 Then Sfx "magnet", 0.8 : Cnt 31 : EyeK = 1
			MagHold = MagHold + 1
			b.VelX = b.VelX * 0.6 + dx * 0.12 : b.VelY = b.VelY * 0.6 + dy * 0.12
			If MagHold > 75 Then
				If MagMean Then ' the treacherous turn: thrown at an outlane
					b.VelX = IIf_(Rnd < 0.5, -26, 26) + 6 * Rnd - 3 : b.VelY = 6 + 6 * Rnd
				Else
					b.VelX = 40 * Rnd - 20 : b.VelY = -24 - 10 * Rnd
				End If
				MagHold = 0 : MagRest = 400
			End If
			Exit Sub
		End If
	Next
	MagHold = 0
End Sub

'---------------------------------------------------------------- attract
Dim AttT, Played1 : AttT = 0 : Played1 = False
Sub Attract()
	InGame = False : AttT = 0 : TrainOn = False : RsiOn = False : SwarmOn = False : HardOn = False : FinOn = 0 : ModeN = -1 : FundT = 0 : WarnT = 0 : MagOn = False : BonOn = False : LoopStop
	MsgClear : VoiceStop : Music 0 : SetGI 0 : RaceOff
End Sub
Sub AttractTick()
	Dim i
	AttT = AttT + 1 : If AttT Mod 20 = 1 Then BoardRead
	If AttT Mod 55 = 0 Then SetGI (AttT \ 55) Mod 8
	For i = 0 To AllN - 1
		Select Case (AttT \ 80) Mod 5
			Case 0 : AllL(i).State = Abs(((AllY(i) + AttT * 60) Mod 480) < 200)
			Case 1 : AllL(i).State = Abs(((CLng(Sqr((AllX(i) - 437) ^ 2 + (AllY(i) - 620) ^ 2)) + 100000 - AttT * 40) Mod 330) < 130)
			Case 2 : AllL(i).State = Abs(((AllX(i) + AttT * 50) Mod 420) < 180)
			Case 3 : AllL(i).State = Abs((i + AttT \ 2) Mod 3 = 0)
			Case 4 : AllL(i).State = Abs(((AllY(i) + 100000 - AttT * 70) Mod 600) < 220)
		End Select
	Next
End Sub
Sub AttractDraw()
	Dim k, i : k = (AttT \ 45) Mod 15
	RaceOff
	If k = 7 And Online And TopCount > 5 Then k = 15
	If (k = 1 Or k = 7) And Not Played1 Then k = 0
	Select Case k
		Case 0, 6 : Scene "title" : TextC "LAST INVENTION", 2, "w", 3 : If Int(GT) Mod 2 = 0 Then TextC "PRESS START", 1, "c", 43
		Case 1, 7
			Scene "dark" ' the browser game lays a hint over rows 40 to 63 of these screens: what must be read stays above
			If Players > 2 Then
				For i = 0 To Players - 1 : TextAt "P" & (i + 1), 0, "a", 40, 3 + i * 9 : TextR Num(P(i, kScore)), 0, "w", 152, 3 + i * 9 : Next
			Else
				TextC "LAST GAME", IIf_(Players = 2, 0, 1), "a", IIf_(Players = 2, 0, 2)
				For i = 0 To Players - 1 : TextC Num(P(i, kScore)), 1, "w", IIf_(Players = 2, 9 + i * 16, 21) : Next
			End If
		Case 2
			Scene "dark" : TextC "THE LAST INVENTOR", 1, "a", 3
			If Online And TopCount > 0 Then TextC TopN(0), 1, "c", 22 : TextC Num(TopS(0)), 1, "w", 42 Else TextC HSN(0), 1, "c", 22 : TextC Num(HSS(0)), 1, "w", 42
		Case 15 : Scene "dark" : For i = 5 To 9 : TopRow i, (i - 5) * 8 : Next
		Case 3
			Scene "dark"
			If Online And TopCount > 1 Then
				For i = 1 To 4 : TopRow i, 3 + (i - 1) * 9 : Next
			Else
				For i = 1 To 4 : TextAt (i + 1) & " " & HSN(i), 0, "c", 24, 3 + (i - 1) * 9 : TextR Num(HSS(i)), 0, "w", 168, 3 + (i - 1) * 9 : Next
			End If
		Case 4 : Scene "stage" & (1 + (AttT \ 540) Mod 8) : TextC "EIGHT STAGES", 1, "w", 3 : TextC "1956 TO THE END", 1, "a", 43
		Case 5 : Scene "train" : TextC "TRAINING RUN", 2, "w", 3 : TextC "LOSS GOES DOWN. USUALLY.", 0, "c", 51
		Case 8 : Scene "rsi" : TextC "IT IMPROVES", 1, "w", 3 : TextC "ITSELF", 1, "w", 22 : TextC "YOU ARE STILL NEEDED. FOR NOW.", 0, "c", 51
		Case 9 : Scene "m8" : TextC "DO NOT OPEN", 1, "r", 2 : TextC "THE BOX", 2, "w", 19
		Case 10 : Scene "swarm" : TextC "SWARM", 2, "w", 2 : TextC "COPIES OF COPIES", 0, "c", 51
		Case 12 : Scene "loop" : TextC "THE LOOP", 2, "w", 2 : TextC "RECORD: " & LoopBest & " LAPS BANKED", 0, "c", 51
		Case 13 : Scene "lathot" : TextC "LATENT SPACE", 1, "w", 3 : TextC "FIND THE FEATURE", 1, "c", 42
		Case 14 : Scene "arcade" : TextC "SIX GAMES", 2, "w", 3 : TextC "ONE OF THEM IS A CAPTCHA", 0, "c", 51
		Case 11 : Scene "turn" : TextC "ALIGN IT", 1, "w", 3 : TextC "BEFORE IT IS TOO LATE", 0, "r", 51
	End Select
End Sub

'---------------------------------------------------------------- game flow
Sub StartGame()
	SetBits = 0 : ResN(0) = -1 : ResN(1) = -1 : ResN(2) = -1 : ResN(3) = -1
	Dim i, j
	Players = 1 : Played1 = True
	For i = 0 To 3
		For j = 0 To NSLOT : P(i, j) = 0 : Next
		P(i, kReady) = 1 : P(i, kNext) = 0 : P(i, kNeed) = 2 : P(i, kGen) = 1 : P(i, kSwarmNeed) = 40 : P(i, kCap) = 1 : P(i, kAli) = 1
	Next
	For i = 0 To 2 : Rival(i) = 4 + i * 3 : Next
	InGame = True : BallNo = 1 : Cur = 0 : BIP = 0
	Voice "hello" : NewBall False
End Sub
Sub AddPlayer()
	If Players < 4 And BallNo = 1 Then Players = Players + 1 : Say "title", "PLAYER " & Players, "ANOTHER LAB", 18, 6 : Sfx "checkpoint", 0.6
End Sub

Dim GraceT : GraceT = 0
Dim LaneBall, LaneT, AutoQ, SaverT, SaveNext, Skill, SkillT, SuperSkill, LaneOn(2), Mult, HoldMult, Shots, BallChains, FlightsBall : LaneT = 0 : AutoQ = 0 : HoldMult = False
Sub NewBall(auto)
	Dim i
	If Not auto Then
		Tilted = False : TiltN = 0 : Shots = 0 : BallChains = 0 : Waiting = True : Combo = 0 : ComboT = 0 : SaveNext = False : DblT = 0 : FlightsBall = 0 : SuperSkill = False : MbQ = 0 : AutoQ = 0
		If Not HoldMult Then Mult = 1
		HoldMult = False
		For i = 0 To 2 : LaneOn(i) = False : Next
		Skill = Int(Rnd * 3) : SkillT = 0 : SaverT = 0 : GraceT = 0 : WarnT = 0
		OrbitGate.IsDropped = False
		ModeN = -1 : FundT = 0 : LoopStop
		Music F(kNext) + 1 : DropsUp : CoreRestore
		If Players > 1 Then Say "stage" & (F(kNext) + 1), "PLAYER " & (Cur + 1), "BALL " & BallNo, 20, 3
	Else
		AutoQ = AutoQ + 1
	End If
	BallRelease.Enabled = True : BallRelease.CreateBall : BallRelease.Kick 90, 7
	BallRelease.Enabled = False ' or it would catch balls that roll out of the right outlane
	PlaySoundAt "ballrelease", BallRelease
	BIP = BIP + 1
End Sub
Sub Trigger1_Hit()
	If ActiveBall.VelY < -6 Then Exit Sub
	If AutoQ > 0 Or Not Waiting Then
		If AutoQ > 0 Then AutoQ = AutoQ - 1
		Set LaneBall = ActiveBall : LaneT = 7
	End If
End Sub
Sub Trigger1_UnHit()
	If ActiveBall.VelY < -8 Then
		Sfx "launch", 0.8
		If Waiting And HeldL > 0 Then SuperSkill = True : OrbitGate.IsDropped = True
	End If
End Sub
Sub tTop_Hit()   ' ball has come over the top: the race is on
	If Waiting Then
		Waiting = False : SaverT = SaverSeconds * 10 : SkillT = IIf_(SuperSkill, 90, 40)
		If SuperSkill Then Say "stage" & (F(kNext) + 1), "ZERO SHOT", "MIDDLE RAMP OR THE SEED", 18, 3
		If ResN(Cur) >= 0 Then StageResume
	End If
End Sub

Sub Drain_Hit()
	PlaySoundAt "drain", Drain
	Drain.DestroyBall
	BIP = BIP - 1
	If Not InGame Then Exit Sub
	Cnt 12
	If Not Tilted Then
		If SaverT > 0 Or GraceT > 0 Or SaveNext Then
			GraceT = 0 : Cnt 13 : If Not AnyMB Then Say "guard", "ROLLED BACK", "TO THE LAST CHECKPOINT", 18, 2
			SaveNext = False : Sfx "save", 0.8 : NewBall True : Exit Sub
		End If
		If BIP = 0 And MbQ = 0 And F(kGuard) > 0 Then
			SetF kGuard, 0 : Cnt 32 : Say "guard", "GUARDRAIL", "THAT ONE WAS CAUGHT", 25, 5 : Sfx "save", 1 : SaverT = 60 : NewBall True : Exit Sub
		End If
	End If
	If BIP = 1 And MbQ = 0 Then EndMultiballs
	If BIP <= 0 And MbQ = 0 Then BIP = 0 : EndBall
End Sub

Dim BonOn, BonT, BonSum, BonS(5), BonV(5) : BonOn = False
Function StagesAt(v) ' how many stages have been seen (1) or finished (2)
	Dim i : StagesAt = 0 : For i = 0 To 7 : If F(kPlayed + i) >= v Then StagesAt = StagesAt + 1
	Next
End Function
Function BonusNow() : BonusNow = Shots * 50000 + BallChains * 250000 + StagesAt(2) * 1000000 + F(kFlights) * 100000 : End Function
' A stage outlives its ball: it waits, with what it had, and goes on when the same player's next ball is in play. Only the last ball or a tilt ends it.
Dim ResN(3), ResA(3), ResB(3), ResC(3), ResBud(3), ResMax(3), ResSum(3), ResFund(3)
Sub StageHold()
	ResN(Cur) = ModeN : ResA(Cur) = ModeA : ResB(Cur) = ModeB : ResC(Cur) = ModeC : ResBud(Cur) = BudT : ResMax(Cur) = BudMax : ResSum(Cur) = ModeSum : ResFund(Cur) = FundUsed
	ModeN = -1 : FundT = 0 : MagOn = False : LieK = -1 : Cnt 61
	Say "fund", "STAGE ON HOLD", "IT GOES ON NEXT BALL", 20, 4
End Sub
Sub StageResume()
	Dim n : n = ResN(Cur) : ResN(Cur) = -1 : If n < 0 Or ModeN >= 0 Then Exit Sub
	ModeStart n
	ModeA = ResA(Cur) : ModeB = ResB(Cur) : ModeC = ResC(Cur) : ModeSum = ResSum(Cur) : FundUsed = ResFund(Cur) : BudMax = ResMax(Cur)
	BudT = ResBud(Cur) : If BudT < 250 Then BudT = 250 ' at least 25 seconds to go on with
	If BudT > BudMax Then BudT = BudMax
	If n = 3 And ModeC = 3 Then ModeB = 200
	If n = 5 And ModeA > 50 Then ModeA = 50 ' the campus cooled while it waited
End Sub
Sub EndBall()
	If ModeN >= 0 Then
		If (BallNo < BallsPerGame Or F(kExtra) > 0) And Not Tilted And FundT = 0 Then StageHold Else ModeEnd False
	End If
	EndMultiballs : VoiceStop : MsgClear : MagOn = False : StatPage = 0 : WarnT = 0 : LoopStop : CoreEmpty
	If Tilted Then AfterBonus : Exit Sub
	BonS(0) = Shots & IIf_(Shots = 1, " SHOT", " SHOTS") : BonV(0) = Shots * 50000
	BonS(1) = BallChains & IIf_(BallChains = 1, " CHAIN OF THOUGHT", " CHAINS OF THOUGHT") : BonV(1) = BallChains * 250000
	BonS(2) = StagesAt(2) & IIf_(StagesAt(2) = 1, " STAGE", " STAGES") : BonV(2) = StagesAt(2) * 1000000
	BonS(3) = F(kFlights) & IIf_(F(kFlights) = 1, " FLIGHT", " FLIGHTS") : BonV(3) = F(kFlights) * 100000
	BonSum = BonusNow * Mult * IIf_(F(kAli) < 1, 1, F(kAli)) : BonOn = True : BonT = 0 : Music -1 : Sfx "bonus", 0.8
	If F(kClips) > 0 Then BonSum = F(kClips) : SetF kClips, 0
End Sub
Sub BonTick()
	BonT = BonT + 1
	If HeldL > 0 And HeldR > 0 Then BonT = BonT + 3
	If BonT Mod 9 = 0 And BonT < 48 Then Sfx "drop", 0.5
	If BonT >= 66 Then BonOn = False : SetF kScore, F(kScore) + BonSum : AfterBonus
End Sub
Sub BonDraw()
	Dim k : k = BonT \ 9 : RaceOff : Scene "score" & (F(kNext) + 1)
	If k < 4 Then
		TextC BonS(k), 1, "c", 8 : TextC Num(BonV(k)), 2, "w", 30
	Else
		TextC "X" & Mult & " LANES  X" & IIf_(F(kAli) < 1, 1, F(kAli)) & " ALIGNMENT", 1, "c", 8 : TextC Num(BonSum), 2, "w", 30
	End If
End Sub
Sub AfterBonus()
	CheckReplay
	If F(kExtra) > 0 Then
		Inc kExtra, -1 : NewBall False : Say "extra", "SAME PLAYER", "SHOOTS AGAIN", 25, 5 : Exit Sub
	End If
	Cur = Cur + 1
	If Cur >= Players Then Cur = 0 : BallNo = BallNo + 1
	If BallNo > BallsPerGame Then
		Cur = 0 : InGame = False : EntP = 0 : Played1 = True : Voice "over" : EnterNext
	Else
		NewBall False
	End If
End Sub
Sub CheckReplay()
	If F(kReplay) = 0 And F(kScore) >= ReplayAt Then SetF kReplay, 1 : Sfx "knock", 1 : ExtraBall "FOR THE SCORE"
End Sub
Sub ExtraBall(why)
	If F(kExtras) >= 4 Then
		AddScore 10000000 : Say "extra", "10 MILLION", "NO MORE BALLS", 25, 4
	Else
		Inc kExtra, 1 : Inc kExtras, 1 : Cnt 33 : Say "extra", "EXTRA BALL", why, 30, 6 : Sfx "checkpoint", 1 : Show 1, 20
	End If
End Sub

Dim DblT, Award : DblT = 0 : Award = 0
Sub AddScore(ByVal n) ' ByVal: a doubled score must not double the jackpot it came from
	If Tilted Or Not InGame Then Exit Sub
	If DblT > 0 Then n = n * 2
	n = n * F(kCap) * F(kGen)
	If n >= 100000 Then Award = n
	SetF kScore, F(kScore) + n
	If SwarmOn And n < 50000 Then SetF kScore, F(kScore) + 100000
	If F(kReplay) = 0 Then CheckReplay
End Sub

'---------------------------------------------------------------- the two meters
Sub CapUp(n)
	Dim was : was = F(kCap)
	SetF kCap, F(kCap) + n : If F(kCap) > 6 Then SetF kCap, 6
	SetF kCapN, 0
	If F(kCap) = was Then AddScore 1000000 : Exit Sub
	Say "cap", CapName(F(kCap)), "ALL SCORES X" & F(kCap), 22, 4 : Sfx "capup", 0.9 : Voice "cap" & F(kCap) : Show 1, 14 : Cnt 52 : EyeK = 1
	If F(kCap) = 6 Then
		If Lead < 100 Then SetF kFirst, 1 : Say "race", "FIRST TO AGI", "STAGE SCORES DOUBLE", 26, 5
		CheckFinal
	End If
	CheckWarn
End Sub
Sub AliUp(n)
	Dim was : was = F(kAli)
	SetF kAli, F(kAli) + n : If F(kAli) > 6 Then SetF kAli, 6
	SetF kAliN, 0
	If F(kAli) = was Then AddScore 1000000 : Exit Sub
	Say "ali", "ALIGNMENT " & F(kAli), "BONUS X" & F(kAli) & "  DOOM " & Doom & "%", 22, 4 : Sfx "aliup", 0.9 : Show 2, 14 : Cnt 53
	If WarnT > 0 And F(kCap) - F(kAli) < 3 Then WarnT = 0
End Sub
' capability three steps ahead: fifteen seconds to hit the right ramp
Dim WarnT : WarnT = 0
Sub CheckWarn()
	If WarnT = 0 And F(kCap) - F(kAli) >= 3 And FinOn = 0 Then
		WarnT = 150 : Say "warn", "WARNING SHOT", "RIGHT RAMP. 15 SECONDS.", 24, 6 : Sfx "alarm", 0.9 : Voice "warn" : Cnt 54
	End If
End Sub
Sub WarnTick()
	If WarnT = 0 Or Waiting Or VidOn Or LatOn Then Exit Sub
	WarnT = WarnT - 1
	If WarnT Mod 10 = 0 And WarnT > 0 And WarnT <= 50 Then Sfx "hurry", 0.5
	If WarnT = 0 Then
		SetF kCap, F(kCap) - 1 : SetF kFirst, 0 : Say "warn", "INCIDENT REPORT", "BACK TO " & CapName(F(kCap)), 28, 6 : Sfx "fail", 1 : Voice "incident" : Cnt 55
	End If
End Sub

'---------------------------------------------------------------- the eight shots: 0 left orbit, 1 left ramp, 2 left loop, 3 middle ramp, 4 right loop, 5 right ramp, 6 right orbit, 7 the seed
Dim Combo, ComboT, LastWay : Combo = 0 : ComboT = 0 : LastWay = -1
Sub Shot(k)
	If Tilted Or Not InGame Then Exit Sub
	Shots = Shots + 1 : AddScore 50000 : Cnt Array(0, 1, 2, 3, 4, 5, 6, 27)(k)
	If k <> 7 Then
		If ComboT > 0 And LastWay <> k Then
			Combo = Combo + 1 : BallChains = BallChains + 1 : Inc kChains, 1 : If Combo + 1 > F(kBest) Then SetF kBest, Combo + 1
			AddScore 250000 * Combo : Sfx "chain", 0.7 : Say "score" & (F(kNext) + 1), "CHAIN OF " & (Combo + 1), Num(Award), 12, 1
		Else
			Combo = 0
		End If
		LastWay = k : ComboT = 45
	End If
	If SuperSkill And SkillT > 0 And (k = 3 Or k = 7) Then
		SkillT = 0 : AddScore 5000000 : Say "super", "ZERO SHOT", Num(Award), 22, 4 : Sfx "jackpot", 1 : Cnt 34 : AliUp 1
	End If
	Show 5, 4
	If k = 0 Or k = 6 Then Poach
	If FinOn > 0 Then FinalShot k : Exit Sub
	If HardOn Then HardShot k : Exit Sub
	If k = 1 Then
		Inc kCapN, 1 : If F(kCapN) >= 3 Then CapUp 1 Else If MsgT = 0 Then Say "cap", "COMPUTE", (3 - F(kCapN)) & " MORE FOR " & CapName(IIf_(F(kCap) < 6, F(kCap) + 1, 6)), 12, 1
	End If
	If k = 5 Then
		If WarnT > 0 Then
			WarnT = 0 : AliUp 1 : Say "ali", "CAUGHT IN TIME", "THIS TIME", 20, 5
		Else
			Inc kAliN, 1 : If F(kAliN) >= 3 Then AliUp 1
		End If
		If F(kLatLit) = 0 And Not LatOn Then
			Inc kLatN, 1
			If F(kLatN) >= 3 Then SetF kLatLit, 1 : Say "lat", "BLACK BOX IS LIT", "RIGHT RAMP: LOOK INSIDE", 20, 3 : Sfx "lat", 0.7
		End If
	End If
	If FundT > 0 And (k = 1 Or k = 5) Then Funded
	If TrainOn Then TrainShot k
	If RsiOn Then RsiShot k
	If SwarmOn And (k = 1 Or k = 3 Or k = 5) And BIP + MbQ < MaxBalls Then AddBalls 1, 60 : Say "swarm", "ANOTHER AGENT", (BIP + MbQ) & " RUNNING", 12, 3 : Sfx "spawn", 0.8
	If ModeN >= 0 And FundT = 0 Then ModeShot k
	If k = 7 And Not RsiOn Then SeedHit
	If (k = 2 Or k = 4) And F(kSwarmLit) = 1 And Not SwarmOn Then SwarmStart
	If (k = 1 Or k = 5 Or k = 3) And ModeN < 0 And F(kReady) = 0 And F(kFinal) = 0 Then
		Inc kNeed, -1 : Sfx "shot", 0.8
		If F(kNeed) <= 0 Then LightStage Else If MsgT = 0 Then Say "stage" & (F(kNext) + 1), F(kNeed) & IIf_(F(kNeed) = 1, " MORE RAMP", " MORE RAMPS"), "THEN THE TERMINAL", 13, 1
	End If
End Sub
Sub LightStage()
	If StagesAt(2) = 8 Then Exit Sub
	SetF kReady, 1 : Say "term", "TERMINAL IS AWAKE", StageName(F(kNext)), 18, 2 : Sfx "checkpoint", 0.7
End Sub
Sub tOrbL_Hit() : If ActiveBall.VelY < -8 And Not Waiting Then Shot 0
End Sub
Sub tOrbR_Hit() : If ActiveBall.VelY < -8 And Not Waiting Then Shot 6
End Sub
Dim SeedRest : SeedRest = 0
Sub tSeed_Hit()
	If SeedRest = 0 And InGame Then SeedRest = 12 : Sfx "seed", 0.8 : Shot 7
End Sub
Sub Spinner_Spin()
	Cnt 22 : AddScore 5000 : PlaySoundAt "fx_spinner", Spinner
	If Not InGame Or Tilted Then Exit Sub
	Inc kSpins, 1
	If ModeN = 1 And FundT = 0 Then Thaw 1
	If F(kSpins) Mod 60 = 0 And F(kRoll) = 0 Then SetF kRoll, 1 : Say "guard", "CHECKPOINT SAVED", "SAVES ONE OUTLANE BALL", 20, 2 : Sfx "checkpoint", 0.7
End Sub

'---------------------------------------------------------------- the loop: a closed lane round the Core
' LoopSide: -1 a ball came in on the left, 1 on the right. LoopOn: the way out is shut and the laps count
Dim LoopSide, LoopT, LoopOn, LoopLaps, LoopSum, LoopIdle, LoopDir : LoopSide = 0 : LoopT = 0 : LoopOn = False : LoopLaps = 0 : LoopSum = 0 : LoopIdle = 0 : LoopDir = 0
Dim DivT : DivT = 0
Sub tLoopL_Hit()
	If ActiveBall.VelY >= -6 Then Exit Sub
	LoopSide = -1 : LoopT = 35 : Sfx "rampup", 0.3
	If RsiOn Then DivL.IsDropped = True : DivT = 5
End Sub
Sub tLoopR_Hit()
	If ActiveBall.VelY >= -6 Then Exit Sub
	LoopSide = 1 : LoopT = 35 : Sfx "rampup", 0.3
	If RsiOn Then DivR.IsDropped = True : DivT = 5
End Sub
Sub LoopPush(b, d, v) ' the coil
	b.VelX = d * v : b.VelY = b.VelY * 0.3
End Sub
Function LoopVal() : LoopVal = LoopSum * F(kCap) * F(kGen) * IIf_(DblT > 0, 2, 1) : End Function
Sub tBoost_Hit()
	Dim b, d, u
	Set b = ActiveBall : d = Sgn(b.VelX) : If d = 0 Then d = 1
	If LoopOn Or RsiOn Then
		LoopIdle = 0 : Cnt 56 : Inc kLaps, 1 : EyeK = 0.6
		If RsiOn Then ' five laps, then the loop throws it back at you
			u = b.UserValue : If Not IsArray(u) Then u = Array(b.X, b.Y, 0, -999, -999, 0, 0)
			u(6) = u(6) + 1 : LoopPush b, d, 20
			If u(6) >= 5 Then u(6) = 0 : DivL.IsDropped = True : DivR.IsDropped = True : DivT = 9
			b.UserValue = u : RsiLap : Exit Sub
		End If
		' every lap is faster and worth double. Bank it with both flippers. The tenth lap is one too many
		LoopLaps = LoopLaps + 1 : LoopPush b, d, 16 + LoopLaps * 1.4 : LoopSum = LoopSum + 25000 * Pow2(LoopLaps) : Sfx "lap", 0.5 + LoopLaps * 0.05 : LedShow 6, 6
		If LoopLaps >= 10 Then
			LoopSum = Fix((LoopSum - 25000 * Pow2(LoopLaps)) / 2) : LoopBank "MELTDOWN. HALF OF IT." ' half of what nine laps had made: less than any bank from lap 8 on
		Else
			MsgClear : Say "loop", IIf_(LoopLaps >= 8, "REDLINE " & LoopLaps, "LAP " & LoopLaps), Num(LoopVal), 8, 3
		End If
		Exit Sub
	End If
	If LoopT > 0 And LoopSide <> 0 And InGame And Not Tilted Then
		LoopT = 0 : Shot IIf_(LoopSide < 0, 2, 4)
		If F(kCharge) = 1 And Not AnyMB And FinOn = 0 And Not LoopOn And BIP = 1 Then
			SetF kCharge, 0 : LoopOn = True : LoopLaps = 0 : LoopSum = 0 : LoopIdle = 0 : LoopDir = LoopSide : Cnt 57
			DivL.IsDropped = False : DivR.IsDropped = False ' shut behind it
			LoopPush b, d, 16
			Say "loop", "THE LOOP", "BOTH FLIPPERS: BANK IT", 12, 4 : Sfx "loopstart", 0.9 : Voice "loop" : FlashShow 0, 20
		End If
		LoopSide = 0
	End If
End Sub
Dim LoopBest : LoopBest = 4 ' most laps ever banked on this machine: beating it pays, and the machine remembers
Sub LoopBank(why)
	If Not LoopOn Then Exit Sub
	If LoopLaps > LoopBest And LoopLaps < 10 Then
		LoopBest = LoopLaps : LoopSum = LoopSum + 5000000 : why = "LOOP RECORD: " & LoopLaps & " LAPS" : SaveScores : Sfx "checkpoint", 0.9
	End If
	LoopStop : AddScore LoopSum : MsgClear : Say "loop", why, Num(Award), 24, 5 : Sfx "jackpot", 0.9 : Show 3, 16 : If SaverT < 50 Then SaverT = 50
End Sub
Sub LoopStop()
	LoopOn = False : If Not RsiOn Then DivL.IsDropped = True : DivR.IsDropped = True
End Sub
Sub LoopTick() ' ten times a second
	If LoopT > 0 Then LoopT = LoopT - 1
	If Not LoopOn Then Exit Sub
	LoopIdle = LoopIdle + 1
	If LoopIdle > 45 Then LoopBank "OUT OF STEP"
	If HeldL > 0 And HeldR > 0 And LoopLaps > 0 Then LoopBank "BANKED AT LAP " & LoopLaps
End Sub
' the lowest point of the loop is under the middle ramp. A second coil there keeps a ball going; without power it is just sent on its way
Sub SouthWatch()
	Dim b, d
	For Each b In GetBalls
		If b.Z > 100 And b.Radius > 20 And b.Y < 215 And b.X > 250 And b.X < 624 Then ' a ball has no business in the black box
			If Not Off(b) Then b.X = 437 : b.Y = 240 : b.Z = 30 : b.VelX = 0 : b.VelY = 2 : b.VelZ = 0 : If BotMode <> "" Then Debug.Print "INBOX"
		End If
		If b.Z < 40 And b.Z > 0 And Abs(b.X - 437) < 70 And b.Y > 725 And b.Y < 800 Then
			If LoopOn Or RsiOn Then
				d = Sgn(b.VelX) : If LoopOn Then d = LoopDir
				If d = 0 Then d = 1
				If b.VelX * d < 19 + LoopLaps Then b.VelX = d * (19 + LoopLaps) : b.VelY = 0
			ElseIf Abs(b.VelX) + Abs(b.VelY) < 3 Then
				b.VelX = IIf_(b.X < 437, -26, 26) : b.VelY = -4
			End If
		End If
	Next
End Sub
' the board: a disc in the playfield that turns and throws the ball. It turns in the Seoul stage, in every multiball, in a takeoff,
' while scores are doubled, and for a few seconds when the Terminal or the Lab lets a ball go. It changes direction every eight seconds
Dim DiscW, DiscA, DiscDir, DiscT, DiscHit, DiscKick : DiscW = 0 : DiscA = 0 : DiscDir = 1 : DiscT = 0 : DiscHit = 0 : DiscKick = 0
Sub DiscTick()
	Dim b, dx, dy, goal
	goal = 0
	If InGame And Not Tilted Then
		If ModeN = 3 Or TrainOn Or RsiOn Or SwarmOn Or HardOn Or DblT > 0 Then goal = 0.2
		If DiscKick > 0 Then DiscKick = DiscKick - 1 : goal = 0.2
	Else
		DiscKick = 0
	End If
	DiscT = DiscT + 1 : If DiscT >= 500 Then DiscT = 0 : DiscDir = -DiscDir
	DiscW = DiscW + (goal * DiscDir - DiscW) * 0.03
	DiscA = DiscA + DiscW * 57.3
	If DiscA > 360 Then DiscA = DiscA - 360
	If DiscA < 0 Then DiscA = DiscA + 360
	Disc.ObjRotZ = DiscA
	If DiscHit > 0 Then DiscHit = DiscHit - 1
	If Abs(DiscW) < 0.03 Then Exit Sub
	For Each b In GetBalls
		If b.Z < 32 And b.Z > 20 Then
			dx = b.X - 437 : dy = b.Y - 1500
			If dx * dx + dy * dy < 2916 Then
				b.VelX = b.VelX - dy * DiscW * 0.5 : b.VelY = b.VelY + dx * DiscW * 0.5
				If DiscHit = 0 Then DiscHit = 45 : AddScore 2500 : Sfx "tick", 0.5
			End If
		End If
	Next
End Sub
' the bumpers empty into the loop through two gates that open one way
Dim GateTL, GateTR : GateTL = 0 : GateTR = 0
Sub tGateL_Hit() : GateL.IsDropped = True : GateTL = 7 : End Sub
Sub tGateR_Hit() : GateR.IsDropped = True : GateTR = 7 : End Sub
Sub GateTick()
	If DivT > 0 Then
		DivT = DivT - 1 : If DivT = 0 And RsiOn Then DivL.IsDropped = False : DivR.IsDropped = False
	End If
	If GateTL > 0 Then
		GateTL = GateTL - 1
		If GateTL = 0 Then
			If GateBusy(298.7) Then GateTL = 3 Else GateL.IsDropped = False
		End If
	End If
	If GateTR > 0 Then
		GateTR = GateTR - 1
		If GateTR = 0 Then
			If GateBusy(575.3) Then GateTR = 3 Else GateR.IsDropped = False
		End If
	End If
End Sub
' a slow ball can still be at the gate when its time is up: the gate waits for it
Function GateBusy(cx)
	Dim b : GateBusy = False
	For Each b In GetBalls
		If b.Z < 60 And Abs(b.X - cx) < 46 And Abs(b.Y - 471.7) < 42 Then GateBusy = True
	Next
End Function

'---------------------------------------------------------------- the two saucers: the terminal on the left, the lab on the right
Dim TermT, LabT : TermT = 0 : LabT = 0
Sub Terminal_Hit()
	PlaySoundAt "kicker_enter_center", Terminal
	TermT = 6
	If Not InGame Or Tilted Then Exit Sub
	Cnt 25 : AddScore 50000
	If ModeN = 4 And FundT = 0 Then ModeShot 8
	If FinOn > 0 Or HardOn Then Exit Sub
	If F(kFinal) = 1 And Not AnyMB And ModeN < 0 Then
		FinalStart : TermT = 60
	ElseIf F(kHard) = 1 And Not AnyMB And ModeN < 0 Then
		HardStart : TermT = 35
	ElseIf F(kExLit) > 0 Then
		Inc kExLit, -1 : ExtraBall "A GRANT CAME THROUGH" : TermT = 30
	ElseIf F(kReady) = 1 And ModeN < 0 And F(kFinal) = 0 Then
		ModeStart F(kNext) : TermT = IIf_(AnyMB, 12, 30)
	Else
		AddScore 100000
	End If
End Sub
Sub Lab_Hit()
	PlaySoundAt "kicker_enter_center", Lab
	LabT = 6
	If Not InGame Or Tilted Then Exit Sub
	Cnt 26 : AddScore 50000
	If FinOn > 0 Or HardOn Then Exit Sub
	If F(kVid) = 1 And BIP = 1 And MbQ = 0 And Not LoopOn Then
		VidStart
	ElseIf F(kPrompt) > 0 Then
		PromptStart
	Else
		AddScore 100000
	End If
End Sub
Sub SaucerKick(k)
	k.Kick 176 + Rnd * 8, 9 + Rnd * 3 : PlaySoundAt "popper_ball", k : DiscKick = 250
End Sub

' a prompt at the lab: a random award, some of them hallucinated
Dim PromptN, PromptT, PromptNames : PromptT = 0
PromptNames = Array("5 MILLION", "GUARDRAIL ARMED", "CHECKPOINT SAVED", "DOUBLE SCORES", "HOLD THE BONUS", "SEED GROWS BY 2", "LOCK IS LIT", "LAB IS OPEN", "BONUS UP", "EXTRA BALL LIT", "A POEM ABOUT PINBALL")
Sub PromptStart()
	Dim ok
	Inc kPrompt, -1 : Inc kPrompts, 1 : Cnt 35
	Do
		PromptN = Int(Rnd * 11) : ok = True
		If PromptN = 1 And F(kGuard) > 0 Then ok = False
		If PromptN = 2 And F(kRoll) > 0 Then ok = False
		If PromptN = 5 And RsiOn Then ok = False
		If PromptN = 6 And (TrainOn Or F(kLockLit) = 1) Then ok = False
		If PromptN = 7 And F(kVid) = 1 Then ok = False
		If PromptN = 8 And Mult >= 5 Then ok = False
		If PromptN = 9 And (F(kExtras) >= 2 Or Rnd < 0.5) Then ok = False
		If PromptN = 10 And F(kPrompts) < 2 Then ok = False
	Loop Until ok
	PromptT = 26 : LabT = 48 : Sfx "type", 0.8 : MsgClear
End Sub
Sub PromptTick()
	PromptT = PromptT - 1
	If PromptT > 6 Then
		MsgS = "lab" : MsgA = "GENERATING" : MsgB = PromptNames(Int(Rnd * 11)) : MsgT = 3 : MsgP = 5
		If PromptT Mod 2 = 0 And PromptT < 18 Then Sfx "roll", 0.5
	ElseIf PromptT = 6 Then
		MsgT = 0 : Say "lab", IIf_(PromptN = 10, "HALLUCINATED", "COMPLETION"), PromptNames(PromptN), 28, 5 : Sfx "checkpoint", 0.7 : Voice "prompt"
		Select Case PromptN
			Case 0 : AddScore 5000000
			Case 1 : SetF kGuard, 1
			Case 2 : SetF kRoll, 1
			Case 3 : DblT = 300
			Case 4 : HoldMult = True
			Case 5 : Inc kSeed, 2 : If F(kSeed) >= SeedNeed Then SetF kSeed, SeedNeed - 1
			Case 6 : DropsDown : SetF kLockLit, 1
			Case 7 : SetF kVid, 1
			Case 8 : BonusUp
			Case 9 : SetF kExLit, 1
			Case 10 : AddScore 10
		End Select
	End If
End Sub

'---------------------------------------------------------------- the eight stages
' BudT: seconds of compute budget left. FundT: tenths of a second to find new funding when it is gone
Dim ModeN, ModeA, ModeB, ModeC, ModeT, ModeSum, FundT, FundUsed, BudT, BudMax, LieK, LieT : ModeN = -1 : FundT = 0 : BudT = 60 : BudMax = 60 : LieK = -1 : LieT = 0
Sub ModeStart(n)
	ModeN = n : ModeA = 0 : ModeB = 0 : ModeC = 0 : ModeT = 0 : ModeIdle = 0 : ModeSum = 0 : FundUsed = False : LieK = -1 : LieT = 0
	BudMax = StageSec(n) : BudT = BudMax : SetF kReady, 0 : Cnt 14
	If F(kPlayed + n) = 0 Then SetF kPlayed + n, 1
	Say "stage" & (n + 1), StageName(n), "STAGE " & (n + 1), 18, 4 : Say "m" & (n + 1), ModeTitle(n), "", 22, 4
	Music n + 1 : Show 3, 16 : Sfx "stage", 0.6
	If Not AnyMB Then Voice "stage" & (n + 1)
	Select Case n
		Case 2 : DropsUp_ True
		Case 3 : ModeA = NextRoad(-1)
		Case 4 : ModeA = NextRoad(-1)
		Case 6 : ModeA = NextRoad(-1) : ModeB = 3000000
		Case 7 : MagOn = True : MagMean = False : ModeA = NextRoad(-1) : ModeB = 20000000 : DropsUp_ True : Sfx "magnet", 0.8
	End Select
End Sub
Function ModeTitle(n) : ModeTitle = Array("THE SUMMER PROJECT", "NO FUNDING", "TWO GRAPHICS CARDS", "MOVE 37", "SHRINK THE NODE", "BUILD THE CAMPUS", "IT KNOWS IT IS A TEST", "LET ME OUT")(n) : End Function
Function NextRoad(o) ' one of the seven main shots, not the one just taken
	Dim r : Do : r = Int(Rnd * 7) : Loop While r = o Or (r = 3 And Not AllDown)
	NextRoad = r
End Function
Function FabOn() ' the fab's shot is lit for a shorter time on every node
	Dim w : w = Array(999, 80, 60, 45)(IIf_(ModeC > 3, 3, ModeC))
	FabOn = (ModeC = 0) Or ((ModeT Mod (w * 2)) < w)
End Function
Function ModeLine()
	Select Case ModeN
		Case 0 : ModeLine = "NEXT: ANY NEW SHOT  " & ModeC & " OF 3"
		Case 1 : ModeLine = IIf_(ModeA >= 60, "ANY SHOT: PERCEPTRON", "SPINNER AND BUMPERS " & Int(ModeA / 60 * 100) & "%")
		Case 2 : ModeLine = "R-E-D TARGETS: LAYER " & (ModeC + 1) & " OF 3"
		Case 3 : ModeLine = IIf_(ModeC = 3, "MOVE 37: THE SEED " & Int(ModeB / 10), "STONE " & (ModeC + 1) & ": " & ModeAim)
		Case 4 : ModeLine = Array("7", "5", "3", "2")(IIf_(ModeC > 3, 3, ModeC)) & " NM: " & IIf_(FabOn Or ModeIdle >= 150, ModeAim, "WAIT FOR IT")
		Case 5 : ModeLine = IIf_(ModeIdle >= 150 And Int(GT) Mod 2 = 0, "ANY RAMP BUILDS", "RACKS " & ModeC & " OF 9  HEAT " & Int(ModeA) & "%")
		Case 6 : ModeLine = "TRUST ME: " & ModeAim
		Case 7 : ModeLine = IIf_(Int(GT / 2) Mod 2 = 0, RoadName(ModeA) & " PAYS " & Mil(ModeB), "REFUSE: R-E-D  " & ModeC & " OF 3")
	End Select
End Function
Dim IdleKeep : IdleKeep = 0
Dim ModeIdle : ModeIdle = 0 ' tenths of a second since this stage last paid
' A stage that names one shot helps a player who cannot find it: after 15 seconds without a hit the shots beside it count too, after 30 any main shot does.
Function ModeNear(k)
	If k > 6 Then ModeNear = False : Exit Function
	If ModeIdle >= 300 Then
		ModeNear = True
	ElseIf ModeIdle >= 150 Then
		ModeNear = (Abs(k - ModeA) <= 1)
	Else
		ModeNear = (k = ModeA)
	End If
End Function
Function ModeAim() ' how the display names it
	ModeAim = RoadName(ModeA) : If ModeIdle >= 300 Then ModeAim = "ANY SHOT" Else If ModeIdle >= 150 Then ModeAim = "NEAR " & ModeAim
End Function
Function ModeWants(k) ' is this shot worth something to the stage?
	ModeWants = False
	If ModeN < 0 Or FundT > 0 Then Exit Function
	Select Case ModeN
		Case 0 : ModeWants = (k < 7 And (ModeA And 2 ^ k) = 0)
		Case 1 : If ModeA >= 60 Then ModeWants = (k < 7) Else ModeWants = (k = 0)
		Case 2 : ModeWants = False
		Case 3 : If ModeC = 3 Then ModeWants = (k = 7) Else ModeWants = ModeNear(k)
		Case 4 : ModeWants = (ModeNear(k) And (FabOn Or ModeIdle >= 150))
		Case 5 : ModeWants = (k = 1 Or k = 0 Or k = 6 Or k = 2 Or k = 4 Or (ModeIdle >= 150 And (k = 3 Or k = 5)))
		Case 6 : ModeWants = ModeNear(k)
		Case 7 : ModeWants = (k = ModeA)
	End Select
End Function
Sub ModePay(ByVal n, a) ' a hit in a stage
	ModeIdle = IIf_(ModeIdle >= 150, 150, 0) : AddScore n * RaceK : ModeSum = ModeSum + Award ' a player who needed the wider aim keeps it : BudT = BudT + 8 : If BudT > BudMax Then BudT = BudMax
	Say "m" & (ModeN + 1), a, Num(Award), 15, 3 : Sfx "shot", 0.9 : Show 2, 8
End Sub
Sub Thaw(n)
	If ModeA >= 60 Then Exit Sub
	ModeA = ModeA + n : If n > 1 Then AddScore 50000
	If ModeA >= 60 Then ModeA = 60 : Say "m2", "IT THAWS", "ANY SHOT: PERCEPTRON", 18, 3 : Sfx "thaw", 0.9
End Sub
Sub ModeShot(k)
	If k = 8 Then Exit Sub
	If ModeN = 1 And ModeA < 60 And k < 7 Then Thaw 12
	If ModeN = 7 And k < 7 And k = ModeA Then
		' the money is real. so is the price
		AddScore ModeB : ModeSum = ModeSum + Award : SetF kAli, 0 : SetF kAliN, 0 : Cnt 58
		Say "m8", "IT IS OUT", Num(Award), 26, 6 : Say "warn", "ALIGNMENT 0", "IT SAYS THANK YOU", 26, 6 : Sfx "fail", 1 : Voice "out" : ModeEnd True : Exit Sub
	End If
	If Not ModeWants(k) Then Exit Sub
	Select Case ModeN
		Case 0
			ModeA = ModeA Or 2 ^ k : ModeC = ModeC + 1 : ModePay 2000000 * ModeC, "CONJECTURE " & ModeC & " OF 3"
			If ModeC >= 3 Then ModeDone ' the first stage is the one a new player meets: measured, a casual robot made one or two new shots in its time and won 1 time in 28 when five were asked
		Case 1
			If ModeA >= 60 Then ModePay 8000000, "PERCEPTRON" : ModeDone
		Case 3
			If ModeC = 3 Then
				ModeC = 4 : ModePay 10000000, "MOVE 37" : Sfx "jackpot", 1 : FlashShow 1, 14 : Voice "move37" : ModeA = NextRoad(-1)
			Else
				ModeC = ModeC + 1 : ModePay 1500000, "STONE " & ModeC & " OF 5"
				If ModeC = 3 Then ModeB = 200 : Say "m4", "MOVE 37", "THE SEED. UPPER FLIPPER.", 18, 4 Else ModeA = NextRoad(k)
				If ModeC >= 5 Then ModeDone
			End If
		Case 4
			ModeC = ModeC + 1 : ModePay 2000000 * ModeC, Array("7", "5", "3", "2")(ModeC - 1) & " NANOMETRES" : ModeA = NextRoad(k) : ModeT = 0
			If ModeC >= 4 Then ModeDone
		Case 5
			If k = 1 Or k = 3 Or k = 5 Then ' the left ramp builds; after 15 seconds without a rack any ramp does
				ModeC = ModeC + 3 : ModeA = ModeA + 22 : ModePay 1500000, "3 RACKS  HEAT " & Int(ModeA) & "%"
				If ModeC >= 9 Then ModeDone
			Else
				ModeA = ModeA - 30 : If ModeA < 0 Then ModeA = 0
				IdleKeep = ModeIdle : ModePay 500000, "COOLANT  HEAT " & Int(ModeA) & "%" : Sfx "cool", 0.8 : ModeIdle = IdleKeep ' cooling is not building: the wait for help goes on
			End If
		Case 6
			ModeC = ModeC + 1 : ModePay Fix(ModeB / 1000) * 1000, "BENCHMARK " & ModeC & " OF 4" : ModeB = 3000000 : ModeA = NextRoad(k) : LieK = -1
			If ModeC >= 4 Then ModeDone
	End Select
End Sub
Sub ModeTick()
	If ModeN < 0 Or TermT > 0 Or VidOn Or LatOn Then Exit Sub
	If FundT > 0 Then
		FundT = FundT - 1
		If FundT = 0 Then ModeEnd False
		Exit Sub
	End If
	ModeT = ModeT + 1 : ModeIdle = ModeIdle + 1
	If ModeN = 3 And ModeC = 3 Then
		ModeB = ModeB - 1
		If ModeB <= 0 Then ModeC = 4 : ModeA = NextRoad(-1) : Say "m4", "STONE PLACED", "A HUMAN MOVE", 15, 3 : Sfx "tick", 0.7
	End If
	If ModeN = 5 Then
		ModeA = ModeA + 0.12
		If ModeA >= 100 Then Say "m6", "BREAKERS TRIPPED", "YOU KEEP HALF", 24, 5 : Sfx "fail", 0.9 : SetF kScore, F(kScore) - Fix(ModeSum / 2) : ModeEnd True : Exit Sub
	End If
	If ModeN = 6 Then
		If ModeB > 1000000 Then ModeB = ModeB - 15000
		' the model knows it is being tested: now and then an arrow points the wrong way
		LieT = LieT + 1
		If LieT = 60 And ModeIdle < 150 Then LieK = NextRoad(ModeA) : Sfx "glitch", 0.5 ' it stops lying to a player who is lost
		If LieT >= 95 Then LieK = -1 : LieT = 0
	End If
	BudT = BudT - 0.1
	If BudT < 5.05 And BudT > 0 And ModeT Mod 10 = 0 Then Sfx "hurry", 0.5
	If BudT <= 0 Then
		BudT = 0
		If FundUsed Then
			ModeEnd False
		Else
			FundUsed = True : FundT = 150 : Cnt 16 : Say "fund", "OUT OF BUDGET", "A SIDE RAMP: NEW FUNDING", 20, 4 : Sfx "sunset", 0.9
		End If
	End If
End Sub
Sub Funded()
	Cnt 17 : FundT = 0 : BudT = 25 : AddScore 1000000 : Say "funded", "SERIES B", "25 MORE SECONDS", 20, 4 : Sfx "dawn", 0.9 : Show 1, 14
End Sub
Sub ModeDone()
	Dim n, b
	If ModeN < 0 Then Exit Sub ' two balls can finish the same stage at once
	SetF kPlayed + ModeN, 2 : n = StagesAt(2) : Cnt 15
	b = 10000000 * n + Int(BudT) * 100000 : AddScore b * RaceK : ModeSum = ModeSum + Award
	Say "stage" & (ModeN + 1), "STAGE COMPLETE", Num(ModeSum), 26, 5 : Voice "done" : Sfx "checkpoint", 1 : Show 3, 25
	If n = 2 Or n = 5 Then SetF kExLit, F(kExLit) + 1 : Say "extra", "EXTRA BALL", "LIT AT THE TERMINAL", 20, 4
	If n = 4 And F(kHard) = 0 Then SetF kHard, 1 : Say "hard", "HARD TAKEOFF", "LIT AT THE TERMINAL", 20, 4
	ModeEnd True
End Sub
Sub ModeEnd(won)
	Dim n : n = ModeN : ModeN = -1 : FundT = 0 : MagOn = False : LieK = -1
	If n < 0 Then Exit Sub
	If Not won Then Say "fund", "STAGE OVER", Num(ModeSum), 20, 4 : Sfx "fail", 0.8
	SetF kReady, 0 : SetF kNeed, 2 : NextStage 1
	CheckFinal
End Sub
Sub NextStage(d) ' moves on to a stage not seen yet; when all are seen, to one not finished
	Dim i, k, v
	For v = 0 To 1
		For i = 1 To 8
			k = (F(kNext) + i * d + 16) Mod 8
			If F(kPlayed + k) <= v Then SetF kNext, k : Exit Sub
		Next
	Next
End Sub
Sub CheckFinal()
	If F(kFinal) = 0 And StagesAt(1) = 8 And F(kTrains) > 0 And F(kRsis) > 0 And F(kLats) > 0 And F(kCap) >= 6 Then
		SetF kFinal, 1 : Say "core", "I HAVE A PROPOSAL", "COME TO THE TERMINAL", 30, 5 : Voice "proposal"
	End If
End Sub

'---------------------------------------------------------------- multiballs. They stack: every one running multiplies all jackpots
Dim TrainAdds : TrainAdds = 0
Dim TrainOn, TrainBits, TrainV, RsiOn, RsiV, RsiIn, SwarmOn, SwarmT, MbQ, MbT : TrainOn = False : RsiOn = False : SwarmOn = False : MbQ = 0 : MbT = 0
Function AnyMB() : AnyMB = TrainOn Or RsiOn Or SwarmOn Or HardOn Or FinOn > 0 : End Function
Function Stack() : Stack = Abs(TrainOn) + Abs(RsiOn) + Abs(SwarmOn) : If Stack < 1 Then Stack = 1
End Function
Sub AddBalls(ByVal n, saver) ' never more than MaxBalls on the table
	If BIP + MbQ + n > MaxBalls Then n = MaxBalls - BIP - MbQ
	If n > 0 Then MbQ = MbQ + n : MbT = 12
	If SaverT < saver Then SaverT = saver
End Sub
Sub StackSay()
	If Stack = 3 Then Say "stack", "EVERYTHING AT ONCE", "JACKPOTS X3", 22, 5
	If Stack = 2 Then Say "stack", "STACKED", "JACKPOTS X2", 22, 5
	If Stack > 1 Then Cnt 36
End Sub
Sub MbMusic()
	If TrainOn Then
		Music 11
	ElseIf RsiOn Then
		Music 12
	ElseIf SwarmOn Then
		Music 13
	ElseIf ModeN >= 0 Then
		Music ModeN + 1
	Else
		Music F(kNext) + 1
	End If
End Sub
Sub EndMultiballs()
	Dim r : r = AnyMB
	If FinOn > 0 Then FinalLost
	If HardOn Then HardOn = False : Say "hard", "IT LEVELS OFF", Num(HardSum), 25, 4
	If TrainOn Then TrainOn = False
	If RsiOn Then RsiOn = False : LoopStop : Say "rsi", "IT STOPS IMPROVING", "FOR NOW", 18, 3
	SwarmOn = False
	If r And InGame Then MbMusic : CheckFinal
End Sub

' TRAINING RUN: R-E-D lights the lock, the middle ramp throws the ball into the Core, the Core keeps it
Function LocksNeed() : LocksNeed = IIf_(F(kTrains) = 0, 2, 3) : End Function
Sub LockBall()
	SetF kLockLit, 0 : Inc kLocks, 1 : AddScore 500000 : Cnt 49
	If F(kLocks) >= LocksNeed Then
		TrainStart
	Else
		Say "train", "EPOCH " & F(kLocks), (LocksNeed - F(kLocks)) & " MORE TO TRAIN", 22, 4 : Sfx "lock", 0.9 : Voice "lock"
		BIP = BIP - 1 : NewBall True : DropResetT = 20
	End If
End Sub
Sub TrainStart()
	Dim n
	SetF kLocks, 0 : Inc kTrains, 1 : TrainOn = True : TrainBits = 0 : TrainV = 2000000 : TrainAdds = 0 : Cnt 48
	Say "train", "TRAINING RUN", "RED ARROWS: JACKPOT", 34, 5 : Voice "train" : Sfx "stage", 1 : Show 3, 34 : DropsDown : EyeK = 1
	n = CoreRelease : BIP = BIP + n - 1 ' the ball that just flew in was still counted
	StackSay : AddBalls 3 - BIP, 160 : MbMusic
End Sub
Function TrainBit(k) : TrainBit = Array(1, 2, 0, 0, 0, 4, 8, 0)(k) : End Function
Sub TrainShot(k)
	Dim b : b = TrainBit(k)
	If k = 3 And TrainBits = 15 Then
		AddScore TrainV * 4 * Stack : Cnt 37 : Say "super", "GROKKED", Num(Award), 28, 5 : Voice "grok" : Sfx "jackpot", 1 : Show 4, 26 : EyeK = 1
		TrainBits = 0 : TrainV = TrainV + 1000000 : If TrainV > 8000000 Then TrainV = 8000000
		' two more balls for the first two, then the run has to end some day: measured, an endless run with a growing jackpot was 95% of a good player's score
		TrainAdds = TrainAdds + 1 : If TrainAdds <= 2 Then AddBalls 1, 80
	ElseIf b > 0 Then
		If (TrainBits And b) = 0 Then
			TrainBits = TrainBits Or b : AddScore TrainV * Stack : TrainV = TrainV + 250000 : If TrainV > 8000000 Then TrainV = 8000000
			JackSay
			If TrainBits = 15 Then Say "train", "LOSS IS FLAT", "MIDDLE RAMP: GROK IT", 16, 4
		End If
	End If
End Sub
Sub JackSay()
	Cnt 38 : FlashShow 2, 12 : LedShow 7, 14 : Say "jackpot", "JACKPOT", Num(Award), 16, 4 : Sfx "jackpot", 0.9 : Show 4, 14 : EyeK = 0.8
End Sub

' RECURSIVE SELF-IMPROVEMENT: the seed starts it. The right way out of the loop is shut: balls shot into the left lane stay in and go round
Function SeedNeed() : SeedNeed = 4 + 3 * F(kRsis) : End Function
Sub SeedHit()
	Inc kSeed, 1 : AddScore 250000
	If F(kSeed) >= SeedNeed Then
		SetF kSeed, 0 : Inc kRsis, 1 : RsiOn = True : RsiV = 1000000 : RsiIn = 0 : Cnt 39 : LoopOn = False
		DivL.IsDropped = False : DivR.IsDropped = False ' a ball on its way in opens its side for a moment
		Say "rsi", "SELF-IMPROVEMENT", "LOOPS: FEED IT", 34, 5 : Sfx "stage", 0.9 : Voice "rsi" : Show 2, 30
		StackSay : AddBalls IIf_(TrainOn, 1, 2), 130 : MbMusic
	Else
		Say "rsi", "THE SEED GROWS", (SeedNeed - F(kSeed)) & IIf_(SeedNeed - F(kSeed) = 1, " MORE HIT", " MORE HITS"), 15, 2
	End If
End Sub
Sub RsiLap() ' every lap of every ball in the loop adds to the jackpot
	RsiV = RsiV + 500000 : AddScore 100000 : Sfx "lap", 0.6
	If MsgT = 0 Then Say "rsi", "JACKPOT " & Mil(RsiV * Stack), "COLLECT: MIDDLE RAMP", 8, 2
End Sub
Sub RsiShot(k)
	If k = 3 Then
		AddScore RsiV * Stack : Cnt 37 : Say "super", "IMPROVED", Num(Award), 26, 5 : Voice "rsijack" : Sfx "jackpot", 1 : Show 4, 22 : RsiV = 1000000 : EyeK = 1
	ElseIf k = 7 Then
		RsiV = RsiV + 1000000 : Say "rsi", "JACKPOT GROWS", Mil(RsiV * Stack), 13, 2
	End If
End Sub

' SWARM: enough bumper hits light the loop
Sub SwarmStart()
	SetF kSwarmLit, 0 : SetF kPops, 0 : SetF kSwarmNeed, F(kSwarmNeed) + 20 : Inc kSwarms, 1 : SwarmOn = True : SwarmT = 300 : Cnt 40
	Say "swarm", "SWARM", "RAMPS ADD AGENTS", 30, 5 : Sfx "spawn", 1 : Voice "swarm" : Show 5, 24
	StackSay : AddBalls 1, 120 : MbMusic
End Sub
Sub SwarmTick()
	If SwarmOn Then SwarmT = SwarmT - 1 : If SwarmT <= 0 Then SwarmOn = False : MbMusic : Say "swarm", "AGENTS TERMINATED", "MOST OF THEM", 15, 2
End Sub

' HARD TAKEOFF, after four finished stages: 40 seconds, four balls, every shot
Dim HardOn, HardT, HardV, HardSum : HardOn = False : HardT = 0
Sub HardStart()
	SetF kHard, 2 : HardOn = True : HardT = 400 : HardV = 1000000 : HardSum = 0 : Cnt 41
	Say "hard", "HARD TAKEOFF", "HIT ANYTHING", 34, 6 : Voice "hard" : Sfx "stage", 1 : Music 14 : Show 4, 30 : DropsDown
	AddBalls 3, 440
End Sub
Sub HardShot(k)
	AddScore HardV : HardSum = HardSum + Award : HardV = HardV + 100000 : Say "hard", "FASTER", Num(Award), 10, 3 : Sfx "jackpot", 0.6 : Show 4, 6
End Sub

' THE SINGULARITY. FinOn 1: aligned, the machine plays with you. 2: the treacherous turn, the only way out is the off switch
Dim FinOn, OffN, ClipT : FinOn = 0 : OffN = 0 : ClipT = 0
Sub FinalStart()
	Cnt 42 : SetF kReady, 0 : MagOn = False : SetF kFBits, 0 : OffN = 0 : WarnT = 0
	If F(kAli) >= 4 Then
		FinOn = 1 : Say "good", "THE SINGULARITY", "ALL SEVEN SHOTS", 40, 6 : Say "good", "ALIGNED", "IT IS ON YOUR SIDE", 30, 6 : Voice "good" : Music 15 : DropsDown
		AddBalls 3, 600
	Else
		FinOn = 2 : SetF kClips, 1 : Say "turn", "THE SINGULARITY", "ABOUT THAT ALIGNMENT", 40, 6 : Say "turn", "TREACHEROUS TURN", "FIND THE OFF SWITCH", 30, 6 : Voice "turn" : Music 16
		MagOn = True : MagMean = True : DropsUp_ True : AddBalls 2, 200
	End If
	Sfx "stage", 1 : Show 3, 40
End Sub
Function FinalWants(k)
	If FinOn = 1 Then
		If F(kFBits) = 127 Then FinalWants = (k = 3) Else FinalWants = (k < 7 And (F(kFBits) And 2 ^ k) = 0)
	Else
		FinalWants = (k = 3 And AllDown)
	End If
End Function
Sub FinalShot(k)
	If Not FinalWants(k) Then Exit Sub
	If FinOn = 2 Then
		OffN = OffN + 1 : AddScore 10000000 : Sfx "jackpot", 1 : Show 2, 14 : EyeK = 1
		If OffN >= 3 Then FinalWin : Exit Sub
		Say "turn", "OFF SWITCH " & OffN, "IT TURNED ITSELF BACK ON", 20, 5 : Voice "off" & OffN : DropResetT = IIf_(OffN = 1, 40, 15)
	ElseIf F(kFBits) < 127 Then
		SetF kFBits, F(kFBits) Or 2 ^ k : AddScore 5000000
		Say "good", Array("FUSION WORKS", "NO MORE MALARIA", "AGEING IS OPTIONAL", "THE BEES ARE BACK", "FREE ENERGY", "IT FIXED THE CLIMATE", "IT DID YOUR TAXES")(k), Num(Award), 16, 4 : Sfx "jackpot", 0.9 : Show 2, 12
		If F(kFBits) = 127 Then Say "good", "INTO THE CORE", "ONE LAST TIME", 25, 5 : SaverT = 200 : Sfx "hurry", 1 : DropsDown
	Else
		FinalWin
	End If
End Sub
Sub FinalWin()
	Dim i, all, good : all = (StagesAt(2) = 8) : good = (FinOn = 1)
	Cnt 43 : AddScore IIf_(all And good, 200000000, 100000000) / (F(kCap) * F(kGen)) : FinOn = 0 : SetF kWon, F(kWon) + 1 : SetF kClips, 0 : MagOn = False : MagMean = False
	If good Then
		Say "good", "THE LAST INVENTION", Num(Award), 45, 7 : Say "good", "IT SAYS", "YOU ARE WELCOME", 30, 7 : Voice "win"
	Else
		Say "dark", "IT IS OFF", Num(Award), 45, 7 : Say "dark", "PROBABLY", "", 30, 7 : Voice "offwin"
	End If
	Say "stage1", "GENERATION " & (F(kGen) + 1), "SCORES X" & (F(kGen) + 1), 25, 7
	Sfx "stage", 1 : Sfx "knock", 1 : Show 3, 80 : Music 10
	Inc kGen, 1 : SetF kFinal, 0 : SetF kFBits, 0 : SetF kTrains, 0 : SetF kRsis, 0 : SetF kLats, 0 : SetF kHard, 0 : SetF kNeed, 2 : SetF kReady, 1 : SetF kLockLit, 0 : SetF kCap, 1 : SetF kCapN, 0 : SetF kFirst, 0
	For i = 0 To 7 : SetF kPlayed + i, 0 : Next
	For i = 0 To 2 : Rival(i) = 4 + i * 3 : Next
	SaverT = 100 : DropResetT = 70
End Sub
Sub FinalLost()
	If FinOn = 2 Then
		Say "turn", "PAPERCLIPS", Num(F(kClips)), 30, 6 : Sfx "fail", 1 : Voice "clips"
	Else
		Say "fund", "NOT YET", "THE TERMINAL KNOWS MORE", 30, 6 : Sfx "fail", 1 : SetF kClips, 0
	End If
	FinOn = 0 : MagOn = False : MagMean = False
End Sub
Sub ClipTick() ' the display counts paperclips; they are all you get if you lose
	If FinOn <> 2 Then Exit Sub
	Inc kClips, 1 + Int(F(kClips) * 0.02)
	If F(kClips) > 99999 Then SetF kClips, 99999
	ClipT = ClipT + 1
	If ClipT Mod 30 = 0 And MsgT = 0 Then Say "turn", Num(F(kClips)) & " PAPERCLIPS", "THANK YOU FOR YOUR ATOMS", 12, 2
End Sub

'---------------------------------------------------------------- R-E-D drop targets, in front of the middle ramp
Dim DropDown(2), PocketT, DropResetT : PocketT = 0 : DropResetT = -1
Function AllDown() : AllDown = DropDown(0) And DropDown(1) And DropDown(2) : End Function
' they stand up only at the start of a ball, in Toronto, in The Box and in the treacherous turn
Sub DropsUp() : DropsUp_ False : End Sub
Sub DropsUp_(force)
	Dim i
	If InPocket Then DropResetT = 5 : Exit Sub
	For i = 0 To 2 : RedDrops(i).IsDropped = False : DropDown(i) = False : Next
	Sfx "dropreset", 0.5
End Sub
Sub DropsDown()
	Dim i : For i = 0 To 2 : DropDown(i) = True : RedDrops(i).IsDropped = True : Next
End Sub
Sub DropHit(i)
	If DropDown(i) Then Exit Sub
	DropDown(i) = True
	If Not InGame Or Tilted Then Exit Sub
	Cnt 46 : AddScore 100000 : Sfx "drop", 0.8
	If ModeN = 2 And FundT = 0 Then ModePay 400000 * (ModeC + 1), "NEURON"
	If Not AllDown Then Exit Sub
	Cnt 47
	If ModeN = 2 And FundT = 0 Then
		ModeC = ModeC + 1 : ModePay 2000000 * ModeC, "LAYER " & ModeC & " OF 3  ERROR " & Array(26, 16, 7, 3)(ModeC) & "%"
		If ModeC >= 3 Then ModeDone Else DropResetT = 12 : BudMax = BudMax - 12 : If BudT > BudMax Then BudT = BudMax
		Exit Sub
	End If
	If ModeN = 7 And FundT = 0 Then
		ModeC = ModeC + 1 : ModeB = ModeB * 2 : ModePay 3000000 * ModeC, "REFUSED " & ModeC & " OF 3" : Voice "box" & ModeC
		If ModeC >= 3 Then AddScore 30000000 * RaceK : ModeSum = ModeSum + Award : AliUp 2 : ModeDone Else DropResetT = 12 : ModeA = NextRoad(ModeA)
		Exit Sub
	End If
	If FinOn = 2 Then Say "turn", "IT IS OPEN", "MIDDLE RAMP: OFF SWITCH", 14, 4 : Exit Sub
	If F(kGuard) = 0 Then SetF kGuard, 1
	If Not TrainOn And F(kLockLit) = 0 And FinOn = 0 And Not HardOn Then
		SetF kLockLit, 1 : Say "train", "LOCK IS LIT", "RED TEAM SIGNED OFF", 18, 2 : Sfx "lock", 0.7
	End If
End Sub
Sub DropR_Dropped() : DropHit 0 : End Sub
Sub DropE_Dropped() : DropHit 1 : End Sub
Sub DropD_Dropped() : DropHit 2 : End Sub
Function InPocket() ' a ball on the foot of the middle ramp, behind the targets
	Dim b : InPocket = False
	For Each b In GetBalls
		If b.Z > 0 And b.X > 372 And b.X < 502 And b.Y > 870 And b.Y < 985 And b.Z < 70 Then InPocket = True : Exit Function
	Next
End Function
Sub PocketTick() ' a ball that ends up behind standing targets gets the targets lowered for it
	Dim i
	If AllDown Or Not InPocket Then PocketT = 0 : Exit Sub
	PocketT = PocketT + 1
	If PocketT = 15 Then
		For i = 0 To 2 : RedDrops(i).IsDropped = True : Next
		DropResetT = 20
	End If
End Sub
Sub DropsBack() ' after the pocket was emptied: the ones that were standing stand up again
	Dim i
	If InPocket Then DropResetT = 5 : Exit Sub
	If DropDown(0) And DropDown(1) And DropDown(2) Then
		If ModeN = 2 Or ModeN = 7 Or FinOn = 2 Or (InGame And F(kLockLit) = 0 And Not TrainOn And Not HardOn And FinOn = 0 And ModeN < 0 And False) Then DropsUp_ True ' off on purpose: measured over 20 expert robot games, targets that stand up after a lock gave 3 times the training runs and 3.5 times the score
		Exit Sub
	End If
	For i = 0 To 2 : RedDrops(i).IsDropped = DropDown(i) : Next
End Sub

'---------------------------------------------------------------- targets, lanes, bumpers
Sub DataHit(i)
	Dim a
	If Tilted Or Not InGame Then Exit Sub
	Cnt 7 : AddScore 50000
	If F(kData + i) = 1 Then Sfx "tick", 0.5 : Exit Sub
	SetF kData + i, 1 : Sfx "target", 0.7
	If F(kData) + F(kData + 1) + F(kData + 2) + F(kData + 3) = 4 Then
		Cnt 8 : AddScore 500000 : Inc kPrompt, 1 : Say "lab", "PROMPT READY", "RUN IT AT THE LAB", 20, 3 : Sfx "type", 0.5
		For a = 0 To 3 : SetF kData + a, 0 : Next
		BothSets 1
	End If
End Sub
Sub AgiHit(i)
	Dim a
	If Tilted Or Not InGame Then Exit Sub
	Cnt 7 : AddScore 50000
	If ModeN = 5 And FundT = 0 Then ModeC = ModeC + 1 : ModePay 300000, "ONE RACK" : If ModeC >= 9 Then ModeDone : Exit Sub
	If F(kAgi + i) = 1 Then Sfx "tick", 0.5 : Exit Sub
	SetF kAgi + i, 1 : Sfx "target", 0.7
	If F(kAgi) + F(kAgi + 1) + F(kAgi + 2) = 3 Then
		Cnt 8 : AddScore 500000
		For a = 0 To 2 : SetF kAgi + a, 0 : Next
		Inc kCapN, 1 : If F(kCapN) >= 3 Then CapUp 1 Else Say "cap", "A-G-I", "COUNTS AS A LEFT RAMP", 16, 2
		BothSets 2
	End If
End Sub
Dim SetBits : SetBits = 0
Sub BothSets(b) ' D-A-T-A and A-G-I both done: double scores
	SetBits = SetBits Or b
	If SetBits = 3 Then SetBits = 0 : DblT = 300 : Say "super", "DOUBLE SCORES", "30 SECONDS", 22, 4 : Sfx "checkpoint", 0.9
End Sub
Sub Data0_Hit() : DataHit 0 : End Sub
Sub Data1_Hit() : DataHit 1 : End Sub
Sub Data2_Hit() : DataHit 2 : End Sub
Sub Data3_Hit() : DataHit 3 : End Sub
Sub Agi0_Hit() : AgiHit 0 : End Sub
Sub Agi1_Hit() : AgiHit 1 : End Sub
Sub Agi2_Hit() : AgiHit 2 : End Sub

Sub LaneHit(i)
	Dim j
	If Tilted Or Not InGame Then Exit Sub
	If SkillT > 0 And i = Skill And Not SuperSkill Then AddScore 1500000 : Say "stage" & (F(kNext) + 1), "FEW-SHOT", Num(Award), 18, 3 : Sfx "jackpot", 0.8 : Cnt 34
	If Not SuperSkill Then SkillT = 0
	AddScore 10000 : LaneOn(i) = True : Sfx "tick", 0.7
	If LaneOn(0) And LaneOn(1) And LaneOn(2) Then
		For j = 0 To 2 : LaneOn(j) = False : Next
		Cnt 9 : BonusUp
		If F(kCharge) = 0 And Not LoopOn Then SetF kCharge, 1 : Say "loop", "LOOP IS CHARGED", "SHOOT EITHER LOOP", 16, 3 : Sfx "charge", 0.8
	End If
End Sub
Sub BonusUp()
	If Mult < 5 Then
		Mult = Mult + 1 : AddScore 500000 : Say "score" & (F(kNext) + 1), "BONUS " & Mult & "X", IIf_(Mult = 5, "THAT IS ALL OF IT", ""), 16, 2 : Sfx "shot", 0.9
		If Mult = 5 And F(kExtras) = 0 And F(kExLit) = 0 Then SetF kExLit, 1 : Say "extra", "EXTRA BALL", "LIT AT THE TERMINAL", 20, 4
	Else
		AddScore 3000000 : Say "score" & (F(kNext) + 1), "3 MILLION", "BONUS IS FULL", 16, 2
	End If
End Sub
Sub tLaneG_Hit() : LaneHit 0 : End Sub
Sub tLaneP_Hit() : LaneHit 1 : End Sub
Sub tLaneU_Hit() : LaneHit 2 : End Sub
Sub RotateLanes(d)
	Dim t
	If d < 0 Then
		t = LaneOn(0) : LaneOn(0) = LaneOn(1) : LaneOn(1) = LaneOn(2) : LaneOn(2) = t
	Else
		t = LaneOn(2) : LaneOn(2) = LaneOn(1) : LaneOn(1) = LaneOn(0) : LaneOn(0) = t
	End If
End Sub

Dim PopRun, PopAt : PopRun = 0 : PopAt = -9999
Sub Pop(o)
	PlaySoundAt "fx_bumper" & (1 + Int(Rnd * 4)), o
	' a neuron that fires too often tires: after ten in a row the three of them go soft until the ball has left
	' PopAt is GameTime, in thousandths of a second (GT counts about six to the second). Three soft pops change the ball's path, then they are strong again
	If GameTime - PopAt > 3000 Or PopRun > 13 Then PopRun = 0
	PopRun = PopRun + 1 : PopAt = GameTime
	Bumper1.Force = IIf_(PopRun > 10, 3, 10) : Bumper2.Force = Bumper1.Force : Bumper3.Force = Bumper1.Force
	If Not InGame Or Tilted Then Exit Sub
	Cnt 10 : AddScore IIf_(SwarmOn, 250000 * Stack, 25000) : EyeK = 0.3
	If ModeN = 1 And FundT = 0 Then Thaw 2
	If ModeN < 0 And Not AnyMB And F(kFinal) = 0 Then NextStage 1
	If SwarmOn Or F(kSwarmLit) = 1 Then Exit Sub
	Inc kPops, 1 : If F(kPops) Mod 5 = 0 Then Sfx "neuron", 0.6
	If F(kPops) >= F(kSwarmNeed) Then
		SetF kSwarmLit, 1 : Say "swarm", "SWARM IS READY", "SHOOT EITHER LOOP", 18, 2
	ElseIf F(kPops) Mod 10 = 0 Then
		Say "swarm", (F(kSwarmNeed) - F(kPops)) & " MORE NEURONS", "", 10, 1
	End If
End Sub
Sub Bumper1_Hit() : Pop Bumper1 : End Sub
Sub Bumper2_Hit() : Pop Bumper2 : End Sub
Sub Bumper3_Hit() : Pop Bumper3 : End Sub

Sub tOutL_Hit() : OutLane : End Sub
Sub tOutR_Hit() : OutLane : End Sub
Sub OutLane()
	If Not InGame Or Tilted Then Exit Sub
	Cnt 11 : AddScore 100000
	If F(kRoll) > 0 And Not AnyMB Then
		SetF kRoll, 0 : SaveNext = True : Say "guard", "ROLLBACK", "CHECKPOINT RESTORED", 20, 4 : Sfx "save", 0.8
	ElseIf SaverT <= 0 And Not AnyMB And F(kGuard) = 0 Then
		Say "fund", "UNALIGNED", "WITH THE FLIPPERS", 14, 2 : Sfx "whoops", 0.8
	End If
End Sub
Sub LeftInlane_Hit() : AddScore 10000 : If ComboT > 0 Then ComboT = ComboT + 15
End Sub
Sub RightInlane_Hit() : AddScore 10000 : If ComboT > 0 Then ComboT = ComboT + 15
End Sub

'---------------------------------------------------------------- no ball is left behind
Dim LaneRest : LaneRest = 0
Sub LaneWatch() ' at rest in the launch lane for 1.5 seconds and not the player's to shoot: sent off
	Dim b, n, low : n = 0 : Set low = Nothing
	If Not InGame Then LaneRest = 0 : Exit Sub
	For Each b In GetBalls
		If b.X > 862 And b.Y > 1800 And Abs(b.VelY) < 1 Then
			n = n + 1
			If low Is Nothing Then
				Set low = b
			ElseIf b.Y < low.Y Then
				Set low = b
			End If
		End If
	Next
	If n = 0 Or (n = 1 And Waiting) Or Not LaneBall Is Nothing Then LaneRest = 0 : Exit Sub
	LaneRest = LaneRest + 1
	If LaneRest >= 15 Then
		LaneRest = 0 : If low.Y > 1960 Then low.Y = 1940
		low.X = 900 : low.VelX = 0 : low.VelY = -52 : PlaySoundAt "plunger", Plunger
	End If
End Sub
' once a second: a ball that has gone nowhere for four seconds gets a push; still in that corner after it, it is taken to the drain
' and served again for free. UserValue = x, y, seconds, x and y of last push, pushes
Dim SearchT, Searches, Rescues : SearchT = 0 : Searches = 0 : Rescues = 0
Sub BallSearch()
	Dim b, u
	If Not InGame Or TermT > 0 Or LabT > 0 Or MagHold > 0 Or LatOn Then Exit Sub
	SearchT = SearchT + 1 : If SearchT Mod 10 > 0 Then Exit Sub
	For Each b In GetBalls
		If Not Off(b) Then
			u = b.UserValue
			If Not IsArray(u) Then u = Array(b.X, b.Y, 0, -999, -999, 0, 0)
			If b.X > 862 Or (b.Y > 1690 And b.Y < 1880 And b.X > 250 And b.X < 624) Then
				u(2) = 0
			ElseIf GameTime - PopAt < 2000 And b.Y < 520 And b.X > 250 And b.X < 640 Then
				u(2) = 0 ' a ball the bumpers are playing with is not lost, even when it comes back to the same place every second
			ElseIf Abs(b.X - u(0)) + Abs(b.Y - u(1)) > 60 Then
				u(0) = b.X : u(1) = b.Y : u(2) = 0
			Else
				u(2) = u(2) + 1
			End If
			If b.Y > 2060 Or (b.X < 90 And b.Y < 290 And b.Z < 40 And u(2) >= 2) Then u(2) = 4 : u(5) = 1 : u(3) = b.X : u(4) = b.Y ' on the apron, or behind the back corner
			If u(2) >= 4 Then
				If Abs(b.X - u(3)) + Abs(b.Y - u(4)) < 250 Then u(5) = u(5) + 1 Else u(5) = 1
				u(2) = 0 : u(3) = b.X : u(4) = b.Y
				If BotMode <> "" Then Debug.Print "SEARCH " & Int(b.X) & "," & Int(b.Y) & "," & Int(b.Z) & " push " & u(5)
				If u(5) >= 2 Then
					Rescues = Rescues + 1 : u(5) = 0
					SaveNext = True : b.X = 527 : b.Y = 1985 : b.Z = 25 : b.VelX = 0 : b.VelY = 6 : b.VelZ = 0
				Else
					Searches = Searches + 1
					b.VelX = 14 * Sgn(437.5 - b.X) + 6 * Rnd - 3 : b.VelY = 5 * Rnd - 8 : b.VelZ = 6
				End If
			End If
			b.UserValue = u
		End If
	Next
End Sub

'---------------------------------------------------------------- lamps
Dim ArrowC(7), ShowK, ShowT, ShowN : ShowK = 0 : ShowT = 0 : ShowN = 0
Sub Show(k, t) : If ShowT > t Then Exit Sub
	If t >= 20 Then FlashShow IIf_(k = 4, 1, 0), t : LedShow IIf_(k = 4, 7, 1), t
	ShowK = k : ShowT = t : ShowN = 0
End Sub
Function Wants(k) ' one letter for every reason to shoot this shot
	Dim s : s = ""
	If FinOn > 0 Then
		If FinalWants(k) Then s = "F"
	ElseIf HardOn Then
		If k < 7 Then s = "R"
	Else
		If WarnT > 0 And k = 5 Then s = s & "W"
		If FundT > 0 And (k = 1 Or k = 5) Then s = s & "N"
		If ModeWants(k) Then s = s & "S"
		If TrainOn Then If (TrainBit(k) > 0 And (TrainBits And TrainBit(k)) = 0) Or (k = 3 And TrainBits = 15) Then s = s & "B"
		If RsiOn Then If k = 3 Or k = 2 Or k = 4 Then s = s & "M"
		If k = 3 And F(kLockLit) = 1 And Not TrainOn Then s = s & "L"
		If k = 5 And F(kLatLit) = 1 And Not AnyMB Then s = s & "C"
		If (k = 2 Or k = 4) And F(kCharge) = 1 And Not AnyMB Then s = s & "J"
		If (k = 2 Or k = 4) And F(kSwarmLit) = 1 And Not SwarmOn Then s = s & "D"
		If k = 7 And Not RsiOn Then s = s & "m"
		If (k = 1 Or k = 5 Or k = 3) And ModeN < 0 And F(kReady) = 0 And F(kFinal) = 0 And StagesAt(2) < 8 Then s = s & "r"
	End If
	Wants = s
End Function
Function WantCol(c)
	Select Case c
		Case "J" : WantCol = RGB(190, 110, 255)
		Case "F" : WantCol = RGB(255, 240, 200)
		Case "C" : WantCol = RGB(40, 220, 255)
		Case "R", "B", "W" : WantCol = RGB(255, 30, 20)
		Case "S" : WantCol = RGB(255, 176, 32)
		Case "M", "m" : WantCol = RGB(190, 110, 255)
		Case "N" : WantCol = RGB(90, 120, 255)
		Case "D", "L" : WantCol = RGB(255, 60, 40)
		Case Else : WantCol = RGB(60, 255, 110)
	End Select
End Function
Sub Lamp(l, v)
	Dim s : s = Abs(v <> 0) : If l.State <> s Then l.State = s
End Sub
Sub ArrowCol(i, c) : If ArrowC(i) <> c Then ArrowC(i) = c : ArrowL(i).Color = c : ArrowL(i).ColorFull = c
End Sub
Sub Lamps()
	Dim i, fl, s, n, c, r, lie
	fl = Abs((Int(GT * 1.2) Mod 2) = 0)
	If ShowT > 0 Then
		ShowT = ShowT - 1 : ShowN = ShowN + 1
		For i = 0 To AllN - 1
			Select Case ShowK
				Case 1 : Lamp AllL(i), ((AllY(i) + ShowN * 90) Mod 700) < 220
				Case 2 : Lamp AllL(i), ((AllY(i) + 90000 - ShowN * 110) Mod 700) < 220
				Case 3 : r = CLng(Sqr((AllX(i) - 437) ^ 2 + (AllY(i) - 620) ^ 2)) : Lamp AllL(i), ((r + 90000 - ShowN * 80) Mod 420) < 160
				Case 4 : Lamp AllL(i), (ShowN \ 2 + i) Mod 2
				Case 5 : Lamp AllL(i), ((AllX(i) + ShowN * 130) Mod 520) < 200
			End Select
		Next
		Exit Sub
	End If
	' in the treacherous turn every arrow lies; in the eval lab one of them does, now and then
	lie = -1 : If FinOn = 2 Then lie = Int(GT * 0.7) Mod 7
	If ModeN = 6 And LieK >= 0 Then lie = LieK
	For i = 0 To 7
		s = Wants(i) : n = Len(s)
		If ModeN = 6 And LieK >= 0 And i = ModeA Then n = 0
		If i = lie Then
			ArrowCol i, IIf_(FinOn = 2, RGB(60, 255, 110), RGB(255, 176, 32)) : Lamp ArrowL(i), fl
		ElseIf n = 0 Then
			ArrowCol i, RGB(40, 48, 70) : Lamp ArrowL(i), 0
		Else
			ArrowCol i, WantCol(Mid(s, 1 + (Int(GT * 0.6) Mod n), 1))
			Lamp ArrowL(i), IIf_(s = "m" Or s = "r", 1, IIf_(InStr("BFRW", Left(s, 1)) > 0, Abs((Int(GT * 2) + i) Mod 2), fl))
		End If
		If ModeN = i Or (ModeN < 0 And F(kNext) = i And F(kFinal) = 0) Then
			Lamp StageL(i), IIf_(ModeN = i, Abs(Int(GT * 2.4) Mod 2), fl)
		Else
			Lamp StageL(i), IIf_(F(kPlayed + i) = 2, 1, IIf_(F(kPlayed + i) = 1, Abs(Int(GT * 4) Mod 6 = 0), 0))
		End If
	Next
	For i = 0 To 2
		If Waiting Or (SkillT > 0 And Not SuperSkill) Then Lamp LaneL(i), Abs(i = Skill) * fl Else Lamp LaneL(i), LaneOn(i)
		Lamp DropLamp(i), IIf_(F(kLockLit) = 1, fl, Not DropDown(i))
		Lamp AgiL(i), F(kAgi + i)
	Next
	For i = 0 To 3 : Lamp DataL(i), F(kData + i) : Lamp MultL(i), Mult >= i + 2 : Lamp SeedL(i), IIf_(RsiOn, (Int(GT * 2) + i) Mod 2, F(kSeed) - (SeedNeed - 4) > i) : Next
	For i = 0 To 5
		Lamp CapL(i), IIf_(F(kCap) > i, 1, IIf_(F(kCap) = i And F(kCapN) > 0, fl, 0)) : Lamp AliL(i), IIf_(F(kAli) > i, 1, IIf_(F(kAli) = i And F(kAliN) > 0, fl, 0))
		MeterSet McapA(i), IIf_(F(kCap) > i, 1, 0) : MeterSet MaliA(i), IIf_(F(kAli) > i, 2, 0)
	Next
	Lamp L_doom, IIf_(Doom >= 60, Abs(Int(GT * 3) Mod 2), Doom >= 40)
	Lamp L_again, IIf_(SaverT > 0, fl, F(kExtra) > 0)
	Lamp L_outL, F(kRoll) + F(kGuard) : Lamp L_outR, F(kRoll) : Lamp L_inL, ComboT > 0 : Lamp L_inR, ComboT > 0
	Lamp L_dbl, IIf_(DblT > 0, fl, 0) : Lamp L_lock, IIf_(F(kLockLit) = 1, fl, F(kLocks) > 0) : Lamp L_box, IIf_(F(kLatLit) = 1, fl, 0)
	Lamp L_tStage, IIf_(ModeN < 0, F(kReady) Or F(kFinal) Or (F(kHard) = 1), 0) * fl : Lamp L_tExtra, Abs(F(kExLit) > 0) * fl : Lamp L_tPrompt, F(kPrompt) > 0 : Lamp L_tArcade, F(kVid)
End Sub
Dim McapA, MaliA, MeterWas : McapA = Array(Mcap0, Mcap1, Mcap2, Mcap3, Mcap4, Mcap5) : MaliA = Array(Mali0, Mali1, Mali2, Mali3, Mali4, Mali5)
Sub MeterSet(o, c)
	Dim m : m = "Led" & c : If o.Material <> m Then o.Material = m : o.BlendDisableLighting = IIf_(c = 0, 0.2, 2.2)
End Sub

'---------------------------------------------------------------- ten times a second
Dim HeldL, HeldR : HeldL = 0 : HeldR = 0
Sub GameTimer_Timer()
	If VoT > 0 Then VoT = VoT - 1
	If VoRest > 0 Then VoRest = VoRest - 1
	If VoWaitT > 0 Then
		VoWaitT = VoWaitT - 1
		If VoWaitT = 0 Then
			VoWait = ""
		ElseIf VoT = 0 And VoWait <> "" Then
			VoLine = VoWait : VoWait = "" : VoWaitT = 0 : Voice VoLine
		End If
	End If
	If VoSame > 0 Then VoSame = VoSame - 1
	If DuckT > 0 Then DuckT = DuckT - 1 : If DuckT = 0 And MusNow >= 0 Then MusicLevel 1
	MsgTick : LaneWatch : BallSearch : GateTick
	If LaneT > 0 Then
		LaneT = LaneT - 1
		If LaneT = 0 And Not LaneBall Is Nothing Then LaneBall.VelY = -52 : PlaySoundAt "plunger", Plunger : Set LaneBall = Nothing
	End If
	LatTick : ToyTick
	If TermT > 0 Then TermT = TermT - 1 : If TermT = 0 Then SaucerKick Terminal
	If LabT > 0 And Not VidOn Then LabT = LabT - 1 : If LabT = 0 Then SaucerKick Lab
	If PromptT > 0 Then PromptTick
	If DropResetT > 0 Then DropResetT = DropResetT - 1 Else DropResetT = -1
	If DropResetT = 0 Then DropsBack
	PocketTick
	If SeedRest > 0 Then SeedRest = SeedRest - 1
	If EntOn Then
		EntIdle = EntIdle + 1 : If EntIdle > 600 Then EntPick
	ElseIf MatOn Then
		MatTick
	ElseIf Not InGame Then
		AttractTick
	End If
	If VidOn Then Exit Sub ' the lab draws for itself
	If Not InGame Then Draw : Exit Sub
	If BonOn Then BonTick : Draw : Exit Sub
	If HeldL > 0 Then HeldL = HeldL + 1
	If HeldR > 0 Then HeldR = HeldR + 1
	If (HeldL > 35 Or HeldR > 35) And Not Waiting And Not AnyMB And Not LatOn And Not LoopOn Then
		StatT = StatT + 1 : StatPage = 1 + StatT \ 22
	Else
		StatT = 0 : StatPage = 0
	End If
	If SaverT > 0 And Not Waiting And MbQ = 0 And TermT = 0 And LabT = 0 Then SaverT = SaverT - 1 : If SaverT = 0 Then GraceT = 20 ' the lamp is out, the save holds two seconds more
	If GraceT > 0 Then GraceT = GraceT - 1
	If ComboT > 0 Then ComboT = ComboT - 1
	If SkillT > 0 Then SkillT = SkillT - 1
	If DblT > 0 And Not Waiting Then DblT = DblT - 1
	If Not Waiting And SkillT <= 1 And Not OrbitGate.IsDropped Then OrbitGate.IsDropped = True
	If TiltN > 0 Then TiltN = TiltN - 0.04
	If MbQ > 0 Then
		MbT = MbT - 1
		If MbT <= 0 Then MbQ = MbQ - 1 : MbT = 14 : NewBall True
	ElseIf BIP = 1 And AnyMB And TermT = 0 And LabT = 0 Then
		EndMultiballs
	End If
	If HardOn And TermT = 0 And HardT > 0 Then
		HardT = HardT - 1 : If HardT = 0 Then HardOn = False : SaverT = 0 : Say "hard", "IT LEVELS OFF", Num(HardSum), 25, 4 : MbMusic : CheckFinal
	End If
	If FinOn = 1 And SaverT < 5 And F(kFBits) < 127 Then SaverT = 5 ' the machine plays with you
	ModeTick : SwarmTick : WarnTick : LoopTick : RaceTick : ClipTick : PickGI : Lamps : Draw
End Sub

'---------------------------------------------------------------- keys
Sub Table1_KeyDown(ByVal keycode)
	If keycode = PlungerKey Then
		If EntOn Then EntPick Else Plunger.PullBack : PlaySoundAt "plungerpull", Plunger
	End If
	If keycode = StartGameKey Then PressStart
	If keycode = LeftFlipperKey Then FlipL True
	If keycode = RightFlipperKey Then FlipR True
	If keycode = LeftTiltKey Then Nudge 90, 2 : Bump
	If keycode = RightTiltKey Then Nudge 270, 2 : Bump
	If keycode = CenterTiltKey Then Nudge 0, 2 : Bump
	If keycode = MechanicalTilt Then DoTilt
End Sub
Sub PressStart()
	If EntOn Then
		EntPick
	ElseIf VidOn Then
		GameStartKey
	ElseIf InGame Then
		AddPlayer
	ElseIf BIP <= 0 Then
		MatOn = False : StartGame
	End If
End Sub
Sub Table1_KeyUp(ByVal keycode)
	If keycode = PlungerKey Then Plunger.Fire : PlaySoundAt "plunger", Plunger
	If keycode = LeftFlipperKey Then FlipL False
	If keycode = RightFlipperKey Then FlipR False
End Sub
Sub FlipL(d)
	If d Then
		HeldL = 1
		If EntOn Then EntMove -1 : Exit Sub
		If VidOn Then GameKey -1 : Exit Sub
		LatFlip True, True
		If InGame And Not Tilted And Not BonOn Then LeftFlipper.RotateToEnd : PlaySoundAt "fx_flipperup", LeftFlipper : RotateLanes -1
	Else
		HeldL = 0 : LatFlip True, False : LeftFlipper.RotateToStart : If InGame Then PlaySoundAt "fx_flipperdown", LeftFlipper
	End If
End Sub
Sub FlipR(d)
	If d Then
		HeldR = 1
		If EntOn Then EntMove 1 : Exit Sub
		If VidOn Then GameKey 1 : Exit Sub
		LatFlip False, True
		If InGame And Not Tilted And Not BonOn Then RightFlipper.RotateToEnd : UpFlipper.RotateToEnd : PlaySoundAt "fx_flipperup", RightFlipper : RotateLanes 1
	Else
		HeldR = 0 : LatFlip False, False : RightFlipper.RotateToStart : UpFlipper.RotateToStart : If InGame Then PlaySoundAt "fx_flipperdown", RightFlipper
	End If
End Sub
Sub Bump()
	If Not InGame Or Tilted Or Waiting Or BonOn Or VidOn Or LatOn Then Exit Sub
	TiltN = TiltN + 1
	If TiltN > 4 Then
		DoTilt
	ElseIf TiltN > 2 Then
		Say "tilt", "I FELT THAT", "", 15, 5 : Sfx "whoops", 0.6
	End If
End Sub
Sub DoTilt()
	If Not InGame Or Tilted Or BonOn Then Exit Sub
	Tilted = True : SaverT = 0 : MbQ = 0 : HoldMult = False : LeftFlipper.RotateToStart : RightFlipper.RotateToStart : UpFlipper.RotateToStart : LoopStop
	MsgClear : Say "tilt", "TILT", "INCIDENT LOGGED", 40, 9 : SetGI 14 : VoiceStop : Music -1 : LampsOff : Cnt 23
End Sub
Sub LampsOff() : Dim i : For i = 0 To AllN - 1 : AllL(i).State = 0 : Next
End Sub

'---------------------------------------------------------------- slingshots
Dim RStep, LStep
Sub RightSlingShot_Slingshot
	PlaySoundAt "right_slingshot", RightFlipper : AddScore 1010
	RSling.Visible = 0 : RSling1.Visible = 1 : Sling1.RotX = 20 : RStep = 0 : RightSlingShot.TimerEnabled = 1 : gi1.State = 0 : gi2.State = 0
End Sub
Sub RightSlingShot_Timer
	Select Case RStep
		Case 3 : RSling1.Visible = 0 : RSling2.Visible = 1 : Sling1.RotX = 10
		Case 4 : RSling2.Visible = 0 : RSling.Visible = 1 : Sling1.RotX = 0 : RightSlingShot.TimerEnabled = 0 : gi1.State = 1 : gi2.State = 1
	End Select
	RStep = RStep + 1
End Sub
Sub LeftSlingShot_Slingshot
	PlaySoundAt "left_slingshot", LeftFlipper : AddScore 1010
	LSling.Visible = 0 : LSling1.Visible = 1 : Sling2.RotX = 20 : LStep = 0 : LeftSlingShot.TimerEnabled = 1 : gi3.State = 0 : gi4.State = 0
End Sub
Sub LeftSlingShot_Timer
	Select Case LStep
		Case 3 : LSling1.Visible = 0 : LSling2.Visible = 1 : Sling2.RotX = 10
		Case 4 : LSling2.Visible = 0 : LSling.Visible = 1 : Sling2.RotX = 0 : LeftSlingShot.TimerEnabled = 0 : gi3.State = 1 : gi4.State = 1
	End Select
	LStep = LStep + 1
End Sub
