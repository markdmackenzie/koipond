/* ---------- tea garden music: made on the spot with Web Audio, never the same twice ---------- */
// The styles on offer (a menu may come later). `flute` holds the notes the flute may play in each place.
const STYLES = {
  traditional: { name: 'traditional tuning', scale: [50,52,53,57,58,62,64,65,69,70,74], flute: [[65,69,70], [62,65,69], [65,69,70,74]], rest: [9, 14] },     // D hirajoshi
  melody: { name: 'shaped melody', scale: [50,52,55,57,59,62,64,67,69,71,74], flute: [[67,69,71], [62,67,69], [67,69,71,74]], rest: [8, 11],          // D yo
    // question and answer, as places in the scale
    tunes: [[[5,7,8,7], [8,7,6,5]], [[8,9,10,8], [7,8,6,5]], [[3,5,6,7], [8,6,7,5]], [[10,9,8], [9,7,8]], [[7,8,7,5], [6,5,3]],
      [[5,6,8], [7,6,5]], [[8,7,8,10], [9,8,7,5]], [[3,6,5,7], [8,7,5]], [[9,10,9,7], [8,6,5]], [[5,8,7,6], [7,5,3]], [[7,9,8], [6,7,5]], [[10,8,7,8], [7,6,8]]] }
};
function Music(ac, style = STYLES.melody, seedless = Math.random){
  const rnd = (a, b) => a + seedless()*(b - a), pick = a => a[Math.floor(seedless()*a.length)];
  const hz = m => 440*Math.pow(2, (m - 69)/12), sr = ac.sampleRate;
  const S = style.scale;
  const node = (n, o) => { for(const k in o){ if(n[k] instanceof AudioParam) n[k].value = o[k]; else n[k] = o[k]; } return n; };
  const gain = (v, to) => { const g = node(ac.createGain(), { gain: v }); if(to) g.connect(to); return g; };
  const out = gain(1, gain(0.85, ac.destination));
  // halls: a short one for the water, a long hazy one for the faint echo of the music
  function hall(secs, decay, smooth, fadeIn){
    const n = Math.floor(sr*secs), b = ac.createBuffer(2, n, sr), k = Math.max(1, Math.round(smooth*sr/44100));
    for(let c = 0; c < 2; c++){ const d = b.getChannelData(c), raw = new Float32Array(n); let sum = 0, power = 0;
      for(let i = 0; i < n; i++) raw[i] = (seedless()*2 - 1)*Math.exp(-i/sr*decay);
      for(let i = 0; i < n; i++){ sum += raw[i] - (i >= k ? raw[i - k] : 0); d[i] = sum/k*(fadeIn ? Math.min(1, i/sr/fadeIn) : 1); power += d[i]*d[i]; }
      for(let i = 0; i < n; i++) d[i] /= Math.sqrt(power); }
    const v = ac.createConvolver(); v.normalize = false; v.buffer = b; return v;
  }
  const music = gain(1, out), water = gain(0.8, out);
  const wet = hall(2.8, 2.4, 6); water.connect(gain(0.5, wet)); wet.connect(out);
  const far = hall(7, 0.85, 14, 0.12), echo = gain(0.094, out);     // very faint, far away
  music.connect(far); far.connect(gain(0.45, echo));
  const tap = node(ac.createDelay(1), { delayTime: 0.83 }), soft = node(ac.createBiquadFilter(), { type: 'lowpass', frequency: 2200 });
  music.connect(tap); tap.connect(soft); soft.connect(gain(0.6, tap)); soft.connect(gain(0.35, echo)); soft.connect(far);
  const panned = (to, pan) => { if(!ac.createStereoPanner) return to; const p = node(ac.createStereoPanner(), { pan: pan*2 - 1 }); p.connect(to); return p; };

  const strings = {};
  const body = gain(1, music);
  { const eq = [[220, 1.2, 4], [520, 2, 3], [2600, 0.9, 5]].map(([f, q, g]) => node(ac.createBiquadFilter(), { type: 'peaking', frequency: f, Q: q, gain: g }));
    eq[0].connect(eq[1]); eq[1].connect(eq[2]); eq[2].connect(body); body.input = eq[0]; }
  function string(m){
    if(strings[m]) return strings[m];
    const P = sr/hz(m), p = Math.floor(P - 0.3), fr = P - p + 0.2, c = (1 - fr)/(1 + fr), n = Math.floor(sr*6), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0);
    const raw = Array.from({ length: p }, () => seedless()*2 - 1), at = Math.max(1, Math.round(p*0.13));     // plucked near the bridge
    const s = raw.map((v, i) => v - raw[(i + p - at) % p]), loss = Math.pow(0.001, 1/(hz(m)*(m < 58 ? 6 : 4.5)));
    let x1 = 0, y1 = 0;
    for(let i = 0; i < n; i++){ const j = i % p, v = s[j]; d[i] = v*0.55;
      const low = (0.8*v + 0.2*s[(j + 1) % p])*loss, y = c*low + x1 - c*y1; x1 = low; y1 = y; s[j] = y; }   // all-pass keeps it in tune
    for(let i = 0; i < 40; i++) d[i] *= i/40;
    for(let i = 0, k = Math.floor(sr*0.012); i < k; i++) d[i] += (seedless()*2 - 1)*0.35*Math.exp(-i/k*5);     // the finger pick
    for(let i = 0, f = sr >> 1; i < f; i++) d[n - 1 - i] *= i/f;
    return strings[m] = b;
  }
  function pluck(m, t, g, pan, to = body, bend = 0){
    const s = ac.createBufferSource(); s.buffer = string(m); s.connect(gain(g, panned(to.input || to, pan)));
    if(bend){ const r = Math.pow(2, Math.abs(bend)/12), a = bend > 0 ? 1 : r, z = bend > 0 ? r : 1;
      s.playbackRate.setValueAtTime(a, t); s.playbackRate.setValueAtTime(a, t + 0.35); s.playbackRate.linearRampToValueAtTime(z, t + 0.65); }
    s.start(t); }

  const wave = ac.createPeriodicWave(new Float32Array(4), new Float32Array([0, 1, 0.22, 0.08]));
  const hiss = ac.createBuffer(1, sr*2, sr); { const d = hiss.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = seedless()*2 - 1; }
  function flute(m, t, dur, g){                                // breathy bamboo flute, fading in and out
    const f = hz(m), env = gain(0, panned(music, 0.65)), o = ac.createOscillator(), end = t + dur;
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(g, t + dur*0.4); env.gain.setValueAtTime(g, t + dur*0.55); env.gain.linearRampToValueAtTime(0, end);
    o.setPeriodicWave(wave); o.frequency.setValueAtTime(f*0.975, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.4);
    const vib = ac.createOscillator(), depth = gain(0, o.frequency); vib.frequency.value = 4.6;
    depth.gain.setValueAtTime(0, t + 0.8); depth.gain.linearRampToValueAtTime(f*0.006, t + 2); vib.connect(depth);
    const air = ac.createBufferSource(), band = node(ac.createBiquadFilter(), { type: 'bandpass', frequency: f*2, Q: 3 });
    air.buffer = hiss; air.loop = true; air.connect(band); band.connect(gain(0.45, env));
    o.connect(env); for(const s of [o, vib, air]){ s.start(t); s.stop(end + 0.05); }
  }
  function tone(to, t, f, peak, decay, rise, attack){          // one dying sine: drops and bells
    const o = ac.createOscillator(), env = gain(0, to), dur = 6/decay;
    o.frequency.setValueAtTime(f, t); if(rise) o.frequency.linearRampToValueAtTime(f*(1 + rise*0.5), t + 0.25);
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(peak, t + attack); env.gain.setTargetAtTime(0, t + attack, 1/decay);
    o.connect(env); o.start(t); o.stop(t + dur + attack);
  }
  function bell(m, t){ const to = panned(music, rnd(0.3, 0.7)); for(const [r, a, d] of [[1, 1, 0.7], [2.76, 0.4, 1.4], [5.4, 0.15, 2.5]]) tone(to, t, hz(m)*r, 0.11*a, d, 0, 0.005); }
  const drop = (t, f, g, decay, rise, pan) => tone(panned(water, pan), t, f, g, decay, rise, 0.003);

  // feeding: a light rippling koto figure that swells while there is food and ebbs away after
  const swell = gain(0, music);
  let fed = false, nextRipple = 0, step = 0, level = 0, levelAt = 0;
  function stir(on, now = ac.currentTime){
    if(on !== fed){ fed = on; swell.gain.setTargetAtTime(on ? 1 : 0, now, on ? 0.6 : 1.8);
      if(on){ if(level < 0.2){ step = 0; nextRipple = now + 0.1; flute(pick(style.flute[0].slice(1)), now + 0.6, 6, 0.08); } } }
    level += ((fed ? 1 : 0) - level)*(1 - Math.exp(-Math.max(0, now - levelAt)/(fed ? 0.6 : 1.8))); levelAt = now;
    if(!fed && level < 0.08) return;
    if(nextRipple < now) nextRipple = now;
    while(nextRipple < now + 0.45){
      const up = [5,7,8,10,8,9,7,8,5,7,6,8], i = up[step % up.length];
      pluck(S[i], nextRipple, rnd(0.2, 0.3), 0.5 + 0.25*Math.sin(step*0.7), swell);
      if(step % 8 === 0) pluck(S[0], nextRipple, 0.3, 0.45, swell);
      if(seedless() < 0.3) drop(nextRipple + rnd(0.05, 0.3), rnd(700, 1600), 0.06*level, rnd(35, 55), rnd(3, 7), rnd(0.2, 0.8));
      step++; nextRipple += (fed ? 0.36 : 0.36 + 0.4*(1 - level)) + rnd(-0.02, 0.04);    // slows as it settles
    }
  }
  // a thrashing tail: a soft slap of water, a low thud and a few drops falling back
  let lastSplash = -1;
  function splash(at, power, pan){
    const t = Math.max(ac.currentTime, at); if(Math.abs(t - lastSplash) < 0.1) return; lastSplash = t;
    const to = panned(water, pan), len = 0.1 + 0.22*power*rnd(0.8, 1.2);
    const n = ac.createBufferSource(), band = node(ac.createBiquadFilter(), { type: 'bandpass', Q: 0.8 }), env = gain(0, to);
    n.buffer = hiss; band.frequency.setValueAtTime(rnd(1700, 2600), t); band.frequency.exponentialRampToValueAtTime(rnd(600, 900), t + len);
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(0.11*power, t + 0.012); env.gain.setTargetAtTime(0, t + 0.012, len/3);
    n.connect(band); band.connect(env); n.start(t, rnd(0, 1.2)); n.stop(t + len*2.5);
    tone(to, t + 0.02, rnd(240, 420), 0.09*power, 22, 2.5, 0.006);
    for(let i = Math.round(rnd(1, 2 + 3*power)); i > 0; i--) tone(to, t + rnd(0.08, 0.4), rnd(900, 2200), rnd(0.015, 0.035)*power, rnd(45, 70), rnd(3, 7), 0.003);
  }
  // a frog going in: one round, gentle plop, the bubble closing over it, two drops after
  function plop(pan){
    const t = ac.currentTime + 0.02, to = panned(water, pan), f = rnd(170, 230);
    tone(to, t, f*1.5, 0.08, 40, 0, 0.004);
    tone(to, t + 0.03, f, 0.24, 14, 9, 0.012);
    for(const [d, a] of [[0.22, 0.03], [0.34, 0.018]]) tone(to, t + d + rnd(0, 0.05), rnd(800, 1400), a, 55, 5, 0.003);
  }
  let theme = null, told = 0, last = null;
  let nextPhrase, nextDrop, nextPlunk, sinceLong = 0, longAfter = 3;
  function phrase(t){
    let notes;
    if(style.tunes){                                          // written phrases that answer each other
      if(!theme){ let next; do next = pick(style.tunes); while(next === last); theme = last = next; told = 0; }
      notes = theme[told % 2].slice();
      if(told >= 2 && seedless() < 0.6) notes.splice(1, 0, Math.min(10, notes[0] + 1));      // the second time round, a little ornament
      if(++told === 4) theme = null;
    } else {                                                  // notes by chance, a step or two at a time
      let i = pick([3, 5, 5, 7, 8, 9]); const n = pick([2, 3, 3, 4, 4]); notes = [i];
      while(notes.length < n){ i = Math.max(2, Math.min(10, i + pick([-2, -1, -1, 1, 1, 2]))); notes.push(i); }
      if(n > 2) notes[n - 1] = [3, 5, 8, 10].reduce((a, b) => Math.abs(b - i) < Math.abs(a - i) ? b : a);   // come to rest on D or A
    }
    const len = notes.length;
    pluck(S[notes[0]] - 12, t, 0.5, 0.4);
    let x = t + 0.05;
    notes.forEach((n, k) => { if(k) x += 1.45 + rnd(-0.15, 0.3);
      if(k === notes.length - 1 && seedless() < 0.45){ for(let r = 0, w = 0; r < 9; r++){ pluck(S[n], x + w, 0.22 + 0.2*Math.sin(Math.PI*r/9), 0.55); w += 0.13 - r*0.005; } }      // tremolo
      else pluck(S[n], x, 0.55, 0.3 + 0.08*k, body, k && seedless() < 0.4 ? (seedless() < 0.6 ? 2 : -2) : 0);      // a pressed string: the note bends
    });
    // the rest before the strings return: usually 9-14 s, now and then up to 20
    const long = ++sinceLong >= longAfter, rest = long ? rnd(16.5, 20) : rnd(...style.rest);
    if(long){ sinceLong = 0; longAfter = pick([3, 4, 4, 5, 6]);
      const d = rnd(8, 10), at = x + rnd(4, 6); flute(pick(style.flute[0]), at, d, 0.1);
      if(seedless() < 0.4) flute(pick(style.flute[1]), at + d - 3, 6, 0.07); }
    else if(seedless() < 0.3) flute(pick(style.flute[2]), x + rnd(1, 3), rnd(5.5, 7), 0.09);
    if(seedless() < 0.12) bell(pick([81, 86]), x + rest*rnd(0.5, 0.8));
    return x + rest;
  }
  return {
    out, stir, splash, plop,
    /** queue everything that begins before `until` */
    schedule(until){
      if(nextPhrase === undefined){ const t = ac.currentTime; nextPhrase = t + 1.5; nextDrop = t + 0.6; nextPlunk = t + rnd(9, 15); }
      while(nextPhrase < until) nextPhrase = phrase(nextPhrase);
      while(nextDrop < until){ drop(nextDrop, rnd(600, 1300), rnd(0.07, 0.13), rnd(30, 50), rnd(3, 6), rnd(0.25, 0.75));
        if(seedless() < 0.2) drop(nextDrop + rnd(0.18, 0.3), rnd(800, 1500), 0.05, 45, 5, 0.5);
        nextDrop += rnd(1.4, 3.8); }
      while(nextPlunk < until){ drop(nextPlunk, rnd(320, 480), 0.12, 16, 2.2, rnd(0.25, 0.75)); nextPlunk += rnd(18, 30); }
    }
  };
}

