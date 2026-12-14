# Música y efectos del reel 8, generados con código (numpy + scipy)
import numpy as np, json, subprocess
from scipy.signal import butter, sosfilt, sosfiltfilt
import os
R=os.path.dirname(os.path.abspath(__file__))+'/'
SR=44100; T=json.load(open(R+'timeline.json')); FIN=T['fin']; N=int(SR*FIN)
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

drums=np.zeros(N); mus=np.zeros(N); duck=np.ones(N)
PROG=[(57,[57,60,64]),(53,[53,57,60]),(48,[48,52,55]),(55,[55,59,62])]  # Am F C G
def duckat(t,depth=.55,rel=.22):
    i=int(t*SR); n=int(rel*SR*1.6); e=1-depth*np.exp(-tt(n)/rel*3)
    j=min(N,i+n); duck[i:j]=np.minimum(duck[i:j],e[:j-i])
bB=60/116
def groove(a,b,full=True,gain=1.0):
    t=a; k=0
    while t<b-0.05:
        ch=PROG[(k//8)%4]
        put(drums,kick(1.0*gain),t); duckat(t,.6)
        if k%2==1: put(drums,clap(),t,.8*gain)
        put(drums,hat(),t+bB/2,gain); put(drums,hat(),t+bB*.25,.4*gain); put(drums,hat(),t+bB*.75,.4*gain)
        if k%4==3: put(drums,hat(True),t+bB/2,.5*gain)
        put(mus,bass(ch[0]-12,bB*.45),t+bB/2,.9*gain)
        if k%8==0: put(mus,pad([m+12 for m in ch[1]],min(8*bB,b-t)),t,.8*gain)
        if full:
            for s_ in range(4): put(mus,pluck(ch[1][(k*4+s_)%3]+24+(12 if s_==3 else 0)),t+s_*bB/4,.9*gain)
        t+=bB; k+=1
# tensión: ritmo grave, silencio en el despido, y vuelve alegre con la broma
PROG[:]=[(57,[57,60,64]),(57,[57,60,64]),(53,[53,57,60]),(52,[52,56,59])]
D7=F[7]['t0']-0.05; B8=F[8]['t0']-0.05
groove(0.45,D7,full=True,gain=.62)
i=int(0.45*SR); j=int(D7*SR); mus[i:j]=lp(mus[i:j],1400,2)*1.15
put(mus,pad([45,48,51],B8-D7),D7,1.0)
PROG2=[(48,[48,52,55]),(53,[53,57,60]),(55,[55,59,62]),(48,[48,52,55])]
PROG[:]=PROG2
groove(B8+0.2,FIN-1.2,full=True,gain=.8)
put(drums,kick(1.2),FIN-1.25); put(mus,pad([48,60,64,67],1.25),FIN-1.25,1.2)
music=(mus*duck+drums)
# --- EFECTOS
fx=np.zeros(N)
def whoosh(d=.5,up=True):
    n=int(d*SR); x=rng.standard_normal(n); tr=tt(n)/d; c=(tr if up else 1-tr)
    y=np.concatenate([bp(x[i:i+1102],200+3500*c[i],600+7000*c[i]) for i in range(0,n,1102)])[:n]
    return y*np.sin(np.pi*tr)**2*0.5
def impact():
    n=int(1.8*SR); t=tt(n); f=30+70*np.exp(-t*10); b=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.2)
    c=lp(rng.standard_normal(n),5000)*np.exp(-t*3.5)*0.6
    return (b*1.1+c)*0.9
def pop(f0=600):
    n=int(.12*SR); t=tt(n); f=f0*(1+3*t/0.12); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*35)*0.5
def ding():
    n=int(.9*SR); t=tt(n); return (np.sin(2*np.pi*1568*t)+0.5*np.sin(2*np.pi*2349*t)+0.25*np.sin(2*np.pi*3136*t))*np.exp(-t*5)*0.22
def tecla():
    n=int(.03*SR); t=tt(n); return bp(rng.standard_normal(n),1500,6000)*np.exp(-t*220)*0.5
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
    elif k=='alarma':
        n=int(e['d']*SR); t_=tt(n); f=700+250*np.sign(np.sin(2*np.pi*2.5*t_)); y=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*.12*np.minimum(1,(e['d']-t_)/.2); put(fx,lp(y,3000),t)
    elif k=='papel':
        n=int(.35*SR); t_=tt(n); put(fx,bp(rng.standard_normal(n),1500,7000)*np.exp(-t_*9)*np.abs(np.sin(2*np.pi*14*t_))*.5,t)
    elif k=='sello':
        n=int(.3*SR); t_=tt(n); y=np.sin(2*np.pi*(60+120*np.exp(-t_*30))*t_)*np.exp(-t_*14)+lp(rng.standard_normal(n),2500)*np.exp(-t_*40)*.8; put(fx,y*.9,t)
    elif k=='risas':
        tt0=t
        while tt0<t+e['d']:
            n=int(.11*SR); t_=tt(n); f0=300+120*rng.random(); y=bp(np.sign(np.sin(2*np.pi*f0*t_))+.4*rng.standard_normal(n),400,3000)*np.sin(np.pi*t_/.11)*.12; put(fx,y,tt0); tt0+=0.16+rng.random()*.05
    elif k=='redoble':
        tt0=t; d=e['d']
        while tt0<t+d-0.02:
            p=(tt0-t)/d; n=int(.06*SR); t_=tt(n); y=bp(rng.standard_normal(n),180,2500)*np.exp(-t_*45)*(.35+.65*p)
            put(fx,y*.9,tt0); tt0+=0.11-0.07*p
    elif k=='aplauso':
        d=e['d']; tt0=t
        while tt0<t+d:
            p=(tt0-t)/d; put(fx,clap()*.35*(1-p),tt0+rng.random()*.02); tt0+=0.012+rng.random()*0.03
    elif k=='teclas':
        tt0=t
        while tt0<t+e['d']: put(fx,tecla(),tt0,.6+rng.random()*.4); tt0+=0.05+rng.random()*0.07
# --- MEZCLA con la voz
voz=np.zeros(N)
for f in T['frases']:
    v=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',R+f"voz/t{f['i']}.wav",'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32).astype(float)
    put(voz,v,f['t0'])
# la música baja cuando habla Nyx
env=np.abs(voz); env=lp(env,6,1); g=1-0.5*np.clip(env/0.05,0,1)
mix=music*0.42*g + fx*0.8 + voz*1.0
mix=np.tanh(mix*1.1)/np.tanh(1.1)
st=np.stack([mix,mix],1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.0:LRA=11','-ar','48000',R+'audio.wav'],input=st.astype(np.float32).tobytes(),check=True)
print('audio ok', FIN)
