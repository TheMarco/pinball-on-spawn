
'==== Rails, the flight into the Core, flashers and light strips. Runs once per drawn frame ====
' A ball on a rail is held by a small kicker (RK0-RK5) and carried along the points of 2_rails.vbs: always the same path, never stuck.
' Rail 0: left ramp, up round the tower, down the right side. Rail 1: right ramp, through the lens, down the left side.
' Rail 2: off the middle ramp, through the air into the Core (point CoreAt), out of its side and down to the upper flipper.
Dim RX(2, 400), RY(2, 400), RZ(2, 400), RN(2)
Dim RideOn(5), RideB(5), RideR(5), RideS(5), RideV(5), RideH(5), RideW(5), RideSlot(5), RKs, LastGT
RKs = Array(RK0, RK1, RK2, RK3, RK4, RK5)
Dim LedP(63), LedN, FlashS, DomeS, FlV(5)
FlashS = Array(FlashL0, FlashL1, FlashL2, FlashL3, FlashL4, FlashL5) : DomeS = Array(Dome0, Dome1, Dome2, Dome3, Dome4, Dome5)

Sub RidesInit()
	Dim r, i, a, c, x
	For r = 0 To 2
		a = Split(RailTxt(r), " ") : RN(r) = UBound(a)
		For i = 0 To RN(r) : c = Split(a(i), ",") : RX(r, i) = CDbl(c(0)) : RY(r, i) = CDbl(c(1)) : RZ(r, i) = CDbl(c(2)) : Next
	Next
	For i = 0 To 5 : RideOn(i) = False : Set RideB(i) = Nothing : RideH(i) = 0 : Next
	LastGT = GameTime : LedN = 0
	For Each x In Leds : LedP(LedN) = -1 : LedN = LedN + 1 : Next
End Sub
Function IsRide(b)
	Dim i : IsRide = False
	For i = 0 To 5
		If RideOn(i) Then If RideB(i) Is b Then IsRide = True : Exit Function
	Next
End Function
Function Off(b) ' not a ball in play: the seed, one on a rail or in the Core, the small one in the black box
	Off = True : If b.Z < -8 Then Exit Function
	If b.Radius < 20 Then Exit Function
	If IsSeed(b) Then Exit Function
	Off = IsRide(b)
End Function
Function Riding() : Dim i : Riding = 0 : For i = 0 To 5 : If RideOn(i) Then Riding = Riding + 1
	Next
End Function
Function CoreHeld() : Dim i : CoreHeld = 0 : For i = 0 To 5 : If RideOn(i) And RideH(i) = 1 Then CoreHeld = CoreHeld + 1
	Next
End Function

' puts a new ball on rail r and says which seat it took; the caller has just removed the real one
Function Ride(r, v)
	Dim i, k
	Ride = -1
	For i = 0 To 5
		If Not RideOn(i) Then
			Set k = RKs(i) : k.Enabled = True : Set RideB(i) = k.CreateBall : k.Enabled = False
			RideOn(i) = True : RideR(i) = r : RideS(i) = 0 : RideV(i) = v : RideH(i) = 0 : RideW(i) = 0
			RideB(i).X = RX(r, 0) : RideB(i).Y = RY(r, 0) : RideB(i).Z = RZ(r, 0)
			Ride = i : Exit Function
		End If
	Next
	BallRelease.Enabled = True : BallRelease.CreateBall : BallRelease.Kick 90, 7 : BallRelease.Enabled = False : AutoQ = AutoQ + 1 ' every seat taken: back to the start
End Function
Sub RideMove(i, dt)
	Dim b, r, k, f, h0, h1, s, z
	Set b = RideB(i) : r = RideR(i)
	If RideH(i) = 1 Then ' held in the Core, where everybody can see it
		b.X = 437 + Array(0, -27, 27)(RideSlot(i)) : b.Y = 620 : b.Z = RZ(2, CoreAt) - 30 + 2 * Sin(GT * 0.8 + i) : Exit Sub
	ElseIf RideH(i) = 2 Then ' held in the lens
		b.X = RX(1, 3) : b.Y = RY(1, 3) : b.Z = RZ(1, 3) + 1.5 * Sin(GT * 0.9) : Exit Sub
	End If
	If RideW(i) > 0 Then RideW(i) = RideW(i) - dt : Exit Sub
	k = Int(RideS(i)) : h0 = RZ(r, k) - 0.105 * RY(r, k)
	s = RideS(i) + RideV(i) * dt / 11 : RideS(i) = s
	If r = 2 And k < CoreAt And s >= CoreAt Then
		s = CoreAt : RideS(i) = s : CoreArrive i : If RideH(i) > 0 Then Exit Sub
	End If
	k = Int(s)
	If k >= RN(r) Then RideEnd i : Exit Sub
	f = s - k
	b.X = RX(r, k) + (RX(r, k + 1) - RX(r, k)) * f : b.Y = RY(r, k) + (RY(r, k + 1) - RY(r, k)) * f : b.Z = RZ(r, k) + (RZ(r, k + 1) - RZ(r, k)) * f
	If r = 2 And k < CoreAt Then Exit Sub ' in the air
	h1 = RZ(r, k) - 0.105 * RY(r, k)
	z = RideV(i) * RideV(i) + 2 * 4600 * (h0 - h1) : z = z * (1 - 0.00022 * RideV(i) * dt)
	If z < 230000 Then z = 230000
	If z > 1900000 Then z = 1900000
	RideV(i) = Sqr(z)