{ // the little speaker button; sound starts only when asked
  const button = document.getElementById('sound'), AC = window.AudioContext || window.webkitAudioContext;
  const style = Math.random() < 0.5 ? STYLES.traditional : STYLES.melody;      // one or the other, each time the page loads
  document.getElementById('build').textContent += ' · ' + style.name;
  let ac = null, tune = null, on = false, timer = 0, stirring = 0, stopping = 0;
  const feed = () => tune.schedule(ac.currentTime + 2.5);
  // iPhone: a page's sound is muted by the Ring/Silent switch unless it says it is meant to be heard, like a music player
  const session = type => { if(navigator.audioSession) try{ navigator.audioSession.type = type; }catch(e){} };
  // ...and for iPhones where saying so is not enough: a silent sound looping in an ordinary <audio> player
  // moves the whole page over to the media channel, which the switch leaves alone. It must start from the tap itself.
  let hush = null;
  function silence(){ const n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), word = (at, w) => { for(let i = 0; i < 4; i++) b[at + i] = w.charCodeAt(i); };
    word(0, 'RIFF'); v.setUint32(4, 36 + n, true); word(8, 'WAVE'); word(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); word(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
    const a = document.createElement('audio'); a.src = 'data:audio/wav;base64,' + btoa(String.fromCharCode.apply(null, b)); a.loop = true; a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); return a; }
  function play(){ clearTimeout(stopping); session('playback'); if(!hush) hush = silence(); const p = hush.play(); if(p) p.catch(() => {}); ac.resume(); clearInterval(timer); feed(); timer = setInterval(feed, 500);
    clearInterval(stirring); stirring = setInterval(() => tune.stir(!!(Pond._food || []).length), 150);
    const g = tune.out.gain; g.cancelScheduledValues(ac.currentTime); g.setValueAtTime(g.value, ac.currentTime); g.linearRampToValueAtTime(1, ac.currentTime + 0.8); }
  function pause(){ clearInterval(timer); clearInterval(stirring); const g = tune.out.gain; g.cancelScheduledValues(ac.currentTime); g.setValueAtTime(g.value, ac.currentTime); g.linearRampToValueAtTime(0, ac.currentTime + 0.5);
    stopping = setTimeout(() => { ac.suspend(); hush.pause(); session('auto'); }, 600); }
  // hear the fish thrashing (not their gulps), at the moment the water is drawn, and each frog going in
  const thrown = Pond.splash, heard = () => on && tune && !document.hidden, across = x => Math.max(0.15, Math.min(0.85, 0.5 + x/(HW*2.4)));
  Pond.splash = function(x, y, dir, at, power, thrash){ thrown.apply(this, arguments);
    if(thrash && heard()) tune.splash(ac.currentTime + Math.max(0, at - performance.now()/1000), power, across(x)); };
  Pond.plop = x => { if(heard()) tune.plop(across(x)); };
  Pond.hop = x => { if(heard()) tune.splash(ac.currentTime, 0.5, across(x)); };      // a little splash as a frog leaves the water for its pad
  if(!AC) button.hidden = true;
  button.addEventListener('click', () => {
    on = !on; button.setAttribute('aria-pressed', on);
    if(on){ if(!ac){ ac = new AC(); tune = Music(ac, style); tune.out.gain.value = 0; } play(); } else pause();
  });
  document.addEventListener('visibilitychange', () => { if(!ac || !on) return; if(document.hidden){ clearInterval(timer); clearInterval(stirring); ac.suspend(); hush.pause(); } else play(); });
}
