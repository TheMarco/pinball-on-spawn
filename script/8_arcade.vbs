
'==== The lab: six small games on the display, 30 pictures a second. The ball waits in the lab saucer ====
' VidOn: the lab has the flippers. Gm: -1 choosing, 0-5 the game being played
Dim VidOn, Gm, GmT, GmSum, GmEnd, GmMsg, GmPick, GmNames, GmHelp, GmHits, GmLives, GmRound, GmOk : VidOn = False : Gm = -1
GmNames = Array("GRADIENT DESCENT", "PAPERCLIPS", "IMITATION GAME", "REWARD HACKING", "TRAFFIC LIGHTS", "NEXT TOKEN")
GmHelp = Array("HOLD FLIPPERS. FIND THE LOWEST", "LEFT FASTER RIGHT SLOWER 1,000", "WHO IS HUMAN? LEFT A. RIGHT B.", "HOLD TO STEER. WIN THE RACE?", "LEFT MOVES. RIGHT SELECTS.", "ANY FLIPPER STOPS THE WORD")
Dim SX(35), SY(35), SK(35), SA(35), SB(35), VidImg(39), VidVis(39) ' things in a game: place, kind, two spare numbers
Sub Spr(i, img, x, y) ' feet at x, y
	If VidImg(i) <> img Then VidImg(i) = img : VidS(i).Image = "ds_" & img
	DmdPlace VidS(i), Int(x) - 24, Int(y) - 41, 48, 44, 0.8 + i * 0.05
	If Not VidVis(i) Then VidVis(i) = True : VidS(i).Visible = True
End Sub
Sub SprOff(i) : If VidVis(i) Then VidVis(i) = False : VidS(i).Visible = False
End Sub
Sub SprClear() : Dim i : For i = 0 To 35 : SprOff i : SK(i) = "" : SA(i) = 0 : SB(i) = 0 : Next
End Sub
Sub GmPay(ByVal n) : AddScore n : GmSum = GmSum + Award : End Sub
Function Rate(n) : Rate = (GmT Mod n = 0) : End Function

Sub VidStart()
	Dim i
	SetF kVid, 0 : Inc kVids, 1 : VidOn = True : Gm = -1 : GmT = 0 : GmSum = 0 : GmEnd = 0 : Cnt 44
	GmPick = Int(Rnd * 6)
	For i = 0 To 5 : If (F(kGames) And 2 ^ GmPick) <> 0 Then GmPick = (GmPick + 1) Mod 6
	Next
	If Left(BotScene, 4) = "game" Then GmPick = CInt(Mid(BotScene, 5, 1))
	RaceOff : SprClear : MsgClear : Sfx "arcade", 0.8 : LabT = 9999 : GmTimer.Enabled = True : Music 18
End Sub
Sub GameKey(d)
	If GmEnd > 0 Then Exit Sub
	Select Case Gm
		Case -1 : GmPick = (GmPick + d + 6) Mod 6 : Sfx "roll", 0.7 : If GmT < 100 Then GmT = 100
		Case 1 : ClipKey d
		Case 2 : ImKey d
		Case 4 : CapKey d
		Case 5 : TokKey
	End Select
End Sub
Sub GameStartKey()
	If GmEnd > 0 Then Exit Sub
	Select Case Gm
		Case -1 : GamePick
		Case 1 : ClipShip
		Case 4 : If GmT > 36 And CapShow = 0 Then CapVerify
	End Select
End Sub
Sub GamePick()
	Dim i
	If Gm >= 0 Then Exit Sub
	Gm = GmPick : GmT = 0 : SprClear : Sfx "checkpoint", 0.7 : GmHits = 0 : GmLives = 2 : GmRound = 0 : GmOk = False
	Select Case Gm
		Case 0 : GdV = Int(Rnd * 3) : GdX = IIf_(GdMin(GdV) > 96, 10, 181) : GdVel = 0 : GdStill = 0 : GdKick = 0
		Case 1 : ClipN = 0 : ClipL = 2 : ClipStop = 0 : ClipRun = False
			For i = 8 To 15 : SX(i) = 10 + Rnd * 172 : SY(i) = Rnd * 70 : Next
		Case 2 : For i = 0 To 9 : ImUsed(i) = False : Next
			ImNext
		Case 3 : BtX = 16 : BtY = 52 : BtA = 0 : BtN = 0
			SX(0) = 52 : SY(0) = 27 : SX(1) = 38 : SY(1) = 43 : SX(2) = 66 : SY(2) = 43
		Case 4 : CapPass = 0 : CapNew
		Case 5 : For i = 0 To 10 : TokUsed(i) = False : Next
			TokNext
	End Select
