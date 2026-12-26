/**
 * ver-fino.ts: mira una REFERENCIA cuadro por cuadro solo donde pasa algo. Complementa a referencia.ts, cuya hoja de
 * 1 cuadro por segundo no alcanza a mostrar lo que dura menos de 1 s (un corte, un zoom, una tarjeta que entra).
 *
 *   npx tsx herramientas/estilo/ver-fino.ts <carpeta de la referencia | video.mp4> [--salida carpeta]
 *
 * Solo usa ffmpeg y ffprobe. Deja junto al video (o en --salida):
 *   - rafagas/rafaga_<inicio>.jpg: 1 s a 30 cuadros por segundo en una rejilla de 6×5. Se lee de izquierda a derecha y
 *     de arriba abajo; el cuadro i (desde 0) está en inicio + i/30 s.
 *   - cierre.jpg: últimos 3 s a 4 cuadros por segundo (la pareja de gancho.jpg).
 *   - ver-fino.json: cada evento con t, score, tipo_candidato y su ráfaga. Si hay overlays.json, suma sus apariciones.
 *
 * El tipo es un CANDIDATO que sale del tamaño del cambio de imagen: lo confirma quien mira la ráfaga.
 * Códigos: 0 bien · 1 fallo interno · 2 entrada inválida.
 */
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import {parseArgs} from 'node:util';
import {correr, esPrincipal, fallo} from '../lib/fallo.ts';
import {RAIZ} from '../lib/manifest.ts';

export const UMBRAL_MINIMO = 0.04;
export const UMBRAL_TRANSICION = 0.12;
export const UMBRAL_CORTE = 0.3;
/** Dos cambios a menos de esto (s) son el mismo evento: se queda el de mayor score. */
export const JUNTAR_S = 0.3;
export const MAX_EVENTOS = 25;
/** Segundos que siempre se miran al inicio y al final. */
export const ORILLA_S = 3;
export const FPS_RAFAGA = 30;

export type TipoCandidato = 'corte' | 'transicion' | 'cambio-chico' | 'gancho' | 'cierre' | 'aparicion';
export type Cambio = {t: number; score: number};
export type Evento = {t: number; score: number | null; tipo_candidato: TipoCandidato; inicio_rafaga: number; rafaga: string; detalle?: string};
export type Aparicion = {t: number; detalle: string};

const r2 = (v: number) => +v.toFixed(2);
const r3 = (v: number) => +v.toFixed(3);

/** Pares tiempo/score que escribe el filtro `metadata=print` en stderr. Pura. */
export function leerCambios(texto: string): Cambio[] {
	const cambios: Cambio[] = [];
	let t: number | null = null;
	for (const linea of texto.split(/\r?\n/)) {
		const tiempo = linea.match(/pts_time:\s*([0-9.]+)/);
		if (tiempo) {
			t = Number(tiempo[1]);
			continue;
		}
		const score = linea.match(/lavfi\.scene_score=([0-9.]+)/);
		if (score && t !== null) {
			cambios.push({t: r3(t), score: r3(Number(score[1]))});
			t = null;
		}
	}
	return cambios.sort((a, b) => a.t - b.t);
}

/** Qué podría ser un cambio según su tamaño. Pura. */
export function clasificar(score: number): 'corte' | 'transicion' | 'cambio-chico' {
	if (score >= UMBRAL_CORTE) return 'corte';
	return score >= UMBRAL_TRANSICION ? 'transicion' : 'cambio-chico';
}

/** Junta los cambios vecinos y deja los `max` de mayor score, en orden de tiempo. Pura. */
export function elegirCambios(cambios: readonly Cambio[], max = MAX_EVENTOS): {elegidos: Cambio[]; distintos: number; fuera: number} {
	const juntos: Cambio[] = [];
	for (const c of [...cambios].sort((a, b) => b.score - a.score || a.t - b.t)) {
		if (juntos.every((j) => Math.abs(j.t - c.t) >= JUNTAR_S - 1e-9)) juntos.push(c);
	}
	const elegidos = juntos.slice(0, max).sort((a, b) => a.t - b.t);
	return {elegidos, distintos: juntos.length, fuera: juntos.length - elegidos.length};
}

