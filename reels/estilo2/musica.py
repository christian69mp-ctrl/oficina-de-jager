# Música y efectos de los reels del estilo 2 (numpy + scipy). Uso: python3 reels/estilo2/musica.py ep12
import numpy as np, json, subprocess
from scipy.signal import butter, sosfilt, sosfiltfilt
import os
import sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..',sys.argv[1])+'/'
SR=44100; T=json.load(open(R+'timeline.json')); FIN=float(open(R+'fin.txt').read()) if os.path.exists(R+'fin.txt') else T['fin']; N=int(SR*FIN)
rng=np.random.default_rng(7)
W={w['w']:w for w in T['palabras']}
F={f['i']:f for f in T['frases']}
WK={k['w'].lower().strip('¡!¿?.,:…'):k for k in T['palabras']}

def tt(n): return np.arange(n)/SR
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def put(buf,x,t,g=1.0):
    i=int(t*SR)
    if i>=len(buf): return
    x=x[:len(buf)-i]; buf[i:i+len(x)]+=x*g
def nf(m): return 440*2**((m-69)/12)
def saw(f,n,det=0):
    t=tt(n); ph=(f*t+rng.random())%1; return 2*ph-1
def kick(a=1):
    n=int(.45*SR); t=tt(n); f=45+90*np.exp(-t*28); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t*6.5)*a + 0.25*np.exp(-t*90)*rng.standard_normal(n)*a
def clap():
    n=int(.25*SR); t=tt(n); x=bp(rng.standard_normal(n),900,3200)
    env=np.exp(-t*22)+0.6*np.exp(-np.maximum(t-0.012,0)*30)*(t>0.012)
    return x*env*0.9
def hat(o=False):
    n=int((.18 if o else .05)*SR); t=tt(n); return hp(rng.standard_normal(n),7000)*np.exp(-t*(18 if o else 70))*0.35
def pluck(m,d=.22):
    n=int(d*SR); t=tt(n); f=nf(m); x=np.sign(np.sin(2*np.pi*f*t))*.5+saw(f,n)*.5
    return lp(x, 2600)*np.exp(-t*12)*0.22
def pad(ms,d):
    n=int(d*SR); x=np.zeros(n)
    for m in ms:
        for dt in (-0.12,0.12): x+=saw(nf(m)*2**(dt/12),n)
    x=lp(x,1100,4)/len(ms)/2; t=tt(n); env=np.minimum(1,t/0.4)*np.minimum(1,(d-t)/0.3)
    return x*env*0.32
def bass(m,d):
    n=int(d*SR); t=tt(n); f=nf(m); x=saw(f,n)+0.6*np.sin(2*np.pi*f/2*t)
    return lp(x,380,4)*np.minimum(1,t/0.01)*np.exp(-t*2.2)*0.55

# ===== ESTILOS MUSICALES: cada pieza lleva uno distinto (no se repite con la anterior)
# Se elige por el número del capítulo; se puede forzar con un archivo musica.txt en la carpeta del capítulo.
ESTILOS=['pop','lofi','trap','synthwave','house','funk','epico','navidad']
import re, zlib
def _elige():
    if os.environ.get('MUSICA'): return os.environ['MUSICA']
    if os.path.exists(R+'musica.txt'):
        v=open(R+'musica.txt').read().strip()
        if v in ESTILOS: return v
    m=re.search(r'(\d+)',sys.argv[1]); base=[e for e in ESTILOS if e!='navidad']
    return base[(int(m.group(1))+1)%len(base)] if m else base[zlib.crc32(sys.argv[1].encode())%len(base)]