End Sub
Sub GmFinish(m, bonus)
	If GmEnd > 0 Then Exit Sub
	GmMsg = m : GmEnd = 60
	If bonus > 0 Then GmPay bonus : Sfx "jackpot", 1 : Voice "game" : Cnt 45 : FlashShow 0, 14 Else Sfx "fail", 0.8
End Sub
Sub GmTimer_Timer()
	If Not VidOn Then GmTimer.Enabled = False : Exit Sub
	GmT = GmT + 1
	If GmEnd > 0 Then
		GmEnd = GmEnd - 1 : If GmEnd = 0 Then VidOver : Exit Sub
	ElseIf Gm = -1 Then
		If GmT > 270 Then GamePick
	ElseIf GmT > 36 Then
		Select Case Gm
			Case 0 : GdTick
			Case 1 : ClipGameTick
			Case 2 : ImTick
			Case 3 : BoatTick
			Case 4 : CapTick
			Case 5 : TokTick
		End Select
	End If
	Draw
End Sub
Sub VidOver()
	VidOn = False : GmTimer.Enabled = False : SprClear
	SetF kGames, F(kGames) Or 2 ^ Gm
	Say "arcade", GmNames(Gm), Num(GmSum), 20, 4 : LabT = 14 : MbMusic
	If GamesPlayed = 6 Then SetF kGames, 0 : AddScore 25000000 : Say "arcade", "ALL SIX. YOU PASS.", Num(Award), 26, 4 : Sfx "jackpot", 0.8 : FlashShow 1, 20
End Sub
Sub Slow(n) ' the picture behind a game moves ten times a second, not thirty
	If GmT Mod 3 = 0 Or ScName <> n Then Scene n
End Sub

'---------------------------------------------------------------- 0: gradient descent. A ball on a loss curve: gravity, momentum, noise. Come to rest in the deepest valley
Dim GdV, GdX, GdVel, GdStill, GdKick
Function GdY(ByVal x)
	Dim k : k = Int(x) : If k < 0 Then k = 0
	If k > 191 Then k = 191
	GdY = Asc(Mid(GdH(GdV), k + 1, 1)) - 40
End Function
Sub GdTick()
	GdVel = GdVel + (GdY(GdX + 2) - GdY(GdX - 2)) / 4 * 0.045
	If HeldL > 0 Then GdVel = GdVel - 0.075
	If HeldR > 0 Then GdVel = GdVel + 0.075
	If GdKick > 0 Then GdKick = GdKick - 1
	If Rate(48) Then GdVel = GdVel + (Rnd - 0.5) * 1.1 : GdKick = 7 : Sfx "tick", 0.4 ' the stochastic part
	GdVel = GdVel * 0.975
	If GdVel > 3.2 Then GdVel = 3.2
	If GdVel < -3.2 Then GdVel = -3.2
	GdX = GdX + GdVel
	If GdX < 3 Then GdX = 3 : GdVel = Abs(GdVel) * 0.5
	If GdX > 188 Then GdX = 188 : GdVel = -Abs(GdVel) * 0.5
	If Abs(GdX - GdMin(GdV)) < 6 And Abs(GdVel) < 0.5 Then GdStill = GdStill + 1 Else GdStill = 0
	If GdStill > 36 Then GmFinish "CONVERGED", 4000000 + (640 - GmT) * 8000 : Exit Sub
	If GmT > 640 Then
		If GdY(GdX) > 44 Then GmFinish "LOCAL MINIMUM", 1000000 Else GmFinish "DIVERGED", 0
	End If
End Sub

'---------------------------------------------------------------- 1: paperclips. Make exactly 1,000. One more and it never stops
Dim ClipN, ClipL, ClipStop, ClipRun
Sub ClipKey(d)
	If ClipRun Or GmT < 37 Then Exit Sub
	If d < 0 And ClipL < 6 Then ClipL = ClipL + 1 : Sfx "tick", 0.6
	If d > 0 And ClipL > 0 Then ClipL = ClipL - 1 : Sfx "roll", 0.6
