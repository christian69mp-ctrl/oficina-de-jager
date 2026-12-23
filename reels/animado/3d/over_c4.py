from over_comun import *

def over(img,nom,lt,final):
    d=ImageDraw.Draw(img)
    if nom=='s_hook':  # fijo desde el fotograma 1 (gancho y empalme del bucle)
        tit(d,540,230,'LA GUERRA',120,BLANCO,1); tit(d,540,370,'MÁS CORTA',150,AMAR,1)
    elif nom=='s_38': tit(d,540,300,cuenta('# MINUTOS',38,lt/1.2),170,AMAR,back(lt/.25))
    elif nom=='s_isla': tit(d,540,250,'1896',130,BLANCO,back(lt/.3)); tit(d,540,400,'ZANZÍBAR',160,AMAR,back((lt-.35)/.3))
    elif nom=='s_muere': tit(d,540,280,'EL SULTÁN',120,BLANCO,back(lt/.3)); tit(d,540,410,'MURIÓ',150,AMAR,back((lt-.3)/.3))
    elif nom=='s_khalid': tit(d,540,280,'SU PRIMO',110,BLANCO,back(lt/.3)); tit(d,540,410,'KHALID',160,AMAR,back((lt-.3)/.3))
    elif nom=='s_sultan': tit(d,540,300,'¡SULTÁN!',170,AMAR,back(lt/.25))
    elif nom=='s_problema': tit(d,540,300,'PERO…',170,BLANCO,back(lt/.25))
    elif nom=='s_otro': tit(d,540,280,'QUERÍAN',110,BLANCO,back(lt/.3)); tit(d,540,410,'A OTRO',160,AMAR,back((lt-.3)/.3))
    elif nom=='s_nosale': sello(img,540,420,'NO',back((lt-.25)/.3),s=200)
    elif nom=='s_hombres': tit(d,540,300,cuenta('~#',3000,lt/1.0),190,AMAR,back(lt/.25)); tit(d,540,460,'HOMBRES',110,BLANCO,back((lt-.2)/.3))
    elif nom=='s_canones': tit(d,540,300,'CAÑONES',150,BLANCO,back(lt/.3))
    elif nom=='s_nueve': tit(d,540,300,'9:00',200,AMAR,back((lt-.45)/.25))
    elif nom=='s_fuego': tit(d,540,300,'¡FUEGO!',190,(255,120,60),back(lt/.2))
    elif nom=='s_hunde': sello(img,540,380,'HUNDIDO',back((lt-1.4)/.3),s=130)
    elif nom=='s_bandera': tit(d,540,300,cuenta('# MIN',38,lt/2.5),190,AMAR,back(lt/.25))
    elif nom=='s_fin': tit(d,540,280,'FIN DE',120,BLANCO,back(lt/.3)); tit(d,540,420,'LA GUERRA',150,AMAR,back((lt-.3)/.3))
    elif nom=='s_huye': tit(d,540,300,'¡A ESCONDERSE!',120,AMAR,back(lt/.3))
    elif nom=='s_herido': tit(d,540,300,cuenta('# HERIDO',1,lt/.6),160,AMAR,back(lt/.25))
    elif nom=='s_sigueme':
        img2=img.convert('RGBA'); ov=Image.new('RGBA',(W,H),(30,20,50,140)); img2.alpha_composite(ov); img.paste(img2.convert('RGB'))
        d=ImageDraw.Draw(img); k=back(lt/.25); w,h=420*k,110*k
        if k>.05: d.rounded_rectangle([540-w,900-h,540+w,900+h],int(h),fill=ROSA,outline=BLANCO,width=10); tit(d,540,900,'+ SÍGUEME',130,BLANCO,k,8)
    elif nom=='s_loco': tit(d,540,300,'LO MÁS LOCO…',130,AMAR,back(lt/.3))
    elif nom=='s_paga': tit(d,540,280,'LA FACTURA',140,AMAR,back(lt/.3)); tit(d,540,420,'DE LAS BALAS',110,BLANCO,back((lt-.3)/.3))

EXTRA={'impacto':['s_fuego','s_destroza','s_hunde','s_nosale'],'riser':['s_problema','s_nueve','s_loco']}
