'==== The dot-matrix display: 192 x 64 dots. A picture, a few sprites, and lines of text made of single letters ====
Dim DX, DY, DZ, DU, DTS, DTC              ' left edge, y and z of the top edge, size of one dot, sine and cosine of the tilt
Dim DA                                    ' the tilt in degrees
Dim Gly(95), GlyKey(95), GlyN, GlyWas, VidS(39)
Dim CelW, CelH, FntC
CelW = Array(9, 14, 19) : CelH = Array(11, 18, 25)

Sub DmdInit()
	Dim x, i, t
	i = 0 : For Each x In Glyphs : Set Gly(i) = x : GlyKey(i) = "" : i = i + 1 : Next
	i = 0 : For Each x In VidSprites : Set VidS(i) = x : i = i + 1 : Next
	If RenderingMode = 2 Then      ' VR: in the window under the backglass
		DU = 2.6 : DA = 0 : t = 0 : DX = 473 - 96 * DU : DY = 292 : DZ = 602
	ElseIf Table1.ShowDT Then      ' desktop: a big panel over the back of the machine
		DU = 7.0 : DA = 38 : t = DA * 3.14159 / 180 : DX = 437 - 96 * DU : DY = -4 - 64 * DU * Sin(t) : DZ = 290 + 64 * DU * Cos(t)
	Else                           ' cabinet: flat, below the flippers
		DU = 1.38 : DA = 90 : t = 1.570796 : DX = 437 - 96 * DU : DY = 1895 : DZ = 95
	End If
	DTS = Sin(t) : DTC = Cos(t)
	DmdPlace DmdFrame, -1.5, -1.5, 195, 67, -1
	DmdPlace DmdBack, 0, 0, 192, 64, 0
	DmdPlace DmdMask, 0, 0, 192, 64, 4
	For i = 0 To 95 : Gly(i).Visible = False : Next
	For i = 0 To 39 : VidS(i).Visible = False : Next
	GlyN = 0 : GlyWas = 0
End Sub

Sub DmdPlace(o, u, v, w, h, n) ' u, v from the top left corner in dots, n steps toward the player
	o.X = DX + u * DU
	o.Y = DY + v * DU * DTS + n * 1.2 * DTC
	o.Z = DZ - v * DU * DTC + n * 1.2 * DTS
	o.RotX = DA
	o.Size_X = w * DU : o.Size_Z = h * DU
End Sub
Function TextW(s, f)
	Dim i, w : w = 0
	For i = 1 To Len(s) : w = w + FontW(f, Asc(Mid(s, i, 1))) : Next
	TextW = w
End Function

Sub TextAt(ByVal s, f, c, x, y)
	Dim i, a, u, k, v
	s = UCase(s) : u = x - 2 : v = y - 2
	For i = 1 To Len(s)
		a = Asc(Mid(s, i, 1))
		If a > 32 And GlyN < 96 And u > -3 And u < 190 Then
			k = f & c & "_" & a & "|" & u & "|" & v
			If GlyKey(GlyN) <> k Then
				GlyKey(GlyN) = k
				Gly(GlyN).Image = "dg_" & f & c & "_" & a
				DmdPlace Gly(GlyN), u, v, CelW(f), CelH(f), 2 + GlyN * 0.01
			End If
			If GlyN >= GlyWas Then Gly(GlyN).Visible = True
			GlyN = GlyN + 1
		End If
		u = u + FontW(f, a)
	Next
End Sub
Sub TextC(s, f, c, y) ' centred, in the largest font that fits
	Dim g : g = f
	Do While g > 0
		If TextW(s, g) <= 188 Then Exit Do
		g = g - 1
	Loop
	TextAt s, g, c, Int((192 - TextW(s, g)) / 2), y + Int((CelH(f) - CelH(g)) / 2)
End Sub
Sub TextR(s, f, c, x, y) : TextAt s, f, c, x - TextW(s, f), y : End Sub
Sub TextBegin() : GlyWas = GlyN : GlyN = 0 : End Sub
Sub TextEnd()
	Dim i : For i = GlyN To GlyWas - 1 : Gly(i).Visible = False : Next
End Sub

Dim ScName, ScT, ScN, ScImg : ScName = "" : ScT = 0 : ScN = 1 : ScImg = ""
Sub Scene(n) ' ten pictures a second
	Dim k
	If n <> ScName Then ScName = n : ScT = 0 : ScN = SceneFrames(n)
	k = "dmd_" & n & "_" & (ScT Mod ScN)
	If k <> ScImg Then DmdBack.Image = k : ScImg = k
	ScT = ScT + 1
End Sub

Function Num(v) ' 1,234,567
	Dim s, r : s = FixS(v) : r = ""
	Do While Len(s) > 3 : r = "," & Right(s, 3) & r : s = Left(s, Len(s) - 3) : Loop
	Num = s & r
End Function
Function FixS(v)
	Dim hi, lo
	If v < 1000000000 Then FixS = CStr(CLng(Fix(v))) : Exit Function
	hi = Fix(v / 100000000) : lo = v - hi * 100000000
	FixS = CStr(CLng(hi)) & Right("00000000" & CStr(CLng(lo)), 8)
End Function
Function Mil(v) ' 2.5 MILLION
	If v >= 1000000 And v - Fix(v / 100000) * 100000 < 1 Then
		If v - Fix(v / 1000000) * 1000000 < 1 Then Mil = CStr(CLng(v / 1000000)) & " MILLION" Else Mil = CStr(CLng(Fix(v / 1000000))) & "." & CStr(CLng(Fix((v - Fix(v / 1000000) * 1000000) / 100000))) & " MILLION"
	Else
		Mil = Num(v)
	End If
End Function
