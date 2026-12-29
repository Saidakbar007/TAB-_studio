// Сцена с шариком, переходы, язык, возраст, цены, запись. Без внешних библиотек.
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
let calm=matchMedia('(prefers-reduced-motion:reduce)').matches&&store.get('tish-motion')!=='1',lang='ru';

/* ---------- сцена: жёлтый шарик ведёт по визиту ---------- */
const stage=$('#stage'),pin=$('#stage .pin'),Ls=$$('.L'),Y=$('#Y'),ropes=$('#ropes'),girl=$('.girl'),word=$('.word'),claim=$('.claim'),dots=$('#dots'),fr=$('#free');
const UNIT=1.15,LAST=4;let W=0,H=0,rest=[],hand={x:0,y:0},pos=-1,raf=0,t0=performance.now(),last=t0,shown=-1;
const mkRope=()=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');ropes.append(p);return p};
const Yrope=mkRope();
// свободные шары: картинка, доля ширины и высоты, размер, глубина
const FREE=[['br',.05,.31,.095,.8],['bw',.935,.66,.08,.6],['bp',.385,.17,.07,.45],['bg',.955,.20,.06,.35]],FREEm=[['br',.07,.50,.17,.8],['bp',.88,.62,.13,.4]];
let free=[];const mouse={x:-999,y:-999};
function box(el){let x=0,y=0,e=el;while(e&&e!==pin){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return{x,y,w:el.offsetWidth,h:el.offsetHeight}}
function measure(){
  W=pin.clientWidth;H=pin.clientHeight;stage.style.setProperty('--card',claim.offsetHeight-24+'px');
  const at=(b,fx,fy,fw)=>({x:b.x+b.w*fx,y:b.y+b.h*fy,w:b.w*fw}),c=box($('.p0')),ph=$$('.ph').map(box);
  // последняя точка: шарик в руках девочки на фото c4.webp
  rest=[{x:c.x+c.w/2,y:c.y+c.h/2,w:c.w},at(ph[0],.09,.13,.27),at(ph[1],.84,.19,.27),at(ph[2],.93,.12,.25),at(ph[3],.5347,.6427,.3102)];
  const g=box(girl);hand={x:g.x+g.w*.675,y:g.y+g.h*.868};
  const F=W/H<1||W<=760?FREEm:FREE;
  if(free[0]?.src!==F){free.forEach(f=>{f.el.remove();f.rope.remove()});free=F.map((a,i)=>{const el=new Image(420,517);el.src=`img/${a[0]}.webp`;el.alt='';el.draggable=false;fr.append(el);const f={el,rope:mkRope(),k:a[0],ox:0,oy:calm?0:H*.8+i*200,vx:0,vy:0,ph:i*1.9,src:F};el.addEventListener('pointerdown',()=>pop(f));return f})}
  free.forEach((f,i)=>{const a=F[i];f.x=a[1]*W;f.y=a[2]*H;f.w=Math.max(a[3]*W,52);f.d=a[4];f.el.style.width=f.w+'px'});
  ropes.setAttribute('viewBox',`0 0 ${W} ${H}`)}
const COL={br:'#f0423c',bw:'#fff',bp:'#ff8cb0',bg:'#1eb482'};let AC;
function pop(f){
  if(f.dead)return;f.dead=1;f.el.style.opacity=f.rope.style.opacity=0;
  try{AC??=new(window.AudioContext||webkitAudioContext)();const n=AC.sampleRate*.09|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/n*9);const s=AC.createBufferSource(),g=AC.createGain();g.gain.value=.2;s.buffer=b;s.connect(g).connect(AC.destination);s.start()}catch{}
  for(let i=0;i<10;i++){const e=document.createElement('i');e.style.background=COL[f.k];fr.append(e);const a=i/10*6.28+Math.random(),r=f.w*(.7+Math.random());e.animate([{transform:`translate(${f.px}px,${f.py}px) scale(1.6)`,opacity:1},{transform:`translate(${f.px+Math.cos(a)*r}px,${f.py+Math.sin(a)*r+60}px) rotate(${a*200}deg) scale(.5)`,opacity:0}],{duration:620,easing:'cubic-bezier(.1,.8,.4,1)'}).onfinish=()=>e.remove()}
  setTimeout(()=>{f.dead=0;f.oy=calm?0:H*.9;f.vy=0;f.el.style.opacity=1;wake()},1300)}
