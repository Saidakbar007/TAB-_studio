import json,subprocess,os,shutil,re
P=json.loads(subprocess.check_output(['node','/tmp/w/pk/plan.js']))
N=79;o=sorted(range(N),key=lambda a:1 if a%8 and a!=N-1 else 0)
P[-1][1]=[f'qirmizi/f/{i+1:02d}.webp' for i in o]
json.dump(P,open('/tmp/w/pk/plan.json','w'))
subprocess.check_call(['python3','/tmp/w/pk/mux.py','/tmp/w/pk/plan.json'])
def sub(f,*rs):
    s=open(f).read()
    for a,b in rs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
T='<script src="../pack.js"></script>'
sub('mayin/film.js',
 ("    let k = 0; const next","    Pack.add(small ? 'img/m.webp' : 'img/f.webp', order);\n    let k = 0; const next"),
 ("im.src = dir + String(i).padStart(3, '0') + '.webp'; };","Pack.into(im, i); };"),
 (", dir = small ? 'img/m/' : 'img/f/';",";"))
sub('mayin/index.html',('<script src="film.js">',T+'\n<script src="film.js">'))
sub('molaria/scene.js',
 ("i.src = `img/r/${n}.webp`; i.onload","i.onload"),("pics.set(n, i); }","pics.set(n, i); Pack.into(i, n); }"),
 ("  const order = () =>","  { const c = [...new Set(coarse)], rest = l => l.filter(n => !c.includes(n));\n    Pack.add('img/r0.webp', c); ['ra', 'rb', 'rs'].forEach((f, i) => Pack.add(`img/${f}.webp`, rest(fine[i]))); }\n  const order = () =>"),
 ("Кадры лежат в img/r.","Кадры лежат в img/r0, ra, rb, rs."))
sub('molaria/index.html',('<script src="scene.js">',T+'\n<script src="scene.js">'))
sub('murabbo/coffee.js',("const r = await fetch(`img/cof/${String(i).padStart(2, '0')}.webp`), b = await r.blob();","const b = await Pack.blob(i);"),
 ("  async function load() {","  Pack.add('img/cof.webp', order);\n  async function load() {"))
sub('murabbo/index.html',('<script src="coffee.js">',T+'\n<script src="coffee.js">'))
sub('qirmizi/index.html',('p.src=`f/${String(i+1).padStart(2,"0")}.webp`','Pack.into(p,i)'),
 ("(b%8&&b!==N-1?1:0));","(b%8&&b!==N-1?1:0));Pack.add('film.webp',[...order]);"),
 ("<script>\n{ // Движение",T+"\n<script>\n{ // Движение"))
sub('tishvoy/brush.js',("for(const s of[8,4,2,1])for(let i=0;i<N;i+=s)F[i]??=im('s/'+String(i).padStart(2,'0'));",
 "const o=new Set();for(const s of[8,4,2,1])for(let i=0;i<N;i+=s)o.add(i);Pack.add('img/sq.webp',[...o]);for(const i of o)Pack.into(F[i]=new Image(),i);"))
sub('tishvoy/index.html',('<script src="brush.js">',T+'\n<script src="brush.js">'))
for d in['mayin/img/f','mayin/img/m','murabbo/img/cof','qirmizi/f','tishvoy/img/s']: shutil.rmtree(d)
for f in os.listdir('molaria/img/r'):
    if f not in('a110.webp','b_fill.webp','c_final.webp'): os.remove('molaria/img/r/'+f)
# одинаковые шрифты
for a,b in[('latin','latin-wght-normal'),('latin-ext','latin-ext-wght-normal'),('cyrillic','cyrillic-wght-normal')]:
    sub('murabbo/style.css',(f'fonts/onest-{a}.woff2',f'../mayin/fonts/onest-{b}.woff2')); os.remove(f'murabbo/fonts/onest-{a}.woff2')
for a in['latin','cyrillic']:
    for f in['qirmizi/index.html']:
        s=open(f).read(); s=s.replace(f'fonts/golos-{a}.woff2',f'../../fonts/golos-text-{a}-wght-normal.woff2'); open(f,'w').write(s)
    os.remove(f'qirmizi/fonts/golos-{a}.woff2')
