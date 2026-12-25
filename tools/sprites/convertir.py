"""Convierte la lamina de magos del usuario en sprites de 80x80 con fondo transparente."""
import sys, os, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
SRC,OUT=(sys.argv+["",""])[1:3]; LADO=80; ESC=.36; UP=3
BG=np.array([235,219,186.])
# nombre: caja en la lamina, nariz (x,y en la lamina), modo ('pinta' radio | 'bulto' radio), limpieza de huecos
F={'novato':((217,60,437,227),(314,129),('pinta',6)),'estudiante':((512,28,660,224),(543,146.5),('pinta',5)),
'explosivo':((742,20,920,226),(819.5,118),('pinta',5.5)),'escoba':((940,60,1182,226),(1107.5,108.5),('pinta',5.2)),
'elemental':((236,262,432,467),(314,347.5),('bulto',17)),'botanica':((455,284,690,467),(581,353),('pinta',5.2)),
'ilusionista':((714,274,940,467),(820,340),('bulto',17)),'escribano':((1004,296,1180,467),(1104,359),('bulto',16)),
'tiempo':((236,514,450,711),(312.5,583.5),('bulto',17)),'cristal':((480,514,702,711),(567.5,593),('pinta',5)),
'dormilon':((742,528,912,711),(808.5,586),('bulto',18)),'chiflado':((996,508,1202,711),(1074,586.5),('bulto',17))}
HALO={'cristal':(480,514,560,602),'ilusionista':(892,300,934,336),'escribano':(1116,340,1160,368)}   # brillos difusos que se quitan
def mascara(a,n='',caja=(0,0)):
    k=(a@BG)/(BG@BG); dev=np.abs(a-k[...,None]*BG).max(-1); bright=(k>1.0)&(k<1.05)
    y=np.arange(a.shape[0])[:,None]/a.shape[0]            # la sombra solo esta abajo; arriba lo gris es humo
    fondo=(k>np.where(y>.6,.66,.91))&(k<1.06)&(dev<13)
    if n in HALO:
        x0,y0,x1,y1=HALO[n]; z=np.zeros_like(fondo); z[y0-caja[1]:y1-caja[1],x0-caja[0]:x1-caja[0]]=1
        fondo|=z&(a.min(-1)>(150 if n!='cristal' else 178))
    if n=='dormilon': fondo[:568-caja[1],762-caja[0]:786-caja[0]]=1   # Zzz originales: se redibujan en extras()
    lab,n=nd.label(fondo); borde=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    fuera=np.isin(lab,list(borde))
    claro=(k>.95)&(k<1.05)&(dev<7); l2,m=nd.label(claro&~fuera)  # huecos encerrados (entre baston y tunica)
    if m:
        t=nd.sum(np.ones_like(l2),l2,range(1,m+1)); fuera|=np.isin(l2,[i+1 for i in range(m) if t[i]>45])
    fg=~fuera; l3,n3=nd.label(fg,np.ones((3,3))); t=nd.sum(fg,l3,range(1,n3+1))
    return np.isin(l3,[i+1 for i in range(n3) if t[i]>=9])
def bulto(arr,cx,cy,R,s):
    h,w=arr.shape[:2]; Y,X=np.mgrid[:h,:w].astype(float); dx,dy=X-cx,Y-cy; d=np.hypot(dx,dy)/R
    f=np.where(d<1,1-s*(1-np.clip(d,0,1)**2)**1.5,1)
    return np.stack([nd.map_coordinates(arr[...,i],[cy+dy*f,cx+dx*f],order=1,mode='nearest') for i in range(arr.shape[2])],-1)
def nariz(a,cx,cy,r):
    zona=a[int(cy-r):int(cy+r),int(cx-r*1.4):int(cx+r*1.4)].reshape(-1,3); lum=zona.sum(1); piel=np.median(zona[lum>np.percentile(lum,45)],0)
    im=Image.fromarray(a.clip(0,255).astype('uint8')); d=ImageDraw.Draw(im); t=lambda v:tuple(int(x) for x in np.clip(v,0,255))
    b=lambda q,o=0,p=0:(cx+o-q*1.12,cy+p-q*.95,cx+o+q*1.12,cy+p+q*.95)
    d.ellipse(b(r*1.16),fill=t(piel*[.48,.30,.28])); d.ellipse(b(r*.94),fill=t(piel*[1.0,.72,.64])); d.ellipse(b(r*.72,-r*.16,-r*.16),fill=t(piel*[1.08,.84,.76])); d.ellipse(b(r*.26,-r*.38,-r*.38),fill=t(piel*[1.15,1.15,1.12]))
    return np.asarray(im).astype(float)
