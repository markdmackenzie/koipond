const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const [name,w,h] of [['phone',390,844],['wide',1180,820]]) for(const e of [90,30]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',er=>errs.push(er.message));
await p.addInitScript(()=>{let c=1000;window.__step=()=>{c+=50};performance.now=()=>c;let s=7;Math.random=()=>(s=s*16807%2147483647)/2147483647;window.requestAnimationFrame=()=>0;window.setTimeout=()=>0;});
await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname,'../index.html')).href);
const r=await p.evaluate(e=>{let last;gl.drawArrays=()=>{};fishMesh=(n,m)=>{last[n]=m;return{solid:[],eyes:[],lips:[],thin:[],depth:m.depth,n,fin:[1,1,1]}};
 want=elev=e; const off=FISH.map(()=>0),run=FISH.map(()=>0),longest=FISH.map(()=>0); let N=2000;
 for(let k=0;k<N;k++){__step();last=[];if(k%900===450){const [x,z]=onWater(W*(.2+.6*Math.random()),H*(.25+.6*Math.random()));Pond.feed(x,z);}render();
  last.forEach((m,n)=>{const [x,z]=m.path(FISH[n].len*.45),y=-m.depth,v=cam.vp,cw=v[3]*x+v[7]*y+v[11]*z+v[15];
   const out=Math.abs((v[0]*x+v[4]*y+v[8]*z+v[12])/cw)>1||Math.abs((v[1]*x+v[5]*y+v[9]*z+v[13])/cw)>1;
   if(out){off[n]++;run[n]++;longest[n]=Math.max(longest[n],run[n])}else run[n]=0;});}
 return {avgOff:(off.reduce((a,b)=>a+b)/N/FISH.length*100).toFixed(1)+'%',worstFish:(Math.max(...off)/N*100).toFixed(1)+'%',longestSecs:(Math.max(...longest)/20).toFixed(1),food:Pond._food.length};},e);
console.log(name,e,JSON.stringify(r),errs.slice(0,2));await p.close();}
await b.close()})();
