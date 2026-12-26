import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {aCuadro, type Edicion} from '../esquema/edicion';
import {BASE_ANCHO} from '../estilo/fuentes';
import {CUADROS, R37, VOCES_R37, estadoLatigo, estadoOscuro, palabraEncendida, suaveSalida, tramosSilueta, type Escena, type GraficoDeEscena, type TextoDeEscena, type VozR37} from '../estilo/escena';
import {ConZoom} from './Zoom';

/**
 * Capa `escena` (estilo room37, src/estilo/escena.ts). Reel.tsx la intercala así, de abajo hacia arriba:
 *   1. ConLatigo envuelve la toma base (y la silueta, con el mismo movimiento, para que no se despeguen).
 *   2. EscenaDetras: el cuarto que se oscurece y lo que va detrás de la persona.
 *   3. EscenaSilueta: la persona recortada, solo en los tramos que hacen falta.
 *   4. EscenaDelante: lo que va delante y los subtítulos que se encienden.
 *   5. EscenaEncima: el botón, que sigue vivo sobre el cierre.
 */

let cargada = false;
function cargarRaleway(): void {
	if (cargada) return;
	cargada = true;
	void loadFont({family: 'R37 Raleway', url: staticFile('biblioteca/fuentes/raleway/Raleway-VF.ttf'), weight: '100 900', display: 'block'});
}

const fuente = (voz: VozR37): React.CSSProperties => ({
	fontFamily: VOCES_R37[voz].familia,
	fontWeight: VOCES_R37[voz].peso,
	letterSpacing: VOCES_R37[voz].tracking,
	whiteSpace: 'pre',
});
/** En la copia para zonas oscuras, lo negro va en blanco y lo naranja no se dibuja (ya se ve). */
const Inverso = createContext(false);
const useTinta = () => {
	const inverso = useContext(Inverso);
	return (c: string): string => (!inverso ? c : c === R37.negro ? R37.blanco : 'transparent');
};
const dur = (x: {desde: number; hasta: number}) => Math.max(1, aCuadro(x.hasta) - aCuadro(x.desde));
const lim = (x: number) => Math.min(1, Math.max(0, x));

const Lienzo: React.FC<{children: React.ReactNode}> = ({children}) => (
	<AbsoluteFill style={{width: 1080, height: 1920, transform: 'scale(1.3333333)', transformOrigin: '0 0'}}>{children}</AbsoluteFill>
);

/** Acercamiento con desenfoque alrededor de los cortes marcados. */
export const ConLatigo: React.FC<{escena?: Escena; children: React.ReactNode}> = ({escena, children}) => {
	const f = useCurrentFrame();
	const {width} = useVideoConfig();
	const e = estadoLatigo(f, escena?.latigos ?? []);
	const quieto = e.escala === 1 && e.desenfoque === 0;
	return <AbsoluteFill style={quieto ? undefined : {transform: `scale(${e.escala})`, transformOrigin: '50% 42%', filter: `blur(${(e.desenfoque * width) / BASE_ANCHO}px)`}}>{children}</AbsoluteFill>;
};

// ───────────────────────── texto ─────────────────────────