const rope=(p,x,y,x2,y2,s)=>p.setAttribute('d',`M${x} ${y}C${x+s} ${mix(y,y2,.35)} ${x2-s*1.4} ${mix(y,y2,.7)} ${x2} ${y2}`);
function frame(now){
  raf=0;const dt=Math.min(.05,Math.max(0,now-last)/1000);last=now;const T=calm?0:Math.max(0,now-t0)/1000;
  const r=stage.getBoundingClientRect(),goal=cl(-r.top/(H*UNIT),0,LAST+.6);
  if(pos<0||Math.abs(goal-pos)>2.2)pos=goal;pos+=(goal-pos)*(1-Math.exp(-dt*8));if(Math.abs(goal-pos)<.0004)pos=goal;
  draw(pos,T,dt);if(r.bottom>0&&!document.hidden&&(!calm||pos!==goal))wake()}
function draw(p,T,dt){
  const k=Math.min(LAST,Math.floor(p+1e-4)),n=k+1,t=k<LAST?ss(.2,.95,p-k):0,a=rest[k],b=rest[Math.min(n,LAST)],
    // в последней главе текст уходит, шарик прилетает на место, и только потом вокруг него открывается фото
    fin=k===3,m=fin?ss(.06,.62,t):t;
  // дуга вверх и небольшое увеличение в середине полёта
  const arc=Math.sin(Math.PI*m),bob=T?(k===LAST?0:fin?1-m:1):0;
  const x=mix(a.x,b.x,m)+Math.sin(T*.8)*5*bob,y=mix(a.y,b.y,m)-arc*H*(fin?.19:.10)+Math.sin(T*1.25)*8*bob,w=mix(a.w,b.w,m)*(1+arc*.35);
  const turn=(fin?180*m:k===4?180:0)+Math.sin(T*.9)*3*bob+(k<3?(b.x-a.x)/W*26*arc:0),h=w*922/749;
  Y.style.transform=`translate(${x}px,${y}px) rotate(${turn}deg) scale(${w/374.5}) translate(-50%,-50%)`;
  Y.style.opacity=k===4?0:fin?1-ss(.95,1,t):1;
  // новая глава раскрывается кругом из шарика; прозрачность .999 нужна Chrome, иначе он не рисует слой под вырезом
  Ls.forEach((L,i)=>{const nx=i===n&&t>(fin?.5:.02),vis=i===k||nx;L.style.visibility=vis?'visible':'hidden';L.style.opacity=nx?.999:1;
    if(nx){const R=mix(w*.3,Math.hypot(Math.max(x,W-x),Math.max(y,H-y))+4,fin?ss(.5,.97,t)**1.4:ss(.1,.86,t)**1.5);L.style.clipPath=`circle(${R.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`}else L.style.clipPath='none';
    if(!vis||!i)return;const q=nx?ss(fin?.5:.25,1,t):1,out=i===k?t:0,fl=L.classList.contains('flip')?-1:1;
    L._tx.style.translate=`${(1-q)*-70*fl+out*30*fl}px ${(1-q)*24}px`;L._tx.style.opacity=fin&&i===k?1-ss(0,.16,t):1;L._im.style.transform=`scale(${1+(1-q)*(fin&&nx?0:.22)+out*.05})`});
  if(k===0){word.style.transform=`translateY(${-t*H*.22}px)`;girl.style.transform=`translateY(${t*H*.12}px) scale(${1+t*.05})`;claim.style.transform=`translateY(${t*70}px)`}
  // верёвочка в руке девочки, при полёте отпускается
  const kx=x-Math.sin(turn/57.3)*h*.48+w*.05*Math.cos(turn/57.3),ky=y+h*.48*Math.cos(turn/57.3),go=k===0?ss(0,.25,t):1;
  Yrope.style.opacity=k===LAST?0:k===3?1-ss(.1,.35,t):1;const tail=Math.min(H*.3,w*1.3);
  rope(Yrope,kx,ky,mix(hand.x,kx-Math.sin(T)*12,go),mix(hand.y,ky+tail,go),(1-go)*(16+Math.sin(T*1.1)*10)+go*Math.sin(T*1.6)*16);
  const hide=k>0;fr.style.visibility=hide?'hidden':'visible';
  for(const f of free){
    f.rope.style.opacity=hide||f.dead?0:.9;if(hide||f.dead)continue;
    const hx=f.x+Math.sin(T*.6+f.ph)*9,hy=f.y+Math.sin(T*.9+f.ph)*13,dx=hx+f.ox-mouse.x,dy=hy+f.oy-mouse.y,d=Math.hypot(dx,dy)||1,rad=f.w*.9+50;
    if(calm)f.ox=f.oy=f.vx=f.vy=0;else{if(d<rad){const q=(1-d/rad)*2600;f.vx+=dx/d*q*dt;f.vy+=dy/d*q*dt}
      f.vx+=(-f.ox*16-f.vx*2.6)*dt;f.vy+=(-f.oy*7-f.vy*2.9)*dt;f.ox+=f.vx*dt;f.oy+=f.vy*dt}
    const X=hx+f.ox,Q=hy+f.oy-t*H*(1.1+f.d),rot=cl(f.vx*.05,-22,22)+Math.sin(T*.7+f.ph)*4,fh=f.w*517/420;f.px=X;f.py=Q;
    f.el.style.transform=`translate(${X-f.w/2}px,${Q-fh/2}px) rotate(${rot}deg)`;
    const sx=X-Math.sin(rot/57.3)*fh*.5+f.w*.05,sy=Q+fh*.48;rope(f.rope,sx,sy,sx-rot*1.2,sy+fh*(.4+f.d*.25),Math.sin(T*1.3+f.ph)*12)}
  const cur=p<.6?0:Math.min(LAST,Math.round(p));if(cur!==shown){shown=cur;dots.style.visibility=cur?'visible':'hidden';dots.style.opacity=cur?1:0;[...dots.children].forEach((d,i)=>i+1===cur?d.setAttribute('aria-current','step'):d.removeAttribute('aria-current'));Ls.forEach((L,i)=>L.inert=i!==cur)}
}
const wake=()=>{if(!raf){last=Math.max(last,performance.now()-50);raf=requestAnimationFrame(frame)}};
Ls.forEach(L=>{L._tx=L.querySelector('.tx');L._im=L.querySelector('.ph img')});
addEventListener('scroll',wake,{passive:true});document.addEventListener('visibilitychange',wake);
pin.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouse.x=e.clientX;mouse.y=e.clientY}});pin.addEventListener('pointerleave',()=>{mouse.x=mouse.y=-999});
let rs=0;const ro=new ResizeObserver(()=>{cancelAnimationFrame(rs);rs=requestAnimationFrame(()=>{measure();wake()})});ro.observe(pin);ro.observe(claim);

