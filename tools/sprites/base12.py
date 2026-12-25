"""Base 80x80 de los cinco reclutas a partir de la lamina del usuario."""
import sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import convertir as cv
from base7 import limpiar
F={'nervioso':((55,205,285,612),(180,325)),'despistado':((300,230,525,612),(425,335)),'entusiasta':((560,195,785,612),(675,325)),'curiosa':((830,235,1030,612),(938,318)),'aburrido':((1060,225,1310,612),(1192,338))}
ESC=.158; R=105; S=.36
def base(img,n):
    caja,(cx,cy)=F[n]; m0=80; c=Image.new('RGB',(caja[2]-caja[0]+2*m0,caja[3]-caja[1]+m0),tuple(int(v) for v in cv.BG)); c.paste(img.crop(caja),(m0,m0))
    a=np.asarray(c).astype(float); m=cv.mascara(a).astype(float)*255
    b=cv.bulto(np.dstack([a,m]),cx-caja[0]+m0,cy-caja[1]+m0,R*1.35,S); a,al=b[...,:3],b[...,3]/255
    H,W=a.shape[:2]; w,h=round(W*ESC),round(H*ESC); red=lambda ch,k=1:np.asarray(Image.fromarray(ch.astype('float32')).resize((w*k,h*k),Image.BOX))
    A=red(al); rgb=np.dstack([red(a[...,i]*al) for i in range(3)])/np.maximum(A,1e-3)[...,None]
    mn=red(np.where(al>.5,a.mean(-1),255),2); mn=np.minimum.reduce([mn[::2,::2],mn[1::2,::2],mn[::2,1::2],mn[1::2,1::2]])
    lum=rgb.mean(-1); rgb*=np.clip(1-(lum-mn)/np.maximum(lum,1)*.45,.45,1)[...,None]
    bl=np.dstack([nd.gaussian_filter(rgb[...,i],1) for i in range(3)]); rgb=np.clip((rgb+.45*(rgb-bl)-128)*1.06+136,0,255)
    o=np.dstack([rgb,(A>.5)*255]).astype('uint8'); o[A<=.5]=0; s=Image.fromarray(o); s=s.crop(s.getbbox()); print(n,s.size)
    r=Image.new('RGBA',(80,80)); r.alpha_composite(s,((80-s.width)//2,79-s.height)); return limpiar(r)
if __name__=='__main__':
    B=sys.argv[1]; img=Image.open(B+'/reclutas.jpg').convert('RGB'); k=11; I=Image.new('RGBA',(5*44*k,0+72*k),(111,138,94,255)); d=ImageDraw.Draw(I)
    for i,n in enumerate(F):
        s=base(img,n); s.save(f'{B}/out12/{n}_base.png'); I.alpha_composite(s.crop((18,8,62,80)).resize((44*k,72*k),0),(i*44*k,0))
        for t in range(0,44,4): d.line((i*44*k+t*k,0,i*44*k+t*k,72*k),fill=(130,130,130,255)); d.text((i*44*k+t*k,0),str(18+t),fill='yellow')
        for t in range(0,72,4): d.line((i*44*k,t*k,(i+1)*44*k,t*k),fill=(130,130,130,255)); d.text((i*44*k,t*k),str(8+t),fill='yellow')
    I.save(B+'/g12.png')
