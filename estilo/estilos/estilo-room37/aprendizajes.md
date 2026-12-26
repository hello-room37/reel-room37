# Aprendizajes del estilo <nombre>

Lo técnico que se aprendió entrenándolo. Las reglas finales están en `perfil.md`; aquí va **cómo se llegó a ellas** y **cómo se hace cada cosa**.

## Recorrido por versiones

| Versión | Qué cambió | Qué dijo el creador |
|---|---|---|

## Cómo se hace cada cosa
-

## Qué no funcionó
-

## Costos
Lo que se gastó (Apify, Gemini u otros), con la fecha y el sí del creador.

| Fecha | Servicio | Qué | Costo |
|---|---|---|---|

## Reel 1 · `2026-12-15-reel-room37` (v1 a v3)
- **Dos crudos en un reel:** `base.ts` solo lee uno. `proyectos/<slug>/premontaje.py` une las tomas aprobadas (bordes por palabra, −17 LUFS cada una) en `premontaje.mp4` y ese entra a la ingesta.
- **Dirección por palabra:** `dirigir.py` saca cada tiempo de `transcripcion-base.json` y escribe la siguiente `edicion-vN.json`.
- **Encuadre que pide el texto detrás:** coronilla cerca de y 510 de 1920. Con la coronilla en y 139 (toma cercana) el texto va adelante, en y 1450.
- **Fondo claro, texto negro; fondo oscuro, texto blanco.** Las tarjetas negras se pierden en lo oscuro: ahí van blancas.
- **Oscurecido:** se desvanece entre 62 % y 82 % del alto; si llega a la mesa, los huecos de la silueta ensucian los brazos.
- **Ingra** se usa por nombre desde Adobe Fonts activada en la Mac. En otra computadora cae a Raleway.
- **iCloud:** la carpeta Documentos se sincroniza y macOS sacó 13,211 de 16,410 archivos de `node_modules`; todo se colgaba. Señal: `find node_modules -flags +dataless -type f | wc -l` mayor que 0. Se traen leyéndolos (`xargs cat > /dev/null`). Arreglo de fondo: proyecto fuera de iCloud.
- **`npx remotion still src/index.ts`** copia todo `public/`; `render.ts --borrador` usa enlaces y tarda unos 2 minutos.

## Reel 1, segunda vuelta · `2026-12-15-reel-room37-una-toma` (v1 y v2)
- **Por qué se veía mal lo oscuro:** al bajar la luz del cuarto, la orilla clara que trae el recorte queda a la vista. Con el cuarto sin alterar, el recorte y el fondo son la misma imagen y solo se nota donde hay letras.
- **Una sola toma:** todo sale de IMG_3768.MOV. Entre cortes la cabeza se mueve 66 px como máximo (n=7) y el cuarto no se mueve. Sin acercamientos ni desenfoques.
- **Sobre techo beige el texto naranja no se lee** (brillo casi igual): texto negro y la señal naranja en una regla corta o en la línea de un gráfico.

## Reel 2 · `2026-12-25-reel-room37-largo`
- **Tres crudos útiles en un reel:** IMG_3832, 3833 y 3835, con las tomas en el orden en que se grabaron para que la luz (atardecer) baje poco a poco. `premontaje.py` iguala volumen y luz de la cara (gamma de 0.94 a 1.14).
- **Letra que cambia de color:** `herramientas/contraste.ts` marca las zonas oscuras del cuarto y el texto negro pasa a blanco ahí (`escena.contraste`). Aquí era la cortina verde.
- **Poco espacio arriba:** coronilla entre y 275 y y 592 (n=21 tramos). Con menos de unos 470, un solo renglón en y 290, palabras que se relevan y tarjetas `compacta`. Dos renglones solo si la coronilla pasa de 470.
- **Subtítulos en y 1435** cuando la barbilla llega cerca de y 1400.
- **iCloud otra vez:** sacó 20,355 archivos en 10 días; recuperarlos tardó más de 10 minutos.
- **Brincos por acercarse al teléfono:** `premontaje.py` (`MOV`) mueve despacio el encuadre al final de una toma y al inicio de la siguiente para que la cara empate en posición y tamaño. El del segundo 3 bajó de 28 % de cambio de tamaño a 4 % y a 2 px. Medir con `cara.json` antes de dibujar.
- **Mirar cuadros sueltos sin esperar:** armar el paquete con `symlinkPublicDir` y `npx remotion still <paquete> Reel` tarda unos segundos por cuadro; el final de 69 s, cerca de 10 minutos.
- **Igualar color:** guiarse por piel y playera, no por la pared (su sombra cambia con el encuadre y sale contrastado). Gamma por canal, más un empujón solo en lo oscuro para la playera (`2026-12-25-reel-room37-largo-c/color.py`).
- **Antes de elegir tomas:** buscar frases repetidas en el texto completo y parpadeos al inicio y al final de cada toma.
- **Si cambia el número de cortes,** revisar los `c[n]` de `dirigir.py`: se recorren.
