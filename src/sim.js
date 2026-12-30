/** a tile of the net of light that moving water throws (made once; it repeats without a seam) */
      tile(){ if(this._tile) return this._tile; const N = 192, c = document.createElement('canvas'); c.width = c.height = N;
        const q = c.getContext('2d'), im = q.createImageData(N, N), F = 2*Math.PI/N; let z = 11; const rnd = ()=> (z = (z*16807) % 2147483647)/2147483647;
        const pts = []; for(let i = 0; i < 5; i++) for(let j = 0; j < 5; j++) pts.push([(i + 0.15 + 0.7*rnd())*N/5, (j + 0.15 + 0.7*rnd())*N/5]);
        for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){ const u = x + 6*Math.sin(y*F*3) + 3*Math.sin((x + y)*F*5), v = y + 6*Math.sin(x*F*2) + 3*Math.sin((x - y)*F*4);
          let d1 = 1e9, d2 = 1e9; for(const [px, py] of pts){ let dx = Math.abs(u - px) % N, dy = Math.abs(v - py) % N; if(dx > N/2) dx = N - dx; if(dy > N/2) dy = N - dy;
            const d = Math.hypot(dx, dy); if(d < d1){ d2 = d1; d1 = d; } else if(d < d2) d2 = d; }
          const o = (y*N + x)*4; im.data[o] = 214; im.data[o+1] = 242; im.data[o+2] = 250; im.data[o+3] = 255*Math.pow(Math.max(0, 1 - (d2 - d1)/13), 2.4); }
        q.putImageData(im, 0, 0); return this._tile = c; },
      /** 10.33: a tap on the pond sprinkles flakes (x, y in dial units); each koi has a couple of its own, so every one comes up to eat */
      feed(x, y){ const now = performance.now()/1000, [fx, fy] = inPool(x, y, 24); x = fx; y = fy;
        // with a big pond not every koi hears: the 22 nearest come, the rest carry on
        const far = i => { const o = OFF[i], h = o.head; return h ? Math.hypot(h[0] + o.x - x, h[2] + o.z - y) : 0; };
        const who = FISH.map((f, i) => i).sort((a, b) => far(a) - far(b)).slice(0, 22);
        const food = this._food || (this._food = []);
        const spin = Math.random()*Math.PI*2;
        this._piles = (this._piles || 0) + 1;
        for(const own of [...who, ...who, ...who.filter(i => FISH[i].len >= 24)]){      // (two each for the little ones, three for the rest)
          const u = spin + who.indexOf(own)/who.length*Math.PI*2 + (Math.random() - 0.5)*0.9, d = 7 + Math.random()*9;
          food.push({ x: x + Math.cos(u)*d, y: y + Math.sin(u)*d, own, pile: this._piles, born: now, r: 0.8 + Math.random()*0.7, c: Math.random() < 0.5 ? '#d8a65a' : '#b5763a', ph: Math.random()*7 }); }
        // up to six helpings lie on the water at once; a seventh sweeps away the oldest
        for(let i = food.length - 1; i >= 0; i--) if(food[i].pile <= this._piles - 6) food.splice(i, 1);
        (this._rings || (this._rings = [])).push({ x, y, t: now, s: 1 }); },
      /** where koi i swims this frame. Undisturbed it is simply its route. While feeding, its head steers and its body is a
          chain of joints drawn after it, each able to bend only so far, so it can never fold or come apart.
          up: 0 down in the water → 1 at the surface; gape: how far the mouth is open. route(d): d units back from the nose */
      swim(i, route, len, vr, now, dt){ const sims = this._sim || (this._sim = {}), N = 24; let s = sims[i];
        const mine = (this._food || []).filter(f => f.own === i && now - f.born > [0.5, 1.1, 0.7, 1.4, 0.15, 0.3, 0.9, 0.6, 1.2][i % 9]), small = FISH[i].len < 24, o = OFF[i];
        const chase = this.chase && this.chase.who === i ? this.chase : null, flee = this.chase && this.chase.long && this.chase.of === i ? this.chase : null;
        if(!s){ if(!mine.length && !chase && !flee) return { path: route, up: 0, gape: 0 };
          const pts = []; for(let j = 0; j <= N; j++) pts.push(route(j*len*1.3/N));
          const a = route(1.5); s = sims[i] = { p: pts, h: Math.atan2(pts[0][1] - a[1], pts[0][0] - a[0]), sp: Math.max(5, vr), rest: 0, gulp: -9, up: 0, gape: 0, w: 0 }; }
        let [x, y] = s.p[0];
        const H = route(0), a = route(1.5), th = Math.atan2(H[1] - a[1], H[0] - a[0]), wrap = v => Math.atan2(Math.sin(v), Math.cos(v)),
          vmax = [22, 19, 21, 18, 28, 23, 25, 22, 24][i % 9];
        let goal, speed, near = 99;
        if(mine.length){ s.w = 0; s.idle = 0;
          let best = mine[0]; for(const f of mine){ const e = Math.hypot(f.x - x - o.x, f.y - y - o.z); if(e < near){ near = e; best = f; } }
          goal = [best.x - o.x, best.y - o.z]; speed = Math.min(vmax*(near > 90 ? 1.7 : 1), 6 + near);   // hurries when the food is far off
          if(near < 5 && now > s.rest){ this._food.splice(this._food.indexOf(best), 1); s.rest = now + 0.9; s.gulp = now; this.splash(best.x, best.y, s.h + (Math.random() - 0.5)*2.4, now, small ? 0.25 : 0.45); } }
        else if(flee){ s.w = 0; s.idle = 0; goal = flee.goal ? [flee.goal[0] - o.x, flee.goal[1] - o.z] : [x + Math.cos(s.h)*50, y + Math.sin(s.h)*50];
          const u = ((now - flee.began) % 1.9)/0.35; speed = 16 + 62*u*Math.exp(1 - u); }      // a spurt, then a glide, over and over
        else if(chase){ s.w = 0; s.idle = 0; goal = [chase.at[0] - o.x, chase.at[1] - o.z];      // after the other one's tail
          speed = Math.min(vmax*2.4, 14 + 1.5*Math.hypot(goal[0] - x, goal[1] - y)); }
        else { const gap = Math.hypot(H[0] - x, H[1] - y), along = (H[0] - x)*Math.cos(th) + (H[1] - y)*Math.sin(th);
          goal = route(-12); speed = Math.max(vr*0.45, Math.min(16, gap > 22 ? vmax : vr + along*0.8 + 0.3*gap));
          s.idle = (s.idle || 0) + dt;
          if(s.w || s.idle > 20 || (gap < 6 && Math.abs(wrap(th - s.h)) < 0.6 && s.up < 0.08)) s.w += dt/2.5;      // on course again: melt into the route
          if(s.w >= 1){ delete sims[i]; return { path: route, up: 0, gape: 0 }; } }
              // near the rim: turn back
        const most = (near < 14 || chase ? 4.5 : flee ? 3.6 : 2.8)*dt, turn = Math.max(-most, Math.min(most, wrap(Math.atan2(goal[1] - y, goal[0] - x) - s.h)));
        s.h += turn;
        s.sp += (speed - s.sp)*Math.min(1, (flee ? 9 : 2.5)*dt); x += Math.cos(s.h)*s.sp*dt; y += Math.sin(s.h)*s.sp*dt;
        // up to the surface near its food, and back down afterwards; the mouth opens as it closes in, then chews
        const top = (mine.length && near < 26) || now - s.gulp < 1.3 ? 1 : 0; s.up += (top - s.up)*Math.min(1, 2.6*dt);
        const chew = now - s.gulp, open = chew < 0.9 ? Math.abs(Math.cos(chew*7.5)) : mine.length ? clamp01((18 - near)/10) : 0;
        s.gape += (open*s.up - s.gape)*Math.min(1, 14*dt);
        { const R2 = this._rings || (this._rings = []), size = small ? 0.4 : 1, [hx, hy] = s.p[0], out2 = s.up > 0.55;
          if(out2 !== !!s.out){ s.out = out2; const m = s.p[out2 ? 2 : 6]; R2.push({ x: m[0] + o.x, y: m[1] + o.z, t: now, s: 0.85*size }, { x: hx + o.x, y: hy + o.z, t: now + 0.18, s: 0.55*size }); s.stir = now + 0.4; }
          else if(out2 && !small && now > (s.stir || 0)){ s.stir = now + 0.8 + Math.random()*0.8; const m = s.p[Math.floor(Math.random()*12)]; R2.push({ x: m[0] + o.x, y: m[1] + o.z, t: now, s: (0.55 + Math.random()*0.4)*size }); } }
        const ds = len*(1 + 0.24*s.up)*1.3/N, fence = (px, py, over) => { const R = 3*Math.max(HW, HH) + over; return [Math.max(-R, Math.min(R, px)), Math.max(-R, Math.min(R, py))]; };
        s.p[0] = fence(x, y, 0);
        for(let j = 1, dir = s.h + Math.PI; j <= N; j++){ const q = s.p[j - 1];
          dir += Math.max(-0.17, Math.min(0.17, wrap(Math.atan2(s.p[j][1] - q[1], s.p[j][0] - q[0]) - dir)));
          s.p[j] = fence(q[0] + Math.cos(dir)*ds, q[1] + Math.sin(dir)*ds, 4); }      // the tail slides along the rim, fins inside it
        // a sudden movement — a sharp turn, or now and then a swipe of the tail — throws water, once, where the tail is
        const sharp = dt > 0 && Math.abs(turn)/dt > 2.6, onset = sharp && !s.sharp; s.sharp = sharp;
        if(s.up > 0.55 && (mine.length || chew < 1.2) && now > (s.cool || 0) && (small || now - (this._last_splash || 0) > 0.28) && (onset || now > (s.next || 0))){
          const side = turn > 0 ? -1 : turn < 0 ? 1 : Math.random() < 0.5 ? 1 : -1, q = s.p[N - 2], r = s.p[N - 5];
          s.flick = now; s.side = side; s.cool = now + 0.9; s.next = now + 1.2 + Math.random()*1.8; if(!small) this._last_splash = now;
          this.splash(q[0] + o.x, q[1] + o.z, Math.atan2(q[1] - r[1], q[0] - r[0]) + side*Math.PI/2, now + 0.1, small ? 0.4 : 0.75 + Math.random()*0.35, true); }      // (a little one only spatters)
        const chain = s.p, e = s.w*s.w*(3 - 2*s.w);
        return { up: s.up, gape: s.gape, path: d => { const u = d/ds, j = Math.max(0, Math.min(N - 1, Math.floor(u))), f = u - j, m = chain[j], n = chain[j + 1];
          let px = m[0] + (n[0] - m[0])*f, py = m[1] + (n[1] - m[1])*f;
          const f2 = now - (s.flick === undefined ? -9 : s.flick);
          if(f2 < 0.45){ const L2 = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1, sw = s.side*7*(len/44)*Math.sin(Math.PI*2*f2/0.45)*Math.pow(Math.min(1, u/N), 2.2);
            px -= (n[1] - m[1])/L2*sw; py += (n[0] - m[0])/L2*sw; }
          if(e){ const r = route(d); px += (r[0] - px)*e; py += (r[1] - py)*e; }
          return [px, py]; } }; },
      /** one splash: water thrown from a point toward dir — a ragged sheet that fans out and breaks up, and slender drops
          that outrun it (near the edge a few clear the rim). at: when it happens */
      splash(x, y, dir, at, power){ const list = this._splash || (this._splash = []), rnd = Math.random;
        if(power > 0.6){ list.push({ x, y, dir, wash: true, t: at, life: 0.55, r: (10 + rnd()*5)*power });      // the churned patch
          for(let i = 0, m = 9 + Math.floor(rnd()*4); i < m; i++){ const u = dir + ((i + rnd())/m - 0.5)*2.1;      // ropes of water flung out
            list.push({ x, y, u, far: (11 + rnd()*18)*power, bend: (rnd() - 0.5)*7, t: at + rnd()*0.05, life: 0.38 + rnd()*0.26, r: 0.55 + rnd()*0.95 }); }
          (this._rings || (this._rings = [])).push({ x, y, t: at, s: 0.9*power }); }
        const n = Math.round((11 + rnd()*9)*power), out = Math.hypot(x, y);
        for(let i = 0; i < n; i++){ const u = dir + (rnd() - 0.5)*1.5, v = (16 + rnd()*34)*power;
          list.push({ x, y, vx: Math.cos(u)*v, vy: Math.sin(u)*v, t: at + rnd()*0.07, life: 0.3 + rnd()*0.38, r: 0.28 + rnd()*0.55, land: rnd() < 0.3 }); }      // (land: it comes down and rings the water)
        if(false) for(let i = 0; i < 3; i++){ const u = Math.atan2(y, x) + (rnd() - 0.5)*0.8, life = 0.55 + rnd()*0.3, v = (97 - out + 2 + rnd()*15)/life;
          list.push({ x, y, vx: Math.cos(u)*v, vy: Math.sin(u)*v, t: at, life, r: 0.4 + rnd()*0.55 }); } },
      /** the flakes on the water, and the little rings where they land or are taken */
      flakes(now){ this._food = (this._food || []).filter(f => now - f.born < 24);
        for(const f of this._food){ const age = now - f.born, land = Math.min(1, age/0.25), r = f.r*(1.9 - 0.9*land)*k,
            x = cx + (f.x + 0.5*Math.sin(now*1.3 + f.ph))*k, y = cy + (f.y + 0.5*Math.cos(now*1.1 + f.ph))*k;
          g.fillStyle = col(f.c, land*Math.min(1, (24 - age)/2)); g.beginPath(); g.ellipse(x, y, r, r*0.7, f.ph, 0, Math.PI*2); g.fill(); }
        for(const d of this._splash || []) if(d.land && now - d.t >= d.life){ d.land = false; const x = d.x + d.vx*d.life, y = d.y + d.vy*d.life;
          (this._rings || (this._rings = [])).push({ x, y, t: now, s: 0.22 + d.r*0.25 }); }
        this._rings = (this._rings || []).filter(o => now - o.t < 2).slice(-70);
        g.save();
        for(const o of this._rings){ const age = now - o.t; if(age < 0) continue;
          if(o.ph === undefined) o.ph = Math.random()*7;
          const life = 0.9 + Math.min(1.1, o.s), q = age/life; if(q >= 1) continue;
          const big = o.s > 0.4, N = big ? 30 : 14, fade = (1 - q)*(1 - q)*Math.min(1, age*9);
          for(let wave = 0; wave < (big ? 3 : 1); wave++){ const R = 1 + 24*o.s*Math.pow(q, 0.7) - wave*(2.6 + 3*q); if(R <= 0.6) continue;
            const path = dr => { g.beginPath(); for(let i = 0; i <= N; i++){ const u = i/N*Math.PI*2, w = R + dr + (big ? 0.5*q*Math.sin(u*3 + o.ph + wave) : 0);
              i ? g.lineTo(cx + (o.x + Math.cos(u)*w)*k, cy + (o.y + Math.sin(u)*w)*k) : g.moveTo(cx + (o.x + Math.cos(u)*w)*k, cy + (o.y + Math.sin(u)*w)*k); } };
            if(big){ path(-0.9); g.strokeStyle = col('#0d3947', 0.3*fade/(1 + wave*0.5)); g.lineWidth = 1.1*k; g.stroke(); }      // the trough
            path(0); g.strokeStyle = col('#dcf2f9', (big ? 0.55 : 0.34)*fade/(1 + wave*0.5)); g.lineWidth = (big ? 0.75 : 0.5)*k; g.stroke(); } }      // the crest
        g.restore(); g.save(); g.lineJoin = 'round';
        this._splash = (this._splash || []).filter(d => now - d.t < d.life);
        const WET = '#d3edf4';
        for(const d of this._splash){ const age = now - d.t; if(age < 0) continue; const q = age/d.life;
          if(d.wash){ g.save(); g.translate(cx + (d.x + Math.cos(d.dir)*d.r*0.5*q)*k, cy + (d.y + Math.sin(d.dir)*d.r*0.5*q)*k); g.rotate(d.dir);
              const R = d.r*(0.55 + 0.75*Math.sqrt(q))*k; g.scale(1, 0.72);
              const gr = g.createRadialGradient(0, 0, 0, 0, 0, R); gr.addColorStop(0, col(WET, 0.55*(1 - q))); gr.addColorStop(0.6, col(WET, 0.24*(1 - q))); gr.addColorStop(1, col(WET, 0));
              g.fillStyle = gr; g.beginPath(); g.arc(0, 0, R, 0, Math.PI*2); g.fill(); g.restore(); continue; }
          if(d.far){ const ease = v => 1 - (1 - v)*(1 - v), head = 2 + d.far*ease(q), tail = 2 + d.far*ease(Math.max(0, q - 0.45)/0.55)*0.92,
              c = Math.cos(d.u), n = Math.sin(d.u), M = 7, wide = d.r*(1 - 0.45*q), L = [], Rr = [];
            for(let i = 0; i <= M; i++){ const f = i/M, r = tail + (head - tail)*f, z = r/d.far, side = d.bend*z*z, x = d.x + c*r - n*side, y = d.y + n*r + c*side,
                w = wide*(0.12 + 0.88*f*f);
              L.push([cx + (x - n*w)*k, cy + (y + c*w)*k]); Rr.push([cx + (x + n*w)*k, cy + (y - c*w)*k]); }
            g.fillStyle = col(WET, 0.8*(1 - q*q)); g.beginPath(); g.moveTo(...L[0]); for(let i = 1; i <= M; i++) g.lineTo(...L[i]);
            const tipx = (L[M][0] + Rr[M][0])/2 + c*wide*1.6*k, tipy = (L[M][1] + Rr[M][1])/2 + n*wide*1.6*k;
            g.quadraticCurveTo(tipx, tipy, ...Rr[M]); for(let i = M - 1; i >= 0; i--) g.lineTo(...Rr[i]); g.closePath(); g.fill();
            g.strokeStyle = col('#ffffff', 0.6*(1 - q)); g.lineWidth = 0.3*k; g.beginPath(); g.moveTo(...L[M - 3]); for(let i = M - 2; i <= M; i++) g.lineTo(...L[i]); g.stroke();      // a glint
            continue; }
          // a drop in flight: a slim sliver, round end leading, drawn out behind by its speed
          const x = d.x + d.vx*age, y = d.y + d.vy*age, v = Math.hypot(d.vx, d.vy) || 1, ux = d.vx/v, uy = d.vy/v,
            w = d.r*(1 + 0.5*Math.sin(Math.PI*q)), len = Math.min(5.5, v*0.085)*(1 - 0.5*q) + w;
          g.fillStyle = col(WET, 0.88*(1 - q*q)); g.beginPath();
          g.moveTo(cx + (x - ux*len)*k, cy + (y - uy*len)*k);
          g.quadraticCurveTo(cx + (x - uy*w)*k, cy + (y + ux*w)*k, cx + (x + ux*w*0.7)*k, cy + (y + uy*w*0.7)*k);
          g.quadraticCurveTo(cx + (x + uy*w)*k, cy + (y - ux*w)*k, cx + (x - ux*len)*k, cy + (y - uy*len)*k); g.fill(); }
        g.restore(); },
      
  