// Игра «почисти зуб»: прокрутка поворачивает зуб, затем щётка стирает шоколад. CELLS (cells.js): где на картинке шоколад.
{
const sec=$('#brush'),cv=$('#cv'),c=cv.getContext('2d'),tb=$('#tb'),N=48,CW=1060,CH=1200,ALL=100;
const im=n=>{const i=new Image();i.decoding='async';i.src=`img/${n}.webp`;return i},ok=i=>i&&i.complete&&i.naturalWidth;
const cho=document.createElement('canvas'),cc=cho.getContext('2d');cho.width=CW;cho.height=CH;
let F=[],clean,dirty,foam,loaded=false,ready=false,play=false,won=false,raf=0,pr=0,last=0,G,left=0,total=1,bub=[],pt=null,b={x:.9,y:.62},goal={x:.9,y:.62},auto=0,hinted=false,lastPct=-1;
function load(){if(loaded)return;loaded=true;dirty=im('dirty');clean=im('clean');foam=[1,2,3].map(n=>im('foam'+n));const o=new Set();for(const s of[8,4,2,1])for(let i=0;i<N;i+=s)o.add(i);Pack.add('img/sq.webp',[...o]);for(const i of o)Pack.into(F[i]=new Image(),i);for(const i of[dirty,clean,...F])i.addEventListener('load',wk)}
const lo=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){load();wk()}},{rootMargin:'250% 0px'});lo.observe(sec);
function dip(){cc.globalCompositeOperation='source-over';cc.clearRect(0,0,CW,CH);cc.drawImage(dirty,0,0,CW,CH);G=CELLS.map(r=>[...r].map(Number));total=left=G.flat().reduce((a,x)=>a+x,0);won=false;$('#won').textContent='';meter()}
function meter(){const p=Math.round((1-left/total)*100);if(p!==lastPct){lastPct=p;$('#pct').textContent=p+'%';$('#bar').style.transform=`scaleX(${p/100})`}}
function scrub(x,y,x0,y0){const R=96,d=Math.hypot(x-x0,y-y0),n=Math.max(1,Math.ceil(d/26)),ch=CH/G.length,cw=CW/G[0].length;cc.globalCompositeOperation='destination-out';
  for(let i=1;i<=n;i++){const X=mix(x0,x,i/n),Q=mix(y0,y,i/n),g=cc.createRadialGradient(X,Q,R*.55,X,Q,R);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');cc.fillStyle=g;cc.fillRect(X-R,Q-R,R*2,R*2);
    for(let r=Math.max(0,Math.floor((Q-R)/ch));r<=Math.min(G.length-1,(Q+R)/ch);r++)for(let q=Math.max(0,Math.floor((X-R)/cw));q<=Math.min(G[0].length-1,(X+R)/cw);q++)if(G[r][q]&&Math.hypot((q+.5)*cw-X,(r+.5)*ch-Q)<R*.86){G[r][q]=0;left--}}
  if(d>3&&bub.length<46)bub.push({x:x+(Math.random()-.5)*110,y:y+(Math.random()-.5)*90,s:60+Math.random()*110,a:Math.random()*6,k:Math.random()*3|0,t:0,v:Math.random()*40+10});
  meter();if(!won&&left/total<.045)finish()}