def convertir(img,n,caja,nz,modo,esc=ESC,lado=LADO,ncol=48):
    c=img.crop(caja); m=mascara(np.asarray(c).astype(float),n,caja).astype(float)
    a=np.asarray(c.resize((c.width*UP,c.height*UP),Image.LANCZOS)).astype(float); m=np.asarray(Image.fromarray((m*255).astype('uint8')).resize((c.width*UP,c.height*UP),Image.BILINEAR)).astype(float)
    cx,cy=(nz[0]-caja[0])*UP,(nz[1]-caja[1])*UP
    a4=bulto(np.dstack([a,m]),cx,cy-2*UP,46*UP,.26)                    # cabezon
    if modo[0]=='bulto': a4=bulto(a4,cx,cy,modo[1]*1.1*UP,.5)          # narizon
    a,m=a4[...,:3],a4[...,3]
    if modo[0]=='pinta': a=nariz(a,cx,cy,modo[1]*1.45*UP)
    # reduccion por area ponderada con alfa + realce, para que el contorno oscuro no se pierda
    W,H=round(c.width*esc),round(c.height*esc); al=m/255
    red=lambda ch:np.asarray(Image.fromarray(ch.astype('float32')).resize((W,H),Image.BOX))
    A=red(al); rgb=np.dstack([red(a[...,i]*al) for i in range(3)])/np.maximum(A,1e-3)[...,None]
    mn=np.asarray(Image.fromarray(np.where(al>.5,a.sum(-1)/3,255).astype('float32')).resize((W*2,H*2),Image.BOX)); mn=np.minimum.reduce([mn[::2,::2],mn[1::2,::2],mn[::2,1::2],mn[1::2,1::2]])
    lum=rgb.mean(-1); k=np.clip(1-(lum-mn)/np.maximum(lum,1)*.55,.35,1); rgb=rgb*k[...,None]
    bl=np.dstack([nd.gaussian_filter(rgb[...,i],1) for i in range(3)]); rgb=np.clip((rgb+.45*(rgb-bl)-128)*1.06+132,0,255)
    op=A>.5
    vis=Image.fromarray(rgb[op].astype('uint8')[None]); q=vis.quantize(ncol,Image.MEDIANCUT,kmeans=3,dither=0).convert('RGB')
    o=np.zeros((H,W,4),'uint8'); o[op,:3]=np.asarray(q)[0]; o[op,3]=255
    f=o[...,:3].astype(float); kk=(f@BG)/(BG@BG); dv=np.abs(f-kk[...,None]*BG).max(-1)   # restos de papel en el borde
    orilla=op&~nd.binary_erosion(op); malo=orilla&(kk>.62)&(dv<20)
    if n in('explosivo','elemental'): malo[:round(H*.45)]=0                               # ahi el gris claro es humo
    o[malo]=0; op=op&~malo
    ys,xs=np.where(op); o=o[ys.min():ys.max()+1,xs.min():xs.max()+1]; r=Image.new('RGBA',(lado,lado)); s=Image.fromarray(o); assert s.width<=lado and s.height<=lado,s.size
    r.alpha_composite(s,((lado-s.width)//2,lado-s.height)); return extras(r,n)
def extras(r,n):                                                      # detalles finos repuestos a mano
    pon=lambda c,*q:[r.putpixel(p,c+(255,)) for p in q if 0<=p[0]<80 and 0<=p[1]<80]
    b=r.getbbox()
    if n=='dormilon':
        for x,y,t in((8,4,6),(16,14,4)):
            pts=[(x+i,y) for i in range(t)]+[(x+i,y+t-1) for i in range(t)]+[(x+t-1-i,y+i) for i in range(t)]
            pon((40,38,58),*[(a+1,c+1) for a,c in pts]); pon((214,224,240),*pts)
    est={'cristal':((3,20),(22,9),(2,33)),'ilusionista':((73,27),)}.get(n,())
    for x,y in est: pon((150,235,250),(x-1,y),(x+1,y),(x,y-1),(x,y+1)); pon((245,255,255),(x,y))
    return r
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True); img=Image.open(SRC).convert('RGB'); L=[]
    for n,(caja,nz,md) in F.items(): s=convertir(img,n,caja,nz,md); s.save(f'{OUT}/{n}_80.png'); L.append(s)
    k=4; w=LADO*k+8; P=Image.new('RGBA',(4*w+8,3*w+8),(111,138,94,255))
    for i,s in enumerate(L): P.alpha_composite(s.resize((LADO*k,)*2,0),(8+i%4*w,8+i//4*w))
    P.save(f'{OUT}/vista_previa.png'); print('ok')
