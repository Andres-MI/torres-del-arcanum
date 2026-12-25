"""Cinco reclutas en espera: colores de tela, caras y lineas interiores a mano sobre la base."""
import sys, os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from caras10 import *
m7.C.update(a2=(35,42,92,255),m2=(59,31,92,255),t2=(18,63,79,255))
H=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,)
AZ={'9aa0b0':'5470c8','666c80':'34499a','3c3f52':'232a5c','cfd2da':'8fa8e8','3a3858':'232a5c','1f3d2b':'232a5c','2f2438':'232a5c'}
TU={'9aa0b0':'3aa6a4','cfd2da':'86dccb','666c80':'1f6f7a','3c3f52':'123f4f','3a3858':'123f4f','1f3d2b':'123f4f'}
VI={'7a3b33':'8a2745','8c2a1c':'8a2745'}
TONO={'despistado':AZ,'curiosa':TU,'aburrido':VI}
ZC={'nervioso':(33,29,48,46),'despistado':(33,31,50,49),'entusiasta':(33,28,50,46),'curiosa':(34,27,51,47),'aburrido':(33,33,51,47)}
CL=dict(s='S',z='S1',n='S1',m='S2',l='S',d='S2',w='W',k='K',B='B2',b='B1',r='S1',c='C',h='D2',R='R')
CARAS={'nervioso':(33,31,"""....ssssssss....
....ssBBssBs....
..ssBBssssssBB..
...sdwwdsssdwds.
..sdwwwwdsdwwwd.
..sdwwkkdsdwkkd.
..sdwwkkdsdwkkd.
..ssdwwdsssdwds.
..ssssssssnnssk.
.scsssssssmnssk.
.scssssssssssk..
.sssssskkkssk...
.sssssksssksk...
..ssssnnsssk....
...zsssssszk....
....zzzzzzk....."""),'despistado':(33,33,"""......sssssssBBs..
...sssBBBsssssss..
..ssBBsssssssssss.
..sszzzzzssszzzzs.
..sskkkkkssskkkkss
..sswwkkwssswkkwss
..ssswwwsssszwwsss
.sssnnnssslmsnnsss
.srrsssssslmmsssrs
.srrssssssssssssrs
..ssssssssssssssss
..sssssssskkksssss
...ssssssksssssss.
...zssssssssssssz.
....zzsssssssszz.."""),'entusiasta':(34,30,"""...sBBBBsssBBBss.
..sBssssssssssBs.
..ssdwwwdssdwwds.
..sdwwwwwsdwwwwd.
..sdwwkkwsdwkkwd.
..sdwwkkwsdwkkwd.
..ssdwwwdssdwwds.
.ssssssssslnssss.
..srrssssslmnssr.
..ssdsssssssdsss.
..ssdddddddddsss.
..sshwwwwwwwhsss.
...shwwwwwwwhss..
...zshwwwwwhssz..
....zshhhhhssz...
.....zsssssszz..."""),'curiosa':(34,29,"""......bbbsssbb...
.....bssssssssb..
....ssssssssssss.
...ssdddsssdddss.
..ssdwkkdsdwkkds.
..sdwwkkwsdwkkwd.
..sdwwbbwsdwbbwd.
..sdwwwwwsdwwwwd.
..ssdwwwdssdwwds.
.srsssssssnsssrs.
.srrsssssslmssrr.
..rrssssssssssrs.
..ssssssshhsssss.
...sssssshRhsss..
...zssssssshssz..
....zsssssssz...."""),'aburrido':(34,34,"""....bbbbbsssbbbb..
...ssssssssssssss.
...shhhhhssshhhhs.
...swwkkwssswkkws.
..ssnwwwnsssnwwns.
..sssnnnssssssnnss
..sssssssslnsssss.
..sssssssslmmssss.
..ssssssssssssss..
...sssssshhhhsss..
...ssssshsssshss..
...zsssssnnsssz...
....zssssssssz....""")}
def lin(s,c,*pts):                          # linea de 1 px
    for (x0,y0),(x1,y1) in zip(pts,pts[1:]):
        k=max(abs(x1-x0),abs(y1-y0),1); s.d(c,*[(round(x0+(x1-x0)*i/k),round(y0+(y1-y0)*i/k)) for i in range(k+1)])
