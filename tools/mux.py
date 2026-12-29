import sys,struct,json
def u24(n): return struct.pack('<I',n)[:3]
def parse(b):
    assert b[:4]==b'RIFF' and b[8:12]==b'WEBP'; p=12; o=[]
    while p+8<=len(b):
        n=struct.unpack('<I',b[p+4:p+8])[0]; o.append((b[p:p+4],b[p+8:p+8+n])); p+=8+n+(n&1)
    return o
def ch(t,d): return t+struct.pack('<I',len(d))+d+(b'\0' if len(d)&1 else b'')
def dim(c):
    for t,d in c:
        if t==b'VP8 ': w,h=struct.unpack('<HH',d[6:10]); return w&0x3fff,h&0x3fff
        if t==b'VP8L': v=struct.unpack('<I',d[1:5])[0]; return (v&0x3fff)+1,(v>>14&0x3fff)+1
def mux(out,files):
    fr=[];W=H=0;A=0
    for f in files:
        c=parse(open(f,'rb').read()); w,h=dim(c); W=max(W,w);H=max(H,h)
        keep=[x for x in c if x[0] in(b'ALPH',b'VP8 ',b'VP8L')]; keep.sort(key=lambda x:x[0]!=b'ALPH')
        if keep[0][0]!=b'VP8 ':A=16
        fr.append(ch(b'ANMF',u24(0)+u24(0)+u24(w-1)+u24(h-1)+u24(40)+b'\x03'+b''.join(ch(*x) for x in keep)))
    body=b'WEBP'+ch(b'VP8X',bytes([2|A,0,0,0])+u24(W-1)+u24(H-1))+ch(b'ANIM',b'\0\0\0\0\0\0')+b''.join(fr)
    open(out,'wb').write(b'RIFF'+struct.pack('<I',len(body))+body); print(out,len(files),len(body)//1024,'K')
for o,fs in json.load(open(sys.argv[1])): mux(o,fs)
