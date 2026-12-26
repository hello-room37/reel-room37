# Reel room37 · Arquitectura de Crecimiento

Todo lo que se usó para hacer este reel de 69 segundos: prompts, código, skills y archivos.

## Qué hay
| Carpeta | Contenido |
|---|---|
| `prompts/` | Los mensajes a Claude, en orden, y el guion que se grabó |
| `proyectos/2026-12-25-reel-room37-largo-c/` | Los scripts del video, la edición (`edicion-v3.json`), la revisión y los videos |
| `proyectos/2026-12-25-reel-room37-largo-c/salida/final-v3.mp4` | **El reel final** |
| `src/`, `herramientas/`, `pruebas/` | El editor: Remotion y las herramientas |
| `.claude/skills/` | Las skills del editor |
| `agentes/revisor-qa.md` | El agente de revisión. Para usarlo, cópialo a `.claude/agents/` |
| `estilo/estilos/estilo-room37/` | La ficha del estilo, con todas las correcciones |

## Volver a sacar el video
Necesitas Git LFS, Node, ffmpeg y la fuente Ingra activada en Adobe Fonts.

```bash
git lfs pull
npm ci
sh biblioteca/fuentes/preparar.sh   # baja las fuentes libres (OFL)
npx tsx herramientas/validar.ts proyectos/2026-12-25-reel-room37-largo-c/edicion-v3.json
npx tsx herramientas/render.ts 2026-12-25-reel-room37-largo-c --version 3
```

`final-v3.mp4` ya existe. Para cambiar algo, crea una versión nueva con `npx tsx herramientas/ajustar.ts 2026-12-25-reel-room37-largo-c --desde 3`.

## Cómo se hizo, en orden
1. `color.py` calcula el color de cada toma y `premontaje.py` las une. Los dos leen los originales de la carpeta que indiques en `CRUDOS`.
2. `ingesta.ts`, `transcribir.ts` y `cortes.ts` sacan el texto y quitan los silencios.
3. `base.ts`, `contraste.ts` y `cara.ts --mascara` preparan el video, las zonas oscuras y la silueta.
4. `dirigir.py` decide textos, gráficos, logo y cierre, y escribe la edición.
5. `validar.ts`, `render.ts` y `qa.ts` revisan y sacan el final.

## Qué no está, y por qué
- **Videos originales** (`IMG_3832`, `3833` y `3835`, unos 2 GB): se quedan en la Mac. Sin ellos no se puede repetir el paso 1.
- **Fuente Ingra:** es de Adobe Fonts y su licencia no permite copiarla.
- **Reels de referencia:** son de otro creador. Solo están sus links y lo que se midió.
- **El prompt inicial de rol y la skill de guion:** no son de room37 y no traen licencia.

## Créditos y licencias
- Editor: [Video Editor Architect](https://github.com/Hainrixz/video-editor-architect), obra original de Enrique Rocha (@soyenriquerocha, tododeia.com), licencia MIT (`LICENSE`, `NOTICE`). Su README está en `docs/README-editor.md`. Aquí va modificado.
- Remotion es gratis para personas y empresas de hasta 3 personas: `docs/remotion.es.md`.
- Raleway: OFL-1.1. El registro está en `biblioteca/LICENCIAS.md`.
- El video, el guion, el logotipo y la imagen y voz de Edmundo son de room37. La licencia MIT no los cubre: no se pueden reutilizar sin permiso.