const Texto: React.FC<{el: TextoDeEscena}> = ({el}) => {
	const f = useCurrentFrame();
	const tinta = useTinta();
	const restantes = dur(el) - f;
	const tam = el.tamano_px;
	const sale = el.salida === 'corte' ? 1 : lim(restantes / CUADROS.sale);
	const alto = tam * 1.3;
	const caja: React.CSSProperties = {...fuente(el.voz), position: 'absolute', left: el.x - 1000, width: 2000, top: el.y - alto / 2, height: alto, lineHeight: `${alto}px`, fontSize: tam, textAlign: 'center', color: tinta(R37[el.color]), opacity: el.salida === 'fundido' ? sale : 1};
	const sube = el.salida === 'persiana' ? (1 - sale) * -105 : 0;
	const letras = Array.from(el.texto);
	if (el.entrada === 'letras') {
		return (
			<div style={{...caja, overflow: sube ? 'hidden' : 'visible'}}>
				{letras.map((c, i) => {
					const a = suaveSalida((f - i * CUADROS.letra + 1) / CUADROS.letraEntra);
					return (
						<span key={i} style={{display: 'inline-block', opacity: a, transform: `translateY(${(1 - a) * -0.16 * tam + (sube / 100) * alto}px)`}}>
							{c}
						</span>
					);
				})}
			</div>
		);
	}
	if (el.entrada === 'persiana') {
		return (
			<div style={{...caja, overflow: 'hidden'}}>
				{letras.map((c, i) => {
					const a = suaveSalida((f - i * 0.35 + 1) / CUADROS.persiana);
					return (
						<span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - a) * 105 + sube}%)`}}>
							{c}
						</span>
					);
				})}
			</div>
		);
	}
	const a = el.entrada === 'grande' ? suaveSalida((f + 1) / CUADROS.grande) : 1;
	return (
		<div style={{...caja, opacity: (el.salida === 'fundido' ? sale : 1) * (0.35 + 0.65 * a), transform: `scale(${1 + 0.45 * (1 - a)})`, overflow: sube ? 'hidden' : 'visible'}}>
			<span style={{display: 'inline-block', transform: `translateY(${sube}%)`}}>{el.texto}</span>
		</div>
	);
};

// ───────────────────────── gráficos ─────────────────────────

/** Trazo que se dibuja: p de 0 a 1 (pathLength normaliza cualquier figura). */
const trazo = (p: number): React.SVGProps<SVGPathElement> => ({pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - lim(p), opacity: p <= 0 ? 0 : 1});

const ICONOS: Record<'pagina' | 'campana' | 'crm', string> = {
	// Dibujos propios en línea, en una caja de 48×48.
	pagina: 'M5 9h38v30H5z M5 18h38 M11 13.5h.1 M16 13.5h.1 M12 26h14 M12 32h9',
	campana: 'M8 20v9h6l17 9V11L14 20z M37 18a9 9 0 0 1 0 13 M15 29l3 10h5l-2-7',
	crm: 'M24 22a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M10 40c0-8 6-12 14-12s14 4 14 12 M40 14h4 M40 20h4',
};

const Modulos: React.FC<{el: Extract<GraficoDeEscena, {tipo: 'modulos'}>; total: number}> = ({el, total}) => {
	const f = useCurrentFrame();
	const t = el.desde + f / 30;
	const sale = lim((total - f) / CUADROS.sale);
	const n = el.items.length;
	const w = n === 3 ? 262 : 320;
	const h = el.compacta ? 124 : 196;
	const paso = n === 3 ? 350 : 440;
	const blanca = el.tarjeta === 'blanca';
	const tinta = blanca ? R37.negro : R37.blanco;
	const x = (i: number) => 540 + (i - (n - 1) / 2) * paso;
	const en = el.conexion_en ?? el.hasta;
	const fc = (t - en) * 30;
	const rota = el.conexion === 'rota';
	// Rota: al cortarse, los módulos de las orillas se apartan un poco y todos bajan de luz.
	const aparta = rota ? suaveSalida(fc / 8) : 0;
	const centro = (i: number) => x(i) + (i - (n - 1) / 2) * 16 * aparta;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: sale}}>
			{el.conexion !== 'ninguna'
				? el.items.slice(1).map((it, i) => {
						const a = centro(i) + w / 2;
						const b = centro(i + 1) - w / 2;
						const inicia = rota ? en - 0.34 : it.en;
						const p = suaveSalida(((t - inicia) * 30) / 9);
						if (!rota) {
							const naranja = suaveSalida((fc - i * 4) / 8);
							return (
								<g key={i} fill="none" strokeLinecap="round">
									<path d={`M${a} ${el.y}H${b}`} stroke={R37.gris} strokeWidth={5} {...trazo(p)} />
									<path d={`M${a} ${el.y}H${b}`} stroke={R37.naranja} strokeWidth={14} {...trazo(naranja)} />
								</g>
							);
						}
						// Llega a la mitad de cada lado, se toca y se separa.
						const m = (a + b) / 2;
						const hueco = 5 + 14 * aparta;
						return (
							<g key={i} stroke={R37.naranja} strokeWidth={9} strokeLinecap="round" fill="none" opacity={p <= 0 ? 0 : 1}>
								<path d={`M${a} ${el.y}H${a + (m - hueco - a) * p}`} />
								<path d={`M${b} ${el.y}H${b - (b - m - hueco) * p}`} />
							</g>
						);
					})
				: null}
			{el.items.map((it, i) => {
				const g = (t - it.en) * 30;
				const a = suaveSalida((g + 1) / 7);
				if (g < -0.5) return null;
				const luz = rota ? 1 - 0.38 * aparta : 1;
				return (
					<g key={i} transform={`translate(${centro(i)} ${el.y + (1 - a) * 46})`} opacity={a * luz}>
						<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={24} fill={blanca ? R37.blanco : R37.negro} stroke={blanca ? 'none' : 'rgba(247,247,245,.28)'} strokeWidth={2} />
						<path d={ICONOS[it.icono]} transform={el.compacta ? 'translate(-116 -22) scale(0.92)' : 'translate(-38 -72) scale(1.58)'} fill="none" stroke={tinta} strokeWidth={el.compacta ? 2.8 : 2} strokeLinecap="round" strokeLinejoin="round" {...trazo(suaveSalida((g - 2) / 12))} />
						<text x={el.compacta ? 24 : 0} y={el.compacta ? 12 : 62} textAnchor="middle" fill={tinta} style={{...fuente('media'), fontWeight: 500, letterSpacing: '-0.01em', fontSize: el.compacta ? 34 : 42}}>
							{it.texto}
						</text>
					</g>
				);
			})}
		</svg>
	);
};

const Lineas: React.FC<{el: Extract<GraficoDeEscena, {tipo: 'lineas'}>; total: number}> = ({el, total}) => {
	const f = useCurrentFrame();
	const t = el.desde + f / 30;
	const sale = lim((total - f) / CUADROS.sale);
	const avance = (a: number, b: number) => lim((t - a) / (b - a));
	const pf = avance(el.firme.en, el.firme.hasta);
	const pi = avance(el.inestable.en, el.inestable.hasta);
	const eje = suaveSalida((f + 1) / 8);
	const color = useTinta();
	const claro = el.tema === 'claro';
	const guia = (a: number) => (claro ? `rgba(23,23,23,${a})` : `rgba(247,247,245,${a})`);
	const tinta = color(claro ? R37.negro : R37.blanco);
	const etiqueta = (p: number) => suaveSalida(p * 4);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: sale}} fill="none" strokeLinecap="round" strokeLinejoin="round">
			{el.plana ? (
				<>
					<path d="M40 560H1040" stroke={guia(0.3)} strokeWidth={2} {...trazo(eje)} />
					<path d="M40 500C260 480 420 400 640 320S920 252 1040 244" stroke={tinta} strokeWidth={8} {...trazo(pf)} />
					<path d="M40 520H1040" stroke={color(R37.naranja)} strokeWidth={14} {...trazo(pi)} />
					<text x={560} y={286} textAnchor="end" fill={tinta} opacity={etiqueta(pf - 0.4)} style={{...fuente('gruesa'), fontSize: 62}}>
						{el.firme.texto}
					</text>
					<text x={1040} y={600} textAnchor="end" fill={tinta} opacity={etiqueta(pi - 0.6)} style={{...fuente('gruesa'), fontSize: 62}}>
						{el.inestable.texto}
					</text>
				</>
			) : (
				<>
			<path d="M70 640H1010" stroke={guia(0.3)} strokeWidth={2} {...trazo(eje)} />
			{[0, 1, 2].map((i) => (
				<path key={i} d={`M70 ${540 - i * 100}H1010`} stroke={guia(0.12)} strokeWidth={2} {...trazo(suaveSalida((f - i * 2) / 10))} />
			))}
			<path d="M80 560C260 540 420 430 640 340S920 262 1000 250" stroke={tinta} strokeWidth={7} {...trazo(pf)} />
			<path d="M80 590L190 470L290 585L400 420L520 505L640 400L750 560L860 445L990 590" stroke={color(R37.naranja)} strokeWidth={claro ? 14 : 9} {...trazo(pi)} />
			<text x={620} y={300} textAnchor="end" fill={tinta} opacity={etiqueta(pf - 0.6)} style={{...fuente('media'), fontSize: 60}}>
				{el.firme.texto}
			</text>
			<text x={70} y={366} fill={color(claro ? R37.negro : R37.naranja)} opacity={etiqueta(pi)} style={{...fuente('gruesa'), fontSize: 54}}>
				{el.inestable.texto}
			</text>
				</>
			)}
		</svg>
	);
};

const Plano: React.FC<{el: Extract<GraficoDeEscena, {tipo: 'plano'}>; total: number}> = ({el, total}) => {
	const f = useCurrentFrame();
	const color = useTinta();
	const t = el.desde + f / 30;
	const sale = lim((total - f) / CUADROS.sale);
	const p = (inicio: number, n: number) => suaveSalida((f - inicio) / n);
	const fc = (t - el.cotas_en) * 30;
	const c = (inicio: number, n: number) => suaveSalida((fc - inicio) / n);
	const tenue = el.tenue_en === undefined ? 1 : 1 - 0.72 * suaveSalida(((t - el.tenue_en) * 30) / 5);
	const linea = {stroke: color(R37.negro), strokeWidth: 7};
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: sale}} fill="none" strokeLinecap="round" strokeLinejoin="round">
			{Array.from({length: 10}, (_, i) => (
				<path key={`v${i}`} d={`M${90 + i * 100} 225V900`} stroke={color(R37.negro)} strokeWidth={1.5} {...trazo(c(i * 0.6, 8))} opacity={fc < 0 ? 0 : 0.16} />
			))}
			{Array.from({length: 7}, (_, i) => (
				<path key={`h${i}`} d={`M50 ${250 + i * 100}H1030`} stroke={color(R37.negro)} strokeWidth={1.5} {...trazo(c(i * 0.6, 8))} opacity={fc < 0 ? 0 : 0.16} />
			))}
			<g opacity={tenue}>
			<path d="M130 470L540 262L950 470" {...linea} {...trazo(p(0, 18))} />
			<path d="M190 442V880" {...linea} {...trazo(p(12, 14))} />
			<path d="M890 442V880" {...linea} {...trazo(p(12, 14))} />
			<path d="M190 560H890" {...linea} strokeWidth={4} {...trazo(p(20, 14))} />
			<path d="M232 620h92v110h-92z M278 620v110 M232 675h92" {...linea} strokeWidth={4} {...trazo(p(26, 14))} />
			<path d="M756 620h92v110h-92z M802 620v110 M756 675h92" {...linea} strokeWidth={4} {...trazo(p(30, 14))} />
			<path d="M700 344V270H770V380" {...linea} strokeWidth={4} {...trazo(p(20, 12))} />
			</g>
			{/* Cotas: la única señal naranja de la vista. */}
			<path d="M950 500V880 M932 500h36 M932 880h36" stroke={color(R37.naranja)} strokeWidth={5} {...trazo(c(3, 9))} />
		</svg>
	);
};

const Marco: React.FC<{el: Extract<GraficoDeEscena, {tipo: 'marco'}>; total: number}> = ({el, total}) => {
	const f = useCurrentFrame();
	const color = useTinta();
	const sale = lim((total - f) / CUADROS.sale);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: sale * 0.7}} fill="none" stroke={color(R37[el.color])} strokeWidth={2.5}>
			<path d="M60 232H1020V1230" {...trazo(suaveSalida((f + 1) / 10))} />
			<path d="M1020 1230H60V232" {...trazo(suaveSalida((f - 2) / 12))} />
		</svg>
	);
};

const Intentos: React.FC<{el: Extract<GraficoDeEscena, {tipo: 'intentos'}>; total: number}> = ({el, total}) => {
	const f = useCurrentFrame();
	const color = useTinta();
	const t = el.desde + f / 30;
	const sale = lim((total - f) / CUADROS.sale);
	return (
		<div style={{position: 'absolute', left: 0, width: 1080, top: el.y, opacity: sale}}>
			{el.items.map((it, i) => {
				const a = suaveSalida(((t - it.en) * 30 + 1) / CUADROS.persiana);
				const x = suaveSalida(((t - it.tacha_en) * 30) / 7);
				if (t < it.en - 0.5 / 30) return null;
				return (
					<div key={i} style={{position: 'absolute', left: 0, width: 1080, top: i * el.paso, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center'}}>
						<div style={{position: 'relative'}}>
							<div style={{overflow: 'hidden', height: el.tamano_px * 1.28, lineHeight: `${el.tamano_px * 1.28}px`}}>
								<div style={{...fuente('gruesa'), fontSize: el.tamano_px, color: color(R37.negro), opacity: 1 - 0.45 * x, transform: `translateY(${(1 - a) * 105}%)`}}>{it.texto}</div>
							</div>
							<div style={{position: 'absolute', left: -18, right: -18, top: el.tamano_px * 0.68, height: 12, background: color(R37.naranja), transformOrigin: '0 50%', transform: `scaleX(${x})`}} />
						</div>
					</div>
				);
			})}
		</div>
	);
};

const Regla: React.FC<{el: Extract<GraficoDeEscena, {tipo: 'regla'}>; total: number}> = ({el, total}) => {
	const f = useCurrentFrame();
	return <div style={{position: 'absolute', left: el.x - el.w / 2, top: el.y - 6, width: el.w, height: 12, background: R37.naranja, transformOrigin: '0 50%', transform: `scaleX(${suaveSalida((f + 1) / 8)})`, opacity: lim((total - f) / CUADROS.sale)}} />;
};

/** El isotipo ocupa el 27 % izquierdo del logotipo horizontal. */
const RECORTE_LETRAS = 'inset(0 0 0 27%)';
const Logo: React.FC<{el: Extract<GraficoDeEscena, {tipo: 'logo'}>; total: number}> = ({el, total}) => {
	const f = useCurrentFrame();
	const inverso = useContext(Inverso);
	const a = suaveSalida((f + 1) / 8);
	if (inverso && !el.asset_claro) return null;
	return <Img src={staticFile(inverso ? el.asset_claro! : el.asset)} style={{position: 'absolute', left: el.x - el.w / 2, top: el.y, width: el.w, opacity: a * lim((total - f) / CUADROS.sale), transform: `translateY(-50%) translateY(${(1 - a) * 24}px)`, clipPath: inverso ? RECORTE_LETRAS : undefined}} />;
};

const Boton: React.FC<{el: Extract<GraficoDeEscena, {tipo: 'boton'}>}> = ({el}) => {
	const f = useCurrentFrame();
	const t = el.desde + f / 30;
	const a = suaveSalida((f + 1) / 8);
	const mueve = el.mover_en === undefined ? 0 : suaveSalida(((t - el.mover_en) * 30) / 18);
	const y = el.y + ((el.y_final ?? el.y) - el.y) * mueve;
	return (
		<div style={{position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', transform: `translateY(-50%) translateY(${(1 - a) * 40}px)`, opacity: a}}>
			<div style={{...fuente('etiqueta'), fontSize: 40, lineHeight: 1, letterSpacing: '0.12em', color: R37.negro, background: R37.naranja, borderRadius: 999, padding: '36px 58px 34px'}}>{el.texto}</div>
		</div>
	);
};

const Grafico: React.FC<{el: GraficoDeEscena}> = ({el}) => {
	const total = dur(el);
	switch (el.tipo) {
		case 'modulos':
			return <Modulos el={el} total={total} />;
		case 'lineas':
			return <Lineas el={el} total={total} />;
		case 'plano':
			return <Plano el={el} total={total} />;
		case 'marco':
			return <Marco el={el} total={total} />;
		case 'intentos':
			return <Intentos el={el} total={total} />;
		case 'regla':
			return <Regla el={el} total={total} />;
		case 'logo':
			return <Logo el={el} total={total} />;
		case 'boton':
			return <Boton el={el} />;
	}
};

const Elementos: React.FC<{textos: readonly TextoDeEscena[]; graficos: readonly GraficoDeEscena[]}> = ({textos, graficos}) => {
	cargarRaleway();
	return (
		<>
			{graficos.map((g) => (
				<Sequence key={g.id} from={aCuadro(g.desde)} durationInFrames={dur(g)} layout="none" name={`gráfico ${g.id}`}>
					<Grafico el={g} />
				</Sequence>
			))}
			{textos.map((t) => (
				<Sequence key={t.id} from={aCuadro(t.desde)} durationInFrames={dur(t)} layout="none" name={`texto ${t.id}`}>
					<Texto el={t} />
				</Sequence>
			))}
		</>
	);
};

// ───────────────────────── capas ─────────────────────────

const CON_COPIA = new Set<GraficoDeEscena['tipo']>(['lineas', 'plano', 'marco', 'intentos', 'logo']);

/**
 * Lo mismo en blanco, solo donde el cuarto es oscuro: la copia blanca se multiplica por el video de contraste (blanco =
 * oscuro) y el resultado se suma a la imagen con "screen", así el negro de la copia no deja rastro.
 */
const CopiaClara: React.FC<{escena: Escena; contraste: string}> = ({escena, contraste}) => (
	<AbsoluteFill style={{isolation: 'isolate', mixBlendMode: 'screen', backgroundColor: 'black'}}>
		<Inverso.Provider value={true}>
			<Lienzo>
				<Elementos textos={escena.textos.filter((t) => t.detras)} graficos={escena.graficos.filter((g) => g.detras && CON_COPIA.has(g.tipo))} />
			</Lienzo>
		</Inverso.Provider>
		<OffthreadVideo src={staticFile(contraste)} muted style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', mixBlendMode: 'multiply'}} />
	</AbsoluteFill>
);

const MASCARA_OSCURO = 'linear-gradient(to bottom, black 62%, transparent 82%)';

export const EscenaDetras: React.FC<{escena?: Escena}> = ({escena}) => {
	const f = useCurrentFrame();
	if (!escena) return null;
	const {opacidad, barrido} = estadoOscuro(f / 30, escena.oscuro);
	const hasta = barrido === null ? 100 : barrido * 100;
	return (
		<>
			{/* Abajo no hay cuarto, solo cuerpo y mesa: ahí se desvanece para que un hueco de la silueta no ensucie los brazos. */}
			{opacidad > 0 ? <AbsoluteFill style={{backgroundColor: '#0B0B0B', opacity: opacidad, clipPath: `inset(0 0 ${100 - hasta}% 0)`, maskImage: MASCARA_OSCURO, WebkitMaskImage: MASCARA_OSCURO}} /> : null}
			{barrido !== null ? <div style={{position: 'absolute', left: 0, width: '100%', top: `${hasta}%`, height: 4, background: R37.blanco, opacity: 0.85}} /> : null}
			<Lienzo>
				<Elementos textos={escena.textos.filter((t) => t.detras)} graficos={escena.graficos.filter((g) => g.detras && g.tipo !== 'boton')} />
			</Lienzo>
			{escena.contraste ? <CopiaClara escena={escena} contraste={escena.contraste} /> : null}
		</>
	);
};

export const EscenaSilueta: React.FC<{escena?: Escena; zooms: Edicion['zooms']; hasta_s: number}> = ({escena, zooms, hasta_s}) => {
	if (!escena) return null;
	return (
		<ConLatigo escena={escena}>
			<ConZoom zooms={zooms}>
				{tramosSilueta(escena)
					.map((t) => ({desde: t.desde, hasta: Math.min(t.hasta, hasta_s)}))
					.filter((t) => t.hasta > t.desde)
					.map((t) => (
						<Sequence key={t.desde} from={aCuadro(t.desde)} durationInFrames={dur(t)} layout="none" name={`silueta ${t.desde}`}>
							<OffthreadVideo src={staticFile(escena.persona)} transparent muted startFrom={aCuadro(t.desde)} style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%'}} />
						</Sequence>
					))}
			</ConZoom>
		</ConLatigo>
	);
};

const SOMBRA_SUBTITULO = '0 2px 14px rgba(0,0,0,.55), 0 1px 3px rgba(0,0,0,.5)';

const Subtitulos: React.FC<{escena: Escena; subtitulos: Edicion['subtitulos']}> = ({escena, subtitulos}) => {
	const f = useCurrentFrame();
	const t = f / 30;
	const op = escena.subtitulos;
	const s = subtitulos.find((x) => f >= aCuadro(x.desde) && f < aCuadro(x.hasta));
	if (!s || op.ocultos.includes(s.id)) return null;
	return (
		<div style={{position: 'absolute', left: 0, width: 1080, top: op.y, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: '"R37 Raleway"', fontWeight: 650, fontSize: op.tamano_px, lineHeight: 1.1, letterSpacing: '-0.01em', fontVariantNumeric: 'lining-nums', whiteSpace: 'pre', textShadow: SOMBRA_SUBTITULO}}>
			{s.palabras.map((p, i) => (
				<span key={p.i} style={{color: R37.blanco, opacity: palabraEncendida(t, p) ? 1 : 0.42}}>
					{p.t}
					{i < s.palabras.length - 1 ? ' ' : ''}
				</span>
			))}
		</div>
	);
};

export const EscenaDelante: React.FC<{escena?: Escena; subtitulos: Edicion['subtitulos']}> = ({escena, subtitulos}) => {
	if (!escena) return null;
	cargarRaleway();
	return (
		<Lienzo>
			<Elementos textos={escena.textos.filter((t) => !t.detras)} graficos={escena.graficos.filter((g) => !g.detras && g.tipo !== 'boton')} />
			<Subtitulos escena={escena} subtitulos={subtitulos} />
		</Lienzo>
	);
};

export const EscenaEncima: React.FC<{escena?: Escena}> = ({escena}) =>
	escena ? (
		<Lienzo>
			<Elementos textos={[]} graficos={escena.graficos.filter((g) => g.tipo === 'boton')} />
		</Lienzo>
	) : null;
