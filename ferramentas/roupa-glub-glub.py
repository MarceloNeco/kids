# GLUB GLUB: gera glub-glub/img/roupa-<quem>[-pose].webp, que diz onde o roupa.js pinta os prêmios:
# vermelho = palha do chapéu, verde = vara, azul = o chapéu inteiro (só no desenho base, para o ícone do prêmio).
# Rode de novo só se um desenho do Juca ou da Lili mudar, e confira o resultado no álbum:
#   python3 ferramentas/roupa-glub-glub.py glub-glub/img     (precisa de numpy, scipy e Pillow)
import numpy as np, sys, os
from PIL import Image, ImageFilter
from scipy import ndimage as nd
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','glub-glub','img','')
SAI=sys.argv[1]; os.makedirs(SAI,exist_ok=True)
def hsv(a):
    im=Image.fromarray(a[...,:3]).convert('HSV'); return np.asarray(im).astype(int)
def faz(q,p):
    im=Image.open(D+q+p+'.webp').convert('RGBA'); a=np.asarray(im); H=hsv(a); h=H[...,0]*360/255; s=H[...,1]/255; v=H[...,2]/255; A=a[...,3]>40; hh,ww=A.shape
    Y,X=np.mgrid[0:hh,0:ww]
    palha=A&(h>24)&(h<56)&(s>.16)&(v>.3)
    topo=palha&(Y<hh*0.47)
    # maior pedaço ligado = chapéu
    f=nd.binary_closing(topo,iterations=2); L,n=nd.label(f); t=nd.sum(f,L,range(1,n+1)); chap=(L==1+np.argmax(t))&topo
    return a,h,s,v,A,chap
# ponta da vara e mão em cada desenho, em pontos do arquivo da imagem
P={"juca":{"":{"ponta":[539,84],"mao":[385,350]},"-acena":{"ponta":[496,97],"mao":[336,343]},"-boceja":{"ponta":[550,109],"mao":[381.6,369.4]},"-coca":{"ponta":[511,92],"mao":[355.8,342.4]},"-comemora":{"ponta":[553,132],"mao":[387,384]},"-dorme":{"ponta":[492,100],"mao":[318.4,341.6]}},"lili":{"":{"ponta":[6,67],"mao":[195,300]},"-acena":{"ponta":[11,67],"mao":[194.4,287.6]},"-boceja":{"ponta":[4,63],"mao":[199.4,288.4]},"-coca":{"ponta":[3,59],"mao":[191.6,283.6]},"-comemora":{"ponta":[1,59],"mao":[193.2,284.4]},"-dorme":{"ponta":[2,70],"mao":[195.4,289.4]}}}
LIM=dict(juca=29.5,lili=27); TOPO=dict(juca=.34,lili=.32)
def peca(ch,p,A,h,s,v,X,Y,hh,ww,q):   # canal azul, só no desenho base: o chapéu inteiro (com faixa e flores), para o ícone do prêmio
    if p: return np.zeros(A.shape)
    ultimo=np.where(ch.any(0),hh-1-np.argmax(ch[::-1],axis=0),-1)   # em cada coluna, tudo o que está acima do fim da palha é chapéu
    baixo=Y>hh*(.12 if q=='juca' else .13)
    f=A&(Y<=ultimo[None,:])&~(baixo&~ch&(((h>5)&(h<27))|(v<.4)|((q=='lili')&(h<27)&(v<.97)))); f=nd.binary_opening(f,iterations=1)
    L,n=nd.label(f); t=nd.sum(f,L,range(1,n+1)); f=L==1+np.argmax(t)
    return (f*255)
