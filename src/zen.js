/* ---------- the Zen clock, from Sky Clock 10.39 (face 'pure'): two soft white hands and a dot, lying on the water ---------- */
const dialCanvas = document.getElementById('clock'), dialG = dialCanvas.getContext('2d');
function drawClock(){
  if(!cam) return;
  const w = Math.round(W*dpr), h = Math.round(H*dpr);
  if(dialCanvas.width !== w || dialCanvas.height !== h){ dialCanvas.width = w; dialCanvas.height = h; }
  const g = dialG, m = cam.vp; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const k = 0.92*Math.min(PA, PB)/1.3/100;                      // dial units (radius 100) to pond units
  const on = (x, z) => { x *= k; z *= k; const d = m[3]*x + m[11]*z + m[15];      // a point of the dial, seen on screen
    return [((m[0]*x + m[8]*z + m[12])/d + 1)*W/2, (1 - (m[1]*x + m[9]*z + m[13])/d)*H/2]; };
  const arc = (x, z, r, from, sweep, n) => { for(let i = 0; i <= n; i++){ const t = from + sweep*i/n; const [px, py] = on(x + Math.cos(t)*r, z + Math.sin(t)*r); if(i || sweep < 6) g.lineTo(px, py); else g.moveTo(px, py); } };
  const now = new Date(), sec = now.getSeconds() + now.getMilliseconds()/1000, min = now.getMinutes() + sec/60, hr = (now.getHours() % 12) + min/60;
  const ang = d => (d - 90)*Math.PI/180, white = '#ffffff', edge = 'rgba(70,76,88,0.5)';
  // only a hairline round the whole, to give it some structure (the dot circles just inside)
  g.beginPath(); arc(0, 0, 99, 0, Math.PI*2, 120); g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = Math.max(0.75, Math.abs(on(0.5, 0)[0] - on(0, 0)[0])); g.stroke();
  g.lineWidth = 1; g.lineJoin = 'round';
  { const t = ang(sec*6); g.beginPath(); arc(Math.cos(t)*94, Math.sin(t)*94, 2.8, 0, Math.PI*2, 24); g.strokeStyle = edge; g.stroke(); g.fillStyle = white; g.fill(); }
  // both hands as one shape: the edges are stroked first and the fill covers all but what runs round the outside
  g.beginPath();
  for(const [a, len, wd] of [[hr*30, 50, 8], [min*6, 84, 3.6]]){ const t = ang(a), r = wd/2, q = t + Math.PI/2;
    const [px, py] = on(Math.cos(q)*r, Math.sin(q)*r); g.moveTo(px, py); arc(0, 0, r, q, Math.PI, 14); arc(Math.cos(t)*len, Math.sin(t)*len, r, q + Math.PI, Math.PI, 14); g.closePath(); }
  g.strokeStyle = edge; g.stroke(); g.fillStyle = white; g.fill();
}
