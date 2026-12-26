import {describe, expect, it} from 'vitest';
import {EscenaEsquema, anchoTextoR37, estadoLatigo, estadoOscuro, palabraEncendida, problemasEscena, tramosSilueta, type Escena} from '../../src/estilo/escena';

const escena = (x: object): Escena => EscenaEsquema.parse({persona: 'p/x/persona.webm', ...x});
const texto = (x: object) => ({id: 't', desde: 0, hasta: 1, texto: 'sola', voz: 'gruesa', y: 400, tamano_px: 200, entrada: 'letras', ...x});

describe('escena room37', () => {
	it('oscurece solo dentro del tramo y nunca borra el cuarto', () => {
		const o = escena({oscuro: [{id: 'o', desde: 1, hasta: 2, intensidad: 0.8, entrada: 'barrido'}]}).oscuro;
		expect(estadoOscuro(0.99, o)).toEqual({opacidad: 0, barrido: null});
		expect(estadoOscuro(1, o).barrido).toBeCloseTo(1 / 9);
		expect(estadoOscuro(1.5, o)).toEqual({opacidad: 0.8, barrido: null});
		expect(estadoOscuro(2, o).opacidad).toBe(0);
		expect(() => escena({oscuro: [{id: 'o', desde: 1, hasta: 2, intensidad: 1}]})).toThrow();
	});

	it('el látigo dura 3 cuadros a cada lado y nunca enseña las orillas', () => {
		const l = [{en: 2}];
		expect(estadoLatigo(56, l)).toEqual({escala: 1, desenfoque: 0});
		expect(estadoLatigo(59, l).desenfoque).toBe(16);
		expect(estadoLatigo(60, l).desenfoque).toBe(16);
		expect(estadoLatigo(63, l)).toEqual({escala: 1, desenfoque: 0});
		for (let f = 50; f < 70; f++) expect(estadoLatigo(f, l).escala).toBeGreaterThanOrEqual(1);
	});

	it('junta los tramos de silueta que se tocan e ignora lo de delante', () => {
		const e = escena({oscuro: [{id: 'o', desde: 1, hasta: 2, intensidad: 0.5}], textos: [texto({desde: 2, hasta: 3}), texto({id: 'u', desde: 5, hasta: 6, detras: false})]});
		expect(tramosSilueta(e)).toEqual([{desde: 1, hasta: 3}]);
	});

	it('enciende cada palabra cuando se dice', () => {
		expect([0.9, 1, 1.2].map((t) => palabraEncendida(t, {d: 1}))).toEqual([false, true, true]);
	});

	it('avisa de textos fuera de zona, dos naranjas a la vez e ids repetidos', () => {
		expect(problemasEscena(escena({textos: [texto({})]}), 10)).toEqual([]);
		// Contra lo medido en cuadros dibujados, ±6 %.
		expect(Math.abs(anchoTextoR37({texto: 'Tu marketing', voz: 'fina', tamano_px: 178}) / 951 - 1)).toBeLessThan(0.06);
		expect(Math.abs(anchoTextoR37({texto: 'no está mal.', voz: 'gruesa', tamano_px: 158}) / 860 - 1)).toBeLessThan(0.06);
		expect(problemasEscena(escena({textos: [texto({tamano_px: 690})]}), 10).length).toBeGreaterThan(0);
		expect(problemasEscena(escena({textos: [texto({y: 150})]}), 10)[0].detalle).toContain('fuera de 220');
		expect(problemasEscena(escena({textos: [texto({color: 'naranja'}), texto({id: 'u', color: 'naranja'})]}), 10)[0].detalle).toContain('dos textos naranjas');
		expect(problemasEscena(escena({textos: [texto({}), texto({desde: 2, hasta: 12})]}), 10).map((p) => p.detalle).join()).toMatch(/id repetido.*después del final/);
	});
});
