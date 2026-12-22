import re, json, sys
sys.path.insert(0,'.')
import importlib, subprocess
mod=importlib.import_module(sys.argv[1]); TEXTO=mod.TEXTO
VOZ=sys.argv[2]; OUT=sys.argv[3]
dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',VOZ]))
subprocess.run('ffmpeg -i '+VOZ+' -af silencedetect=n=-35dB:d=0.18 -f null - 2>&1 | grep -oE "silence_(start|end): [0-9.]+" > sil.txt',shell=True)
L=[l.split(': ') for l in open('sil.txt').read().split('\n') if l]
sil=[]; cur=None
for k,v in L:
    v=float(v)
    if k=='silence_start': cur=v
    elif cur is not None: sil.append((cur,v)); cur=None
    else: sil.append((0,v))
words=TEXTO.split()
w=[len(re.sub(r'\W','',x))+1.5 for x in words]
# speech intervals
sp=[]; t=0
for a,b in sil:
    if a>t: sp.append((t,a))
    t=b
if t<dur: sp.append((t,dur))
tot=sum(b-a for a,b in sp); W=sum(w)
def real(s):  # speech-time -> real time
    for a,b in sp:
        if s<=b-a: return a+s
        s-=b-a
    return dur
est=[]; acc=0
for x in w: est.append(real(acc/W*tot)); acc+=x
# anchors: word index starting after punctuation -> nearest silence end
anchors={0:sp[0][0]}; used=set()
for i in range(1,len(words)):
    if re.search(r'[.,:?!"…]$',words[i-1]):
        best=None
        for j,(a,b) in enumerate(sil):
            if j in used: continue
            d=abs(b-est[i])
            if d<1.2 and (best is None or d<best[0]): best=(d,j,b)
        if best:
            if anchors and best[2]<=max(anchors.values()): continue
            anchors[i]=best[2]; used.add(best[1])
anchors[len(words)]=sp[-1][1]
keys=sorted(anchors)
st=[0]*len(words); en=[0]*len(words)
for k0,k1 in zip(keys,keys[1:]):
    t0=anchors[k0]; t1=anchors[k1]
    # end of speech before next anchor: subtract silence that ends at t1
    endt=t1
    for a,b in sil:
        if abs(b-t1)<1e-6 and a>t0: endt=a
    ws=w[k0:k1]; S=sum(ws); c=t0
    for i,x in zip(range(k0,k1),ws):
        d=(endt-t0)*x/S; st[i]=c; en[i]=c+d*0.92; c+=d
json.dump([{'text':a,'start':round(b,3),'end':round(c,3)} for a,b,c in zip(words,st,en)],open(OUT,'w'),ensure_ascii=False)
print(len(anchors),'anclas de',sum(1 for i in range(1,len(words)) if re.search(r'[.,:?!"…]$',words[i-1])))
for i in sorted(anchors)[:60]:
    if i<len(words): print(round(anchors[i],2),words[i])
