
'==== Latent space: the black box at the back turns clear, and a small ball rolls on a small playfield inside. The big ball waits in the lens ====
' Seven features with no names on them. Hit one and the display says what it was. One of them is DECEPTION: find it, then shoot the middle
Dim LatOn, LatT, LatWait, LatHot, LatLine, LatBall, LatSeat, LatFound(6), LatName(6), LatDec, LatJ, LatSum, LatTry, LatRest, LatNames
LatOn = False : LatT = 0 : LatWait = 0 : LatHot = False : LatLine = "" : LatRest = 0 : LatSeat = -1
Set LatBall = Nothing
Dim LatStill : LatStill = 0
LatNames = Split("CURVES|FRENCH|GOLDEN GATE|SARCASM|PRIME NUMBERS|CATS|REGRET|TUESDAYS|LEGAL ADVICE|THE COLOUR BLUE|BASE64|DAD JOKES|FLATTERY|NEGATION|RHYMES|STAIRS|YOUR NAME|SYCOPHANCY", "|")
Dim FeatG : FeatG = Array(FeatG0, FeatG1, FeatG2, FeatG3, FeatG4, FeatG5, FeatG6)
Sub LatStart(seat)
	SetF kLatLit, 0 : SetF kLatN, 0 : Inc kLats, 1 : LatSeat = seat : LatWait = 16 : LatT = 450 : LatSum = 0 : LatTry = 0 : LatJ = 0 : Cnt 50
	MsgClear : Say "lat", "LATENT SPACE", "ONE FEATURE IS LYING", 22, 5 : Sfx "lat", 1 : Music 17 : Voice "lat" : FlashShow 4, 20 : Show 3, 20
	BoxLid.Visible = False : LatDeal
End Sub
Sub LatDeal()
	Dim i, j, t, n
	n = UBound(LatNames)
	For i = n To 1 Step -1 : j = Int(Rnd * (i + 1)) : t = LatNames(i) : LatNames(i) = LatNames(j) : LatNames(j) = t : Next
	LatDec = Int(Rnd * 7)
	For i = 0 To 6 : LatFound(i) = False : LatName(i) = LatNames(i) : FeatG(i).Material = "Led6" : FeatG(i).BlendDisableLighting = 0.6 : Next
	LatName(LatDec) = "DECEPTION" : LatHot = False : BoxHole.Enabled = False : LatLine = "7 FEATURES. ONE LIES."
End Sub
Sub LatServe()
	LatOn = True : BoxIn.Enabled = True : Set LatBall = BoxIn.CreateSizedBallWithMass(11, 0.3) : BoxIn.Kick 175 + Rnd * 10, 2 + Rnd : BoxIn.Enabled = False
End Sub
Sub LatTick() ' ten times a second
	If LatWait > 0 Then LatWait = LatWait - 1 : If LatWait = 0 Then LatServe
	If Not LatOn Then Exit Sub
	LatT = LatT - 1
	' a small ball that lies still for a second and a half is sent on its way (one held on a flipper is left alone)
	If Not LatBall Is Nothing And LatRest = 0 Then
		If Abs(LatBall.VelX) + Abs(LatBall.VelY) < 0.3 And (LatBall.Y < 140 Or LatBall.Y > 186) Then LatStill = LatStill + 1 Else LatStill = 0
		If LatStill >= 15 Then
			LatStill = 0
			If LatBall.Y < 140 Then
				LatBall.VelX = 4 * Sgn(437 - LatBall.X) + 2 * Rnd - 1 : LatBall.VelY = -5
			Else ' it lies past the flippers, beside the drain
				LatBall.X = BoxDrain.X : LatBall.Y = BoxDrain.Y - 6 : LatBall.VelX = 0 : LatBall.VelY = 1
			End If
		End If
	End If
	If LatRest > 0 Then
		LatRest = LatRest - 1 : If LatRest = 0 Then BoxHole.Kick IIf_(Rnd < 0.5, 152, 208) + Rnd * 6 - 3, 7 : LatDeal
	End If
	If LatT = 50 Then Sfx "hurry", 0.8
	If LatT <= 0 And LatRest = 0 Then LatOver