tot=0
for r,q in enumerate(['juca','lili']):
    for i,p in enumerate(['','-acena','-boceja','-coca','-comemora','-dorme']):
        a,h,s,v,A,_=faz(q,p); hh,ww=A.shape; Y,X=np.mgrid[0:hh,0:ww]
        tx,ty=P[q][p]['ponta']; mx,my=P[q][p]['mao']
        d=np.hypot(mx-tx,my-ty); ux,uy=(mx-tx)/d,(my-ty)/d
        u=((X-tx)*ux+(Y-ty)*uy)/d; perp=(X-tx)*uy-(Y-ty)*ux
        # a vara é curva: o meio desvia da reta; segue o centro medido por faixas
        madeira=A&(h>14)&(h<58)&(s>.22)
        vara=np.zeros_like(A); centro=0.; larg=np.interp(np.linspace(0,1,60),[0,1],[7,17])
        for k in range(60):
            f=(u>=k/60)&(u<(k+1)/60)&(np.abs(perp-centro)<larg[k]+5)&madeira
            if u is not None and f.sum()>3: centro=.5*centro+.5*np.median(perp[f])
            vara|=f&(np.abs(perp-centro)<larg[k])
        vara&=(u<1.02)
        if q+p=='juca-dorme': vara&=~((Y>172)&(Y<262)&(X>ww*.7))   # aqui a aba passa na frente da vara
        palha=A&(h>22)&(h<58)&(s>.14)&(v>.22)&(Y<hh*.5)&~vara
        # pele e palha têm cor parecida: vale o tom médio em volta (a palha é mais amarela), e só pedaços ligados à copa ou à aba
        w=nd.gaussian_filter(palha.astype(float),4)+1e-6; med=nd.gaussian_filter(np.where(palha,h,0.),4)/w
        firme=palha&(med>LIM[q])
        firme|=palha&(Y<hh*(.21 if q=='juca' else .12))&((q=='juca')|(h>26))   # a copa: ali não tem pele
        if q+p=='juca-dorme': firme|=palha&(X>ww*.85)&(Y<262)&(Y>150)
        if q+p=='lili-comemora': firme|=palha&(X>462)&(Y>168)&(Y<240)&(h>26)
        flor=nd.binary_dilation(nd.binary_opening((s>.6)&(v>.84)&(h>38)&(Y<hh*.4),iterations=2),iterations=4)&(h>24)&(s>.6)
        if q=='lili': firme&=~flor   # flores amarelas continuam amarelas
        firme=nd.binary_opening(firme,iterations=1)
        L,n=nd.label(nd.binary_closing(firme,iterations=2)); t=nd.sum(firme,L,range(1,n+1)); yc=nd.center_of_mass(firme,L,range(1,n+1))
        g=[k+1 for k in range(n) if t[k]>(60 if q=='lili' and yc[k][0]<hh*.12 else 500 if yc[k][1]<ww*.8 else 120) and (yc[k][0]<hh*TOPO[q] or (q+p in('lili-comemora','lili-coca') and yc[k][1]>ww*.88 and yc[k][0]<hh*.48))]
        ch=np.isin(L,g)&firme
        # recupera a franja: palha encostada no que já é chapéu, longe da pele
        for _ in range(4): ch|=nd.binary_dilation(ch)&palha&(med>LIM[q]-3)&((q=='juca')|~flor)
        # copa do Juca: bordas claras e miudezas da palha que a cor sozinha não pega (a faixa vermelha e o remendo azul ficam de fora)
        if q=='juca':
            zona=(Y<hh*.2)&A&(h>12)&(h<75)&~((h<22)&(s>.5)); ch|=zona&nd.binary_dilation(ch,iterations=9)
        ch=nd.binary_closing(ch,iterations=1)&A&(h>12)&(h<75)&~vara
        if q+p=='lili-comemora': ch|=nd.binary_closing(A&(h>25)&(h<60)&(s>.3)&(X>432)&(Y>155)&(Y<236)&(X+.95*Y>638),iterations=2)&A&(h>22)
        if q=='lili': ch&=~flor
        def suave(m): return np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)))
        R=suave(ch)*A; G=suave(vara)*A
        im=Image.fromarray(np.dstack([R,G,peca(ch,p,A,h,s,v,X,Y,hh,ww,q)]).astype('uint8')); f=SAI+'/roupa-'+q+p+'.webp'; im.save(f,quality=70,method=6); tot+=os.path.getsize(f)
print(tot)
