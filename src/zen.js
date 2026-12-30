/* ---------- the Zen clock, from Sky Clock 10.39 (face 'pure'): two soft white hands and a dot, lying on the water.
   Drag it, pinch it or pull a corner to resize, tap the hands to change colour, X to put it away. ---------- */
const dialCanvas = document.getElementById('clock'), dialG = dialCanvas.getContext('2d'), clockButton = document.getElementById('clockOpen');
// white, then eight colours that sit well on the pond
const CLOCK_COLOURS = ['#ffffff', '#ffd45a', '#ff9a3c', '#ff6a55', '#ff9fc6', '#cdb5ff', '#8ff0e2', '#c4ea6e', '#12263f'];
const clock = { open: true, colour: 0, x: 0, z: 0, size: 0.92,      // place and size are fractions of the overhead view
  ui: 0, held: false, turn: 0, turnFrom: 0 };                       // ui: when the corner handles go; turn: 1 open … 0 put away
const HANDLE_STAYS = 2500, HANDLE_FADE = 400, TURN = 320;
const halves = () => [PA/1.3, PB/1.3];
const clockPlace = () => { const [a, b] = halves(); return { x: clock.x*a, z: clock.z*b, k: clock.size*Math.min(a, b)/100 }; };   // k: dial units (radius 100) to pond units
function onScreen(x, z){ const m = cam.vp, d = m[3]*x + m[11]*z + m[15]; return [((m[0]*x + m[8]*z + m[12])/d + 1)*W/2, (1 - (m[1]*x + m[9]*z + m[13])/d)*H/2]; }
const hands = () => { const now = new Date(), sec = now.getSeconds() + now.getMilliseconds()/1000, min = now.getMinutes() + sec/60, hr = (now.getHours() % 12) + min/60;
  const at = (deg, r) => { const t = (deg - 90)*Math.PI/180; return [Math.cos(t)*r, Math.sin(t)*r, t]; };
  return { hour: at(hr*30, 50), minute: at(min*6, 84), second: at(sec*6, 94) }; };
