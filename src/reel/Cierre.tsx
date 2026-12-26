import React from 'react';
import {AbsoluteFill, Freeze, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Video} from '@remotion/media';
import {aCuadro, type Edicion} from '../esquema/edicion';

/**
 * Cuadros que tarda en aparecer el logo/botón del cierre una vez que el fondo ya cubre casi todo: el fondo entra primero
 * y el contenido le sigue, así el cambio se siente suave y no un golpe.
 */
const APARICION_CONTENIDO_CUADROS = 10;

/**
 * Un cuadro de la base, fijo: el Video arranca en ese cuadro (trimBefore) y se congela en el primero de su Sequence
 * (Freeze a 0: dentro de una Sequence el cuadro es local, no el de la línea de tiempo).
 */
const CuadroFijo: React.FC<{base: string; cuadro: number}> = ({base, cuadro}) => (
	<Freeze frame={0}>
		<Video src={staticFile(base)} trimBefore={Math.max(0, cuadro)} objectFit="cover" style={{width: '100%', height: '100%'}} muted />
	</Freeze>
);

/**
 * Un cambio de toma con fundido suave: la toma que entra aparece poco a poco ANTES del corte encima de la que sale,
 * que sigue en movimiento (nadie se congela mientras habla). Con `sostener_s`, la toma que entra se sostiene después
 * del corte con un cuadro estable (el de `en + sostener_s`, que es el de la base en ese instante: sin salto al soltarlo)
 * y se asienta despacio de `acercamiento` a 1, para tapar una cámara que todavía se mueve al arrancar.
 */
export const FundidoCruzado: React.FC<{base: string; en: number; duracion_s: number; sostener_s?: number; acercamiento?: number}> = ({base, en, duracion_s, sostener_s = 0, acercamiento = 1}) => {
	const corte = aCuadro(en);
	const antes = Math.min(corte, Math.max(2, aCuadro(duracion_s)));
	const despues = Math.max(0, aCuadro(sostener_s));
	return (
		<Sequence from={corte - antes} durationInFrames={antes + despues} layout="none" name={`fundido ${en}s`}>
			<FundidoPuntual base={base} cuadroEntrante={corte + despues} antes={antes} total={antes + despues} acercamiento={acercamiento} />
		</Sequence>
	);
};

const suave = (x: number) => {
	const c = Math.min(1, Math.max(0, x));
	return c * c * (3 - 2 * c);
};

const FundidoPuntual: React.FC<{base: string; cuadroEntrante: number; antes: number; total: number; acercamiento: number}> = ({base, cuadroEntrante, antes, total, acercamiento}) => {
	const f = useCurrentFrame();
	// Opacidad: sube con curva suave durante `antes` y se queda en 1 mientras se sostiene.
	const opacidad = suave(f / antes);
	// Escala: de `acercamiento` a 1 a velocidad constante (sin frenar al final: la toma real sigue en movimiento).
	const escala = 1 + (acercamiento - 1) * (1 - Math.min(1, f / Math.max(1, total - 1)));
	return (
		<AbsoluteFill style={{opacity: opacidad, transform: `scale(${escala})`, transformOrigin: '50% 40%'}}>
			<CuadroFijo base={base} cuadro={cuadroEntrante} />
		</AbsoluteFill>
	);
};

/** Último cuadro de la base congelado mientras el fondo del cierre lo cubre (dura el fundido). */
export const UltimoCuadro: React.FC<{base: string; cierre: NonNullable<Edicion['cierre']>}> = ({base, cierre}) => {
	const desde = aCuadro(cierre.desde);
	const n = Math.max(1, aCuadro(cierre.fundido_s));
	return (
		<Sequence from={desde} durationInFrames={n} layout="none" name="último cuadro">
			<CuadroFijo base={base} cuadro={desde - 1} />
		</Sequence>
	);
};

/** Cierre sobre fondo de color con logo y botón. Va encima de todo lo demás. */
export const CierreColor: React.FC<{cierre: NonNullable<Edicion['cierre']>; duracion_s: number}> = ({cierre, duracion_s}) => {
	const desde = Math.max(0, aCuadro(cierre.desde) - aCuadro(cierre.adelanto_s ?? 0));
	const total = Math.max(1, aCuadro(duracion_s) - desde);
	const fundido = Math.max(1, aCuadro(cierre.fundido_s));
	return (
		<Sequence from={desde} durationInFrames={total} layout="none" name="cierre">
			<CierreInterno cierre={cierre} fundido={fundido} />
		</Sequence>
	);
};

const CierreInterno: React.FC<{cierre: NonNullable<Edicion['cierre']>; fundido: number}> = ({cierre, fundido}) => {
	const f = useCurrentFrame();
	const fondo = interpolate(f, [0, fundido], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const inicioContenido = Math.round(fundido * 0.7);
	const contenido = (retraso: number) => interpolate(f, [inicioContenido + retraso, inicioContenido + retraso + APARICION_CONTENIDO_CUADROS], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const pieza = (c: {asset: string; caja: {x: number; y: number; w?: number}}, opacidad: number, alt: string) => (
		<Img
			src={staticFile(c.asset)}
			alt={alt}
			style={{position: 'absolute', left: c.caja.x - (c.caja.w ?? 0) / 2, top: c.caja.y, width: c.caja.w, height: 'auto', opacity: opacidad, transform: 'translateY(-50%)'}}
		/>
	);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{backgroundColor: cierre.color, opacity: fondo}} />
			<AbsoluteFill style={{width: 1080, height: 1920, transform: 'scale(1.3333333)', transformOrigin: '0 0'}}>
				{cierre.logo ? pieza(cierre.logo, contenido(0), 'logo') : null}
				{cierre.cta ? pieza(cierre.cta, contenido(6), 'contacto') : null}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
