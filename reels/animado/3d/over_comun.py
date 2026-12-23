import sys, json, subprocess, numpy as np
A='/tmp/claude-0/s/057954182303/scratchpad/animado'; D='/tmp/claude-0/s/057954182303/scratchpad/m3'
sys.path.insert(0, A)
import eiffel as B
from historia import F, back, eio, AMAR, BLANCO, TINTA, ROSA
from motor_anim import leer
from PIL import Image, ImageDraw
W,H,FPS,SR=1080,1920,30,44100
ROJO=(225,45,50)
def tit(d,x,y,txt,s,col,k,stroke=12):
    if k<=.02: return
    d.text((x,y),txt,font=F(max(8,int(s*k))),fill=col,stroke_width=int(stroke*min(1,k)),stroke_fill=TINTA,anchor='mm')
def sello(img,x,y,txt,k,col=ROJO,s=150,ang=-12):
    if k<=.02: return
    f=F(s); w=int(f.getlength(txt))+80; im=Image.new('RGBA',(w,int(s*1.7)),(0,0,0,0)); g=ImageDraw.Draw(im)
    g.rounded_rectangle([5,5,w-5,s*1.7-5],22,outline=col+(255,),width=14); g.text((w/2,s*.85),txt,font=f,fill=col+(255,),anchor='mm')
    sc=1+1.6*(1-min(1,k)); im=im.resize((int(w*sc),int(s*1.7*sc))).rotate(ang,expand=True)
    img.paste(im,(int(x-im.width/2),int(y-im.height/2)),im)
def cuenta(txt,v,p): return txt.replace('#',f'{int(round(v*eio(p))):,}'.replace(',','.'))
def pildora(img,lt):
    img2=img.convert('RGBA'); ov=Image.new('RGBA',(W,H),(30,20,50,140)); img2.alpha_composite(ov); img.paste(img2.convert('RGB'))
    d=ImageDraw.Draw(img); k=back(lt/.25); w,h=420*k,110*k
    if k>.05: d.rounded_rectangle([540-w,900-h,540+w,900+h],int(h),fill=ROSA,outline=BLANCO,width=10); tit(d,540,900,'+ SÍGUEME',130,BLANCO,k,8)
def dos(d,lt,a,b,sa=110,sb=160): tit(d,540,280,a,sa,BLANCO,back(lt/.3)); tit(d,540,420,b,sb,AMAR,back((lt-.3)/.3))