def forma(s,m,med,som,luz,borde):
    s.d(borde,*({(x+a,y+b) for x,y in m for a,b in((1,0),(-1,0),(0,1),(0,-1))}-m)); s.d(med,*m)
    s.d(som,*[(x,y) for x,y in m if (x+1,y+1) not in m or (x+2,y) not in m]); s.d(luz,*[(x,y) for x,y in m if (x-1,y-1) not in m and (x+2,y+2) in m])
def cambia(s,de,a,x0,y0,x1,y1):
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            if s.p[x,y]==m7.C[de]: s.p[x,y]=m7.C[a]
def detalle(s,n):
    if n=='nervioso':
        cambia(s,'S1','O',28,14,45,28); cambia(s,'S3','D1',28,14,45,28); lin(s,'B2',(30,29),(34,26),(40,24),(45,24)); lin(s,'B1',(31,29),(35,27),(40,25),(46,25))
        lin(s,'B2',(33,48),(32,51),(34,53),(36,54)); lin(s,'B2',(31,58),(34,58),(36,57)); lin(s,'B2',(45,50),(45,53)); lin(s,'B2',(38,47),(40,50),(42,47))
        forma(s,ell(41,62.5,4.7,4.6)|rows({57:(40,42),58:(39,43)}),'E2','E1','E','B2'); s.d('E1',(39,53),(43,53),(41,54)); s.d('E2',(40,53),(41,53),(42,53),(40,54),(42,54)); s.d('B2',(39,52),(40,52),(41,52),(42,52),(43,52)); s.d('E1',(41,58),(40,59),(42,59))
        s.d('S',*caja(37,55,3,2),*caja(42,55,3,2)); s.d('S1',(37,57),(38,57),(39,57),(42,57),(43,57),(44,57)); s.d('B2',(41,55),(41,56),(36,55),(36,56),(45,55),(45,56))
        s.remiendo(32,68,5,4,'pO','B2')
    if n=='despistado':
        lin(s,'a2',(30,30),(35,27),(41,25),(46,26)); lin(s,'a2',(31,31),(36,28),(41,26),(46,27))
        forma(s,rows({54:(33,37),55:(32,41),56:(32,43),57:(33,43),58:(34,43),59:(36,43)}),'A2','A2','A1','a2'); forma(s,rows({54:(48,51),55:(46,51),56:(46,51),57:(46,50),58:(46,49),59:(46,48)}),'A2','A2','A1','a2'); s.d('S',(44,56),(45,56),(44,57),(45,57)); s.d('S1',(44,58),(45,58)); s.d('A1',(42,56),(42,57),(43,58))
        lin(s,'B1',(31,61),(38,62),(50,61)); s.d('B',(42,62),(43,62)); lin(s,'B1',(42,63),(42,66)); lin(s,'B1',(45,62),(45,65)); lin(s,'B',(34,49),(35,52)); lin(s,'B1',(35,49),(36,52)); lin(s,'B1',(49,49),(49,52)); s.d('A',(41,50),(43,50),(42,51),(41,52),(43,52))
        lin(s,'A2',(37,67),(37,73)); lin(s,'a2',(41,68),(41,73)); lin(s,'a2',(47,66),(47,72)); cambia(s,'A2','A1',34,49,40,51)
        s.d('E1',*ell(26.5,46.5,1.6,1.8)); s.d('B1',(26,46),(27,47))
    if n=='entusiasta':
        for q in((24,19),(25,19)): s.p[q]=(0,0,0,0)
        cambia(s,'E1','V1',28,14,46,24); cambia(s,'E1','V3',50,44,58,52); cambia(s,'D1','V2',28,17,33,23); cambia(s,'B1','V2',28,17,33,23); cambia(s,'B','V1',30,17,33,22)
        s.d('pV',*caja(32,19,4,3),*caja(39,19,3,3)); s.d('V3',*rows({22:(32,35)}),(36,19),(36,21),(31,20),(42,20),(38,19),(38,21),(39,22),(41,22)); lin(s,'B2',(30,28),(35,24),(41,22),(47,23)) ; s.d('Y1')
        s.d('S',*caja(33,56,3,3)); s.d('S1',(33,58),(34,58),(35,58),(50,57)); s.d('S',(49,55),(50,55),(49,56),(50,56)); s.d('V3',(32,55),(33,55),(34,55),(48,54),(49,54),(50,54),(51,55))
        forma(s,rows({60:(30,36),61:(29,36),62:(29,36),63:(29,36),64:(30,35)}),'B','B1','O','B2'); lin(s,'B2',(30,62),(35,62)); s.d('Y',(33,63))
        lin(s,'B1',(36,59),(41,54),(45,49)); lin(s,'B',(37,59),(42,54),(46,48)); lin(s,'B1',(39,59),(48,58)); s.d('O',(44,58),(44,59)); lin(s,'B1',(43,60),(43,64)); lin(s,'B1',(46,60),(46,63))
        lin(s,'V2',(40,66),(40,72)); lin(s,'V2',(45,66),(45,72)); s.remiendo(33,68,5,4,'pV','V3')
    if n=='curiosa':
        lin(s,'t2',(31,51),(35,53),(39,52),(43,50),(47,51)); lin(s,'t2',(32,57),(36,58),(39,57)); s.d('Y',(43,47)); s.d('O',(44,47))
        lin(s,'B',(44,50),(42,54),(39,59)); lin(s,'B1',(45,50),(43,54),(40,59)); s.d('S',*caja(39,54,4,2)); s.d('S1',*rows({56:(39,42)})); s.d('t2',(38,53),(38,54),(38,55),(38,56),(39,53)); lin(s,'B1',(41,58),(48,58))
        forma(s,rows({60:(30,37),61:(29,37),62:(29,37),63:(29,37),64:(29,37),65:(30,36)}),'B','B1','O','B2'); lin(s,'B2',(30,63),(36,63)); s.d('Y',(33,64))
        s.d('S3',(47,42),(48,42),(49,43),(46,43),(47,44),(48,45)); s.d('S',(47,43),(48,43),(48,44),(49,44),(49,45)); lin(s,'T2',(42,64),(41,73)); lin(s,'T2',(46,66),(46,73)); s.d('T1',*caja(46,71,2,3),(49,67),(49,68),(49,69))
        s.remiendo(42,67,4,4,'pT','t2')
    if n=='aburrido':
        lin(s,'R2',(32,30),(37,28),(43,27),(48,28)); lin(s,'B2',(33,31),(38,29),(43,28),(48,29))
        lin(s,'R2',(33,49),(34,53),(33,57),(35,60)); lin(s,'R2',(29,56),(30,60),(34,61)); s.d('S1',(33,60),(34,60)); lin(s,'R2',(45,51),(44,57),(45,60)); lin(s,'R2',(40,49),(40,56))
        lin(s,'O',(33,47),(33,52)); lin(s,'B',(34,47),(34,52)); lin(s,'O',(35,58),(45,58)); lin(s,'B1',(35,59),(45,59)); lin(s,'O',(39,59),(39,64)); lin(s,'O',(42,59),(42,63)); cambia(s,'B2','R1',35,54,46,64); cambia(s,'B1','R1',37,60,38,64); cambia(s,'B1','R1',40,60,41,64)
        s.d('E1',*ell(24.5,45,1.8,2)); s.d('B1',(24,45),(25,46)); s.remiendo(33,68,5,4,'pR','R2')
