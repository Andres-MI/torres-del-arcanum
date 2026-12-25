"""Rejilla con coordenadas para retocar a mano."""
import sys, os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base7 import *; from PIL import ImageDraw
def rejilla(L,f,k=7,nc=3):
    I=Image.new('RGBA',(nc*(80*k+10),-(-len(L)//nc)*(80*k+10)),(111,138,94,255)); d=ImageDraw.Draw(I)
    for i,s in enumerate(L):
        X,Y=i%nc*(80*k+10),i//nc*(80*k+10); I.alpha_composite(s.resize((80*k,)*2,0),(X,Y))
        for t in range(0,80,10): d.line((X+t*k,Y,X+t*k,Y+80*k),fill=(255,255,255,255) if t%20==0 else (190,205,180,255)); d.line((X,Y+t*k,X+80*k,Y+t*k),fill=(255,255,255,255) if t%20==0 else (190,205,180,255)); d.text((X+t*k+1,Y),str(t),fill='yellow'); d.text((X+1,Y+t*k),str(t),fill='yellow')
    I.save(f)
if __name__=='__main__':
    img=Image.open(sys.argv[2]).convert('RGB'); L={n:base(img,n) for n in cv.F}
    for n,s in L.items(): s.save(f'{sys.argv[1]}/out7/{n}_base.png')
    v=list(L.values()); rejilla(v[:6],sys.argv[1]+'/g1.png'); rejilla(v[6:],sys.argv[1]+'/g2.png')