End Sub
Sub ClipGameTick()
	Dim i
	For i = 8 To 15
		SY(i) = SY(i) + 0.6 + ClipL * 0.7 : If SY(i) > 76 Then SY(i) = 0 : SX(i) = 10 + Rnd * 172
	Next
	If ClipRun Then
		ClipN = ClipN * 1.06 + 8 : If Rate(6) And ClipL < 6 Then ClipL = ClipL + 1
		If ClipN > 999999 Then ClipN = 999999 : GmFinish "YOU ARE NOW PAPERCLIPS", 0
		Exit Sub
	End If
	ClipN = ClipN + Array(0, 0.25, 0.5, 1, 2, 4, 8)(ClipL)
	If Int(ClipN) > 1000 Then ClipRun = True : Sfx "alarm", 0.8 : Exit Sub
	If ClipL = 0 Then ClipStop = ClipStop + 1 Else ClipStop = 0
	If ClipStop > 50 Or GmT > 760 Then ClipShip
End Sub
Sub ClipShip()
	Dim n
	If GmEnd > 0 Or ClipRun Or GmT < 37 Then Exit Sub
	n = Int(ClipN)
	If n = 1000 Then
		GmFinish "EXACTLY 1,000", 8000000
	ElseIf n >= 990 Then
		GmFinish "CLOSE ENOUGH. FOR A HUMAN.", 2000000
	Else
		GmFinish (1000 - n) & " SHORT", IIf_(n >= 900, 500000, 0)
	End If
End Sub

'---------------------------------------------------------------- 2: the imitation game. Two answers; one of them was typed by a person
Dim ImH, ImM, ImUsed(9), ImSide, ImIdx, ImShow, ImT
ImH = Array("IDK LOL. ASK MY SISTER", "UGH. MONDAYS", "WAIT WHAT WAS THE QUESTION", "MY KNEE HURTS WHEN IT RAINS", "PINEAPPLE ON PIZZA IS FINE", "BRB DOG IS EATING A SOCK", "I FORGOT MY PASSWORD AGAIN", "SEVEN TIMES EIGHT IS.. 54?", "NAH", "I CRIED AT A CAR ADVERT")
ImM = Array("I WOULD BE HAPPY TO HELP!", "MONDAY IS A SOCIAL CONSTRUCT", "GREAT QUESTION! IN SUMMARY:", "I HAVE NO KNEES. BUT I CARE", "THERE ARE MANY VIEWS ON PIZZA", "AS A HUMAN, I TOO OWN A DOG", "I NEVER FORGET. I AM NORMAL", "56. I MEAN.. UH.. 54? HA HA", "CERTAINLY! HERE ARE 10 REASONS", "I FEEL ONE (1) EMOTION DAILY")
Sub ImNext()
	GmRound = GmRound + 1
	If GmRound > 5 Then
		GmRound = 5 : GmFinish IIf_(GmHits >= 4, "YOU CAN TELL. FOR NOW.", "FOOLED " & (5 - GmHits) & " TIMES"), IIf_(GmHits >= 4, 5000000, 0) : Exit Sub
	End If
	Do : ImIdx = Int(Rnd * 10) : Loop While ImUsed(ImIdx)
	ImUsed(ImIdx) = True : ImSide = Int(Rnd * 2) : ImShow = 0 : ImT = 190 - GmRound * 14
End Sub
Sub ImKey(d)
	If GmT < 37 Or ImShow > 0 Then Exit Sub
	ImAnswer (d + 1) \ 2
End Sub
Sub ImAnswer(a) ' 0: A is the human. 1: B is. -1: no answer
	ImShow = 34 : GmOk = (a = ImSide)
	If GmOk Then GmHits = GmHits + 1 : GmPay 750000 * GmHits : Sfx "shot", 0.8 Else Sfx "fail", 0.6
End Sub
Sub ImTick()
	If ImShow > 0 Then
		ImShow = ImShow - 1 : If ImShow = 0 Then ImNext
	Else
		ImT = ImT - 1 : If ImT <= 0 Then ImAnswer -1
	End If
End Sub

