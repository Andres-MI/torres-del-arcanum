"""Nervioso y Entusiasta: cara integrada (sombra del ala, lado en penumbra, parpado en vez de cerco)."""
import sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import reclutas12 as r12
from reclutas12 import *
CL.update(r='S1',v='B1')
CARAS['nervioso']=(30,30,""".........zzzzzzz...
....v..zzzhhzzhzz..
....v.zzhhsssszhhz.
....vzzhsssssssszz.
....vzsshhhhsshhhs.
....vzsswwwwsswwws.
.hzzvzsswwkksswkks.
hzszzzsswwkksswkks.
hzmszzsszwwzsszwzsk
hzszzzsssszzssszssk
.hzzzzcssssssszmssk
..hhhzcssssssssssk.
....hzzssssshhhssk.
.....hzsssshssshk..
.....hzzssssszzsk..
......hzzsssssk....
......zzzzzzzk.....""")
CARAS['entusiasta']=(30,30,"""......zzhhhhzzzhhhz...
.....zzhsssssssssshz..
.....zssssssssssssszz.
.....zsshhhhssshhhssz.
.....zsswwwwssswwwssz.
.hzz.zsswkkwssswkkssz.
hzszzzsswkkwssswkkssz.
hzmszzsszwwzssszwzssz.
hzszzzrrssssssszsssrz.
.hzzzzrrsssssszmsssrz.
..hhhzsshssssssssshssk
.....zssshhhhhhhhhssk.
.....zssshwwwwwwwhsk..
.....hzssshwwwwwhssk..
......hzssshhhhhssk...
.......hzzssssssz.....
.........zzzzzz.......""")
_det=r12.detalle
def detalle(s,n):
    _det(s,n)
    if n=='entusiasta':                      # cinta del gorro en dos tonos, sin pixeles sueltos
        for y,(a,b) in {22:(37,46),23:(34,47),24:(32,44),25:(31,36),26:(30,34),27:(30,32)}.items(): s.d('B',*rows({y:(a,b)}))
        s.d('B1',*rows({23:(41,47),24:(36,44),25:(33,36),26:(31,34),27:(30,32),28:(29,30)})); s.d('B2',(47,23),(46,22),(30,27)); s.d('K',(51,38),(51,39),(51,40)); s.d('V1',*caja(36,19,3,2)); s.d('V2',*caja(36,21,3,1)); s.d('V3',(36,20),(38,19)); s.d('V2',(42,21))
r12.detalle=detalle
if __name__=='__main__':
    B=sys.argv[1]; k=20; I=Image.new('RGBA',(1600,800),(111,138,94,255))
    for i,n in enumerate(['nervioso','entusiasta']):
        q=crear(B,n); q.save(f'{B}/out12/recluta_{n}_80.png'); I.alpha_composite(q.crop((20,12,60,52)).resize((800,800),0),(i*800,0))
    if len(sys.argv)>2:
        from PIL import ImageDraw
        d=ImageDraw.Draw(I)
        for t in range(0,80,2): d.line((t*k,0,t*k,800),fill=(120,120,120,255)); d.text((t*k,0),str(20+t%40),fill='yellow'); d.line((0,t*k,1600,t*k),fill=(120,120,120,255)); d.text((0,t*k),str(12+t),fill='yellow')
    I.save(B+'/z.png')