End Sub
Sub RideEnd(i)
	Dim b, r : r = RideR(i) : Set b = RideB(i)
	RideOn(i) = False : RideH(i) = 0 : RKs(i).Kick 180, 3
	b.X = RX(r, RN(r)) : b.Y = RY(r, RN(r)) : b.Z = RZ(r, RN(r)) - 4 : b.VelZ = 0
	If r = 2 Then b.X = 806
	b.VelX = Array(-1, 1, -1)(r) : b.VelY = Array(9, 9, 4)(r) : b.UserValue = 0
	Set RideB(i) = Nothing : Sfx "drop", 0.35
	Cnt Array(20, 21, 60)(r)
End Sub

'---------------------------------------------------------------- the Core
Sub CoreArrive(i) ' a ball has flown in
	Flight
	If InGame And Not Tilted And F(kLockLit) = 1 And Not TrainOn And FinOn = 0 And Not HardOn And CoreHeld < 3 Then
		RideSlot(i) = CoreHeld : RideH(i) = 1 : LockBall
	End If
End Sub
Sub Flight()
	If Not InGame Or Tilted Then Exit Sub
	FlightsBall = FlightsBall + 1 : Inc kFlights, 1 : Cnt 59 : EyeK = 1
	AddScore 250000 * Pow2(IIf_(FlightsBall > 6, 6, FlightsBall) - 1) : Sfx "flight", 0.9 : LedShow 6, 12 : FlashShow 4, 8
	Say "core", IIf_(FlightsBall = 1, "FLIGHT", FlightsBall & " FLIGHTS"), Num(Award), 13, 2
	If F(kFlights) = 10 Then SetF kExLit, F(kExLit) + 1 : Say "extra", "EXTRA BALL", "LIT AT THE TERMINAL", 20, 4
	If F(kFlights) = 6 Or (F(kFlights) > 6 And (F(kFlights) - 6) Mod 12 = 0) Then SetF kVid, 1 : Say "arcade", "THE LAB IS OPEN", "SIX GAMES INSIDE", 20, 3 : Sfx "checkpoint", 0.6
End Sub
Function CoreRelease() ' lets every held ball go, one after the other, and says how many
	Dim i, n : n = 0
	For i = 0 To 5
		If RideOn(i) And RideH(i) = 1 Then RideH(i) = 0 : RideS(i) = CoreAt : RideV(i) = 500 : RideW(i) = 0.3 + n * 0.45 : n = n + 1
	Next
	CoreRelease = n
End Function
Sub CoreEmpty() ' end of a turn: the balls in the Core belong to the player who put them there
	Dim i
	For i = 0 To 5
		If RideOn(i) And RideH(i) = 1 Then RideOn(i) = False : RideH(i) = 0 : RKs(i).DestroyBall : Set RideB(i) = Nothing
	Next
End Sub
Sub CoreRestore() ' and they are back when it is their turn again
	Dim i, j
	If CoreHeld > 0 Then CoreEmpty
	For j = 1 To F(kLocks)
		i = Ride(2, 500) : If i >= 0 Then RideS(i) = CoreAt : RideSlot(i) = j - 1 : RideH(i) = 1
	Next
End Sub

'---------------------------------------------------------------- the ramps hand over their balls
Sub tRampL_Hit() : If ActiveBall.VelY > 4 Then Exit Sub
	tRampL.DestroyBall : Ride 0, 700 : Sfx "rail", 0.5 : Shot 1
End Sub
Sub tRampR_Hit()
	Dim i
	If ActiveBall.VelY > 4 Then Exit Sub
	tRampR.DestroyBall : i = Ride(1, 700) : Sfx "rail", 0.5
	If i >= 0 And F(kLatLit) = 1 And InGame And Not Tilted And Not AnyMB And BIP = 1 And MbQ = 0 And Not LatOn And LatWait = 0 Then
		Shot 5 : RideH(i) = 2 : LatStart i
	Else
		Shot 5
	End If
End Sub
Sub tRampC_Hit()
	If ActiveBall.VelY > 4 Then Exit Sub
	tRampC.DestroyBall : Ride 2, 760 : Sfx "takeoff", 0.8 : Shot 3
End Sub
Sub tRampLin_Hit() : If ActiveBall.VelY < 0 Then Cnt 18 : Sfx "rampup", 0.4
End Sub
Sub tRampRin_Hit() : If ActiveBall.VelY < 0 Then Cnt 19 : Sfx "rampup", 0.4
End Sub
Sub tRampCin_Hit() : If ActiveBall.VelY < 0 Then Cnt 28 : Sfx "rampup", 0.5
End Sub