/* ---------- переходы точно к разделу ---------- */
const topOf=el=>el.getBoundingClientRect().top+scrollY;
function target(id){
  if(id==='home')return 0;if(id==='visit')id='step1';if(/^step\d$/.test(id))return topOf(stage)+H*UNIT*id[4]+2;
  if(id==='brush')return topOf($('#brush'))+$('#brush').offsetHeight-innerHeight-84;
  const el=document.getElementById(id);return el?topOf(el):null}
let glide=0;const stop=()=>{cancelAnimationFrame(glide);glide=0};
for(const e of['wheel','touchstart','keydown'])addEventListener(e,stop,{passive:true});
function slideTo(id){stop();const a=scrollY,D=calm?1:cl(Math.abs(target(id)-a)/innerHeight*620,450,1500),s=performance.now();
  const f=n=>{const u=cl((n-s)/D),e=u<.5?4*u**3:1-((2-2*u)**3)/2;scrollTo({top:mix(a,target(id),e),behavior:'instant'});glide=u<1?requestAnimationFrame(f):0};glide=requestAnimationFrame(f)}
const wipe=$('#wipe');let wiping=false;
async function goTo(id,ev,color='#ffd02e'){
  const y=target(id);if(y==null||wiping)return;menu(false);
  if(Math.abs(y-scrollY)<innerHeight*1.6||(id.startsWith('step')&&scrollY<stage.offsetHeight))return slideTo(id);
  stop();if(calm||!wipe.animate)return scrollTo({top:y,behavior:'instant'});
  // далеко: цветной круг закрывает экран, под ним прыжок, потом экран открывается
  wiping=true;const x=ev?.clientX||innerWidth/2,yy=ev?.clientY||innerHeight/2,R=Math.hypot(innerWidth,innerHeight),c=(r,a,b)=>`circle(${r}px at ${a}px ${b}px)`,cx=innerWidth/2;
  wipe.style.background=color;wipe.style.visibility='visible';
  try{await wipe.animate([{clipPath:c(0,x,yy)},{clipPath:c(R,x,yy)}],{duration:480,easing:'cubic-bezier(.6,0,.7,1)',fill:'forwards'}).finished;
  scrollTo({top:target(id),behavior:'instant'});pos=-1;await new Promise(r=>setTimeout(r,120));scrollTo({top:target(id),behavior:'instant'});
  await wipe.animate([{clipPath:c(R*1.1,cx,innerHeight*.4)},{clipPath:c(0,cx,-80)}],{duration:620,easing:'cubic-bezier(.3,0,.2,1)',fill:'forwards'}).finished}
  finally{wipe.style.visibility='hidden';wipe.getAnimations().forEach(a=>a.cancel());wiping=false}}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();const id=a.hash.slice(1);if(a.dataset.svc){$('#svc').value=a.dataset.svc;ticket()}goTo(id,e,{price:'#4db4f4',age:'#ffffff',team:'#ffffff',visit:'#ffc4d6'}[id]);try{history.replaceState(null,'','#'+id)}catch{}});