ESTILO=_elige()
SEM=zlib.crc32((sys.argv[1]+ESTILO).encode())
rng=np.random.default_rng(SEM%100000)
# progresiones: (raíz, notas del acorde)
P_AM=[(57,[57,60,64]),(53,[53,57,60]),(48,[48,52,55]),(55,[55,59,62])]
P_LOFI=[(50,[53,57,60,64]),(55,[53,59,62,65]),(48,[52,55,59,62]),(57,[55,60,64,67])]
P_TRAP=[(48,[48,51,55]),(44,[48,51,56]),(51,[51,55,58]),(46,[50,53,58])]
P_WAVE=[(52,[52,55,59]),(48,[52,55,60]),(55,[55,59,62]),(50,[54,57,62])]
P_HOUSE=[(53,[56,60,65]),(49,[53,56,61]),(56,[56,60,63]),(51,[55,58,63])]
P_FUNK=[(52,[56,59,62,66]),(52,[56,59,62,66]),(57,[61,64,67,71]),(52,[56,59,62,66])]
P_EPIC=[(50,[50,53,57]),(46,[50,53,58]),(53,[53,57,60]),(48,[52,55,60])]
P_NAV=[(48,[52,55,60]),(57,[57,60,64]),(53,[57,60,65]),(55,[55,59,62])]
# patrones de 16 pasos por compás: k bombo, s caja/palmas, h hat, o hat abierto, b bajo (x raíz, o octava, 5 quinta), l melodía
EST={
 'pop':      dict(bpm=124,prog=P_AM,  cb=2,k='x---x---x---x---',s='----x-------x---',h='--x---x---x---x-',o='--------------x-',b='--x---x---x---x-',l='xxxxxxxxxxxxxxxx',lead='pluck',pad='saw',bass='saw',sn='clap'),
 'lofi':     dict(bpm=82, prog=P_LOFI,cb=4,k='x------x--x-----',s='----x-------x---',h='x-x-x-x-x-x-x-x-',o='',b='x------x--x-----',l='x---x--x---x--x-',lead='ep',pad='warm',bass='sub',sn='rim',swing=.18,lpf=3600,crackle=1),
 'trap':     dict(bpm=140,prog=P_TRAP,cb=8,k='x------x--x-----',s='--------x-------',h='x-x-x-x-xxx-x-xx',o='',b='x------x--x-----',l='x-----x-----x---',lead='bell',pad='warm',bass='808',sn='snare'),
 'synthwave':dict(bpm=100,prog=P_WAVE,cb=4,k='x---x---x---x---',s='----x-------x---',h='x-x-x-x-x-x-x-x-',o='',b='xoxoxoxoxoxoxoxo',l='xxxxxxxxxxxxxxxx',lead='arp',pad='strings',bass='saw',sn='gated'),
 'house':    dict(bpm=122,prog=P_HOUSE,cb=4,k='x---x---x---x---',s='----x-------x---',h='x-x-x-x-x-x-x-x-',o='--x---x---x---x-',b='--x--x----x--x--',l='--x--x-x--x---x-',lead='organ',pad='none',bass='sub',sn='clap'),
 'funk':     dict(bpm=108,prog=P_FUNK,cb=4,k='x-----x---x-----',s='----x--x-x--x---',h='xxxxxxxxxxxxxxxx',o='',b='x--o-x-ox--5-o--',l='-x-x--x--x-x--x-',lead='clav',pad='none',bass='slap',sn='snare',swing=.1),
 'epico':    dict(bpm=90, prog=P_EPIC,cb=4,k='x-----x-x-------',s='--------x-------',h='',o='',b='x-x-x-x-x-x-x-x-',l='xxxxxxxxxxxxxxxx',lead='stacc',pad='strings',bass='saw',sn='tom'),
 'navidad':  dict(bpm=120,prog=P_NAV, cb=4,k='x-------x-------',s='----x-------x---',h='x-xxx-xxx-xxx-xx',o='',b='x---5---x---5---',l='x-x-x---x-x-x---',lead='glock',pad='warm',bass='sub',sn='clap',jingle=1),
}[ESTILO]
print('estilo musical:',ESTILO)
def tono(f,n): return np.sin(2*np.pi*f*tt(n))
def fm(f,n,r,i,dec):
    t=tt(n); return np.sin(2*np.pi*f*t+i*np.exp(-t*dec)*np.sin(2*np.pi*f*r*t))