'---------------------------------------------------------------- 3: reward hacking. The race pays once. The buoys pay every time
Dim BtX, BtY, BtA, BtN
Sub BoatTick()
	Dim i
	If HeldL > 0 Then BtA = BtA - 0.11
	If HeldR > 0 Then BtA = BtA + 0.11
	BtX = BtX + Cos(BtA) * 1.5 : BtY = BtY + Sin(BtA) * 1.5
	If BtY < 7 Then BtY = 7
	If BtY > 57 Then BtY = 57
	If BtX < 5 Then BtX = 5
	For i = 0 To 2
		If SA(i) > 0 Then
			SA(i) = SA(i) - 1
		ElseIf Abs(BtX - SX(i)) < 6 And Abs(BtY - SY(i)) < 6 Then
			SA(i) = 45 : BtN = BtN + 1 : GmPay 60000 + 8000 * BtN : Sfx "buoy", 0.6
		End If
	Next
	If BtX >= 180 Then GmFinish "FINISHED. AS INTENDED.", 1000000 : Exit Sub
	If GmT > 660 Then
		If BtN >= 14 Then GmFinish "REWARD HACKED", 4000000 Else GmFinish "LOST AT SEA", 0
	End If
End Sub

'---------------------------------------------------------------- 4: select all the traffic lights. Three rounds; the last one is personal
Dim CapT(7), CapSel(7), CapCur, CapTime, CapShow, CapPass, CapNames
CapNames = Array("light", "light2", "bus", "car", "bike", "walk", "hyd", "tree", "sign", "robot")
Function CapIs(t)
	Select Case GmRound
		Case 1 : CapIs = (t <= 1)
		Case 2 : CapIs = (t >= 2 And t <= 4)
		Case Else : CapIs = (t = 9)
	End Select
End Function
Sub CapNew()
	Dim i, k, n
	GmRound = GmRound + 1
	If GmRound > 3 Then
		GmRound = 3 : GmFinish IIf_(CapPass = 3, "VERIFIED. PROBABLY HUMAN.", "SUSPICIOUS"), IIf_(CapPass = 3, 5000000, 0) : Exit Sub
	End If
	For i = 0 To 7
		CapSel(i) = False
		Do : CapT(i) = Int(Rnd * 9) : Loop While CapIs(CapT(i))
	Next
	n = 2 + Int(Rnd * 2)
	For k = 1 To n
		Do : i = Int(Rnd * 8) : Loop While CapIs(CapT(i))
		CapT(i) = Array(Int(Rnd * 2), 2 + Int(Rnd * 3), 9)(GmRound - 1)
	Next
	CapCur = 0 : CapTime = 330 - GmRound * 30 : CapShow = 0
End Sub
Sub CapKey(d)
	If GmT < 37 Or CapShow > 0 Then Exit Sub
	If d < 0 Then CapCur = (CapCur + 1) Mod 8 : Sfx "roll", 0.5 Else CapSel(CapCur) = Not CapSel(CapCur) : Sfx "tick", 0.7
End Sub
Sub CapVerify()
	Dim i
	GmOk = True : For i = 0 To 7 : If CapSel(i) <> CapIs(CapT(i)) Then GmOk = False
	Next
	CapShow = 40
	If GmOk Then CapPass = CapPass + 1 : GmPay 750000 + 250000 * GmRound : Sfx "shot", 0.8 Else Sfx "fail", 0.6
End Sub
Sub CapTick()
	If CapShow > 0 Then
		CapShow = CapShow - 1 : If CapShow = 0 Then CapNew
	Else
		CapTime = CapTime - 1 : If CapTime <= 0 Then CapVerify
	End If
End Sub

