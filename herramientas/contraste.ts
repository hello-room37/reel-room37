/**
 * contraste.ts: video en grises que dice dónde el cuarto es oscuro, para que el texto negro que va detrás de la persona
 * cambie a blanco ahí (capa `escena`, campo `contraste`, src/estilo/escena.ts).
 *
 *   npx tsx herramientas/contraste.ts <slug> [--umbral 95]
 *
 * Lee proyectos/<slug>/base.mp4 y escribe proyectos/<slug>/contraste.mp4: blanco donde el brillo suavizado queda debajo
 * del umbral (0 a 255), negro donde queda arriba. Va suavizado para que la orilla del cambio no tiemble. Solo ffmpeg.
 * Códigos: 0 bien · 1 fallo interno · 2 entrada inválida.
 */
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {join, relative} from 'node:path';
import {parseArgs} from 'node:util';
import {correr, esPrincipal, fallo} from './lib/fallo.ts';
import {RAIZ, dirProyecto, validarSlug} from './lib/manifest.ts';

/** Filtro de ffmpeg: achica, suaviza en espacio y tiempo, separa en blanco y negro, y suaviza la orilla. Pura. */
export function filtroContraste(umbral: number): string {
	if (!(umbral > 0 && umbral < 255)) throw fallo('medir el contraste', `--umbral ${umbral} no sirve`, 'usa un número entre 1 y 254 (95 por defecto)', 2);
	return `scale=360:640,format=gray,gblur=sigma=3,tmix=frames=5,lut=y='if(lt(val,${umbral}),255,0)',gblur=sigma=1.2,format=yuv420p`;
}

function principal(argv: string[]): void {
	const {values: v, positionals} = parseArgs({args: argv, allowPositionals: true, options: {umbral: {type: 'string', default: '95'}}});
	if (!positionals[0]) throw fallo('medir el contraste', 'falta el proyecto', 'usa: npx tsx herramientas/contraste.ts <slug> [--umbral 95]', 2);
	const dir = dirProyecto(validarSlug(positionals[0]));
	const base = join(dir, 'base.mp4');
	if (!existsSync(base)) throw fallo('medir el contraste', `no existe ${relative(RAIZ, base)}`, 'corre primero base.ts', 2);
	const salida = join(dir, 'contraste.mp4');
	const r = spawnSync('ffmpeg', ['-nostdin', '-y', '-loglevel', 'error', '-i', base, '-vf', filtroContraste(Number(v.umbral)), '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-g', '15', '-color_range', 'tv', salida], {encoding: 'utf8'});
	if (r.status !== 0) throw fallo('medir el contraste', 'ffmpeg terminó con error', 'revisa que base.mp4 abra bien', 1, r.stderr);
	console.log(`Listo: ${relative(RAIZ, salida)} (umbral ${v.umbral})`);
}

if (esPrincipal(import.meta.url)) correr(() => principal(process.argv.slice(2)));
