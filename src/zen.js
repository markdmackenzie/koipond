/* ---------- the clock: one lily pad, a little bigger than the rest, with hands on it ----------
   The hands started as Sky Clock's Zen face (id 'pure'), plus a second hand. They are drawn on a sheet above the scene, projected onto the pad,
   so they ride and tilt with it; 12 stays toward the far side however the leaf turns. Tap the pad to change colour. */
const dialCanvas = document.getElementById('clock'), dialG = dialCanvas.getContext('2d');
// white, then eight colours that sit well on the pond
const CLOCK_COLOURS = ['#ffffff', '#ffd45a', '#ff9a3c', '#ff6a55', '#ff9fc6', '#cdb5ff', '#8ff0e2', '#c4ea6e', '#12263f'];
let clockColour = 0;
try{ const c = JSON.parse(localStorage.getItem('koipond.clock')).colour; if(c >= 0 && c < CLOCK_COLOURS.length) clockColour = c | 0; }catch(_){}
const clockLeaf = () => PADS.find(p => p.clock && p.at);
/** a point over the clock's pad (dial units, 100 = the leaf's edge; y is toward 6 o'clock) as seen on screen */
function onLeaf(p, x, y){ const k = p.r/100, m = cam.vp, X = p.at[0] + x*k, Y = p.at[1] + 1.1, Z = p.at[2] + y*k, d = m[3]*X + m[7]*Y + m[11]*Z + m[15];
  return [((m[0]*X + m[4]*Y + m[8]*Z + m[12])/d + 1)*W/2, (1 - (m[1]*X + m[5]*Y + m[9]*Z + m[13])/d)*H/2]; }

function drawClock(){
  if(!cam) return;
  const w = Math.round(W*dpr), h = Math.round(H*dpr);
  if(dialCanvas.width !== w || dialCanvas.height !== h){ dialCanvas.width = w; dialCanvas.height = h; }
  const g = dialG; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const p = clockLeaf(); if(!p) return;
  const arc = (x, y, r, from, sweep, n) => { for(let i = 0; i <= n; i++){ const t = from + sweep*i/n; const [px, py] = onLeaf(p, x + Math.cos(t)*r, y + Math.sin(t)*r); if(i || sweep < 6) g.lineTo(px, py); else g.moveTo(px, py); } };
  const now = new Date(), sec = now.getSeconds() + now.getMilliseconds()/1000, min = now.getMinutes() + sec/60, hr = (now.getHours() % 12) + min/60;
  const ang = d => (d - 90)*Math.PI/180, ink = CLOCK_COLOURS[clockColour], edge = ink === '#12263f' ? 'rgba(255,255,255,0.65)' : 'rgba(24,44,20,0.6)';
  g.lineWidth = 1.2; g.lineJoin = 'round';
  // both hands as one shape: the edges are stroked first and the fill covers all but what runs round the outside
  g.beginPath();
  for(const [a, len, wd] of [[hr*30, 50, 12], [min*6, 78, 7]]){ const t = ang(a), r = wd/2, q = t + Math.PI/2;
    const [px, py] = onLeaf(p, Math.cos(q)*r, Math.sin(q)*r); g.moveTo(px, py); arc(0, 0, r, q, Math.PI, 12); arc(Math.cos(t)*len, Math.sin(t)*len, r, q + Math.PI, Math.PI, 12); g.closePath(); }
  g.strokeStyle = edge; g.stroke(); g.fillStyle = ink; g.fill();
  // the second hand: a fine sweeping needle with a short tail, over a small hub
  { const t = ang(sec*6), c = Math.cos(t), n = Math.sin(t), half = 1.7;
    const corners = [[-22, -half], [86, -half*0.6], [86, half*0.6], [-22, half]].map(([a, b]) => onLeaf(p, c*a - n*b, n*a + c*b));
    g.beginPath(); corners.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.lineWidth = 1; g.strokeStyle = edge; g.stroke(); g.fillStyle = ink; g.fill();
    g.beginPath(); arc(0, 0, 4.5, 0, Math.PI*2, 16); g.stroke(); g.fill(); }
}

// a tap on the clock's pad changes the colour (a drag that starts there still tilts the view)
canvas.addEventListener('pointerup', e => {
  const p = cam && clockLeaf(); if(!p || !drag || e.pointerId !== drag.id || drag.moved) return;
  const o = onLeaf(p, 0, 0), rx = Math.max(24, onLeaf(p, 100, 0)[0] - o[0]), ry = Math.max(22, onLeaf(p, 0, 100)[1] - o[1]);
  if(Math.hypot((e.clientX - o[0])/rx, (e.clientY - o[1])/ry) > 1.05) return;
  e.stopImmediatePropagation(); drag = null;
  clockColour = (clockColour + 1) % CLOCK_COLOURS.length;
  try{ localStorage.setItem('koipond.clock', JSON.stringify({ colour: clockColour })); }catch(_){}
  drawClock(); kick();
}, true);
