from PIL import Image
import sys
sys.path.insert(0,'.')
from avatar import P, render
P['B']=(18,18,24)   # visera
P['n']=(176,128,96) # nariz
# mitad izquierda (16 col); se refleja
HALF = """
................
..........kkkkkk
........kkcCCCCC
.......kcCCccccc
......kcCccccccc
......kccccccccc
.....kcccccccccc
....kkBBBBBBBBBB
...kHHkhhhssssss
..kHHGkhssssssss
..kHHGksswweesss
..kHHGksswweesss
..kHHGkssssssssn
...kkkksssssssnn
......ksbbssssss
......ksbbbsmmmm
.......kbbbbbbbb
........kkbbbbbb
.........kkkkSSS
.......kkkuuLkkS
......kuuuuuLudd
.....kuuuuuuLuud
....kuuUuuuuLuuu
....kuuUuuuuLuuu
....kuuUkuuuLuuu
....kuuUkuuuLUUU
....kuuUkuuuuUuu
....kssskuuuuUuu
....kssskuuuuUUU
.....kkk.kuuuuuu
.........kUUUUUU
.........kpppppp
.........kpppppP
.........kpppppP
.........kpppppP
.........kpppppP
........kzzzzzzk
........kZZZZZZk
.........kkkkkk.
"""
def mirror(h):
    return [r + r[::-1] for r in h.strip('\n').split('\n')]
def base():
    g=[list(r) for r in mirror(HALF)]
    # nariz centrada y ojos: mirada al frente (pupila hacia dentro ya simétrica)
    return g
def var(n):
    g=base()
    if 'hablar' in n:
        g[15][12:20]=list('mkkkkkkm')
        g[16][13:19]=list('bkkkkb')
    if n=='parpadeo':
        for y in (10,11): g[y][7:25]=list('ss'+'s'*14+'ss')
        g[11][8:12]=list('kkkk'); g[11][20:24]=list('kkkk')
    if 'saluda' in n:
        # quitar brazo derecho (cols 27-31, filas 21-29)
        for y in range(21,30):
            for x in range(26,32): g[y][x]='.'
            g[y][26]='k' if y<29 else '.'
        arm={12:'..kkk',13:'.ksssk',14:'.ksssk',15:'.kssk',16:'kuuuk',17:'kuuuk',18:'kuUuk',19:'kuUuk',20:'kuUuk'}
        for y,a in arm.items():
            for i,ch in enumerate(a):
                x=26+i
                if ch!='.': g[y][x]=ch
        for y in range(21,29): g[y][26:28]=list('uk') if y>20 else g[y][26:28]
        g[21][26:30]=list('uuuk')
    if n.startswith('sorpresa'):
        g[14][14:18]=list('kkkk'); g[15][12:20]=list('mkkkkkkm'); g[16][13:19]=list('bkkkkb')
        for x in list(range(9,13))+list(range(19,23)): g[8][x]='k'
    if n.startswith('piensa'):
        g[10][9:13]=list('ween'[:0] or 'eeww'); g[11][9:13]=list('wwww')
        g[10][19:23]=list('eeww'); g[11][19:23]=list('wwww')
        g[15][12:20]=list('ssmmmmss')
    return [''.join(r) for r in g]
if __name__=='__main__':
    names=['base','hablar','parpadeo','saluda','hablar_saluda']
    for n in names: render(var(n)).save(f'av_{n}.png')
    ims=[Image.open(f'av_{n}.png') for n in names[:4]]
    W,H=ims[0].size
    o=Image.new('RGB',(W*4+60,H+20),(30,24,60))
    for i,im in enumerate(ims):o.paste(im,(10+i*(W+13),10),im)
    o.save('hoja_avatar2.png')
