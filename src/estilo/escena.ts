/**
 * Capa `escena` de la EDL: el estilo room37 (estilo/estilos/estilo-room37/). Texto enorme detrás de la persona que
 * cambia de peso y tamaño con la voz, el cuarto que se oscurece por tramos sin borrarse, subtítulos que se encienden
 * palabra por palabra, un látigo (acercamiento con desenfoque) entre bloques y gráficos de línea fina.
 *
 * Aquí viven el contrato y la geometría (los comparten src/reel/Escena.tsx y herramientas/validar.ts). Posiciones en px
 * base 1080×1920 y tiempos en segundos de la base. Puro: sin React, sin Remotion y sin Node.
 *
 * Los cuadros de cada animación se vieron en ráfagas de 30 cuadros por segundo de las referencias
 * (referencias/estilos/estilo-room37/<reel>/linea-de-tiempo.md).
 */
import {z} from 'zod';

const segundos = z.number().nonnegative();
const tramo = {id: z.string().min(1), desde: segundos, hasta: segundos};

/** Colores del room37 Design System. */
export const R37 = {negro: '#171717', blanco: '#F7F7F5', gris: '#B3B5B6', grafito: '#5E6062', naranja: '#F79330', tarjeta: '#242424'} as const;
export type ColorR37 = keyof typeof R37;
export const ColorEsquema = z.enum(['negro', 'blanco', 'gris', 'grafito', 'naranja', 'tarjeta']);

/**
 * Voces de texto. Ingra es de Adobe Fonts: se usa la que está activada en la Mac (nunca se copia el archivo); donde no
 * esté, cae a Raleway. `ancho`: corrección sobre anchoLetra, solo para las cajas de validar.ts. Se comparó con cuadros
 * dibujados: "Tu marketing" fina, 951 px a 178; "no está mal." gruesa, 860 px a 158. Media y etiqueta son aproximadas.
 */
export const VOCES_R37 = {
	fina: {familia: '"Ingra", "R37 Raleway"', peso: 200, tracking: '-0.02em', ancho: 0.94},
	media: {familia: '"Ingra", "R37 Raleway"', peso: 300, tracking: '-0.02em', ancho: 0.97},
	gruesa: {familia: '"Ingra", "R37 Raleway"', peso: 800, tracking: '-0.03em', ancho: 1.03},
	etiqueta: {familia: '"Ingra", "R37 Raleway"', peso: 500, tracking: '0.14em', ancho: 1.4},
} as const;
export type VozR37 = keyof typeof VOCES_R37;

export const TextoEscena = z.object({
	...tramo,
	texto: z.string().min(1).max(32),
	voz: z.enum(['fina', 'media', 'gruesa', 'etiqueta']),
	color: ColorEsquema.default('blanco'),
	/** Centro del texto. */
	x: z.number().default(540),
	y: z.number(),
	tamano_px: z.number().positive().max(700),
	/** letras: una por una (2 cuadros cada una); persiana: sube detrás de un borde; grande: baja a su tamaño; corte: ya está. */
	entrada: z.enum(['letras', 'persiana', 'grande', 'corte']),
	salida: z.enum(['persiana', 'fundido', 'corte']).default('corte'),
	/** true: entre el cuarto y la persona. */
	detras: z.boolean().default(true),
});

/** El cuarto baja de luz en este tramo; la persona conserva la suya. `barrido`: una línea baja y lo va oscureciendo. */
export const Oscuro = z.object({
	...tramo,
	/** 0 = igual, 1 = negro. Con más de 0.9 el cuarto se pierde, y el estilo pide que se siga viendo. */
	intensidad: z.number().min(0).max(0.9),
	entrada: z.enum(['barrido', 'fundido', 'corte']).default('fundido'),
	salida: z.enum(['fundido', 'corte']).default('corte'),
});

