"""Version 6: cejas del Archimago del Tiempo."""
import sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import mano8 as m8, caras10 as c10
from caras10 import *
m7.C.update(q=(196,128,88,255),ala=(150,60,36,255),pT=(74,140,134,255),pM=(126,84,150,255),t2=(18,63,79,255),m2=(59,31,92,255)); c10.PIEL='q'
def tiempo(s):
    m8.tiempo(s)
    mapa(s,30,26,""".SSSSSSSSSSSSSSss..
.SSSSSSSSSSSSSSss..
.SSSWWWSSSWWWSSSs..
.SSWWWWWSWWWWWSSs..
.SWWWGWWSWWGWWWSs..
.WWWGWWGSGWWGWWWs..
WWWGWWGuSuGWWGWWWs.
WWGWWGusSsuGWWGWWW.
WGWWGusSSSsuGWWGWWu
GWWGusSSSSssuGWWGWu
GWGurrSnnnsrruGWGGu""".split('\n'),dict(S='S',s='S1',u='S2',d='S3',W='W',G='G',n='S2',r='P'))
OJ['tiempo']=tiempo
if __name__=='__main__':
    B=sys.argv[1]; out=B+'/out11'; L=[]
    for n in EDIT:
        if 1:
            s=N(grumos(Image.open(f'{B}/out7/{n}_base.png').convert('RGBA'),CARA[n]))
            if n!='tiempo': getattr(m8,n)(s)
            if n in OJ: OJ[n](s)
        s.contorno(); s.im.save(f'{out}/{n}_80.png'); L.append(s.im)
    k=5; w=80*k+8; P=Image.new('RGBA',(4*w+8,3*w+8),(111,138,94,255))
    for i,q in enumerate(L): P.alpha_composite(q.resize((80*k,)*2,0),(8+i%4*w,8+i//4*w))
    P.save(f'{out}/vista_previa.png'); print('ok')
