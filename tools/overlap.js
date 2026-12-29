const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const off of [false]) for(const [name,w,h] of [['phone',390,844],['wide',1180,820]]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{let c=1000;window.__step=()=>{c+=50};performance.now=()=>c;let s=7;Math.random=()=>(s=s*16807%2147483647)/2147483647;window.requestAnimationFrame=()=>0;window.setTimeout=()=>0;});
await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../index.html')).href);
const r=await p.evaluate(off=>{ const real=apart; let last;
 // draw nothing: only the movement matters here
 gl.drawArrays=()=>{}; fishMesh=(n,m)=>{ last[n]=m; return {solid:[],eyes:[],lips:[],thin:[],depth:m.depth,n,fin:[1,1,1]}; };
 if(off) apart=()=>{};
 const out={calm:[0,0,0],feed:[0,0,0]}; let jump=0, prev=null, eaten=[];
 for(let k=0;k<1600;k++){ __step(); last=[]; if(k%800===400) Pond.feed((Math.random()-0.5)*HW*.8,(Math.random()-0.5)*HH*.8); render();
   const P=last.map((m,n)=>BODY.map(([q,wd])=>{const L=FISH[n].len*1.15,a=m.path(q*L);return[a[0],-m.depth,a[1],wd*L*.128]}));
   const ph=(k%800>=400&&k%800<640)?'feed':'calm'; let deep=0,any=0;
   for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){let w=0;for(const a of P[i])for(const c of P[j]){const d=Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]);w=Math.max(w,(a[3]+c[3]-d)/(a[3]+c[3]));}
     if(w>0.25)any++; if(w>0.5)deep++;}
   out[ph][0]+=any; out[ph][1]+=deep; out[ph][2]++;
   const hd=P.map(a=>a[0]); if(prev) hd.forEach((q,n)=>jump=Math.max(jump,Math.hypot(q[0]-prev[n][0],q[2]-prev[n][2]))); prev=hd;
   if(k%800===799) eaten.push(Pond._food.length); }
 for(const k in out) out[k]={touching:(out[k][0]/out[k][2]).toFixed(3),through:(out[k][1]/out[k][2]).toFixed(3)};
 return {...out,maxHeadStep:jump.toFixed(1),foodLeft:eaten}; },off);
console.log(off?'before':'after ',name,JSON.stringify(r),errs.slice(0,3));await p.close();}
await b.close()})();
