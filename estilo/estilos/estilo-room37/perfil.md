# Estilo room37

Perfil vivo del estilo. **Manda sobre el borrador del director y sobre lo que diga `/editar` cuando choquen.** Los valores que lee el código están en `perfil.json` (misma carpeta), sección `motor`.

- **Estado:** aprobado (2026-12-25)
- **Versión:** 1
- **De dónde sale:** 6 reels de justyn.ai que nombró el creador (`fuentes.json`) y el room37 Design System, que manda en color, tipografía y voz
- **Reel de referencia:** `proyectos/2026-12-25-reel-room37-largo-c/salida/final-v3.mp4` (69 s; validar 4 de 4, 10 N/A; QA 6 de 6, 1 N/A)

De la referencia se copia el lenguaje (ritmo, capas, cómo entran las cosas). Nunca su cara, voz, logos, clips, música ni su verde y dorado.

## Reglas vigentes

### Fondo
- **Sin fondos oscurecidos** (corrección del 2026-12-15): con el cuarto oscuro se nota el recorte de la persona. El cuarto va con su luz natural.
- El texto sigue detrás de la persona: sobre el cuarto sin alterar, el recorte no se nota.
- Solo se vuelve a oscurecer si el creador lo pide.

### Color
- **Un solo tono en todo el video** (corrección del 2026-12-25): cada toma se lleva a la misma piel y playera (`color.py` del proyecto) antes de unirla.

### Cierre
- El logo del cierre y el botón quedan como están ("Me gusto mucho el cierre").
- **El negro cubre antes de cualquier parpadeo** aunque la voz siga (`cierre.adelanto_s`).

### Ritmo y cortes
- Velocidad 1.0 y aires normales: **supuesto**, no se midió en la referencia.
- Se quitan silencios, repeticiones y autocorrecciones.
- Una sola toma por reel: misma ropa, lugar y encuadre. No se mezclan videos con otra ropa u otra distancia (corrección del 2026-12-15).
- Acercamientos lentos y suaves; nada de brincos de encuadre en los cortes.

### Texto en pantalla
- **Texto grande detrás de la persona:** 1 a 3 palabras, la cabeza tapa una parte. Cambia de tamaño, peso y posición en cada golpe de voz.
- **Tres voces:** Ingra UltraLight o Light (elegante), Ingra ExtraBold o Anton en mayúsculas (golpe) y una sola palabra naranja `#F79330` (la clave).
- **Cómo entra:** letra por letra (unos 2 cuadros por letra), persiana (3 cuadros) o de grande a su tamaño (4 a 5 cuadros). Nunca el mismo modo dos veces seguidas.
- **Subtítulos:** 1 a 3 palabras, Y 1363, mayúscula de unos 47 px. La frase se ve completa en gris y cada palabra se enciende en blanco al decirla. Raleway.
- **Sobre zonas oscuras** (cortina, mueble), la letra negra cambia a blanco (`herramientas/contraste.ts`).
- **Con poco espacio sobre la cabeza,** un solo renglón y las palabras se relevan.
- **El logotipo va al centro y arriba de la cabeza,** sin que el cabello lo tape.
- Sin titular fijo.

### Gráficos
- Líneas finas de 1 a 2 px, módulos y conexiones ("sistema visible"). Las líneas se dibujan; los módulos entran escalonados cada 80 ms.
- Un solo ramal o dato en naranja por vista.
- Van en el tercio de arriba, sobre la cabeza.

### Sonido
- Efectos: los que el creador registre en `biblioteca/sfx/`. Hoy está vacía.

## Lo que NO va
- La misma frase dos veces en el texto, aunque esté en tomas distintas.
- Cuarto oscurecido detrás de la persona.
- Brincos a otra toma a media frase o entre ideas.
- Fondo liso que borra el cuarto.
- Emoji, exclamaciones, stickers, rebotes y rotaciones (regla de marca).
- Caja de color detrás del subtítulo: la referencia la usa, la marca la prohíbe y sobre fondo oscuro no hace falta.
- Más de una palabra naranja por vista.

## Inventario de capas