def lead(m,d):
    n=int(d*SR); t=tt(n); f=nf(m); L=EST['lead']
    if L=='pluck': return pluck(m,d)
    if L=='ep': return (fm(f,n,1,1.6,6)+0.3*tono(2*f,n)*np.exp(-t*8))*np.exp(-t*3.5)*0.17
    if L=='bell': return (fm(f,n,3.5,2.5,4)*np.exp(-t*2.5))*0.14
    if L=='arp': return lp(saw(f,n)+saw(f*1.005,n),2400,2)*np.exp(-t*7)*0.16
    if L=='organ': x=sum(a*tono(f*h,n) for h,a in ((1,1),(2,.6),(3,.4),(4,.25),(6,.12))); return x*np.minimum(1,t/.004)*np.exp(-t*9)*0.11
    if L=='clav': x=np.sign(np.sin(2*np.pi*f*t)+0.7); return bp(x,500,3000)*np.exp(-t*16)*0.2
    if L=='glock': return (tono(f*2,n)+.4*tono(f*2*2.76,n)*np.exp(-t*9)+.2*tono(f*2*5.4,n)*np.exp(-t*16))*np.exp(-t*4)*0.13
    if L=='stacc': return lp(saw(f,n)+saw(f*1.004,n)+saw(f*.996,n),2200,2)*np.minimum(1,t/.01)*np.exp(-t*14)*0.1
def padx(ms,d):
    P=EST['pad']; n=int(d*SR); t=tt(n)
    if P=='none' or n<10: return np.zeros(max(n,1))
    if P=='saw': return pad(ms,d)
    x=np.zeros(n); vib=1+0.003*np.sin(2*np.pi*5*t)
    for m in ms:
        for dt in (-0.1,0.,0.1): x+=saw(nf(m)*2**(dt/12),n) if P=='strings' else tono(nf(m)*2**(dt/12),n)+0.3*tono(2*nf(m),n)
    x=lp(x,1500 if P=='strings' else 900,4)/len(ms)/3
    a=0.9 if P=='strings' else 0.6; env=np.minimum(1,t/a)*np.minimum(1,np.maximum(d-t,0)/0.4)
    return x*env*(0.34 if P=='strings' else 0.42)
def bassx(m,d):
    B=EST['bass']; n=int(d*SR); t=tt(n); f=nf(m)
    if B=='saw': return bass(m,d)
    if B=='sub': return tono(f,n)*np.minimum(1,t/.006)*np.exp(-t*3)*0.6
    if B=='808': ff=f*(1+0.5*np.exp(-t*30)); x=np.sin(2*np.pi*np.cumsum(ff)/SR); return np.tanh(x*2)*np.exp(-t*1.4)*0.5
    if B=='slap': x=saw(f,n)+0.5*tono(f,n); return (lp(x,900,2)+bp(x,1200,4000)*np.exp(-t*30)*0.6)*np.exp(-t*5)*0.5
def snarex():
    S=EST['sn']; n=int(.3*SR); t=tt(n)
    if S=='clap': return clap()
    if S=='rim': return (bp(rng.standard_normal(n),1800,5000)*np.exp(-t*60)+tono(1700,n)*np.exp(-t*80)*.4)*0.6
    if S=='snare': return (bp(rng.standard_normal(n),1200,7000)*np.exp(-t*18)*0.7+tono(190,n)*np.exp(-t*25)*0.5)*0.85
    if S=='gated': n=int(.32*SR); t=tt(n); return (bp(rng.standard_normal(n),900,6000)*0.6+tono(200,n)*0.4*np.exp(-t*20))*(t<0.24)*np.exp(-t*3)*0.75
    if S=='tom': n=int(.6*SR); t=tt(n); f=110*(1+0.5*np.exp(-t*20)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*6)*0.9
def jingle():
    n=int(.16*SR); t=tt(n); x=sum(tono(f,n) for f in (5200,6800,8300))*0.15+hp(rng.standard_normal(n),6000)*0.5
    return x*np.exp(-t*25)*0.3
drums=np.zeros(N); mus=np.zeros(N); duck=np.ones(N)
def duckat(t,depth=.55,rel=.22):
    i=int(t*SR); n=int(rel*SR*1.6); e=1-depth*np.exp(-tt(n)/rel*3)
    j=min(N,i+n); duck[i:j]=np.minimum(duck[i:j],e[:j-i])
