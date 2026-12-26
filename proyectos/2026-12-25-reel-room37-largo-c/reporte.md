# Reporte — 2026-12-25-reel-room37-largo-c

Actualizado: 2026-12-26T02:31:19.307Z. Lo genera `herramientas/lib/reporte.ts` desde `reporte.json`: no lo edites a mano.

Cada número lleva su N y su fuente; lo que no se midió queda N/A con su nota. "Cumple X de Y" cuenta solo los checks medidos.

## v3 (la más reciente) · cumple 6 de 6 checks (1 N/A)

**Lo que impide subir** (cumple 5 de 5 checks (0 N/A))

| Check | Estado | Valor | Criterio | N | Fuente | Nota |
|---|---|---|---|---|---|---|
| Loudness integrada del MP4 final | **PASA** | -14.2 LUFS | -14 ±1 LUFS | — | ffmpeg ebur128=peak=true sobre salida/final-v3.mp4 |  |
| Pico real (true peak) del MP4 final | **PASA** | -1.4 dBTP | ≤ -1 dBTP | — | ffmpeg ebur128=peak=true sobre salida/final-v3.mp4 |  |
| Formato del MP4 | **PASA** | 1440×2560 · 30/1 · h264 yuv420p · aac 48000 Hz | 1440×2560, 30/1, h264 yuv420p, AAC 48 kHz, sin rotación | — | ffprobe de salida/final-v3.mp4 |  |
| Cuadros = round(duracion_s × 30) | **PASA** | 2068 | = 2068 | — | ffprobe de salida/final-v3.mp4 (nb_frames) |  |
| Audio vs video | **PASA** | 0 cuadros (68.933 s vs 68.933 s) | ±1 cuadro | — | ffprobe de salida/final-v3.mp4 (duración de cada pista) |  |

**Lo estético** (cumple 1 de 1 checks (1 N/A))

| Check | Estado | Valor | Criterio | N | Fuente | Nota |
|---|---|---|---|---|---|---|
| Sincronía de subtítulos (verdad de consenso) | **PASA** | p50 9.6 ms · p95 18.2 ms | p50 ≤ 25 ms y p95 ≤ 45 ms (N ≥ 10) | 25 | audio del crudo (audio16k.wav) pasado a la base con sus tramos; consenso: fin de pausa de silencedetect (n=-35dB, d=0.25 s) que coincide a ±25 ms con el arranque por flujo espectral (aspectralstats flux, Hann 256 muestras a 16 kHz, +20 dB sobre la mediana de la pausa) |  |
| Reel publicado para comparar | N/A | — | par aceptado en pruebas/pares.json o --publicado | — | pruebas/pares.json | este proyecto no tiene reel publicado con qué comparar |

### Render final

Generado: 2026-12-26T02:30:59.462Z. cumple 2 de 2 checks (0 N/A).

| Etapa | Tiempo |
|---|---|
| validacion | 0.1 s |
| preparacion | 0.1 s |
| bundle | 0.9 s |
| navegador | 0.3 s |
| composicion | 0.2 s |
| video | 6 min 23 s |
| audio | 4 min 30 s |
| loudnorm | 3.6 s |
| mux | 0.8 s |
| medicion | 0.3 s |
| verificacion | 0.0 s |
| **total** | **11 min 00 s** |

- Salida: salida/final-v3.mp4 (165.0 MB, 2068 cuadros, 68.9333 s).
- Loudness: 1ª pasada midió I -17.33 LUFS, pico -0.97 dBTP, LRA 2.3 LU; loudnorm aplicó en modo dynamic (objetivo I -14, TP -1.5, LRA 11). MP4 final: I -14.2 LUFS, LRA 2 LU, pico real -1.4 dBTP.

### QA del MP4 final

Generado: 2026-12-26T02:31:18.456Z. cumple 3 de 3 checks (0 N/A).

| Etapa | Tiempo |
|---|---|
| verificacion | 0.0 s |
| stills | 10.7 s |
| **total** | **10.8 s** |

- Video: salida/final-v3.mp4 (1440×2560, 2068 cuadros).
- Stills: 196 (inicio y mitad de cada subtítulo) en proyectos/2026-12-25-reel-room37-largo-c/qa/v3/stills; hojas de contacto: proyectos/2026-12-25-reel-room37-largo-c/qa/v3/hoja-01.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v3/hoja-02.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v3/hoja-03.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v3/hoja-04.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v3/hoja-05.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v3/hoja-06.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v3/hoja-07.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v3/hoja-08.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v3/hoja-09.jpg.