m7.C['pT']=(74,140,134,255)
def crear(B,n,det=None):
    im=Image.open(f'{B}/bases/{n}.png').convert('RGBA'); p=im.load(); x0,y0,x1,y1=ZC[n]; t={H(a):H(b) for a,b in TONO.get(n,{}).items()}
    for y in range(80):
        for x in range(80):
            if p[x,y] in t and (n!='aburrido' or not(x0<=x<=x1 and y0<=y<=y1)): p[x,y]=t[p[x,y]]
    s=N(grumos(im,ZC[n])); x,y,f=CARAS[n]; mapa(s,x,y,f.split('\n'),CL)
    (det or detalle)(s,n); s.contorno()
    if n=='despistado':                       # azul apagado, como en la lamina
        z={H(a):H(b) for a,b in {'5470c8':'6488bd','34499a':'45639a','232a5c':'2b3a66','8fa8e8':'a3bcdc'}.items()}; p=s.im.load()
        for y in range(80):
            for x in range(80): p[x,y]=z.get(p[x,y],p[x,y])
    return s.im

if __name__=='__main__':
    B=sys.argv[1]; k=6; P=Image.new('RGBA',(5*48*k,70*k),(111,138,94,255))
    for i,n in enumerate(CARAS): q=crear(B,n); q.save(f'{B}/out12/recluta_{n}_80.png'); P.alpha_composite(q.crop((17,12,65,80)).resize((48*k,68*k),0),(i*48*k,6))
    P.save(B+'/reclutas_v1.png'); print('ok')
