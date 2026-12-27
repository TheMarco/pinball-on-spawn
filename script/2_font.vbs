' made by tools/dmd.py
Function FontW(f, c) : If c < 32 Or c > 90 Then c = 63
	FontW = Asc(Mid(FontWid(f), c - 31, 1)) - 64
End Function
Dim FontWid : FontWid = Array("DBDFFFFCDDFFCFCFFDFFFFFFFFCCEFEFFFFFFFFFFDFFFFFFFFFFFFFFFFF", "HDHLLLLFHHLLFLFLLHLLLLLLLLFFJLJLLLLLLLLLLHLLLLLLLLLLLLLLLLL", "LFLRRRRILLRRIRIRRLRRRRRRRRIIORORRRRRRRRRRLRRRRRRRRRRRRRRRRR")
Dim GdH : GdH = Array("XWVUTSRRQQPPPPPPPPQQRRSSTTUUVVVVVVVVUUTSRQPONMLJIHGFEDCBBAAAAAAABCDEFGHJKMNPRSUVXYZ[\]^__``````__^]]\[ZZYXWWVVUUUTTTUUUUVVWXXYYZ[[\\\]]]]^^^^___``__^]\ZWUROLIFCA?=;:99888899::;<=>?@ABCDEFGGHHI", "HIIJKKLLLKKJIHGEDB@?=<;::::;=>@BDEFGHHGGGGGGHIJLMOPQSTTUUUUUUTTSRRQPPOOOOOOPPQRSTUVWXYZ[[\\\\\[ZYXVTRPNLJGECA?=<;9988889:;<>?ACEGHJLNOPQRSTTTTTTSSRRQPPOOOOOOOPPQRSTVWXZ[\]^_````__^][ZXVSQOLJGE", "JJJJIIIHHGFFEDCCBA@@??>>=======>>??@ABCDEGHIKLNOPRSUVWXZ[\\]^^________^^]\\[ZYXWVUTSRQPOONMMMMNOPRTWY\^_``_^\ZXWUTSSSSSSSSSRRRRQPPONMLKJIHGFDCBA@?>=<;::9988888899:;;<=>?ABCDFGHJKLMOPQRSSTUUVVV")
Dim GdMin : GdMin = Array(91, 175, 105)
Function SceneFrames(s)
	Select Case s
		Case "score1" : SceneFrames = 8
		Case "stage1" : SceneFrames = 8
		Case "m1" : SceneFrames = 8
		Case "score2" : SceneFrames = 8
		Case "stage2" : SceneFrames = 8
		Case "m2" : SceneFrames = 8
		Case "score3" : SceneFrames = 8
		Case "stage3" : SceneFrames = 8
		Case "m3" : SceneFrames = 8
		Case "score4" : SceneFrames = 8
		Case "stage4" : SceneFrames = 8
		Case "m4" : SceneFrames = 8
		Case "score5" : SceneFrames = 8
		Case "stage5" : SceneFrames = 8
		Case "m5" : SceneFrames = 8
		Case "score6" : SceneFrames = 8
		Case "stage6" : SceneFrames = 8
		Case "m6" : SceneFrames = 8
		Case "score7" : SceneFrames = 8
		Case "stage7" : SceneFrames = 8
		Case "m7" : SceneFrames = 8
		Case "score8" : SceneFrames = 8
		Case "stage8" : SceneFrames = 8
		Case "m8" : SceneFrames = 8
		Case "title" : SceneFrames = 12
		Case "dark" : SceneFrames = 4
		Case "train" : SceneFrames = 12
		Case "rsi" : SceneFrames = 12
		Case "swarm" : SceneFrames = 10
		Case "hard" : SceneFrames = 8
		Case "good" : SceneFrames = 12
		Case "turn" : SceneFrames = 10
		Case "warn" : SceneFrames = 6
		Case "fund" : SceneFrames = 8
		Case "funded" : SceneFrames = 8
		Case "core" : SceneFrames = 12
		Case "loop" : SceneFrames = 12
		Case "lat" : SceneFrames = 16
		Case "lathot" : SceneFrames = 16
		Case "cap" : SceneFrames = 8
		Case "ali" : SceneFrames = 8
		Case "race" : SceneFrames = 8
		Case "term" : SceneFrames = 8
		Case "lab" : SceneFrames = 8
		Case "guard" : SceneFrames = 8
		Case "extra" : SceneFrames = 8
		Case "super" : SceneFrames = 8
		Case "jackpot" : SceneFrames = 8
		Case "stack" : SceneFrames = 8
		Case "tilt" : SceneFrames = 6
		Case "match" : SceneFrames = 8
		Case "arcade" : SceneFrames = 8
		Case "gd0" : SceneFrames = 1
		Case "gd1" : SceneFrames = 1
		Case "gd2" : SceneFrames = 1
		Case "g_clip" : SceneFrames = 6
		Case "g_chat" : SceneFrames = 2
		Case "g_boat" : SceneFrames = 8
		Case "g_cap" : SceneFrames = 1
		Case "g_tok" : SceneFrames = 2
		Case Else : SceneFrames = 1
	End Select
End Function