### Sincronía de subtítulos

Generado: 2026-12-26T02:31:19.306Z. cumple 1 de 1 checks (0 N/A).

- Fuente: audio del crudo (audio16k.wav) pasado a la base con sus tramos (proyectos/2026-12-25-reel-room37-largo-c/audio16k.wav, 72.2 s). Pausas ≥ 0.25 s: 32; arranques: 31; con consenso: 28; emparejados (N): 25.
- Error = desde del subtítulo − arranque. p50 |error| 9.6 ms, p95 18.2 ms, mediana con signo 3.6 ms, dentro de -67…+45 ms: 100 %.
- Excluidos: 3: silencedetect y el flujo no coinciden a ±25 ms · 3: el subtítulo más cercano no empieza con la primera palabra tras la pausa.
- Peores: s70 "tu" 19.8 ms (arranque 47.614 s) · s36 "pero" 18.3 ms (arranque 23.548 s) · s23 "pero" 17.9 ms (arranque 15.215 s) · s89 "Si" 17.7 ms (arranque 60.882 s) · s65 "y" -15.1 ms (arranque 44.582 s).
- Diagnóstico (no cuenta): con el audio de la base salen N = 12, p50 11.6 ms, p95 18.1 ms (15 pausas ≥ 0.25 s, 15 con consenso).
- La re-transcripción solo alerta; la aprobación final de la sincronía es tu veredicto en el lado a lado.

### A/B contra el reel publicado

Generado: 2026-12-26T02:31:19.307Z. cumple 0 de 0 checks (1 N/A).

- Sin A/B: el crudo de este proyecto no tiene par aceptado en pruebas/pares.json (pásale --publicado <mp4> si existe).

## v2 · cumple 6 de 6 checks (1 N/A)

**Lo que impide subir** (cumple 5 de 5 checks (0 N/A))

| Check | Estado | Valor | Criterio | N | Fuente | Nota |
|---|---|---|---|---|---|---|
| Loudness integrada del MP4 final | **PASA** | -14.2 LUFS | -14 ±1 LUFS | — | ffmpeg ebur128=peak=true sobre salida/final-v2.mp4 |  |
| Pico real (true peak) del MP4 final | **PASA** | -1.4 dBTP | ≤ -1 dBTP | — | ffmpeg ebur128=peak=true sobre salida/final-v2.mp4 |  |
| Formato del MP4 | **PASA** | 1440×2560 · 30/1 · h264 yuv420p · aac 48000 Hz | 1440×2560, 30/1, h264 yuv420p, AAC 48 kHz, sin rotación | — | ffprobe de salida/final-v2.mp4 |  |
| Cuadros = round(duracion_s × 30) | **PASA** | 2068 | = 2068 | — | ffprobe de salida/final-v2.mp4 (nb_frames) |  |
| Audio vs video | **PASA** | 0 cuadros (68.933 s vs 68.933 s) | ±1 cuadro | — | ffprobe de salida/final-v2.mp4 (duración de cada pista) |  |

**Lo estético** (cumple 1 de 1 checks (1 N/A))

| Check | Estado | Valor | Criterio | N | Fuente | Nota |
|---|---|---|---|---|---|---|
| Sincronía de subtítulos (verdad de consenso) | **PASA** | p50 9.6 ms · p95 18.2 ms | p50 ≤ 25 ms y p95 ≤ 45 ms (N ≥ 10) | 25 | audio del crudo (audio16k.wav) pasado a la base con sus tramos; consenso: fin de pausa de silencedetect (n=-35dB, d=0.25 s) que coincide a ±25 ms con el arranque por flujo espectral (aspectralstats flux, Hann 256 muestras a 16 kHz, +20 dB sobre la mediana de la pausa) |  |
| Reel publicado para comparar | N/A | — | par aceptado en pruebas/pares.json o --publicado | — | pruebas/pares.json | este proyecto no tiene reel publicado con qué comparar |

### Render final

Generado: 2026-12-26T02:13:10.504Z. cumple 2 de 2 checks (0 N/A).

| Etapa | Tiempo |
|---|---|
| validacion | 0.2 s |
| preparacion | 0.2 s |
| bundle | 2.8 s |
| navegador | 0.2 s |
| composicion | 0.3 s |
| video | 9 min 04 s |
| audio | 6 min 02 s |
| loudnorm | 4.8 s |
| mux | 1.4 s |
| medicion | 0.4 s |
| verificacion | 0.1 s |
| **total** | **15 min 16 s** |