'---------------------------------------------------------------- once per frame
Sub FrameTimer_Timer()
	Dim dt, i
	dt = (GameTime - LastGT) / 1000 : LastGT = GameTime
	If dt <= 0 Then Exit Sub
	If dt > 0.05 Then dt = 0.05
	For i = 0 To 5 : If RideOn(i) Then RideMove i, dt
	Next
	For i = 0 To 5
		If FlV(i) > 0 Then
			FlV(i) = FlV(i) - dt * 4 : If FlV(i) < 0 Then FlV(i) = 0
			DomeS(i).BlendDisableLighting = 0.25 + FlV(i) * 3
			If FlV(i) < 0.45 And FlashS(i).State = 1 Then FlashS(i).State = 0
		End If
	Next
End Sub
Sub Flash(i) ' one of the six flashers
	FlV(i) = 1 : FlashS(i).State = 1
End Sub
Sub FlashAll() : Dim i : For i = 0 To 5 : Flash i : Next
End Sub

'---------------------------------------------------------------- ten times a second: the light strips on the walls, and the flashers
' The left strip is capability's amber, the right one alignment's cyan. In a stage both show the compute budget that is left
Dim LedK, LedT, FlashT, FlashK : LedK = 0 : LedT = 0 : FlashT = 0 : FlashK = 0
Sub LedShow(k, t) : LedK = k : LedT = t : End Sub
Sub FlashShow(k, t) : FlashK = k : FlashT = t : End Sub
Sub ToyTick()
	Dim x, i, n, c, s, y, t
	t = CLng(GT * 1.6) : i = 0 : s = LedK : If LedT > 0 Then LedT = LedT - 1 Else s = -1
	If s = -1 Then
		If Tilted Then
			s = 9
		ElseIf Not InGame Then
			s = Array(1, 3, 4, 6)((AttT \ 90) Mod 4)
		ElseIf FinOn = 2 Or WarnT > 0 Then
			s = 2
		ElseIf FinOn = 1 Or HardOn Then
			s = 1
		ElseIf LatOn Then
			s = 8
		ElseIf LoopOn Or RsiOn Then
			s = 3
		ElseIf TrainOn Then
			s = 10
		ElseIf SwarmOn Then
			s = 11
		ElseIf ModeN >= 0 Then
			s = 5
		Else
			s = 0
		End If
	End If
	For Each x In Leds
		n = i Mod 24 : y = 23 - n ' 0 at the player's end
		Select Case s
			Case 0 : c = IIf_((y + 1000 - t) Mod 9 < 2, IIf_(i < 24, 1, 2), 0)                 ' waiting: a slow chase toward the back
			Case 1 : c = 1 + (y + 6000 - t) Mod 6                                               ' every colour
			Case 2 : c = IIf_((t + i \ 24) Mod 2 = 0, 4, 0)                                     ' alarm
			Case 3 : c = IIf_((y + 1000 - t * 3) Mod 8 < 4, 6, 8)                               ' round and round
			Case 4 : c = IIf_((n * 7 + t \ 3) Mod 11 = 0, 3, 8)                                 ' stars
			Case 5                                                                              ' the budget
				If FundT > 0 Then
					c = IIf_(t Mod 2 = 0, 8, 0)
				Else
					c = IIf_(y < BudT / BudMax * 24, IIf_(BudT < 10, IIf_(t Mod 2 = 0, 4, 7), IIf_(i < 24, 1, 2)), 0)
				End If
			Case 6 : c = IIf_((y + 1000 - t * 3) Mod 12 < 6, 3, 2)                              ' take-off
			Case 7 : c = IIf_((t + i) Mod 2 = 0, 3, 1)                                          ' jackpot
			Case 8 : c = IIf_(y < LatT / 450 * 24, 6, 0)                                        ' time left in the black box
			Case 10 : c = IIf_((y + 1000 - t * 2) Mod 6 < 3, 1, 7)
			Case 11 : c = IIf_((i * 5 + t * 7) Mod 9 < 3, 5, 0)
			Case Else : c = 0
		End Select
		If LedP(i) <> c Then LedP(i) = c : x.Material = "Led" & c : x.BlendDisableLighting = IIf_(c = 0, 0.2, 2.2)
		i = i + 1
	Next
	If FlashT > 0 Then
		FlashT = FlashT - 1
		Select Case FlashK
			Case 0 : Flash FlashT Mod 6                                  ' one after another
			Case 1 : If FlashT Mod 3 = 0 Then FlashAll                   ' all at once
			Case 2 : If FlashT Mod 2 = 0 Then Flash 0 : Flash 3 : Flash 4 Else Flash 1 : Flash 2 : Flash 5
			Case 3 : Flash IIf_(FlashT Mod 2 = 0, 4, 5)                  ' near the flippers
			Case 4 : Flash IIf_(FlashT Mod 2 = 0, 0, 1)                  ' at the back
		End Select
	End If
End Sub
