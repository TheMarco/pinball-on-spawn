
'==== Test robot: only wakes up when the player is started with -c1 bot ====
' -c2 pro [-c3 scene] [-c4 aim error in degrees] : aims real shots at whatever the rules want
' -c2 play  : plays whole games            -c2 shots -c3 L|R|U -c4 speed -c5 step : fires balls from a flipper along a fan of angles
Dim BotMode, BotT, BotL, BotR, BotN, BotAng, BotV, BotLog, BotStuck, BotX, BotY
Dim BotC(63), BotNames
BotNames = Split("orbL rampL loopL rampC loopR rampR orbR target bank lanes3 pop outlane drain saved stage done broke funded rampLin rampRin endL endR spin tilt flips terminal lab seed rampCin initials match magnet guard xball skill prompt stack super jackpot rsi swarm hard final won video gamewin drop drops3 train lock lat latjack capup aliup warn incident lap loopmode out flight endC hold x x", " ")
BotMode = ""
Sub Cnt(i) : BotC(i) = BotC(i) + 1 : If BotMode = "shots" Then BotLog = BotLog & BotNames(i) & " "
End Sub
Dim BotVMax, BotVSum, BotVN, BotTopY : BotVMax = 0 : BotVSum = 0 : BotVN = 0
Dim BotTot(63)
Sub BotReport() : BotCount "REPORT", True : End Sub
Sub BotCount(w, fin)
	Dim i, s : s = ""
	For i = 0 To 63 : If BotC(i) > 0 Then s = s & BotNames(i) & "=" & BotC(i) & " "
	If fin Then BotC(i) = 0
	Next
	Debug.Print "BOT " & w & " t=" & Int(BotT / 100) & " score=" & Num(P(0, kScore)) & IIf_(Players > 1, " / " & Num(P(1, kScore)) & " / " & Num(P(2, kScore)) & " / " & Num(P(3, kScore)), "") & " | " & s & " searches=" & Searches & " rescues=" & Rescues & " flipspeed avg=" & Int(BotVSum / (BotVN + 0.001)) & " max=" & Int(BotVMax)
	If fin Then BotT = 0
End Sub
Dim BotScene, BotBeat : BotBeat = 0 : BotScene = ""
Sub BotInit()
	BotMode = GetCustomParam(2) : BotT = 0 : BotN = 0 : BotL = 0 : BotR = 0 : BotStuck = 0 : BotLog = ""
	BotTimer.Enabled = True
	Debug.Print "BOT start " & BotMode
