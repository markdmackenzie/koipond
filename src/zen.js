/* ---------- the clock: one lily pad, a little bigger than the rest, with hands on it ----------
   The hands started as Sky Clock's Zen face (id 'pure'), plus a second hand. They are drawn on a sheet above the scene, projected onto the pad,
   so they ride and tilt with it; 12 stays toward the far side however the leaf turns. Tilted far enough to show the sun, the clock jumps to it. */
const dialCanvas = document.getElementById('clock'), dialG = dialCanvas.getContext('2d');
// White on the lily pad, always. On the sun the colour is being chosen: tap the clock there to go round these.
const SUN_COLOURS = ['#12263f', '#b3261e', '#d9480f', '#8a5a00', '#1f6f43', '#0b7285', '#6a3fb5', '#000000', '#ffffff'];
let sunColour = 0, onSun = false;
try{ const c = JSON.parse(localStorage.getItem('koipond.clock')).sun; if(c >= 0 && c < SUN_COLOURS.length) sunColour = c | 0; }catch(_){}
const clockLeaf = () => PADS.find(p => p.clock && p.at);
/** a point over the clock's pad (dial units, 100 = the leaf's edge; y is toward 6 o'clock) as seen on screen */
function onLeaf(p, x, y){ const k = p.r/100, m = cam.vp, X = p.at[0] + x*k, Y = p.at[1] + 1.1, Z = p.at[2] + y*k, d = m[3]*X + m[7]*Y + m[11]*Z + m[15];
  return [((m[0]*X + m[4]*Y + m[8]*Z + m[12])/d + 1)*W/2, (1 - (m[1]*X + m[5]*Y + m[9]*Z + m[13])/d)*H/2]; }
/** where the sun's disc is on screen: centre and radius in pixels */
function sunSpot(){ const tx = Math.hypot(...cam.r), ty = Math.hypot(...cam.u), along = dot(SUN, cam.f);
  if(along < 0.3) return { x: 0, y: -1e4, r: 0 };      // looking down: the sun is out of sight overhead or behind
  return { x: (dot(SUN, cam.r)/(tx*tx*along) + 1)*W/2, y: (1 - dot(SUN, cam.u)/(ty*ty*along))*H/2, r: 0.0155*H/2/ty }; }
/** The clock leaves the pad once the whole sun is in view with 20px of sky over it, and goes back a little below
    that (so it can't flicker). There it is a flat dial on the sun, growing as the sky above makes room. */
function sunDial(){ const s = sunSpot(), clear = s.y - s.r; onSun = cam.low > 0 && clear >= (onSun ? 14 : 20);
  return onSun ? { x: s.x, y: s.y, R: Math.max(30, Math.min(56, (s.y - 2)/0.9)) } : null; }

function drawClock(){
  if(!cam) return;
  const w = Math.round(W*dpr), h = Math.round(H*dpr);
  if(dialCanvas.width !== w || dialCanvas.height !== h){ dialCanvas.width = w; dialCanvas.height = h; }
  const g = dialG; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const sun = sunDial(), p = clockLeaf(); if(!sun && !p) return;
  const on = sun ? (x, y) => [sun.x + x*sun.R/100, sun.y + y*sun.R/100] : (x, y) => onLeaf(p, x, y);
  const arc = (x, y, r, from, sweep, n) => { for(let i = 0; i <= n; i++){ const t = from + sweep*i/n; const [px, py] = on(x + Math.cos(t)*r, y + Math.sin(t)*r); if(i || sweep < 6) g.lineTo(px, py); else g.moveTo(px, py); } };
  const now = new Date(), sec = now.getSeconds() + now.getMilliseconds()/1000, min = now.getMinutes() + sec/60, hr = (now.getHours() % 12) + min/60;
  const ang = d => (d - 90)*Math.PI/180, ink = sun ? SUN_COLOURS[sunColour] : '#ffffff';
  const edge = !sun ? 'rgba(24,44,20,0.6)' : ink === '#ffffff' ? 'rgba(60,55,40,0.65)' : 'rgba(255,255,255,0.75)';
  const paint = () => { g.strokeStyle = edge; g.stroke(); g.fillStyle = ink; g.fill(); };
  g.lineWidth = sun ? 1.6 : 1.2; g.lineJoin = 'round';
  // both hands as one shape: the edges are stroked first and the fill covers all but what runs round the outside
  g.beginPath();
  for(const [a, len, wd] of [[hr*30, 50, 12], [min*6, 78, 7]]){ const t = ang(a), r = wd/2, q = t + Math.PI/2;
    const [px, py] = on(Math.cos(q)*r, Math.sin(q)*r); g.moveTo(px, py); arc(0, 0, r, q, Math.PI, 12); arc(Math.cos(t)*len, Math.sin(t)*len, r, q + Math.PI, Math.PI, 12); g.closePath(); }
  paint();
  // the second hand: a fine sweeping needle with a short tail, a disc as wide as the minute hand at its tip, a small hub
  { const t = ang(sec*6), c = Math.cos(t), n = Math.sin(t), half = 1.7;
    const corners = [[-22, -half], [86, -half*0.6], [86, half*0.6], [-22, half]].map(([a, b]) => on(c*a - n*b, n*a + c*b));
    g.beginPath(); corners.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.lineWidth = 1; paint();
    for(const [x, y, r] of [[c*86, n*86, 3.5], [0, 0, 4.5]]){ g.beginPath(); arc(x, y, r, 0, Math.PI*2, 16); paint(); } }
}

// on the sun, a tap on the clock changes its colour (a drag that starts there still tilts the view)
canvas.addEventListener('pointerup', e => {
  const sun = cam && sunDial(); if(!sun || !drag || e.pointerId !== drag.id || drag.moved) return;
  if(Math.hypot(e.clientX - sun.x, e.clientY - sun.y) > Math.max(32, sun.R)) return;
  e.stopImmediatePropagation(); drag = null;
  sunColour = (sunColour + 1) % SUN_COLOURS.length;
  try{ localStorage.setItem('koipond.clock', JSON.stringify({ sun: sunColour })); }catch(_){}
  drawClock(); kick();
}, true);
