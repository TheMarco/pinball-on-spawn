// Translates script/*.vbs to one JavaScript module: node game/vbs2js.mjs out.js
// Every name is lower case (VBScript does not mind capitals). True counts as -1 in sums, as in VBScript.
import fs from 'fs';
const DIR = new URL('../script/', import.meta.url).pathname, files = fs.readdirSync(DIR).filter(f => /^[0-9]_.*\.vbs$/.test(f)).sort();
let src = files.map(f => fs.readFileSync(DIR + f, 'utf8')).join('\n').replace(/\r/g, '');
src = src.replace(/([ \t(])_[ \t]*\n/g, '$1 ');
// ---- tokens
const T = []; { let i = 0, line = 1; const n = src.length;
  while (i < n) { const c = src[i];
    if (c === '\n') { T.push({ k: 'nl', line }); line++; i++; continue; }
    if (c === ' ' || c === '\t') { i++; if (T.length) T[T.length - 1].sp = true; continue; }
    if (c === "'") { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '"') { let s = ''; i++; for (;;) { if (src[i] === '"') { if (src[i + 1] === '"') { s += '"'; i += 2; continue; } break; } s += src[i++]; } i++; T.push({ k: 'str', v: s, line }); continue; }
    let m = /^(\d+\.?\d*|\.\d+)/.exec(src.slice(i, i + 30)); if (m && !(c === '.' && T.length && ['id', ')'].includes(T[T.length - 1].k) && !T[T.length - 1].sp)) { T.push({ k: 'num', v: m[0], line }); i += m[0].length; continue; }
    m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i, i + 80)); if (m) { T.push({ k: 'id', v: m[0].toLowerCase(), line }); i += m[0].length; continue; }
    m = /^(<>|<=|>=|[-+*\/\\^&=<>(),.:])/.exec(src.slice(i, i + 3)); if (!m) throw Error('char ' + c + ' line ' + line); T.push({ k: m[0], line }); i += m[0].length; } T.push({ k: 'nl' }, { k: 'eof' }); }