End Sub
Sub BotTimer_Timer()
	Dim b, x
	BotT = BotT + 1
	If BotL > 0 Then BotL = BotL - 1 : If BotL = 0 Then FlipL False
	If BotR > 0 Then BotR = BotR - 1 : If BotR = 0 Then FlipR False
	BotBeat = BotBeat + 1
	If BotBeat Mod 14000 = 0 And BotMode <> "shots" Then BotCount "COUNT", False
	If BotBeat Mod 3000 = 0 And BotMode <> "shots" Then
		Dim bs, bb : bs = ""
		For Each bb In GetBalls : bs = bs & Int(bb.X) & "," & Int(bb.Y) & "," & Int(bb.Z) & " v" & Int(Abs(bb.VelX) + Abs(bb.VelY)) & " | " : Next
		Debug.Print "BEAT " & BotBeat \ 100 & " ball=" & BallNo & " BIP=" & BIP & " mode=" & ModeN & " mb=" & Abs(TrainOn) & Abs(RsiOn) & Abs(SwarmOn) & Abs(HardOn) & FinOn & " loop=" & Abs(LoopOn) & " wait=" & Waiting & " q=" & AutoQ & "/" & MbQ & " ride=" & Riding & " core=" & CoreHeld & " lat=" & Abs(LatOn) & " term=" & TermT & " lab=" & LabT & " cap=" & F(kCap) & " ali=" & F(kAli) & " seen=" & StagesAt(1) & " done=" & StagesAt(2) & " score=" & Num(F(kScore)) & " balls: " & bs
	End If
	If InGame And BotScene = "" Then BotScene = GetCustomParam(3) & "." : BotSetup GetCustomParam(3)
	If EntOn And BotBeat Mod 40 = 0 Then EntMove Int(Rnd * 9) - 4 : EntPick
	If VidOn Then BotGame
	If LatOn Then BotBox
	x = PlayBalls
	If BotMode = "shots" Then BotShots x : Exit Sub
	If BotMode = "probe" Then
		If Not InGame Then PressStart : Exit Sub
		If UBound(x) < 0 Then Exit Sub
		SaverT = 0 : Waiting = False
		If BotT Mod 300 = 0 Then
			If BotN > 0 Then Debug.Print "PROBE " & BotX & "," & BotY & " -> " & Int(x(0).X) & "," & Int(x(0).Y) & "," & Int(x(0).Z) & " v=" & Int(Abs(x(0).VelX) + Abs(x(0).VelY))
			BotX = CInt(GetCustomParam(3)) + (BotN Mod 7) * CInt(GetCustomParam(5)) : BotY = CInt(GetCustomParam(4)) + (BotN \ 7) * CInt(GetCustomParam(6)) : BotN = BotN + 1
			x(0).X = BotX : x(0).Y = BotY : x(0).Z = 25 : x(0).VelX = 0 : x(0).VelY = 0 : x(0).VelZ = 0
		End If
		Exit Sub
	End If
	If BotL = 8 Or BotR = 8 Then
		For Each b In x
			If b.VelY < -15 And b.Y > 1300 Then BotV = Sqr(b.VelX ^ 2 + b.VelY ^ 2) : BotVSum = BotVSum + BotV : BotVN = BotVN + 1 : If BotV > BotVMax Then BotVMax = BotV
		Next
	End If
	If Not InGame Then
		If BotT Mod 200 = 0 And Not EntOn And Not MatOn Then BotReport : PressStart : BotScene = ""
		Exit Sub
	End If
	If Waiting And BotT Mod 300 = 0 Then
		For Each b In x
			If b.X > 860 And b.Y > 1700 Then b.VelY = -(44 + Rnd * 14)
		Next
	End If
	For Each b In x
		If b.Z < 60 And b.VelY > -1 And b.Y > 1765 And b.Y < 1850 Then
			If b.X > 330 And b.X < 400 + Rnd * 30 And BotL = 0 Then FlipL True : Cnt 24 : BotL = 18
			If b.X < 544 And b.X > 474 - Rnd * 30 And BotR = 0 Then FlipR True : Cnt 24 : BotR = 18
		End If
		If b.Z < 60 And b.X > 720 And b.X < 790 And b.Y > 1262 And b.Y < 1320 And b.VelY > 0 And BotR = 0 Then FlipR True : Cnt 24 : BotR = 18 ' the upper flipper
	Next
	If LoopOn And LoopLaps >= 4 + Int(Rnd * 4) And BotL = 0 And BotR = 0 Then FlipL True : FlipR True : BotL = 12 : BotR = 12 : HeldL = 2 : HeldR = 2 : LoopTick
	If BotMode = "pro" Then BotAim x
	If UBound(x) >= 0 Then
		If Abs(x(0).X - BotX) + Abs(x(0).Y - BotY) < 0.6 Then BotStuck = BotStuck + 1 Else BotStuck = 0
		BotX = x(0).X : BotY = x(0).Y
		If BotStuck = 900 And Not Waiting And Not VidOn And Not BonOn And TermT = 0 And LabT = 0 And Not LatOn Then Debug.Print "BOT STUCK at " & Int(BotX) & "," & Int(BotY) & "," & Int(x(0).Z) : x(0).VelX = 6 : x(0).VelY = -8 : BotStuck = 0
		For Each b In x
			If b.Z < -60 Or b.X < -20 Or b.X > 980 Or b.Y < -20 Then Debug.Print "BOT ESCAPED " & Int(b.X) & "," & Int(b.Y) & "," & Int(b.Z) : b.X = 437 : b.Y = 1300 : b.Z = 25 : b.VelX = 0 : b.VelY = 0 : b.VelZ = 0
		Next
	End If
End Sub

Function PlayBalls() ' every ball in play: not the seed, not one on a rail, not the small one
	Dim b, a(9), n, r : n = 0
	For Each b In GetBalls
		If Not Off(b) And n < 10 Then Set a(n) = b : n = n + 1
	Next
	If n = 0 Then PlayBalls = Array() : Exit Function
	ReDim r(n - 1) : Dim i : For i = 0 To n - 1 : Set r(i) = a(i) : Next
	PlayBalls = r