| Capa | Qué hace la referencia | ¿La herramienta lo hace? |
|---|---|---|
| Cortes | MEDÍ: 9.8 cortes de toma/min (mediana, n=6, de 2.2 a 15.4). 55 saltos de imagen/min contando gráficos (mediana, n=6) | Sí |
| Subtítulos | MEDÍ: Y 1363, mayúscula 47 px, 0.7 s cada uno (n=266 eventos, 5 reels verticales). VI: la frase va atenuada y se enciende por palabra | Sí (capa `escena`) |
| Texto detrás | VI en los 6 reels: serif fina, sans gruesa y cursiva dorada que se alternan | Sí (capa `escena`) |
| Tarjetas y gráficos | VI: cajas de texto que se escriben, listas 01/02/03, muestrario de color, calendario, letrero, mosaico. Cantidad: N/A, la herramienta solo cuenta tarjetas blancas | Sí: módulos, líneas, plano, marco, logo y botón |
| Stickers e íconos | VI: íconos de app tachados | Sí, pero no van por marca |
| Pantallas y B-roll | VI: mosaicos de videos y capturas | Sí (inserts y collage) |
| Zooms | VI: acercamiento corto en cortes y al final de frases | Sí |
| Transiciones | VI: acercamiento con desenfoque, unos 6 cuadros (4 ráfagas) | Sí (`escena.latigos`) |
| Cambio de color | VI: una línea baja por la imagen y la oscurece en 7 a 9 cuadros. MEDÍ: 132 → 84 y 24 → 16 de luma (2 reels) | Sí (`entrada: "barrido"`) |
| Efectos de sonido | N/A: coinciden con apariciones de 0 a 12.5 %, lo mismo que por azar | Sí, sin sonidos en la biblioteca |
| Música | N/A: no la puedo oír; Gemini podría describirla | No |
| Color y encuadre | MEDÍ en DfbHxfMNsOr: fondo 22, persona 99 de 255 (n=75 cuadros) | Sí (`escena.oscuro`) |
| Gancho y CTA | VI: texto gigante desde el primer cuadro. CTA: barra de comentario que se escribe sola y tarjeta de seguir | Sí |

## Falta herramienta
Construido el 2026-12-15 en la capa `escena` (`src/estilo/escena.ts`, `src/reel/Escena.tsx`, regla R14 de `validar.ts`): cuarto oscuro por tramos con línea que baja, Ingra con entradas letra por letra, persiana y de grande a su tamaño, subtítulos que se encienden por palabra, acercamiento con desenfoque y gráficos de room37 (módulos, dos líneas, plano, marco, logo y botón).

Sigue faltando:
1. **Música** con volumen que baje bajo la voz.
2. **Efectos de sonido:** la herramienta los soporta, pero `biblioteca/sfx/` está vacía.
3. **Director automático:** la escena se escribe por proyecto (`proyectos/<slug>/dirigir.py`), no la propone `director.ts`.

## Números de referencia

| Qué | Valor | n | Fuente |
|---|---|---|---|
| Cortes de toma por minuto | 9.8 (2.2 a 15.4) | 6 reels | `ritmo.json`, umbral 0.3 |
| Saltos de imagen por minuto | 55 (47.8 a 78.9) | 6 reels | `overlays.json` → tomas |
| Centro Y del subtítulo | 1363 | 266 eventos, 5 reels | `subtitulos.json` |
| Alto de mayúscula del subtítulo | 47.1 px | 5 reels (mediana) | `subtitulos.json` |
| Duración del subtítulo | 0.7 s | 5 reels (mediana) | `subtitulos.json` |
| Luma del fondo oscuro / persona | 22 / 99 | 75 cuadros, 1 reel | ffmpeg signalstats, 5.2 a 7.7 s |
| Luma del fondo, otros reels | 60 a 87 | 4 reels | ffmpeg signalstats, zona superior izquierda |

El reel horizontal (DfbHxfMNsOr, 1276×718) no entra en las medidas de subtítulo. Se miraron 32 de 183 ráfagas, elegidas por lo que pidió el creador, más las 6 hojas generales.

## Historial de entrenamiento
Frases literales del creador, con fecha. No se borra.
- 2026-12-15: "Me gusta la forma en que aparece el texto atrás de la persona y el ritmo del texto, los tamaños, cómo cambian los textos, cómo juega. Me gustan los gráficos, la dinámica de los gráficos, la calidad de los gráficos. Del último, me gustó cómo el fondo está oscuro, pero no se borra totalmente. De hecho, eso me gusta más que el fondo verde que usan los otros videos."
- 2026-12-15: "Usa el sistema de diseño de room37, si no tienes acceso pidemelo."
- 2026-12-15: "El fondo oscuro usalo cuando lo creas conveniente no siempre"
- 2026-12-15 (borrador v3): "Quuita los fondos oscuros, se ve muy mal el recorte" · "El brinco del segundo 16 se ve muy mal, quitalo" · "Tampoco me gusta el brinco del segundo 27" · "Me gusto mucho el cierre"
- 2026-12-25: "haz la edición como la anterior, mismo estilo"
- 2026-12-25 (reel largo, v3): "En el segundo 31, pon el logo al centro y arriba de mi" · "Haz ajuste de color para que todo el video se vea con el mismo tono" · "En cambiaste de agencia y rediseñaste tu página se reptie "el problema sigue ahi" busco otra toma que diga algo diferente en una o en otra" · "Manda a negros antes en el final para que no se vea cuadno cierro los ojos"
- 2026-12-25 (reel largo corregido): "Aprobado no lo publiques todavia"