/** the four corners of the box round the clock, held inside the screen */
function corners(){
  const p = clockPlace(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for(let i = 0; i < 48; i++){ const t = i/48*Math.PI*2, [x, y] = onScreen(p.x + Math.cos(t)*99*p.k, p.z + Math.sin(t)*99*p.k); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const cx = v => Math.max(16, Math.min(W - 16, v)), cy = v => Math.max(16, Math.min(H - 16, v));
  return [[cx(x0), cy(y0)], [cx(x1), cy(y0)], [cx(x0), cy(y1)], [cx(x1), cy(y1)]];      // the second (upper right) closes
}

function drawClock(){
  if(!cam) return;
  const w = Math.round(W*dpr), h = Math.round(H*dpr);
  if(dialCanvas.width !== w || dialCanvas.height !== h){ dialCanvas.width = w; dialCanvas.height = h; }
  const g = dialG; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const now = performance.now(), want = clock.open ? 1 : 0, moved = Math.min(1, (now - clock.turn)/TURN), f = clock.turnFrom + (want - clock.turnFrom)*moved*moved*(3 - 2*moved);
  clockButton.hidden = clock.open || moved < 1;
  if(!clock.open && moved >= 1) return;
  const p = clockPlace(), k = p.k;
  if(f < 1){ const [sx, sy] = onScreen(p.x, p.z), bx = W - 77, by = 31, s = 0.05 + 0.95*f;      // folding into (or out of) its button
    g.translate(bx + (sx - bx)*f, by + (sy - by)*f); g.scale(s, s); g.translate(-sx, -sy); g.globalAlpha = Math.min(1, f*1.6); }
  const on = (x, z) => onScreen(p.x + x*k, p.z + z*k);
  const arc = (x, z, r, from, sweep, n) => { for(let i = 0; i <= n; i++){ const t = from + sweep*i/n; const [px, py] = on(x + Math.cos(t)*r, z + Math.sin(t)*r); if(i || sweep < 6) g.lineTo(px, py); else g.moveTo(px, py); } };
  const ink = CLOCK_COLOURS[clock.colour], edge = ink === '#12263f' ? 'rgba(255,255,255,0.6)' : 'rgba(70,76,88,0.5)', H3 = hands();
  // only a hairline round the whole, to give it some structure (the dot circles just inside)
  g.save(); g.globalAlpha *= 0.28; g.beginPath(); arc(0, 0, 99, 0, Math.PI*2, 120); g.strokeStyle = ink; g.lineWidth = Math.max(0.75, Math.abs(on(0.5, 0)[0] - on(0, 0)[0])); g.stroke(); g.restore();
  g.lineWidth = 1; g.lineJoin = 'round';
  { g.beginPath(); arc(H3.second[0], H3.second[1], 2.8, 0, Math.PI*2, 24); g.strokeStyle = edge; g.stroke(); g.fillStyle = ink; g.fill(); }
  // both hands as one shape: the edges are stroked first and the fill covers all but what runs round the outside
  g.beginPath();
  for(const [hand, wd] of [[H3.hour, 8], [H3.minute, 3.6]]){ const [x, z, t] = hand, r = wd/2, q = t + Math.PI/2;
    const [px, py] = on(Math.cos(q)*r, Math.sin(q)*r); g.moveTo(px, py); arc(0, 0, r, q, Math.PI, 14); arc(x, z, r, q + Math.PI, Math.PI, 14); g.closePath(); }
  g.strokeStyle = edge; g.stroke(); g.fillStyle = ink; g.fill();
  // the corner handles, while it is being touched and for a moment after
  const show = clock.held ? 1 : Math.max(0, Math.min(1, (clock.ui - now)/HANDLE_FADE));
  if(show && clock.open && f === 1){
    g.globalAlpha = show*0.85; g.lineWidth = 1.5;
    corners().forEach(([x, y], i) => {
      g.beginPath(); if(i === 1) g.arc(x, y, 11, 0, Math.PI*2); else g.rect(x - 5, y - 5, 10, 10);
      g.fillStyle = i === 1 ? 'rgba(10,40,60,0.55)' : '#ffffff'; g.fill(); g.strokeStyle = i === 1 ? '#ffffff' : 'rgba(10,40,60,0.6)'; g.stroke();
      if(i === 1){ g.beginPath(); g.moveTo(x - 4, y - 4); g.lineTo(x + 4, y + 4); g.moveTo(x + 4, y - 4); g.lineTo(x - 4, y + 4); g.strokeStyle = '#ffffff'; g.lineWidth = 1.8; g.lineCap = 'round'; g.stroke(); g.lineWidth = 1.5; }
    });
    g.globalAlpha = 1;
  }
}

{ // touch and mouse
  const fingers = new Map(); let act = null, raf = 0, until = 0;
  const animate = ms => { until = Math.max(until, performance.now() + ms); if(!raf) raf = requestAnimationFrame(function step(){ drawClock(); raf = performance.now() < until ? requestAnimationFrame(step) : 0; }); };
  const resize = s => { clock.size = Math.max(0.22, Math.min(1.15, s)); };
  const setOpen = open => { clock.turnFrom = open ? 0 : 1; clock.turn = performance.now(); clock.open = open; clock.held = false; clock.ui = 0; act = null; animate(TURN + 100); };
  const release = () => { clock.held = false; clock.ui = performance.now() + HANDLE_STAYS; animate(HANDLE_STAYS + 100); };
  const dialPoint = (px, py) => { const p = clockPlace(), [x, z] = onWater(px, py); return [(x - p.x)/p.k, (z - p.z)/p.k]; };
  /** is this point of the screen on the hands (or the seconds dot)? A finger is given some room. */
  function onHands(px, py){
    const p = clockPlace(), at = (x, z) => onScreen(p.x + x*p.k, p.z + z*p.k), H3 = hands(), o = at(0, 0);
    const near = end => { const e = at(end[0], end[1]), dx = e[0] - o[0], dy = e[1] - o[1], u = Math.max(0, Math.min(1, ((px - o[0])*dx + (py - o[1])*dy)/(dx*dx + dy*dy || 1)));
      return Math.hypot(px - o[0] - dx*u, py - o[1] - dy*u); };
    const s = at(H3.second[0], H3.second[1]);
    return Math.min(near(H3.hour), near(H3.minute), Math.hypot(px - s[0], py - s[1])) < 16;
  }
  const between2 = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  const claim = e => { e.stopImmediatePropagation(); try{ canvas.setPointerCapture(e.pointerId); }catch(_){} };

  canvas.addEventListener('pointerdown', e => {
    if(e.button > 0 || !cam) return;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if(!clock.open) return;
    if(fingers.size === 2){ claim(e); drag = null; act = { type: 'pinch', from: between2() || 1, size: clock.size }; clock.held = true; animate(100); return; }
    if(fingers.size > 2 || act){ claim(e); return; }
    const x = e.clientX, y = e.clientY, shown = clock.ui > performance.now(), p = clockPlace(), mid = onScreen(p.x, p.z);
    const corner = shown ? corners().findIndex(c => Math.hypot(x - c[0], y - c[1]) < 22) : -1;
    if(corner >= 0){ claim(e); clock.held = true;
      act = corner === 1 ? { type: 'close', id: e.pointerId } : { type: 'size', id: e.pointerId, from: Math.hypot(x - mid[0], y - mid[1]) || 1, size: clock.size, mid }; }
    else if(onHands(x, y) || Math.hypot(...dialPoint(x, y)) < 103){ claim(e); clock.held = true; const [wx, wz] = onWater(x, y);
      act = { type: 'move', id: e.pointerId, x, y, dx: p.x - wx, dz: p.z - wz, moved: false, hands: onHands(x, y) }; }
    else { clock.ui = Math.min(clock.ui, performance.now() + HANDLE_FADE); animate(HANDLE_FADE + 50); return; }      // a touch elsewhere lets the handles go
    animate(100);
  }, true);

  canvas.addEventListener('pointermove', e => {
    if(!fingers.has(e.pointerId)) return; fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if(!act) return; e.stopImmediatePropagation();
    if(act.type === 'pinch'){ if(fingers.size >= 2) resize(act.size*between2()/act.from); }
    else if(act.id !== e.pointerId) return;
    else if(act.type === 'size') resize(act.size*Math.hypot(e.clientX - act.mid[0], e.clientY - act.mid[1])/act.from);
    else if(act.type === 'move'){
      if(!act.moved && Math.hypot(e.clientX - act.x, e.clientY - act.y) < 9) return;
      act.moved = true; const [wx, wz] = onWater(e.clientX, e.clientY), [a, b] = halves();
      clock.x = Math.max(-1, Math.min(1, (wx + act.dx)/a)); clock.z = Math.max(-1, Math.min(1, (wz + act.dz)/b)); }
    drawClock();
  }, true);

  const end = (e, lifted) => {
    if(!fingers.delete(e.pointerId) || !act) return; e.stopImmediatePropagation();
    if(act.type === 'pinch'){ if(!fingers.size){ act = null; release(); } return; }      // (the finger left over does nothing)
    if(act.id !== e.pointerId) return;
    const a = act; act = null;
    if(a.type === 'close' && lifted && Math.hypot(e.clientX - corners()[1][0], e.clientY - corners()[1][1]) < 30){ setOpen(false); return; }
    if(a.type === 'move' && lifted && !a.moved){
      if(a.hands) clock.colour = (clock.colour + 1) % CLOCK_COLOURS.length;
      else { const [x, z] = onWater(e.clientX, e.clientY); if(pondR(x, z) < 0.93) Pond.feed(x, z); kick(); } }      // the water under the face still feeds
    release();
  };
  canvas.addEventListener('pointerup', e => end(e, true), true); canvas.addEventListener('pointercancel', e => end(e, false), true);
  // a trackpad pinch (or Ctrl + wheel) on a computer
  canvas.addEventListener('wheel', e => { if(!e.ctrlKey || !clock.open) return; e.preventDefault(); e.stopImmediatePropagation(); resize(clock.size*Math.exp(-e.deltaY*0.01)); release(); }, { passive: false, capture: true });
  document.addEventListener('gesturestart', e => e.preventDefault());      // keep iPhone from zooming the page instead
  clockButton.addEventListener('click', () => setOpen(true));
}
