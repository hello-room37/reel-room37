"""Curva de color por toma: lleva piel, playera y ventana a la mediana de las tomas de día. Escribe color.json."""
import json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
OUT='proyectos/2026-12-25-reel-room37-largo-c/'; R=__import__('os').environ.get('CRUDOS','entrada/').rstrip('/')+'/'
T=json.load(open(OUT+'premontaje.json'))['tomas']; W,H=270,480
def medir(x):
    n=x['hasta']-x['desde']
    r=subprocess.run(['ffmpeg','-loglevel','error','-ss',f"{x['desde']:.2f}",'-t',f'{n:.2f}','-i',R+f"IMG_{x['crudo']}.MOV",'-vf',f'fps=3,scale={W}:{H}','-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True).stdout
    a=np.frombuffer(r,np.uint8).reshape(-1,H,W,3).astype(float); c=a[:,int(H*.28):int(H*.62),int(W*.18):int(W*.75)].reshape(-1,3); y=c@[.299,.587,.114]
    piel=c[(c[:,0]-c[:,2]>28)&(c[:,0]-c[:,1]>18)&(c[:,1]>=c[:,2]-4)&(y>75)&(y<205)]
    ply=a[:,int(H*.84):int(H*.95),int(W*.3):int(W*.65)].reshape(-1,3); v=a[:,int(H*.28):int(H*.42),int(W*.86):int(W*.98)].reshape(-1,3)
    return np.median(piel,0),np.median(ply,0),np.median(v,0)
with ThreadPoolExecutor(5) as e: M=list(e.map(medir,T))
ref=[np.median([M[i][k] for i in range(1,6)],0) for k in range(3)]; print('ref piel',ref[0],'playera',ref[1],'ventana',ref[2])
sal=[]
for i,(p,s,v) in enumerate(M):
    g=[]
    for c in range(3):
        G=np.linspace(.7,1.3,241); f=lambda q:255*(q/255)**G
        g.append(float(G[np.argmin(6*(f(p[c])-ref[0][c])**2+(f(s[c])-ref[1][c])**2)]))
    cur={}
    for c,n in enumerate('rgb'):
        # La playera (más oscura que la piel) aún queda corta de verde y azul en las tomas del atardecer: se sube solo lo oscuro.
        falta=.3*max(0,ref[1][c]-255*(s[c]/255)**g[c]); pts=[(0,0)]+[(k,255*(k/255)**g[c]+falta*(k/s[c] if k<=s[c] else max(0,1-(k-s[c])/25))) for k in(30,60,90,130,170)]
        vo=v[c]
        # Las luces suben con pendiente suave: forzar el cielo a blanco teñía la pared y la piel (toma 11).
        if vo<250: pts.append((230,min(250,pts[-1][1]+1.12*60)))
        cur[n]=[(round(a/255,4),round(min(b,255)/255,4)) for a,b in pts]+[(1,1)]
    d=lambda q,k:[round(255*(q[c]/255)**g[c]-ref[k][c]) for c in range(3)]
    print(i,T[i]['crudo'],'gamma',[round(x,2) for x in g],'piel antes',[round(p[c]-ref[0][c]) for c in range(3)],'después',d(p,0),'| playera antes',[round(s[c]-ref[1][c]) for c in range(3)],'después',d(s,1)); sal.append(cur)
json.dump(sal,open(OUT+'color.json','w'))