/** Inicio de la ráfaga de 1 s centrada en t, sin salirse del video. Pura. */
export function inicioRafaga(t: number, duracion: number): number {
	return r2(Math.max(0, Math.min(t - 0.5, duracion - 1)));
}

export const nombreRafaga = (inicio: number): string => `rafagas/rafaga_${inicio.toFixed(2)}.jpg`;

/**
 * Lista final de eventos: los cambios elegidos, las apariciones de overlays.json y el gancho y el cierre segundo a
 * segundo. Una aparición usa una ráfaga que ya exista si esta la muestra con aire a los dos lados. Pura.
 */
export function armarEventos(cambios: readonly Cambio[], apariciones: readonly Aparicion[], duracion: number): Evento[] {
	const nuevo = (t: number, score: number | null, tipo: TipoCandidato, inicio: number, detalle?: string): Evento => ({
		t: r3(t),
		score,
		tipo_candidato: tipo,
		inicio_rafaga: inicio,
		rafaga: nombreRafaga(inicio),
		...(detalle ? {detalle} : {}),
	});
	const eventos = cambios.map((c) => nuevo(c.t, c.score, clasificar(c.score), inicioRafaga(c.t, duracion)));
	const orilla = Math.min(ORILLA_S, duracion);
	for (let s = 0; s < orilla; s++) eventos.push(nuevo(s, null, 'gancho', inicioRafaga(s + 0.5, duracion)));
	for (let s = orilla; s > 0; s--) {
		const t = Math.max(0, duracion - s);
		eventos.push(nuevo(t, null, 'cierre', inicioRafaga(t + 0.5, duracion)));
	}
	for (const a of apariciones) {
		if (a.t < 0 || a.t > duracion) continue;
		const ya = eventos.find((e) => a.t >= e.inicio_rafaga + Math.min(0.2, a.t) && a.t <= e.inicio_rafaga + 0.7);
		eventos.push(nuevo(a.t, null, 'aparicion', ya ? ya.inicio_rafaga : inicioRafaga(a.t, duracion), a.detalle));
	}
	return eventos.sort((a, b) => a.t - b.t);
}

/** Apariciones (sticker, tarjeta, insert…) de un overlays.json; lo que no traiga tiempo se ignora. Pura. */
export function leerApariciones(overlays: unknown): Aparicion[] {
	const eventos = (overlays as {eventos?: unknown} | null)?.eventos;
	if (!Array.isArray(eventos)) return [];
	return eventos
		.filter((e): e is {id?: string; clase?: string; desde: number} => typeof e?.desde === 'number')
		.map((e) => ({t: e.desde, detalle: `${e.clase ?? 'capa'} ${e.id ?? ''}`.trim()}));
}

function ejecutar(cmd: string, args: string[]): {codigo: number; salida: string; error: string} {
	const r = spawnSync(cmd, args, {encoding: 'utf8', maxBuffer: 256 * 1024 * 1024});
	return {codigo: r.status ?? 1, salida: r.stdout ?? '', error: r.stderr ?? String(r.error ?? '')};
}

function ffmpeg(que: string, args: string[]): string {
	const r = ejecutar('ffmpeg', ['-hide_banner', '-y', ...args]);
	if (r.codigo !== 0) throw fallo(que, 'ffmpeg terminó con error', 'revisa que el video abra bien y vuelve a correrlo', 1, r.error.slice(-2000));
	return r.error;
}