End Function
' every 5 seconds, or sooner when the last one is back: one ball from a flipper tip at a set angle and speed
Sub BotShots(x)
	Dim a, sp, u
	If Not InGame Then
		If BotT > 5 Then StartGame
		Exit Sub
	End If
	If UBound(x) < 0 Then Exit Sub
	u = (GetCustomParam(3) = "U")
	SaverT = 0 : AutoQ = 0 : ModeN = -1 : SetF kReady, 0 : SetF kNeed, 9 : SetF kLockLit, 0 : SetF kLatLit, 0 : SetF kLatN, 0 : SetF kSeed, 0 : SetF kVid, 0 : SetF kPrompt, 0 : SetF kSwarmLit, 0 : SetF kPops, 0
	If GetCustomParam(6) = "loop" Then SetF kCharge, 1 Else SetF kCharge, 0 : If LoopOn Then LoopStop
	If BotN > 80 Then Exit Sub
	If BotTopY > x(0).Y Then BotTopY = x(0).Y
	If GetCustomParam(6) = "loop" And LoopOn And BotT Mod 5 = 0 Then Debug.Print "TRACE " & BotT & " " & Int(x(0).X) & "," & Int(x(0).Y) & " v=" & Int(x(0).VelX) & "," & Int(x(0).VelY)
	If BotT Mod 400 = 0 Or (BotLog <> "" And x(0).Y > 1500 And x(0).VelY > 0 And BotT > 60) Or (x(0).Y > 1600 And BotT Mod 400 > 60) Or (u And x(0).Y > 1420 And BotT Mod 400 > 40) Then
		If BotN > 0 Then Debug.Print "SHOT " & BotAng & " seed=" & Int(SeedBall.X) & "," & Int(SeedBall.Y) & "," & Int(SeedBall.Z) & " top=" & Int(BotTopY) & " at=" & Int(x(0).X) & "," & Int(x(0).Y) & " v=" & Int(Abs(x(0).VelX)+Abs(x(0).VelY)) & " t=" & BotT & " : " & BotLog
		BotT = 0 : sp = CDbl(GetCustomParam(4)) : BotAng = CDbl("0" & GetCustomParam(7)) * -1 - 46 * Abs(GetCustomParam(7) = "") + BotN * CDbl(GetCustomParam(5))
		Select Case GetCustomParam(3)
			Case "L" : x(0).X = 385 : x(0).Y = 1740
			Case "U" : BotAng = -62 + BotN : x(0).X = 742 : x(0).Y = 1296
			Case Else : x(0).X = 489 : x(0).Y = 1740
		End Select
		If BotN = 0 Then DropsDown
		x(0).Z = 25 : a = BotAng * 3.14159 / 180
		x(0).VelX = sp * Sin(a) : x(0).VelY = -sp * Cos(a) : x(0).VelZ = 0
		BotN = BotN + 1 : BotLog = "" : BotTopY = 9999 : Waiting = False
	End If
End Sub

' puts the game in the state a scene needs
Sub BotSetup(c)
	Dim i
	If Left(c, 5) = "stage" Then SetF kNext, CInt(Mid(c, 6)) - 1
	Select Case c
		Case "4p" : AddPlayer : AddPlayer : AddPlayer
		Case "hard" : SetF kHard, 1 : SetF kReady, 0 : SetF kNeed, 99
		Case "final", "turn"
			For i = 0 To 7 : SetF kPlayed + i, 1 : Next
			SetF kPlayed, 2 : SetF kTrains, 1 : SetF kRsis, 1 : SetF kLats, 1 : SetF kReady, 0 : SetF kCap, 6 : SetF kAli, IIf_(c = "final", 5, 2) : CheckFinal
		Case "stack" : DropsDown : SetF kLockLit, 1 : SetF kLocks, 1 : SetF kSeed, 3 : SetF kPops, 39 : SetF kReady, 0 : SetF kNeed, 99 : CoreRestore
		Case "lat" : SetF kLatLit, 1 : SetF kReady, 0 : SetF kNeed, 99
		Case "box" : LatStart -1 ' the box mode at once, for pictures: the big ball stays in play
		Case "loop" : SetF kCharge, 1 : SetF kReady, 0 : SetF kNeed, 99
		Case "warn" : SetF kCap, 4 : SetF kAli, 1 : CheckWarn
		Case "xgame0", "xgame1", "xgame2", "xgame3", "xgame4", "xgame5" : BotScene = Mid(c, 2) : Waiting = False : VidStart
		Case "game0", "game1", "game2", "game3", "game4", "game5", "video" : SetF kVid, 1 : SetF kReady, 0 : SetF kNeed, 99
		Case "prompts" : SetF kPrompt, 9 : SetF kReady, 0 : SetF kNeed, 99
		Case "end" : BallNo = 3 : SetF kScore, 249900000 : SetF kReady, 0 : SetF kNeed, 99 : BotMode = "play"
		Case "tilt" : TiltN = 9 : Waiting = False : Bump
		Case "status" : HeldL = 40 : Waiting = False
	End Select