const burger=$('#burger');function menu(o){$('#menu').classList.toggle('open',o);burger.setAttribute('aria-expanded',o)}burger.onclick=()=>menu(burger.getAttribute('aria-expanded')!=='true');
addEventListener('keydown',e=>e.key==='Escape'&&menu(false));document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))menu(false)});

/* ---------- язык ---------- */
const RU={};$$('[data-t]').forEach(e=>RU[e.dataset.t]??=e.textContent);
const money=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+S[lang].sum.replace(' ','\u00a0'),opt=(v,t)=>{const o=document.createElement('option');o.value=v;o.textContent=t;return o};
const tag=(n,t)=>{const e=document.createElement(n);e.textContent=t;return e};
const keep=(el,opts)=>{const v=el.value;el.replaceChildren(...opts);if(v)el.value=v};
let sent=false;
function setLang(l){lang=l;document.documentElement.lang=l;store.set('tish-lang',l);$('#ru').setAttribute('aria-pressed',l==='ru');$('#uz').setAttribute('aria-pressed',l==='uz');
  $$('[data-t]').forEach(e=>e.textContent=(l==='uz'?UZ:RU)[e.dataset.t]);
  if(!dots.children.length)STEPS.forEach((_,i)=>{const b=document.createElement('button');b.onclick=e=>goTo('step'+(i+1),e);dots.append(b)});[...dots.children].forEach((b,i)=>b.textContent=STEPS[i][l==='uz'?1:0]);
  $('#list').replaceChildren(...SERVICES.map(s=>{const b=document.createElement('button');b.append(tag('b',s[l]),tag('span',s.m+S[l].min),tag('em',money(s.p)));b.onclick=e=>{$('#svc').value=s.id;ticket();goTo('book',e)};return b}));
  keep($('#svc'),SERVICES.map(s=>opt(s.id,`${s[l]}, ${money(s.p)}`)));const v=$('#kidAge').value||'6';$('#kidAge').replaceChildren(...Array.from({length:15},(_,i)=>opt(i,i||S[l].y0)));$('#kidAge').value=v;
  days();age();ticket();if(sent)$('#tEnd').textContent=S[l].ok;$('#err').textContent='';dispatchEvent(new Event('tish-lang'))}
$('#ru').onclick=()=>setLang('ru');$('#uz').onclick=()=>setLang('uz');

