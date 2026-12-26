import {describe, expect, it} from 'vitest';
import {filtroContraste} from '../../herramientas/contraste.ts';
import {FalloEditor} from '../../herramientas/lib/fallo.ts';
import {EscenaEsquema} from '../../src/estilo/escena';

describe('contraste.ts: dónde el cuarto es oscuro', () => {
	it('pone blanco debajo del umbral y suaviza en espacio y tiempo', () => {
		const f = filtroContraste(95);
		expect(f).toContain("if(lt(val,95),255,0)");
		expect(f).toContain('tmix');
		expect(f.indexOf('gblur')).toBeLessThan(f.indexOf('lut'));
	});
	it('rechaza un umbral que no sirve', () => {
		for (const u of [0, 255, Number.NaN]) expect(() => filtroContraste(u)).toThrow(FalloEditor);
	});
	it('la escena acepta el contraste, las tarjetas compactas, la línea plana y los intentos', () => {
		const e = EscenaEsquema.parse({
			persona: 'p/x/persona.webm',
			contraste: 'p/x/contraste.mp4',
			graficos: [
				{id: 'a', tipo: 'intentos', desde: 0, hasta: 1, y: 290, items: [{texto: 'otra agencia', en: 0, tacha_en: 0.5}]},
				{id: 'b', tipo: 'lineas', plana: true, desde: 0, hasta: 1, firme: {texto: 'Leads', en: 0, hasta: 1}, inestable: {texto: 'Ventas', en: 0, hasta: 1}},
			],
		});
		expect(e.contraste).toBe('p/x/contraste.mp4');
		expect(e.graficos).toHaveLength(2);
	});
});
