# Avatar pixel de Christian: gorra negra, cascos blancos, sudadera azul claro.
from PIL import Image
P = {
 '.': None,
 'k': (14,14,20),     # contorno
 'c': (28,28,34),     # gorra
 'C': (48,48,58),     # brillo gorra
 'h': (40,30,26),     # pelo
 's': (226,178,140),  # piel
 'S': (196,146,110),  # sombra piel
 'b': (92,70,58),     # barba corta
 'e': (20,20,24),     # ojo
 'w': (250,250,250),  # blanco ojo
 'm': (150,70,70),    # boca
 'H': (236,232,224),  # cascos
 'G': (190,186,180),  # sombra cascos
 'u': (156,186,214),  # sudadera
 'U': (120,150,182),  # sombra sudadera
 'L': (196,218,236),  # luz sudadera
 'd': (230,236,242),  # cordones
 'p': (40,44,60),     # pantalón
 'P': (28,30,44),
 'z': (240,240,240),  # zapas
 'Z': (180,180,190),
}
BASE = """
................................
...........kkkkkkkkkk...........
.........kkcCCCCCCccckk.........
........kcCCCccccccccccck.......
.......kcCccccccccccccccck......
.......kcccccccccccccccccck.....
......kkkkkkkkkkkkkkkkkkkkkkk...
......kHHkhhssssssssshhkHHk.....
.....kHHGkhssssssssssshkGHHk....
.....kHHGksswwesssswwessskGHHk..
.....kHHGksswwesssswwessskGHHk..
.....kHHGkssssssSsssssssskGHHk..
......kkkksssssSSsssssssskkk....
.........ksbbssssssssbbsk.......
.........ksbbbmmmmmmbbbsk.......
..........kbbbbbbbbbbbbk........
...........kkbbbbbbbbkk.........
.........kkkkkSSSSSSkkkkk.......
.......kkuuuLkkSSSSkkLuuukk.....
......kuuuuuLuddkkkddLuuuuuk....
.....kuuuuuuLuudUUUdduLuuuuuk...
.....kuuUuuuLuuudUdduuLuuuUuuk..
....kuuuUuuuLuuuudduuuLuuuUuuk..
....kuuuUuuuLuuuuuuuuuLuuuUuuk..
....kuuuUuuuLuuuuuuuuuLuuuUuuk..
....kuuUkuuuLUUUUUUUUULuuukUuuk.
....kuuUkuuuuUuuuuuuuUuuuukUuuk.
....kssskuuuuUuuuuuuuUuuuukssk..
....kssskuuuuUUUUUUUUUuuuuksssk.
.....kkk.kuuuuuuuuuuuuuuuk.kkk..
.........kUUUUUUUUUUUUUUUk......
.........kppppppppppppppk.......
.........kpppppPkkPpppppk.......
.........kpppppPk.kPppppk.......
.........kpppppPk.kPppppk.......
.........kpppppPk.kPppppk.......
........kzzzzzzk...kzzzzzzk.....
........kZZZZZZk...kZZZZZZk.....
.........kkkkkk.....kkkkkk......
"""
def grid(txt): return [r for r in txt.strip('\n').split('\n')]
def render(rows, scale=16):
    W = max(len(r) for r in rows); Hh = len(rows)
    im = Image.new('RGBA', (W, Hh), (0,0,0,0))
    for y,r in enumerate(rows):
        for x,ch in enumerate(r):
            c = P.get(ch)
            if c: im.putpixel((x,y), c+(255,))
    return im.resize((W*scale, Hh*scale), Image.NEAREST)
def variante(nombre):
    g = [list(r) for r in grid(BASE)]
    if nombre in ('hablar','hablar_saluda'):
        g[14] = list(".........ksbbbmkkkkmbbbsk.......")
    if nombre == 'parpadeo':
        for y in (9,10):
            g[y] = list(".....kHHGkssssssssssssssskGHHk..")
        g[10] = list(".....kHHGksskkkssssskkksskGHHk..")
    if nombre.endswith('saluda'):
        # brazo derecho levantado
        for y in range(18,29):
            row = g[y]
            for x in range(25,32):
                if x < len(row) and row[x] != '.': row[x] = '.'
            if y >= 18: row[-6:] = list('k.....')[:0] or row[-6:]
        arm = ["..........................kkk...",
               ".........................ksssk..",
               ".........................ksssk..",
               "........................kuuuk...",
               ".......................kuuuk....",
               "......................kuuUk.....",
               ".....................kuuUk......"]
        for i,a in enumerate(arm):
            y = 11+i
            for x,ch in enumerate(a):
                if ch != '.': g[y][x] = ch
        for y in range(18,29):
            if g[y][25] in 'u': g[y][25]='k'
    return [''.join(r) for r in g]
if __name__ == '__main__':
    import sys
    out = sys.argv[1]
    for n in ('base','hablar','parpadeo','saluda','hablar_saluda'):
        render(variante(n)).save(f'{out}/avatar_{n}.png')