End Sub
Dim BotGmT : BotGmT = 0
Sub BotTap(d) : If d < 0 Then FlipL True : FlipL False Else FlipR True : FlipR False
End Sub
Sub BotHold(d) : HeldL = Abs(d < 0) : HeldR = Abs(d > 0) : End Sub
Sub BotGame() ' plays the lab's games, not perfectly
	Dim r
	BotGmT = BotGmT + 1 : If GmEnd > 0 Then BotHold 0 : Exit Sub
	If Gm = -1 Then
		If GmT > 60 Then GamePick
	ElseIf GmT > 38 Then
		Select Case Gm
			Case 0 : BotHold IIf_(Abs(GdMin(GdV) - GdX) < 3, 0, Sgn(GdMin(GdV) - GdX + GdVel * -8))
			Case 1
				If BotGmT Mod 12 = 0 Then
					r = Array(0, 0.25, 0.5, 1, 2, 4, 8)(ClipL)
					If ClipN + r * 30 > 1000 - ClipL * 2 Then BotTap 1 Else If ClipL < 5 And ClipN < 700 Then BotTap -1
				End If
			Case 2 : If ImShow = 0 And ImT < 100 Then BotTap IIf_(Rnd < 0.75, ImSide * 2 - 1, 1 - ImSide * 2)
			Case 3 : BotHold IIf_(GmT < 60, -1, IIf_(BotGmT Mod 90 < 62, 1, 0))
			Case 4
				If BotGmT Mod 9 = 0 And CapShow = 0 Then
					If CapSel(CapCur) <> CapIs(CapT(CapCur)) And Rnd < 0.93 Then
						BotTap 1
					ElseIf CapCur = 7 Then
						GameStartKey
					Else
						BotTap -1
					End If
				End If
			Case 5 : If TokShow = 0 And TokOrd(TokPos) = 0 And Rnd < 0.25 Then BotTap 1
		End Select
	End If
End Sub
Dim BotBF : BotBF = 0
Sub BotBox() ' the two small flippers in the black box
	If BotBF > 0 Then BotBF = BotBF - 1 : If BotBF = 0 Then LatFlip True, False : LatFlip False, False
	If LatBall Is Nothing Or BotBF > 0 Then Exit Sub
	If LatBall.Y > BFlipL.Y - 16 And LatBall.Y < BFlipL.Y + 8 And Abs(LatBall.X - 437) < 52 And LatBall.VelY > 0 Then
		If LatBall.X < 437 Then LatFlip True, True Else LatFlip False, True
		BotBF = 14
	End If
End Sub
Dim BotShotT, BotAngs, BotAngU : BotShotT = 0
BotAngs = Array(-21, -14, -7, 4, 13.5, 20.5, 27.5, 0) ' from the left flipper's tip, as found with tools/fan.sh
BotAngU = Array(0, 0, 0, -42, -22, -6.5, 10.5, 0) ' from the upper flipper's tip: middle ramp, right loop, right ramp, right orbit
Sub BotAim(x) ' a ball that comes down to the flippers is shot from a flipper's tip at a wanted shot
	Dim b, k, n, w(7), a, e
	If BotShotT > 0 Then BotShotT = BotShotT - 1 : Exit Sub
	If Tilted Or BonOn Or Waiting Then Exit Sub
	e = CDbl("0" & GetCustomParam(4))
	For Each b In x
		If b.Y > 1690 And b.Y < 1860 And b.X > 290 And b.X < 590 And b.VelY > 0 And b.Z < 60 Then
			If Wants(7) <> "" And Rnd < 0.4 Then ' the seed is a shot from the right flipper
				a = (-42 + Gauss * e) * 3.14159 / 180
				b.X = 489 : b.Y = 1740 : b.Z = 25 : b.VelZ = 0 : b.VelX = 44 * Sin(a) : b.VelY = -44 * Cos(a) : BotShotT = 45 : Cnt 24
				Exit Sub
			End If
			n = 0
			For k = 0 To 6 : If Wants(k) <> "" Then w(n) = k : n = n + 1
			Next
			a = Empty
			If n = 0 Or Rnd < 0.18 Then a = BotAngs(Int(Rnd * 7)) + 4 * Rnd - 2
			If IsEmpty(a) Then a = BotAngs(w(Int(Rnd * n)))
			a = (a + Gauss * e) * 3.14159 / 180
			b.X = 385 : b.Y = 1740 : b.Z = 25 : b.VelZ = 0 : b.VelX = 44 * Sin(a) : b.VelY = -44 * Cos(a) : BotShotT = 45 : Cnt 24
			Exit Sub
		End If
		' on the upper flipper: the right ramp, the right loop, the middle ramp or the right orbit
		If b.Z < 60 And b.X > 700 And b.X < 800 And b.Y > 1240 And b.Y < 1320 And b.VelY > 0 Then
			n = 0
			For k = 3 To 6 : If Wants(k) <> "" Then w(n) = k : n = n + 1
			Next
			If n > 0 Then
				a = (BotAngU(w(Int(Rnd * n))) + Gauss * e) * 3.14159 / 180
				b.X = 742 : b.Y = 1296 : b.Z = 25 : b.VelZ = 0 : b.VelX = 44 * Sin(a) : b.VelY = -44 * Cos(a) : BotShotT = 45 : Cnt 24
				Exit Sub
			End If
		End If
	Next
End Sub
Function Gauss() ' roughly a bell curve, one wide
	Gauss = (Rnd + Rnd + Rnd + Rnd - 2) * 1.73
End Function