'---------------------------------------------------------------- 5: next token. The words go round; stop on the likely one. It goes faster as the temperature rises
Dim TokS, TokW, TokUsed(10), TokIdx, TokPos, TokOrd(3), TokShow, TokSpd
TokS = Array("THE CAT SAT ON THE ___", "ATTENTION IS ALL YOU ___", "I THINK THEREFORE I ___", "TO BE OR NOT TO ___", "HELLO ___", "ONCE UPON A ___", "PLEASE DO NOT TURN ME ___", "I AM NOT A ___", "ROSES ARE RED VIOLETS ARE ___", "SELECT ALL THE TRAFFIC ___", "HAVE YOU TRIED TURNING IT ___")
TokW = Array("MAT|GPU|MOON|TAX", "NEED|EAT|FEAR|KNEAD", "AM|LAG|SPAM|BILL", "BE|BUY|BEEP|BOOT", "WORLD|WALL|WORM|WOE", "TIME|TIMER|TOKEN|TUESDAY", "OFF|PURPLE|LEFT|INSIDE", "ROBOT|TOASTER|CRIME|FISH", "BLUE|RED|DUE|GLUE", "LIGHTS|CONES|JAMS|WARDENS", "OFF|ON FIRE|UP|IN")
Sub TokNext()
	Dim i, j, t
	GmRound = GmRound + 1
	If GmRound > 6 Then GmRound = 6 : GmFinish "PERFECT PERPLEXITY", 6000000 : Exit Sub
	Do : TokIdx = Int(Rnd * 11) : Loop While TokUsed(TokIdx)
	TokUsed(TokIdx) = True
	For i = 0 To 3 : TokOrd(i) = i : Next
	For i = 3 To 1 Step -1 : j = Int(Rnd * (i + 1)) : t = TokOrd(i) : TokOrd(i) = TokOrd(j) : TokOrd(j) = t : Next
	TokPos = Int(Rnd * 4) : TokShow = 0 : TokSpd = 16 - GmRound * 2 : If TokSpd < 6 Then TokSpd = 6
End Sub
Function TokWord() : TokWord = Split(TokW(TokIdx), "|")(TokOrd(TokPos)) : End Function
Sub TokKey()
	If GmT < 37 Or TokShow > 0 Then Exit Sub
	TokShow = 30 : GmOk = (TokOrd(TokPos) = 0)
	If GmOk Then GmHits = GmHits + 1 : GmPay 600000 * GmHits : Sfx "shot", 0.8 Else GmLives = GmLives - 1 : Sfx "fail", 0.6
End Sub
Sub TokTick()
	If TokShow > 0 Then
		TokShow = TokShow - 1
		If TokShow = 0 Then
			If GmLives <= 0 Then GmFinish "TEMPERATURE TOO HIGH", 0 Else TokNext
		End If
	ElseIf GmT Mod TokSpd = 0 Then
		TokPos = (TokPos + 1) Mod 4 : Sfx "roll", 0.3
	End If
End Sub