const Modulo = z.object({texto: z.string().min(1).max(16), icono: z.enum(['pagina', 'campana', 'crm']), en: segundos});
const base = {...tramo, detras: z.boolean().default(true)};
export const GraficoEscena = z.discriminatedUnion('tipo', [
	/** Tarjetas en fila. `rota`: las líneas entre ellas se intentan y se cortan en `conexion_en`; `firme`: quedan unidas. */
	z.object({...base, tipo: z.literal('modulos'), items: z.array(Modulo).min(2).max(3), y: z.number(), conexion: z.enum(['ninguna', 'rota', 'firme']).default('ninguna'), conexion_en: segundos.optional(), tarjeta: z.enum(['negra', 'blanca']).default('negra'), /** Tarjetas bajas, con el ícono a la izquierda: para tomas con poco espacio sobre la cabeza. */ compacta: z.boolean().default(false)}),
	/** Dos líneas sin cifras: una sube pareja y la otra sube y baja (o se queda igual, con `plana`, más abajo para verse a los lados de la cabeza). */
	z.object({...base, tipo: z.literal('lineas'), plana: z.boolean().default(false), tema: z.enum(['oscuro', 'claro']).default('oscuro'), firme: z.object({texto: z.string().min(1).max(16), en: segundos, hasta: segundos}), inestable: z.object({texto: z.string().min(1).max(16), en: segundos, hasta: segundos})}),
	/** Plano de una casa que se dibuja; en `cotas_en` aparecen retícula y cotas, y en `tenue_en` baja para dejar leer un texto. */
	z.object({...base, tipo: z.literal('plano'), cotas_en: segundos, tenue_en: segundos.optional()}),
	/** Regla corta naranja del sistema de diseño: la señal de color sobre fondo claro, donde el texto naranja no se lee. */
	z.object({...base, tipo: z.literal('regla'), x: z.number().default(540), y: z.number(), w: z.number().positive()}),
	/** Lista de intentos: cada renglón entra en `en` y se tacha en `tacha_en`. */
	z.object({...base, tipo: z.literal('intentos'), y: z.number(), paso: z.number().positive().default(98), tamano_px: z.number().positive().max(160).default(88), items: z.array(z.object({texto: z.string().min(1).max(22), en: segundos, tacha_en: segundos})).min(1).max(4)}),
	/** Marco de línea fina que se dibuja. */
	z.object({...base, tipo: z.literal('marco'), color: ColorEsquema.default('blanco')}),
	z.object({...base, tipo: z.literal('logo'), asset: z.string().min(1), /** Versión blanca: sobre zonas oscuras se dibuja la suya (solo las letras; el isotipo se ve en ambas). */ asset_claro: z.string().min(1).optional(), x: z.number().default(540), y: z.number(), w: z.number().positive()}),
	/** Botón de marca; en `mover_en` pasa de y a y_final (para seguir en el cierre). */
	z.object({...base, tipo: z.literal('boton'), texto: z.string().min(1).max(24), y: z.number(), y_final: z.number().optional(), mover_en: segundos.optional()}),
]);

/** Acercamiento con desenfoque alrededor de un corte: 3 cuadros antes y 3 después (VI en 4 ráfagas). */
export const Latigo = z.object({en: segundos});

export const SubtitulosEscena = z.object({
	y: z.number().default(1400),
	tamano_px: z.number().positive().default(66),
	/** Ids que no se dibujan (los reemplaza un texto grande). */
	ocultos: z.array(z.string()).default([]),
});

export const EscenaEsquema = z.object({
	/** Silueta con alfa (cara.ts --mascara), relativa a public/. */
	persona: z.string().min(1),
	/**
	 * Video en grises de herramientas/contraste.ts (blanco = zona oscura del cuarto), relativo a public/. Con él, lo que
	 * va en negro detrás de la persona cambia a blanco al pasar por esas zonas (VI en la referencia: letras sobre techo
	 * claro y pared oscura). Sin él, todo conserva su color.
	 */
	contraste: z.string().min(1).optional(),
	oscuro: z.array(Oscuro).default([]),
	textos: z.array(TextoEscena).default([]),
	graficos: z.array(GraficoEscena).default([]),
	latigos: z.array(Latigo).default([]),
	subtitulos: SubtitulosEscena.default({y: 1400, tamano_px: 66, ocultos: []}),
});
export type Escena = z.infer<typeof EscenaEsquema>;
export type TextoDeEscena = Escena['textos'][number];
export type GraficoDeEscena = Escena['graficos'][number];

// ───────────────────────── geometría y tiempos ─────────────────────────

const FPS = 30;
export const CUADROS = {letra: 2, letraEntra: 4, persiana: 5, grande: 5, sale: 3, barrido: 9, fundido: 6, latigo: 3} as const;
const lim = (x: number) => Math.min(1, Math.max(0, x));
export const suaveSalida = (x: number) => 1 - Math.pow(1 - lim(x), 3);