SD=60/EST['bpm']/4
def groove(a,b,gain=1.0):
    g=0; prog=EST['prog']; spc=4*EST['cb']; sw=EST.get('swing',0)
    while True:
        t=a+g*SD+(sw*SD if g%2 else 0)
        if t>=b-0.05: break
        i=g%16; ch=prog[(g//spc)%len(prog)]
        if EST['k'][i]=='x': put(drums,kick(1.0*gain),t); duckat(t,.6)
        if EST['s'][i]=='x': put(drums,snarex(),t,.8*gain)
        if EST['h'] and EST['h'][i]=='x': put(drums,hat(),t,(0.8 if i%4==2 else .45)*gain)
        if EST['o'] and EST['o'][i]=='x': put(drums,hat(True),t,.5*gain)
        if EST.get('jingle') and i%2==0: put(drums,jingle(),t,(1 if i%4==0 else .6)*gain)
        c=EST['b'][i]
        if c!='-': put(mus,bassx(ch[0]-12+{'x':0,'o':12,'5':7}[c],SD*1.8 if EST['bass']!='808' else SD*6),t,.9*gain)
        if g%spc==0: put(mus,padx([m+12 for m in ch[1]],min(spc*SD,b-t)),t,.8*gain)
        if EST['l'][i]=='x': nota=ch[1][(g//1)%len(ch[1])]+24+(12 if (g//4)%4==3 and EST['lead'] in ('pluck','arp','glock') else 0); put(mus,lead(nota,SD*3),t,.9*gain)
        g+=1
groove(0.0,FIN-1.2,gain=.66)
put(drums,kick(1.2),FIN-1.25); fin_ch=EST['prog'][0]; put(mus,(pad if EST['pad'] in ('none','saw') else padx)([fin_ch[0]-12]+[m+12 for m in fin_ch[1]],1.25),FIN-1.25,1.2)
if EST.get('crackle'): cr=(rng.random(N)>0.9993)*rng.standard_normal(N)*0.4+lp(rng.standard_normal(N),2500)*0.01; mus+=cr
music=(mus*duck+drums)
if EST.get('lpf'): music=lp(music,EST['lpf'],2)
music*=0.0957/max(1e-6,np.sqrt(np.mean((music*0.42)**2)))  # mismo volumen en todos los estilos
# --- EFECTOS (con variantes: cada pieza suena distinta)
fx=np.zeros(N)
VAR=np.random.default_rng(SEM//7%100000).integers(0,3,8)
def whoosh(d=.5,up=True):
    n=int(d*SR); x=rng.standard_normal(n); tr=tt(n)/d; c=(tr if up else 1-tr); v=VAR[0]
    lo,hi=((200,3500),(120,1800),(600,6000))[v]
    y=np.concatenate([bp(x[i:i+1102],lo+hi*c[i],2*lo+2*hi*c[i]) for i in range(0,n,1102)])[:n]
    if v==1: y+=np.sin(2*np.pi*np.cumsum(180+500*c)/SR)*0.15
    if v==2: y=y*(0.6+0.4*np.sin(2*np.pi*22*tt(n)))
    return y*np.sin(np.pi*tr)**2*0.5
def impact():
    n=int(1.8*SR); t=tt(n); v=VAR[1]
    f0,f1=((30,70),(40,120),(25,55))[v]; f=f0+f1*np.exp(-t*10); b=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.2)
    c=lp(rng.standard_normal(n),5000)*np.exp(-t*3.5)*0.6
    if v==1: c=c*0.4+sum(np.sin(2*np.pi*q*t) for q in (523,787,1163))*np.exp(-t*4)*0.12
    if v==2: c=bp(rng.standard_normal(n),80,900)*np.exp(-t*1.5)*0.7
    return (b*1.1+c)*0.9
def pop(f0=600):
    n=int(.12*SR); t=tt(n); v=VAR[2]; f0=f0*(1,1.5,0.7)[v]
    f=f0*(1+(3,6,-0.4)[v]*t/0.12); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*(35,50,25)[v])*0.5
def ding():
    n=int(.9*SR); t=tt(n); v=VAR[3]
    if v==0: return (np.sin(2*np.pi*1568*t)+0.5*np.sin(2*np.pi*2349*t)+0.25*np.sin(2*np.pi*3136*t))*np.exp(-t*5)*0.22
    if v==1: return sum(np.sin(2*np.pi*f*t)*(t>=k*0.07)*np.exp(-np.maximum(t-k*0.07,0)*6) for k,f in enumerate((1047,1319,1568)))*0.16
    return (np.sin(2*np.pi*880*t)+0.4*np.sin(2*np.pi*880*3.9*t)*np.exp(-t*20))*np.exp(-t*7)*0.25
def tecla():
    n=int(.03*SR); t=tt(n); return bp(rng.standard_normal(n),(1500,900,2500)[VAR[4]],6000)*np.exp(-t*220)*0.5
def glitch(d=.35):
    n=int(d*SR); x=np.sign(np.sin(2*np.pi*rng.choice([110,220,880,1760])*tt(n)))*0.25
    m=(rng.random(n//500+1)>.4).repeat(500)[:n]; return x*m*np.exp(-tt(n)*4)
EV=json.load(open(R+'eventos.json'))
for e in EV:
    k=e['k']; t=e['t']
    if k=='whoosh': put(fx,whoosh(e.get('d',.5)),max(0,t-e.get('d',.5)*.6))
    elif k=='impact': put(fx,impact(),t,.4 if e.get('suave') else 1.0)
    elif k=='pop': put(fx,pop(e.get('f',600)),t)
    elif k=='ding': put(fx,ding(),t)
    elif k=='glitch': put(fx,glitch(),t)
    elif k=='tono':
        for q in range(2):
            n=int(.32*SR); t_=tt(n); y=(np.sin(2*np.pi*1320*t_)+np.sin(2*np.pi*1760*t_))*np.exp(-t_*6)*.18; put(fx,y,t+q*.42)
    elif k=='click':
        n=int(.05*SR); t_=tt(n); put(fx,(bp(rng.standard_normal(n),2000,8000)*np.exp(-t_*260)+np.sin(2*np.pi*1800*t_)*np.exp(-t_*120)*.5)*.7,t)
    elif k=='arranque':
        d=e['d']; n=int(d*SR); t_=tt(n); sp=np.clip(t_/max(.1,d-1.2),0,1)**1.5; f=25+330*sp; ph=2*np.pi*np.cumsum(f)/SR
        y=(np.sin(ph)*.5+np.sin(2*ph)*.25+bp(rng.standard_normal(n),200,1800)*.4*sp)*np.minimum(1,t_/.05)*(.3+.7*sp)*np.minimum(1,(d-t_)/.6); put(fx,y*.55,t)
    elif k=='contador':
        tt0=t
        while tt0<t+e['d']: n=int(.018*SR); t_=tt(n); put(fx,np.sin(2*np.pi*2600*t_)*np.exp(-t_*300)*.35,tt0); tt0+=0.045
    elif k=='dron':
        n=int(e['d']*SR); tt0=tt(n); f=118+6*np.sin(2*np.pi*.7*tt0)+3*np.sin(2*np.pi*2.3*tt0)
        ph=2*np.pi*np.cumsum(f)/SR; x=np.sign(np.sin(ph))*.5+np.sin(2*ph)*.3+np.sin(3.02*ph)*.2
        x=bp(x,180,2400)+bp(rng.standard_normal(n),900,5000)*.25; am=.75+.25*np.sin(2*np.pi*31*tt0)
        put(fx,x*am*.07,0)
    elif k=='teclas':
        tt0=t
        while tt0<t+e['d']: put(fx,tecla(),tt0,.6+rng.random()*.4); tt0+=0.05+rng.random()*0.07
# --- MEZCLA con la voz
voz=np.zeros(N)
for f in T['frases']:
    v=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',R+f"voz/t{f['i']}.wav",'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32).astype(float)
    put(voz,v*(0 if os.environ.get('SINVOZ') else 1),f['t0'])
# la música baja cuando habla Nyx
env=np.abs(voz); env=lp(env,6,1); g=1-0.5*np.clip(env/0.05,0,1)
mix=music*0.42*g + fx*0.8 + voz*1.0
if os.environ.get('DBG'): print('rms musica %.4f pico %.3f  voz %.4f' % (np.sqrt(np.mean((music*0.42)**2)), np.abs(music*0.42).max(), np.sqrt(np.mean(voz[np.abs(voz)>0.01]**2))))
mix=np.tanh(mix*1.1)/np.tanh(1.1)
st=np.stack([mix,mix],1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.0:LRA=11','-ar','48000',os.environ.get('OUT',R+'audio.wav')],input=st.astype(np.float32).tobytes(),check=True)
print('audio ok', FIN)