function principal(argv: string[]): void {
	const {values: v, positionals} = parseArgs({args: argv, allowPositionals: true, options: {salida: {type: 'string'}}});
	const entrada = positionals[0];
	if (!entrada) throw fallo('ver fino', 'falta la referencia', 'usa: npx tsx herramientas/estilo/ver-fino.ts <carpeta | video.mp4> [--salida carpeta]', 2);
	if (!existsSync(entrada)) throw fallo('ver fino', `no existe ${entrada}`, 'revisa la ruta', 2);
	const video = resolve(statSync(entrada).isDirectory() ? join(entrada, 'video.mp4') : entrada);
	if (!existsSync(video)) throw fallo('ver fino', `${entrada} no trae video.mp4`, 'prepárala primero con herramientas/estilo/referencia.ts', 2);
	const dir = resolve(v.salida ?? dirname(video));

	const sonda = ejecutar('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration:format=duration', '-of', 'json', video]);
	const datos = sonda.codigo === 0 ? (JSON.parse(sonda.salida) as {streams?: {duration?: string}[]; format?: {duration?: string}}) : {};
	const duracion = Number(datos.streams?.[0]?.duration ?? datos.format?.duration);
	if (!datos.streams?.length || !(duracion > 0)) throw fallo('ver fino', `${relative(RAIZ, video)} no parece un video`, 'pasa un mp4', 2);

	const texto = ffmpeg('buscar los cambios de imagen', [
		'-i', video,
		'-vf', `scale=180:-1,select='gt(scene,${UMBRAL_MINIMO})',metadata=print:key=lavfi.scene_score`,
		'-an', '-f', 'null', '-',
	]);
	const cambios = leerCambios(texto);
	const {elegidos, distintos, fuera} = elegirCambios(cambios);

	const rutaOverlays = join(dirname(video), 'overlays.json');
	const apariciones = existsSync(rutaOverlays) ? leerApariciones(JSON.parse(readFileSync(rutaOverlays, 'utf8'))) : [];
	const eventos = armarEventos(elegidos, apariciones, duracion);

	// Las ráfagas son de esta herramienta y se regeneran: se quitan las de una corrida anterior para no dejar huérfanas.
	const carpeta = join(dir, 'rafagas');
	mkdirSync(carpeta, {recursive: true});
	for (const f of readdirSync(carpeta)) if (/^rafaga_\d+\.\d{2}\.jpg$/.test(f)) rmSync(join(carpeta, f));
	const inicios = [...new Set(eventos.map((e) => e.inicio_rafaga))].sort((a, b) => a - b);
	for (const inicio of inicios) {
		ffmpeg('sacar una ráfaga', [
			'-loglevel', 'error', '-ss', inicio.toFixed(2), '-t', '1', '-i', video,
			'-vf', `fps=${FPS_RAFAGA},scale=280:-2,tile=6x5:padding=4`, '-frames:v', '1', '-update', '1', join(dir, nombreRafaga(inicio)),
		]);
	}
	ffmpeg('sacar el cierre', [
		'-loglevel', 'error', '-ss', Math.max(0, duracion - ORILLA_S).toFixed(2), '-i', video,
		'-vf', 'fps=4,scale=240:-2,tile=6x2', '-frames:v', '1', '-update', '1', join(dir, 'cierre.jpg'),
	]);

	const resumen = {
		version: 1,
		generado_por: 'herramientas/estilo/ver-fino.ts',
		fuente: relative(RAIZ, video),
		duracion_s: r3(duracion),
		umbrales: {minimo: UMBRAL_MINIMO, transicion: UMBRAL_TRANSICION, corte: UMBRAL_CORTE},
		cambios_detectados: cambios.length,
		cambios_distintos: distintos,
		cambios_fuera_por_tope: fuera,
		con_overlays: existsSync(rutaOverlays),
		rafagas: inicios.length,
		lectura: 'izquierda a derecha y de arriba abajo; el cuadro i (desde 0) está en inicio_rafaga + i/30 s',
		eventos,
	};
	writeFileSync(join(dir, 'ver-fino.json'), `${JSON.stringify(resumen, null, '\t')}\n`);

	console.log(`Listo: ${relative(RAIZ, dir) || dir}/ · ${cambios.length} cambios de imagen → ${distintos} distintos, miro ${elegidos.length} · ${apariciones.length} apariciones de overlays · ${inicios.length} ráfagas y cierre.jpg`);
	if (fuera > 0) console.log(`Aviso: ${fuera} cambios de menor score quedaron fuera del tope de ${MAX_EVENTOS}.`);
}

if (esPrincipal(import.meta.url)) correr(() => principal(process.argv.slice(2)));