/* ---------- возраст ---------- */
const teeth=$('#teeth'),A=[];
// вид сверху: коронки стоят по дуге, ширина в процентах рта
const KIND=['inc','inc','pre','pre','pre','mol','mol'],SIZE=[10.8,9.6,9.4,9.4,9.6,14,13.4];
for(const up of[1,-1])for(const sd of[-1,1]){let a=0,prev=0;TEETH.forEach((t,i)=>{const w=SIZE[i];let left=(prev+w)/2+(i>4?.9:0);while(left>0){a+=.004;left-=.004*Math.hypot(37*Math.cos(a),44*Math.sin(a))}prev=w;
  const im=new Image();im.src=`img/cr-${KIND[i]}.webp`;im.alt='';im.style.left=50+sd*Math.sin(a)*37+'%';im.style.top=50-up*(Math.cos(a)*39.5+2.2)+'%';im.style.width=w+'%';
  im._r=(up>0?0:180)+(up>0?1:-1)*sd*Math.atan2(44*Math.sin(a),37*Math.cos(a))*57.3;teeth.append(im);A.push([im,t,i])})}
function age(){const v=+$('#ageIn').value,o=$('#ageOut');o.textContent=v;o.style.left=`calc(17px + (100% - 34px)*${v/14})`;let m=0,p=0;
  for(const[im,t,i]of A){const perm=v>=t[2],milk=!perm&&v>=t[0];p+=perm;m+=milk;im.style.opacity=perm||milk?1:0;im.style.transform=`translate(-50%,-50%) rotate(${im._r}deg) scale(${perm?1:milk?.8:.1})`;im.style.filter=perm?'sepia(.55) hue-rotate(165deg) saturate(2.6)':'none'}
  $('#nMilk').textContent=m;$('#nPerm').textContent=p;const d=AGES.find(a=>v<=a.to),s=SERVICES.find(s=>s.id===d.svc),w=tag('a',`${S[lang].now}: ${s[lang].toLowerCase()}, ${money(s.p)}`);
  w.className='lnk';w.href='#book';w.dataset.svc=s.id;$('#ageTxt').replaceChildren(tag('h3',d[lang][0]),tag('p',d[lang][1]),w)}
let lastA=6;$('#ageIn').addEventListener('input',e=>{const v=+e.target.value;age();$('#kidAge').value=v;ticket();if(!calm)$('#ageOut').animate([{transform:`rotate(${cl((lastA-v)*16,-28,28)}deg)`},{transform:'none'}],{duration:700,easing:'cubic-bezier(.2,2.2,.4,1)'});lastA=v});

/* ---------- запись ---------- */
const iso=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
const chip=(name,id,val,...kids)=>{const l=document.createElement('label'),i=document.createElement('input'),s=document.createElement('span');i.type='radio';i.name=name;i.id=id;i.value=val;s.append(...kids);l.append(i,s);return l};
function days(){const cur=$('#days :checked')?.value,L=[],d=new Date();d.setHours(12,0,0,0);for(let n=1;L.length<6;n++){const q=new Date(d);q.setDate(d.getDate()+n);if(q.getDay())L.push(q)}
  $('#days').replaceChildren(...L.map((q,i)=>chip('day','day'+i,iso(q),tag('small',S[lang].d[q.getDay()]),`${q.getDate()} ${S[lang].mo[q.getMonth()]}`)));($$('#days input').find(i=>i.value===cur)||$('#day0')).checked=true}
$('#times').append(...['9:30','11:00','12:30','15:00','16:30','18:00'].map((t,i)=>chip('time','time'+i,t,t)));$('#time1').checked=true;
function ticket(){const s=SERVICES.find(s=>s.id===$('#svc').value)||SERVICES[0],w=S[lang],d=$('#days :checked').value.split('-').map(Number),n=$('#kid').value.trim(),a=$('#kidAge').value;$('#tName').textContent=n||w.who;$('#tName').style.opacity=n?1:.6;
  const v=[a==='0'?w.y0:a,s[lang],`${d[2]} ${w.mo[d[1]-1]}, ${$('#times :checked').value}`,money(s.p)];$('#tInfo').replaceChildren(...w.dt.flatMap((t,i)=>[tag('dt',t),tag('dd',v[i])]));
  $('#ticket img').style.transform=`scale(${.72+.28*cl(n.length/5)})`}
