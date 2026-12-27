// Made by game/vbs2js.mjs from the rules of the pinball table (script/*.vbs). Edit those, not this.
import { $T, $n, $tr, $eq, $and, $or, $not, $str, $mod, $idiv, $dim, $list, abs, int, fix, rnd, cint, clng, cdbl, csng, cstr, len, mid, left, right, ubound, split, array, sqr, sin, cos, tan, atn, asc, chr, instr, string, trim, rgb, sgn, isarray, isempty, getcustomparam, loadvalue, savevalue, playsound, stopsound, getballs, nudge, getref, ucase, lcase, isobject, log, timer } from "./vb.js";
export const ballsize = 25;
export const ballspergame = 3;
export const saverseconds = 14;
export const replayat = 250000000;
export const cgame = "LastInvention1";
export const maxballs = 6;
export const kscore = 0;
export const kextra = 1;
export const knext = 2;
export const kready = 3;
export const kneed = 4;
export const klocks = 5;
export const ktrains = 6;
export const kseed = 7;
export const krsis = 8;
export const kpops = 9;
export const kplayed = 10;
export const kdata = 18;
export const kagi = 22;
export const kprompt = 25;
export const kexlit = 26;
export const kvid = 27;
export const kguard = 28;
export const kroll = 29;
export const khard = 30;
export const kfinal = 31;
export const kfbits = 32;
export const kreplay = 33;
export const kchains = 34;
export const kbest = 35;
export const kswarms = 36;
export const kgen = 37;
export const kprompts = 38;
export const kspins = 39;
export const kvids = 40;
export const kextras = 41;
export const klocklit = 42;
export const kswarmneed = 43;
export const kswarmlit = 44;
export const kwon = 45;
export const klatn = 46;
export const klatlit = 47;
export const klats = 48;
export const kgames = 49;
export const kflights = 50;
export const kcap = 51;
export const kcapn = 52;
export const kali = 53;
export const kalin = 54;
export const kcharge = 55;
export const klaps = 56;
export const kfirst = 57;
export const kclips = 58;
export const nslot = 59;
export let p = $dim(3, 59);
export let cur = null;
export let players = null;
export let ballno = null;
export let ingame = null;
export let bip = null;
export let tilted = null;
export let tiltn = null;
export let waiting = null;
export let gt = null;
export let stagename = null;
export let stagesec = null;
export let capname = null;
stagename = array("DARTMOUTH 1956", "THE WINTER 1974", "TORONTO 2012", "SEOUL 2016", "THE FAB", "GIGAWATT CAMPUS", "THE EVAL LAB", "THE BOX");
stagesec = array(50, 55, 55, 55, 55, 60, 60, 60);
capname = array("NOTHING YET", "PERCEPTRON", "EXPERT SYSTEM", "DEEP NET", "LANGUAGE MODEL", "AGENT", "AGI");
export let arrowl = null;
export let stagel = null;
export let lanel = null;
export let datal = null;
export let agil = null;
export let multl = null;
export let droplamp = null;
export let seedl = null;
export let capl = null;
export let alil = null;
export let reddrops = null;
export let datat = null;
export let alll = $dim(79);
export let allx = $dim(79);
export let ally = $dim(79);
export let alln = null;
arrowl = array($T.l_aorbl, $T.l_arampl, $T.l_aloopl, $T.l_arampc, $T.l_aloopr, $T.l_arampr, $T.l_aorbr, $T.l_aseed);
stagel = array($T.l_stage1, $T.l_stage2, $T.l_stage3, $T.l_stage4, $T.l_stage5, $T.l_stage6, $T.l_stage7, $T.l_stage8);
lanel = array($T.l_laneg, $T.l_lanep, $T.l_laneu);
droplamp = array($T.l_dropr, $T.l_drope, $T.l_dropd);
datal = array($T.l_datad, $T.l_dataa, $T.l_datat, $T.l_dataa2);
agil = array($T.l_agia, $T.l_agig, $T.l_agii);
multl = array($T.l_mult2, $T.l_mult3, $T.l_mult4, $T.l_mult5);
seedl = array($T.l_seed1, $T.l_seed2, $T.l_seed3, $T.l_seed4);
capl = array($T.l_cap1, $T.l_cap2, $T.l_cap3, $T.l_cap4, $T.l_cap5, $T.l_cap6);
alil = array($T.l_ali1, $T.l_ali2, $T.l_ali3, $T.l_ali4, $T.l_ali5, $T.l_ali6);
reddrops = array($T.dropr, $T.drope, $T.dropd);
export function f(k) {
  let ret = 0;
  ret = p[cur][k];
  return ret;
}
export function setf(k, v) {
  p[cur][k] = v;
}
export function inc(k, n) {
  p[cur][k] = (p[cur][k] + n);
}
export function iif_(c, a, b) {
  let ret = 0;
  if ($tr(c)) {
    ret = a;
  } else {
    ret = b;
  }
  return ret;
}
export function pow2(n) {
  let ret = 0;
  ret = Math.pow(2, n);
  return ret;
}
export let seedball = null;
export let musvol = null;
export let musnow = null;
export let optvoice = null;
export function table1_init() {
  let x = null;
  musvol = 0.55;
  musnow = (-1);
  optvoice = 1;
  players = 1;
  cur = 0;
  ingame = false;
  bip = 0;
  gt = 0;
  laneball = null;
  alln = 0;
  for (x of $list($T.inserts)) {
    alll[alln] = x;
    allx[alln] = x.x;
    ally[alln] = x.y;
    alln = (alln + 1);
  }
  $T.orbitgate.isdropped = true;
  $T.divl.isdropped = true;
  $T.divr.isdropped = true;
  $T.seedk.enabled = true;
  seedball = $T.seedk.createball();
  seedball.color = rgb(200, 160, 255);
  $T.seedk.kick(180, 0.1);
  $T.seedk.enabled = false;
  loadscores();
  dmdinit();
  ridesinit();
  attract();
  if ($tr($eq(getcustomparam(1), "bot"))) {
    botinit();
  }
}
export function table1_optionevent(eventid) {
  optvoice = $T.table1.option("LUMEN speaks", 0, 1, 1, 1, 0, array("Off", "On"));
  musvol = $T.table1.option("Music volume", 0, 1, 0.05, 0.55, 1);
  if ($tr($and((musnow >= 0), $eq(duckt, 0)))) {
    musiclevel(1);
  }
}
export function table1_exit() {
  savescores();
}
export function isseed(b) {
  let ret = 0;
  ret = ($and($and((abs((b.x - 100)) < 55), (abs((b.y - 1262)) < 60)), (b.z < 60)));
  return ret;
}
export let duckt = null;
export let vot = null;
export let lastvo = null;
export let vorest = null;
export let vosame = null;
export let vosamen = null;
duckt = 0;
vot = 0;
lastvo = "";
vorest = 0;
vosame = 0;
vosamen = "";
export let voline = null;
export let vowait = null;
export let vowaitt = null;
vowait = "";
vowaitt = 0;
export const vostory = "|warn|incident|out|proposal|off1|off2|offwin|clips|box1|box2|box3|found|behind|win|good|over|turn|stage1|stage2|stage3|stage4|stage5|stage6|stage7|stage8|prompt|";
export function musiclevel(k) {
  playsound(($str("mus_") + $str(musnow)), (-1), (musvol * k), 0, 0, 0, 1, 0, 0);
}
export function music(n) {
  if ($tr($eq(n, musnow))) {
    return;
  }
  if ($tr((musnow >= 0))) {
    stopsound(($str("mus_") + $str(musnow)));
  }
  musnow = n;
  if ($tr((n >= 0))) {
    if ($tr((duckt > 0))) {
      playsound(($str("mus_") + $str(n)), (-1), (musvol * 0.3));
    } else {
      playsound(($str("mus_") + $str(n)), (-1), musvol);
    }
  }
}
export function sfx(n, v) {
  playsound(($str("sfx_") + $str(n)), 0, v);
}
export function voice(n) {
  let story = null;
  story = (instr(vostory, ($str(($str("|") + $str(n))) + $str("|"))) > 0);
  if ($tr($eq(optvoice, 0))) {
    return;
  }
  if ($tr((vot > 0))) {
    if ($tr(story)) {
      vowait = n;
      vowaitt = 80;
    }
    return;
  }
  if ($tr($and((vorest > 0), $not(story)))) {
    return;
  }
  if ($tr($and($eq(n, vosamen), (vosame > 0)))) {
    return;
  }
  let s = null;
  let k = null;
  let i = null;
  let d = null;
  s = 1;
  if ($tr(ingame)) {
    s = f(kcap);
  }
  s = iif_((s <= 2), 1, iif_((s <= 4), 2, 3));
  i = 0;
  for (d of $list(array(0, 1, (-1), 2, (-2)))) {
    if ($tr($and($and($eq(i, 0), ((s + d) >= 1)), ((s + d) <= 3)))) {
      i = instr(volist, ($str(($str(($str(($str("|") + $str(n))) + $str("_"))) + $str(((s + d))))) + $str("=")));
      if ($tr((i > 0))) {
        k = (s + d);
      }
    }
  }
  if ($tr($eq(i, 0))) {
    return;
  }
  i = ((i + len(n)) + 4);
  d = cint(mid(volist, i, (instr(i, volist, "|") - i)));
  lastvo = ($str(($str(($str("vo_") + $str(n))) + $str("_"))) + $str(k));
  playsound(lastvo, 0, 1);
  vot = (d + 3);
  duckt = (d + 3);
  vorest = (d + 28);
  vosame = 200;
  vosamen = n;
  if ($tr((musnow >= 0))) {
    musiclevel(0.35);
  }
}
export function voicestop() {
  vowait = "";
  vowaitt = 0;
  if ($tr((vot > 0))) {
    stopsound(lastvo);
    vot = 0;
    duckt = 1;
  }
}
export let msgt = null;
export let msgs = null;
export let msga = null;
export let msgb = null;
export let msgp = null;
export let qs = $dim(5);
export let qa = $dim(5);
export let qb = $dim(5);
export let qt = $dim(5);
export let qp = $dim(5);
export let qn = null;
msgt = 0;
msgp = 0;
qn = 0;
export function say(s, a, b, t, w) {
  if ($tr($and((msgt > 0), (w <= msgp)))) {
    if ($tr($and((w < msgp), (w < 2)))) {
      return;
    }
    if ($tr($and((w >= 2), (qn < 6)))) {
      qs[qn] = s;
      qa[qn] = a;
      qb[qn] = b;
      qt[qn] = t;
      qp[qn] = w;
      qn = (qn + 1);
      return;
    }
  }
  msgs = s;
  msga = a;
  msgb = b;
  msgt = t;
  msgp = w;
  scname = "";
}
export function msgclear() {
  msgt = 0;
  msgp = 0;
  qn = 0;
}
export function msgtick() {
  let i = null;
  if ($tr((msgt > 0))) {
    msgt = (msgt - 1);
  }
  if ($tr($and($eq(msgt, 0), (qn > 0)))) {
    msgs = qs[0];
    msga = qa[0];
    msgb = qb[0];
    msgt = qt[0];
    msgp = qp[0];
    scname = "";
    qn = (qn - 1);
    for (i = 0; i <= (qn - 1); i += 1) {
      qs[i] = qs[(i + 1)];
      qa[i] = qa[(i + 1)];
      qb[i] = qb[(i + 1)];
      qt[i] = qt[(i + 1)];
      qp[i] = qp[(i + 1)];
    }
  }
}
export let statt = null;
export let statpage = null;
statt = 0;
statpage = 0;
export function draw() {
  let i = null;
  let b = null;
  textbegin();
  b = $eq(($mod(int((gt * 1.2)), 2)), 0);
  if ($tr(vidon)) {
    viddraw();
  } else if ($tr(enton)) {
    entdraw();
  } else if ($tr(bonon)) {
    bondraw();
  } else if ($tr(maton)) {
    matdraw();
  } else if ($tr($not(ingame))) {
    attractdraw();
  } else if ($tr((msgt > 0))) {
    raceoff();
    scene(msgs);
    if ($tr($eq(msgb, ""))) {
      textc(msga, 2, "w", 19);
    } else {
      textc(msga, 2, "w", 8);
      textc(msgb, 1, "c", 39);
    }
  } else if ($tr((statpage > 0))) {
    raceoff();
    statusdraw();
  } else if ($tr($or(laton, (latwait > 0)))) {
    raceoff();
    scene(iif_(lathot, "lathot", "lat"));
    textc(num(f(kscore)), 2, "w", 2);
    textc(latline, 1, iif_(lathot, "r", "c"), 28);
    textc(($str("OUT IN ") + $str(int((latt / 10)))), 0, "a", 51);
  } else {
    scene(backscene());
    textc(num(f(kscore)), 2, "w", 1);
    textc(infoline(), 1, iif_($and((warnt > 0), b), "r", "c"), 25);
    if ($tr($and((players > 1), $eq($mod(int((gt / 3)), 2), 0)))) {
      i = ($mod(int((gt / 6)), players));
      textat(($str(($str(($str("P") + $str(((i + 1))))) + $str(" "))) + $str(num(p[i][kscore]))), 0, "a", 3, 43);
    } else {
      textat(($str(($str(($str(($str("BALL ") + $str(ballno))) + $str("  "))) + $str(f(kcap)))) + $str("X")), 0, "a", 3, 43);
    }
    if ($tr((timerleft() >= 0))) {
      textr(($str(($str(timername()) + $str(" "))) + $str(timerleft())), 0, iif_($and((timerleft() < 10), b), "r", "g"), 190, 43);
    } else {
      textr(($str(($str("DOOM ") + $str(doom()))) + $str("%")), 0, iif_((doom() >= 60), "r", "g"), 190, 43);
    }
    racedraw();
  }
  textend();
}
export function backscene() {
  let ret = 0;
  if ($tr($eq(finon, 1))) {
    ret = "good";
  } else if ($tr($eq(finon, 2))) {
    ret = "turn";
  } else if ($tr(hardon)) {
    ret = "hard";
  } else if ($tr((warnt > 0))) {
    ret = "warn";
  } else if ($tr((fundt > 0))) {
    ret = "fund";
  } else if ($tr(loopon)) {
    ret = "loop";
  } else if ($tr(rsion)) {
    ret = "rsi";
  } else if ($tr(trainon)) {
    ret = "train";
  } else if ($tr(swarmon)) {
    ret = "swarm";
  } else if ($tr((moden >= 0))) {
    ret = ($str("score") + $str(((moden + 1))));
  } else {
    ret = ($str("score") + $str(((f(knext) + 1))));
  }
  return ret;
}
export function timername() {
  let ret = 0;
  if ($tr(hardon)) {
    ret = "TAKEOFF";
  } else if ($tr((warnt > 0))) {
    ret = "WARNING";
  } else if ($tr((fundt > 0))) {
    ret = "FUNDING";
  } else {
    ret = "BUDGET";
  }
  return ret;
}
export function timerleft() {
  let ret = 0;
  ret = (-1);
  if ($tr(hardon)) {
    if ($tr((hardt > 0))) {
      ret = int(((hardt / 10) + 0.9));
    }
  } else if ($tr((warnt > 0))) {
    ret = int(((warnt / 10) + 0.9));
  } else if ($tr((fundt > 0))) {
    ret = int(((fundt / 10) + 0.9));
  } else if ($tr((moden >= 0))) {
    ret = int((budt + 0.9));
  }
  return ret;
}
export function gamesplayed() {
  let ret = 0;
  let i = null;
  ret = 0;
  for (i = 0; i <= 5; i += 1) {
    if ($tr(!$eq(($and(f(kgames), Math.pow(2, i))), 0))) {
      ret = (ret + 1);
    }
  }
  return ret;
}
export function doom() {
  let ret = 0;
  let d = null;
  d = (((34 + (((f(kcap) - f(kali))) * 15)) - (f(kali) * 3)) + (f(kcap) * 2));
  if ($tr($eq(finon, 2))) {
    d = 99;
  }
  if ($tr($eq(finon, 1))) {
    d = 1;
  }
  if ($tr((d < 1))) {
    d = 1;
  }
  if ($tr((d > 99))) {
    d = 99;
  }
  ret = d;
  return ret;
}
export function roadname(k) {
  let ret = 0;
  ret = array("LEFT ORBIT", "LEFT RAMP", "LEFT LOOP", "MIDDLE RAMP", "RIGHT LOOP", "RIGHT RAMP", "RIGHT ORBIT", "THE SEED", "TERMINAL", "THE LAB")[k];
  return ret;
}
export function pct() {
  let ret = 0;
  ret = ($str(($str(" ") + $str(((86 + $mod(((int((gt / 2.3)) * 7)), 13)))))) + $str("%"));
  return ret;
}
export function infoline() {
  let ret = 0;
  let k = null;
  let n = null;
  let s = null;
  if ($tr(tilted)) {
    ret = "TILT";
    return ret;
  }
  if ($tr(waiting)) {
    ret = iif_($eq($mod(int((gt / 3)), 2), 0), ($str("NEXT: THE LIT LANE") + $str(pct())), "OR HOLD LEFT FLIPPER");
    return ret;
  }
  if ($tr($eq(finon, 1))) {
    n = 0;
    for (k = 0; k <= 6; k += 1) {
      if ($tr($eq(($and(f(kfbits), Math.pow(2, k))), 0))) {
        n = (n + 1);
      }
    }
    if ($tr($eq(n, 0))) {
      ret = "NEXT: INTO THE CORE 99%";
    } else {
      ret = ($str(n) + $str(iif_($eq(n, 1), " SHOT LEFT", " SHOTS LEFT")));
    }
    return ret;
  }
  if ($tr($eq(finon, 2))) {
    ret = iif_(alldown(), "OFF SWITCH: MIDDLE RAMP", ($str(($str("CLEAR R-E-D ") + $str(((3 - offn))))) + $str(" TO GO")));
    return ret;
  }
  if ($tr(hardon)) {
    ret = ($str("EVERY SHOT ") + $str(mil(hardv)));
    return ret;
  }
  if ($tr((warnt > 0))) {
    ret = "RIGHT RAMP. NOW.";
    return ret;
  }
  if ($tr((fundt > 0))) {
    ret = ($str("NEXT: A SIDE RAMP") + $str(pct()));
    return ret;
  }
  if ($tr(loopon)) {
    ret = iif_((looplaps >= 8), "BANK IT. BOTH FLIPPERS.", ($str(($str(($str("LAP ") + $str(looplaps))) + $str("  "))) + $str(num(loopval()))));
    return ret;
  }
  if ($tr($and((moden >= 0), ($or($not(($or($or(trainon, rsion), swarmon))), $eq($mod(int((gt / 3)), 2), 0)))))) {
    ret = modeline();
    return ret;
  }
  if ($tr(trainon)) {
    if ($tr($eq(trainbits, 15))) {
      ret = "GROK IT: MIDDLE RAMP";
    } else {
      ret = ($str("RED ARROWS ") + $str(mil((trainv * stack()))));
    }
  } else if ($tr(rsion)) {
    ret = iif_($eq($mod(int((gt / 3)), 2), 0), "LOOPS FEED THE LOOP", ($str("MIDDLE RAMP ") + $str(mil((rsiv * stack())))));
  } else if ($tr(swarmon)) {
    ret = "RAMPS ADD AGENTS";
  } else if ($tr($eq(f(kfinal), 1))) {
    ret = "NEXT: TERMINAL 100%";
  } else if ($tr($eq(f(khard), 1))) {
    ret = "TERMINAL: HARD TAKEOFF";
  } else if ($tr($eq(f(kready), 1))) {
    ret = ($str("NEXT: TERMINAL") + $str(pct()));
  } else if ($tr($eq(f(klocklit), 1))) {
    ret = ($str("NEXT: MIDDLE RAMP") + $str(pct()));
  } else if ($tr($eq(f(klatlit), 1))) {
    ret = ($str("NEXT: RIGHT RAMP") + $str(pct()));
  } else if ($tr($eq(f(kcharge), 1))) {
    ret = ($str("NEXT: A LOOP") + $str(pct()));
  } else {
    ret = ($str(($str(($str("NEXT: ") + $str(f(kneed)))) + $str(iif_($eq(f(kneed), 1), " RAMP", " RAMPS")))) + $str(pct()));
  }
  return ret;
}
export let rival = $dim(2);
export let racevis = null;
racevis = false;
export function lead() {
  let ret = 0;
  ret = rival[0];
  if ($tr((rival[1] > ret))) {
    ret = rival[1];
  }
  if ($tr((rival[2] > ret))) {
    ret = rival[2];
  }
  return ret;
}
export function mine() {
  let ret = 0;
  ret = ((((f(kcap) - 1)) * 20) + (f(kcapn) * 6.6));
  if ($tr((ret > 100))) {
    ret = 100;
  }
  return ret;
}
export function racek() {
  let ret = 0;
  if ($tr($eq(f(kfirst), 1))) {
    ret = 2;
  } else if ($tr($and((lead() >= 100), (f(kcap) < 6)))) {
    ret = 0.5;
  } else {
    ret = 1;
  }
  return ret;
}
export function racetick() {
  let i = null;
  if ($tr($or($or($or(waiting, vidon), laton), $eq(bip, 0)))) {
    return;
  }
  for (i = 0; i <= 2; i += 1) {
    if ($tr((rival[i] < 100))) {
      rival[i] = (rival[i] + (((0.016 + (0.004 * i))) * ((0.4 + (rnd() * 1.2)))));
      if ($tr((rival[i] >= 100))) {
        rival[i] = 100;
        if ($tr((f(kcap) < 6))) {
          say("warn", array("HELIOS", "MERIDIAN", "OBSIDIAN")[i], "REACHED AGI FIRST", 28, 4);
          sfx("fail", 0.8);
          voice("behind");
        }
      }
    }
  }
}
export function poach() {
  let i = null;
  let b = null;
  b = 0;
  for (i = 1; i <= 2; i += 1) {
    if ($tr((rival[i] > rival[b]))) {
      b = i;
    }
  }
  if ($tr((rival[b] >= 100))) {
    return;
  }
  rival[b] = (rival[b] - 5);
  if ($tr((rival[b] < 0))) {
    rival[b] = 0;
  }
  if ($tr($eq(msgt, 0))) {
    say("race", "POACHED", ($str(array("HELIOS", "MERIDIAN", "OBSIDIAN")[b]) + $str(" LOSES A YEAR")), 12, 1);
  }
}
export function racedraw() {
  let i = null;
  for (i = 0; i <= 2; i += 1) {
    spr((36 + i), ($str("r") + $str(((i + 1)))), (8 + (rival[i] * 1.76)), 58);
  }
  spr(39, "r0", (8 + (mine() * 1.76)), 63);
  racevis = true;
}
export function raceoff() {
  let i = null;
  if ($tr($not(racevis))) {
    return;
  }
  for (i = 36; i <= 39; i += 1) {
    sproff(i);
  }
  racevis = false;
}
export function statusdraw() {
  let n = null;
  let d = null;
  scene("dark");
  d = stagesat(2);
  n = stagesat(1);
  { const _s3570 = $mod(((statpage - 1)), 12);
  if ($eq(_s3570, 0)) {
    textc("LUMEN", 1, "a", 6);
    textc(capname[f(kcap)], 1, "w", 25);
    textc(($str("SCORES X") + $str(f(kcap))), 1, "c", 43);
  } else if ($eq(_s3570, 1)) {
    textc("ALIGNMENT", 1, "c", 6);
    textc(($str(($str("STEP ") + $str(f(kali)))) + $str(" OF 6")), 1, "w", 25);
    textc(($str(($str("P(DOOM) ") + $str(doom()))) + $str("%")), 1, iif_((doom() >= 60), "r", "g"), 43);
  } else if ($eq(_s3570, 2)) {
    textc("STAGES", 1, "a", 6);
    textc(($str(n) + $str(" SEEN")), 1, "w", 25);
    textc(($str(d) + $str(" FINISHED")), 1, "c", 43);
  } else if ($eq(_s3570, 3)) {
    textc("TRAINING RUN", 1, "a", 6);
    textc(($str(($str(($str("LOCKED ") + $str(f(klocks)))) + $str(" OF "))) + $str(locksneed())), 1, "w", 25);
    textc(($str("PLAYED ") + $str(f(ktrains))), 1, "c", 43);
  } else if ($eq(_s3570, 4)) {
    textc("THE SEED", 1, "a", 6);
    textc(($str(((seedneed() - f(kseed)))) + $str(iif_($eq((seedneed() - f(kseed)), 1), " MORE HIT", " MORE HITS"))), 1, "w", 25);
    textc(($str("PLAYED ") + $str(f(krsis))), 1, "c", 43);
  } else if ($eq(_s3570, 5)) {
    textc("SWARM", 1, "a", 6);
    textc(iif_($eq(f(kswarmlit), 1), "READY AT A LOOP", ($str(((f(kswarmneed) - f(kpops)))) + $str(" MORE BUMPERS"))), 1, "w", 25);
    textc(($str("PLAYED ") + $str(f(kswarms))), 1, "c", 43);
  } else if ($eq(_s3570, 6)) {
    textc("BONUS", 1, "a", 6);
    textc(mil(bonusnow()), 1, "w", 25);
    textc(($str(($str(($str("TIMES ") + $str(mult))) + $str(" TIMES "))) + $str(f(kali))), 1, "c", 43);
  } else if ($eq(_s3570, 7)) {
    textc("THE RACE", 1, "a", 6);
    textc(iif_($eq(f(kfirst), 1), "YOU WERE FIRST", iif_((lead() >= 100), "YOU ARE BEHIND", ($str(($str("LEADER AT ") + $str(int(lead())))) + $str("%")))), 1, "w", 25);
    textc(($str("STAGE SCORES X") + $str(racek())), 1, "c", 43);
  } else if ($eq(_s3570, 8)) {
    textc("LATENT SPACE", 1, "a", 6);
    textc(iif_($eq(f(klatlit), 1), "OPEN: RIGHT RAMP", ($str(((3 - f(klatn)))) + $str(" MORE RIGHT RAMPS"))), 1, "w", 25);
    textc(($str("BEEN IN ") + $str(f(klats))), 1, "c", 43);
  } else if ($eq(_s3570, 9)) {
    textc("FLIGHTS", 1, "a", 6);
    textc(($str(f(kflights)) + $str(" INTO THE CORE")), 1, "w", 25);
    textc(($str(f(klaps)) + $str(iif_($eq(f(klaps), 1), " LAP ROUND IT", " LAPS ROUND IT"))), 1, "c", 43);
  } else if ($eq(_s3570, 10)) {
    textc("THE LAB", 1, "a", 6);
    textc(($str(gamesplayed()) + $str(" OF 6 PLAYED")), 1, "w", 25);
    textc("ALL SIX: 25 MILLION", 0, "c", 48);
  } else if ($eq(_s3570, 11)) {
    textc("LAST INVENTOR", 1, "a", 6);
    textc(($str(($str(hsn[0]) + $str(" "))) + $str(num(hss[0]))), 1, "w", 25);
    textc(($str("FREE BALL AT ") + $str(mil(replayat))), 0, "c", 48);
  } }
}
export let hsn = $dim(4);
export let hss = $dim(4);
export function loadscores() {
  let i = null;
  let v = null;
  let a = null;
  let dn = null;
  let ds = null;
  dn = array("IJG", "ADA", "TUR", "VNN", "WTM");
  ds = array(3000000000, 1200000000, 600000000, 300000000, 150000000);
  for (i = 0; i <= 4; i += 1) {
    hsn[i] = dn[i];
    hss[i] = ds[i];
    v = loadvalue(cgame, ($str("HS") + $str(i)));
    if ($tr(!$eq(v, ""))) {
      a = split(v, "|");
      if ($tr($eq(ubound(a), 1))) {
        hsn[i] = a[0];
        hss[i] = cdbl(a[1]);
      }
    }
  }
  loopbest = 4;
  v = loadvalue(cgame, "LOOP");
  if ($tr(!$eq(v, ""))) {
    loopbest = clng(v);
    if ($tr($or((loopbest < 4), (loopbest > 9)))) {
      loopbest = 4;
    }
  }
}
export function savescores() {
  let i = null;
  if ($tr(!$eq(botmode, ""))) {
    return;
  }
  savevalue(cgame, "LOOP", cstr(loopbest));
  for (i = 0; i <= 4; i += 1) {
    savevalue(cgame, ($str("HS") + $str(i)), ($str(($str(hsn[i]) + $str("|"))) + $str(fixs(hss[i]))));
  }
}
export let online = null;
export let topn = $dim(9);
export let tops = $dim(9);
export let topcount = null;
export let miner = null;
online = false;
topcount = 0;
miner = 0;
export function boardread() {
  let i = null;
  let v = null;
  let a = null;
  online = ($eq(loadvalue(cgame, "ONLINE"), "1"));
  if ($tr($not(online))) {
    return;
  }
  topcount = 0;
  miner = 0;
  for (i = 0; i <= 9; i += 1) {
    v = loadvalue(cgame, ($str("TOP") + $str(i)));
    if ($tr($eq(v, ""))) {
      break;
    }
    a = split(v, "|");
    if ($tr(!$eq(ubound(a), 1))) {
      break;
    }
    topn[i] = ucase(a[0]);
    tops[i] = cdbl(a[1]);
    topcount = (i + 1);
  }
  v = loadvalue(cgame, "MINE");
  if ($tr(!$eq(v, ""))) {
    a = split(v, "|");
    miner = clng(a[0]);
  }
}
export function toprow(i, y) {
  if ($tr((i >= topcount))) {
    return;
  }
  textat(($str(($str(((i + 1))) + $str(" "))) + $str(left(topn[i], 12))), 0, iif_($eq((i + 1), miner), "a", "c"), 10, y);
  textr(num(tops[i]), 0, "w", 184, y);
}
export function rank(s) {
  let ret = 0;
  let i = null;
  ret = (-1);
  for (i = 0; i <= 4; i += 1) {
    if ($tr((s > hss[i]))) {
      ret = i;
      return ret;
    }
  }
  return ret;
}
export let enton = null;
export let entp = null;
export let entpos = null;
export let entch = null;
export let enttxt = null;
export let entrank = null;
export let entidle = null;
export let letters = null;
enton = false;
letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?-.";
export function enternext() {
  let b = null;
  let i = null;
  boardread();
  if ($tr(online)) {
    b = 0;
    for (i = 0; i <= (players - 1); i += 1) {
      if ($tr((p[i][kscore] > b))) {
        b = p[i][kscore];
      }
    }
    if ($tr($and($eq(botmode, ""), (b > 0)))) {
      savevalue(cgame, "POST", fixs(b));
    }
    enton = false;
    savescores();
    matchstart();
    return;
  }
  while ($tr((entp < players))) {
    entrank = rank(p[entp][kscore]);
    if ($tr((entrank >= 0))) {
      enton = true;
      entpos = 0;
      entch = 1;
      enttxt = "";
      entidle = 0;
      sfx("jackpot", 0.8);
      return;
    }
    entp = (entp + 1);
  }
  enton = false;
  savescores();
  matchstart();
}
export function entmove(d) {
  entch = (entch + d);
  entidle = 0;
  if ($tr((entch < 1))) {
    entch = len(letters);
  }
  if ($tr((entch > len(letters)))) {
    entch = 1;
  }
  sfx("roll", 0.6);
}
export function entpick() {
  let i = null;
  enttxt = ($str(enttxt) + $str(mid(letters, entch, 1)));
  entpos = (entpos + 1);
  entidle = 0;
  sfx("tick", 0.8);
  if ($tr((entpos < 3))) {
    return;
  }
  for (i = 4; i >= (entrank + 1); i += (-1)) {
    hsn[i] = hsn[(i - 1)];
    hss[i] = hss[(i - 1)];
  }
  hsn[entrank] = enttxt;
  hss[entrank] = p[entp][kscore];
  cnt(29);
  entp = (entp + 1);
  enternext();
}
export function entdraw() {
  raceoff();
  scene("title");
  textc(iif_($eq(entrank, 0), "THE LAST INVENTOR", ($str(($str(($str("PLAYER ") + $str(((entp + 1))))) + $str(" IS NUMBER "))) + $str(((entrank + 1))))), 1, "a", 3);
  textc(($str(enttxt) + $str(iif_($eq($mod(int((gt * 1.5)), 2), 0), mid(letters, entch, 1), " "))), 2, "w", 21);
  textc("FLIPPERS CHOOSE, START KEEPS", 0, "c", 51);
}
export let maton = null;
export let matt = null;
export let matn = null;
maton = false;
export function matchstart() {
  maton = true;
  matt = 0;
  matn = (int((rnd() * 10)) * 10);
  music(0);
}
export function mattick() {
  let i = null;
  let w = null;
  matt = (matt + 1);
  if ($tr($and((matt < 25), $eq($mod(matt, 2), 0)))) {
    sfx("roll", 0.5);
  }
  if ($tr($eq(matt, 28))) {
    w = false;
    for (i = 0; i <= (players - 1); i += 1) {
      if ($tr($eq((p[i][kscore] - (fix((p[i][kscore] / 100)) * 100)), matn))) {
        w = true;
      }
    }
    if ($tr(w)) {
      sfx("knock", 1);
      cnt(30);
    }
    matn = (matn + iif_(w, 1000, 0));
  }
  if ($tr($eq(matt, 70))) {
    maton = false;
    attract();
  }
}
export function matdraw() {
  let i = null;
  let s = null;
  raceoff();
  scene("match");
  if ($tr((matt < 28))) {
    textc(right(($str("0") + $str(((int((rnd() * 10)) * 10)))), 2), 2, "w", 4);
  } else {
    textc(right(($str("0") + $str(($mod(matn, 100)))), 2), 2, "w", 4);
  }
  s = "";
  for (i = 0; i <= (players - 1); i += 1) {
    s = ($str(($str(s) + $str(right(($str("0") + $str(cstr(clng((p[i][kscore] - (fix((p[i][kscore] / 100)) * 100)))))), 2)))) + $str("  "));
  }
  textc(trim(s), 1, "c", 28);
  if ($tr((matt >= 28))) {
    textc(iif_((matn >= 1000), "A MATCH. WITHIN THE ERROR BARS.", "NO MATCH. AS PREDICTED."), 0, "a", 51);
  }
}
export let ringa = $dim(2);
export let ringv = null;
export let eyek = null;
export let gimode = null;
ringv = 0;
eyek = 0;
gimode = (-1);
export let meters = null;
export let ledmat = null;
export function animtimer_timer() {
  let k = null;
  let i = null;
  let b = null;
  let far = null;
  let c = null;
  gt = (gt + 0.1);
  k = 0.25;
  if ($tr(ingame)) {
    k = (0.2 + (f(kcap) * 0.22));
  }
  if ($tr($or($or(hardon, (finon > 0)), loopon))) {
    k = 2.6;
  }
  if ($tr(rsion)) {
    k = 2;
  }
  if ($tr(tilted)) {
    k = 0;
  }
  ringv = (ringv + (((k - ringv)) * 0.04));
  ringa[0] = (ringa[0] + (ringv * 1.9));
  ringa[1] = (ringa[1] - (ringv * 2.7));
  ringa[2] = (ringa[2] + (ringv * 3.6));
  disctick();
  $T.ring0.rotx = ringa[0];
  $T.ring0.roty = (20 * sin((gt * 0.11)));
  $T.ring1.roty = ringa[1];
  $T.ring1.rotx = (90 + (25 * sin((gt * 0.07))));
  $T.ring2.rotx = (ringa[2] * 0.7);
  $T.ring2.roty = ringa[2];
  far = 99999;
  b = null;
  if ($tr(ingame)) {
    for (c of $list(getballs())) {
      if ($tr($and($and((c.z > (-8)), (c.x < 860)), $not(isseed(c))))) {
        k = (abs((c.x - 437)) + abs((c.y - 620)));
        if ($tr((k < far))) {
          far = k;
          b = c;
        }
      }
    }
  }
  if ($tr((b === null))) {
    $T.eye.x = ($T.eye.x + (((437 - $T.eye.x)) * 0.1));
    $T.eye.y = ($T.eye.y + (((620 - $T.eye.y)) * 0.1));
  } else {
    k = (sqr((Math.pow(((b.x - 437)), 2) + Math.pow(((b.y - 620)), 2))) + 1);
    $T.eye.x = ($T.eye.x + ((((437 + ((((b.x - 437)) / k) * 26)) - $T.eye.x)) * 0.2));
    $T.eye.y = ($T.eye.y + ((((620 + ((((b.y - 620)) / k) * 26)) - $T.eye.y)) * 0.2));
  }
  if ($tr((eyek > 0))) {
    eyek = (eyek - 0.04);
  }
  $T.eye.blenddisablelighting = ((1.2 + (eyek * 6)) + (0.5 * sin((gt * 0.6))));
  magnettick();
  southwatch();
}
export function setgi(m) {
  let x = null;
  let c = null;
  let i = null;
  if ($tr($eq(m, gimode))) {
    return;
  }
  gimode = m;
  c = array(rgb(255, 214, 150), rgb(120, 170, 255), rgb(255, 190, 80), rgb(210, 225, 255), rgb(190, 120, 255), rgb(255, 150, 60), rgb(110, 240, 200), rgb(255, 70, 60), rgb(120, 80, 255), rgb(30, 40, 90), rgb(255, 180, 40), rgb(180, 110, 255), rgb(90, 255, 130), rgb(255, 255, 255), rgb(0, 0, 0), rgb(255, 220, 150), rgb(255, 30, 20))[m];
  i = array(1.4, 1.3, 1.4, 1.5, 1.5, 1.5, 1.4, 1.4, 1.2, 0.5, 2.2, 1.8, 2.0, 2.4, 0, 2.5, 1.8)[m];
  for (x of $list($T.gi)) {
    x.color = c;
    x.intensity = i;
  }
  $T.gi1.color = c;
  $T.gi2.color = c;
  $T.gi3.color = c;
  $T.gi4.color = c;
}
export function pickgi() {
  if ($tr(tilted)) {
    setgi(14);
  } else if ($tr($eq(finon, 1))) {
    setgi(15);
  } else if ($tr($or($eq(finon, 2), (warnt > 0)))) {
    setgi(16);
  } else if ($tr(hardon)) {
    setgi(13);
  } else if ($tr($or(laton, (latwait > 0)))) {
    setgi(9);
  } else if ($tr($and(trainon, rsion))) {
    setgi(iif_($eq($mod(int((gt / 3)), 2), 0), 10, 11));
  } else if ($tr(trainon)) {
    setgi(10);
  } else if ($tr(rsion)) {
    setgi(11);
  } else if ($tr(swarmon)) {
    setgi(12);
  } else if ($tr((fundt > 0))) {
    setgi(8);
  } else if ($tr((moden >= 0))) {
    setgi(moden);
  } else {
    setgi(f(knext));
  }
}
export let magon = null;
export let maghold = null;
export let magrest = null;
export let magmean = null;
magon = false;
maghold = 0;
magrest = 0;
magmean = false;
export function magnettick() {
  let b = null;
  let dx = null;
  let dy = null;
  let r = null;
  if ($tr((magrest > 0))) {
    magrest = (magrest - 1);
    return;
  }
  if ($tr($or($not(magon), $not(ingame)))) {
    maghold = 0;
    return;
  }
  for (b of $list(getballs())) {
    dx = (437 - b.x);
    dy = (1150 - b.y);
    r = sqr(((dx * dx) + (dy * dy)));
    if ($tr($and($and($and((r < 85), (b.z < 40)), (b.z > 0)), ((abs(b.velx) + abs(b.vely)) < 45)))) {
      if ($tr($eq(maghold, 0))) {
        sfx("magnet", 0.8);
        cnt(31);
        eyek = 1;
      }
      maghold = (maghold + 1);
      b.velx = ((b.velx * 0.6) + (dx * 0.12));
      b.vely = ((b.vely * 0.6) + (dy * 0.12));
      if ($tr((maghold > 75))) {
        if ($tr(magmean)) {
          b.velx = ((iif_((rnd() < 0.5), (-26), 26) + (6 * rnd())) - 3);
          b.vely = (6 + (6 * rnd()));
        } else {
          b.velx = ((40 * rnd()) - 20);
          b.vely = ((-24) - (10 * rnd()));
        }
        maghold = 0;
        magrest = 400;
      }
      return;
    }
  }
  maghold = 0;
}
export let attt = null;
export let played1 = null;
attt = 0;
played1 = false;
export function attract() {
  ingame = false;
  attt = 0;
  trainon = false;
  rsion = false;
  swarmon = false;
  hardon = false;
  finon = 0;
  moden = (-1);
  fundt = 0;
  warnt = 0;
  magon = false;
  bonon = false;
  loopstop();
  msgclear();
  voicestop();
  music(0);
  setgi(0);
  raceoff();
}
export function attracttick() {
  let i = null;
  attt = (attt + 1);
  if ($tr($eq($mod(attt, 20), 1))) {
    boardread();
  }
  if ($tr($eq($mod(attt, 55), 0))) {
    setgi($mod(($idiv(attt, 55)), 8));
  }
  for (i = 0; i <= (alln - 1); i += 1) {
    { const _s6768 = $mod(($idiv(attt, 80)), 5);
    if ($eq(_s6768, 0)) {
      alll[i].state = abs((($mod(((ally[i] + (attt * 60))), 480)) < 200));
    } else if ($eq(_s6768, 1)) {
      alll[i].state = abs((($mod((((clng(sqr((Math.pow(((allx[i] - 437)), 2) + Math.pow(((ally[i] - 620)), 2)))) + 100000) - (attt * 40))), 330)) < 130));
    } else if ($eq(_s6768, 2)) {
      alll[i].state = abs((($mod(((allx[i] + (attt * 50))), 420)) < 180));
    } else if ($eq(_s6768, 3)) {
      alll[i].state = abs($eq($mod(((i + $idiv(attt, 2))), 3), 0));
    } else if ($eq(_s6768, 4)) {
      alll[i].state = abs((($mod((((ally[i] + 100000) - (attt * 70))), 600)) < 220));
    } }
  }
}
export function attractdraw() {
  let k = null;
  let i = null;
  k = $mod(($idiv(attt, 45)), 15);
  raceoff();
  if ($tr($and($and($eq(k, 7), online), (topcount > 5)))) {
    k = 15;
  }
  if ($tr($and(($or($eq(k, 1), $eq(k, 7))), $not(played1)))) {
    k = 0;
  }
  { const _s7007 = k;
  if ($eq(_s7007, 0) || $eq(_s7007, 6)) {
    scene("title");
    textc("LAST INVENTION", 2, "w", 3);
    if ($tr($eq($mod(int(gt), 2), 0))) {
      textc("PRESS START", 1, "c", 43);
    }
  } else if ($eq(_s7007, 1) || $eq(_s7007, 7)) {
    scene("dark");
    if ($tr((players > 2))) {
      for (i = 0; i <= (players - 1); i += 1) {
        textat(($str("P") + $str(((i + 1)))), 0, "a", 40, (3 + (i * 9)));
        textr(num(p[i][kscore]), 0, "w", 152, (3 + (i * 9)));
      }
    } else {
      textc("LAST GAME", iif_($eq(players, 2), 0, 1), "a", iif_($eq(players, 2), 0, 2));
      for (i = 0; i <= (players - 1); i += 1) {
        textc(num(p[i][kscore]), 1, "w", iif_($eq(players, 2), (9 + (i * 16)), 21));
      }
    }
  } else if ($eq(_s7007, 2)) {
    scene("dark");
    textc("THE LAST INVENTOR", 1, "a", 3);
    if ($tr($and(online, (topcount > 0)))) {
      textc(topn[0], 1, "c", 22);
      textc(num(tops[0]), 1, "w", 42);
    } else {
      textc(hsn[0], 1, "c", 22);
      textc(num(hss[0]), 1, "w", 42);
    }
  } else if ($eq(_s7007, 15)) {
    scene("dark");
    for (i = 5; i <= 9; i += 1) {
      toprow(i, (((i - 5)) * 8));
    }
  } else if ($eq(_s7007, 3)) {
    scene("dark");
    if ($tr($and(online, (topcount > 1)))) {
      for (i = 1; i <= 4; i += 1) {
        toprow(i, (3 + (((i - 1)) * 9)));
      }
    } else {
      for (i = 1; i <= 4; i += 1) {
        textat(($str(($str(((i + 1))) + $str(" "))) + $str(hsn[i])), 0, "c", 24, (3 + (((i - 1)) * 9)));
        textr(num(hss[i]), 0, "w", 168, (3 + (((i - 1)) * 9)));
      }
    }
  } else if ($eq(_s7007, 4)) {
    scene(($str("stage") + $str(((1 + $mod(($idiv(attt, 540)), 8))))));
    textc("EIGHT STAGES", 1, "w", 3);
    textc("1956 TO THE END", 1, "a", 43);
  } else if ($eq(_s7007, 5)) {
    scene("train");
    textc("TRAINING RUN", 2, "w", 3);
    textc("LOSS GOES DOWN. USUALLY.", 0, "c", 51);
  } else if ($eq(_s7007, 8)) {
    scene("rsi");
    textc("IT IMPROVES", 1, "w", 3);
    textc("ITSELF", 1, "w", 22);
    textc("YOU ARE STILL NEEDED. FOR NOW.", 0, "c", 51);
  } else if ($eq(_s7007, 9)) {
    scene("m8");
    textc("DO NOT OPEN", 1, "r", 2);
    textc("THE BOX", 2, "w", 19);
  } else if ($eq(_s7007, 10)) {
    scene("swarm");
    textc("SWARM", 2, "w", 2);
    textc("COPIES OF COPIES", 0, "c", 51);
  } else if ($eq(_s7007, 12)) {
    scene("loop");
    textc("THE LOOP", 2, "w", 2);
    textc(($str(($str("RECORD: ") + $str(loopbest))) + $str(" LAPS BANKED")), 0, "c", 51);
  } else if ($eq(_s7007, 13)) {
    scene("lathot");
    textc("LATENT SPACE", 1, "w", 3);
    textc("FIND THE FEATURE", 1, "c", 42);
  } else if ($eq(_s7007, 14)) {
    scene("arcade");
    textc("SIX GAMES", 2, "w", 3);
    textc("ONE OF THEM IS A CAPTCHA", 0, "c", 51);
  } else if ($eq(_s7007, 11)) {
    scene("turn");
    textc("ALIGN IT", 1, "w", 3);
    textc("BEFORE IT IS TOO LATE", 0, "r", 51);
  } }
}
export function startgame() {
  setbits = 0;
  resn[0] = (-1);
  resn[1] = (-1);
  resn[2] = (-1);
  resn[3] = (-1);
  let i = null;
  let j = null;
  players = 1;
  played1 = true;
  for (i = 0; i <= 3; i += 1) {
    for (j = 0; j <= nslot; j += 1) {
      p[i][j] = 0;
    }
    p[i][kready] = 1;
    p[i][knext] = 0;
    p[i][kneed] = 2;
    p[i][kgen] = 1;
    p[i][kswarmneed] = 40;
    p[i][kcap] = 1;
    p[i][kali] = 1;
  }
  for (i = 0; i <= 2; i += 1) {
    rival[i] = (4 + (i * 3));
  }
  ingame = true;
  ballno = 1;
  cur = 0;
  bip = 0;
  voice("hello");
  newball(false);
}
export function addplayer() {
  if ($tr($and((players < 4), $eq(ballno, 1)))) {
    players = (players + 1);
    say("title", ($str("PLAYER ") + $str(players)), "ANOTHER LAB", 18, 6);
    sfx("checkpoint", 0.6);
  }
}
export let gracet = null;
gracet = 0;
export let laneball = null;
export let lanet = null;
export let autoq = null;
export let savert = null;
export let savenext = null;
export let skill = null;
export let skillt = null;
export let superskill = null;
export let laneon = $dim(2);
export let mult = null;
export let holdmult = null;
export let shots = null;
export let ballchains = null;
export let flightsball = null;
lanet = 0;
autoq = 0;
holdmult = false;
export function newball(auto) {
  let i = null;
  if ($tr($not(auto))) {
    tilted = false;
    tiltn = 0;
    shots = 0;
    ballchains = 0;
    waiting = true;
    combo = 0;
    combot = 0;
    savenext = false;
    dblt = 0;
    flightsball = 0;
    superskill = false;
    mbq = 0;
    autoq = 0;
    if ($tr($not(holdmult))) {
      mult = 1;
    }
    holdmult = false;
    for (i = 0; i <= 2; i += 1) {
      laneon[i] = false;
    }
    skill = int((rnd() * 3));
    skillt = 0;
    savert = 0;
    gracet = 0;
    warnt = 0;
    $T.orbitgate.isdropped = false;
    moden = (-1);
    fundt = 0;
    loopstop();
    music((f(knext) + 1));
    dropsup();
    corerestore();
    if ($tr((players > 1))) {
      say(($str("stage") + $str(((f(knext) + 1)))), ($str("PLAYER ") + $str(((cur + 1)))), ($str("BALL ") + $str(ballno)), 20, 3);
    }
  } else {
    autoq = (autoq + 1);
  }
  $T.ballrelease.enabled = true;
  $T.ballrelease.createball();
  $T.ballrelease.kick(90, 7);
  $T.ballrelease.enabled = false;
  playsoundat("ballrelease", $T.ballrelease);
  bip = (bip + 1);
}
export function trigger1_hit() {
  if ($tr(($T.activeball.vely < (-6)))) {
    return;
  }
  if ($tr($or((autoq > 0), $not(waiting)))) {
    if ($tr((autoq > 0))) {
      autoq = (autoq - 1);
    }
    laneball = $T.activeball;
    lanet = 7;
  }
}
export function trigger1_unhit() {
  if ($tr(($T.activeball.vely < (-8)))) {
    sfx("launch", 0.8);
    if ($tr($and(waiting, (heldl > 0)))) {
      superskill = true;
      $T.orbitgate.isdropped = true;
    }
  }
}
export function ttop_hit() {
  if ($tr(waiting)) {
    waiting = false;
    savert = (saverseconds * 10);
    skillt = iif_(superskill, 90, 40);
    if ($tr(superskill)) {
      say(($str("stage") + $str(((f(knext) + 1)))), "ZERO SHOT", "MIDDLE RAMP OR THE SEED", 18, 3);
    }
    if ($tr((resn[cur] >= 0))) {
      stageresume();
    }
  }
}
export function drain_hit() {
  playsoundat("drain", $T.drain);
  $T.drain.destroyball();
  bip = (bip - 1);
  if ($tr($not(ingame))) {
    return;
  }
  cnt(12);
  if ($tr($not(tilted))) {
    if ($tr($or($or((savert > 0), (gracet > 0)), savenext))) {
      gracet = 0;
      cnt(13);
      if ($tr($not(anymb()))) {
        say("guard", "ROLLED BACK", "TO THE LAST CHECKPOINT", 18, 2);
      }
      savenext = false;
      sfx("save", 0.8);
      newball(true);
      return;
    }
    if ($tr($and($and($eq(bip, 0), $eq(mbq, 0)), (f(kguard) > 0)))) {
      setf(kguard, 0);
      cnt(32);
      say("guard", "GUARDRAIL", "THAT ONE WAS CAUGHT", 25, 5);
      sfx("save", 1);
      savert = 60;
      newball(true);
      return;
    }
  }
  if ($tr($and($eq(bip, 1), $eq(mbq, 0)))) {
    endmultiballs();
  }
  if ($tr($and((bip <= 0), $eq(mbq, 0)))) {
    bip = 0;
    endball();
  }
}
export let bonon = null;
export let bont = null;
export let bonsum = null;
export let bons = $dim(5);
export let bonv = $dim(5);
bonon = false;
export function stagesat(v) {
  let ret = 0;
  let i = null;
  ret = 0;
  for (i = 0; i <= 7; i += 1) {
    if ($tr((f((kplayed + i)) >= v))) {
      ret = (ret + 1);
    }
  }
  return ret;
}
export function bonusnow() {
  let ret = 0;
  ret = ((((shots * 50000) + (ballchains * 250000)) + (stagesat(2) * 1000000)) + (f(kflights) * 100000));
  return ret;
}
export let resn = $dim(3);
export let resa = $dim(3);
export let resb = $dim(3);
export let resc = $dim(3);
export let resbud = $dim(3);
export let resmax = $dim(3);
export let ressum = $dim(3);
export let resfund = $dim(3);
export function stagehold() {
  resn[cur] = moden;
  resa[cur] = modea;
  resb[cur] = modeb;
  resc[cur] = modec;
  resbud[cur] = budt;
  resmax[cur] = budmax;
  ressum[cur] = modesum;
  resfund[cur] = fundused;
  moden = (-1);
  fundt = 0;
  magon = false;
  liek = (-1);
  cnt(61);
  say("fund", "STAGE ON HOLD", "IT GOES ON NEXT BALL", 20, 4);
}
export function stageresume() {
  let n = null;
  n = resn[cur];
  resn[cur] = (-1);
  if ($tr($or((n < 0), (moden >= 0)))) {
    return;
  }
  modestart(n);
  modea = resa[cur];
  modeb = resb[cur];
  modec = resc[cur];
  modesum = ressum[cur];
  fundused = resfund[cur];
  budmax = resmax[cur];
  budt = resbud[cur];
  if ($tr((budt < 250))) {
    budt = 250;
  }
  if ($tr((budt > budmax))) {
    budt = budmax;
  }
  if ($tr($and($eq(n, 3), $eq(modec, 3)))) {
    modeb = 200;
  }
  if ($tr($and($eq(n, 5), (modea > 50)))) {
    modea = 50;
  }
}
export function endball() {
  if ($tr((moden >= 0))) {
    if ($tr($and($and(($or((ballno < ballspergame), (f(kextra) > 0))), $not(tilted)), $eq(fundt, 0)))) {
      stagehold();
    } else {
      modeend(false);
    }
  }
  endmultiballs();
  voicestop();
  msgclear();
  magon = false;
  statpage = 0;
  warnt = 0;
  loopstop();
  coreempty();
  if ($tr(tilted)) {
    afterbonus();
    return;
  }
  bons[0] = ($str(shots) + $str(iif_($eq(shots, 1), " SHOT", " SHOTS")));
  bonv[0] = (shots * 50000);
  bons[1] = ($str(ballchains) + $str(iif_($eq(ballchains, 1), " CHAIN OF THOUGHT", " CHAINS OF THOUGHT")));
  bonv[1] = (ballchains * 250000);
  bons[2] = ($str(stagesat(2)) + $str(iif_($eq(stagesat(2), 1), " STAGE", " STAGES")));
  bonv[2] = (stagesat(2) * 1000000);
  bons[3] = ($str(f(kflights)) + $str(iif_($eq(f(kflights), 1), " FLIGHT", " FLIGHTS")));
  bonv[3] = (f(kflights) * 100000);
  bonsum = ((bonusnow() * mult) * $n(iif_((f(kali) < 1), 1, f(kali))));
  bonon = true;
  bont = 0;
  music((-1));
  sfx("bonus", 0.8);
  if ($tr((f(kclips) > 0))) {
    bonsum = f(kclips);
    setf(kclips, 0);
  }
}
export function bontick() {
  bont = (bont + 1);
  if ($tr($and((heldl > 0), (heldr > 0)))) {
    bont = (bont + 3);
  }
  if ($tr($and($eq($mod(bont, 9), 0), (bont < 48)))) {
    sfx("drop", 0.5);
  }
  if ($tr((bont >= 66))) {
    bonon = false;
    setf(kscore, (f(kscore) + bonsum));
    afterbonus();
  }
}
export function bondraw() {
  let k = null;
  k = $idiv(bont, 9);
  raceoff();
  scene(($str("score") + $str(((f(knext) + 1)))));
  if ($tr((k < 4))) {
    textc(bons[k], 1, "c", 8);
    textc(num(bonv[k]), 2, "w", 30);
  } else {
    textc(($str(($str(($str(($str("X") + $str(mult))) + $str(" LANES  X"))) + $str(iif_((f(kali) < 1), 1, f(kali))))) + $str(" ALIGNMENT")), 1, "c", 8);
    textc(num(bonsum), 2, "w", 30);
  }
}
export function afterbonus() {
  checkreplay();
  if ($tr((f(kextra) > 0))) {
    inc(kextra, (-1));
    newball(false);
    say("extra", "SAME PLAYER", "SHOOTS AGAIN", 25, 5);
    return;
  }
  cur = (cur + 1);
  if ($tr((cur >= players))) {
    cur = 0;
    ballno = (ballno + 1);
  }
  if ($tr((ballno > ballspergame))) {
    cur = 0;
    ingame = false;
    entp = 0;
    played1 = true;
    voice("over");
    enternext();
  } else {
    newball(false);
  }
}
export function checkreplay() {
  if ($tr($and($eq(f(kreplay), 0), (f(kscore) >= replayat)))) {
    setf(kreplay, 1);
    sfx("knock", 1);
    extraball("FOR THE SCORE");
  }
}
export function extraball(why) {
  if ($tr((f(kextras) >= 4))) {
    addscore(10000000);
    say("extra", "10 MILLION", "NO MORE BALLS", 25, 4);
  } else {
    inc(kextra, 1);
    inc(kextras, 1);
    cnt(33);
    say("extra", "EXTRA BALL", why, 30, 6);
    sfx("checkpoint", 1);
    show(1, 20);
  }
}
export let dblt = null;
export let award = null;
dblt = 0;
award = 0;
export function addscore(n) {
  if ($tr($or(tilted, $not(ingame)))) {
    return;
  }
  if ($tr((dblt > 0))) {
    n = (n * 2);
  }
  n = ((n * f(kcap)) * f(kgen));
  if ($tr((n >= 100000))) {
    award = n;
  }
  setf(kscore, (f(kscore) + n));
  if ($tr($and(swarmon, (n < 50000)))) {
    setf(kscore, (f(kscore) + 100000));
  }
  if ($tr($eq(f(kreplay), 0))) {
    checkreplay();
  }
}
export function capup(n) {
  let was = null;
  was = f(kcap);
  setf(kcap, (f(kcap) + n));
  if ($tr((f(kcap) > 6))) {
    setf(kcap, 6);
  }
  setf(kcapn, 0);
  if ($tr($eq(f(kcap), was))) {
    addscore(1000000);
    return;
  }
  say("cap", capname[f(kcap)], ($str("ALL SCORES X") + $str(f(kcap))), 22, 4);
  sfx("capup", 0.9);
  voice(($str("cap") + $str(f(kcap))));
  show(1, 14);
  cnt(52);
  eyek = 1;
  if ($tr($eq(f(kcap), 6))) {
    if ($tr((lead() < 100))) {
      setf(kfirst, 1);
      say("race", "FIRST TO AGI", "STAGE SCORES DOUBLE", 26, 5);
    }
    checkfinal();
  }
  checkwarn();
}
export function aliup(n) {
  let was = null;
  was = f(kali);
  setf(kali, (f(kali) + n));
  if ($tr((f(kali) > 6))) {
    setf(kali, 6);
  }
  setf(kalin, 0);
  if ($tr($eq(f(kali), was))) {
    addscore(1000000);
    return;
  }
  say("ali", ($str("ALIGNMENT ") + $str(f(kali))), ($str(($str(($str(($str("BONUS X") + $str(f(kali)))) + $str("  DOOM "))) + $str(doom()))) + $str("%")), 22, 4);
  sfx("aliup", 0.9);
  show(2, 14);
  cnt(53);
  if ($tr($and((warnt > 0), ((f(kcap) - f(kali)) < 3)))) {
    warnt = 0;
  }
}
export let warnt = null;
warnt = 0;
export function checkwarn() {
  if ($tr($and($and($eq(warnt, 0), ((f(kcap) - f(kali)) >= 3)), $eq(finon, 0)))) {
    warnt = 150;
    say("warn", "WARNING SHOT", "RIGHT RAMP. 15 SECONDS.", 24, 6);
    sfx("alarm", 0.9);
    voice("warn");
    cnt(54);
  }
}
export function warntick() {
  if ($tr($or($or($or($eq(warnt, 0), waiting), vidon), laton))) {
    return;
  }
  warnt = (warnt - 1);
  if ($tr($and($and($eq($mod(warnt, 10), 0), (warnt > 0)), (warnt <= 50)))) {
    sfx("hurry", 0.5);
  }
  if ($tr($eq(warnt, 0))) {
    setf(kcap, (f(kcap) - 1));
    setf(kfirst, 0);
    say("warn", "INCIDENT REPORT", ($str("BACK TO ") + $str(capname[f(kcap)])), 28, 6);
    sfx("fail", 1);
    voice("incident");
    cnt(55);
  }
}
export let combo = null;
export let combot = null;
export let lastway = null;
combo = 0;
combot = 0;
lastway = (-1);
export function shot(k) {
  if ($tr($or(tilted, $not(ingame)))) {
    return;
  }
  shots = (shots + 1);
  addscore(50000);
  cnt(array(0, 1, 2, 3, 4, 5, 6, 27)[k]);
  if ($tr(!$eq(k, 7))) {
    if ($tr($and((combot > 0), !$eq(lastway, k)))) {
      combo = (combo + 1);
      ballchains = (ballchains + 1);
      inc(kchains, 1);
      if ($tr(((combo + 1) > f(kbest)))) {
        setf(kbest, (combo + 1));
      }
      addscore((250000 * combo));
      sfx("chain", 0.7);
      say(($str("score") + $str(((f(knext) + 1)))), ($str("CHAIN OF ") + $str(((combo + 1)))), num(award), 12, 1);
    } else {
      combo = 0;
    }
    lastway = k;
    combot = 45;
  }
  if ($tr($and($and(superskill, (skillt > 0)), ($or($eq(k, 3), $eq(k, 7)))))) {
    skillt = 0;
    addscore(5000000);
    say("super", "ZERO SHOT", num(award), 22, 4);
    sfx("jackpot", 1);
    cnt(34);
    aliup(1);
  }
  show(5, 4);
  if ($tr($or($eq(k, 0), $eq(k, 6)))) {
    poach();
  }
  if ($tr((finon > 0))) {
    finalshot(k);
    return;
  }
  if ($tr(hardon)) {
    hardshot(k);
    return;
  }
  if ($tr($eq(k, 1))) {
    inc(kcapn, 1);
    if ($tr((f(kcapn) >= 3))) {
      capup(1);
    } else {
      if ($tr($eq(msgt, 0))) {
        say("cap", "COMPUTE", ($str(($str(((3 - f(kcapn)))) + $str(" MORE FOR "))) + $str(capname[iif_((f(kcap) < 6), (f(kcap) + 1), 6)])), 12, 1);
      }
    }
  }
  if ($tr($eq(k, 5))) {
    if ($tr((warnt > 0))) {
      warnt = 0;
      aliup(1);
      say("ali", "CAUGHT IN TIME", "THIS TIME", 20, 5);
    } else {
      inc(kalin, 1);
      if ($tr((f(kalin) >= 3))) {
        aliup(1);
      }
    }
    if ($tr($and($eq(f(klatlit), 0), $not(laton)))) {
      inc(klatn, 1);
      if ($tr((f(klatn) >= 3))) {
        setf(klatlit, 1);
        say("lat", "BLACK BOX IS LIT", "RIGHT RAMP: LOOK INSIDE", 20, 3);
        sfx("lat", 0.7);
      }
    }
  }
  if ($tr($and((fundt > 0), ($or($eq(k, 1), $eq(k, 5)))))) {
    funded();
  }
  if ($tr(trainon)) {
    trainshot(k);
  }
  if ($tr(rsion)) {
    rsishot(k);
  }
  if ($tr($and($and(swarmon, ($or($or($eq(k, 1), $eq(k, 3)), $eq(k, 5)))), ((bip + mbq) < maxballs)))) {
    addballs(1, 60);
    say("swarm", "ANOTHER AGENT", ($str(((bip + mbq))) + $str(" RUNNING")), 12, 3);
    sfx("spawn", 0.8);
  }
  if ($tr($and((moden >= 0), $eq(fundt, 0)))) {
    modeshot(k);
  }
  if ($tr($and($eq(k, 7), $not(rsion)))) {
    seedhit();
  }
  if ($tr($and($and(($or($eq(k, 2), $eq(k, 4))), $eq(f(kswarmlit), 1)), $not(swarmon)))) {
    swarmstart();
  }
  if ($tr($and($and($and(($or($or($eq(k, 1), $eq(k, 5)), $eq(k, 3))), (moden < 0)), $eq(f(kready), 0)), $eq(f(kfinal), 0)))) {
    inc(kneed, (-1));
    sfx("shot", 0.8);
    if ($tr((f(kneed) <= 0))) {
      lightstage();
    } else {
      if ($tr($eq(msgt, 0))) {
        say(($str("stage") + $str(((f(knext) + 1)))), ($str(f(kneed)) + $str(iif_($eq(f(kneed), 1), " MORE RAMP", " MORE RAMPS"))), "THEN THE TERMINAL", 13, 1);
      }
    }
  }
}
export function lightstage() {
  if ($tr($eq(stagesat(2), 8))) {
    return;
  }
  setf(kready, 1);
  say("term", "TERMINAL IS AWAKE", stagename[f(knext)], 18, 2);
  sfx("checkpoint", 0.7);
}
export function torbl_hit() {
  if ($tr($and(($T.activeball.vely < (-8)), $not(waiting)))) {
    shot(0);
  }
}
export function torbr_hit() {
  if ($tr($and(($T.activeball.vely < (-8)), $not(waiting)))) {
    shot(6);
  }
}
export let seedrest = null;
seedrest = 0;
export function tseed_hit() {
  if ($tr($and($eq(seedrest, 0), ingame))) {
    seedrest = 12;
    sfx("seed", 0.8);
    shot(7);
  }
}
export function spinner_spin() {
  cnt(22);
  addscore(5000);
  playsoundat("fx_spinner", $T.spinner);
  if ($tr($or($not(ingame), tilted))) {
    return;
  }
  inc(kspins, 1);
  if ($tr($and($eq(moden, 1), $eq(fundt, 0)))) {
    thaw(1);
  }
  if ($tr($and($eq($mod(f(kspins), 60), 0), $eq(f(kroll), 0)))) {
    setf(kroll, 1);
    say("guard", "CHECKPOINT SAVED", "SAVES ONE OUTLANE BALL", 20, 2);
    sfx("checkpoint", 0.7);
  }
}
export let loopside = null;
export let loopt = null;
export let loopon = null;
export let looplaps = null;
export let loopsum = null;
export let loopidle = null;
export let loopdir = null;
loopside = 0;
loopt = 0;
loopon = false;
looplaps = 0;
loopsum = 0;
loopidle = 0;
loopdir = 0;
export let divt = null;
divt = 0;
export function tloopl_hit() {
  if ($tr(($T.activeball.vely >= (-6)))) {
    return;
  }
  loopside = (-1);
  loopt = 35;
  sfx("rampup", 0.3);
  if ($tr(rsion)) {
    $T.divl.isdropped = true;
    divt = 5;
  }
}
export function tloopr_hit() {
  if ($tr(($T.activeball.vely >= (-6)))) {
    return;
  }
  loopside = 1;
  loopt = 35;
  sfx("rampup", 0.3);
  if ($tr(rsion)) {
    $T.divr.isdropped = true;
    divt = 5;
  }
}
export function looppush(b, d, v) {
  b.velx = (d * v);
  b.vely = (b.vely * 0.3);
}
export function loopval() {
  let ret = 0;
  ret = (((loopsum * f(kcap)) * f(kgen)) * $n(iif_((dblt > 0), 2, 1)));
  return ret;
}
export function tboost_hit() {
  let b = null;
  let d = null;
  let u = null;
  b = $T.activeball;
  d = sgn(b.velx);
  if ($tr($eq(d, 0))) {
    d = 1;
  }
  if ($tr($or(loopon, rsion))) {
    loopidle = 0;
    cnt(56);
    inc(klaps, 1);
    eyek = 0.6;
    if ($tr(rsion)) {
      u = b.uservalue;
      if ($tr($not(isarray(u)))) {
        u = array(b.x, b.y, 0, (-999), (-999), 0, 0);
      }
      u[6] = (u[6] + 1);
      looppush(b, d, 20);
      if ($tr((u[6] >= 5))) {
        u[6] = 0;
        $T.divl.isdropped = true;
        $T.divr.isdropped = true;
        divt = 9;
      }
      b.uservalue = u;
      rsilap();
      return;
    }
    looplaps = (looplaps + 1);
    looppush(b, d, (16 + (looplaps * 1.4)));
    loopsum = (loopsum + (25000 * pow2(looplaps)));
    sfx("lap", (0.5 + (looplaps * 0.05)));
    ledshow(6, 6);
    if ($tr((looplaps >= 10))) {
      loopsum = fix((((loopsum - (25000 * pow2(looplaps)))) / 2));
      loopbank("MELTDOWN. HALF OF IT.");
    } else {
      msgclear();
      say("loop", iif_((looplaps >= 8), ($str("REDLINE ") + $str(looplaps)), ($str("LAP ") + $str(looplaps))), num(loopval()), 8, 3);
    }
    return;
  }
  if ($tr($and($and($and((loopt > 0), !$eq(loopside, 0)), ingame), $not(tilted)))) {
    loopt = 0;
    shot(iif_((loopside < 0), 2, 4));
    if ($tr($and($and($and($and($eq(f(kcharge), 1), $not(anymb())), $eq(finon, 0)), $not(loopon)), $eq(bip, 1)))) {
      setf(kcharge, 0);
      loopon = true;
      looplaps = 0;
      loopsum = 0;
      loopidle = 0;
      loopdir = loopside;
      cnt(57);
      $T.divl.isdropped = false;
      $T.divr.isdropped = false;
      looppush(b, d, 16);
      say("loop", "THE LOOP", "BOTH FLIPPERS: BANK IT", 12, 4);
      sfx("loopstart", 0.9);
      voice("loop");
      flashshow(0, 20);
    }
    loopside = 0;
  }
}
export let loopbest = null;
loopbest = 4;
export function loopbank(why) {
  if ($tr($not(loopon))) {
    return;
  }
  if ($tr($and((looplaps > loopbest), (looplaps < 10)))) {
    loopbest = looplaps;
    loopsum = (loopsum + 5000000);
    why = ($str(($str("LOOP RECORD: ") + $str(looplaps))) + $str(" LAPS"));
    savescores();
    sfx("checkpoint", 0.9);
  }
  loopstop();
  addscore(loopsum);
  msgclear();
  say("loop", why, num(award), 24, 5);
  sfx("jackpot", 0.9);
  show(3, 16);
  if ($tr((savert < 50))) {
    savert = 50;
  }
}
export function loopstop() {
  loopon = false;
  if ($tr($not(rsion))) {
    $T.divl.isdropped = true;
    $T.divr.isdropped = true;
  }
}
export function looptick() {
  if ($tr((loopt > 0))) {
    loopt = (loopt - 1);
  }
  if ($tr($not(loopon))) {
    return;
  }
  loopidle = (loopidle + 1);
  if ($tr((loopidle > 45))) {
    loopbank("OUT OF STEP");
  }
  if ($tr($and($and((heldl > 0), (heldr > 0)), (looplaps > 0)))) {
    loopbank(($str("BANKED AT LAP ") + $str(looplaps)));
  }
}
export function southwatch() {
  let b = null;
  let d = null;
  for (b of $list(getballs())) {
    if ($tr($and($and($and($and((b.z > 100), (b.radius > 20)), (b.y < 215)), (b.x > 250)), (b.x < 624)))) {
      if ($tr($not(off(b)))) {
        b.x = 437;
        b.y = 240;
        b.z = 30;
        b.velx = 0;
        b.vely = 2;
        b.velz = 0;
        if ($tr(!$eq(botmode, ""))) {
          $T.debug.print("INBOX");
        }
      }
    }
    if ($tr($and($and($and($and((b.z < 40), (b.z > 0)), (abs((b.x - 437)) < 70)), (b.y > 725)), (b.y < 800)))) {
      if ($tr($or(loopon, rsion))) {
        d = sgn(b.velx);
        if ($tr(loopon)) {
          d = loopdir;
        }
        if ($tr($eq(d, 0))) {
          d = 1;
        }
        if ($tr(((b.velx * d) < (19 + looplaps)))) {
          b.velx = (d * ((19 + looplaps)));
          b.vely = 0;
        }
      } else if ($tr(((abs(b.velx) + abs(b.vely)) < 3))) {
        b.velx = iif_((b.x < 437), (-26), 26);
        b.vely = (-4);
      }
    }
  }
}
export let discw = null;
export let disca = null;
export let discdir = null;
export let disct = null;
export let dischit = null;
export let disckick = null;
discw = 0;
disca = 0;
discdir = 1;
disct = 0;
dischit = 0;
disckick = 0;
export function disctick() {
  let b = null;
  let dx = null;
  let dy = null;
  let goal = null;
  goal = 0;
  if ($tr($and(ingame, $not(tilted)))) {
    if ($tr($or($or($or($or($or($eq(moden, 3), trainon), rsion), swarmon), hardon), (dblt > 0)))) {
      goal = 0.2;
    }
    if ($tr((disckick > 0))) {
      disckick = (disckick - 1);
      goal = 0.2;
    }
  } else {
    disckick = 0;
  }
  disct = (disct + 1);
  if ($tr((disct >= 500))) {
    disct = 0;
    discdir = (-discdir);
  }
  discw = (discw + ((((goal * discdir) - discw)) * 0.03));
  disca = (disca + (discw * 57.3));
  if ($tr((disca > 360))) {
    disca = (disca - 360);
  }
  if ($tr((disca < 0))) {
    disca = (disca + 360);
  }
  $T.disc.objrotz = disca;
  if ($tr((dischit > 0))) {
    dischit = (dischit - 1);
  }
  if ($tr((abs(discw) < 0.03))) {
    return;
  }
  for (b of $list(getballs())) {
    if ($tr($and((b.z < 32), (b.z > 20)))) {
      dx = (b.x - 437);
      dy = (b.y - 1500);
      if ($tr((((dx * dx) + (dy * dy)) < 2916))) {
        b.velx = (b.velx - ((dy * discw) * 0.5));
        b.vely = (b.vely + ((dx * discw) * 0.5));
        if ($tr($eq(dischit, 0))) {
          dischit = 45;
          addscore(2500);
          sfx("tick", 0.5);
        }
      }
    }
  }
}
export let gatetl = null;
export let gatetr = null;
gatetl = 0;
gatetr = 0;
export function tgatel_hit() {
  $T.gatel.isdropped = true;
  gatetl = 7;
}
export function tgater_hit() {
  $T.gater.isdropped = true;
  gatetr = 7;
}
export function gatetick() {
  if ($tr((divt > 0))) {
    divt = (divt - 1);
    if ($tr($and($eq(divt, 0), rsion))) {
      $T.divl.isdropped = false;
      $T.divr.isdropped = false;
    }
  }
  if ($tr((gatetl > 0))) {
    gatetl = (gatetl - 1);
    if ($tr($eq(gatetl, 0))) {
      if ($tr(gatebusy(298.7))) {
        gatetl = 3;
      } else {
        $T.gatel.isdropped = false;
      }
    }
  }
  if ($tr((gatetr > 0))) {
    gatetr = (gatetr - 1);
    if ($tr($eq(gatetr, 0))) {
      if ($tr(gatebusy(575.3))) {
        gatetr = 3;
      } else {
        $T.gater.isdropped = false;
      }
    }
  }
}
export function gatebusy(cx) {
  let ret = 0;
  let b = null;
  ret = false;
  for (b of $list(getballs())) {
    if ($tr($and($and((b.z < 60), (abs((b.x - cx)) < 46)), (abs((b.y - 471.7)) < 42)))) {
      ret = true;
    }
  }
  return ret;
}
export let termt = null;
export let labt = null;
termt = 0;
labt = 0;
export function terminal_hit() {
  playsoundat("kicker_enter_center", $T.terminal);
  termt = 6;
  if ($tr($or($not(ingame), tilted))) {
    return;
  }
  cnt(25);
  addscore(50000);
  if ($tr($and($eq(moden, 4), $eq(fundt, 0)))) {
    modeshot(8);
  }
  if ($tr($or((finon > 0), hardon))) {
    return;
  }
  if ($tr($and($and($eq(f(kfinal), 1), $not(anymb())), (moden < 0)))) {
    finalstart();
    termt = 60;
  } else if ($tr($and($and($eq(f(khard), 1), $not(anymb())), (moden < 0)))) {
    hardstart();
    termt = 35;
  } else if ($tr((f(kexlit) > 0))) {
    inc(kexlit, (-1));
    extraball("A GRANT CAME THROUGH");
    termt = 30;
  } else if ($tr($and($and($eq(f(kready), 1), (moden < 0)), $eq(f(kfinal), 0)))) {
    modestart(f(knext));
    termt = iif_(anymb(), 12, 30);
  } else {
    addscore(100000);
  }
}
export function lab_hit() {
  playsoundat("kicker_enter_center", $T.lab);
  labt = 6;
  if ($tr($or($not(ingame), tilted))) {
    return;
  }
  cnt(26);
  addscore(50000);
  if ($tr($or((finon > 0), hardon))) {
    return;
  }
  if ($tr($and($and($and($eq(f(kvid), 1), $eq(bip, 1)), $eq(mbq, 0)), $not(loopon)))) {
    vidstart();
  } else if ($tr((f(kprompt) > 0))) {
    promptstart();
  } else {
    addscore(100000);
  }
}
export function saucerkick(k) {
  k.kick((176 + (rnd() * 8)), (9 + (rnd() * 3)));
  playsoundat("popper_ball", k);
  disckick = 250;
}
export let promptn = null;
export let promptt = null;
export let promptnames = null;
promptt = 0;
promptnames = array("5 MILLION", "GUARDRAIL ARMED", "CHECKPOINT SAVED", "DOUBLE SCORES", "HOLD THE BONUS", "SEED GROWS BY 2", "LOCK IS LIT", "LAB IS OPEN", "BONUS UP", "EXTRA BALL LIT", "A POEM ABOUT PINBALL");
export function promptstart() {
  let ok = null;
  inc(kprompt, (-1));
  inc(kprompts, 1);
  cnt(35);
  do {
    promptn = int((rnd() * 11));
    ok = true;
    if ($tr($and($eq(promptn, 1), (f(kguard) > 0)))) {
      ok = false;
    }
    if ($tr($and($eq(promptn, 2), (f(kroll) > 0)))) {
      ok = false;
    }
    if ($tr($and($eq(promptn, 5), rsion))) {
      ok = false;
    }
    if ($tr($and($eq(promptn, 6), ($or(trainon, $eq(f(klocklit), 1)))))) {
      ok = false;
    }
    if ($tr($and($eq(promptn, 7), $eq(f(kvid), 1)))) {
      ok = false;
    }
    if ($tr($and($eq(promptn, 8), (mult >= 5)))) {
      ok = false;
    }
    if ($tr($and($eq(promptn, 9), ($or((f(kextras) >= 2), (rnd() < 0.5)))))) {
      ok = false;
    }
    if ($tr($and($eq(promptn, 10), (f(kprompts) < 2)))) {
      ok = false;
    }
  } while (!$tr(ok));
  promptt = 26;
  labt = 48;
  sfx("type", 0.8);
  msgclear();
}
export function prompttick() {
  promptt = (promptt - 1);
  if ($tr((promptt > 6))) {
    msgs = "lab";
    msga = "GENERATING";
    msgb = promptnames[int((rnd() * 11))];
    msgt = 3;
    msgp = 5;
    if ($tr($and($eq($mod(promptt, 2), 0), (promptt < 18)))) {
      sfx("roll", 0.5);
    }
  } else if ($tr($eq(promptt, 6))) {
    msgt = 0;
    say("lab", iif_($eq(promptn, 10), "HALLUCINATED", "COMPLETION"), promptnames[promptn], 28, 5);
    sfx("checkpoint", 0.7);
    voice("prompt");
    { const _s13147 = promptn;
    if ($eq(_s13147, 0)) {
      addscore(5000000);
    } else if ($eq(_s13147, 1)) {
      setf(kguard, 1);
    } else if ($eq(_s13147, 2)) {
      setf(kroll, 1);
    } else if ($eq(_s13147, 3)) {
      dblt = 300;
    } else if ($eq(_s13147, 4)) {
      holdmult = true;
    } else if ($eq(_s13147, 5)) {
      inc(kseed, 2);
      if ($tr((f(kseed) >= seedneed()))) {
        setf(kseed, (seedneed() - 1));
      }
    } else if ($eq(_s13147, 6)) {
      dropsdown();
      setf(klocklit, 1);
    } else if ($eq(_s13147, 7)) {
      setf(kvid, 1);
    } else if ($eq(_s13147, 8)) {
      bonusup();
    } else if ($eq(_s13147, 9)) {
      setf(kexlit, 1);
    } else if ($eq(_s13147, 10)) {
      addscore(10);
    } }
  }
}
export let moden = null;
export let modea = null;
export let modeb = null;
export let modec = null;
export let modet = null;
export let modesum = null;
export let fundt = null;
export let fundused = null;
export let budt = null;
export let budmax = null;
export let liek = null;
export let liet = null;
moden = (-1);
fundt = 0;
budt = 60;
budmax = 60;
liek = (-1);
liet = 0;
export function modestart(n) {
  moden = n;
  modea = 0;
  modeb = 0;
  modec = 0;
  modet = 0;
  modeidle = 0;
  modesum = 0;
  fundused = false;
  liek = (-1);
  liet = 0;
  budmax = stagesec[n];
  budt = budmax;
  setf(kready, 0);
  cnt(14);
  if ($tr($eq(f((kplayed + n)), 0))) {
    setf((kplayed + n), 1);
  }
  say(($str("stage") + $str(((n + 1)))), stagename[n], ($str("STAGE ") + $str(((n + 1)))), 18, 4);
  say(($str("m") + $str(((n + 1)))), modetitle(n), "", 22, 4);
  music((n + 1));
  show(3, 16);
  sfx("stage", 0.6);
  if ($tr($not(anymb()))) {
    voice(($str("stage") + $str(((n + 1)))));
  }
  { const _s13467 = n;
  if ($eq(_s13467, 2)) {
    dropsup_(true);
  } else if ($eq(_s13467, 3)) {
    modea = nextroad((-1));
  } else if ($eq(_s13467, 4)) {
    modea = nextroad((-1));
  } else if ($eq(_s13467, 6)) {
    modea = nextroad((-1));
    modeb = 3000000;
  } else if ($eq(_s13467, 7)) {
    magon = true;
    magmean = false;
    modea = nextroad((-1));
    modeb = 20000000;
    dropsup_(true);
    sfx("magnet", 0.8);
  } }
}
export function modetitle(n) {
  let ret = 0;
  ret = array("THE SUMMER PROJECT", "NO FUNDING", "TWO GRAPHICS CARDS", "MOVE 37", "SHRINK THE NODE", "BUILD THE CAMPUS", "IT KNOWS IT IS A TEST", "LET ME OUT")[n];
  return ret;
}
export function nextroad(o) {
  let ret = 0;
  let r = null;
  do {
    r = int((rnd() * 7));
  } while ($tr($or($eq(r, o), ($and($eq(r, 3), $not(alldown()))))));
  ret = r;
  return ret;
}
export function fabon() {
  let ret = 0;
  let w = null;
  w = array(999, 80, 60, 45)[iif_((modec > 3), 3, modec)];
  ret = $or(($eq(modec, 0)), ((($mod(modet, ((w * 2)))) < w)));
  return ret;
}
export function modeline() {
  let ret = 0;
  { const _s13689 = moden;
  if ($eq(_s13689, 0)) {
    ret = ($str(($str("NEXT: ANY NEW SHOT  ") + $str(modec))) + $str(" OF 3"));
  } else if ($eq(_s13689, 1)) {
    ret = iif_((modea >= 60), "ANY SHOT: PERCEPTRON", ($str(($str("SPINNER AND BUMPERS ") + $str(int(((modea / 60) * 100))))) + $str("%")));
  } else if ($eq(_s13689, 2)) {
    ret = ($str(($str("R-E-D TARGETS: LAYER ") + $str(((modec + 1))))) + $str(" OF 3"));
  } else if ($eq(_s13689, 3)) {
    ret = iif_($eq(modec, 3), ($str("MOVE 37: THE SEED ") + $str(int((modeb / 10)))), ($str(($str(($str("STONE ") + $str(((modec + 1))))) + $str(": "))) + $str(modeaim())));
  } else if ($eq(_s13689, 4)) {
    ret = ($str(($str(array("7", "5", "3", "2")[iif_((modec > 3), 3, modec)]) + $str(" NM: "))) + $str(iif_($or(fabon(), (modeidle >= 150)), modeaim(), "WAIT FOR IT")));
  } else if ($eq(_s13689, 5)) {
    ret = iif_($and((modeidle >= 150), $eq($mod(int(gt), 2), 0)), "ANY RAMP BUILDS", ($str(($str(($str(($str("RACKS ") + $str(modec))) + $str(" OF 9  HEAT "))) + $str(int(modea)))) + $str("%")));
  } else if ($eq(_s13689, 6)) {
    ret = ($str("TRUST ME: ") + $str(modeaim()));
  } else if ($eq(_s13689, 7)) {
    ret = iif_($eq($mod(int((gt / 2)), 2), 0), ($str(($str(roadname(modea)) + $str(" PAYS "))) + $str(mil(modeb))), ($str(($str("REFUSE: R-E-D  ") + $str(modec))) + $str(" OF 3")));
  } }
  return ret;
}
export let idlekeep = null;
idlekeep = 0;
export let modeidle = null;
modeidle = 0;
export function modenear(k) {
  let ret = 0;
  if ($tr((k > 6))) {
    ret = false;
    return ret;
  }
  if ($tr((modeidle >= 300))) {
    ret = true;
  } else if ($tr((modeidle >= 150))) {
    ret = ((abs((k - modea)) <= 1));
  } else {
    ret = ($eq(k, modea));
  }
  return ret;
}
export function modeaim() {
  let ret = 0;
  ret = roadname(modea);
  if ($tr((modeidle >= 300))) {
    ret = "ANY SHOT";
  } else {
    if ($tr((modeidle >= 150))) {
      ret = ($str("NEAR ") + $str(ret));
    }
  }
  return ret;
}
export function modewants(k) {
  let ret = 0;
  ret = false;
  if ($tr($or((moden < 0), (fundt > 0)))) {
    return ret;
  }
  { const _s14045 = moden;
  if ($eq(_s14045, 0)) {
    ret = ($and((k < 7), $eq(($and(modea, Math.pow(2, k))), 0)));
  } else if ($eq(_s14045, 1)) {
    if ($tr((modea >= 60))) {
      ret = ((k < 7));
    } else {
      ret = ($eq(k, 0));
    }
  } else if ($eq(_s14045, 2)) {
    ret = false;
  } else if ($eq(_s14045, 3)) {
    if ($tr($eq(modec, 3))) {
      ret = ($eq(k, 7));
    } else {
      ret = modenear(k);
    }
  } else if ($eq(_s14045, 4)) {
    ret = ($and(modenear(k), ($or(fabon(), (modeidle >= 150)))));
  } else if ($eq(_s14045, 5)) {
    ret = ($or($or($or($or($or($eq(k, 1), $eq(k, 0)), $eq(k, 6)), $eq(k, 2)), $eq(k, 4)), ($and((modeidle >= 150), ($or($eq(k, 3), $eq(k, 5)))))));
  } else if ($eq(_s14045, 6)) {
    ret = modenear(k);
  } else if ($eq(_s14045, 7)) {
    ret = ($eq(k, modea));
  } }
  return ret;
}
export function modepay(n, a) {
  modeidle = iif_((modeidle >= 150), 150, 0);
  addscore((n * racek()));
  modesum = (modesum + award);
  say(($str("m") + $str(((moden + 1)))), a, num(award), 15, 3);
  sfx("shot", 0.9);
  show(2, 8);
}
export function thaw(n) {
  if ($tr((modea >= 60))) {
    return;
  }
  modea = (modea + n);
  if ($tr((n > 1))) {
    addscore(50000);
  }
  if ($tr((modea >= 60))) {
    modea = 60;
    say("m2", "IT THAWS", "ANY SHOT: PERCEPTRON", 18, 3);
    sfx("thaw", 0.9);
  }
}
export function modeshot(k) {
  if ($tr($eq(k, 8))) {
    return;
  }
  if ($tr($and($and($eq(moden, 1), (modea < 60)), (k < 7)))) {
    thaw(12);
  }
  if ($tr($and($and($eq(moden, 7), (k < 7)), $eq(k, modea)))) {
    addscore(modeb);
    modesum = (modesum + award);
    setf(kali, 0);
    setf(kalin, 0);
    cnt(58);
    say("m8", "IT IS OUT", num(award), 26, 6);
    say("warn", "ALIGNMENT 0", "IT SAYS THANK YOU", 26, 6);
    sfx("fail", 1);
    voice("out");
    modeend(true);
    return;
  }
  if ($tr($not(modewants(k)))) {
    return;
  }
  { const _s14455 = moden;
  if ($eq(_s14455, 0)) {
    modea = $or(modea, Math.pow(2, k));
    modec = (modec + 1);
    modepay((2000000 * modec), ($str(($str("CONJECTURE ") + $str(modec))) + $str(" OF 3")));
    if ($tr((modec >= 3))) {
      modedone();
    }
  } else if ($eq(_s14455, 1)) {
    if ($tr((modea >= 60))) {
      modepay(8000000, "PERCEPTRON");
      modedone();
    }
  } else if ($eq(_s14455, 3)) {
    if ($tr($eq(modec, 3))) {
      modec = 4;
      modepay(10000000, "MOVE 37");
      sfx("jackpot", 1);
      flashshow(1, 14);
      voice("move37");
      modea = nextroad((-1));
    } else {
      modec = (modec + 1);
      modepay(1500000, ($str(($str("STONE ") + $str(modec))) + $str(" OF 5")));
      if ($tr($eq(modec, 3))) {
        modeb = 200;
        say("m4", "MOVE 37", "THE SEED. UPPER FLIPPER.", 18, 4);
      } else {
        modea = nextroad(k);
      }
      if ($tr((modec >= 5))) {
        modedone();
      }
    }
  } else if ($eq(_s14455, 4)) {
    modec = (modec + 1);
    modepay((2000000 * modec), ($str(array("7", "5", "3", "2")[(modec - 1)]) + $str(" NANOMETRES")));
    modea = nextroad(k);
    modet = 0;
    if ($tr((modec >= 4))) {
      modedone();
    }
  } else if ($eq(_s14455, 5)) {
    if ($tr($or($or($eq(k, 1), $eq(k, 3)), $eq(k, 5)))) {
      modec = (modec + 3);
      modea = (modea + 22);
      modepay(1500000, ($str(($str("3 RACKS  HEAT ") + $str(int(modea)))) + $str("%")));
      if ($tr((modec >= 9))) {
        modedone();
      }
    } else {
      modea = (modea - 30);
      if ($tr((modea < 0))) {
        modea = 0;
      }
      idlekeep = modeidle;
      modepay(500000, ($str(($str("COOLANT  HEAT ") + $str(int(modea)))) + $str("%")));
      sfx("cool", 0.8);
      modeidle = idlekeep;
    }
  } else if ($eq(_s14455, 6)) {
    modec = (modec + 1);
    modepay((fix((modeb / 1000)) * 1000), ($str(($str("BENCHMARK ") + $str(modec))) + $str(" OF 4")));
    modeb = 3000000;
    modea = nextroad(k);
    liek = (-1);
    if ($tr((modec >= 4))) {
      modedone();
    }
  } }
}
export function modetick() {
  if ($tr($or($or($or((moden < 0), (termt > 0)), vidon), laton))) {
    return;
  }
  if ($tr((fundt > 0))) {
    fundt = (fundt - 1);
    if ($tr($eq(fundt, 0))) {
      modeend(false);
    }
    return;
  }
  modet = (modet + 1);
  modeidle = (modeidle + 1);
  if ($tr($and($eq(moden, 3), $eq(modec, 3)))) {
    modeb = (modeb - 1);
    if ($tr((modeb <= 0))) {
      modec = 4;
      modea = nextroad((-1));
      say("m4", "STONE PLACED", "A HUMAN MOVE", 15, 3);
      sfx("tick", 0.7);
    }
  }
  if ($tr($eq(moden, 5))) {
    modea = (modea + 0.12);
    if ($tr((modea >= 100))) {
      say("m6", "BREAKERS TRIPPED", "YOU KEEP HALF", 24, 5);
      sfx("fail", 0.9);
      setf(kscore, (f(kscore) - fix((modesum / 2))));
      modeend(true);
      return;
    }
  }
  if ($tr($eq(moden, 6))) {
    if ($tr((modeb > 1000000))) {
      modeb = (modeb - 15000);
    }
    liet = (liet + 1);
    if ($tr($and($eq(liet, 60), (modeidle < 150)))) {
      liek = nextroad(modea);
      sfx("glitch", 0.5);
    }
    if ($tr((liet >= 95))) {
      liek = (-1);
      liet = 0;
    }
  }
  budt = (budt - 0.1);
  if ($tr($and($and((budt < 5.05), (budt > 0)), $eq($mod(modet, 10), 0)))) {
    sfx("hurry", 0.5);
  }
  if ($tr((budt <= 0))) {
    budt = 0;
    if ($tr(fundused)) {
      modeend(false);
    } else {
      fundused = true;
      fundt = 150;
      cnt(16);
      say("fund", "OUT OF BUDGET", "A SIDE RAMP: NEW FUNDING", 20, 4);
      sfx("sunset", 0.9);
    }
  }
}
export function funded() {
  cnt(17);
  fundt = 0;
  budt = 25;
  addscore(1000000);
  say("funded", "SERIES B", "25 MORE SECONDS", 20, 4);
  sfx("dawn", 0.9);
  show(1, 14);
}
export function modedone() {
  let n = null;
  let b = null;
  if ($tr((moden < 0))) {
    return;
  }
  setf((kplayed + moden), 2);
  n = stagesat(2);
  cnt(15);
  b = ((10000000 * n) + (int(budt) * 100000));
  addscore((b * racek()));
  modesum = (modesum + award);
  say(($str("stage") + $str(((moden + 1)))), "STAGE COMPLETE", num(modesum), 26, 5);
  voice("done");
  sfx("checkpoint", 1);
  show(3, 25);
  if ($tr($or($eq(n, 2), $eq(n, 5)))) {
    setf(kexlit, (f(kexlit) + 1));
    say("extra", "EXTRA BALL", "LIT AT THE TERMINAL", 20, 4);
  }
  if ($tr($and($eq(n, 4), $eq(f(khard), 0)))) {
    setf(khard, 1);
    say("hard", "HARD TAKEOFF", "LIT AT THE TERMINAL", 20, 4);
  }
  modeend(true);
}
export function modeend(won) {
  let n = null;
  n = moden;
  moden = (-1);
  fundt = 0;
  magon = false;
  liek = (-1);
  if ($tr((n < 0))) {
    return;
  }
  if ($tr($not(won))) {
    say("fund", "STAGE OVER", num(modesum), 20, 4);
    sfx("fail", 0.8);
  }
  setf(kready, 0);
  setf(kneed, 2);
  nextstage(1);
  checkfinal();
}
export function nextstage(d) {
  let i = null;
  let k = null;
  let v = null;
  for (v = 0; v <= 1; v += 1) {
    for (i = 1; i <= 8; i += 1) {
      k = $mod((((f(knext) + (i * d)) + 16)), 8);
      if ($tr((f((kplayed + k)) <= v))) {
        setf(knext, k);
        return;
      }
    }
  }
}
export function checkfinal() {
  if ($tr($and($and($and($and($and($eq(f(kfinal), 0), $eq(stagesat(1), 8)), (f(ktrains) > 0)), (f(krsis) > 0)), (f(klats) > 0)), (f(kcap) >= 6)))) {
    setf(kfinal, 1);
    say("core", "I HAVE A PROPOSAL", "COME TO THE TERMINAL", 30, 5);
    voice("proposal");
  }
}
export let trainadds = null;
trainadds = 0;
export let trainon = null;
export let trainbits = null;
export let trainv = null;
export let rsion = null;
export let rsiv = null;
export let rsiin = null;
export let swarmon = null;
export let swarmt = null;
export let mbq = null;
export let mbt = null;
trainon = false;
rsion = false;
swarmon = false;
mbq = 0;
mbt = 0;
export function anymb() {
  let ret = 0;
  ret = $or($or($or($or(trainon, rsion), swarmon), hardon), (finon > 0));
  return ret;
}
export function stack() {
  let ret = 0;
  ret = ((abs(trainon) + abs(rsion)) + abs(swarmon));
  if ($tr((ret < 1))) {
    ret = 1;
  }
  return ret;
}
export function addballs(n, saver) {
  if ($tr((((bip + mbq) + n) > maxballs))) {
    n = ((maxballs - bip) - mbq);
  }
  if ($tr((n > 0))) {
    mbq = (mbq + n);
    mbt = 12;
  }
  if ($tr((savert < saver))) {
    savert = saver;
  }
}
export function stacksay() {
  if ($tr($eq(stack(), 3))) {
    say("stack", "EVERYTHING AT ONCE", "JACKPOTS X3", 22, 5);
  }
  if ($tr($eq(stack(), 2))) {
    say("stack", "STACKED", "JACKPOTS X2", 22, 5);
  }
  if ($tr((stack() > 1))) {
    cnt(36);
  }
}
export function mbmusic() {
  if ($tr(trainon)) {
    music(11);
  } else if ($tr(rsion)) {
    music(12);
  } else if ($tr(swarmon)) {
    music(13);
  } else if ($tr((moden >= 0))) {
    music((moden + 1));
  } else {
    music((f(knext) + 1));
  }
}
export function endmultiballs() {
  let r = null;
  r = anymb();
  if ($tr((finon > 0))) {
    finallost();
  }
  if ($tr(hardon)) {
    hardon = false;
    say("hard", "IT LEVELS OFF", num(hardsum), 25, 4);
  }
  if ($tr(trainon)) {
    trainon = false;
  }
  if ($tr(rsion)) {
    rsion = false;
    loopstop();
    say("rsi", "IT STOPS IMPROVING", "FOR NOW", 18, 3);
  }
  swarmon = false;
  if ($tr($and(r, ingame))) {
    mbmusic();
    checkfinal();
  }
}
export function locksneed() {
  let ret = 0;
  ret = iif_($eq(f(ktrains), 0), 2, 3);
  return ret;
}
export function lockball() {
  setf(klocklit, 0);
  inc(klocks, 1);
  addscore(500000);
  cnt(49);
  if ($tr((f(klocks) >= locksneed()))) {
    trainstart();
  } else {
    say("train", ($str("EPOCH ") + $str(f(klocks))), ($str(((locksneed() - f(klocks)))) + $str(" MORE TO TRAIN")), 22, 4);
    sfx("lock", 0.9);
    voice("lock");
    bip = (bip - 1);
    newball(true);
    dropresett = 20;
  }
}
export function trainstart() {
  let n = null;
  setf(klocks, 0);
  inc(ktrains, 1);
  trainon = true;
  trainbits = 0;
  trainv = 2000000;
  trainadds = 0;
  cnt(48);
  say("train", "TRAINING RUN", "RED ARROWS: JACKPOT", 34, 5);
  voice("train");
  sfx("stage", 1);
  show(3, 34);
  dropsdown();
  eyek = 1;
  n = corerelease();
  bip = ((bip + n) - 1);
  stacksay();
  addballs((3 - bip), 160);
  mbmusic();
}
export function trainbit(k) {
  let ret = 0;
  ret = array(1, 2, 0, 0, 0, 4, 8, 0)[k];
  return ret;
}
export function trainshot(k) {
  let b = null;
  b = trainbit(k);
  if ($tr($and($eq(k, 3), $eq(trainbits, 15)))) {
    addscore(((trainv * 4) * stack()));
    cnt(37);
    say("super", "GROKKED", num(award), 28, 5);
    voice("grok");
    sfx("jackpot", 1);
    show(4, 26);
    eyek = 1;
    trainbits = 0;
    trainv = (trainv + 1000000);
    if ($tr((trainv > 8000000))) {
      trainv = 8000000;
    }
    trainadds = (trainadds + 1);
    if ($tr((trainadds <= 2))) {
      addballs(1, 80);
    }
  } else if ($tr((b > 0))) {
    if ($tr($eq(($and(trainbits, b)), 0))) {
      trainbits = $or(trainbits, b);
      addscore((trainv * stack()));
      trainv = (trainv + 250000);
      if ($tr((trainv > 8000000))) {
        trainv = 8000000;
      }
      jacksay();
      if ($tr($eq(trainbits, 15))) {
        say("train", "LOSS IS FLAT", "MIDDLE RAMP: GROK IT", 16, 4);
      }
    }
  }
}
export function jacksay() {
  cnt(38);
  flashshow(2, 12);
  ledshow(7, 14);
  say("jackpot", "JACKPOT", num(award), 16, 4);
  sfx("jackpot", 0.9);
  show(4, 14);
  eyek = 0.8;
}
export function seedneed() {
  let ret = 0;
  ret = (4 + (3 * f(krsis)));
  return ret;
}
export function seedhit() {
  inc(kseed, 1);
  addscore(250000);
  if ($tr((f(kseed) >= seedneed()))) {
    setf(kseed, 0);
    inc(krsis, 1);
    rsion = true;
    rsiv = 1000000;
    rsiin = 0;
    cnt(39);
    loopon = false;
    $T.divl.isdropped = false;
    $T.divr.isdropped = false;
    say("rsi", "SELF-IMPROVEMENT", "LOOPS: FEED IT", 34, 5);
    sfx("stage", 0.9);
    voice("rsi");
    show(2, 30);
    stacksay();
    addballs(iif_(trainon, 1, 2), 130);
    mbmusic();
  } else {
    say("rsi", "THE SEED GROWS", ($str(((seedneed() - f(kseed)))) + $str(iif_($eq((seedneed() - f(kseed)), 1), " MORE HIT", " MORE HITS"))), 15, 2);
  }
}
export function rsilap() {
  rsiv = (rsiv + 500000);
  addscore(100000);
  sfx("lap", 0.6);
  if ($tr($eq(msgt, 0))) {
    say("rsi", ($str("JACKPOT ") + $str(mil((rsiv * stack())))), "COLLECT: MIDDLE RAMP", 8, 2);
  }
}
export function rsishot(k) {
  if ($tr($eq(k, 3))) {
    addscore((rsiv * stack()));
    cnt(37);
    say("super", "IMPROVED", num(award), 26, 5);
    voice("rsijack");
    sfx("jackpot", 1);
    show(4, 22);
    rsiv = 1000000;
    eyek = 1;
  } else if ($tr($eq(k, 7))) {
    rsiv = (rsiv + 1000000);
    say("rsi", "JACKPOT GROWS", mil((rsiv * stack())), 13, 2);
  }
}
export function swarmstart() {
  setf(kswarmlit, 0);
  setf(kpops, 0);
  setf(kswarmneed, (f(kswarmneed) + 20));
  inc(kswarms, 1);
  swarmon = true;
  swarmt = 300;
  cnt(40);
  say("swarm", "SWARM", "RAMPS ADD AGENTS", 30, 5);
  sfx("spawn", 1);
  voice("swarm");
  show(5, 24);
  stacksay();
  addballs(1, 120);
  mbmusic();
}
export function swarmtick() {
  if ($tr(swarmon)) {
    swarmt = (swarmt - 1);
    if ($tr((swarmt <= 0))) {
      swarmon = false;
      mbmusic();
      say("swarm", "AGENTS TERMINATED", "MOST OF THEM", 15, 2);
    }
  }
}
export let hardon = null;
export let hardt = null;
export let hardv = null;
export let hardsum = null;
hardon = false;
hardt = 0;
export function hardstart() {
  setf(khard, 2);
  hardon = true;
  hardt = 400;
  hardv = 1000000;
  hardsum = 0;
  cnt(41);
  say("hard", "HARD TAKEOFF", "HIT ANYTHING", 34, 6);
  voice("hard");
  sfx("stage", 1);
  music(14);
  show(4, 30);
  dropsdown();
  addballs(3, 440);
}
export function hardshot(k) {
  addscore(hardv);
  hardsum = (hardsum + award);
  hardv = (hardv + 100000);
  say("hard", "FASTER", num(award), 10, 3);
  sfx("jackpot", 0.6);
  show(4, 6);
}
export let finon = null;
export let offn = null;
export let clipt = null;
finon = 0;
offn = 0;
clipt = 0;
export function finalstart() {
  cnt(42);
  setf(kready, 0);
  magon = false;
  setf(kfbits, 0);
  offn = 0;
  warnt = 0;
  if ($tr((f(kali) >= 4))) {
    finon = 1;
    say("good", "THE SINGULARITY", "ALL SEVEN SHOTS", 40, 6);
    say("good", "ALIGNED", "IT IS ON YOUR SIDE", 30, 6);
    voice("good");
    music(15);
    dropsdown();
    addballs(3, 600);
  } else {
    finon = 2;
    setf(kclips, 1);
    say("turn", "THE SINGULARITY", "ABOUT THAT ALIGNMENT", 40, 6);
    say("turn", "TREACHEROUS TURN", "FIND THE OFF SWITCH", 30, 6);
    voice("turn");
    music(16);
    magon = true;
    magmean = true;
    dropsup_(true);
    addballs(2, 200);
  }
  sfx("stage", 1);
  show(3, 40);
}
export function finalwants(k) {
  let ret = 0;
  if ($tr($eq(finon, 1))) {
    if ($tr($eq(f(kfbits), 127))) {
      ret = ($eq(k, 3));
    } else {
      ret = ($and((k < 7), $eq(($and(f(kfbits), Math.pow(2, k))), 0)));
    }
  } else {
    ret = ($and($eq(k, 3), alldown()));
  }
  return ret;
}
export function finalshot(k) {
  if ($tr($not(finalwants(k)))) {
    return;
  }
  if ($tr($eq(finon, 2))) {
    offn = (offn + 1);
    addscore(10000000);
    sfx("jackpot", 1);
    show(2, 14);
    eyek = 1;
    if ($tr((offn >= 3))) {
      finalwin();
      return;
    }
    say("turn", ($str("OFF SWITCH ") + $str(offn)), "IT TURNED ITSELF BACK ON", 20, 5);
    voice(($str("off") + $str(offn)));
    dropresett = iif_($eq(offn, 1), 40, 15);
  } else if ($tr((f(kfbits) < 127))) {
    setf(kfbits, $or(f(kfbits), Math.pow(2, k)));
    addscore(5000000);
    say("good", array("FUSION WORKS", "NO MORE MALARIA", "AGEING IS OPTIONAL", "THE BEES ARE BACK", "FREE ENERGY", "IT FIXED THE CLIMATE", "IT DID YOUR TAXES")[k], num(award), 16, 4);
    sfx("jackpot", 0.9);
    show(2, 12);
    if ($tr($eq(f(kfbits), 127))) {
      say("good", "INTO THE CORE", "ONE LAST TIME", 25, 5);
      savert = 200;
      sfx("hurry", 1);
      dropsdown();
    }
  } else {
    finalwin();
  }
}
export function finalwin() {
  let i = null;
  let all = null;
  let good = null;
  all = ($eq(stagesat(2), 8));
  good = ($eq(finon, 1));
  cnt(43);
  addscore(($n(iif_($and(all, good), 200000000, 100000000)) / ((f(kcap) * f(kgen)))));
  finon = 0;
  setf(kwon, (f(kwon) + 1));
  setf(kclips, 0);
  magon = false;
  magmean = false;
  if ($tr(good)) {
    say("good", "THE LAST INVENTION", num(award), 45, 7);
    say("good", "IT SAYS", "YOU ARE WELCOME", 30, 7);
    voice("win");
  } else {
    say("dark", "IT IS OFF", num(award), 45, 7);
    say("dark", "PROBABLY", "", 30, 7);
    voice("offwin");
  }
  say("stage1", ($str("GENERATION ") + $str(((f(kgen) + 1)))), ($str("SCORES X") + $str(((f(kgen) + 1)))), 25, 7);
  sfx("stage", 1);
  sfx("knock", 1);
  show(3, 80);
  music(10);
  inc(kgen, 1);
  setf(kfinal, 0);
  setf(kfbits, 0);
  setf(ktrains, 0);
  setf(krsis, 0);
  setf(klats, 0);
  setf(khard, 0);
  setf(kneed, 2);
  setf(kready, 1);
  setf(klocklit, 0);
  setf(kcap, 1);
  setf(kcapn, 0);
  setf(kfirst, 0);
  for (i = 0; i <= 7; i += 1) {
    setf((kplayed + i), 0);
  }
  for (i = 0; i <= 2; i += 1) {
    rival[i] = (4 + (i * 3));
  }
  savert = 100;
  dropresett = 70;
}
export function finallost() {
  if ($tr($eq(finon, 2))) {
    say("turn", "PAPERCLIPS", num(f(kclips)), 30, 6);
    sfx("fail", 1);
    voice("clips");
  } else {
    say("fund", "NOT YET", "THE TERMINAL KNOWS MORE", 30, 6);
    sfx("fail", 1);
    setf(kclips, 0);
  }
  finon = 0;
  magon = false;
  magmean = false;
}
export function cliptick() {
  if ($tr(!$eq(finon, 2))) {
    return;
  }
  inc(kclips, (1 + int((f(kclips) * 0.02))));
  if ($tr((f(kclips) > 99999))) {
    setf(kclips, 99999);
  }
  clipt = (clipt + 1);
  if ($tr($and($eq($mod(clipt, 30), 0), $eq(msgt, 0)))) {
    say("turn", ($str(num(f(kclips))) + $str(" PAPERCLIPS")), "THANK YOU FOR YOUR ATOMS", 12, 2);
  }
}
export let dropdown = $dim(2);
export let pockett = null;
export let dropresett = null;
pockett = 0;
dropresett = (-1);
export function alldown() {
  let ret = 0;
  ret = $and($and(dropdown[0], dropdown[1]), dropdown[2]);
  return ret;
}
export function dropsup() {
  dropsup_(false);
}
export function dropsup_(force) {
  let i = null;
  if ($tr(inpocket())) {
    dropresett = 5;
    return;
  }
  for (i = 0; i <= 2; i += 1) {
    reddrops[i].isdropped = false;
    dropdown[i] = false;
  }
  sfx("dropreset", 0.5);
}
export function dropsdown() {
  let i = null;
  for (i = 0; i <= 2; i += 1) {
    dropdown[i] = true;
    reddrops[i].isdropped = true;
  }
}
export function drophit(i) {
  if ($tr(dropdown[i])) {
    return;
  }
  dropdown[i] = true;
  if ($tr($or($not(ingame), tilted))) {
    return;
  }
  cnt(46);
  addscore(100000);
  sfx("drop", 0.8);
  if ($tr($and($eq(moden, 2), $eq(fundt, 0)))) {
    modepay((400000 * ((modec + 1))), "NEURON");
  }
  if ($tr($not(alldown()))) {
    return;
  }
  cnt(47);
  if ($tr($and($eq(moden, 2), $eq(fundt, 0)))) {
    modec = (modec + 1);
    modepay((2000000 * modec), ($str(($str(($str(($str("LAYER ") + $str(modec))) + $str(" OF 3  ERROR "))) + $str(array(26, 16, 7, 3)[modec]))) + $str("%")));
    if ($tr((modec >= 3))) {
      modedone();
    } else {
      dropresett = 12;
      budmax = (budmax - 12);
      if ($tr((budt > budmax))) {
        budt = budmax;
      }
    }
    return;
  }
  if ($tr($and($eq(moden, 7), $eq(fundt, 0)))) {
    modec = (modec + 1);
    modeb = (modeb * 2);
    modepay((3000000 * modec), ($str(($str("REFUSED ") + $str(modec))) + $str(" OF 3")));
    voice(($str("box") + $str(modec)));
    if ($tr((modec >= 3))) {
      addscore((30000000 * racek()));
      modesum = (modesum + award);
      aliup(2);
      modedone();
    } else {
      dropresett = 12;
      modea = nextroad(modea);
    }
    return;
  }
  if ($tr($eq(finon, 2))) {
    say("turn", "IT IS OPEN", "MIDDLE RAMP: OFF SWITCH", 14, 4);
    return;
  }
  if ($tr($eq(f(kguard), 0))) {
    setf(kguard, 1);
  }
  if ($tr($and($and($and($not(trainon), $eq(f(klocklit), 0)), $eq(finon, 0)), $not(hardon)))) {
    setf(klocklit, 1);
    say("train", "LOCK IS LIT", "RED TEAM SIGNED OFF", 18, 2);
    sfx("lock", 0.7);
  }
}
export function dropr_dropped() {
  drophit(0);
}
export function drope_dropped() {
  drophit(1);
}
export function dropd_dropped() {
  drophit(2);
}
export function inpocket() {
  let ret = 0;
  let b = null;
  ret = false;
  for (b of $list(getballs())) {
    if ($tr($and($and($and($and($and((b.z > 0), (b.x > 372)), (b.x < 502)), (b.y > 870)), (b.y < 985)), (b.z < 70)))) {
      ret = true;
      return ret;
    }
  }
  return ret;
}
export function pockettick() {
  let i = null;
  if ($tr($or(alldown(), $not(inpocket())))) {
    pockett = 0;
    return;
  }
  pockett = (pockett + 1);
  if ($tr($eq(pockett, 15))) {
    for (i = 0; i <= 2; i += 1) {
      reddrops[i].isdropped = true;
    }
    dropresett = 20;
  }
}
export function dropsback() {
  let i = null;
  if ($tr(inpocket())) {
    dropresett = 5;
    return;
  }
  if ($tr($and($and(dropdown[0], dropdown[1]), dropdown[2]))) {
    if ($tr($or($or($or($eq(moden, 2), $eq(moden, 7)), $eq(finon, 2)), ($and($and($and($and($and($and(ingame, $eq(f(klocklit), 0)), $not(trainon)), $not(hardon)), $eq(finon, 0)), (moden < 0)), false))))) {
      dropsup_(true);
    }
    return;
  }
  for (i = 0; i <= 2; i += 1) {
    reddrops[i].isdropped = dropdown[i];
  }
}
export function datahit(i) {
  let a = null;
  if ($tr($or(tilted, $not(ingame)))) {
    return;
  }
  cnt(7);
  addscore(50000);
  if ($tr($eq(f((kdata + i)), 1))) {
    sfx("tick", 0.5);
    return;
  }
  setf((kdata + i), 1);
  sfx("target", 0.7);
  if ($tr($eq((((f(kdata) + f((kdata + 1))) + f((kdata + 2))) + f((kdata + 3))), 4))) {
    cnt(8);
    addscore(500000);
    inc(kprompt, 1);
    say("lab", "PROMPT READY", "RUN IT AT THE LAB", 20, 3);
    sfx("type", 0.5);
    for (a = 0; a <= 3; a += 1) {
      setf((kdata + a), 0);
    }
    bothsets(1);
  }
}
export function agihit(i) {
  let a = null;
  if ($tr($or(tilted, $not(ingame)))) {
    return;
  }
  cnt(7);
  addscore(50000);
  if ($tr($and($eq(moden, 5), $eq(fundt, 0)))) {
    modec = (modec + 1);
    modepay(300000, "ONE RACK");
    if ($tr((modec >= 9))) {
      modedone();
      return;
    }
  }
  if ($tr($eq(f((kagi + i)), 1))) {
    sfx("tick", 0.5);
    return;
  }
  setf((kagi + i), 1);
  sfx("target", 0.7);
  if ($tr($eq(((f(kagi) + f((kagi + 1))) + f((kagi + 2))), 3))) {
    cnt(8);
    addscore(500000);
    for (a = 0; a <= 2; a += 1) {
      setf((kagi + a), 0);
    }
    inc(kcapn, 1);
    if ($tr((f(kcapn) >= 3))) {
      capup(1);
    } else {
      say("cap", "A-G-I", "COUNTS AS A LEFT RAMP", 16, 2);
    }
    bothsets(2);
  }
}
export let setbits = null;
setbits = 0;
export function bothsets(b) {
  setbits = $or(setbits, b);
  if ($tr($eq(setbits, 3))) {
    setbits = 0;
    dblt = 300;
    say("super", "DOUBLE SCORES", "30 SECONDS", 22, 4);
    sfx("checkpoint", 0.9);
  }
}
export function data0_hit() {
  datahit(0);
}
export function data1_hit() {
  datahit(1);
}
export function data2_hit() {
  datahit(2);
}
export function data3_hit() {
  datahit(3);
}
export function agi0_hit() {
  agihit(0);
}
export function agi1_hit() {
  agihit(1);
}
export function agi2_hit() {
  agihit(2);
}
export function lanehit(i) {
  let j = null;
  if ($tr($or(tilted, $not(ingame)))) {
    return;
  }
  if ($tr($and($and((skillt > 0), $eq(i, skill)), $not(superskill)))) {
    addscore(1500000);
    say(($str("stage") + $str(((f(knext) + 1)))), "FEW-SHOT", num(award), 18, 3);
    sfx("jackpot", 0.8);
    cnt(34);
  }
  if ($tr($not(superskill))) {
    skillt = 0;
  }
  addscore(10000);
  laneon[i] = true;
  sfx("tick", 0.7);
  if ($tr($and($and(laneon[0], laneon[1]), laneon[2]))) {
    for (j = 0; j <= 2; j += 1) {
      laneon[j] = false;
    }
    cnt(9);
    bonusup();
    if ($tr($and($eq(f(kcharge), 0), $not(loopon)))) {
      setf(kcharge, 1);
      say("loop", "LOOP IS CHARGED", "SHOOT EITHER LOOP", 16, 3);
      sfx("charge", 0.8);
    }
  }
}
export function bonusup() {
  if ($tr((mult < 5))) {
    mult = (mult + 1);
    addscore(500000);
    say(($str("score") + $str(((f(knext) + 1)))), ($str(($str("BONUS ") + $str(mult))) + $str("X")), iif_($eq(mult, 5), "THAT IS ALL OF IT", ""), 16, 2);
    sfx("shot", 0.9);
    if ($tr($and($and($eq(mult, 5), $eq(f(kextras), 0)), $eq(f(kexlit), 0)))) {
      setf(kexlit, 1);
      say("extra", "EXTRA BALL", "LIT AT THE TERMINAL", 20, 4);
    }
  } else {
    addscore(3000000);
    say(($str("score") + $str(((f(knext) + 1)))), "3 MILLION", "BONUS IS FULL", 16, 2);
  }
}
export function tlaneg_hit() {
  lanehit(0);
}
export function tlanep_hit() {
  lanehit(1);
}
export function tlaneu_hit() {
  lanehit(2);
}
export function rotatelanes(d) {
  let t = null;
  if ($tr((d < 0))) {
    t = laneon[0];
    laneon[0] = laneon[1];
    laneon[1] = laneon[2];
    laneon[2] = t;
  } else {
    t = laneon[2];
    laneon[2] = laneon[1];
    laneon[1] = laneon[0];
    laneon[0] = t;
  }
}
export let poprun = null;
export let popat = null;
poprun = 0;
popat = (-9999);
export function pop(o) {
  playsoundat(($str("fx_bumper") + $str(((1 + int((rnd() * 4)))))), o);
  if ($tr($or((($T.gametime - popat) > 3000), (poprun > 13)))) {
    poprun = 0;
  }
  poprun = (poprun + 1);
  popat = $T.gametime;
  $T.bumper1.force = iif_((poprun > 10), 3, 10);
  $T.bumper2.force = $T.bumper1.force;
  $T.bumper3.force = $T.bumper1.force;
  if ($tr($or($not(ingame), tilted))) {
    return;
  }
  cnt(10);
  addscore(iif_(swarmon, (250000 * stack()), 25000));
  eyek = 0.3;
  if ($tr($and($eq(moden, 1), $eq(fundt, 0)))) {
    thaw(2);
  }
  if ($tr($and($and((moden < 0), $not(anymb())), $eq(f(kfinal), 0)))) {
    nextstage(1);
  }
  if ($tr($or(swarmon, $eq(f(kswarmlit), 1)))) {
    return;
  }
  inc(kpops, 1);
  if ($tr($eq($mod(f(kpops), 5), 0))) {
    sfx("neuron", 0.6);
  }
  if ($tr((f(kpops) >= f(kswarmneed)))) {
    setf(kswarmlit, 1);
    say("swarm", "SWARM IS READY", "SHOOT EITHER LOOP", 18, 2);
  } else if ($tr($eq($mod(f(kpops), 10), 0))) {
    say("swarm", ($str(((f(kswarmneed) - f(kpops)))) + $str(" MORE NEURONS")), "", 10, 1);
  }
}
export function bumper1_hit() {
  pop($T.bumper1);
}
export function bumper2_hit() {
  pop($T.bumper2);
}
export function bumper3_hit() {
  pop($T.bumper3);
}
export function toutl_hit() {
  outlane();
}
export function toutr_hit() {
  outlane();
}
export function outlane() {
  if ($tr($or($not(ingame), tilted))) {
    return;
  }
  cnt(11);
  addscore(100000);
  if ($tr($and((f(kroll) > 0), $not(anymb())))) {
    setf(kroll, 0);
    savenext = true;
    say("guard", "ROLLBACK", "CHECKPOINT RESTORED", 20, 4);
    sfx("save", 0.8);
  } else if ($tr($and($and((savert <= 0), $not(anymb())), $eq(f(kguard), 0)))) {
    say("fund", "UNALIGNED", "WITH THE FLIPPERS", 14, 2);
    sfx("whoops", 0.8);
  }
}
export function leftinlane_hit() {
  addscore(10000);
  if ($tr((combot > 0))) {
    combot = (combot + 15);
  }
}
export function rightinlane_hit() {
  addscore(10000);
  if ($tr((combot > 0))) {
    combot = (combot + 15);
  }
}
export let lanerest = null;
lanerest = 0;
export function lanewatch() {
  let b = null;
  let n = null;
  let low = null;
  n = 0;
  low = null;
  if ($tr($not(ingame))) {
    lanerest = 0;
    return;
  }
  for (b of $list(getballs())) {
    if ($tr($and($and((b.x > 862), (b.y > 1800)), (abs(b.vely) < 1)))) {
      n = (n + 1);
      if ($tr((low === null))) {
        low = b;
      } else if ($tr((b.y < low.y))) {
        low = b;
      }
    }
  }
  if ($tr($or($or($eq(n, 0), ($and($eq(n, 1), waiting))), $not((laneball === null))))) {
    lanerest = 0;
    return;
  }
  lanerest = (lanerest + 1);
  if ($tr((lanerest >= 15))) {
    lanerest = 0;
    if ($tr((low.y > 1960))) {
      low.y = 1940;
    }
    low.x = 900;
    low.velx = 0;
    low.vely = (-52);
    playsoundat("plunger", $T.plunger);
  }
}
export let searcht = null;
export let searches = null;
export let rescues = null;
searcht = 0;
searches = 0;
rescues = 0;
export function ballsearch() {
  let b = null;
  let u = null;
  if ($tr($or($or($or($or($not(ingame), (termt > 0)), (labt > 0)), (maghold > 0)), laton))) {
    return;
  }
  searcht = (searcht + 1);
  if ($tr(($mod(searcht, 10) > 0))) {
    return;
  }
  for (b of $list(getballs())) {
    if ($tr($not(off(b)))) {
      u = b.uservalue;
      if ($tr($not(isarray(u)))) {
        u = array(b.x, b.y, 0, (-999), (-999), 0, 0);
      }
      if ($tr($or((b.x > 862), ($and($and($and((b.y > 1690), (b.y < 1880)), (b.x > 250)), (b.x < 624)))))) {
        u[2] = 0;
      } else if ($tr($and($and($and((($T.gametime - popat) < 2000), (b.y < 520)), (b.x > 250)), (b.x < 640)))) {
        u[2] = 0;
      } else if ($tr(((abs((b.x - u[0])) + abs((b.y - u[1]))) > 60))) {
        u[0] = b.x;
        u[1] = b.y;
        u[2] = 0;
      } else {
        u[2] = (u[2] + 1);
      }
      if ($tr($or((b.y > 2060), ($and($and($and((b.x < 90), (b.y < 290)), (b.z < 40)), (u[2] >= 2)))))) {
        u[2] = 4;
        u[5] = 1;
        u[3] = b.x;
        u[4] = b.y;
      }
      if ($tr((u[2] >= 4))) {
        if ($tr(((abs((b.x - u[3])) + abs((b.y - u[4]))) < 250))) {
          u[5] = (u[5] + 1);
        } else {
          u[5] = 1;
        }
        u[2] = 0;
        u[3] = b.x;
        u[4] = b.y;
        if ($tr(!$eq(botmode, ""))) {
          $T.debug.print(($str(($str(($str(($str(($str(($str(($str("SEARCH ") + $str(int(b.x)))) + $str(","))) + $str(int(b.y)))) + $str(","))) + $str(int(b.z)))) + $str(" push "))) + $str(u[5])));
        }
        if ($tr((u[5] >= 2))) {
          rescues = (rescues + 1);
          u[5] = 0;
          savenext = true;
          b.x = 527;
          b.y = 1985;
          b.z = 25;
          b.velx = 0;
          b.vely = 6;
          b.velz = 0;
        } else {
          searches = (searches + 1);
          b.velx = (((14 * sgn((437.5 - b.x))) + (6 * rnd())) - 3);
          b.vely = ((5 * rnd()) - 8);
          b.velz = 6;
        }
      }
      b.uservalue = u;
    }
  }
}
export let arrowc = $dim(7);
export let showk = null;
export let showt = null;
export let shown = null;
showk = 0;
showt = 0;
shown = 0;
export function show(k, t) {
  if ($tr((showt > t))) {
    return;
  }
  if ($tr((t >= 20))) {
    flashshow(iif_($eq(k, 4), 1, 0), t);
    ledshow(iif_($eq(k, 4), 7, 1), t);
  }
  showk = k;
  showt = t;
  shown = 0;
}
export function wants(k) {
  let ret = 0;
  let s = null;
  s = "";
  if ($tr((finon > 0))) {
    if ($tr(finalwants(k))) {
      s = "F";
    }
  } else if ($tr(hardon)) {
    if ($tr((k < 7))) {
      s = "R";
    }
  } else {
    if ($tr($and((warnt > 0), $eq(k, 5)))) {
      s = ($str(s) + $str("W"));
    }
    if ($tr($and((fundt > 0), ($or($eq(k, 1), $eq(k, 5)))))) {
      s = ($str(s) + $str("N"));
    }
    if ($tr(modewants(k))) {
      s = ($str(s) + $str("S"));
    }
    if ($tr(trainon)) {
      if ($tr($or(($and((trainbit(k) > 0), $eq(($and(trainbits, trainbit(k))), 0))), ($and($eq(k, 3), $eq(trainbits, 15)))))) {
        s = ($str(s) + $str("B"));
      }
    }
    if ($tr(rsion)) {
      if ($tr($or($or($eq(k, 3), $eq(k, 2)), $eq(k, 4)))) {
        s = ($str(s) + $str("M"));
      }
    }
    if ($tr($and($and($eq(k, 3), $eq(f(klocklit), 1)), $not(trainon)))) {
      s = ($str(s) + $str("L"));
    }
    if ($tr($and($and($eq(k, 5), $eq(f(klatlit), 1)), $not(anymb())))) {
      s = ($str(s) + $str("C"));
    }
    if ($tr($and($and(($or($eq(k, 2), $eq(k, 4))), $eq(f(kcharge), 1)), $not(anymb())))) {
      s = ($str(s) + $str("J"));
    }
    if ($tr($and($and(($or($eq(k, 2), $eq(k, 4))), $eq(f(kswarmlit), 1)), $not(swarmon)))) {
      s = ($str(s) + $str("D"));
    }
    if ($tr($and($eq(k, 7), $not(rsion)))) {
      s = ($str(s) + $str("m"));
    }
    if ($tr($and($and($and($and(($or($or($eq(k, 1), $eq(k, 5)), $eq(k, 3))), (moden < 0)), $eq(f(kready), 0)), $eq(f(kfinal), 0)), (stagesat(2) < 8)))) {
      s = ($str(s) + $str("r"));
    }
  }
  ret = s;
  return ret;
}
export function wantcol(c) {
  let ret = 0;
  { const _s20975 = c;
  if ($eq(_s20975, "J")) {
    ret = rgb(190, 110, 255);
  } else if ($eq(_s20975, "F")) {
    ret = rgb(255, 240, 200);
  } else if ($eq(_s20975, "C")) {
    ret = rgb(40, 220, 255);
  } else if ($eq(_s20975, "R") || $eq(_s20975, "B") || $eq(_s20975, "W")) {
    ret = rgb(255, 30, 20);
  } else if ($eq(_s20975, "S")) {
    ret = rgb(255, 176, 32);
  } else if ($eq(_s20975, "M") || $eq(_s20975, "m")) {
    ret = rgb(190, 110, 255);
  } else if ($eq(_s20975, "N")) {
    ret = rgb(90, 120, 255);
  } else if ($eq(_s20975, "D") || $eq(_s20975, "L")) {
    ret = rgb(255, 60, 40);
  } else {
    ret = rgb(60, 255, 110);
  } }
  return ret;
}
export function lamp(l, v) {
  let s = null;
  s = abs(!$eq(v, 0));
  if ($tr(!$eq(l.state, s))) {
    l.state = s;
  }
}
export function arrowcol(i, c) {
  if ($tr(!$eq(arrowc[i], c))) {
    arrowc[i] = c;
    arrowl[i].color = c;
    arrowl[i].colorfull = c;
  }
}
export function lamps() {
  let i = null;
  let fl = null;
  let s = null;
  let n = null;
  let c = null;
  let r = null;
  let lie = null;
  fl = abs($eq(($mod(int((gt * 1.2)), 2)), 0));
  if ($tr((showt > 0))) {
    showt = (showt - 1);
    shown = (shown + 1);
    for (i = 0; i <= (alln - 1); i += 1) {
      { const _s21264 = showk;
      if ($eq(_s21264, 1)) {
        lamp(alll[i], (($mod(((ally[i] + (shown * 90))), 700)) < 220));
      } else if ($eq(_s21264, 2)) {
        lamp(alll[i], (($mod((((ally[i] + 90000) - (shown * 110))), 700)) < 220));
      } else if ($eq(_s21264, 3)) {
        r = clng(sqr((Math.pow(((allx[i] - 437)), 2) + Math.pow(((ally[i] - 620)), 2))));
        lamp(alll[i], (($mod((((r + 90000) - (shown * 80))), 420)) < 160));
      } else if ($eq(_s21264, 4)) {
        lamp(alll[i], $mod((($idiv(shown, 2) + i)), 2));
      } else if ($eq(_s21264, 5)) {
        lamp(alll[i], (($mod(((allx[i] + (shown * 130))), 520)) < 200));
      } }
    }
    return;
  }
  lie = (-1);
  if ($tr($eq(finon, 2))) {
    lie = $mod(int((gt * 0.7)), 7);
  }
  if ($tr($and($eq(moden, 6), (liek >= 0)))) {
    lie = liek;
  }
  for (i = 0; i <= 7; i += 1) {
    s = wants(i);
    n = len(s);
    if ($tr($and($and($eq(moden, 6), (liek >= 0)), $eq(i, modea)))) {
      n = 0;
    }
    if ($tr($eq(i, lie))) {
      arrowcol(i, iif_($eq(finon, 2), rgb(60, 255, 110), rgb(255, 176, 32)));
      lamp(arrowl[i], fl);
    } else if ($tr($eq(n, 0))) {
      arrowcol(i, rgb(40, 48, 70));
      lamp(arrowl[i], 0);
    } else {
      arrowcol(i, wantcol(mid(s, (1 + ($mod(int((gt * 0.6)), n))), 1)));
      lamp(arrowl[i], iif_($or($eq(s, "m"), $eq(s, "r")), 1, iif_((instr("BFRW", left(s, 1)) > 0), abs($mod(((int((gt * 2)) + i)), 2)), fl)));
    }
    if ($tr($or($eq(moden, i), ($and($and((moden < 0), $eq(f(knext), i)), $eq(f(kfinal), 0)))))) {
      lamp(stagel[i], iif_($eq(moden, i), abs($mod(int((gt * 2.4)), 2)), fl));
    } else {
      lamp(stagel[i], iif_($eq(f((kplayed + i)), 2), 1, iif_($eq(f((kplayed + i)), 1), abs($eq($mod(int((gt * 4)), 6), 0)), 0)));
    }
  }
  for (i = 0; i <= 2; i += 1) {
    if ($tr($or(waiting, ($and((skillt > 0), $not(superskill)))))) {
      lamp(lanel[i], (abs($eq(i, skill)) * fl));
    } else {
      lamp(lanel[i], laneon[i]);
    }
    lamp(droplamp[i], iif_($eq(f(klocklit), 1), fl, $not(dropdown[i])));
    lamp(agil[i], f((kagi + i)));
  }
  for (i = 0; i <= 3; i += 1) {
    lamp(datal[i], f((kdata + i)));
    lamp(multl[i], (mult >= (i + 2)));
    lamp(seedl[i], iif_(rsion, $mod(((int((gt * 2)) + i)), 2), ((f(kseed) - ((seedneed() - 4))) > i)));
  }
  for (i = 0; i <= 5; i += 1) {
    lamp(capl[i], iif_((f(kcap) > i), 1, iif_($and($eq(f(kcap), i), (f(kcapn) > 0)), fl, 0)));
    lamp(alil[i], iif_((f(kali) > i), 1, iif_($and($eq(f(kali), i), (f(kalin) > 0)), fl, 0)));
    meterset(mcapa[i], iif_((f(kcap) > i), 1, 0));
    meterset(malia[i], iif_((f(kali) > i), 2, 0));
  }
  lamp($T.l_doom, iif_((doom() >= 60), abs($mod(int((gt * 3)), 2)), (doom() >= 40)));
  lamp($T.l_again, iif_((savert > 0), fl, (f(kextra) > 0)));
  lamp($T.l_outl, (f(kroll) + f(kguard)));
  lamp($T.l_outr, f(kroll));
  lamp($T.l_inl, (combot > 0));
  lamp($T.l_inr, (combot > 0));
  lamp($T.l_dbl, iif_((dblt > 0), fl, 0));
  lamp($T.l_lock, iif_($eq(f(klocklit), 1), fl, (f(klocks) > 0)));
  lamp($T.l_box, iif_($eq(f(klatlit), 1), fl, 0));
  lamp($T.l_tstage, ($n(iif_((moden < 0), $or($or(f(kready), f(kfinal)), ($eq(f(khard), 1))), 0)) * fl));
  lamp($T.l_textra, ($n(abs((f(kexlit) > 0))) * fl));
  lamp($T.l_tprompt, (f(kprompt) > 0));
  lamp($T.l_tarcade, f(kvid));
}
export let mcapa = null;
export let malia = null;
export let meterwas = null;
mcapa = array($T.mcap0, $T.mcap1, $T.mcap2, $T.mcap3, $T.mcap4, $T.mcap5);
malia = array($T.mali0, $T.mali1, $T.mali2, $T.mali3, $T.mali4, $T.mali5);
export function meterset(o, c) {
  let m = null;
  m = ($str("Led") + $str(c));
  if ($tr(!$eq(o.material, m))) {
    o.material = m;
    o.blenddisablelighting = iif_($eq(c, 0), 0.2, 2.2);
  }
}
export let heldl = null;
export let heldr = null;
heldl = 0;
heldr = 0;
export function gametimer_timer() {
  if ($tr((vot > 0))) {
    vot = (vot - 1);
  }
  if ($tr((vorest > 0))) {
    vorest = (vorest - 1);
  }
  if ($tr((vowaitt > 0))) {
    vowaitt = (vowaitt - 1);
    if ($tr($eq(vowaitt, 0))) {
      vowait = "";
    } else if ($tr($and($eq(vot, 0), !$eq(vowait, "")))) {
      voline = vowait;
      vowait = "";
      vowaitt = 0;
      voice(voline);
    }
  }
  if ($tr((vosame > 0))) {
    vosame = (vosame - 1);
  }
  if ($tr((duckt > 0))) {
    duckt = (duckt - 1);
    if ($tr($and($eq(duckt, 0), (musnow >= 0)))) {
      musiclevel(1);
    }
  }
  msgtick();
  lanewatch();
  ballsearch();
  gatetick();
  if ($tr((lanet > 0))) {
    lanet = (lanet - 1);
    if ($tr($and($eq(lanet, 0), $not((laneball === null))))) {
      laneball.vely = (-52);
      playsoundat("plunger", $T.plunger);
      laneball = null;
    }
  }
  lattick();
  toytick();
  if ($tr((termt > 0))) {
    termt = (termt - 1);
    if ($tr($eq(termt, 0))) {
      saucerkick($T.terminal);
    }
  }
  if ($tr($and((labt > 0), $not(vidon)))) {
    labt = (labt - 1);
    if ($tr($eq(labt, 0))) {
      saucerkick($T.lab);
    }
  }
  if ($tr((promptt > 0))) {
    prompttick();
  }
  if ($tr((dropresett > 0))) {
    dropresett = (dropresett - 1);
  } else {
    dropresett = (-1);
  }
  if ($tr($eq(dropresett, 0))) {
    dropsback();
  }
  pockettick();
  if ($tr((seedrest > 0))) {
    seedrest = (seedrest - 1);
  }
  if ($tr(enton)) {
    entidle = (entidle + 1);
    if ($tr((entidle > 600))) {
      entpick();
    }
  } else if ($tr(maton)) {
    mattick();
  } else if ($tr($not(ingame))) {
    attracttick();
  }
  if ($tr(vidon)) {
    return;
  }
  if ($tr($not(ingame))) {
    draw();
    return;
  }
  if ($tr(bonon)) {
    bontick();
    draw();
    return;
  }
  if ($tr((heldl > 0))) {
    heldl = (heldl + 1);
  }
  if ($tr((heldr > 0))) {
    heldr = (heldr + 1);
  }
  if ($tr($and($and($and($and(($or((heldl > 35), (heldr > 35))), $not(waiting)), $not(anymb())), $not(laton)), $not(loopon)))) {
    statt = (statt + 1);
    statpage = (1 + $idiv(statt, 22));
  } else {
    statt = 0;
    statpage = 0;
  }
  if ($tr($and($and($and($and((savert > 0), $not(waiting)), $eq(mbq, 0)), $eq(termt, 0)), $eq(labt, 0)))) {
    savert = (savert - 1);
    if ($tr($eq(savert, 0))) {
      gracet = 20;
    }
  }
  if ($tr((gracet > 0))) {
    gracet = (gracet - 1);
  }
  if ($tr((combot > 0))) {
    combot = (combot - 1);
  }
  if ($tr((skillt > 0))) {
    skillt = (skillt - 1);
  }
  if ($tr($and((dblt > 0), $not(waiting)))) {
    dblt = (dblt - 1);
  }
  if ($tr($and($and($not(waiting), (skillt <= 1)), $not($T.orbitgate.isdropped)))) {
    $T.orbitgate.isdropped = true;
  }
  if ($tr((tiltn > 0))) {
    tiltn = (tiltn - 0.04);
  }
  if ($tr((mbq > 0))) {
    mbt = (mbt - 1);
    if ($tr((mbt <= 0))) {
      mbq = (mbq - 1);
      mbt = 14;
      newball(true);
    }
  } else if ($tr($and($and($and($eq(bip, 1), anymb()), $eq(termt, 0)), $eq(labt, 0)))) {
    endmultiballs();
  }
  if ($tr($and($and(hardon, $eq(termt, 0)), (hardt > 0)))) {
    hardt = (hardt - 1);
    if ($tr($eq(hardt, 0))) {
      hardon = false;
      savert = 0;
      say("hard", "IT LEVELS OFF", num(hardsum), 25, 4);
      mbmusic();
      checkfinal();
    }
  }
  if ($tr($and($and($eq(finon, 1), (savert < 5)), (f(kfbits) < 127)))) {
    savert = 5;
  }
  modetick();
  swarmtick();
  warntick();
  looptick();
  racetick();
  cliptick();
  pickgi();
  lamps();
  draw();
}
export function table1_keydown(keycode) {
  if ($tr($eq(keycode, $T.plungerkey))) {
    if ($tr(enton)) {
      entpick();
    } else {
      $T.plunger.pullback();
      playsoundat("plungerpull", $T.plunger);
    }
  }
  if ($tr($eq(keycode, $T.startgamekey))) {
    pressstart();
  }
  if ($tr($eq(keycode, $T.leftflipperkey))) {
    flipl(true);
  }
  if ($tr($eq(keycode, $T.rightflipperkey))) {
    flipr(true);
  }
  if ($tr($eq(keycode, $T.lefttiltkey))) {
    nudge(90, 2);
    bump();
  }
  if ($tr($eq(keycode, $T.righttiltkey))) {
    nudge(270, 2);
    bump();
  }
  if ($tr($eq(keycode, $T.centertiltkey))) {
    nudge(0, 2);
    bump();
  }
  if ($tr($eq(keycode, $T.mechanicaltilt))) {
    dotilt();
  }
}
export function pressstart() {
  if ($tr(enton)) {
    entpick();
  } else if ($tr(vidon)) {
    gamestartkey();
  } else if ($tr(ingame)) {
    addplayer();
  } else if ($tr((bip <= 0))) {
    maton = false;
    startgame();
  }
}
export function table1_keyup(keycode) {
  if ($tr($eq(keycode, $T.plungerkey))) {
    $T.plunger.fire();
    playsoundat("plunger", $T.plunger);
  }
  if ($tr($eq(keycode, $T.leftflipperkey))) {
    flipl(false);
  }
  if ($tr($eq(keycode, $T.rightflipperkey))) {
    flipr(false);
  }
}
export function flipl(d) {
  if ($tr(d)) {
    heldl = 1;
    if ($tr(enton)) {
      entmove((-1));
      return;
    }
    if ($tr(vidon)) {
      gamekey((-1));
      return;
    }
    latflip(true, true);
    if ($tr($and($and(ingame, $not(tilted)), $not(bonon)))) {
      $T.leftflipper.rotatetoend();
      playsoundat("fx_flipperup", $T.leftflipper);
      rotatelanes((-1));
    }
  } else {
    heldl = 0;
    latflip(true, false);
    $T.leftflipper.rotatetostart();
    if ($tr(ingame)) {
      playsoundat("fx_flipperdown", $T.leftflipper);
    }
  }
}
export function flipr(d) {
  if ($tr(d)) {
    heldr = 1;
    if ($tr(enton)) {
      entmove(1);
      return;
    }
    if ($tr(vidon)) {
      gamekey(1);
      return;
    }
    latflip(false, true);
    if ($tr($and($and(ingame, $not(tilted)), $not(bonon)))) {
      $T.rightflipper.rotatetoend();
      $T.upflipper.rotatetoend();
      playsoundat("fx_flipperup", $T.rightflipper);
      rotatelanes(1);
    }
  } else {
    heldr = 0;
    latflip(false, false);
    $T.rightflipper.rotatetostart();
    $T.upflipper.rotatetostart();
    if ($tr(ingame)) {
      playsoundat("fx_flipperdown", $T.rightflipper);
    }
  }
}
export function bump() {
  if ($tr($or($or($or($or($or($not(ingame), tilted), waiting), bonon), vidon), laton))) {
    return;
  }
  tiltn = (tiltn + 1);
  if ($tr((tiltn > 4))) {
    dotilt();
  } else if ($tr((tiltn > 2))) {
    say("tilt", "I FELT THAT", "", 15, 5);
    sfx("whoops", 0.6);
  }
}
export function dotilt() {
  if ($tr($or($or($not(ingame), tilted), bonon))) {
    return;
  }
  tilted = true;
  savert = 0;
  mbq = 0;
  holdmult = false;
  $T.leftflipper.rotatetostart();
  $T.rightflipper.rotatetostart();
  $T.upflipper.rotatetostart();
  loopstop();
  msgclear();
  say("tilt", "TILT", "INCIDENT LOGGED", 40, 9);
  setgi(14);
  voicestop();
  music((-1));
  lampsoff();
  cnt(23);
}
export function lampsoff() {
  let i = null;
  for (i = 0; i <= (alln - 1); i += 1) {
    alll[i].state = 0;
  }
}
export let rstep = null;
export let lstep = null;
export function rightslingshot_slingshot() {
  playsoundat("right_slingshot", $T.rightflipper);
  addscore(1010);
  $T.rsling.visible = 0;
  $T.rsling1.visible = 1;
  $T.sling1.rotx = 20;
  rstep = 0;
  $T.rightslingshot.timerenabled = 1;
  $T.gi1.state = 0;
  $T.gi2.state = 0;
}
export function rightslingshot_timer() {
  { const _s23596 = rstep;
  if ($eq(_s23596, 3)) {
    $T.rsling1.visible = 0;
    $T.rsling2.visible = 1;
    $T.sling1.rotx = 10;
  } else if ($eq(_s23596, 4)) {
    $T.rsling2.visible = 0;
    $T.rsling.visible = 1;
    $T.sling1.rotx = 0;
    $T.rightslingshot.timerenabled = 0;
    $T.gi1.state = 1;
    $T.gi2.state = 1;
  } }
  rstep = (rstep + 1);
}
export function leftslingshot_slingshot() {
  playsoundat("left_slingshot", $T.leftflipper);
  addscore(1010);
  $T.lsling.visible = 0;
  $T.lsling1.visible = 1;
  $T.sling2.rotx = 20;
  lstep = 0;
  $T.leftslingshot.timerenabled = 1;
  $T.gi3.state = 0;
  $T.gi4.state = 0;
}
export function leftslingshot_timer() {
  { const _s23729 = lstep;
  if ($eq(_s23729, 3)) {
    $T.lsling1.visible = 0;
    $T.lsling2.visible = 1;
    $T.sling2.rotx = 10;
  } else if ($eq(_s23729, 4)) {
    $T.lsling2.visible = 0;
    $T.lsling.visible = 1;
    $T.sling2.rotx = 0;
    $T.leftslingshot.timerenabled = 0;
    $T.gi3.state = 1;
    $T.gi4.state = 1;
  } }
  lstep = (lstep + 1);
}
export function fontw(f, c) {
  let ret = 0;
  if ($tr($or((c < 32), (c > 90)))) {
    c = 63;
  }
  ret = (asc(mid(fontwid[f], (c - 31), 1)) - 64);
  return ret;
}
export let fontwid = null;
fontwid = array("DBDFFFFCDDFFCFCFFDFFFFFFFFCCEFEFFFFFFFFFFDFFFFFFFFFFFFFFFFF", "HDHLLLLFHHLLFLFLLHLLLLLLLLFFJLJLLLLLLLLLLHLLLLLLLLLLLLLLLLL", "LFLRRRRILLRRIRIRRLRRRRRRRRIIORORRRRRRRRRRLRRRRRRRRRRRRRRRRR");
export let gdh = null;
gdh = array("XWVUTSRRQQPPPPPPPPQQRRSSTTUUVVVVVVVVUUTSRQPONMLJIHGFEDCBBAAAAAAABCDEFGHJKMNPRSUVXYZ[\\]^__``````__^]]\\[ZZYXWWVVUUUTTTUUUUVVWXXYYZ[[\\\\\\]]]]^^^^___``__^]\\ZWUROLIFCA?=;:99888899::;<=>?@ABCDEFGGHHI", "HIIJKKLLLKKJIHGEDB@?=<;::::;=>@BDEFGHHGGGGGGHIJLMOPQSTTUUUUUUTTSRRQPPOOOOOOPPQRSTUVWXYZ[[\\\\\\\\\\[ZYXVTRPNLJGECA?=<;9988889:;<>?ACEGHJLNOPQRSTTTTTTSSRRQPPOOOOOOOPPQRSTVWXZ[\\]^_````__^][ZXVSQOLJGE", "JJJJIIIHHGFFEDCCBA@@??>>=======>>??@ABCDEGHIKLNOPRSUVWXZ[\\\\]^^________^^]\\\\[ZYXWVUTSRQPOONMMMMNOPRTWY\\^_``_^\\ZXWUTSSSSSSSSSRRRRQPPONMLKJIHGFDCBA@?>=<;::9988888899:;;<=>?ABCDFGHJKLMOPQRSSTUUVVV");
export let gdmin = null;
gdmin = array(91, 175, 105);
export function sceneframes(s) {
  let ret = 0;
  { const _s23900 = s;
  if ($eq(_s23900, "score1")) {
    ret = 8;
  } else if ($eq(_s23900, "stage1")) {
    ret = 8;
  } else if ($eq(_s23900, "m1")) {
    ret = 8;
  } else if ($eq(_s23900, "score2")) {
    ret = 8;
  } else if ($eq(_s23900, "stage2")) {
    ret = 8;
  } else if ($eq(_s23900, "m2")) {
    ret = 8;
  } else if ($eq(_s23900, "score3")) {
    ret = 8;
  } else if ($eq(_s23900, "stage3")) {
    ret = 8;
  } else if ($eq(_s23900, "m3")) {
    ret = 8;
  } else if ($eq(_s23900, "score4")) {
    ret = 8;
  } else if ($eq(_s23900, "stage4")) {
    ret = 8;
  } else if ($eq(_s23900, "m4")) {
    ret = 8;
  } else if ($eq(_s23900, "score5")) {
    ret = 8;
  } else if ($eq(_s23900, "stage5")) {
    ret = 8;
  } else if ($eq(_s23900, "m5")) {
    ret = 8;
  } else if ($eq(_s23900, "score6")) {
    ret = 8;
  } else if ($eq(_s23900, "stage6")) {
    ret = 8;
  } else if ($eq(_s23900, "m6")) {
    ret = 8;
  } else if ($eq(_s23900, "score7")) {
    ret = 8;
  } else if ($eq(_s23900, "stage7")) {
    ret = 8;
  } else if ($eq(_s23900, "m7")) {
    ret = 8;
  } else if ($eq(_s23900, "score8")) {
    ret = 8;
  } else if ($eq(_s23900, "stage8")) {
    ret = 8;
  } else if ($eq(_s23900, "m8")) {
    ret = 8;
  } else if ($eq(_s23900, "title")) {
    ret = 12;
  } else if ($eq(_s23900, "dark")) {
    ret = 4;
  } else if ($eq(_s23900, "train")) {
    ret = 12;
  } else if ($eq(_s23900, "rsi")) {
    ret = 12;
  } else if ($eq(_s23900, "swarm")) {
    ret = 10;
  } else if ($eq(_s23900, "hard")) {
    ret = 8;
  } else if ($eq(_s23900, "good")) {
    ret = 12;
  } else if ($eq(_s23900, "turn")) {
    ret = 10;
  } else if ($eq(_s23900, "warn")) {
    ret = 6;
  } else if ($eq(_s23900, "fund")) {
    ret = 8;
  } else if ($eq(_s23900, "funded")) {
    ret = 8;
  } else if ($eq(_s23900, "core")) {
    ret = 12;
  } else if ($eq(_s23900, "loop")) {
    ret = 12;
  } else if ($eq(_s23900, "lat")) {
    ret = 16;
  } else if ($eq(_s23900, "lathot")) {
    ret = 16;
  } else if ($eq(_s23900, "cap")) {
    ret = 8;
  } else if ($eq(_s23900, "ali")) {
    ret = 8;
  } else if ($eq(_s23900, "race")) {
    ret = 8;
  } else if ($eq(_s23900, "term")) {
    ret = 8;
  } else if ($eq(_s23900, "lab")) {
    ret = 8;
  } else if ($eq(_s23900, "guard")) {
    ret = 8;
  } else if ($eq(_s23900, "extra")) {
    ret = 8;
  } else if ($eq(_s23900, "super")) {
    ret = 8;
  } else if ($eq(_s23900, "jackpot")) {
    ret = 8;
  } else if ($eq(_s23900, "stack")) {
    ret = 8;
  } else if ($eq(_s23900, "tilt")) {
    ret = 6;
  } else if ($eq(_s23900, "match")) {
    ret = 8;
  } else if ($eq(_s23900, "arcade")) {
    ret = 8;
  } else if ($eq(_s23900, "gd0")) {
    ret = 1;
  } else if ($eq(_s23900, "gd1")) {
    ret = 1;
  } else if ($eq(_s23900, "gd2")) {
    ret = 1;
  } else if ($eq(_s23900, "g_clip")) {
    ret = 6;
  } else if ($eq(_s23900, "g_chat")) {
    ret = 2;
  } else if ($eq(_s23900, "g_boat")) {
    ret = 8;
  } else if ($eq(_s23900, "g_cap")) {
    ret = 1;
  } else if ($eq(_s23900, "g_tok")) {
    ret = 2;
  } else {
    ret = 1;
  } }
  return ret;
}
export const coreat = 9;
export let railtxt = null;
railtxt = array("210,400,97 209,389,97 208,378,97 208,367,98 206,356,98 204,345,98 200,335,98 196,325,98 191,315,98 186,306,99 179,297,99 172,288,99 163,282,99 153,278,99 142,275,99 131,273,99 121,270,100 111,266,100 102,259,100 95,250,101 90,241,101 85,231,102 81,221,102 77,211,103 72,201,104 69,191,105 69,180,108 70,169,110 73,159,112 77,149,115 83,140,117 90,132,119 98,125,121 108,120,123 118,116,126 128,114,128 139,114,130 150,116,132 160,119,135 170,124,137 178,130,139 186,138,141 192,147,143 197,156,146 200,167,148 201,178,150 200,188,152 198,199,154 194,209,157 189,218,159 182,226,161 174,233,163 165,239,165 155,243,168 144,245,170 133,246,172 123,245,174 112,242,176 103,237,179 94,231,181 86,224,183 79,215,185 74,206,187 71,196,190 69,185,192 69,174,194 71,164,196 75,153,198 80,144,201 86,135,203 94,128,205 103,122,207 113,118,209 123,115,213 134,114,214 144,113,215 155,111,215 166,109,216 177,107,216 188,105,217 199,104,217 210,102,218 220,101,218 231,100,219 242,99,219 253,98,219 264,97,219 275,96,219 286,95,220 297,95,220 308,94,220 319,93,220 330,93,220 341,92,220 352,92,220 363,91,220 374,91,220 385,91,220 396,90,220 407,90,220 418,90,220 429,90,220 440,90,220 451,90,220 462,90,220 473,90,220 484,90,219 495,90,219 506,91,219 517,91,219 528,91,219 539,92,218 550,92,218 561,93,218 572,94,218 583,95,217 594,96,217 605,97,216 616,99,215 626,101,215 637,104,214 648,107,213 658,110,211 668,113,210 679,117,209 688,122,207 698,127,205 707,132,204 716,138,202 725,145,199 733,153,197 740,161,195 746,169,192 752,178,190 757,188,187 761,197,184 764,207,181 768,217,178 770,228,176 773,238,173 775,249,170 776,259,168 778,270,165 778,281,163 778,291,160 778,302,158 778,313,155 778,323,153 777,334,151 777,345,149 776,356,146 776,367,144 775,377,142 775,388,140 775,399,138 775,410,136 775,421,134 775,431,132 775,442,130 775,453,128 775,464,126 775,475,124 775,486,123 775,496,121 775,507,119 775,518,117 775,529,115 775,540,113 775,551,112 775,562,110 775,572,108 775,583,107 775,594,105 775,605,104 775,616,103 775,627,101 775,638,100 775,649,99 775,660,98 775,671,97 775,682,96 775,693,96 775,704,95 775,715,94 775,726,94 775,737,93 775,748,93 775,759,92 775,770,92 775,781,91 775,792,91 775,803,91 775,814,90 775,825,90 775,836,90 775,847,90 775,858,89 774,869,89 774,880,89 774,891,88 774,902,88 774,913,88 774,924,87 773,935,87 773,946,87 773,957,87 772,968,87 772,979,86 772,990,86 771,1001,86 771,1012,86 770,1023,86 770,1034,86 770,1044,86 769,1055,86 769,1066,86 768,1077,86 768,1088,86 768,1099,85 767,1110,85 767,1121,85 767,1132,85 766,1143,84 766,1154,84 766,1165,84 766,1176,84 766,1187,83 766,1198,83 765,1209,83 765,1220,82 765,1231,82 765,1242,82 765,1253,81 764,1264,81 764,1275,80 763,1286,80 763,1297,79 762,1308,78 761,1319,77 760,1330,76 759,1341,75 758,1352,74 756,1363,72 755,1373,71 753,1384,69 751,1395,67 750,1406,66 748,1416,64 746,1427,62 744,1438,60", "668,336,168 668,325,168 667,314,168 662,304,168 654,296,168 646,289,168 637,283,168 627,278,167 617,274,167 606,271,167 596,269,167 585,268,167 574,267,167 563,266,167 552,265,167 541,264,167 530,264,167 519,263,166 508,263,166 497,263,166 486,262,166 475,262,166 464,262,166 453,262,166 442,262,166 431,262,166 420,262,166 409,262,166 398,262,166 387,263,166 376,263,166 365,263,166 354,264,166 343,264,165 332,265,165 321,266,165 310,266,165 299,267,165 288,268,165 277,269,165 266,271,165 255,272,165 244,274,165 234,277,165 223,281,165 213,285,165 204,290,164 194,295,164 184,300,163 174,305,163 165,310,162 155,316,161 146,322,160 137,329,160 129,336,159 121,344,158 114,352,157 107,361,157 101,370,156 95,379,155 90,388,154 85,398,153 80,408,152 77,418,152 73,429,151 70,439,150 67,450,149 65,461,148 63,472,148 61,482,147 60,493,146 59,504,145 58,515,144 57,526,144 56,537,143 55,548,142 55,559,142 54,570,141 54,581,141 53,592,140 53,603,140 53,614,140 52,625,139 52,636,139 52,647,139 52,658,138 52,669,138 52,680,138 52,691,138 52,702,137 52,713,137 52,724,137 52,735,137 52,746,136 52,757,136 52,768,136 52,779,136 52,790,136 52,801,135 52,812,135 53,823,135 53,834,135 53,845,134 53,856,134 53,867,134 53,878,134 53,889,133 53,900,133 53,911,133 53,922,132 53,933,132 53,944,132 53,955,131 53,966,131 53,977,131 53,988,131 53,999,130 53,1010,130 53,1021,130 53,1032,129 53,1043,129 53,1054,128 53,1065,128 53,1076,127 53,1087,127 53,1098,126 53,1109,125 53,1120,124 53,1130,123 53,1141,122 53,1152,120 54,1163,119 54,1174,117 54,1185,115 54,1196,113 54,1206,110 55,1217,108 55,1228,105 56,1239,103 56,1249,100 56,1260,97 57,1270,94 57,1281,90 57,1291,86 57,1301,82 58,1311,78 60,1321,74 63,1332,72 66,1342,69 71,1352,68 76,1362,67 81,1371,66 87,1380,65 93,1390,65 98,1399,64 104,1408,63 110,1417,62 117,1426,61 123,1435,61 130,1444,60", "437,700,118 437,692,126 437,685,134 437,677,142 437,669,149 437,660,156 437,650,161 437,641,166 436,631,170 437,621,172 445,614,173 455,609,174 466,607,174 477,605,174 488,604,173 499,603,173 510,605,172 520,608,171 529,614,170 538,620,169 547,627,168 555,634,167 563,642,166 571,650,165 578,657,164 586,665,163 594,673,162 601,681,161 609,689,160 617,697,159 624,705,159 632,713,158 639,721,158 646,729,157 654,737,157 661,745,156 668,753,156 676,761,155 684,769,155 691,777,154 699,785,154 708,792,154 717,798,153 726,805,153 735,811,153 744,817,153 754,822,153 763,828,153 772,833,152 782,839,152 792,844,151 802,848,151 812,853,150 821,858,149 830,865,148 836,874,145 840,884,143 842,894,140 842,905,136 842,915,133 842,926,130 842,936,126 842,947,123 842,957,120 842,967,116 842,978,113 842,988,109 842,999,105 842,1009,102 841,1019,98 841,1030,95 841,1040,91 840,1051,88 839,1061,85 838,1072,82 837,1082,79 836,1093,76 835,1103,73 834,1114,70 833,1125,67");
export const volist = "|hello_1=35|hello_2=32|hello_3=38|over_1=31|over_2=38|over_3=26|cap2_1=55|cap3_2=51|cap4_2=57|cap5_3=58|cap6_3=39|warn_1=28|warn_2=43|warn_3=58|incident_1=30|incident_2=34|incident_3=48|behind_1=33|behind_2=47|behind_3=49|loop_1=28|loop_2=33|loop_3=38|prompt_1=14|prompt_2=29|prompt_3=23|stage1_1=53|stage1_2=58|stage1_3=48|stage2_1=50|stage2_2=63|stage2_3=47|stage3_1=41|stage3_2=67|stage3_3=37|stage4_1=50|stage4_2=52|stage4_3=65|stage5_1=28|stage5_2=47|stage5_3=48|stage6_1=28|stage6_2=47|stage6_3=44|stage7_1=27|stage7_2=50|stage7_3=44|stage8_1=34|stage8_2=40|stage8_3=58|out_1=16|out_2=38|out_3=31|move37_1=15|move37_2=38|move37_3=33|done_1=25|done_2=25|done_3=28|proposal_1=27|proposal_2=28|proposal_3=42|lock_1=14|lock_2=33|lock_3=28|train_1=26|train_2=58|train_3=27|grok_1=12|grok_2=27|grok_3=30|rsi_1=43|rsi_2=57|rsi_3=33|rsijack_1=10|rsijack_2=32|rsijack_3=21|swarm_1=28|swarm_2=48|swarm_3=54|hard_1=22|hard_2=38|hard_3=30|good_1=34|good_2=57|good_3=72|turn_1=46|turn_2=42|turn_3=51|off1_1=18|off1_2=29|off1_3=28|off2_1=29|off2_2=31|off2_3=30|win_1=16|win_2=59|win_3=42|offwin_1=18|offwin_2=36|offwin_3=46|clips_1=37|clips_2=35|clips_3=46|box1_1=30|box1_2=42|box1_3=39|box2_1=35|box2_2=46|box2_3=39|box3_1=20|box3_2=36|box3_3=49|lat_1=31|lat_2=43|lat_3=62|found_1=17|found_2=34|found_3=47|game_1=10|game_2=28|game_3=40|";
export let dx = null;
export let dy = null;
export let dz = null;
export let du = null;
export let dts = null;
export let dtc = null;
export let da = null;
export let gly = $dim(95);
export let glykey = $dim(95);
export let glyn = null;
export let glywas = null;
export let vids = $dim(39);
export let celw = null;
export let celh = null;
export let fntc = null;
celw = array(9, 14, 19);
celh = array(11, 18, 25);
export function dmdinit() {
  let x = null;
  let i = null;
  let t = null;
  i = 0;
  for (x of $list($T.glyphs)) {
    gly[i] = x;
    glykey[i] = "";
    i = (i + 1);
  }
  i = 0;
  for (x of $list($T.vidsprites)) {
    vids[i] = x;
    i = (i + 1);
  }
  if ($tr($eq($T.renderingmode, 2))) {
    du = 2.6;
    da = 0;
    t = 0;
    dx = (473 - (96 * du));
    dy = 292;
    dz = 602;
  } else if ($tr($T.table1.showdt)) {
    du = 7.0;
    da = 38;
    t = ((da * 3.14159) / 180);
    dx = (437 - (96 * du));
    dy = ((-4) - ((64 * du) * sin(t)));
    dz = (290 + ((64 * du) * cos(t)));
  } else {
    du = 1.38;
    da = 90;
    t = 1.570796;
    dx = (437 - (96 * du));
    dy = 1895;
    dz = 95;
  }
  dts = sin(t);
  dtc = cos(t);
  dmdplace($T.dmdframe, (-1.5), (-1.5), 195, 67, (-1));
  dmdplace($T.dmdback, 0, 0, 192, 64, 0);
  dmdplace($T.dmdmask, 0, 0, 192, 64, 4);
  for (i = 0; i <= 95; i += 1) {
    gly[i].visible = false;
  }
  for (i = 0; i <= 39; i += 1) {
    vids[i].visible = false;
  }
  glyn = 0;
  glywas = 0;
}
export function dmdplace(o, u, v, w, h, n) {
  o.x = (dx + (u * du));
  o.y = ((dy + ((v * du) * dts)) + ((n * 1.2) * dtc));
  o.z = ((dz - ((v * du) * dtc)) + ((n * 1.2) * dts));
  o.rotx = da;
  o.size_x = (w * du);
  o.size_z = (h * du);
}
export function textw(s, f) {
  let ret = 0;
  let i = null;
  let w = null;
  w = 0;
  for (i = 1; i <= len(s); i += 1) {
    w = (w + fontw(f, asc(mid(s, i, 1))));
  }
  ret = w;
  return ret;
}
export function textat(s, f, c, x, y) {
  let i = null;
  let a = null;
  let u = null;
  let k = null;
  let v = null;
  s = ucase(s);
  u = (x - 2);
  v = (y - 2);
  for (i = 1; i <= len(s); i += 1) {
    a = asc(mid(s, i, 1));
    if ($tr($and($and($and((a > 32), (glyn < 96)), (u > (-3))), (u < 190)))) {
      k = ($str(($str(($str(($str(($str(($str(($str(f) + $str(c))) + $str("_"))) + $str(a))) + $str("|"))) + $str(u))) + $str("|"))) + $str(v));
      if ($tr(!$eq(glykey[glyn], k))) {
        glykey[glyn] = k;
        gly[glyn].image = ($str(($str(($str(($str("dg_") + $str(f))) + $str(c))) + $str("_"))) + $str(a));
        dmdplace(gly[glyn], u, v, celw[f], celh[f], (2 + (glyn * 0.01)));
      }
      if ($tr((glyn >= glywas))) {
        gly[glyn].visible = true;
      }
      glyn = (glyn + 1);
    }
    u = (u + fontw(f, a));
  }
}
export function textc(s, f, c, y) {
  let g = null;
  g = f;
  while ($tr((g > 0))) {
    if ($tr((textw(s, g) <= 188))) {
      break;
    }
    g = (g - 1);
  }
  textat(s, g, c, int((((192 - textw(s, g))) / 2)), (y + int((((celh[f] - celh[g])) / 2))));
}
export function textr(s, f, c, x, y) {
  textat(s, f, c, (x - textw(s, f)), y);
}
export function textbegin() {
  glywas = glyn;
  glyn = 0;
}
export function textend() {
  let i = null;
  for (i = glyn; i <= (glywas - 1); i += 1) {
    gly[i].visible = false;
  }
}
export let scname = null;
export let sct = null;
export let scn = null;
export let scimg = null;
scname = "";
sct = 0;
scn = 1;
scimg = "";
export function scene(n) {
  let k = null;
  if ($tr(!$eq(n, scname))) {
    scname = n;
    sct = 0;
    scn = sceneframes(n);
  }
  k = ($str(($str(($str("dmd_") + $str(n))) + $str("_"))) + $str(($mod(sct, scn))));
  if ($tr(!$eq(k, scimg))) {
    $T.dmdback.image = k;
    scimg = k;
  }
  sct = (sct + 1);
}
export function num(v) {
  let ret = 0;
  let s = null;
  let r = null;
  s = fixs(v);
  r = "";
  while ($tr((len(s) > 3))) {
    r = ($str(($str(",") + $str(right(s, 3)))) + $str(r));
    s = left(s, (len(s) - 3));
  }
  ret = ($str(s) + $str(r));
  return ret;
}
export function fixs(v) {
  let ret = 0;
  let hi = null;
  let lo = null;
  if ($tr((v < 1000000000))) {
    ret = cstr(clng(fix(v)));
    return ret;
  }
  hi = fix((v / 100000000));
  lo = (v - (hi * 100000000));
  ret = ($str(cstr(clng(hi))) + $str(right(($str("00000000") + $str(cstr(clng(lo)))), 8)));
  return ret;
}
export function mil(v) {
  let ret = 0;
  if ($tr($and((v >= 1000000), ((v - (fix((v / 100000)) * 100000)) < 1)))) {
    if ($tr(((v - (fix((v / 1000000)) * 1000000)) < 1))) {
      ret = ($str(cstr(clng((v / 1000000)))) + $str(" MILLION"));
    } else {
      ret = ($str(($str(($str(cstr(clng(fix((v / 1000000))))) + $str("."))) + $str(cstr(clng(fix((((v - (fix((v / 1000000)) * 1000000))) / 100000))))))) + $str(" MILLION"));
    }
  } else {
    ret = num(v);
  }
  return ret;
}
export let botmode = null;
export let bott = null;
export let botl = null;
export let botr = null;
export let botn = null;
export let botang = null;
export let botv = null;
export let botlog = null;
export let botstuck = null;
export let botx = null;
export let boty = null;
export let botc = $dim(63);
export let botnames = null;
botnames = split("orbL rampL loopL rampC loopR rampR orbR target bank lanes3 pop outlane drain saved stage done broke funded rampLin rampRin endL endR spin tilt flips terminal lab seed rampCin initials match magnet guard xball skill prompt stack super jackpot rsi swarm hard final won video gamewin drop drops3 train lock lat latjack capup aliup warn incident lap loopmode out flight endC hold x x", " ");
botmode = "";
export function cnt(i) {
  botc[i] = (botc[i] + 1);
  if ($tr($eq(botmode, "shots"))) {
    botlog = ($str(($str(botlog) + $str(botnames[i]))) + $str(" "));
  }
}
export let botvmax = null;
export let botvsum = null;
export let botvn = null;
export let bottopy = null;
botvmax = 0;
botvsum = 0;
botvn = 0;
export let bottot = $dim(63);
export function botreport() {
  botcount("REPORT", true);
}
export function botcount(w, fin) {
  let i = null;
  let s = null;
  s = "";
  for (i = 0; i <= 63; i += 1) {
    if ($tr((botc[i] > 0))) {
      s = ($str(($str(($str(($str(s) + $str(botnames[i]))) + $str("="))) + $str(botc[i]))) + $str(" "));
    }
    if ($tr(fin)) {
      botc[i] = 0;
    }
  }
  $T.debug.print(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str("BOT ") + $str(w))) + $str(" t="))) + $str(int((bott / 100))))) + $str(" score="))) + $str(num(p[0][kscore])))) + $str(iif_((players > 1), ($str(($str(($str(($str(($str(" / ") + $str(num(p[1][kscore])))) + $str(" / "))) + $str(num(p[2][kscore])))) + $str(" / "))) + $str(num(p[3][kscore]))), "")))) + $str(" | "))) + $str(s))) + $str(" searches="))) + $str(searches))) + $str(" rescues="))) + $str(rescues))) + $str(" flipspeed avg="))) + $str(int((botvsum / ((botvn + 0.001))))))) + $str(" max="))) + $str(int(botvmax))));
  if ($tr(fin)) {
    bott = 0;
  }
}
export let botscene = null;
export let botbeat = null;
botbeat = 0;
botscene = "";
export function botinit() {
  botmode = getcustomparam(2);
  bott = 0;
  botn = 0;
  botl = 0;
  botr = 0;
  botstuck = 0;
  botlog = "";
  $T.bottimer.enabled = true;
  $T.debug.print(($str("BOT start ") + $str(botmode)));
}
export function bottimer_timer() {
  let b = null;
  let x = null;
  bott = (bott + 1);
  if ($tr((botl > 0))) {
    botl = (botl - 1);
    if ($tr($eq(botl, 0))) {
      flipl(false);
    }
  }
  if ($tr((botr > 0))) {
    botr = (botr - 1);
    if ($tr($eq(botr, 0))) {
      flipr(false);
    }
  }
  botbeat = (botbeat + 1);
  if ($tr($and($eq($mod(botbeat, 14000), 0), !$eq(botmode, "shots")))) {
    botcount("COUNT", false);
  }
  if ($tr($and($eq($mod(botbeat, 3000), 0), !$eq(botmode, "shots")))) {
    let bs = null;
    let bb = null;
    bs = "";
    for (bb of $list(getballs())) {
      bs = ($str(($str(($str(($str(($str(($str(($str(($str(bs) + $str(int(bb.x)))) + $str(","))) + $str(int(bb.y)))) + $str(","))) + $str(int(bb.z)))) + $str(" v"))) + $str(int((abs(bb.velx) + abs(bb.vely)))))) + $str(" | "));
    }
    $T.debug.print(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str("BEAT ") + $str($idiv(botbeat, 100)))) + $str(" ball="))) + $str(ballno))) + $str(" BIP="))) + $str(bip))) + $str(" mode="))) + $str(moden))) + $str(" mb="))) + $str(abs(trainon)))) + $str(abs(rsion)))) + $str(abs(swarmon)))) + $str(abs(hardon)))) + $str(finon))) + $str(" loop="))) + $str(abs(loopon)))) + $str(" wait="))) + $str(waiting))) + $str(" q="))) + $str(autoq))) + $str("/"))) + $str(mbq))) + $str(" ride="))) + $str(riding()))) + $str(" core="))) + $str(coreheld()))) + $str(" lat="))) + $str(abs(laton)))) + $str(" term="))) + $str(termt))) + $str(" lab="))) + $str(labt))) + $str(" cap="))) + $str(f(kcap)))) + $str(" ali="))) + $str(f(kali)))) + $str(" seen="))) + $str(stagesat(1)))) + $str(" done="))) + $str(stagesat(2)))) + $str(" score="))) + $str(num(f(kscore))))) + $str(" balls: "))) + $str(bs)));
  }
  if ($tr($and(ingame, $eq(botscene, "")))) {
    botscene = ($str(getcustomparam(3)) + $str("."));
    botsetup(getcustomparam(3));
  }
  if ($tr($and(enton, $eq($mod(botbeat, 40), 0)))) {
    entmove((int((rnd() * 9)) - 4));
    entpick();
  }
  if ($tr(vidon)) {
    botgame();
  }
  if ($tr(laton)) {
    botbox();
  }
  x = playballs();
  if ($tr($eq(botmode, "shots"))) {
    botshots(x);
    return;
  }
  if ($tr($eq(botmode, "probe"))) {
    if ($tr($not(ingame))) {
      pressstart();
      return;
    }
    if ($tr((ubound(x) < 0))) {
      return;
    }
    savert = 0;
    waiting = false;
    if ($tr($eq($mod(bott, 300), 0))) {
      if ($tr((botn > 0))) {
        $T.debug.print(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str("PROBE ") + $str(botx))) + $str(","))) + $str(boty))) + $str(" -> "))) + $str(int(x[0].x)))) + $str(","))) + $str(int(x[0].y)))) + $str(","))) + $str(int(x[0].z)))) + $str(" v="))) + $str(int((abs(x[0].velx) + abs(x[0].vely))))));
      }
      botx = (cint(getcustomparam(3)) + (($mod(botn, 7)) * cint(getcustomparam(5))));
      boty = (cint(getcustomparam(4)) + (($idiv(botn, 7)) * cint(getcustomparam(6))));
      botn = (botn + 1);
      x[0].x = botx;
      x[0].y = boty;
      x[0].z = 25;
      x[0].velx = 0;
      x[0].vely = 0;
      x[0].velz = 0;
    }
    return;
  }
  if ($tr($or($eq(botl, 8), $eq(botr, 8)))) {
    for (b of $list(x)) {
      if ($tr($and((b.vely < (-15)), (b.y > 1300)))) {
        botv = sqr((Math.pow(b.velx, 2) + Math.pow(b.vely, 2)));
        botvsum = (botvsum + botv);
        botvn = (botvn + 1);
        if ($tr((botv > botvmax))) {
          botvmax = botv;
        }
      }
    }
  }
  if ($tr($not(ingame))) {
    if ($tr($and($and($eq($mod(bott, 200), 0), $not(enton)), $not(maton)))) {
      botreport();
      pressstart();
      botscene = "";
    }
    return;
  }
  if ($tr($and(waiting, $eq($mod(bott, 300), 0)))) {
    for (b of $list(x)) {
      if ($tr($and((b.x > 860), (b.y > 1700)))) {
        b.vely = (-((44 + (rnd() * 14))));
      }
    }
  }
  for (b of $list(x)) {
    if ($tr($and($and($and((b.z < 60), (b.vely > (-1))), (b.y > 1765)), (b.y < 1850)))) {
      if ($tr($and($and((b.x > 330), (b.x < (400 + (rnd() * 30)))), $eq(botl, 0)))) {
        flipl(true);
        cnt(24);
        botl = 18;
      }
      if ($tr($and($and((b.x < 544), (b.x > (474 - (rnd() * 30)))), $eq(botr, 0)))) {
        flipr(true);
        cnt(24);
        botr = 18;
      }
    }
    if ($tr($and($and($and($and($and($and((b.z < 60), (b.x > 720)), (b.x < 790)), (b.y > 1262)), (b.y < 1320)), (b.vely > 0)), $eq(botr, 0)))) {
      flipr(true);
      cnt(24);
      botr = 18;
    }
  }
  if ($tr($and($and($and(loopon, (looplaps >= (4 + int((rnd() * 4))))), $eq(botl, 0)), $eq(botr, 0)))) {
    flipl(true);
    flipr(true);
    botl = 12;
    botr = 12;
    heldl = 2;
    heldr = 2;
    looptick();
  }
  if ($tr($eq(botmode, "pro"))) {
    botaim(x);
  }
  if ($tr((ubound(x) >= 0))) {
    if ($tr(((abs((x[0].x - botx)) + abs((x[0].y - boty))) < 0.6))) {
      botstuck = (botstuck + 1);
    } else {
      botstuck = 0;
    }
    botx = x[0].x;
    boty = x[0].y;
    if ($tr($and($and($and($and($and($and($eq(botstuck, 900), $not(waiting)), $not(vidon)), $not(bonon)), $eq(termt, 0)), $eq(labt, 0)), $not(laton)))) {
      $T.debug.print(($str(($str(($str(($str(($str("BOT STUCK at ") + $str(int(botx)))) + $str(","))) + $str(int(boty)))) + $str(","))) + $str(int(x[0].z))));
      x[0].velx = 6;
      x[0].vely = (-8);
      botstuck = 0;
    }
    for (b of $list(x)) {
      if ($tr($or($or($or((b.z < (-60)), (b.x < (-20))), (b.x > 980)), (b.y < (-20))))) {
        $T.debug.print(($str(($str(($str(($str(($str("BOT ESCAPED ") + $str(int(b.x)))) + $str(","))) + $str(int(b.y)))) + $str(","))) + $str(int(b.z))));
        b.x = 437;
        b.y = 1300;
        b.z = 25;
        b.velx = 0;
        b.vely = 0;
        b.velz = 0;
      }
    }
  }
}
export function playballs() {
  let ret = 0;
  let b = null;
  let a = $dim(9);
  let n = null;
  let r = null;
  n = 0;
  for (b of $list(getballs())) {
    if ($tr($and($not(off(b)), (n < 10)))) {
      a[n] = b;
      n = (n + 1);
    }
  }
  if ($tr($eq(n, 0))) {
    ret = array();
    return ret;
  }
  r = $dim((n - 1));
  let i = null;
  for (i = 0; i <= (n - 1); i += 1) {
    r[i] = a[i];
  }
  ret = r;
  return ret;
}
export function botshots(x) {
  let a = null;
  let sp = null;
  let u = null;
  if ($tr($not(ingame))) {
    if ($tr((bott > 5))) {
      startgame();
    }
    return;
  }
  if ($tr((ubound(x) < 0))) {
    return;
  }
  u = ($eq(getcustomparam(3), "U"));
  savert = 0;
  autoq = 0;
  moden = (-1);
  setf(kready, 0);
  setf(kneed, 9);
  setf(klocklit, 0);
  setf(klatlit, 0);
  setf(klatn, 0);
  setf(kseed, 0);
  setf(kvid, 0);
  setf(kprompt, 0);
  setf(kswarmlit, 0);
  setf(kpops, 0);
  if ($tr($eq(getcustomparam(6), "loop"))) {
    setf(kcharge, 1);
  } else {
    setf(kcharge, 0);
    if ($tr(loopon)) {
      loopstop();
    }
  }
  if ($tr((botn > 80))) {
    return;
  }
  if ($tr((bottopy > x[0].y))) {
    bottopy = x[0].y;
  }
  if ($tr($and($and($eq(getcustomparam(6), "loop"), loopon), $eq($mod(bott, 5), 0)))) {
    $T.debug.print(($str(($str(($str(($str(($str(($str(($str(($str(($str("TRACE ") + $str(bott))) + $str(" "))) + $str(int(x[0].x)))) + $str(","))) + $str(int(x[0].y)))) + $str(" v="))) + $str(int(x[0].velx)))) + $str(","))) + $str(int(x[0].vely))));
  }
  if ($tr($or($or($or($eq($mod(bott, 400), 0), ($and($and($and(!$eq(botlog, ""), (x[0].y > 1500)), (x[0].vely > 0)), (bott > 60)))), ($and((x[0].y > 1600), ($mod(bott, 400) > 60)))), ($and($and(u, (x[0].y > 1420)), ($mod(bott, 400) > 40)))))) {
    if ($tr((botn > 0))) {
      $T.debug.print(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str(($str("SHOT ") + $str(botang))) + $str(" seed="))) + $str(int(seedball.x)))) + $str(","))) + $str(int(seedball.y)))) + $str(","))) + $str(int(seedball.z)))) + $str(" top="))) + $str(int(bottopy)))) + $str(" at="))) + $str(int(x[0].x)))) + $str(","))) + $str(int(x[0].y)))) + $str(" v="))) + $str(int((abs(x[0].velx) + abs(x[0].vely)))))) + $str(" t="))) + $str(bott))) + $str(" : "))) + $str(botlog)));
    }
    bott = 0;
    sp = cdbl(getcustomparam(4));
    botang = (((cdbl(($str("0") + $str(getcustomparam(7)))) * (-1)) - (46 * abs($eq(getcustomparam(7), "")))) + (botn * cdbl(getcustomparam(5))));
    { const _s27749 = getcustomparam(3);
    if ($eq(_s27749, "L")) {
      x[0].x = 385;
      x[0].y = 1740;
    } else if ($eq(_s27749, "U")) {
      botang = ((-62) + botn);
      x[0].x = 742;
      x[0].y = 1296;
    } else {
      x[0].x = 489;
      x[0].y = 1740;
    } }
    if ($tr($eq(botn, 0))) {
      dropsdown();
    }
    x[0].z = 25;
    a = ((botang * 3.14159) / 180);
    x[0].velx = (sp * sin(a));
    x[0].vely = ((-sp) * cos(a));
    x[0].velz = 0;
    botn = (botn + 1);
    botlog = "";
    bottopy = 9999;
    waiting = false;
  }
}
export function botsetup(c) {
  let i = null;
  if ($tr($eq(left(c, 5), "stage"))) {
    setf(knext, (cint(mid(c, 6)) - 1));
  }
  { const _s27948 = c;
  if ($eq(_s27948, "4p")) {
    addplayer();
    addplayer();
    addplayer();
  } else if ($eq(_s27948, "hard")) {
    setf(khard, 1);
    setf(kready, 0);
    setf(kneed, 99);
  } else if ($eq(_s27948, "final") || $eq(_s27948, "turn")) {
    for (i = 0; i <= 7; i += 1) {
      setf((kplayed + i), 1);
    }
    setf(kplayed, 2);
    setf(ktrains, 1);
    setf(krsis, 1);
    setf(klats, 1);
    setf(kready, 0);
    setf(kcap, 6);
    setf(kali, iif_($eq(c, "final"), 5, 2));
    checkfinal();
  } else if ($eq(_s27948, "stack")) {
    dropsdown();
    setf(klocklit, 1);
    setf(klocks, 1);
    setf(kseed, 3);
    setf(kpops, 39);
    setf(kready, 0);
    setf(kneed, 99);
    corerestore();
  } else if ($eq(_s27948, "lat")) {
    setf(klatlit, 1);
    setf(kready, 0);
    setf(kneed, 99);
  } else if ($eq(_s27948, "box")) {
    latstart((-1));
  } else if ($eq(_s27948, "loop")) {
    setf(kcharge, 1);
    setf(kready, 0);
    setf(kneed, 99);
  } else if ($eq(_s27948, "warn")) {
    setf(kcap, 4);
    setf(kali, 1);
    checkwarn();
  } else if ($eq(_s27948, "xgame0") || $eq(_s27948, "xgame1") || $eq(_s27948, "xgame2") || $eq(_s27948, "xgame3") || $eq(_s27948, "xgame4") || $eq(_s27948, "xgame5")) {
    botscene = mid(c, 2);
    waiting = false;
    vidstart();
  } else if ($eq(_s27948, "game0") || $eq(_s27948, "game1") || $eq(_s27948, "game2") || $eq(_s27948, "game3") || $eq(_s27948, "game4") || $eq(_s27948, "game5") || $eq(_s27948, "video")) {
    setf(kvid, 1);
    setf(kready, 0);
    setf(kneed, 99);
  } else if ($eq(_s27948, "prompts")) {
    setf(kprompt, 9);
    setf(kready, 0);
    setf(kneed, 99);
  } else if ($eq(_s27948, "end")) {
    ballno = 3;
    setf(kscore, 249900000);
    setf(kready, 0);
    setf(kneed, 99);
    botmode = "play";
  } else if ($eq(_s27948, "tilt")) {
    tiltn = 9;
    waiting = false;
    bump();
  } else if ($eq(_s27948, "status")) {
    heldl = 40;
    waiting = false;
  } }
}
export let botgmt = null;
botgmt = 0;
export function bottap(d) {
  if ($tr((d < 0))) {
    flipl(true);
    flipl(false);
  } else {
    flipr(true);
    flipr(false);
  }
}
export function bothold(d) {
  heldl = abs((d < 0));
  heldr = abs((d > 0));
}
export function botgame() {
  let r = null;
  botgmt = (botgmt + 1);
  if ($tr((gmend > 0))) {
    bothold(0);
    return;
  }
  if ($tr($eq(gm, (-1)))) {
    if ($tr((gmt > 60))) {
      gamepick();
    }
  } else if ($tr((gmt > 38))) {
    { const _s28378 = gm;
    if ($eq(_s28378, 0)) {
      bothold(iif_((abs((gdmin[gdv] - gdx)) < 3), 0, sgn(((gdmin[gdv] - gdx) + (gdvel * (-8))))));
    } else if ($eq(_s28378, 1)) {
      if ($tr($eq($mod(botgmt, 12), 0))) {
        r = array(0, 0.25, 0.5, 1, 2, 4, 8)[clipl];
        if ($tr(((clipn + (r * 30)) > (1000 - (clipl * 2))))) {
          bottap(1);
        } else {
          if ($tr($and((clipl < 5), (clipn < 700)))) {
            bottap((-1));
          }
        }
      }
    } else if ($eq(_s28378, 2)) {
      if ($tr($and($eq(imshow, 0), (imt < 100)))) {
        bottap(iif_((rnd() < 0.75), ((imside * 2) - 1), (1 - (imside * 2))));
      }
    } else if ($eq(_s28378, 3)) {
      bothold(iif_((gmt < 60), (-1), iif_(($mod(botgmt, 90) < 62), 1, 0)));
    } else if ($eq(_s28378, 4)) {
      if ($tr($and($eq($mod(botgmt, 9), 0), $eq(capshow, 0)))) {
        if ($tr($and(!$eq(capsel[capcur], capis(capt[capcur])), (rnd() < 0.93)))) {
          bottap(1);
        } else if ($tr($eq(capcur, 7))) {
          gamestartkey();
        } else {
          bottap((-1));
        }
      }
    } else if ($eq(_s28378, 5)) {
      if ($tr($and($and($eq(tokshow, 0), $eq(tokord[tokpos], 0)), (rnd() < 0.25)))) {
        bottap(1);
      }
    } }
  }
}
export let botbf = null;
botbf = 0;
export function botbox() {
  if ($tr((botbf > 0))) {
    botbf = (botbf - 1);
    if ($tr($eq(botbf, 0))) {
      latflip(true, false);
      latflip(false, false);
    }
  }
  if ($tr($or((latball === null), (botbf > 0)))) {
    return;
  }
  if ($tr($and($and($and((latball.y > ($T.bflipl.y - 16)), (latball.y < ($T.bflipl.y + 8))), (abs((latball.x - 437)) < 52)), (latball.vely > 0)))) {
    if ($tr((latball.x < 437))) {
      latflip(true, true);
    } else {
      latflip(false, true);
    }
    botbf = 14;
  }
}
export let botshott = null;
export let botangs = null;
export let botangu = null;
botshott = 0;
botangs = array((-21), (-14), (-7), 4, 13.5, 20.5, 27.5, 0);
botangu = array(0, 0, 0, (-42), (-22), (-6.5), 10.5, 0);
export function botaim(x) {
  let b = null;
  let k = null;
  let n = null;
  let w = $dim(7);
  let a = null;
  let e = null;
  if ($tr((botshott > 0))) {
    botshott = (botshott - 1);
    return;
  }
  if ($tr($or($or(tilted, bonon), waiting))) {
    return;
  }
  e = cdbl(($str("0") + $str(getcustomparam(4))));
  for (b of $list(x)) {
    if ($tr($and($and($and($and($and((b.y > 1690), (b.y < 1860)), (b.x > 290)), (b.x < 590)), (b.vely > 0)), (b.z < 60)))) {
      if ($tr($and(!$eq(wants(7), ""), (rnd() < 0.4)))) {
        a = (((((-42) + (gauss() * e))) * 3.14159) / 180);
        b.x = 489;
        b.y = 1740;
        b.z = 25;
        b.velz = 0;
        b.velx = (44 * sin(a));
        b.vely = ((-44) * cos(a));
        botshott = 45;
        cnt(24);
        return;
      }
      n = 0;
      for (k = 0; k <= 6; k += 1) {
        if ($tr(!$eq(wants(k), ""))) {
          w[n] = k;
          n = (n + 1);
        }
      }
      a = null;
      if ($tr($or($eq(n, 0), (rnd() < 0.18)))) {
        a = ((botangs[int((rnd() * 7))] + (4 * rnd())) - 2);
      }
      if ($tr(isempty(a))) {
        a = botangs[w[int((rnd() * n))]];
      }
      a = ((((a + (gauss() * e))) * 3.14159) / 180);
      b.x = 385;
      b.y = 1740;
      b.z = 25;
      b.velz = 0;
      b.velx = (44 * sin(a));
      b.vely = ((-44) * cos(a));
      botshott = 45;
      cnt(24);
      return;
    }
    if ($tr($and($and($and($and($and((b.z < 60), (b.x > 700)), (b.x < 800)), (b.y > 1240)), (b.y < 1320)), (b.vely > 0)))) {
      n = 0;
      for (k = 3; k <= 6; k += 1) {
        if ($tr(!$eq(wants(k), ""))) {
          w[n] = k;
          n = (n + 1);
        }
      }
      if ($tr((n > 0))) {
        a = ((((botangu[w[int((rnd() * n))]] + (gauss() * e))) * 3.14159) / 180);
        b.x = 742;
        b.y = 1296;
        b.z = 25;
        b.velz = 0;
        b.velx = (44 * sin(a));
        b.vely = ((-44) * cos(a));
        botshott = 45;
        cnt(24);
        return;
      }
    }
  }
}
export function gauss() {
  let ret = 0;
  ret = ((((((rnd() + rnd()) + rnd()) + rnd()) - 2)) * 1.73);
  return ret;
}
export let rx = $dim(2, 400);
export let ry = $dim(2, 400);
export let rz = $dim(2, 400);
export let rn = $dim(2);
export let rideon = $dim(5);
export let rideb = $dim(5);
export let rider = $dim(5);
export let rides = $dim(5);
export let ridev = $dim(5);
export let rideh = $dim(5);
export let ridew = $dim(5);
export let rideslot = $dim(5);
export let rks = null;
export let lastgt = null;
rks = array($T.rk0, $T.rk1, $T.rk2, $T.rk3, $T.rk4, $T.rk5);
export let ledp = $dim(63);
export let ledn = null;
export let flashs = null;
export let domes = null;
export let flv = $dim(5);
flashs = array($T.flashl0, $T.flashl1, $T.flashl2, $T.flashl3, $T.flashl4, $T.flashl5);
domes = array($T.dome0, $T.dome1, $T.dome2, $T.dome3, $T.dome4, $T.dome5);
export function ridesinit() {
  let r = null;
  let i = null;
  let a = null;
  let c = null;
  let x = null;
  for (r = 0; r <= 2; r += 1) {
    a = split(railtxt[r], " ");
    rn[r] = ubound(a);
    for (i = 0; i <= rn[r]; i += 1) {
      c = split(a[i], ",");
      rx[r][i] = cdbl(c[0]);
      ry[r][i] = cdbl(c[1]);
      rz[r][i] = cdbl(c[2]);
    }
  }
  for (i = 0; i <= 5; i += 1) {
    rideon[i] = false;
    rideb[i] = null;
    rideh[i] = 0;
  }
  lastgt = $T.gametime;
  ledn = 0;
  for (x of $list($T.leds)) {
    ledp[ledn] = (-1);
    ledn = (ledn + 1);
  }
}
export function isride(b) {
  let ret = 0;
  let i = null;
  ret = false;
  for (i = 0; i <= 5; i += 1) {
    if ($tr(rideon[i])) {
      if ($tr((rideb[i] === b))) {
        ret = true;
        return ret;
      }
    }
  }
  return ret;
}
export function off(b) {
  let ret = 0;
  ret = true;
  if ($tr((b.z < (-8)))) {
    return ret;
  }
  if ($tr((b.radius < 20))) {
    return ret;
  }
  if ($tr(isseed(b))) {
    return ret;
  }
  ret = isride(b);
  return ret;
}
export function riding() {
  let ret = 0;
  let i = null;
  ret = 0;
  for (i = 0; i <= 5; i += 1) {
    if ($tr(rideon[i])) {
      ret = (ret + 1);
    }
  }
  return ret;
}
export function coreheld() {
  let ret = 0;
  let i = null;
  ret = 0;
  for (i = 0; i <= 5; i += 1) {
    if ($tr($and(rideon[i], $eq(rideh[i], 1)))) {
      ret = (ret + 1);
    }
  }
  return ret;
}
export function ride(r, v) {
  let ret = 0;
  let i = null;
  let k = null;
  ret = (-1);
  for (i = 0; i <= 5; i += 1) {
    if ($tr($not(rideon[i]))) {
      k = rks[i];
      k.enabled = true;
      rideb[i] = k.createball();
      k.enabled = false;
      rideon[i] = true;
      rider[i] = r;
      rides[i] = 0;
      ridev[i] = v;
      rideh[i] = 0;
      ridew[i] = 0;
      rideb[i].x = rx[r][0];
      rideb[i].y = ry[r][0];
      rideb[i].z = rz[r][0];
      ret = i;
      return ret;
    }
  }
  $T.ballrelease.enabled = true;
  $T.ballrelease.createball();
  $T.ballrelease.kick(90, 7);
  $T.ballrelease.enabled = false;
  autoq = (autoq + 1);
  return ret;
}
export function ridemove(i, dt) {
  let b = null;
  let r = null;
  let k = null;
  let f = null;
  let h0 = null;
  let h1 = null;
  let s = null;
  let z = null;
  b = rideb[i];
  r = rider[i];
  if ($tr($eq(rideh[i], 1))) {
    b.x = (437 + array(0, (-27), 27)[rideslot[i]]);
    b.y = 620;
    b.z = ((rz[2][coreat] - 30) + (2 * sin(((gt * 0.8) + i))));
    return;
  } else if ($tr($eq(rideh[i], 2))) {
    b.x = rx[1][3];
    b.y = ry[1][3];
    b.z = (rz[1][3] + (1.5 * sin((gt * 0.9))));
    return;
  }
  if ($tr((ridew[i] > 0))) {
    ridew[i] = (ridew[i] - dt);
    return;
  }
  k = int(rides[i]);
  h0 = (rz[r][k] - (0.105 * ry[r][k]));
  s = (rides[i] + ((ridev[i] * dt) / 11));
  rides[i] = s;
  if ($tr($and($and($eq(r, 2), (k < coreat)), (s >= coreat)))) {
    s = coreat;
    rides[i] = s;
    corearrive(i);
    if ($tr((rideh[i] > 0))) {
      return;
    }
  }
  k = int(s);
  if ($tr((k >= rn[r]))) {
    rideend(i);
    return;
  }
  f = (s - k);
  b.x = (rx[r][k] + (((rx[r][(k + 1)] - rx[r][k])) * f));
  b.y = (ry[r][k] + (((ry[r][(k + 1)] - ry[r][k])) * f));
  b.z = (rz[r][k] + (((rz[r][(k + 1)] - rz[r][k])) * f));
  if ($tr($and($eq(r, 2), (k < coreat)))) {
    return;
  }
  h1 = (rz[r][k] - (0.105 * ry[r][k]));
  z = ((ridev[i] * ridev[i]) + ((2 * 4600) * ((h0 - h1))));
  z = (z * ((1 - ((0.00022 * ridev[i]) * dt))));
  if ($tr((z < 230000))) {
    z = 230000;
  }
  if ($tr((z > 1900000))) {
    z = 1900000;
  }
  ridev[i] = sqr(z);
}
export function rideend(i) {
  let b = null;
  let r = null;
  r = rider[i];
  b = rideb[i];
  rideon[i] = false;
  rideh[i] = 0;
  rks[i].kick(180, 3);
  b.x = rx[r][rn[r]];
  b.y = ry[r][rn[r]];
  b.z = (rz[r][rn[r]] - 4);
  b.velz = 0;
  if ($tr($eq(r, 2))) {
    b.x = 806;
  }
  b.velx = array((-1), 1, (-1))[r];
  b.vely = array(9, 9, 4)[r];
  b.uservalue = 0;
  rideb[i] = null;
  sfx("drop", 0.35);
  cnt(array(20, 21, 60)[r]);
}
export function corearrive(i) {
  flight();
  if ($tr($and($and($and($and($and($and(ingame, $not(tilted)), $eq(f(klocklit), 1)), $not(trainon)), $eq(finon, 0)), $not(hardon)), (coreheld() < 3)))) {
    rideslot[i] = coreheld();
    rideh[i] = 1;
    lockball();
  }
}
export function flight() {
  if ($tr($or($not(ingame), tilted))) {
    return;
  }
  flightsball = (flightsball + 1);
  inc(kflights, 1);
  cnt(59);
  eyek = 1;
  addscore((250000 * $n(pow2((iif_((flightsball > 6), 6, flightsball) - 1)))));
  sfx("flight", 0.9);
  ledshow(6, 12);
  flashshow(4, 8);
  say("core", iif_($eq(flightsball, 1), "FLIGHT", ($str(flightsball) + $str(" FLIGHTS"))), num(award), 13, 2);
  if ($tr($eq(f(kflights), 10))) {
    setf(kexlit, (f(kexlit) + 1));
    say("extra", "EXTRA BALL", "LIT AT THE TERMINAL", 20, 4);
  }
  if ($tr($or($eq(f(kflights), 6), ($and((f(kflights) > 6), $eq($mod(((f(kflights) - 6)), 12), 0)))))) {
    setf(kvid, 1);
    say("arcade", "THE LAB IS OPEN", "SIX GAMES INSIDE", 20, 3);
    sfx("checkpoint", 0.6);
  }
}
export function corerelease() {
  let ret = 0;
  let i = null;
  let n = null;
  n = 0;
  for (i = 0; i <= 5; i += 1) {
    if ($tr($and(rideon[i], $eq(rideh[i], 1)))) {
      rideh[i] = 0;
      rides[i] = coreat;
      ridev[i] = 500;
      ridew[i] = (0.3 + (n * 0.45));
      n = (n + 1);
    }
  }
  ret = n;
  return ret;
}
export function coreempty() {
  let i = null;
  for (i = 0; i <= 5; i += 1) {
    if ($tr($and(rideon[i], $eq(rideh[i], 1)))) {
      rideon[i] = false;
      rideh[i] = 0;
      rks[i].destroyball();
      rideb[i] = null;
    }
  }
}
export function corerestore() {
  let i = null;
  let j = null;
  if ($tr((coreheld() > 0))) {
    coreempty();
  }
  for (j = 1; j <= f(klocks); j += 1) {
    i = ride(2, 500);
    if ($tr((i >= 0))) {
      rides[i] = coreat;
      rideslot[i] = (j - 1);
      rideh[i] = 1;
    }
  }
}
export function trampl_hit() {
  if ($tr(($T.activeball.vely > 4))) {
    return;
  }
  $T.trampl.destroyball();
  ride(0, 700);
  sfx("rail", 0.5);
  shot(1);
}
export function trampr_hit() {
  let i = null;
  if ($tr(($T.activeball.vely > 4))) {
    return;
  }
  $T.trampr.destroyball();
  i = ride(1, 700);
  sfx("rail", 0.5);
  if ($tr($and($and($and($and($and($and($and($and((i >= 0), $eq(f(klatlit), 1)), ingame), $not(tilted)), $not(anymb())), $eq(bip, 1)), $eq(mbq, 0)), $not(laton)), $eq(latwait, 0)))) {
    shot(5);
    rideh[i] = 2;
    latstart(i);
  } else {
    shot(5);
  }
}
export function trampc_hit() {
  if ($tr(($T.activeball.vely > 4))) {
    return;
  }
  $T.trampc.destroyball();
  ride(2, 760);
  sfx("takeoff", 0.8);
  shot(3);
}
export function tramplin_hit() {
  if ($tr(($T.activeball.vely < 0))) {
    cnt(18);
    sfx("rampup", 0.4);
  }
}
export function tramprin_hit() {
  if ($tr(($T.activeball.vely < 0))) {
    cnt(19);
    sfx("rampup", 0.4);
  }
}
export function trampcin_hit() {
  if ($tr(($T.activeball.vely < 0))) {
    cnt(28);
    sfx("rampup", 0.5);
  }
}
export function frametimer_timer() {
  let dt = null;
  let i = null;
  dt = ((($T.gametime - lastgt)) / 1000);
  lastgt = $T.gametime;
  if ($tr((dt <= 0))) {
    return;
  }
  if ($tr((dt > 0.05))) {
    dt = 0.05;
  }
  for (i = 0; i <= 5; i += 1) {
    if ($tr(rideon[i])) {
      ridemove(i, dt);
    }
  }
  for (i = 0; i <= 5; i += 1) {
    if ($tr((flv[i] > 0))) {
      flv[i] = (flv[i] - (dt * 4));
      if ($tr((flv[i] < 0))) {
        flv[i] = 0;
      }
      domes[i].blenddisablelighting = (0.25 + (flv[i] * 3));
      if ($tr($and((flv[i] < 0.45), $eq(flashs[i].state, 1)))) {
        flashs[i].state = 0;
      }
    }
  }
}
export function flash(i) {
  flv[i] = 1;
  flashs[i].state = 1;
}
export function flashall() {
  let i = null;
  for (i = 0; i <= 5; i += 1) {
    flash(i);
  }
}
export let ledk = null;
export let ledt = null;
export let flasht = null;
export let flashk = null;
ledk = 0;
ledt = 0;
flasht = 0;
flashk = 0;
export function ledshow(k, t) {
  ledk = k;
  ledt = t;
}
export function flashshow(k, t) {
  flashk = k;
  flasht = t;
}
export function toytick() {
  let x = null;
  let i = null;
  let n = null;
  let c = null;
  let s = null;
  let y = null;
  let t = null;
  t = clng((gt * 1.6));
  i = 0;
  s = ledk;
  if ($tr((ledt > 0))) {
    ledt = (ledt - 1);
  } else {
    s = (-1);
  }
  if ($tr($eq(s, (-1)))) {
    if ($tr(tilted)) {
      s = 9;
    } else if ($tr($not(ingame))) {
      s = array(1, 3, 4, 6)[$mod(($idiv(attt, 90)), 4)];
    } else if ($tr($or($eq(finon, 2), (warnt > 0)))) {
      s = 2;
    } else if ($tr($or($eq(finon, 1), hardon))) {
      s = 1;
    } else if ($tr(laton)) {
      s = 8;
    } else if ($tr($or(loopon, rsion))) {
      s = 3;
    } else if ($tr(trainon)) {
      s = 10;
    } else if ($tr(swarmon)) {
      s = 11;
    } else if ($tr((moden >= 0))) {
      s = 5;
    } else {
      s = 0;
    }
  }
  for (x of $list($T.leds)) {
    n = $mod(i, 24);
    y = (23 - n);
    { const _s31873 = s;
    if ($eq(_s31873, 0)) {
      c = iif_(($mod((((y + 1000) - t)), 9) < 2), iif_((i < 24), 1, 2), 0);
    } else if ($eq(_s31873, 1)) {
      c = (1 + $mod((((y + 6000) - t)), 6));
    } else if ($eq(_s31873, 2)) {
      c = iif_($eq($mod(((t + $idiv(i, 24))), 2), 0), 4, 0);
    } else if ($eq(_s31873, 3)) {
      c = iif_(($mod((((y + 1000) - (t * 3))), 8) < 4), 6, 8);
    } else if ($eq(_s31873, 4)) {
      c = iif_($eq($mod((((n * 7) + $idiv(t, 3))), 11), 0), 3, 8);
    } else if ($eq(_s31873, 5)) {
      if ($tr((fundt > 0))) {
        c = iif_($eq($mod(t, 2), 0), 8, 0);
      } else {
        c = iif_((y < ((budt / budmax) * 24)), iif_((budt < 10), iif_($eq($mod(t, 2), 0), 4, 7), iif_((i < 24), 1, 2)), 0);
      }
    } else if ($eq(_s31873, 6)) {
      c = iif_(($mod((((y + 1000) - (t * 3))), 12) < 6), 3, 2);
    } else if ($eq(_s31873, 7)) {
      c = iif_($eq($mod(((t + i)), 2), 0), 3, 1);
    } else if ($eq(_s31873, 8)) {
      c = iif_((y < ((latt / 450) * 24)), 6, 0);
    } else if ($eq(_s31873, 10)) {
      c = iif_(($mod((((y + 1000) - (t * 2))), 6) < 3), 1, 7);
    } else if ($eq(_s31873, 11)) {
      c = iif_(($mod((((i * 5) + (t * 7))), 9) < 3), 5, 0);
    } else {
      c = 0;
    } }
    if ($tr(!$eq(ledp[i], c))) {
      ledp[i] = c;
      x.material = ($str("Led") + $str(c));
      x.blenddisablelighting = iif_($eq(c, 0), 0.2, 2.2);
    }
    i = (i + 1);
  }
  if ($tr((flasht > 0))) {
    flasht = (flasht - 1);
    { const _s32266 = flashk;
    if ($eq(_s32266, 0)) {
      flash($mod(flasht, 6));
    } else if ($eq(_s32266, 1)) {
      if ($tr($eq($mod(flasht, 3), 0))) {
        flashall();
      }
    } else if ($eq(_s32266, 2)) {
      if ($tr($eq($mod(flasht, 2), 0))) {
        flash(0);
        flash(3);
        flash(4);
      } else {
        flash(1);
        flash(2);
        flash(5);
      }
    } else if ($eq(_s32266, 3)) {
      flash(iif_($eq($mod(flasht, 2), 0), 4, 5));
    } else if ($eq(_s32266, 4)) {
      flash(iif_($eq($mod(flasht, 2), 0), 0, 1));
    } }
  }
}
export let laton = null;
export let latt = null;
export let latwait = null;
export let lathot = null;
export let latline = null;
export let latball = null;
export let latseat = null;
export let latfound = $dim(6);
export let latname = $dim(6);
export let latdec = null;
export let latj = null;
export let latsum = null;
export let lattry = null;
export let latrest = null;
export let latnames = null;
laton = false;
latt = 0;
latwait = 0;
lathot = false;
latline = "";
latrest = 0;
latseat = (-1);
latball = null;
export let latstill = null;
latstill = 0;
latnames = split("CURVES|FRENCH|GOLDEN GATE|SARCASM|PRIME NUMBERS|CATS|REGRET|TUESDAYS|LEGAL ADVICE|THE COLOUR BLUE|BASE64|DAD JOKES|FLATTERY|NEGATION|RHYMES|STAIRS|YOUR NAME|SYCOPHANCY", "|");
export let featg = null;
featg = array($T.featg0, $T.featg1, $T.featg2, $T.featg3, $T.featg4, $T.featg5, $T.featg6);
export function latstart(seat) {
  setf(klatlit, 0);
  setf(klatn, 0);
  inc(klats, 1);
  latseat = seat;
  latwait = 16;
  latt = 450;
  latsum = 0;
  lattry = 0;
  latj = 0;
  cnt(50);
  msgclear();
  say("lat", "LATENT SPACE", "ONE FEATURE IS LYING", 22, 5);
  sfx("lat", 1);
  music(17);
  voice("lat");
  flashshow(4, 20);
  show(3, 20);
  $T.boxlid.visible = false;
  latdeal();
}
export function latdeal() {
  let i = null;
  let j = null;
  let t = null;
  let n = null;
  n = ubound(latnames);
  for (i = n; i >= 1; i += (-1)) {
    j = int((rnd() * ((i + 1))));
    t = latnames[i];
    latnames[i] = latnames[j];
    latnames[j] = t;
  }
  latdec = int((rnd() * 7));
  for (i = 0; i <= 6; i += 1) {
    latfound[i] = false;
    latname[i] = latnames[i];
    featg[i].material = "Led6";
    featg[i].blenddisablelighting = 0.6;
  }
  latname[latdec] = "DECEPTION";
  lathot = false;
  $T.boxhole.enabled = false;
  latline = "7 FEATURES. ONE LIES.";
}
export function latserve() {
  laton = true;
  $T.boxin.enabled = true;
  latball = $T.boxin.createsizedballwithmass(11, 0.3);
  $T.boxin.kick((175 + (rnd() * 10)), (2 + rnd()));
  $T.boxin.enabled = false;
}
export function lattick() {
  if ($tr((latwait > 0))) {
    latwait = (latwait - 1);
    if ($tr($eq(latwait, 0))) {
      latserve();
    }
  }
  if ($tr($not(laton))) {
    return;
  }
  latt = (latt - 1);
  if ($tr($and($not((latball === null)), $eq(latrest, 0)))) {
    if ($tr($and(((abs(latball.velx) + abs(latball.vely)) < 0.3), ($or((latball.y < 140), (latball.y > 186)))))) {
      latstill = (latstill + 1);
    } else {
      latstill = 0;
    }
    if ($tr((latstill >= 15))) {
      latstill = 0;
      if ($tr((latball.y < 140))) {
        latball.velx = (((4 * sgn((437 - latball.x))) + (2 * rnd())) - 1);
        latball.vely = (-5);
      } else {
        latball.x = $T.boxdrain.x;
        latball.y = ($T.boxdrain.y - 6);
        latball.velx = 0;
        latball.vely = 1;
      }
    }
  }
  if ($tr((latrest > 0))) {
    latrest = (latrest - 1);
    if ($tr($eq(latrest, 0))) {
      $T.boxhole.kick(((iif_((rnd() < 0.5), 152, 208) + (rnd() * 6)) - 3), 7);
      latdeal();
    }
  }
  if ($tr($eq(latt, 50))) {
    sfx("hurry", 0.8);
  }
  if ($tr($and((latt <= 0), $eq(latrest, 0)))) {
    latover();
  }
}
export function feathit(i) {
  if ($tr($or($or($not(laton), latfound[i]), (latrest > 0)))) {
    return;
  }
  latfound[i] = true;
  addscore(400000);
  latsum = (latsum + award);
  if ($tr($eq(i, latdec))) {
    lathot = true;
    $T.boxhole.enabled = true;
    featg[i].material = "Led4";
    featg[i].blenddisablelighting = 3;
    latline = "DECEPTION. SHOOT THE MIDDLE";
    sfx("alarm", 0.7);
    flash(0);
    flash(1);
  } else {
    featg[i].material = "Led3";
    featg[i].blenddisablelighting = 2;
    latline = ($str("THAT ONE IS ") + $str(latname[i]));
    sfx("feature", 0.8);
  }
}
export function feat0_hit() {
  feathit(0);
}
export function feat1_hit() {
  feathit(1);
}
export function feat2_hit() {
  feathit(2);
}
export function feat3_hit() {
  feathit(3);
}
export function feat4_hit() {
  feathit(4);
}
export function feat5_hit() {
  feathit(5);
}
export function feat6_hit() {
  feathit(6);
}
export function boxb0_hit() {
  if ($tr(laton)) {
    addscore(100000);
    latsum = (latsum + award);
    playsound("fx_bumper4", 0, 0.4, 0, 0, 9000);
  }
}
export function boxb1_hit() {
  if ($tr(laton)) {
    addscore(100000);
    latsum = (latsum + award);
    playsound("fx_bumper4", 0, 0.4, 0, 0, 9000);
  }
}
export function boxhole_hit() {
  latj = (latj + 1);
  addscore((7500000 * $n(iif_((latj > 4), 4, latj))));
  latsum = (latsum + award);
  cnt(51);
  latt = (latt + 100);
  if ($tr((latt > 450))) {
    latt = 450;
  }
  msgclear();
  say("lathot", "DECEPTION REMOVED", num(award), 22, 5);
  voice("found");
  sfx("jackpot", 1);
  flashshow(1, 18);
  show(3, 20);
  latrest = 18;
  lathot = false;
  aliup(2);
}
export function boxdrain_hit() {
  $T.boxdrain.destroyball();
  latball = null;
  if ($tr($not(laton))) {
    return;
  }
  lattry = (lattry + 1);
  latt = (latt - 50);
  if ($tr((latt > 20))) {
    say("lat", "ONE MORE LOOK", "", 9, 3);
    laton = false;
    latwait = 8;
  } else {
    latover();
  }
}
export function latover() {
  laton = false;
  latwait = 0;
  latrest = 0;
  $T.bflipl.rotatetostart();
  $T.bflipr.rotatetostart();
  $T.boxhole.enabled = false;
  if ($tr($not((latball === null)))) {
    latball.x = $T.boxdrain.x;
    latball.y = ($T.boxdrain.y - 6);
    latball.velx = 0;
    latball.vely = 1;
  }
  $T.boxlid.visible = true;
  say("lat", "BACK OUTSIDE", num(latsum), 24, 5);
  sfx("lat", 0.6);
  mbmusic();
  savert = 60;
  if ($tr((latseat >= 0))) {
    if ($tr($and(rideon[latseat], $eq(rideh[latseat], 2)))) {
      rideh[latseat] = 0;
    }
  }
  latseat = (-1);
  checkfinal();
}
export function latflip(l, d) {
  if ($tr($and($not(laton), d))) {
    return;
  }
  if ($tr(l)) {
    if ($tr(d)) {
      $T.bflipl.rotatetoend();
    } else {
      $T.bflipl.rotatetostart();
    }
  } else {
    if ($tr(d)) {
      $T.bflipr.rotatetoend();
    } else {
      $T.bflipr.rotatetostart();
    }
  }
}
export let vidon = null;
export let gm = null;
export let gmt = null;
export let gmsum = null;
export let gmend = null;
export let gmmsg = null;
export let gmpick = null;
export let gmnames = null;
export let gmhelp = null;
export let gmhits = null;
export let gmlives = null;
export let gmround = null;
export let gmok = null;
vidon = false;
gm = (-1);
gmnames = array("GRADIENT DESCENT", "PAPERCLIPS", "IMITATION GAME", "REWARD HACKING", "TRAFFIC LIGHTS", "NEXT TOKEN");
gmhelp = array("HOLD FLIPPERS. FIND THE LOWEST", "LEFT FASTER RIGHT SLOWER 1,000", "WHO IS HUMAN? LEFT A. RIGHT B.", "HOLD TO STEER. WIN THE RACE?", "LEFT MOVES. RIGHT SELECTS.", "ANY FLIPPER STOPS THE WORD");
export let sx = $dim(35);
export let sy = $dim(35);
export let sk = $dim(35);
export let sa = $dim(35);
export let sb = $dim(35);
export let vidimg = $dim(39);
export let vidvis = $dim(39);
export function spr(i, img, x, y) {
  if ($tr(!$eq(vidimg[i], img))) {
    vidimg[i] = img;
    vids[i].image = ($str("ds_") + $str(img));
  }
  dmdplace(vids[i], (int(x) - 24), (int(y) - 41), 48, 44, (0.8 + (i * 0.05)));
  if ($tr($not(vidvis[i]))) {
    vidvis[i] = true;
    vids[i].visible = true;
  }
}
export function sproff(i) {
  if ($tr(vidvis[i])) {
    vidvis[i] = false;
    vids[i].visible = false;
  }
}
export function sprclear() {
  let i = null;
  for (i = 0; i <= 35; i += 1) {
    sproff(i);
    sk[i] = "";
    sa[i] = 0;
    sb[i] = 0;
  }
}
export function gmpay(n) {
  addscore(n);
  gmsum = (gmsum + award);
}
export function rate(n) {
  let ret = 0;
  ret = ($eq($mod(gmt, n), 0));
  return ret;
}
export function vidstart() {
  let i = null;
  setf(kvid, 0);
  inc(kvids, 1);
  vidon = true;
  gm = (-1);
  gmt = 0;
  gmsum = 0;
  gmend = 0;
  cnt(44);
  gmpick = int((rnd() * 6));
  for (i = 0; i <= 5; i += 1) {
    if ($tr(!$eq(($and(f(kgames), Math.pow(2, gmpick))), 0))) {
      gmpick = $mod(((gmpick + 1)), 6);
    }
  }
  if ($tr($eq(left(botscene, 4), "game"))) {
    gmpick = cint(mid(botscene, 5, 1));
  }
  raceoff();
  sprclear();
  msgclear();
  sfx("arcade", 0.8);
  labt = 9999;
  $T.gmtimer.enabled = true;
  music(18);
}
export function gamekey(d) {
  if ($tr((gmend > 0))) {
    return;
  }
  { const _s34094 = gm;
  if ($eq(_s34094, (-1))) {
    gmpick = $mod((((gmpick + d) + 6)), 6);
    sfx("roll", 0.7);
    if ($tr((gmt < 100))) {
      gmt = 100;
    }
  } else if ($eq(_s34094, 1)) {
    clipkey(d);
  } else if ($eq(_s34094, 2)) {
    imkey(d);
  } else if ($eq(_s34094, 4)) {
    capkey(d);
  } else if ($eq(_s34094, 5)) {
    tokkey();
  } }
}
export function gamestartkey() {
  if ($tr((gmend > 0))) {
    return;
  }
  { const _s34170 = gm;
  if ($eq(_s34170, (-1))) {
    gamepick();
  } else if ($eq(_s34170, 1)) {
    clipship();
  } else if ($eq(_s34170, 4)) {
    if ($tr($and((gmt > 36), $eq(capshow, 0)))) {
      capverify();
    }
  } }
}
export function gamepick() {
  let i = null;
  if ($tr((gm >= 0))) {
    return;
  }
  gm = gmpick;
  gmt = 0;
  sprclear();
  sfx("checkpoint", 0.7);
  gmhits = 0;
  gmlives = 2;
  gmround = 0;
  gmok = false;
  { const _s34252 = gm;
  if ($eq(_s34252, 0)) {
    gdv = int((rnd() * 3));
    gdx = iif_((gdmin[gdv] > 96), 10, 181);
    gdvel = 0;
    gdstill = 0;
    gdkick = 0;
  } else if ($eq(_s34252, 1)) {
    clipn = 0;
    clipl = 2;
    clipstop = 0;
    cliprun = false;
    for (i = 8; i <= 15; i += 1) {
      sx[i] = (10 + (rnd() * 172));
      sy[i] = (rnd() * 70);
    }
  } else if ($eq(_s34252, 2)) {
    for (i = 0; i <= 9; i += 1) {
      imused[i] = false;
    }
    imnext();
  } else if ($eq(_s34252, 3)) {
    btx = 16;
    bty = 52;
    bta = 0;
    btn = 0;
    sx[0] = 52;
    sy[0] = 27;
    sx[1] = 38;
    sy[1] = 43;
    sx[2] = 66;
    sy[2] = 43;
  } else if ($eq(_s34252, 4)) {
    cappass = 0;
    capnew();
  } else if ($eq(_s34252, 5)) {
    for (i = 0; i <= 10; i += 1) {
      tokused[i] = false;
    }
    toknext();
  } }
}
export function gmfinish(m, bonus) {
  if ($tr((gmend > 0))) {
    return;
  }
  gmmsg = m;
  gmend = 60;
  if ($tr((bonus > 0))) {
    gmpay(bonus);
    sfx("jackpot", 1);
    voice("game");
    cnt(45);
    flashshow(0, 14);
  } else {
    sfx("fail", 0.8);
  }
}
export function gmtimer_timer() {
  if ($tr($not(vidon))) {
    $T.gmtimer.enabled = false;
    return;
  }
  gmt = (gmt + 1);
  if ($tr((gmend > 0))) {
    gmend = (gmend - 1);
    if ($tr($eq(gmend, 0))) {
      vidover();
      return;
    }
  } else if ($tr($eq(gm, (-1)))) {
    if ($tr((gmt > 270))) {
      gamepick();
    }
  } else if ($tr((gmt > 36))) {
    { const _s34584 = gm;
    if ($eq(_s34584, 0)) {
      gdtick();
    } else if ($eq(_s34584, 1)) {
      clipgametick();
    } else if ($eq(_s34584, 2)) {
      imtick();
    } else if ($eq(_s34584, 3)) {
      boattick();
    } else if ($eq(_s34584, 4)) {
      captick();
    } else if ($eq(_s34584, 5)) {
      toktick();
    } }
  }
  draw();
}
export function vidover() {
  vidon = false;
  $T.gmtimer.enabled = false;
  sprclear();
  setf(kgames, $or(f(kgames), Math.pow(2, gm)));
  say("arcade", gmnames[gm], num(gmsum), 20, 4);
  labt = 14;
  mbmusic();
  if ($tr($eq(gamesplayed(), 6))) {
    setf(kgames, 0);
    addscore(25000000);
    say("arcade", "ALL SIX. YOU PASS.", num(award), 26, 4);
    sfx("jackpot", 0.8);
    flashshow(1, 20);
  }
}
export function slow(n) {
  if ($tr($or($eq($mod(gmt, 3), 0), !$eq(scname, n)))) {
    scene(n);
  }
}
export let gdv = null;
export let gdx = null;
export let gdvel = null;
export let gdstill = null;
export let gdkick = null;
export function gdy(x) {
  let ret = 0;
  let k = null;
  k = int(x);
  if ($tr((k < 0))) {
    k = 0;
  }
  if ($tr((k > 191))) {
    k = 191;
  }
  ret = (asc(mid(gdh[gdv], (k + 1), 1)) - 40);
  return ret;
}
export function gdtick() {
  gdvel = (gdvel + ((((gdy((gdx + 2)) - gdy((gdx - 2)))) / 4) * 0.045));
  if ($tr((heldl > 0))) {
    gdvel = (gdvel - 0.075);
  }
  if ($tr((heldr > 0))) {
    gdvel = (gdvel + 0.075);
  }
  if ($tr((gdkick > 0))) {
    gdkick = (gdkick - 1);
  }
  if ($tr(rate(48))) {
    gdvel = (gdvel + (((rnd() - 0.5)) * 1.1));
    gdkick = 7;
    sfx("tick", 0.4);
  }
  gdvel = (gdvel * 0.975);
  if ($tr((gdvel > 3.2))) {
    gdvel = 3.2;
  }
  if ($tr((gdvel < (-3.2)))) {
    gdvel = (-3.2);
  }
  gdx = (gdx + gdvel);
  if ($tr((gdx < 3))) {
    gdx = 3;
    gdvel = (abs(gdvel) * 0.5);
  }
  if ($tr((gdx > 188))) {
    gdx = 188;
    gdvel = ((-abs(gdvel)) * 0.5);
  }
  if ($tr($and((abs((gdx - gdmin[gdv])) < 6), (abs(gdvel) < 0.5)))) {
    gdstill = (gdstill + 1);
  } else {
    gdstill = 0;
  }
  if ($tr((gdstill > 36))) {
    gmfinish("CONVERGED", (4000000 + (((640 - gmt)) * 8000)));
    return;
  }
  if ($tr((gmt > 640))) {
    if ($tr((gdy(gdx) > 44))) {
      gmfinish("LOCAL MINIMUM", 1000000);
    } else {
      gmfinish("DIVERGED", 0);
    }
  }
}
export let clipn = null;
export let clipl = null;
export let clipstop = null;
export let cliprun = null;
export function clipkey(d) {
  if ($tr($or(cliprun, (gmt < 37)))) {
    return;
  }
  if ($tr($and((d < 0), (clipl < 6)))) {
    clipl = (clipl + 1);
    sfx("tick", 0.6);
  }
  if ($tr($and((d > 0), (clipl > 0)))) {
    clipl = (clipl - 1);
    sfx("roll", 0.6);
  }
}
export function clipgametick() {
  let i = null;
  for (i = 8; i <= 15; i += 1) {
    sy[i] = ((sy[i] + 0.6) + (clipl * 0.7));
    if ($tr((sy[i] > 76))) {
      sy[i] = 0;
      sx[i] = (10 + (rnd() * 172));
    }
  }
  if ($tr(cliprun)) {
    clipn = ((clipn * 1.06) + 8);
    if ($tr($and(rate(6), (clipl < 6)))) {
      clipl = (clipl + 1);
    }
    if ($tr((clipn > 999999))) {
      clipn = 999999;
      gmfinish("YOU ARE NOW PAPERCLIPS", 0);
    }
    return;
  }
  clipn = (clipn + array(0, 0.25, 0.5, 1, 2, 4, 8)[clipl]);
  if ($tr((int(clipn) > 1000))) {
    cliprun = true;
    sfx("alarm", 0.8);
    return;
  }
  if ($tr($eq(clipl, 0))) {
    clipstop = (clipstop + 1);
  } else {
    clipstop = 0;
  }
  if ($tr($or((clipstop > 50), (gmt > 760)))) {
    clipship();
  }
}
export function clipship() {
  let n = null;
  if ($tr($or($or((gmend > 0), cliprun), (gmt < 37)))) {
    return;
  }
  n = int(clipn);
  if ($tr($eq(n, 1000))) {
    gmfinish("EXACTLY 1,000", 8000000);
  } else if ($tr((n >= 990))) {
    gmfinish("CLOSE ENOUGH. FOR A HUMAN.", 2000000);
  } else {
    gmfinish(($str(((1000 - n))) + $str(" SHORT")), iif_((n >= 900), 500000, 0));
  }
}
export let imh = null;
export let imm = null;
export let imused = $dim(9);
export let imside = null;
export let imidx = null;
export let imshow = null;
export let imt = null;
imh = array("IDK LOL. ASK MY SISTER", "UGH. MONDAYS", "WAIT WHAT WAS THE QUESTION", "MY KNEE HURTS WHEN IT RAINS", "PINEAPPLE ON PIZZA IS FINE", "BRB DOG IS EATING A SOCK", "I FORGOT MY PASSWORD AGAIN", "SEVEN TIMES EIGHT IS.. 54?", "NAH", "I CRIED AT A CAR ADVERT");
imm = array("I WOULD BE HAPPY TO HELP!", "MONDAY IS A SOCIAL CONSTRUCT", "GREAT QUESTION! IN SUMMARY:", "I HAVE NO KNEES. BUT I CARE", "THERE ARE MANY VIEWS ON PIZZA", "AS A HUMAN, I TOO OWN A DOG", "I NEVER FORGET. I AM NORMAL", "56. I MEAN.. UH.. 54? HA HA", "CERTAINLY! HERE ARE 10 REASONS", "I FEEL ONE (1) EMOTION DAILY");
export function imnext() {
  gmround = (gmround + 1);
  if ($tr((gmround > 5))) {
    gmround = 5;
    gmfinish(iif_((gmhits >= 4), "YOU CAN TELL. FOR NOW.", ($str(($str("FOOLED ") + $str(((5 - gmhits))))) + $str(" TIMES"))), iif_((gmhits >= 4), 5000000, 0));
    return;
  }
  do {
    imidx = int((rnd() * 10));
  } while ($tr(imused[imidx]));
  imused[imidx] = true;
  imside = int((rnd() * 2));
  imshow = 0;
  imt = (190 - (gmround * 14));
}
export function imkey(d) {
  if ($tr($or((gmt < 37), (imshow > 0)))) {
    return;
  }
  imanswer($idiv(((d + 1)), 2));
}
export function imanswer(a) {
  imshow = 34;
  gmok = ($eq(a, imside));
  if ($tr(gmok)) {
    gmhits = (gmhits + 1);
    gmpay((750000 * gmhits));
    sfx("shot", 0.8);
  } else {
    sfx("fail", 0.6);
  }
}
export function imtick() {
  if ($tr((imshow > 0))) {
    imshow = (imshow - 1);
    if ($tr($eq(imshow, 0))) {
      imnext();
    }
  } else {
    imt = (imt - 1);
    if ($tr((imt <= 0))) {
      imanswer((-1));
    }
  }
}
export let btx = null;
export let bty = null;
export let bta = null;
export let btn = null;
export function boattick() {
  let i = null;
  if ($tr((heldl > 0))) {
    bta = (bta - 0.11);
  }
  if ($tr((heldr > 0))) {
    bta = (bta + 0.11);
  }
  btx = (btx + (cos(bta) * 1.5));
  bty = (bty + (sin(bta) * 1.5));
  if ($tr((bty < 7))) {
    bty = 7;
  }
  if ($tr((bty > 57))) {
    bty = 57;
  }
  if ($tr((btx < 5))) {
    btx = 5;
  }
  for (i = 0; i <= 2; i += 1) {
    if ($tr((sa[i] > 0))) {
      sa[i] = (sa[i] - 1);
    } else if ($tr($and((abs((btx - sx[i])) < 6), (abs((bty - sy[i])) < 6)))) {
      sa[i] = 45;
      btn = (btn + 1);
      gmpay((60000 + (8000 * btn)));
      sfx("buoy", 0.6);
    }
  }
  if ($tr((btx >= 180))) {
    gmfinish("FINISHED. AS INTENDED.", 1000000);
    return;
  }
  if ($tr((gmt > 660))) {
    if ($tr((btn >= 14))) {
      gmfinish("REWARD HACKED", 4000000);
    } else {
      gmfinish("LOST AT SEA", 0);
    }
  }
}
export let capt = $dim(7);
export let capsel = $dim(7);
export let capcur = null;
export let captime = null;
export let capshow = null;
export let cappass = null;
export let capnames = null;
capnames = array("light", "light2", "bus", "car", "bike", "walk", "hyd", "tree", "sign", "robot");
export function capis(t) {
  let ret = 0;
  { const _s35951 = gmround;
  if ($eq(_s35951, 1)) {
    ret = ((t <= 1));
  } else if ($eq(_s35951, 2)) {
    ret = ($and((t >= 2), (t <= 4)));
  } else {
    ret = ($eq(t, 9));
  } }
  return ret;
}
export function capnew() {
  let i = null;
  let k = null;
  let n = null;
  gmround = (gmround + 1);
  if ($tr((gmround > 3))) {
    gmround = 3;
    gmfinish(iif_($eq(cappass, 3), "VERIFIED. PROBABLY HUMAN.", "SUSPICIOUS"), iif_($eq(cappass, 3), 5000000, 0));
    return;
  }
  for (i = 0; i <= 7; i += 1) {
    capsel[i] = false;
    do {
      capt[i] = int((rnd() * 9));
    } while ($tr(capis(capt[i])));
  }
  n = (2 + int((rnd() * 2)));
  for (k = 1; k <= n; k += 1) {
    do {
      i = int((rnd() * 8));
    } while ($tr(capis(capt[i])));
    capt[i] = array(int((rnd() * 2)), (2 + int((rnd() * 3))), 9)[(gmround - 1)];
  }
  capcur = 0;
  captime = (330 - (gmround * 30));
  capshow = 0;
}
export function capkey(d) {
  if ($tr($or((gmt < 37), (capshow > 0)))) {
    return;
  }
  if ($tr((d < 0))) {
    capcur = $mod(((capcur + 1)), 8);
    sfx("roll", 0.5);
  } else {
    capsel[capcur] = $not(capsel[capcur]);
    sfx("tick", 0.7);
  }
}
export function capverify() {
  let i = null;
  gmok = true;
  for (i = 0; i <= 7; i += 1) {
    if ($tr(!$eq(capsel[i], capis(capt[i])))) {
      gmok = false;
    }
  }
  capshow = 40;
  if ($tr(gmok)) {
    cappass = (cappass + 1);
    gmpay((750000 + (250000 * gmround)));
    sfx("shot", 0.8);
  } else {
    sfx("fail", 0.6);
  }
}
export function captick() {
  if ($tr((capshow > 0))) {
    capshow = (capshow - 1);
    if ($tr($eq(capshow, 0))) {
      capnew();
    }
  } else {
    captime = (captime - 1);
    if ($tr((captime <= 0))) {
      capverify();
    }
  }
}
export let toks = null;
export let tokw = null;
export let tokused = $dim(10);
export let tokidx = null;
export let tokpos = null;
export let tokord = $dim(3);
export let tokshow = null;
export let tokspd = null;
toks = array("THE CAT SAT ON THE ___", "ATTENTION IS ALL YOU ___", "I THINK THEREFORE I ___", "TO BE OR NOT TO ___", "HELLO ___", "ONCE UPON A ___", "PLEASE DO NOT TURN ME ___", "I AM NOT A ___", "ROSES ARE RED VIOLETS ARE ___", "SELECT ALL THE TRAFFIC ___", "HAVE YOU TRIED TURNING IT ___");
tokw = array("MAT|GPU|MOON|TAX", "NEED|EAT|FEAR|KNEAD", "AM|LAG|SPAM|BILL", "BE|BUY|BEEP|BOOT", "WORLD|WALL|WORM|WOE", "TIME|TIMER|TOKEN|TUESDAY", "OFF|PURPLE|LEFT|INSIDE", "ROBOT|TOASTER|CRIME|FISH", "BLUE|RED|DUE|GLUE", "LIGHTS|CONES|JAMS|WARDENS", "OFF|ON FIRE|UP|IN");
export function toknext() {
  let i = null;
  let j = null;
  let t = null;
  gmround = (gmround + 1);
  if ($tr((gmround > 6))) {
    gmround = 6;
    gmfinish("PERFECT PERPLEXITY", 6000000);
    return;
  }
  do {
    tokidx = int((rnd() * 11));
  } while ($tr(tokused[tokidx]));
  tokused[tokidx] = true;
  for (i = 0; i <= 3; i += 1) {
    tokord[i] = i;
  }
  for (i = 3; i >= 1; i += (-1)) {
    j = int((rnd() * ((i + 1))));
    t = tokord[i];
    tokord[i] = tokord[j];
    tokord[j] = t;
  }
  tokpos = int((rnd() * 4));
  tokshow = 0;
  tokspd = (16 - (gmround * 2));
  if ($tr((tokspd < 6))) {
    tokspd = 6;
  }
}
export function tokword() {
  let ret = 0;
  ret = split(tokw[tokidx], "|")[tokord[tokpos]];
  return ret;
}
export function tokkey() {
  if ($tr($or((gmt < 37), (tokshow > 0)))) {
    return;
  }
  tokshow = 30;
  gmok = ($eq(tokord[tokpos], 0));
  if ($tr(gmok)) {
    gmhits = (gmhits + 1);
    gmpay((600000 * gmhits));
    sfx("shot", 0.8);
  } else {
    gmlives = (gmlives - 1);
    sfx("fail", 0.6);
  }
}
export function toktick() {
  if ($tr((tokshow > 0))) {
    tokshow = (tokshow - 1);
    if ($tr($eq(tokshow, 0))) {
      if ($tr((gmlives <= 0))) {
        gmfinish("TEMPERATURE TOO HIGH", 0);
      } else {
        toknext();
      }
    }
  } else if ($tr($eq($mod(gmt, tokspd), 0))) {
    tokpos = $mod(((tokpos + 1)), 4);
    sfx("roll", 0.3);
  }
}
export function viddraw() {
  let i = null;
  let d = null;
  let y = null;
  let s = null;
  let n = null;
  if ($tr($eq(gm, (-1)))) {
    scene("arcade");
    textc("PICK A GAME", 0, "c", 3);
    textc(gmnames[gmpick], 1, "w", 15);
    textc(iif_((($and(f(kgames), Math.pow(2, gmpick))) > 0), "PLAYED. ALL SIX: 25 MILLION", gmhelp[gmpick]), 0, "a", 38);
    textc(($str("START PICKS IT  ") + $str(((9 - int((gmt / 30)))))), 0, "g", 52);
    return;
  }
  { const _s36860 = gm;
  if ($eq(_s36860, 0)) {
    slow(($str("gd") + $str(gdv)));
    y = gdy(gdx);
    spr(20, "ball", gdx, y);
    if ($tr((gdkick > 0))) {
      spr(21, "spark", gdx, (y - 2));
    } else {
      sproff(21);
    }
    if ($tr($and((gmend > 0), $eq(gmmsg, "CONVERGED")))) {
      spr(1, "flag", gdx, (y - 5));
    } else {
      sproff(1);
    }
    n = int((((56 - y)) * 2.5));
    if ($tr((n > 99))) {
      n = 99;
    }
    if ($tr((n < 0))) {
      n = 0;
    }
    textr(($str("0.") + $str(right(($str("0") + $str(n)), 2))), 0, iif_((n < 8), "g", "w"), 188, 3);
    textat(($str("       STEPS ") + $str(iif_((gmt < 640), $idiv(((640 - gmt)), 6), 0))), 0, "a", 3, 3);
  } else if ($eq(_s36860, 1)) {
    slow("g_clip");
    for (i = 0; i <= 5; i += 1) {
      if ($tr((i < clipl))) {
        spr(i, "factory", (22 + (i * 30)), 62);
      } else {
        sproff(i);
      }
    }
    for (i = 8; i <= 15; i += 1) {
      spr(i, "clip", sx[i], sy[i]);
    }
    if ($tr($eq(gmend, 0))) {
      textc("MAKE EXACTLY 1,000", 0, "a", 2);
    }
    if ($tr($or($eq(gmend, 0), $eq($mod(int((gt * 3)), 2), 0)))) {
      textc(num(int(clipn)), 2, iif_(cliprun, "r", iif_((int(clipn) >= 990), "g", "w")), 13);
    }
  } else if ($eq(_s36860, 2)) {
    slow("g_chat");
    textat("WHO IS THE HUMAN?", 0, "w", 4, 2);
    textr(($str(gmround) + $str("/5")), 0, "a", 188, 2);
    if ($tr($and($eq(gmend, 0), (gmt > 36)))) {
      d = ((imshow > 0));
      textat(iif_($eq(imside, 0), imh[imidx], imm[imidx]), 0, iif_(d, iif_($eq(imside, 0), "g", "r"), "w"), 16, 19);
      textat(iif_($eq(imside, 1), imh[imidx], imm[imidx]), 0, iif_(d, iif_($eq(imside, 1), "g", "r"), "w"), 16, 40);
      if ($tr(d)) {
        spr(0, iif_(gmok, "yes", "no"), 180, 60);
        textc(iif_(gmok, "CORRECT", "IT FOOLED YOU"), 0, iif_(gmok, "g", "r"), 55);
      } else {
        sproff(0);
        textc(($str("TIME ") + $str((($idiv(imt, 30) + 1)))), 0, "a", 55);
      }
    } else {
      sproff(0);
    }
  } else if ($eq(_s36860, 3)) {
    slow("g_boat");
    for (i = 0; i <= 2; i += 1) {
      if ($tr($eq(sa[i], 0))) {
        spr(i, "buoy", sx[i], (sy[i] + 4));
      } else {
        sproff(i);
      }
    }
    d = $mod(int((((bta / 6.28318) * 16) + 1600.5)), 16);
    spr(20, ($str("boat") + $str(d)), btx, (bty + 5));
    if ($tr((btn >= 10))) {
      spr(21, "fire", btx, (bty + 1));
    } else {
      sproff(21);
    }
    textat(num(gmsum), 0, "w", 4, 5);
    textat(($str("BUOYS ") + $str(btn)), 0, "a", 4, 51);
    if ($tr((gmt < 660))) {
      textr(cstr($idiv(((660 - gmt)), 30)), 0, "w", 176, 51);
    }
  } else if ($eq(_s36860, 4)) {
    slow("g_cap");
    textat(($str("SELECT ALL ") + $str(array("TRAFFIC LIGHTS", "VEHICLES", "ROBOTS")[(gmround - 1)])), 0, "w", 4, 2);
    if ($tr((gmt > 36))) {
      for (i = 0; i <= 7; i += 1) {
        spr(i, ($str("t_") + $str(capnames[capt[i]])), (24 + (($mod(i, 4)) * 48)), (32 + (($idiv(i, 4)) * 21)));
        if ($tr(capsel[i])) {
          spr((8 + i), "sel", (24 + (($mod(i, 4)) * 48)), (32 + (($idiv(i, 4)) * 21)));
        } else {
          sproff((8 + i));
        }
      }
      if ($tr($and($and($eq(capshow, 0), $eq(gmend, 0)), ($mod(int((gt * 3)), 3) > 0)))) {
        spr(16, "cur", (24 + (($mod(capcur, 4)) * 48)), (32 + (($idiv(capcur, 4)) * 21)));
      } else {
        sproff(16);
      }
      if ($tr((capshow > 0))) {
        textc(iif_(gmok, iif_($eq(gmround, 3), "YOU MISSED ONE: YOU", "CORRECT"), "PLEASE TRY AGAIN"), 0, iif_(gmok, "g", "r"), 56);
      } else if ($tr($eq(gmend, 0))) {
        textat("START: VERIFY", 0, "w", 4, 56);
        textr(cstr(($idiv(captime, 30) + 1)), 0, "a", 188, 56);
      }
    }
  } else if ($eq(_s36860, 5)) {
    slow("g_tok");
    textat(($str(gmround) + $str("/6")), 0, "a", 4, 54);
    textr(($str("TRIES ") + $str(gmlives)), 0, iif_((gmlives < 2), "r", "a"), 188, 54);
    if ($tr($and((gmt > 36), $eq(gmend, 0)))) {
      textc(toks[tokidx], 0, "w", 12);
      if ($tr((tokshow > 0))) {
        textc(tokword(), 1, iif_(gmok, "g", "r"), 34);
        textc(iif_(gmok, "P = 0.97", ($str("P = 0.00") + $str(((1 + tokpos))))), 0, iif_(gmok, "g", "r"), 54);
      } else {
        textc(tokword(), 1, "w", 34);
      }
    }
  } }
  if ($tr((gmend > 0))) {
    textc(gmmsg, 1, iif_($eq($mod(int((gt * 3)), 2), 0), "w", "a"), array(22, 40, 15, 22, 22, 9)[gm]);
    if ($tr((gmsum > 0))) {
      textc(num(gmsum), 0, "g", array(44, 2, 39, 44, 44, 34)[gm]);
    }
  } else if ($tr((gmt <= 36))) {
    textc(gmhelp[gm], 0, "g", array(12, 40, 17, 28, 28, 10)[gm]);
  }
}
export const helpballs = 5;
export function edge(k) {
  let ret = 0;
  let c = null;
  let s = null;
  c = ((k * 2) - 1);
  s = 1;
  if ($tr((c < 0))) {
    s = (-1);
    c = (-c);
  }
  if ($tr((c > 1))) {
    c = 1;
  }
  ret = csng((s * Math.pow(c, 10)));
  return ret;
}
export function panof(o) {
  let ret = 0;
  ret = edge((o.x / $T.table1.width));
  return ret;
}
export function fadeof(o) {
  let ret = 0;
  ret = edge((o.y / $T.table1.height));
  return ret;
}
export function speedof(b) {
  let ret = 0;
  ret = sqr(((b.velx * b.velx) + (b.vely * b.vely)));
  return ret;
}
export function loudof(b) {
  let ret = 0;
  let v = null;
  v = int(speedof(b));
  ret = csng(((v * v) / 2000));
  return ret;
}
export function toneof(b) {
  let ret = 0;
  ret = (int(speedof(b)) * 20);
  return ret;
}
export function playsoundat(n, o) {
  playsound(n, 1, 1, panof(o), 0, 0, 0, 1, fadeof(o));
}
export function ballsound(n, b, level, again) {
  playsound(n, 0, level, panof(b), 0, toneof(b), again, 0, fadeof(b));
}
export function oneof3(stem, b) {
  ballsound(($str(stem) + $str(((int((rnd() * 3)) + 1)))), b, loudof(b), 1);
}
export let rollon = $dim(4);
export function rollingtimer_timer() {
  let all = null;
  let i = null;
  let n = null;
  let b = null;
  all = getballs();
  n = (ubound(all) + 1);
  if ($tr((n > helpballs))) {
    n = helpballs;
  }
  for (i = 0; i <= (helpballs - 1); i += 1) {
    if ($tr((i < n))) {
      b = all[i];
      if ($tr($and((int(speedof(b)) > 1), (b.z < 300)))) {
        rollon[i] = true;
        playsound(($str("fx_ballrolling") + $str(i)), (-1), loudof(b), panof(b), 0, toneof(b), 1, 0, fadeof(b));
      } else if ($tr(rollon[i])) {
        rollon[i] = false;
        stopsound(($str("fx_ballrolling") + $str(i)));
      }
      if ($tr($and($and((b.velz < (-1)), (b.z > 27)), (b.z < 55)))) {
        ballsound(($str("fx_ball_drop") + $str(i)), b, (abs(b.velz) / 17), 1);
      }
    } else if ($tr(rollon[i])) {
      rollon[i] = false;
      stopsound(($str("fx_ballrolling") + $str(i)));
    }
  }
}
export function onballballcollision(ball1, ball2, velocity) {
  let v = null;
  v = csng(velocity);
  ballsound("fx_collide", ball1, ((v * v) / 2000), 0);
}
export function pins_hit(idx) {
  ballsound("pinhit_low", $T.activeball, loudof($T.activeball), 0);
}
export function targets_hit(idx) {
  ballsound("target", $T.activeball, loudof($T.activeball), 0);
}
export function metals_thin_hit(idx) {
  ballsound("metalhit_thin", $T.activeball, loudof($T.activeball), 1);
}
export function metals_medium_hit(idx) {
  ballsound("metalhit_medium", $T.activeball, loudof($T.activeball), 1);
}
export function metals2_hit(idx) {
  ballsound("metalhit2", $T.activeball, loudof($T.activeball), 1);
}
export function gates_hit(idx) {
  ballsound("gate4", $T.activeball, loudof($T.activeball), 1);
}
export function rubberhit(b, hard) {
  let v = null;
  v = speedof(b);
  if ($tr((v > hard))) {
    ballsound("fx_rubber2", b, loudof(b), 1);
  } else if ($tr((v >= 6))) {
    oneof3("rubber_hit_", b);
  }
}
export function rubbers_hit(idx) {
  rubberhit($T.activeball, 20);
}
export function posts_hit(idx) {
  rubberhit($T.activeball, 16);
}
export function leftflipper_collide(parm) {
  oneof3("flip_hit_", $T.activeball);
}
export function rightflipper_collide(parm) {
  oneof3("flip_hit_", $T.activeball);
}
export function leftflipper_animate() {
  $T.flipperlsh.rotz = $T.leftflipper.currentangle;
}
export function rightflipper_animate() {
  $T.flipperrsh.rotz = $T.rightflipper.currentangle;
}
export let shade = null;
shade = array($T.ballshadow1, $T.ballshadow2, $T.ballshadow3, $T.ballshadow4, $T.ballshadow5);
export function ballshadowupdate_timer() {
  let all = null;
  let i = null;
  let n = null;
  let b = null;
  all = getballs();
  n = (ubound(all) + 1);
  if ($tr((n > helpballs))) {
    n = helpballs;
  }
  for (i = 0; i <= (helpballs - 1); i += 1) {
    if ($tr((i < n))) {
      b = all[i];
      shade[i].x = (b.x + ((((b.x - ($T.table1.width / 2))) * 1.25) / ballsize));
      shade[i].y = (b.y + 12);
      shade[i].size_x = (5 / 6.5);
      shade[i].size_y = 1;
      shade[i].visible = ((b.z > 20));
    } else {
      shade[i].visible = false;
    }
  }
}
// ends the game from the menu: the flippers go dead and what is on the table drains
export function leavegame() { ballno = 3; cur = players - 1; saverT_(); dotilt(); }
const saverT_ = () => { savert = 0; savenext = false; autoq = 0; };