/** Ancho de una letra en em: anchas, angostas y las demás. */
const anchoLetra = (c: string): number => (/[mwMW]/.test(c) ? 0.85 : /[ijl.,:;'!|\sIíì]/.test(c) ? 0.28 : /[tfr1]/.test(c) ? 0.35 : /[A-ZÁÉÍÓÚÑ0-9]/.test(c) ? 0.6 : 0.52);

/** Ancho aproximado de un texto en px base. */
export const anchoTextoR37 = (t: Pick<TextoDeEscena, 'texto' | 'voz' | 'tamano_px'>): number => Array.from(t.texto).reduce((a, c) => a + anchoLetra(c), 0) * VOCES_R37[t.voz].ancho * t.tamano_px;

/** Cuánto está oscurecido el cuarto en el segundo t (0 a intensidad) y, si va por barrido, por dónde va la línea (0 a 1). */
export function estadoOscuro(t: number, tramos: Escena['oscuro']): {opacidad: number; barrido: number | null} {
	const o = tramos.find((x) => t >= x.desde - 1e-6 && t < x.hasta - 1e-6);
	if (!o) return {opacidad: 0, barrido: null};
	const f = (t - o.desde) * FPS;
	const fin = o.salida === 'fundido' ? lim(((o.hasta - t) * FPS) / CUADROS.fundido) : 1;
	if (o.entrada === 'barrido') {
		const p = lim((f + 1) / CUADROS.barrido);
		return {opacidad: o.intensidad * fin, barrido: p < 1 ? p : null};
	}
	return {opacidad: o.intensidad * fin * (o.entrada === 'fundido' ? lim((f + 1) / CUADROS.fundido) : 1), barrido: null};
}

/** Escala y desenfoque (px base) del látigo en el cuadro f. La escala nunca baja de 1: no se ven las orillas. */
export function estadoLatigo(f: number, latigos: readonly {en: number}[]): {escala: number; desenfoque: number} {
	const n = CUADROS.latigo;
	for (const l of latigos) {
		const c = Math.round(l.en * FPS);
		if (f >= c - n && f < c) {
			const p = (f - (c - n) + 1) / n;
			return {escala: 1 + 0.2 * p * p, desenfoque: 16 * p};
		}
		if (f >= c && f < c + n) {
			const p = 1 - (f - c) / n;
			return {escala: 1 + 0.12 * p, desenfoque: 16 * p};
		}
	}
	return {escala: 1, desenfoque: 0};
}

/** Tramos (s) en que hace falta la silueta encima: cuarto oscuro o algo detrás; unidos si se tocan. */
export function tramosSilueta(e: Escena): Array<{desde: number; hasta: number}> {
	const t = [...e.oscuro, ...e.textos.filter((x) => x.detras), ...e.graficos.filter((x) => x.detras)].map(({desde, hasta}) => ({desde, hasta})).sort((a, b) => a.desde - b.desde);
	const out: Array<{desde: number; hasta: number}> = [];
	for (const x of t) {
		const u = out.at(-1);
		if (u && x.desde <= u.hasta + 1 / FPS) u.hasta = Math.max(u.hasta, x.hasta);
		else out.push({...x});
	}
	return out;
}

/** Cada palabra del subtítulo, encendida o no, en el segundo t. */
export const palabraEncendida = (t: number, p: {d: number}): boolean => t >= p.d - 0.5 / FPS;

/** Margen de los titulares grandes: van detrás de la persona, sin botones encima (x 35–1045, y 220–1600 de la guía de Reels). */
export const ZONA_ESCENA = {x0: 35, x1: 1045, y0: 220, y1: 1600} as const;

/** Problemas de la escena contra las reglas del estilo. Vacío = todo bien. Pura. */
export function problemasEscena(e: Escena, duracion: number): Array<{id: string; detalle: string}> {
	const p: Array<{id: string; detalle: string}> = [];
	const ids = new Set<string>();
	for (const x of [...e.oscuro, ...e.textos, ...e.graficos]) {
		if (ids.has(x.id)) p.push({id: x.id, detalle: 'id repetido'});
		ids.add(x.id);
		if (!(x.desde < x.hasta)) p.push({id: x.id, detalle: `desde (${x.desde}) no es menor que hasta (${x.hasta})`});
		if (x.hasta > duracion + 1e-6) p.push({id: x.id, detalle: `termina en ${x.hasta} s, después del final (${duracion} s)`});
	}
	for (const t of e.textos) {
		const w = anchoTextoR37(t);
		// 0.36: media altura de mayúscula. Descendentes y acentos pueden rozar el margen.
		const c = {x0: t.x - w / 2, x1: t.x + w / 2, y0: t.y - t.tamano_px * 0.36, y1: t.y + t.tamano_px * 0.36};
		if (c.x0 < ZONA_ESCENA.x0 || c.x1 > ZONA_ESCENA.x1) p.push({id: t.id, detalle: `"${t.texto}" mide cerca de ${Math.round(w)} px y se sale de x ${ZONA_ESCENA.x0}–${ZONA_ESCENA.x1}`});
		if (c.y0 < ZONA_ESCENA.y0 || c.y1 > ZONA_ESCENA.y1) p.push({id: t.id, detalle: `"${t.texto}" va de y ${Math.round(c.y0)} a ${Math.round(c.y1)}, fuera de ${ZONA_ESCENA.y0}–${ZONA_ESCENA.y1}`});
	}
	// Una sola palabra naranja a la vez (room37 Design System).
	const naranjas = e.textos.filter((t) => t.color === 'naranja').sort((a, b) => a.desde - b.desde);
	for (let i = 1; i < naranjas.length; i++) if (naranjas[i].desde < naranjas[i - 1].hasta - 1e-6) p.push({id: naranjas[i].id, detalle: `hay dos textos naranjas a la vez (con ${naranjas[i - 1].id})`});
	return p;
}
