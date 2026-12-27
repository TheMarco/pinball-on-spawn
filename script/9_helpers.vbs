
'==== Table helpers: where a sound sits in the room, the sound of a rolling ball, of a ball that lands, of two balls that meet,
'==== of a ball against each kind of part, and the shadows under balls and flippers.
' Written for this table. Free to use, change and pass on, with or without this note (CC0).
' What the table has to provide: a timer RollingTimer (10 ms) and a timer BallShadowUpdate, the collections Pins, Targets, Metals_Thin,
' Metals_Medium, Metals2, Gates, Rubbers and Posts with "fire events for this collection" on, the flippers LeftFlipper and RightFlipper,
' and for the shadows the parts FlipperLSh, FlipperRSh and BallShadow1 to BallShadow5.
' Sounds asked for by name: fx_ballrolling0-4 (a loop), fx_ball_drop0-4, fx_collide, pinhit_low, target, metalhit_thin, metalhit_medium,
' metalhit2, gate4, fx_rubber2, rubber_hit_1-3, flip_hit_1-3.

Const HelpBalls = 5 ' balls that get a rolling sound and a shadow

'---------------------------------------------------------------- where a thing is: -1 to 1 across the table, -1 to 1 along it
' Both stay near the middle for most of the table and move out fast near an edge, so a sound only leaves the centre when the ball is at a side.
Function Edge(k) ' k: 0 at one edge of the table, 1 at the other
	Dim c, s
	c = k * 2 - 1 : s = 1 : If c < 0 Then s = -1 : c = -c
	If c > 1 Then c = 1
	Edge = CSng(s * c ^ 10)
End Function
Function PanOf(o) : PanOf = Edge(o.X / Table1.Width) : End Function
Function FadeOf(o) : FadeOf = Edge(o.Y / Table1.Height) : End Function

'---------------------------------------------------------------- how fast a ball is, and what that does to its sound
Function SpeedOf(b) : SpeedOf = Sqr(b.VelX * b.VelX + b.VelY * b.VelY) : End Function
Function LoudOf(b) ' quiet when slow, full at a speed of about 45
	Dim v : v = Int(SpeedOf(b))
	LoudOf = CSng(v * v / 2000)
End Function
Function ToneOf(b) : ToneOf = Int(SpeedOf(b)) * 20 : End Function

'---------------------------------------------------------------- playing a sound where something is
Sub PlaySoundAt(n, o) ' once, at full level, at the place of a part
	PlaySound n, 1, 1, PanOf(o), 0, 0, 0, 1, FadeOf(o)
End Sub
Sub BallSound(n, b, level, again) ' a sound made by a ball: placed and tuned by the ball. again = 1 lets a playing copy go on
	PlaySound n, 0, level, PanOf(b), 0, ToneOf(b), again, 0, FadeOf(b)
End Sub
Sub OneOf3(stem, b) ' one of three takes, so the same hit never sounds the same twice in a row for long
	BallSound stem & (Int(Rnd * 3) + 1), b, LoudOf(b), 1
End Sub

'---------------------------------------------------------------- rolling and landing
Dim RollOn(4)
Sub RollingTimer_Timer()
	Dim all, i, n, b
	all = GetBalls : n = UBound(all) + 1 : If n > HelpBalls Then n = HelpBalls
	For i = 0 To HelpBalls - 1
		If i < n Then
			Set b = all(i)
			' a ball on the playfield or on a rail rolls; one in the air above them does not
			If Int(SpeedOf(b)) > 1 And b.Z < 300 Then
				RollOn(i) = True
				PlaySound "fx_ballrolling" & i, -1, LoudOf(b), PanOf(b), 0, ToneOf(b), 1, 0, FadeOf(b)
			ElseIf RollOn(i) Then
				RollOn(i) = False : StopSound "fx_ballrolling" & i
			End If
			' a ball that comes down onto the playfield lands with a knock, louder the faster it falls
			If b.VelZ < -1 And b.Z > 27 And b.Z < 55 Then BallSound "fx_ball_drop" & i, b, Abs(b.VelZ) / 17, 1
		ElseIf RollOn(i) Then
			RollOn(i) = False : StopSound "fx_ballrolling" & i
		End If
	Next
End Sub

'---------------------------------------------------------------- two balls meet
Sub OnBallBallCollision(ball1, ball2, velocity)
	Dim v : v = CSng(velocity)
	BallSound "fx_collide", ball1, v * v / 2000, 0
End Sub

'---------------------------------------------------------------- a ball against a part: each collection has its own sound
Sub Pins_Hit(idx) : BallSound "pinhit_low", ActiveBall, LoudOf(ActiveBall), 0 : End Sub
Sub Targets_Hit(idx) : BallSound "target", ActiveBall, LoudOf(ActiveBall), 0 : End Sub
Sub Metals_Thin_Hit(idx) : BallSound "metalhit_thin", ActiveBall, LoudOf(ActiveBall), 1 : End Sub
Sub Metals_Medium_Hit(idx) : BallSound "metalhit_medium", ActiveBall, LoudOf(ActiveBall), 1 : End Sub
Sub Metals2_Hit(idx) : BallSound "metalhit2", ActiveBall, LoudOf(ActiveBall), 1 : End Sub
Sub Gates_Hit(idx) : BallSound "gate4", ActiveBall, LoudOf(ActiveBall), 1 : End Sub
' rubber: nothing for a touch, one of three soft takes for an ordinary hit, a hard slap above the given speed
Sub RubberHit(b, hard)
	Dim v : v = SpeedOf(b)
	If v > hard Then
		BallSound "fx_rubber2", b, LoudOf(b), 1
	ElseIf v >= 6 Then
		OneOf3 "rubber_hit_", b
	End If
End Sub
Sub Rubbers_Hit(idx) : RubberHit ActiveBall, 20 : End Sub
Sub Posts_Hit(idx) : RubberHit ActiveBall, 16 : End Sub
Sub LeftFlipper_Collide(parm) : OneOf3 "flip_hit_", ActiveBall : End Sub
Sub RightFlipper_Collide(parm) : OneOf3 "flip_hit_", ActiveBall : End Sub

'---------------------------------------------------------------- shadows
Sub LeftFlipper_Animate() : FlipperLSh.RotZ = LeftFlipper.CurrentAngle : End Sub
Sub RightFlipper_Animate() : FlipperRSh.RotZ = RightFlipper.CurrentAngle : End Sub
Dim Shade : Shade = Array(BallShadow1, BallShadow2, BallShadow3, BallShadow4, BallShadow5)
Sub BallShadowUpdate_timer()
	Dim all, i, n, b
	all = GetBalls : n = UBound(all) + 1 : If n > HelpBalls Then n = HelpBalls
	For i = 0 To HelpBalls - 1
		If i < n Then
			Set b = all(i)
			' the lamp is over the middle of the table: a shadow lies a little outward of its ball, and a little toward the player
			Shade(i).X = b.X + (b.X - Table1.Width / 2) * 1.25 / BallSize
			Shade(i).Y = b.Y + 12
			Shade(i).Size_X = 5 / 6.5 : Shade(i).Size_Y = 1 ' the shadow mesh is 6.5 wide to 5 long: made round here
			Shade(i).Visible = (b.Z > 20)
		Else
			Shade(i).Visible = False
		End If
	Next
End Sub
