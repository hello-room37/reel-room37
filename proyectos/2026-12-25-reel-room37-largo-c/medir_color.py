"""Mide piel, playera y pared de cada toma en premontaje.mp4 (ya con color) contra la mediana de las de dia."""
import json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
O='proyectos/2026-12-25-reel-room37-largo-c/'; T=json.load(open(O+'premontaje.json'))['tomas']; W,H=270,480
def m(x):
    n=x['hasta']-x['desde']; a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss',f"{x['en']+.1:.2f}",'-t',f'{n-.2:.2f}','-i',O+'premontaje.mp4','-vf',f'fps=3,scale={W}:{H}','-pix_fmt','rgb24','-f','rawvideo','-'],capture_output=True).stdout,np.uint8).reshape(-1,H,W,3).astype(float)
    c=a[:,int(H*.28):int(H*.62),int(W*.18):int(W*.75)].reshape(-1,3); y=c@[.299,.587,.114]
    p=c[(c[:,0]-c[:,2]>28)&(c[:,0]-c[:,1]>18)&(c[:,1]>=c[:,2]-4)&(y>75)&(y<205)]
    return np.median(p,0),np.median(a[:,int(H*.84):int(H*.95),int(W*.3):int(W*.65)].reshape(-1,3),0),np.median(a[:,int(H*.3):int(H*.42),:int(W*.09)].reshape(-1,3),0)
with ThreadPoolExecutor(5) as e: M=list(e.map(m,T))
R=[np.median([M[i][k] for i in range(1,6)],0) for k in range(3)]; print('ref',*R)
for i,v in enumerate(M): print(i,*[f"{n} {[int(round(v[k][c]-R[k][c])) for c in range(3)]}" for k,n in enumerate(('piel','playera','pared'))])