- Salida: salida/final-v2.mp4 (165.2 MB, 2068 cuadros, 68.9333 s).
- Loudness: 1ª pasada midió I -17.33 LUFS, pico -0.97 dBTP, LRA 2.3 LU; loudnorm aplicó en modo dynamic (objetivo I -14, TP -1.5, LRA 11). MP4 final: I -14.2 LUFS, LRA 2 LU, pico real -1.4 dBTP.

### QA del MP4 final

Generado: 2026-12-26T02:13:35.955Z. cumple 3 de 3 checks (0 N/A).

| Etapa | Tiempo |
|---|---|
| verificacion | 0.1 s |
| stills | 15.3 s |
| **total** | **15.4 s** |

- Video: salida/final-v2.mp4 (1440×2560, 2068 cuadros).
- Stills: 196 (inicio y mitad de cada subtítulo) en proyectos/2026-12-25-reel-room37-largo-c/qa/v2/stills; hojas de contacto: proyectos/2026-12-25-reel-room37-largo-c/qa/v2/hoja-01.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v2/hoja-02.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v2/hoja-03.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v2/hoja-04.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v2/hoja-05.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v2/hoja-06.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v2/hoja-07.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v2/hoja-08.jpg, proyectos/2026-12-25-reel-room37-largo-c/qa/v2/hoja-09.jpg.

### Sincronía de subtítulos

Generado: 2026-12-26T02:13:37.300Z. cumple 1 de 1 checks (0 N/A).

- Fuente: audio del crudo (audio16k.wav) pasado a la base con sus tramos (proyectos/2026-12-25-reel-room37-largo-c/audio16k.wav, 72.2 s). Pausas ≥ 0.25 s: 32; arranques: 31; con consenso: 28; emparejados (N): 25.
- Error = desde del subtítulo − arranque. p50 |error| 9.6 ms, p95 18.2 ms, mediana con signo 3.6 ms, dentro de -67…+45 ms: 100 %.
- Excluidos: 3: silencedetect y el flujo no coinciden a ±25 ms · 3: el subtítulo más cercano no empieza con la primera palabra tras la pausa.
- Peores: s70 "tu" 19.8 ms (arranque 47.614 s) · s36 "pero" 18.3 ms (arranque 23.548 s) · s23 "pero" 17.9 ms (arranque 15.215 s) · s89 "Si" 17.7 ms (arranque 60.882 s) · s65 "y" -15.1 ms (arranque 44.582 s).
- Diagnóstico (no cuenta): con el audio de la base salen N = 12, p50 11.6 ms, p95 18.1 ms (15 pausas ≥ 0.25 s, 15 con consenso).
- La re-transcripción solo alerta; la aprobación final de la sincronía es tu veredicto en el lado a lado.

### A/B contra el reel publicado

Generado: 2026-12-26T02:13:37.303Z. cumple 0 de 0 checks (1 N/A).

- Sin A/B: el crudo de este proyecto no tiene par aceptado en pruebas/pares.json (pásale --publicado <mp4> si existe).

## Tiempos por etapa (manifest.json)

| Etapa | Tiempo | Detalle |
|---|---|---|
| ingesta | 0.2 s |  |
| cortes | 0.1 s |  |
| base | 1 min 26 s |  |
| cara | 14.0 s | vision 13.9 s · total 14.0 s |
| render-v2 | 15 min 16 s | validacion 0.2 s · preparacion 0.2 s · bundle 2.8 s · navegador 0.2 s · composicion 0.3 s · video 9 min 04 s · audio 6 min 02 s · loudnorm 4.8 s · mux 1.4 s · medicion 0.4 s · verificacion 0.1 s |
| qa-v2 | 16.7 s | verificacion 0.1 s · stills 15.3 s · sincronia 1.3 s · ab 0.0 s |
| render-v3 | 11 min 00 s | validacion 0.1 s · preparacion 0.1 s · bundle 0.9 s · navegador 0.3 s · composicion 0.2 s · video 6 min 23 s · audio 4 min 30 s · loudnorm 3.6 s · mux 0.8 s · medicion 0.3 s · verificacion 0.0 s |
| qa-v3 | 11.6 s | verificacion 0.0 s · stills 10.7 s · sincronia 0.8 s · ab 0.0 s |