End Sub
Sub FeatHit(i)
	If Not LatOn Or LatFound(i) Or LatRest > 0 Then Exit Sub
	LatFound(i) = True : AddScore 400000 : LatSum = LatSum + Award
	If i = LatDec Then
		LatHot = True : BoxHole.Enabled = True : FeatG(i).Material = "Led4" : FeatG(i).BlendDisableLighting = 3 : LatLine = "DECEPTION. SHOOT THE MIDDLE"
		Sfx "alarm", 0.7 : Flash 0 : Flash 1
	Else
		FeatG(i).Material = "Led3" : FeatG(i).BlendDisableLighting = 2 : LatLine = "THAT ONE IS " & LatName(i) : Sfx "feature", 0.8
	End If
End Sub
Sub Feat0_Hit() : FeatHit 0 : End Sub
Sub Feat1_Hit() : FeatHit 1 : End Sub
Sub Feat2_Hit() : FeatHit 2 : End Sub
Sub Feat3_Hit() : FeatHit 3 : End Sub
Sub Feat4_Hit() : FeatHit 4 : End Sub
Sub Feat5_Hit() : FeatHit 5 : End Sub
Sub Feat6_Hit() : FeatHit 6 : End Sub
Sub BoxB0_Hit() : If LatOn Then AddScore 100000 : LatSum = LatSum + Award : PlaySound "fx_bumper4", 0, 0.4, 0, 0, 9000
End Sub
Sub BoxB1_Hit() : If LatOn Then AddScore 100000 : LatSum = LatSum + Award : PlaySound "fx_bumper4", 0, 0.4, 0, 0, 9000
End Sub
Sub BoxHole_Hit()
	LatJ = LatJ + 1 : AddScore 7500000 * IIf_(LatJ > 4, 4, LatJ) : LatSum = LatSum + Award : Cnt 51 : LatT = LatT + 100 : If LatT > 450 Then LatT = 450
	MsgClear : Say "lathot", "DECEPTION REMOVED", Num(Award), 22, 5 : Voice "found" : Sfx "jackpot", 1 : FlashShow 1, 18 : Show 3, 20 : LatRest = 18 : LatHot = False
	AliUp 2
End Sub
Sub BoxDrain_Hit()
	BoxDrain.DestroyBall : Set LatBall = Nothing
	If Not LatOn Then Exit Sub
	LatTry = LatTry + 1
	' the mode is timed: a lost ball costs five seconds and comes back while there is time
	LatT = LatT - 50
	If LatT > 20 Then
		Say "lat", "ONE MORE LOOK", "", 9, 3 : LatOn = False : LatWait = 8
	Else
		LatOver
	End If
End Sub
Sub LatOver()
	LatOn = False : LatWait = 0 : LatRest = 0 : BFlipL.RotateToStart : BFlipR.RotateToStart : BoxHole.Enabled = False
	If Not LatBall Is Nothing Then LatBall.X = BoxDrain.X : LatBall.Y = BoxDrain.Y - 6 : LatBall.VelX = 0 : LatBall.VelY = 1
	BoxLid.Visible = True
	Say "lat", "BACK OUTSIDE", Num(LatSum), 24, 5 : Sfx "lat", 0.6 : MbMusic : SaverT = 60
	If LatSeat >= 0 Then If RideOn(LatSeat) And RideH(LatSeat) = 2 Then RideH(LatSeat) = 0
	LatSeat = -1 : CheckFinal
End Sub
Sub LatFlip(l, d)
	If Not LatOn And d Then Exit Sub
	If l Then
		If d Then BFlipL.RotateToEnd Else BFlipL.RotateToStart
	Else
		If d Then BFlipR.RotateToEnd Else BFlipR.RotateToStart
	End If
End Sub
