"""Version 5: Explosivo y Chiflado con la cara redibujada entera a partir de la pose original."""
import sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mano8 as m8, ojos9 as o9
from ojos9 import *
def mapa(s,x0,y0,filas,cl):
    for j,f in enumerate(filas):
        assert len(f)==len(filas[0]),(y0+j,len(f))
        for i,c in enumerate(f):
            if c!='.': s.d(cl[c],(x0+i,y0+j))
def explosivo(s):
    mapa(s,29,36,""".hhsshhhhhhsssshhhh.
.hseeeshhhseeeeshhh.
.hsddssssssdddsshhh.
.hdwwdssssdwwwdshhh.
.dwwwwdssdwwwwwdshh.
.dwkkwdssdwkkwwdsll.
.dwkkwdssdwkkwwdsll.
.sdwwdsnnsdwwwdssls.
.ssddssnnssdddossdh.
.lsskkkkkkkksooshh..
.llkwwwwwwkkksoshh..
.hlkkkkkkkkkksshh...
..hlkkttttkkkssh....
...hlkkkkkkkssh.....
....hhssssssshh.....""".split('\n'),dict(h='B2',s=PIEL,l='S1',e='K',d='S3',w='W',k='K',n='S2',o='B1',t='R'))
def chiflado(s):
    o9.chiflado(s); s.d('S',*caja(31,29,17,8))
    s.d('S',*caja(40,28,9,2)); s.d('ala',*rows({26:(38,48),27:(39,49)})); s.d('B2',*rows({28:(40,49)}),*rows({26:(31,37)}),(38,27))
    mapa(s,30,27,"""...WWWW............
.WWWWWWWWs.........
.WWgggggWWssWWWWW..
gssddddsssWWWWWWWs.
gsdwwwwdssssdddsss.
gdwwTTTwdssdwwwdss.
gdwwTkTwdsdwkkwwds.
gdwwTTTwdnnwkkwwds.
gsdwwwwdnnndwwwdss.
gsruuuusnnnsuuurrs.""".split('\n'),dict(W='W',g='G1',s='S',d='S3',w='W',T='T2',k='K',n='S1',u='S1',r='P'))
    s.d('S2',(39,36),(40,36),(38,36)); s.d('W',(34,32))
PIEL='S2'
OJ.update(explosivo=explosivo,chiflado=chiflado)
if __name__=='__main__':
    B=sys.argv[1]; out=B+'/out10'; L=[]
    m7.C['q']=(196,128,88,255); PIEL='q'; m7.C['ala']=(150,60,36,255)      # piel tostada, mas clara que el pelo y la ropa
    for n in EDIT:
        s=N(grumos(Image.open(f'{B}/out7/{n}_base.png').convert('RGBA'),CARA[n])); getattr(m8,n)(s)
        if n in OJ: OJ[n](s)
        s.contorno(); s.im.save(f'{out}/{n}_80.png'); L.append(s.im)
    k=5; w=80*k+8; P=Image.new('RGBA',(4*w+8,3*w+8),(111,138,94,255))
    for i,q in enumerate(L): P.alpha_composite(q.resize((80*k,)*2,0),(8+i%4*w,8+i//4*w))
    P.save(f'{out}/vista_previa.png'); print('ok')