$('#form').addEventListener('input',()=>{sent=false;$('#tEnd').textContent='';ticket()});
$('#form').addEventListener('submit',e=>{e.preventDefault();const er=$('#err'),k=$('#kid'),p=$('#phone');er.textContent='';if(!k.value.trim()){er.textContent=S[lang].e1;return k.focus()}if(p.value.replace(/\D/g,'').length<9){er.textContent=S[lang].e2;return p.focus()}
  sent=true;$('#tEnd').textContent=S[lang].ok;release(14,$('#book'));if(!calm)$('#ticket').animate([{scale:1},{scale:1.07,rotate:'-1.5deg'},{scale:1}],{duration:620,easing:'cubic-bezier(.3,1.6,.5,1)'});const r=$('#ticket').getBoundingClientRect();if(r.top<70||r.bottom>innerHeight)scrollTo({top:scrollY+r.top-90,behavior:calm?'instant':'smooth'})});
// стайка шаров улетает вверх внутри раздела, позади его содержимого
function release(n,host){if(calm)return;const hr=host.getBoundingClientRect(),y0=-hr.top;const K=['br','by','bp','bg','bw','bb'];for(let i=0;i<n;i++){const e=new Image();e.src=`img/${K[i%6]}.webp`;e.alt='';e.className='fly';const w=60+Math.random()*90,x=(i+Math.random())/n*(hr.width-w);e.style.width=w+'px';host.prepend(e);e.animate([{transform:`translate(${x}px,${y0+innerHeight+40}px) rotate(-6deg)`},{transform:`translate(${x+(Math.random()-.5)*160}px,${y0-w*1.6}px) rotate(8deg)`}],{duration:2300+Math.random()*1900,delay:i*90,easing:'cubic-bezier(.3,.1,.6,1)',fill:'both'}).onfinish=()=>e.remove()}}

/* ---------- мягкое появление нижних разделов: только движение, текст виден всегда ---------- */
const io=new IntersectionObserver(es=>{let n=0;for(const e of es)if(e.isIntersecting){io.unobserve(e.target);if(!calm&&e.boundingClientRect.top>innerHeight*.3)e.target.animate([{translate:'0 90px',scale:.94},{translate:'0 0',scale:1}],{duration:850,delay:n++*70,fill:'backwards',easing:'cubic-bezier(.2,1.35,.35,1)'})}},{rootMargin:'0px 0px -4% 0px'});
$$('.band h2,.cards figure,.docs article,.faq details,.mouth,#form,#ticket,#list button').forEach(e=>io.observe(e));

/* ---------- запуск ---------- */
const mo=$('#motion'),calmCss=()=>document.documentElement.classList.toggle('calm',calm);calmCss();mo.hidden=!calm;mo.onclick=()=>{calm=false;calmCss();store.set('tish-motion','1');mo.hidden=true;wake();dispatchEvent(new Event('tish-motion'))};
measure();setLang(store.get('tish-lang')==='uz'?'uz':'ru');draw(0,0,0);wake();
if(!calm){girl.animate([{translate:'0 30%',opacity:0},{translate:'0 0',opacity:1}],{duration:900,easing:'cubic-bezier(.2,1.1,.3,1)'});word.animate([{translate:'0 18%',scale:.92},{translate:'0 0',scale:1}],{duration:1000,easing:'cubic-bezier(.2,1.3,.3,1)'})}
document.fonts?.ready.then(()=>{measure();wake()});
const h0=location.hash.slice(1);if(h0&&h0!=='home')addEventListener('load',()=>setTimeout(()=>{const y=target(h0);if(y!=null)scrollTo({top:y,behavior:'instant'})},60));
// новая версия страницы не стирает заполненную форму
const hot=window.claude?.hot,ids=['kid','kidAge','svc','phone','ageIn'];hot?.snapshot?.(()=>({v:ids.map(i=>$('#'+i).value),d:$('#days :checked')?.value,t:$('#times :checked')?.id}));
hot?.ready?.(d=>{if(!d?.v)return;ids.forEach((i,n)=>$('#'+i).value=d.v[n]);const q=$$('#days input').find(i=>i.value===d.d);if(q)q.checked=true;if(d.t)$('#'+d.t).checked=true;age();ticket()});
