const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();for(const [w,h] of [[390,844],[1180,820]]){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{let c=1000;window.__step=()=>{c+=50};performance.now=()=>c;window.requestAnimationFrame=()=>0;window.setTimeout=()=>0;});
await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../index.html')).href);
console.log(w,await p.evaluate(()=>{gl.drawArrays=()=>{};const out=[];for(const [x,z] of [[0,-PB*.85],[PA*.85,0],[0,PB*.85]]){Pond.feed(x,z);for(let k=0;k<600;k++){__step();render();}out.push(Pond._food.length);}return out.join()}),errs);await p.close();}
await b.close()})();
