"""Base 'a mano': nariz original, paleta corta comun, sombras planas, contorno firme, sin pixeles sueltos."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
from collections import Counter
import convertir as cv
PALETA='''1a1423 2f2438 7a3b33 b5694d e09a6f f7c99b 4a2a26 7b4a35 a56c48 232a5c 34499a 5470c8 8fa8e8 123f4f 1f6f7a 3aa6a4 86dccb 1f3d2b 3b6b35 6c9a3c aecb5a
3b1f5c 65349a 9457c4 c795e6 4d1733 8a2745 c24a5c 8c2a1c cf4a22 f0812e fbc04a fff0a0 3a2220 6a4029 97643a c7944f e9cf92 3c3f52 666c80 9aa0b0 cfd2da fffdf5 f3e6c8 cfb98f 23223d 3a3858 e070a0 7fe6ff d8fbff'''.split()
P=np.array([[int(h[i:i+2],16) for i in(0,2,4)] for h in PALETA],float); INK=P[0]
def lab(c):
    c=np.asarray(c,float)/255; c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92); x=c@np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]])/[.9505,1,1.089]
    f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116); return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
PL=lab(P)
def limpiar(im,humo=False):
    a=np.asarray(im).astype(float); op=a[...,3]>0; rgb=a[...,:3]
    # aplana degradados: mediana 3x3 solo en zonas suaves (no en ojos ni contornos)
    med=np.dstack([nd.median_filter(rgb[...,i],3) for i in range(3)]); borde=np.abs(rgb-med).max(-1)>38; rgb=np.where((borde|~nd.binary_erosion(op))[...,None],rgb,med)
    L=lab(rgb); L[...,0]=50+(L[...,0]-50)*1.12+2; L[...,1:]*=1.12
    idx=((L[:,:,None]-PL)**2*[.8,1,1]).sum(-1).argmin(-1); idx[~op]=-1
    H,W=idx.shape
    for _ in range(2):                                    # quita pixeles huerfanos
        n=idx.copy()
        for y in range(1,H-1):
            for x in range(1,W-1):
                if idx[y,x]<0: continue
                v=[idx[y+j,x+i] for j in(-1,0,1) for i in(-1,0,1) if i or j]; 
                if v.count(idx[y,x])==0:
                    c=Counter(q for q in v if q>=0).most_common(1)
                    if c and c[0][1]>=3: n[y,x]=c[0][0]
        idx=n
    lb,k=nd.label(idx>=0,np.ones((3,3))); t=nd.sum(idx>=0,lb,range(1,k+1)); idx[np.isin(lb,[i+1 for i in range(k) if t[i]<3])]=-1
    # contorno: en el cuerpo principal, el borde claro pasa a tinta
    cuerpo=lb==(int(np.argmax(t))+1); op=idx>=0; orilla=cuerpo&op&~nd.binary_erosion(op,nd.generate_binary_structure(2,1))
    o=np.zeros((H,W,4),'uint8'); o[op,:3]=P[idx[op]]; o[op,3]=255
    luz=lab(o[...,:3])[...,0]; vivo=(o[...,0]>225)&(o[...,2]<175)&(o[...,1]>110)     # llamas y chispas sin contorno
    gris=(np.ptp(o[...,:3].astype(int),axis=-1)<40)&(np.arange(H)[:,None]<32) if humo else np.zeros((H,W),bool)
    m=orilla&(luz<62)&~gris&~vivo; o[m,:3]=INK
    return Image.fromarray(o)
def base(img,n):
    caja,nz,md=cv.F[n]; b=cv.bulto
    orig=(cv.nariz,cv.bulto)
    cv.nariz=lambda a,*k:a; cv.bulto=lambda arr,cx,cy,R,s:arr if s==.5 else b(arr,cx,cy,R,.24)
    try: s=cv.convertir(img,n,caja,nz,md,ncol=80)
    finally: cv.nariz,cv.bulto=orig
    return limpiar(s,n in('explosivo','elemental'))