// ---- names: which are routines, which are declared
const routines = new Map(), globals = new Set(), consts = new Set(); { for (let i = 0; i < T.length; i++) if ((T[i].v === 'sub' || T[i].v === 'function') && T[i].k === 'id' && !(T[i - 1] && ['end', 'exit'].includes(T[i - 1].v))) routines.set(T[i + 1].v, T[i].v); }
const RES = new Set('default new class var let const function return in of if else for while do switch case break continue this super null true false try catch throw delete typeof void with yield await static enum export import'.split(' '));
const js = n => RES.has(n) ? n + '_' : n;
let p = 0; const pk = (o = 0) => T[p + o], is = v => pk().k === 'id' && pk().v === v, op = v => pk().k === v, eat = v => { if (pk().k === 'id' ? pk().v === v : pk().k === v) return T[p++]; throw Error(`want ${v} got ${pk().v || pk().k} line ${pk().line}`); }, tryq = v => (pk().k === 'id' ? pk().v === v : pk().k === v) && !!T[p++];
let locals = null, fname = null, undeclared = new Set(), withs = [];
const BUILT = 'abs int fix rnd cint clng cdbl csng cstr len mid left right ubound split array sqr sin cos tan atn asc chr instr string trim rgb sgn isarray isempty getcustomparam loadvalue savevalue playsound stopsound getballs nudge getref ucase lcase isobject log'.split(' ');
const known = n => (locals && locals.has(n)) || globals.has(n) || consts.has(n);
// ---- expressions, by rank: Or, And, Not, compare, &, + -, Mod, \, * /, unary -, ^
function expr() { let a = and(); while (is('or')) { p++; a = `$or(${a}, ${and()})`; } return a; }
function and() { let a = not(); while (is('and')) { p++; a = `$and(${a}, ${not()})`; } return a; }
function not() { if (is('not')) { p++; return `$not(${not()})`; } return cmp(); }
function cmp() { let a = cat(); for (;;) { const k = pk().k; if (is('is')) { p++; a = `(${a} === ${cat()})`; } else if (['=', '<>', '<', '>', '<=', '>='].includes(k)) { p++; const b = cat(); a = k === '=' ? `$eq(${a}, ${b})` : k === '<>' ? `!$eq(${a}, ${b})` : `(${a} ${k} ${b})`; } else return a; } }
function cat() { let a = add(); while (op('&')) { p++; a = `($str(${a}) + $str(${add()}))`; } return a; }
function add() { let a = mod(); while (op('+') || op('-')) { const o = T[p++].k; a = `(${a} ${o} ${mod()})`; } return a; }
function mod() { let a = idiv(); while (is('mod')) { p++; a = `$mod(${a}, ${idiv()})`; } return a; }
function idiv() { let a = mul(); while (op('\\')) { p++; a = `$idiv(${a}, ${mul()})`; } return a; }
function mul() { let a = un(); while (op('*') || op('/')) { const o = T[p++].k; a = `${num(a)} ${o} ${num(un())}`; a = `(${a})`; } return a; }
const num = a => /^(\$eq|!\$eq|\$and|\$or|\$not|iif_)\(/.test(a) || /[<>]=? /.test(a) ? `$n(${a})` : a;
function un() { if (op('-')) { p++; return `(-${un()})`; } if (op('+')) { p++; return un(); } if (is('not')) return not(); return pow(); }
function pow() { let a = post(); while (op('^')) { p++; a = `Math.pow(${a}, ${op('-') ? un() : post()})`; } return a; }
function args() { const l = []; eat('('); if (!op(')')) for (;;) { l.push(expr()); if (!tryq(',')) break; } eat(')'); return l; }
function atom() { const t = T[p++];
  if (t.k === 'num') return t.v.startsWith('.') ? '0' + t.v : t.v; if (t.k === 'str') return JSON.stringify(t.v);
  if (t.k === '(') { const e = expr(); eat(')'); return `(${e})`; }
  if (t.k === '.') { const m = T[p++]; return `${withs[withs.length - 1]}.${m.v}`; }
  if (t.k !== 'id') throw Error('atom ' + t.k + ' line ' + t.line); const v = t.v;
  if (v === 'true' || v === 'false') return v; if (v === 'nothing' || v === 'empty') return 'null'; if (v === 'timer') return 'timer()';
  if (locals && locals.has(v) || v === fname && !op('(')) return js(v === fname ? 'ret' : v);
  if (routines.has(v)) return `${js(v)}(${op('(') ? args().join(', ') : ''})`;
  if (BUILT.includes(v)) return `${v}(${op('(') ? args().join(', ') : ''})`;
  if (!known(v)) { undeclared.add(v); return `$T.${v}`; } return js(v); }
function post() { let a = atom(); for (;;) { if (op('.')) { p++; const m = T[p++].v; if (op('(')) a = `${a}.${m}(${args().join(', ')})`; else a = `${a}.${m}` + (METH.has(m) ? '()' : ''); } else if (op('(')) a = a + args().map(x => `[${x}]`).join(''); else return a; } }
const METH = new Set('createball destroyball rotatetoend rotatetostart pullback fire'.split(' '));
// ---- statements
const out = []; let ind = 0; const w = s => out.push('  '.repeat(ind) + s);
const endStmt = () => pk().k === 'nl' || pk().k === ':' || pk().k === 'eof' || is('else') || is('end') && 0;
const skip = () => { while (op('nl') || op(':')) p++; };
function decl(isGlobal) { do { const n = eat2(); (isGlobal ? globals : locals).add(n); let init = 'null'; if (op('(')) { const d = args(); init = d.length ? `$dim(${d.join(', ')})` : '[]'; } w(isGlobal ? `export let ${js(n)} = ${init};` : `let ${js(n)} = ${init};`); } while (tryq(',')); }
function line1(top) { // statements up to the end of the line (or Else): the body of a one-line If
  for (;;) { while (tryq(':')); if (op('nl') || op('eof') || is('else') || is('elseif') || (is('end') && pk(1).v === 'if')) return; stmt(top, true); } }
function block(stop) { for (;;) { skip(); if (op('eof') || stop()) return; stmt(false, false); } }
function stmt(top, one) { const t = pk();
  if (t.k === 'id') switch (t.v) {
    case 'option': while (!op('nl')) p++; return; case 'randomize': while (!op('nl')) p++; return;
    case 'dim': p++; decl(top && !locals); return; case 'redim': p++; { const n = eat2(); const d = args(); if (!locals) globals.add(n), w(`export let ${js(n)} = $dim(${d});`); else w(`${js(n)} = $dim(${d});`); } return;
    case 'const': p++; do { const n = eat2(); eat('='); const e = expr(); (locals || consts).add(n); w(`${locals ? '' : 'export '}const ${js(n)} = ${e};`); } while (tryq(',')); return;
    case 'set': p++; assign(); return; case 'call': p++; w(expr() + ';'); return;
    case 'exit': p++; { const k = T[p++].v; w(k === 'sub' ? 'return;' : k === 'function' ? 'return ret;' : 'break;'); } return;
    case 'if': { p++; const c = expr(); eat('then'); w(`if ($tr(${c})) {`); ind++;
      if (op('nl')) { p++; block(() => is('else') || is('elseif') || is('end')); ind--;
        for (;;) { if (tryq('elseif')) { const e = expr(); eat('then'); w(`} else if ($tr(${e})) {`); ind++; block(() => is('else') || is('elseif') || is('end')); ind--; } else if (tryq('else')) { w('} else {'); ind++; block(() => is('end')); ind--; } else { eat('end'); eat('if'); w('}'); return; } } }
      line1(top); ind--; if (tryq('else')) { w('} else {'); ind++; line1(top); ind--; } if (is('end') && pk(1).v === 'if') p += 2; w('}'); return; }
    case 'for': { p++; if (tryq('each')) { const v = eat2(); eat('in'); const e = expr(); w(`for (${js(v)} of $list(${e})) {`); } else { const v = eat2(); eat('='); const a = expr(); eat('to'); const b = expr(); let s = '1'; if (tryq('step')) s = expr(); const neg = /-/.test(s); w(`for (${js(v)} = ${a}; ${js(v)} ${neg ? '>=' : '<='} ${b}; ${js(v)} += ${s}) {`); }
      ind++; block(() => is('next')); ind--; eat('next'); w('}'); return; }
    case 'do': { p++; let c = null; if (is('while') || is('until')) { const u = T[p++].v; c = expr(); c = u === 'until' ? `!$tr(${c})` : `$tr(${c})`; } w(c ? `while (${c}) {` : 'do {'); ind++; block(() => is('loop')); ind--; eat('loop'); if (is('while') || is('until')) { const u = T[p++].v, e = expr(); w(`} while (${u === 'until' ? '!' : ''}$tr(${e}));`); } else w(c ? '}' : '} while (true);'); return; }
    case 'select': { p++; eat('case'); const e = expr(), v = '_s' + p; w(`{ const ${v} = ${e};`); let first = true; skip(); while (tryq('case')) { if (tryq('else')) { w(first ? '{' : '} else {'); } else { const l = [expr()]; while (tryq(',')) l.push(expr()); w(`${first ? '' : '} else '}if (${l.map(x => `$eq(${v}, ${x})`).join(' || ')}) {`); } first = false; ind++; block(() => is('case') || is('end') && pk(1).v === 'select'); ind--; skip(); } eat('end'); eat('select'); w('} }'); return; }
    case 'with': { p++; const e = expr(), v = '_w' + p; w(`{ const ${v} = ${e};`); withs.push(v); block(() => is('end') && pk(1).v === 'with'); withs.pop(); p += 2; w('}'); return; }
    case 'sub': case 'function': routine(); return;
  }
  assign(); }
function eat2() { const t = T[p++]; if (t.k !== 'id') throw Error('name wanted line ' + t.line); return t.v; }
function routine() { const kind = T[p++].v, name = eat2(), ps = []; locals = new Set();
  if (tryq('(')) { while (!op(')')) { if (is('byval') || is('byref')) p++; ps.push(eat2()); tryq(','); } eat(')'); } ps.forEach(x => locals.add(x)); if (kind === 'function') fname = name;
  w(`export function ${js(name)}(${ps.map(js).join(', ')}) {`); ind++; if (fname) w('let ret = 0;'); const at = out.length;
  block(() => is('end') && pk(1).v === kind); p += 2; if (fname) w('return ret;'); ind--; w('}'); locals = null; fname = null; }
function assign() { // a = b, or a call without brackets
  const t = pk();
  if (t.k === 'id' && !(locals && locals.has(t.v)) && t.v !== fname && (routines.has(t.v) || BUILT.includes(t.v))) { p++; let l = [];
    if (op('(')) { // f(a), b   or   f (a) * 2, b   or   f(a)
      let d = 0, q = p; do { if (T[q].k === '(') d++; if (T[q].k === ')') d--; q++; } while (d); const e = T[q]; if (['nl', ':', 'eof'].includes(e.k) || e.v === 'else' || e.v === 'end') l = args(); else l = list(); } else if (!endStmt() && !is('end')) l = list(); w(`${js(t.v)}(${l.join(', ')});`); return; }
  let a; if (t.k === 'id' && t.v === fname) { p++; a = 'ret'; } else { a = atom(); }
  for (;;) { if (op('.')) { p++; const m = T[p++].v; if (op('=')) { a += '.' + m; break; } if (op('.')) { a += '.' + m; continue; } if (op('(')) { const l = args(); a += `.${m}(${l})`; continue; }
      w(`${a}.${m}(${endStmt() || is('end') ? '' : list().join(', ')});`); return; } else if (op('(')) a += args().map(x => `[${x}]`).join(''); else break; }
  if (!tryq('=')) throw Error(`statement at line ${t.line}: ${t.v} then ${pk().v || pk().k}`); w(`${a} = ${expr()};`); }
function list() { const l = []; do l.push(op(',') ? 'undefined' : expr()); while (tryq(',')); return l; }
// ---- go
try { for (let pass = 0; pass < 2; pass++) { p = 0;  out.length = 0; undeclared.clear(); for (;;) { skip(); if (op('eof')) break; stmt(true, false); } } } catch (e) { console.error('at line', pk().line, e.message); console.error(src.split('\n')[pk().line - 1]); process.exit(1); }
const head = `// Made by game/vbs2js.mjs from the rules of the pinball table (script/*.vbs). Edit those, not this.
import { $T, $n, $tr, $eq, $and, $or, $not, $str, $mod, $idiv, $dim, $list, ${BUILT.join(', ')}, timer } from "./vb.js";
`;
fs.writeFileSync(process.argv[2], head + out.join('\n') + '\n// ends the game from the menu: the flippers go dead and what is on the table drains\nexport function leavegame() { ballno = 3; cur = players - 1; saverT_(); dotilt(); }\nconst saverT_ = () => { savert = 0; savenext = false; autoq = 0; };\n');
fs.writeFileSync(new URL('./names.json', import.meta.url), JSON.stringify([...undeclared].sort()));
console.log(out.length, 'lines', routines.size, 'routines', undeclared.size, 'table objects');
console.log([...undeclared].sort().join(' '));