function finish(){won=true;goal={x:.93,y:.74};auto=0;left=0;meter();cc.clearRect(0,0,CW,CH);$('#won').textContent=S[lang].win;cv.classList.remove('on');for(let i=0;i<16;i++)bub.push({x:200+Math.random()*660,y:120+Math.random()*700,s:80+Math.random()*130,a:0,k:i%3,t:-i*.02,v:70});release(10,$('#brush .pin'))}
function loop(now){raf=0;const dt=Math.min(.05,Math.max(0,now-last)/1000);last=now;
  const r=sec.getBoundingClientRect(),vh=innerHeight;if(!loaded||r.top>vh||r.bottom<0)return;
  const g=cl((vh*.85-r.top)/(vh*.85+(sec.offsetHeight-vh)*.55));pr+=(g-pr)*(1-Math.exp(-dt*9));if(Math.abs(g-pr)<.0008)pr=g;
  if(!ready&&ok(dirty)&&ok(clean)){ready=true;dip()}
  c.clearRect(0,0,CW,CH);const front=pr>.985;
  if((front||won)&&ready){c.drawImage(clean,0,0,CW,CH);if(!won)c.drawImage(cho,0,0)}
  else{const i=Math.round((1-(1-cl(pr/.985))**1.6)*N);let f=null;for(let q=0;q<N&&!f;q++)f=[F[(i+q)%N],F[(i-q+N)%N]].find(ok);if(f)c.drawImage(f,0,0,CW,CH);else if(ok(dirty))c.drawImage(dirty,0,0,CW,CH)}
  if(front!==play){play=front;cv.classList.toggle('on',play&&!won)}
  // короткая подсказка: щётка сама проводит по зубу один раз
  if(play&&ready&&!hinted&&!calm&&!auto&&pt==null){hinted=true;auto=.001}
  if(auto&&ready&&!won){auto+=dt;const full=auto>=ALL,u=full?auto-ALL:auto;if(!full&&u>.75){auto=0;goal={x:.9,y:.6}}else{goal=full?{x:.5+.42*Math.sin(u*11),y:.10+.66*cl(u/4.4)}:{x:.80-.22*Math.sin(u*8.4),y:.40};if(full&&u>4.9)finish()}}
  const e=1-Math.exp(-dt*(pt!=null?40:auto?22:9));b.x+=(goal.x-b.x)*e;b.y+=(goal.y-b.y)*e;
  if((pt!=null||auto)&&play&&ready&&!won){const x=b.x*CW,y=b.y*CH;scrub(x,y,b.lx??x,b.ly??y);b.lx=x;b.ly=y}else b.lx=b.ly=undefined;
  bub=bub.filter(q=>(q.t+=dt)<1.15);for(const q of bub){const f=foam[q.k];if(q.t<0||!ok(f))continue;const z=q.s*ss(-.05,.18,q.t)*(1-ss(.7,1.15,q.t)*.6);c.save();c.globalAlpha=1-ss(.65,1.15,q.t);c.translate(cl(q.x,z*.6,CW-z*.6),cl(q.y+q.v*q.t,z*.6,CH-z*.6));c.rotate(q.a+q.t);c.drawImage(f,-z/2,-z/2,z,z);c.restore()}
  const sh=ready?ss(.88,1,pr):0,rot=18+(pt!=null||auto?Math.sin(now/38)*2.5:0);tb.style.opacity=sh;tb.style.transform=`translate(${b.x*cv.clientWidth-tb.clientWidth*.15}px,${b.y*cv.clientHeight-tb.clientHeight*.72+(1-sh)*80}px) rotate(${rot}deg)`;
  if(pt!=null||auto||bub.length||pr!==g||Math.abs(goal.x-b.x)+Math.abs(goal.y-b.y)>.001)wk()}
function wk(){if(!raf){last=Math.max(last,performance.now()-50);raf=requestAnimationFrame(loop)}}
addEventListener('scroll',wk,{passive:true});addEventListener('resize',wk);addEventListener('tish-motion',wk);
const at=e=>{const r=cv.getBoundingClientRect();goal={x:cl((e.clientX-r.left)/r.width),y:cl((e.clientY-r.top)/r.height)}};
cv.addEventListener('pointerdown',e=>{if(!play||won)return;auto=0;pt=e.pointerId;try{cv.setPointerCapture(pt)}catch{}at(e);Object.assign(b,goal,{lx:goal.x*CW,ly:goal.y*CH-8});wk()});
cv.addEventListener('pointermove',e=>{if(!play||won||(e.pointerType!=='mouse'&&pt==null))return;auto=0;pt??=e.pointerId;at(e);wk()});
for(const n of['pointerup','pointercancel','pointerleave'])cv.addEventListener(n,()=>{pt=null});
$('#auto').onclick=()=>{if(!ready)return;if(won)dip();const go=()=>{hinted=true;auto=ALL+.001;wk()};if(play)go();else{slideTo('brush');setTimeout(go,900)}};
$('#again').onclick=()=>{if(ready){dip();auto=0;cv.classList.toggle('on',play);wk()}};
addEventListener('tish-lang',()=>{if(won)$('#won').textContent=S[lang].win});
}
