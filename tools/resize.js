const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{let c=1000;window.__step=()=>{c+=50};performance.now=()=>c;window.requestAnimationFrame=()=>0;window.setTimeout=()=>0;});
await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../index.html')).href);
const run=n=>p.evaluate(n=>{const da=gl.drawArrays;gl.drawArrays=()=>{};for(let k=0;k<n;k++){__step();render();if(n>100&&FROGS.some(f=>f.state==='sit'))break;}gl.drawArrays=da;},n);
const gap=()=>p.evaluate(()=>FROGS.filter(f=>f.state==='sit').map(f=>{const d=Math.min(...PADS.map(q=>Math.hypot(q.at[0]-f.pos[0],q.at[2]-f.pos[2])-q.r));return (PADS.includes(f.pad)?'on a live leaf ':'STALE leaf ')+d.toFixed(1)}));
await run(2000);console.log('start',await gap());
for(const [w,h] of [[390,760],[390,844],[844,390],[390,844],[700,800]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(400);await run(5);console.log(w,h,await gap());}
console.log(errs);await b.close()})();