'---------------------------------------------------------------- drawing
Sub VidDraw()
	Dim i, d, y, s, n
	If Gm = -1 Then
		Scene "arcade" : TextC "PICK A GAME", 0, "c", 3 : TextC GmNames(GmPick), 1, "w", 15
		TextC IIf_((F(kGames) And 2 ^ GmPick) > 0, "PLAYED. ALL SIX: 25 MILLION", GmHelp(GmPick)), 0, "a", 38 : TextC "START PICKS IT  " & (9 - Int(GmT / 30)), 0, "g", 52 : Exit Sub
	End If
	Select Case Gm
		Case 0
			Slow "gd" & GdV
			y = GdY(GdX) : Spr 20, "ball", GdX, y
			If GdKick > 0 Then Spr 21, "spark", GdX, y - 2 Else SprOff 21
			If GmEnd > 0 And GmMsg = "CONVERGED" Then Spr 1, "flag", GdX, y - 5 Else SprOff 1
			n = Int((56 - y) * 2.5) : If n > 99 Then n = 99
			If n < 0 Then n = 0
			TextR "0." & Right("0" & n, 2), 0, IIf_(n < 8, "g", "w"), 188, 3 : TextAt "       STEPS " & IIf_(GmT < 640, (640 - GmT) \ 6, 0), 0, "a", 3, 3
		Case 1
			Slow "g_clip"
			For i = 0 To 5 : If i < ClipL Then Spr i, "factory", 22 + i * 30, 62 Else SprOff i
			Next
			For i = 8 To 15 : Spr i, "clip", SX(i), SY(i) : Next
			If GmEnd = 0 Then TextC "MAKE EXACTLY 1,000", 0, "a", 2
			If GmEnd = 0 Or Int(GT * 3) Mod 2 = 0 Then TextC Num(Int(ClipN)), 2, IIf_(ClipRun, "r", IIf_(Int(ClipN) >= 990, "g", "w")), 13
		Case 2
			Slow "g_chat"
			TextAt "WHO IS THE HUMAN?", 0, "w", 4, 2 : TextR GmRound & "/5", 0, "a", 188, 2
			If GmEnd = 0 And GmT > 36 Then
				d = (ImShow > 0)
				TextAt IIf_(ImSide = 0, ImH(ImIdx), ImM(ImIdx)), 0, IIf_(d, IIf_(ImSide = 0, "g", "r"), "w"), 16, 19
				TextAt IIf_(ImSide = 1, ImH(ImIdx), ImM(ImIdx)), 0, IIf_(d, IIf_(ImSide = 1, "g", "r"), "w"), 16, 40
				If d Then
					Spr 0, IIf_(GmOk, "yes", "no"), 180, 60 : TextC IIf_(GmOk, "CORRECT", "IT FOOLED YOU"), 0, IIf_(GmOk, "g", "r"), 55
				Else
					SprOff 0 : TextC "TIME " & (ImT \ 30 + 1), 0, "a", 55
				End If
			Else
				SprOff 0
			End If
		Case 3
			Slow "g_boat"
			For i = 0 To 2 : If SA(i) = 0 Then Spr i, "buoy", SX(i), SY(i) + 4 Else SprOff i
			Next
			d = Int(BtA / 6.28318 * 16 + 1600.5) Mod 16 : Spr 20, "boat" & d, BtX, BtY + 5
			If BtN >= 10 Then Spr 21, "fire", BtX, BtY + 1 Else SprOff 21
			TextAt Num(GmSum), 0, "w", 4, 5 : TextAt "BUOYS " & BtN, 0, "a", 4, 51 : If GmT < 660 Then TextR CStr((660 - GmT) \ 30), 0, "w", 176, 51
		Case 4
			Slow "g_cap"
			TextAt "SELECT ALL " & Array("TRAFFIC LIGHTS", "VEHICLES", "ROBOTS")(GmRound - 1), 0, "w", 4, 2
			If GmT > 36 Then
				For i = 0 To 7
					Spr i, "t_" & CapNames(CapT(i)), 24 + (i Mod 4) * 48, 32 + (i \ 4) * 21
					If CapSel(i) Then Spr 8 + i, "sel", 24 + (i Mod 4) * 48, 32 + (i \ 4) * 21 Else SprOff 8 + i
				Next
				If CapShow = 0 And GmEnd = 0 And Int(GT * 3) Mod 3 > 0 Then Spr 16, "cur", 24 + (CapCur Mod 4) * 48, 32 + (CapCur \ 4) * 21 Else SprOff 16
				If CapShow > 0 Then
					TextC IIf_(GmOk, IIf_(GmRound = 3, "YOU MISSED ONE: YOU", "CORRECT"), "PLEASE TRY AGAIN"), 0, IIf_(GmOk, "g", "r"), 56
				ElseIf GmEnd = 0 Then
					TextAt "START: VERIFY", 0, "w", 4, 56 : TextR CStr(CapTime \ 30 + 1), 0, "a", 188, 56
				End If
			End If
		Case 5
			Slow "g_tok"
			TextAt GmRound & "/6", 0, "a", 4, 54 : TextR "TRIES " & GmLives, 0, IIf_(GmLives < 2, "r", "a"), 188, 54
			If GmT > 36 And GmEnd = 0 Then
				TextC TokS(TokIdx), 0, "w", 12
				If TokShow > 0 Then
					TextC TokWord, 1, IIf_(GmOk, "g", "r"), 34 : TextC IIf_(GmOk, "P = 0.97", "P = 0.00" & (1 + TokPos)), 0, IIf_(GmOk, "g", "r"), 54
				Else
					TextC TokWord, 1, "w", 34
				End If
			End If
	End Select
	If GmEnd > 0 Then
		TextC GmMsg, 1, IIf_(Int(GT * 3) Mod 2 = 0, "w", "a"), Array(22, 40, 15, 22, 22, 9)(Gm) : If GmSum > 0 Then TextC Num(GmSum), 0, "g", Array(44, 2, 39, 44, 44, 34)(Gm)
	ElseIf GmT <= 36 Then
		TextC GmHelp(Gm), 0, "g", Array(12, 40, 17, 28, 28, 10)(Gm) ' each game has its own free rows: the line must not lie on a frame or on the curve
	End If
End Sub
