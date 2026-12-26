"""Une las tomas elegidas de IMG_3832, 3833 y 3835 (solo lectura) en premontaje.mp4: mismo volumen y luz de cara pareja."""
import json,subprocess,re
from concurrent.futures import ThreadPoolExecutor
R=__import__('os').environ.get('CRUDOS','entrada/').rstrip('/')+'/'; OUT='proyectos/2026-12-25-reel-room37-largo-c/'
W={k:json.load(open(f'proyectos/2026-12-25-crudo-{k}/transcripcion.json'))['palabras'] for k in('3832','3833','3835')}
T=[('3832',6.7,10.1),('3832',42.8,47.1),('3832',51.1,54.1),('3832',84.6,86.6),('3832',89.4,99.4),('3832',114.9,117.6),('3832',176.7,183.95),('3832',355.4,365.2),('3832',435.7,441.8),('3832',507.1,513.6),('3833',14.9,19.45),('3835',11.7,15.75),('3835',120.6,127.0)]
def med(k,d,h):
    a=subprocess.run(['ffmpeg','-hide_banner','-ss',f'{d:.3f}','-t',f'{h-d:.3f}','-i',R+f'IMG_{k}.MOV','-map','0:a:0','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    v=subprocess.run(['ffmpeg','-hide_banner','-ss',f'{d:.3f}','-t','1.2','-i',R+f'IMG_{k}.MOV','-an','-vf','scale=180:-2,crop=iw*0.3:ih*0.12:iw*0.32:ih*0.42,signalstats,metadata=print:key=lavfi.signalstats.YAVG','-f','null','-'],capture_output=True,text=True).stderr
    y=sorted(float(x) for x in re.findall(r'YAVG=([\d.]+)',v)); return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',a)[-1]),y[len(y)//2]
tomas=[]
for k,a,b in T:
    ws=[w for w in W[k] if w['d']>=a and w['h']<=b]; todas=W[k]; i0=todas.index(ws[0]); i1=todas.index(ws[-1])
    ant=todas[i0-1]['h'] if i0 else 0; sig=todas[i1+1]['d'] if i1+1<len(todas) else 1e9
    d=max(ws[0]['d']-0.14,(ant+ws[0]['d'])/2 if ws[0]['d']-ant<0.28 else 0); h=min(ws[-1]['h']+0.22,(sig+ws[-1]['h'])/2 if sig-ws[-1]['h']<0.44 else 1e9)
    tomas.append(dict(crudo=k,desde=round(d*30)/30,hasta=round(h*30)/30,texto=' '.join(w['t'] for w in ws)))
with ThreadPoolExecutor(4) as ex: M=list(ex.map(lambda x:med(x['crudo'],x['desde'],x['hasta']),tomas))
ref=112; t=0
import math
for x,(I,y) in zip(tomas,M):
    g=math.log(y/255)/math.log(ref/255); x.update(en=round(t,3),lufs=I,cara=round(y),ganancia_db=round(max(-6,min(6,-17-I)),2),gamma=round(max(.94,min(1.14,g)),3)); t+=x['hasta']-x['desde']; print(x['crudo'],round(x['desde'],2),I,x['cara'],x['gamma'],x['texto'])
json.dump({'tomas':tomas,'duracion_s':round(t,3)},open(OUT+'premontaje.json','w'),ensure_ascii=False,indent=1)
# Movimiento lento para empatar encuadres entre tomas: (desde, hasta, zoom0, x0, y0, zoom1, x1, y1), en segundos de la toma y px del original.
MOV={0:[('fin',3.4,1,0,0,1.22,81,228)],6:[('ini',1.6,1.08,12,124,1,0,0),('fin',1.4,1,0,0,1.10,0,83)],7:[('ini',1.2,1.06,57,0,1,0,0)],8:[('ini',1.2,1.05,0,55,1,0,0)],10:[('ini',1.4,1.08,25,130,1,0,0),('fin',1.2,1,0,0,1.03,8,55)],11:[('ini',1.2,1.05,27,0,1,0,0)]}
def mover(i,n):
    if i not in MOV: return ''
    def curva(j):  # j: índice del valor (zoom, x, y)
        e=None
        for (d,dur,*v) in MOV[i]:
            a,b=v[j],v[j+3]; t0=0 if d=='ini' else n-dur; u=f'clip((in_time-{t0:.3f})/{dur},0,1)'; q=f'({a}+({b}-{a})*({u}*{u}*(3-2*{u})))'
            e=q if e is None else f'if(lt(in_time,{t0:.3f}),{e},{q})'
        return e
    return f",scale=2160:3840:flags=lanczos,zoompan=z='{curva(0)}':x='2*{curva(1)}':y='2*{curva(2)}':d=1:s=1080x1920:fps=30"
# Curvas de color.py (piel, playera y ventana). La primera vez no existe: se unen las tomas sin ajustar, se corre color.py y se repite.
import os
CURVAS=json.load(open(OUT+'color.json')) if os.path.exists(OUT+'color.json') else None
def curvas(i):
    if not CURVAS: return 'null'
    return 'curves=interp=pchip:'+':'.join(f"{n}='"+' '.join(f'{a}/{b}' for a,b in p)+"'" for n,p in CURVAS[i].items())
args=['ffmpeg','-nostdin','-y','-loglevel','error']; fc=''
for i,x in enumerate(tomas):
    n=x['hasta']-x['desde']; F=round(n*30); args+=['-ss',f"{x['desde']:.4f}",'-t',f'{n:.4f}','-i',R+f"IMG_{x['crudo']}.MOV"]
    fc+=f"[{i}:v:0]fps=30:start_time=0,tpad=stop_mode=clone:stop=3,trim=end_frame={F},setpts=PTS-STARTPTS{mover(i,n)},{curvas(i)},setsar=1,format=yuv420p[v{i}];[{i}:a:0]aresample=48000:async=1:first_pts=0,volume={x['ganancia_db']}dB,apad,atrim=end_sample={F*1600},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={n-0.015:.4f}:d=0.015[a{i}];"
fc+=''.join(f'[v{i}][a{i}]' for i in range(len(tomas)))+f'concat=n={len(tomas)}:v=1:a=1[v][y];[y]alimiter=limit=0.89:level=false[a]'
subprocess.run(args+['-filter_complex',fc,'-map','[v]','-map','[a]','-c:v','libx264','-crf','13','-preset','veryfast','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-r','30','-c:a','aac','-b:a','320k','-map_metadata','-1',OUT+'premontaje.mp4'],check=True); print('duración',round(t,2))
