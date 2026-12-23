from over_comun import *
def rec(img,lt):
    d=ImageDraw.Draw(img); 
    if int(lt*2)%2==0: d.ellipse([70,150,120,200],fill=(230,40,40))
    tit(d,215,175,'REC',70,BLANCO,1,6)
def over(img,nom,lt,final):
    d=ImageDraw.Draw(img)
    if nom=='s_hook': tit(d,540,230,'ATRACÓ 2 BANCOS',105,BLANCO,1); tit(d,540,370,'SIN MÁSCARA',150,AMAR,1)
    elif nom=='s_sonrie': rec(img,lt); tit(d,540,330,'SONRIENDO',150,AMAR,back(lt/.25))
    elif nom=='s_nombre': dos(d,lt,'McARTHUR','WHEELER',110,160)
    elif nom=='s_plan': dos(d,lt,'SU PLAN:','ZUMO DE LIMÓN',110,120)
    elif nom=='s_tinta': tit(d,540,300,'TINTA INVISIBLE',115,AMAR,back(lt/.3))
    elif nom=='s_piensa': tit(d,540,300,'¿Y SI…?',190,AMAR,back(lt/.25))
    elif nom=='s_foto': tit(d,540,300,'LA PRUEBA',160,AMAR,back(lt/.25))
    elif nom=='s_mal': tit(d,540,300,'NO SALÍA',170,AMAR,back(lt/.25))
    elif nom=='s_funciona': sello(img,540,420,'FUNCIONA',back((lt-.2)/.3),col=(60,170,80),s=120)
    elif nom=='s_banco1': tit(d,540,300,'BANCO 1',180,AMAR,back(lt/.25))
    elif nom=='s_banco2': tit(d,540,300,'BANCO 2',180,AMAR,back(lt/.25))
    elif nom=='s_noticias': tit(d,540,300,'EN LA TELE',160,AMAR,back(lt/.25))
    elif nom=='s_policia': tit(d,540,300,'TOC TOC',180,AMAR,back(lt/.25))
    elif nom=='s_video': tit(d,540,300,'¿¡QUÉ!?',190,AMAR,back(lt/.2))
    elif nom=='s_zumo': dos(d,lt,'«PERO SI','LLEVABA ZUMO»',110,120)
    elif nom=='s_sigueme': pildora(img,lt)
    elif nom=='s_loco': tit(d,540,300,'LO MÁS LOCO…',130,AMAR,back(lt/.3))
    elif nom=='s_psico': tit(d,540,300,'2 PSICÓLOGOS',140,AMAR,back(lt/.25))
    elif nom=='s_curva': tit(d,540,300,'EL QUE MENOS SABE…',90,AMAR,back(lt/.3)); tit(d,540,420,'…MÁS SEGURO ESTÁ',90,BLANCO,back((lt-1.2)/.3))
    elif nom=='s_efecto': dos(d,lt,'EFECTO','DUNNING-KRUGER',110,105)
EXTRA={'impacto':['s_funciona','s_policia','s_video','s_mal'],'riser':['s_foto','s_loco','s_curva']}
