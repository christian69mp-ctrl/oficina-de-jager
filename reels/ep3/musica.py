# Música y efectos del reel 1, generados con código (numpy + scipy)
import numpy as np, json, subprocess
from scipy.signal import butter, sosfilt, sosfiltfilt
import os
R=os.path.dirname(os.path.abspath(__file__))+'/'
SR=44100; T=json.load(open(R+'timeline.json')); FIN=T['fin']; N=int(SR*FIN)
rng=np.random.default_rng(7)
W={w['w']:w for w in T['palabras']}
F={f['i']:f for f in T['frases']}
WK={k['w'].lower().strip('¡!¿?.,:…'):k for k in T['palabras']}
A1=F[3]['t0']; JEFE=[w for w in T['palabras'] if w['f']==6 and w['w']=='jefe.'][0]['t0']; SI=[w for w in T['palabras'] if w['f']==6 and w['w']=='sí.'][0]['t0']; T7=F[7]['t0']-0.05; T8=F[8]['t0']-0.05; DROP=A1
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
# --- Intro: pulso filtrado y subida hasta la puerta
bB=60/124; t=0.0; k=0
while t<DROP-0.05:
    ch=PROG[(k//8)%4]
    if t>1.4: put(drums,kick(.75),t); duckat(t,.4)
    put(drums,hat(),t+bB/2,.6); put(mus,bass(ch[0]-12,bB*.45),t+bB/2,.6)
    if k%8==0: put(mus,pad([m+12 for m in ch[1]],8*bB),t,.6)
    t+=bB; k+=1
i0=int(0*SR); j0=int(DROP*SR); mus[i0:j0]=lp(mus[i0:j0],900,2)
r0=max(0,DROP-2.2); n=int((DROP-r0)*SR); x=rng.standard_normal(n); tr=tt(n)/(DROP-r0)
x=np.concatenate([bp(x[i:i+2205],300+6000*tr[i]**2,700+9000*tr[i]**2) for i in range(0,n,2205)])[:n]; put(mus,x*tr**2*0.45,r0)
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
groove(DROP,JEFE-0.2)
# el móvil: suspense hasta el «sí»
put(mus,pad([48,52,55],SI-JEFE+0.2),JEFE-0.2,1.1)
r0=JEFE; n=int((SI-r0)*SR); x=rng.standard_normal(n); tr=tt(n)/(SI-r0)
x=np.concatenate([bp(x[i:i+2205],300+6000*tr[i]**2,700+9000*tr[i]**2) for i in range(0,n,2205)])[:n]; put(mus,x*tr**2*0.4,r0)
groove(SI,T7)
# de noche: filtrado y soñador
groove(T7,T8,full=False,gain=.8)
i,j=int(T7*SR),int(T8*SR); mus[i:j]=lp(mus[i:j],650,2)*1.3; drums[i:j]=lp(drums[i:j],900,2)
groove(T8,FIN-1.2)
put(drums,kick(1.2),FIN-1.25); put(mus,pad([45,57,60,64],1.25),FIN-1.25,1.2)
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
    put(voz,v,f['t0'])
# la música baja cuando habla Nyx
env=np.abs(voz); env=lp(env,6,1); g=1-0.5*np.clip(env/0.05,0,1)
mix=music*0.42*g + fx*0.8 + voz*1.0
mix=np.tanh(mix*1.1)/np.tanh(1.1)
st=np.stack([mix,mix],1)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.0:LRA=11','-ar','48000',R+'audio.wav'],input=st.astype(np.float32).tobytes(),check=True)
print('audio ok', FIN)
