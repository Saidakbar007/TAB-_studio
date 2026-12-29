const pad=(n,k)=>String(n).padStart(k,'0'),P=[];
{const N=104,REST=56,s=new Set(),a=i=>s.add(i);a(0);a(REST);for(let i=0;i<=REST;i+=2)a(i);for(let i=REST;i<N;i+=6)a(i);a(N-1);for(let i=0;i<N;i++)a(i);
 for(const d of'fm')P.push([`mayin/img/${d}.webp`,[...s].map(i=>`mayin/img/${d}/${pad(i,3)}.webp`)])}
{const seq=(p,n,s)=>Array.from({length:Math.ceil(n/s)},(_,i)=>p+pad(i*s,3));
 const c=[...new Set(['a110',...seq('a',120,4),'b000','b_hi',...seq('b',73,6),'c_jaw','c_post','c_crown','c_mid','c_final',...seq('s',24,2),'b_empty','b_fill'])];
 const f=(p,n)=>seq(p,n,1).filter(k=>!c.includes(k));const w=(o,l)=>P.push([`molaria/img/${o}.webp`,l.map(k=>`molaria/img/r/${k}.webp`)]);w('r0',c);w('ra',f('a',120));w('rb',f('b',73));w('rs',f('s',24))}
{const N=63,o=[0,N-1];for(const s of[8,4,2,1])for(let i=0;i<N;i+=s)if(!o.includes(i))o.push(i);P.push(['murabbo/img/cof.webp',o.map(i=>`murabbo/img/cof/${pad(i,2)}.webp`)])}
{const s=new Set();for(const st of[8,4,2,1])for(let i=0;i<48;i+=st)s.add(i);P.push(['tishvoy/img/sq.webp',[...s].map(i=>`tishvoy/img/s/${pad(i,2)}.webp`)])}
P.push(['qirmizi/film.webp',null]);console.log(JSON.stringify(P));
