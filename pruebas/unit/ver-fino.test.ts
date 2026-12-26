import {describe, expect, it} from 'vitest';
import {armarEventos, clasificar, elegirCambios, inicioRafaga, leerApariciones, leerCambios, nombreRafaga} from '../../herramientas/estilo/ver-fino.ts';

describe('ver-fino.ts: dónde mirar cuadro por cuadro', () => {
	it('lee tiempo y score de lo que imprime metadata=print', () => {
		const texto = [
			'[Parsed_metadata_2 @ 0x1] frame:0    pts:512     pts_time:0.0333333',
			'[Parsed_metadata_2 @ 0x1] lavfi.scene_score=0.210657',
			'basura',
			'[Parsed_metadata_2 @ 0x1] frame:1    pts:3584    pts_time:2',
			'[Parsed_metadata_2 @ 0x1] lavfi.scene_score=0.05',
			'lavfi.scene_score=0.9',
		].join('\n');
		expect(leerCambios(texto)).toEqual([{t: 0.033, score: 0.211}, {t: 2, score: 0.05}]);
		expect(leerCambios('')).toEqual([]);
	});

	it('clasifica por tamaño del cambio, con los límites incluidos', () => {
		expect([0.3, 0.299, 0.12, 0.119].map(clasificar)).toEqual(['corte', 'transicion', 'transicion', 'cambio-chico']);
	});

	it('junta vecinos (gana el mayor) y respeta el tope en orden de tiempo', () => {
		const r = elegirCambios([{t: 1, score: 0.1}, {t: 1.2, score: 0.5}, {t: 1.5, score: 0.2}, {t: 9, score: 0.05}]);
		expect(r.elegidos.map((c) => c.t)).toEqual([1.2, 1.5, 9]);
		const muchos = Array.from({length: 30}, (_, i) => ({t: i, score: 0.05 + i / 100}));
		const tope = elegirCambios(muchos);
		expect(tope).toMatchObject({distintos: 30, fuera: 5});
		expect(tope.elegidos.map((c) => c.t)).toEqual(Array.from({length: 25}, (_, i) => i + 5));
	});

	it('la ráfaga no se sale del video', () => {
		expect(inicioRafaga(0.1, 10)).toBe(0);
		expect(inicioRafaga(5, 10)).toBe(4.5);
		expect(inicioRafaga(9.9, 10)).toBe(9);
		expect(inicioRafaga(0.3, 0.6)).toBe(0);
		expect(nombreRafaga(4.5)).toBe('rafagas/rafaga_4.50.jpg');
	});

	it('siempre suma gancho y cierre, y reutiliza ráfagas para las apariciones', () => {
		const eventos = armarEventos([{t: 5, score: 0.4}], [{t: 5.1, detalle: 'tarjeta e1'}, {t: 7, detalle: 'sticker e2'}, {t: 99, detalle: 'fuera'}], 20);
		expect(eventos.filter((e) => e.tipo_candidato === 'gancho').map((e) => e.inicio_rafaga)).toEqual([0, 1, 2]);
		expect(eventos.filter((e) => e.tipo_candidato === 'cierre').map((e) => e.inicio_rafaga)).toEqual([17, 18, 19]);
		expect(eventos.filter((e) => e.tipo_candidato === 'aparicion').map((e) => [e.t, e.inicio_rafaga])).toEqual([[5.1, 4.5], [7, 6.5]]);
		expect(eventos.map((e) => e.t)).toEqual([...eventos.map((e) => e.t)].sort((a, b) => a - b));
	});

	it('lee apariciones de overlays.json sin romperse si falta algo', () => {
		expect(leerApariciones({eventos: [{id: 'e001', clase: 'sticker', desde: 2.867}, {id: 'x'}]})).toEqual([{t: 2.867, detalle: 'sticker e001'}]);
		expect(leerApariciones(null)).toEqual([]);
		expect(leerApariciones({})).toEqual([]);
	});
});
