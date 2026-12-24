// Mega Fábrica de contenido · motor de vídeo en el navegador.
// Claude escribe un plan (JSON) → se renderiza en 3D toon en tiempo real → MediaRecorder → Blob descargable.
// Entrada única: import { renderVideo, crearPreview, miniatura, ... } from './fabrica/motor.js'
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ESCENAS, IDS_ESCENA, construirEscena } from './escenas.js';
import { liberar, eback, eo, eio, cl, lerp, FUENTE, rrect } from './kit3d.js';
import { ESTILOS_MUSICA, estiloMusica, prepararMusica, eventosSonido, analizarVoz, crearMezclador, TRANSICIONES } from './audio.js';
import { FONDOS, OBJETOS } from './decorados.js';
import { medirSonoridad } from './calidad.js';
export { ESCENAS, ESTILOS_MUSICA, TRANSICIONES, FONDOS, OBJETOS };

const PALETA_DEF = ['#FFD83A', '#3D6FD8', '#FF4D6D', '#1B1F3B', '#F5F1E8'];
const AMARILLO = '#FFD83A';
// D-ESTUDIO-047: técnicas de cámara 3D (cada pieza estrena una distinta a las de las piezas recientes)
export const TECNICAS_3D = {
  dolly_zoom: 'efecto vértigo (dolly zoom): la cámara se aleja mientras el objetivo cierra y el fondo se estira',
  orbita: 'órbita 3D: la cámara rodea al protagonista',
  tiempo_bala: 'tiempo bala: la acción se ralentiza mientras la cámara gira',
  grua: 'plano grúa: la cámara sube desde el suelo hasta arriba',
  cenital: 'giro a plano cenital: la cámara acaba mirando desde arriba',
  tonel: 'giro en tonel: la cámara rueda sobre su eje',
};
export const IDS_TECNICA = Object.keys(TECNICAS_3D);

// ---------------- guía para Claude ----------------
export const GUIA_PLAN = (() => {
  const esc = ESCENAS.map(e => `- "${e.id}": ${e.desc}\n    params: ${Object.entries(e.params).map(([k, v]) => `${k} (${v})`).join('; ')}`).join('\n');
  return `Eres el director de la Mega Fábrica de contenido. Escribe SOLO un objeto JSON válido (sin texto antes ni después, sin comentarios) con el plan de un vídeo animado 3D toon.

ESQUEMA:
{
  "titulo": "título interno del vídeo",
  "formato": "vertical" | "horizontal",          // vertical 9:16 (Reels, Shorts, TikTok) · horizontal 16:9 (YouTube largo)
  "estilo_musica": ${ESTILOS_MUSICA.map(e => '"' + e.id + '"').join(' | ')},
  "paleta": ["#hex principal (títulos/acentos)", "#hex secundario", "#hex acento", "#hex fondo oscuro", "#hex fondo claro"],
  "loop": true | false,                           // true en verticales: el final enlaza con el principio
  "cta": "+ SÍGUEME",                             // píldora de llamada a la acción cerca del final (opcional)
  "novedad_3d": ${IDS_TECNICA.map(t => '"' + t + '"').join(' | ')},   // técnica de cámara 3D que estrena esta pieza
  "planos": [
    {
      "escena": "id de escena (lista abajo)",
      "texto_voz": "frase que dice el narrador en este plano (se usa para subtítulos y para repartir la voz)",
      "rotulo": "TÍTULO GRANDE (máx. 4 palabras, MAYÚSCULAS)",   // opcional
      "sub": "línea pequeña bajo el rótulo",                        // opcional
      "dur": 2.5,                                                    // segundos (1.5–4)
      "efecto": "impacto" | "riser" | null,                          // impacto = golpe + temblor; riser = subida de tensión antes del plano
      "camara": "id de novedad_3d" | null,                           // marca 1–2 planos clave donde se luce la técnica nueva
      "params": { ...parámetros de la escena... }
    }
  ]
}

ESCENAS DISPONIBLES:
${esc}

ESTILOS DE MÚSICA: ${ESTILOS_MUSICA.map(e => `${e.id} (${e.nombre}, ${e.bpm} bpm)`).join(', ')}.

REGLAS DE RETENCIÓN (obligatorias):
1. GANCHO en los primeros 1,5 s: el primer plano plantea la pregunta, el dato o el conflicto más fuerte (rótulo potente + efecto "impacto" si encaja).
2. UNA idea por plano. Planos de 1,5 a 4 s. Alterna tipos de escena: no repitas la misma escena más de 2 veces seguidas.
3. Rótulos de 4 palabras como máximo, en MAYÚSCULAS, solo donde aporten (no en todos los planos).
4. texto_voz: frases cortas y naturales en español de España; ~2,5 palabras por segundo de plano.
5. Usa "cifra" para números, "comparacion" para A vs B, "mapa" para lugares, "calendario" para fechas o paso del tiempo, "pantalla" para apps/IA/mensajes, "explosion" para giros fuertes.
6. BUCLE (loop=true): el ÚLTIMO plano debe repetir EXACTAMENTE la escena y los params del PRIMERO, y su texto_voz debe enlazar con la primera frase (ej.: último «…y por eso» → primero «nadie sabe qué pasó»). Así el vídeo se repite sin costura.
7. El penúltimo plano puede pedir seguir/comentar (la píldora CTA aparece sola).
8. Escena "clip": úsala solo si el creador ha subido clips propios (se te indicará cuántos; params.indice empieza en 0).
9. Vertical corto: 8–20 planos (20–60 s). Horizontal largo: tantos planos como haga falta (puede durar 8–15 min), "loop": false.
10. Personajes: varía expresión y acción según la emoción de la frase. Colores de ropa en #hex.
11. Nada de contenido gráfico violento ni marcas registradas; todo es dibujo animado.
12. NORMA D-ESTUDIO-047: NUNCA dos planos seguidos con la misma escena (salvo el último del bucle, que copia el primero). Acción sincronizada con la frase: lo que se dice es lo que se ve en ese plano. Verticales: planos de 2 a 4 s (el motor reencuadra solo cada ~2,8 s si uno dura más).
13. "novedad_3d": elige la técnica de cámara (${IDS_TECNICA.join(', ')}) y ponla en "camara" de 1–2 planos de máximo impacto (no en el primero ni en el último).
14. Clips del creador ("clip"): solo como recurso; van dentro de un plató 3D y la cara sale irreconocible.

TÉCNICAS 3D: ${Object.entries(TECNICAS_3D).map(([k, v]) => `${k} = ${v}`).join('; ')}.`;
})();

// ---------------- normalización del plan ----------------
const HEX = /^#?[0-9a-f]{6}$/i;
export function normalizarPlan(plan, { usadas = [] } = {}) {
  if (typeof plan === 'string') {
    let s = plan.trim().replace(/^```(?:json)?/i, '').replace(/```\s*$/, '').trim();
    const a = s.indexOf('{'), b = s.lastIndexOf('}'); if (a >= 0 && b > a) s = s.slice(a, b + 1);
    try { plan = JSON.parse(s); } catch (e) { plan = JSON.parse(s.replace(/,\s*([}\]])/g, '$1').replace(/\/\/[^\n]*/g, '')); }
  }
  plan = plan && typeof plan === 'object' ? plan : {};
  const out = {};
  out.titulo = String(plan.titulo || 'Vídeo sin título').slice(0, 140);
  out.formato = /hori|16:9|largo|youtube/i.test(String(plan.formato || '')) ? 'horizontal' : 'vertical';
  out.estilo_musica = ESTILOS_MUSICA.some(e => e.id === plan.estilo_musica) ? plan.estilo_musica : (out.formato === 'horizontal' ? 'inspirador' : 'tecno');
  const pal = (Array.isArray(plan.paleta) ? plan.paleta : []).map(c => String(c).trim()).filter(c => HEX.test(c)).map(c => c[0] === '#' ? c : '#' + c);
  out.paleta = PALETA_DEF.map((d, i) => pal[i] || d);
  out.loop = plan.loop === undefined ? out.formato === 'vertical' : !!plan.loop;
  out.cta = plan.cta === undefined ? '+ SÍGUEME' : (plan.cta ? String(plan.cta).slice(0, 24) : '');
  // tiempos medidos sobre la locución real (lotes preparados fuera): los planos duran lo que dice el plan
  out.tiempos_exactos = !!plan.tiempos_exactos;
  let P = Array.isArray(plan.planos) ? plan.planos : Array.isArray(plan.shots) ? plan.shots : [];
  P = P.slice(0, 600).map((p, i) => {
    p = p && typeof p === 'object' ? p : { texto_voz: String(p || '') };
    let escena = String(p.escena || p.tipo || 'texto').toLowerCase().trim();
    escena = { 'comparación': 'comparacion', 'gráfico': 'grafico', 'explosión': 'explosion', 'título': 'texto', 'titulo': 'texto', 'numero': 'cifra', 'número': 'cifra', 'personajes': 'personaje', 'video': 'clip', 'vídeo': 'clip' }[escena] || escena;
    const params = p.params && typeof p.params === 'object' ? { ...p.params } : {};
    const texto_voz = String(p.texto_voz ?? p.voz ?? '').trim();
    let rotulo = String(p.rotulo ?? p.titulo ?? '').trim().toUpperCase(); const pw = rotulo.split(/\s+/).filter(Boolean); if (pw.length > 5) rotulo = pw.slice(0, 5).join(' ');
    if (!IDS_ESCENA.includes(escena)) { params.texto = params.texto || rotulo || texto_voz.split(/\s+/).slice(0, 5).join(' '); escena = 'texto'; }
    if (escena === 'texto' && !params.texto) params.texto = rotulo || texto_voz.split(/\s+/).slice(0, 5).join(' ') || '…';
    const palabras = texto_voz.split(/\s+/).filter(Boolean).length;
    let dur = Number(p.dur ?? p.duracion); if (!isFinite(dur) || dur <= 0) dur = palabras ? palabras / 2.6 + .25 : 2.2;
    dur = Math.min(8, Math.max(plan.tiempos_exactos ? .5 : 1.2, dur));
    const efecto = /impac/i.test(p.efecto || '') ? 'impacto' : /riser|subida/i.test(p.efecto || '') ? 'riser' : null;
    const camara = IDS_TECNICA.includes(p.camara) ? p.camara : null;
    return { escena, texto_voz, rotulo, sub: String(p.sub || '').slice(0, 60), dur, efecto, camara, params };
  });
  if (!P.length) P = [{ escena: 'texto', texto_voz: '', rotulo: '', sub: '', dur: 2.5, efecto: null, params: { texto: out.titulo } }];
  if (out.loop && P.length > 1) { const f = P[0], l = P[P.length - 1]; if (l.escena !== f.escena || JSON.stringify(l.params) !== JSON.stringify(f.params)) { l.escena = f.escena; l.params = JSON.parse(JSON.stringify(f.params)); } }
  out.planos = P;
  // novedad 3D: la pedida si no se ha usado en las piezas recientes; si no, la menos usada
  const us = usadas.filter(Boolean);
  if (!IDS_TECNICA.includes(plan.novedad_3d) || us.slice(0, 5).includes(plan.novedad_3d)) {
    const cuenta = t => us.filter(x => x === t).length; const orden = [...IDS_TECNICA].sort((a, b) => cuenta(a) - cuenta(b) || ((out.titulo.length + IDS_TECNICA.indexOf(a)) % 7) - ((out.titulo.length + IDS_TECNICA.indexOf(b)) % 7));
    out.novedad_3d = orden.find(t => !us.slice(0, 5).includes(t)) || orden[0];
  } else out.novedad_3d = plan.novedad_3d;
  for (const p of P) if (p.camara && p.camara !== out.novedad_3d) p.camara = out.novedad_3d;
  return out;
}

// ---------------- tiempos ----------------
export function planDuracion(plan, vozDur) {
  const P = plan.planos; let durs = P.map(p => p.dur);
  if (vozDur && vozDur > 0 && plan.tiempos_exactos) { const s0 = durs.reduce((a, b) => a + b, 0) || 1; durs = durs.map(d => d * vozDur / s0); }
  else if (vozDur && vozDur > 0) {
    const w = P.map(p => Math.max(6, p.texto_voz.replace(/\s+/g, ' ').length));
    for (let it = 0; it < 4; it++) {
      const fijos = durs.map((d, i) => d <= .9 + 1e-6 && it > 0);
      const libre = vozDur - fijos.reduce((a, f) => a + (f ? .9 : 0), 0); const sw = w.reduce((a, x, i) => a + (fijos[i] ? 0 : x), 0) || 1;
      durs = w.map((x, i) => fijos[i] ? .9 : Math.max(.9, libre * x / sw));
    }
    const s = durs.reduce((a, b) => a + b, 0); durs = durs.map(d => d * vozDur / s);
  }
  let t = 0; const planos = durs.map((d, k) => { const o = { ini: t, fin: t + d, dur: d, transicion: k === 0 ? -1 : k % 4 }; t += d; return o; });
  return { dur: t, planos };
}
export function estimarDuracion(plan, vozDur) {
  if (vozDur > 0) return Math.round(vozDur * 10) / 10;
  const p = plan && plan.planos && plan.planos[0] && plan.planos[0].params !== undefined && typeof plan.planos[0].dur === 'number' ? plan : normalizarPlan(plan);
  const base = planDuracion(p).dur; const palabras = p.planos.reduce((a, x) => a + x.texto_voz.split(/\s+/).filter(Boolean).length, 0);
  return Math.round(Math.max(base, palabras / 2.7) * 10) / 10;
}

// subtítulos: grupos de 2–4 palabras repartidos por longitud
function subtitulos(plan, T) {
  const G = [];
  plan.planos.forEach((p, k) => {
    const ws = p.texto_voz.split(/\s+/).filter(Boolean); if (!ws.length) return;
    const a = T.planos[k].ini + .04, b = T.planos[k].fin - .04; const pes = ws.map(w => w.replace(/[^\p{L}\p{N}]/gu, '').length + 2); const tot = pes.reduce((x, y) => x + y, 0);
    let t = a; const pal = ws.map((w, i) => { const d = (b - a) * pes[i] / tot; const o = { w, ini: t, fin: t + d }; t += d; return o; });
    let g = [];
    pal.forEach((w, i) => { g.push(w); const punt = /[.,;:!?…]$/.test(w.w); const resto = pal.length - i - 1; if (g.length >= 3 && resto !== 1 || g.length >= 4 || (punt && g.length >= 2) || (punt && resto === 0)) { G.push({ ini: g[0].ini, fin: g[g.length - 1].fin, pal: g }); g = []; } });
    if (g.length) { if (g.length === 1 && G.length && G[G.length - 1].pal.length < 4 && G[G.length - 1].fin > a) { const L = G[G.length - 1]; L.pal.push(...g); L.fin = g[0].fin; } else G.push({ ini: g[0].ini, fin: g[g.length - 1].fin, pal: g }); }
  });
  return G;
}

// ---------------- shader de montaje (transiciones, zoom, glitch, etalonado, viñeta) ----------------
const PostShader = {
  uniforms: { tDiffuse: { value: null }, grade: { value: .85 }, grano: { value: .045 }, zoom: { value: 1 }, zblur: { value: 0 }, pan: { value: 0 }, pblur: { value: 0 }, flash: { value: 0 }, glitch: { value: 0 }, time: { value: 0 }, vig: { value: .32 }, aspect: { value: 1 }, shake: { value: new THREE.Vector2() }, sat: { value: 1.08 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform float grade,grano,zoom,zblur,pan,pblur,flash,glitch,time,vig,aspect,sat;uniform vec2 shake;varying vec2 vUv;
  float h(float n){return fract(sin(n)*43758.5453);}
  vec3 S(vec2 uv){uv.x=fract(uv.x);uv.y=clamp(uv.y,0.001,.999);return texture2D(tDiffuse,uv).rgb;}
  void main(){vec2 c=vec2(.5);vec2 uv=(vUv-c)/zoom+c+shake;uv.x+=pan;
    if(glitch>0.){float row=floor(uv.y*26.);float r=h(row+floor(time*24.));if(r>1.-glitch*.55)uv.x+=(h(row*3.1+floor(time*24.))-.5)*.22*glitch;}
    vec3 col=vec3(0.);int ns=(zblur+pblur>0.0001)?9:1;float tot=0.;
    for(int i=0;i<9;i++){if(i>=ns)break;float f=ns>1?float(i)/float(ns-1):0.5;vec2 q=c+(uv-c)*(1.-zblur*f)+vec2(pblur*(f-.5),0.);col+=S(q);tot+=1.;}
    col/=tot;
    if(glitch>0.){float d=.014*glitch;col.r=mix(col.r,S(uv+vec2(d,0.)).r,.85);col.b=mix(col.b,S(uv-vec2(d,0.)).b,.85);}
    float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,sat);col=(col-.5)*1.04+.5;
    // LUT cinematográfica: sombras frías, altas cálidas, curva S suave y negro levantado
    {vec3 gc=clamp(col,0.,1.);float L=dot(gc,vec3(.2126,.7152,.0722));gc+=mix(vec3(-.018,.012,.04),vec3(.04,.016,-.028),smoothstep(.12,.88,L));
     gc=mix(gc,gc*gc*(3.-2.*gc),.22);gc=gc*.965+.022;col=mix(col,gc,grade);}
    // grano de película animado
    {float n=h(vUv.x*1731.+vUv.y*977.3+floor(time*30.)*13.7)-.5;float L=dot(col,vec3(.2126,.7152,.0722));col+=n*grano*(1.-L*.55);}
    vec2 p=vUv-c;p.x*=aspect;col*=1.-vig*smoothstep(.38,1.,length(p)*1.3);
    col=mix(col,vec3(1.),flash);gl_FragColor=vec4(clamp(col,0.,1.),1.);}`
};

// ---------------- motor (render de fotogramas) ----------------
export function crearMotor(plan, canvas, { ancho, alto, T, clips = [], escalaSombra = 1 } = {}) {
  const W = ancho, H = alto;
  const glc = document.createElement('canvas');
  const R = new THREE.WebGLRenderer({ canvas: glc, antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setSize(W, H, false);
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.outputColorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.PMREMGenerator(R); const env = pm.fromScene(new RoomEnvironment(R), .04).texture; env.userData.compartido = true; pm.dispose();
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const comp = new EffectComposer(R, rt); comp.setPixelRatio(1); comp.setSize(W, H);
  const rp = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera()); comp.addPass(rp);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .38, .35, 1.0); comp.addPass(bloom);
  comp.addPass(new OutputPass());
  const post = new ShaderPass(PostShader); post.uniforms.aspect.value = W / H; comp.addPass(post);
  const out = canvas || document.createElement('canvas'); out.width = W; out.height = H; const g = out.getContext('2d');
  // acumulador para el desenfoque de movimiento (mezcla con el fotograma anterior del mismo plano)
  const acc = document.createElement('canvas'); acc.width = W; acc.height = H; const ag = acc.getContext('2d'); let ultK = -1, ultT = -1;
  // D-047: qué planos lucen la técnica nueva (los marcados o, si no hay, 1–2 elegidos)
  const tecnicaDe = (() => { const tq = plan.novedad_3d, n = plan.planos.length, r = new Array(n).fill(null); if (!tq) return r;
    const marcados = plan.planos.map((p, i) => p.camara ? i : -1).filter(i => i > 0 && i < n - 1);
    const elegidos = marcados.length ? marcados : plan.planos.map((p, i) => ({ i, v: (p.efecto === 'impacto' ? 3 : 0) + Math.min(2, p.dur) - Math.abs(i / n - .45) * 2 })).filter(o => o.i > 0 && o.i < n - 1).sort((a, b) => b.v - a.v).slice(0, n > 10 ? 2 : 1).map(o => o.i);
    for (const i of elegidos) r[i] = tq; return r; })();
  const vert = H > W; const P = plan.planos; const ult = P.length - 1;
  const subs = subtitulos(plan, T); const beat = 60 / estiloMusica(plan.estilo_musica).bpm;
  const cache = new Map();
  const fuenteDe = (k) => (plan.loop && k === ult && ult > 0) ? 0 : k;
  function escena(k) {
    const f = fuenteDe(k);
    if (!cache.has(f)) {
      const pl = P[f];
      const ctx = { aspect: W / H, vert, pal: plan.paleta, idx: f, dur: T.planos[f].dur, clips, plano: pl };
      let inst; try { inst = construirEscena(pl.escena, ctx, pl.params); } catch (e) { console.warn('[fábrica] escena', pl.escena, e); inst = construirEscena('texto', ctx, { texto: pl.rotulo || '…' }); }
      inst.S.environment = env;
      inst.S.traverse(o => { if (o.isDirectionalLight && o.castShadow) { const m = Math.round(o.shadow.mapSize.x * escalaSombra); o.shadow.mapSize.set(m, m); } });
      try { R.compile(inst.S, inst.C); } catch (e) { }
      cache.set(f, inst);
    }
    return cache.get(f);
  }
  function podar(k) {
    for (const [f, inst] of cache) { const mantener = (f >= k - 1 && f <= k + 2) || (plan.loop && f === 0); if (!mantener) { inst.soltar?.(); liberar(inst.S); cache.delete(f); } }
  }
  function indice(t) { let a = 0, b = ult; if (t <= 0) return 0; if (t >= T.planos[ult].ini) return ult; while (a < b) { const m = (a + b + 1) >> 1; if (T.planos[m].ini <= t) a = m; else b = m - 1; } return a; }
  const TR = .13;
  // ---- cámara D-047: reencuadre cada ~2,8 s en planos largos y técnicas 3D (sobre la cámara real de la escena) ----
  const _d = new THREE.Vector3(), _o = new THREE.Vector3(), _p = new THREE.Vector3(), _ax = new THREE.Vector3(0, 1, 0), guard = { pos: new THREE.Vector3(), q: new THREE.Quaternion(), fov: 0, up: new THREE.Vector3() };
  const PRESETS = [[0, 1, 0], [.42, .66, .12], [-.36, 1.16, -.06], [.26, .8, .22], [-.22, 1.04, .04]];
  function camaraD047(C, k, lt, d, tecnica) {
    if (!C.isPerspectiveCamera) return false;
    const enBucle = plan.loop && (k === 0 || k === ult);
    const sub = !tecnica && !enBucle && d > 4 ? Math.max(2, Math.round(d / 2.8)) : 1;
    if (!tecnica && sub < 2) return false;
    guard.pos.copy(C.position); guard.q.copy(C.quaternion); guard.fov = C.fov; guard.up.copy(C.up);
    C.getWorldDirection(_d); const sDist = Math.min(60, Math.max(2, -C.position.dot(_d))); const piv = _p.copy(C.position).addScaledVector(_d, sDist);
    _o.copy(C.position).sub(piv); const R0 = _o.length();
    let yaw = 0, esc = 1, alto = 0, roll = 0, fov = C.fov; const u = cl(lt / Math.max(.3, d));
    if (sub > 1) { const j = Math.min(sub - 1, Math.floor(lt / (d / sub))), uj = (lt - j * d / sub) / (d / sub); const pr = PRESETS[j % PRESETS.length]; yaw = pr[0]; esc = pr[1] * (1 - .05 * uj); alto = pr[2]; }
    if (tecnica === 'orbita') yaw = lerp(-.55, .75, eio(u));
    else if (tecnica === 'tiempo_bala') yaw = lerp(-.7, .7, eio(u));
    else if (tecnica === 'dolly_zoom') { esc = lerp(.8, 1.7, eio(u)); fov = 2 * Math.atan(Math.tan(C.fov * Math.PI / 360) * .8 / esc) * 180 / Math.PI; }
    else if (tecnica === 'grua') { alto = lerp(-.32, .85, eio(u)); esc = lerp(.85, 1.15, u); }
    else if (tecnica === 'cenital') { alto = lerp(0, 2.6, eio(u)); esc = lerp(1, .9, u); yaw = lerp(0, .5, u); }
    else if (tecnica === 'tonel') { roll = Math.PI * 2 * eio(u); esc = lerp(1.05, .82, u); }
    _o.applyAxisAngle(_ax, yaw); _o.multiplyScalar(esc); _o.y += alto * R0;
    C.position.copy(piv).add(_o); C.up.set(0, 1, 0);
    if (tecnica === 'cenital' && alto > 2) { C.up.set(0, 0, -1); }
    C.lookAt(piv); if (roll) C.rotateZ(roll);
    if (fov !== C.fov) { C.fov = fov; C.updateProjectionMatrix(); }
    return true;
  }
  function restaurarCamara(C) { C.position.copy(guard.pos); C.quaternion.copy(guard.q); C.up.copy(guard.up); if (C.fov !== guard.fov) { C.fov = guard.fov; C.updateProjectionMatrix(); } }
  function render3D(t, { vivo = false, desplazar = 0, sinPost = false } = {}) {
    t = Math.max(0, Math.min(T.dur - 1e-4, t));
    const k = indice(t), pk = T.planos[k], lt0 = t - pk.ini, d = pk.dur, resto = pk.fin - t;
    const inst = escena(k); const f = fuenteDe(k);
    let lt = f !== k ? lt0 - d : lt0;
    const tecnica = tecnicaDe[k];
    // tiempo bala: la acción va al 30 % en el centro del plano
    if (tecnica === 'tiempo_bala') { const a = d * .25, b = d * .75; lt = lt <= a ? lt : lt >= b ? a + (b - a) * .3 + (lt - b) * (d - a - (b - a) * .3) / Math.max(.01, d - b) : a + (lt - a) * .3; }
    inst.update(lt, { dur: T.planos[f].dur, u: lt / T.planos[f].dur, tg: t, vivo });
    const movida = camaraD047(inst.C, k, lt0, d, tecnica);
    if (desplazar) { if (inst.C.isPerspectiveCamera || inst.C.isOrthographicCamera) inst.C.setViewOffset(W, H, -W * desplazar, 0, W, H); }
    rp.scene = inst.S; rp.camera = inst.C;
    // montaje
    const quieto = plan.loop && (k === 0 || k === ult);
    let s = quieto ? 1 : 1 + .04 * Math.min(1, lt0 / Math.max(.5, d));
    if (!quieto && d > 2.6 && lt0 > d * .5) s *= 1.13;
    if (!quieto) s *= 1 + .012 * Math.max(0, 1 - ((t / beat) % 1) * 4);
    let tipo = -1, kk = 0, lado = 1;
    if (k < ult && resto < TR) { tipo = T.planos[k + 1].transicion; kk = (TR - resto) / TR; lado = -1; }
    else if (k > 0 && lt0 < TR) { tipo = pk.transicion; kk = (TR - lt0) / TR; lado = 1; }
    const U = post.uniforms; U.zblur.value = 0; U.pan.value = 0; U.pblur.value = 0; U.flash.value = 0; U.glitch.value = 0; U.shake.value.set(0, 0); U.time.value = t;
    if (!sinPost) {
      if (tipo === 0) { s *= 1 + .22 * kk; U.zblur.value = .09 * kk; }
      else if (tipo === 1) { U.pan.value = -lado * .45 * kk * kk; U.pblur.value = .09 * kk; }
      else if (tipo === 2) U.flash.value = kk * .9;
      else if (tipo === 3) U.glitch.value = kk;
      const golpe = P[k].efecto === 'impacto' || P[k].escena === 'explosion';
      if (golpe && lt0 < .45 && k > 0) { const a = (1 - lt0 / .45) * 22 / W; U.shake.value.set(Math.sin(lt0 * 90) * a, Math.cos(lt0 * 77) * a * .6); s *= 1.05; }
    }
    U.zoom.value = s;
    comp.render();
    if (desplazar) inst.C.clearViewOffset();
    if (movida) restaurarCamara(inst.C);
    // desenfoque de movimiento: en reproducción continua se mezcla con el fotograma anterior del mismo plano
    const seguido = vivo && k === ultK && t > ultT && t - ultT < .1;
    ag.globalAlpha = seguido ? .74 : 1; ag.drawImage(glc, 0, 0, W, H); ag.globalAlpha = 1; ultK = k; ultT = t;
    g.drawImage(acc, 0, 0, W, H);
    if (vivo && k + 1 <= ult && lt0 > Math.min(.5, d * .3)) escena(k + 1);
    if (vivo) podar(k);
    return { k, lt: lt0, t };
  }
  // ---- capas 2D: rótulos, subtítulos, CTA ----
  function texto(txt, x, y, px, { relleno = '#fff', trazo = '#111', grosor = .2, sombra = true, alinear = 'center', glow = null } = {}) {
    g.font = `900 ${px}px ${FUENTE}`; g.textAlign = alinear; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.miterLimit = 2;
    if (sombra) { g.fillStyle = 'rgba(0,0,0,.45)'; g.lineWidth = px * grosor; g.strokeStyle = 'rgba(0,0,0,.45)'; g.strokeText(txt, x + px * .05, y + px * .07); }
    if (glow) { g.save(); g.shadowColor = glow; g.shadowBlur = px * .5; g.lineWidth = px * grosor; g.strokeStyle = trazo; g.strokeText(txt, x, y); g.restore(); }
    g.lineWidth = px * grosor; g.strokeStyle = trazo; g.strokeText(txt, x, y); g.fillStyle = relleno; g.fillText(txt, x, y);
  }
  function partir(txt, maxW, px) { g.font = `900 ${px}px ${FUENTE}`; const ws = txt.split(/\s+/); const L = []; let l = ''; for (const w of ws) { const tt = l ? l + ' ' + w : w; if (g.measureText(tt).width > maxW && l) { L.push(l); l = w; } else l = tt; } if (l) L.push(l); return L; }
  function rotulo(pl, lt) {
    if (!pl.rotulo) return;
    const e = eback(lt / .32); if (e <= 0.001) return;
    let px = Math.round((vert ? .118 : .085) * W * (vert ? 1 : .62)); if (!vert) px = Math.round(H * .105);
    const maxW = W * (vert ? .9 : .8);
    let L = partir(pl.rotulo, maxW, px); while ((L.length > 2 || L.some(l => g.measureText(l).width > maxW)) && px > 20) { px = Math.round(px * .9); L = partir(pl.rotulo, maxW, px); }
    const y0 = H * (vert ? .19 : .15) - (L.length - 1) * px * .55;
    g.save(); g.translate(W / 2, y0); g.rotate(-.025 + Math.sin(lt * 2) * .006); g.scale(e, e);
    L.forEach((l, i) => texto(l, 0, i * px * 1.1, px, { relleno: AMARILLO, trazo: '#141020', grosor: .24, glow: 'rgba(0,0,0,.35)' }));
    if (pl.sub) { const ps = Math.round(px * .42); texto(pl.sub.toUpperCase(), 0, (L.length - 1) * px * 1.1 + px * .78, ps, { relleno: '#ffffff', trazo: '#141020', grosor: .22 }); }
    g.restore();
  }
  function subtitulo(t) {
    let G = null; for (let a = 0, b = subs.length - 1; a <= b;) { const m = (a + b) >> 1; if (subs[m].fin < t) a = m + 1; else if (subs[m].ini > t) b = m - 1; else { G = subs[m]; break; } }
    if (!G) return;
    const px = Math.round(vert ? W * .066 : H * .07); const y = H * (vert ? .735 : .86); const maxW = W * (vert ? .86 : .7);
    const e = .86 + .14 * eback((t - G.ini) / .14);
    g.font = `900 ${px}px ${FUENTE}`;
    const ws = G.pal.map(w => ({ ...w, s: w.w.toUpperCase() })); const esp = g.measureText(' ').width + px * .18;
    // líneas
    const L = [[]]; let aw = 0; for (const w of ws) { const ww = g.measureText(w.s).width; if (aw + ww > maxW && L[L.length - 1].length) { L.push([]); aw = 0; } L[L.length - 1].push({ ...w, ww }); aw += ww + esp; }
    g.save(); g.translate(W / 2, y); g.scale(e, e);
    L.forEach((ln, li) => {
      const tot = ln.reduce((a, w) => a + w.ww, 0) + esp * (ln.length - 1); let x = -tot / 2; const yy = (li - (L.length - 1) / 2) * px * 1.18;
      for (const w of ln) { const act = t >= w.ini && t < w.fin + .02; g.save(); g.translate(x + w.ww / 2, yy); if (act) g.scale(1.08, 1.08); texto(w.s, 0, 0, px, { relleno: act ? AMARILLO : '#ffffff', trazo: '#141020', grosor: .22 }); g.restore(); x += w.ww + esp; }
    });
    g.restore();
  }
  function cta(t, k) {
    if (!plan.cta) return;
    const objetivo = plan.loop ? ult - 1 : ult; if (objetivo < 1) return;
    const pk = T.planos[objetivo]; const ini = plan.loop ? pk.ini : Math.max(pk.ini, T.dur - 3); const fin = pk.fin - (plan.loop ? .05 : 0);
    if (t < ini || t > fin) return;
    const lt = t - ini; const e = eback(lt / .35) * (1 - eo((t - fin + .25) / .25) * (plan.loop ? 1 : 0));
    const px = Math.round(vert ? W * .052 : H * .05);
    g.font = `900 ${px}px ${FUENTE}`; const tw = g.measureText(plan.cta).width; const w = tw + px * 1.6, h = px * 1.7;
    const x = vert ? W / 2 : W - w / 2 - W * .04, y = vert ? H * .625 : H * .12;
    g.save(); g.translate(x, y + Math.sin(lt * 6) * px * .06); g.scale(e, e);
    g.fillStyle = 'rgba(0,0,0,.35)'; rrect(g, -w / 2 + 4, -h / 2 + 6, w, h, h / 2); g.fill();
    g.fillStyle = '#FF3B5C'; rrect(g, -w / 2, -h / 2, w, h, h / 2); g.fill(); g.lineWidth = px * .12; g.strokeStyle = '#ffffff'; g.stroke();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(plan.cta, 0, px * .04);
    g.restore();
  }
  function frame(t, op = {}) {
    const r = render3D(t, op);
    if (!op.sinCapas) { rotulo(P[r.k], r.lt); subtitulo(r.t); cta(r.t, r.k); }
    return r;
  }
  async function frameQuieto(t, op = {}) {
    const tt = Math.max(0, Math.min(T.dur - 1e-4, t)); const k = indice(tt); const inst = escena(k);
    if (inst.preparar) { const f = fuenteDe(k); const lt = tt - T.planos[k].ini - (f !== k ? T.planos[k].dur : 0); await inst.preparar(lt); }
    return frame(t, op);
  }
  function destruir() { for (const [, inst] of cache) { inst.soltar?.(); liberar(inst.S); } cache.clear(); env.dispose(); rt.dispose(); comp.dispose?.(); bloom.dispose?.(); R.dispose(); R.forceContextLoss?.(); }
  return { frame, frameQuieto, destruir, canvas: out, ctx2d: g, W, H, T, escena, renderer: R };
}

// ---------------- utilidades ----------------
function tamano(plan, opts) {
  const h = plan.formato === 'horizontal';
  let W = opts.ancho, H = opts.alto;
  if (!W || !H) { W = h ? 1280 : 720; H = h ? 720 : 1280; }
  else if (h && H > W) [W, H] = [H, W];
  else if (!h && W > H) [W, H] = [H, W];
  return [W & ~1, H & ~1];
}
export function mimeSoportado() {
  const c = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  for (const m of c) if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)) return m;
  return '';
}
const siguiente = (fn, fps) => (typeof document !== 'undefined' && document.hidden) ? setTimeout(fn, 1000 / fps) : requestAnimationFrame(fn);

// ---------------- render + grabación ----------------
export async function renderVideo(planIn, opts = {}) {
  const plan = normalizarPlan(planIn);
  const { fps = 30, voz = null, onProgress = () => { }, signal = null, musica = true, clips = [], escuchar = false } = opts;
  const [W, H] = tamano(plan, opts);
  const T = planDuracion(plan, voz ? voz.duration : 0);
  onProgress(0, 'Preparando escenas…');
  const motor = crearMotor(plan, opts.canvas, { ancho: W, alto: H, T, clips });
  const abortar = () => { if (signal?.aborted) throw new DOMException('Render cancelado', 'AbortError'); };
  let actx = null, mix = null;
  try {
    motor.frame(0); abortar();
    onProgress(0, 'Componiendo música y efectos…'); await new Promise(r => setTimeout(r, 0));
    const mus = musica ? prepararMusica(plan.estilo_musica, T.dur, { loop: plan.loop, seed: plan.titulo.length + plan.planos.length }) : null;
    const eventos = eventosSonido(plan, T); const vozInfo = analizarVoz(voz);
    abortar();
    // D-047: se mide la mezcla antes de grabar y se ajusta a −14 LUFS (pico limitado a −1,5 dB)
    let ganancia = 1;
    try {
      onProgress(0, 'Midiendo el volumen de la mezcla…');
      const dm = Math.min(T.dur, 120);
      // dos pasadas: la segunda corrige lo que el limitador se come al subir la ganancia
      for (let it = 0; it < 2; it++) {
        const off = new OfflineAudioContext(2, Math.ceil(dm * 44100), 44100);
        const mOff = crearMezclador(off, { voz, vozInfo, musica: mus, eventos, dur: dm, salida: off.destination, ganancia });
        mOff.iniciar(0, 0); mOff.bombear(dm);
        const so = await medirSonoridad(await off.startRendering());
        if (!isFinite(so.lufs)) break;
        const err = -14 - so.lufs; ganancia = Math.min(5, Math.max(.2, ganancia * Math.pow(10, err / 20)));
        if (Math.abs(err) < .3) break;
      }
    } catch (e) { console.warn('[fábrica] medida previa de volumen', e); }
    abortar();
    actx = new AudioContext({ latencyHint: 'playback' }); await actx.resume();
    const dest = actx.createMediaStreamDestination();
    mix = crearMezclador(actx, { voz, vozInfo, musica: mus, eventos, dur: T.dur, salida: dest, altavoz: escuchar, ganancia });
    const mime = mimeSoportado(); if (!mime) throw new Error('Este navegador no puede grabar vídeo (MediaRecorder no disponible).');
    const vtrack = motor.canvas.captureStream(fps).getVideoTracks()[0];
    const stream = new MediaStream([vtrack, ...dest.stream.getAudioTracks()]);
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: Math.round(W * H * fps * .2), audioBitsPerSecond: 192000 });
    const trozos = []; rec.ondataavailable = (e) => { if (e.data && e.data.size) trozos.push(e.data); };
    const parado = new Promise(r => rec.onstop = r);
    onProgress(0, 'Grabando…');
    rec.start(1000);
    const t0 = mix.iniciar(0, actx.currentTime + .02);
    await new Promise((resolve, reject) => {
      let ultimoP = -1;
      const paso = () => {
        try {
          if (signal?.aborted) { reject(new DOMException('Render cancelado', 'AbortError')); return; }
          const t = actx.currentTime - t0;
          if (t >= T.dur) { motor.frame(T.dur - 1e-3); resolve(); return; }
          motor.frame(Math.max(0, t), { vivo: true }); mix.bombear(Math.max(0, t));
          const p = Math.floor(t / T.dur * 100); if (p !== ultimoP) { ultimoP = p; onProgress(Math.max(0, t / T.dur), `Grabando… ${Math.max(0, p)} %`); }
          siguiente(paso, fps);
        } catch (e) { reject(e); }
      };
      paso();
    });
    await new Promise(r => setTimeout(r, 120));
    rec.stop(); await parado; vtrack.stop();
    mix.desconectar(); await actx.close(); actx = null;
    onProgress(1, 'Listo');
    const base = mime.split(';')[0];
    return { blob: new Blob(trozos, { type: base }), mime: base, dur: T.dur, ancho: W, alto: H };
  } finally {
    try { mix?.parar(); } catch (e) { }
    if (actx) try { await actx.close(); } catch (e) { }
    motor.destruir();
  }
}

// ---------------- vista previa interactiva ----------------
export function crearPreview(planIn, canvas, { voz = null, clips = [], musica = true, onTiempo = null, ancho, alto } = {}) {
  const plan = normalizarPlan(planIn);
  const [W, H] = tamano(plan, { ancho, alto });
  const T = planDuracion(plan, voz ? voz.duration : 0);
  const motor = crearMotor(plan, canvas, { ancho: W, alto: H, T, clips });
  let actx = null, mix = null, pos = 0, rep = false, id = 0, vivo = true;
  motor.frameQuieto(0).catch(() => { });
  const listo = (async () => {
    actx = new AudioContext();
    const mus = musica ? prepararMusica(plan.estilo_musica, T.dur, { loop: plan.loop, seed: plan.titulo.length + plan.planos.length }) : null;
    mix = crearMezclador(actx, { voz, vozInfo: analizarVoz(voz), musica: mus, eventos: eventosSonido(plan, T), dur: T.dur });
  })();
  const bucle = () => {
    if (!rep || !vivo) return;
    let t = mix.tiempo();
    if (t >= T.dur) { if (plan.loop) { mix.iniciar(0); t = 0; } else { pos = T.dur; api.pause(); motor.frame(T.dur - 1e-3); onTiempo?.(T.dur); return; } }
    motor.frame(Math.max(0, t), { vivo: true }); mix.bombear(Math.max(0, t)); pos = t; onTiempo?.(t);
    id = requestAnimationFrame(bucle);
  };
  const api = {
    dur: T.dur, tiempos: T, plan, listo,
    async play() { await listo; if (!vivo || rep) return; await actx.resume(); if (pos >= T.dur - .05) pos = 0; mix.iniciar(pos); rep = true; bucle(); },
    pause() { if (!rep) return; rep = false; cancelAnimationFrame(id); pos = mix.tiempo(); mix.parar(); },
    seek(t) { pos = Math.max(0, Math.min(T.dur, t)); if (rep) { mix.iniciar(pos); } else { motor.frameQuieto(pos).catch(() => { }); onTiempo?.(pos); } },
    get tiempo() { return rep ? mix.tiempo() : pos; },
    get reproduciendo() { return rep; },
    destroy() { vivo = false; rep = false; cancelAnimationFrame(id); try { mix?.desconectar(); } catch (e) { } actx?.close().catch(() => { }); motor.destruir(); },
  };
  return api;
}

// ---------------- miniaturas ----------------
export async function miniatura(spec = {}, { ancho = 1280, alto = 720, clips = [] } = {}) {
  const W = ancho, H = alto, horiz = W >= H;
  const plan = normalizarPlan({ titulo: 'miniatura', formato: horiz ? 'horizontal' : 'vertical', paleta: spec.paleta, loop: false, cta: '', planos: [{ escena: spec.escena || 'personaje', params: spec.params || { expresion: 'sorpresa', accion: 'señalar' }, dur: 4, texto_voz: '' }] });
  const T = planDuracion(plan);
  const motor = crearMotor(plan, null, { ancho: W, alto: H, T, clips, escalaSombra: 2 });
  try {
    const t = spec.t ?? 2.2;
    const texto = String(spec.texto || '').trim().toUpperCase().split(/\s+/).filter(Boolean).slice(0, 4);
    await motor.frameQuieto(t, { sinCapas: true, desplazar: (horiz && texto.length && plan.planos[0].escena !== 'clip') ? .2 : 0 });
    const g = motor.ctx2d;
    // contraste: degradado oscuro bajo el texto
    if (texto.length) {
      const gr = horiz ? g.createLinearGradient(0, 0, W * .62, 0) : g.createLinearGradient(0, 0, 0, H * .5);
      gr.addColorStop(0, 'rgba(10,8,24,.62)'); gr.addColorStop(1, 'rgba(10,8,24,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    // círculo / flecha rojos
    const cx = horiz ? (texto.length ? W * .7 : W * .5) : W * .5, cy = horiz ? H * .46 : H * .6;
    if (spec.circulo) { g.save(); g.lineWidth = Math.min(W, H) * .022; g.strokeStyle = '#ff2a2a'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 12; g.beginPath(); g.ellipse(cx, cy, Math.min(W, H) * .3, Math.min(W, H) * .33, -.15, 0, Math.PI * 2); g.stroke(); g.restore(); }
    if (spec.flecha) { g.save(); const s = Math.min(W, H) / 720; g.translate(horiz ? W * .48 : W * .26, horiz ? H * .72 : H * .42); g.rotate(horiz ? -.5 : .6); g.scale(s, s); g.fillStyle = '#ff2a2a'; g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 16; g.beginPath(); g.moveTo(-150, -26); g.lineTo(40, -26); g.lineTo(40, -70); g.lineTo(150, 0); g.lineTo(40, 70); g.lineTo(40, 26); g.lineTo(-150, 26); g.closePath(); g.stroke(); g.fill(); g.restore(); }
    if (texto.length) {
      const maxW = horiz ? W * .56 : W * .9;
      // 1–2 palabras por línea, lo más grande posible
      const lineas = texto.length <= 2 ? texto.map(w => [w]) : texto.length === 3 ? [[texto[0]], [texto[1], texto[2]]] : [[texto[0], texto[1]], [texto[2], texto[3]]];
      const L = lineas.map(l => l.join(' '));
      let px = Math.round(horiz ? H * .3 : W * .22);
      const medir = () => { g.font = `900 ${px}px ${FUENTE}`; return Math.max(...L.map(l => g.measureText(l).width)); };
      while ((medir() > maxW || L.length * px * 1.02 > (horiz ? H * .86 : H * .42)) && px > 24) px = Math.round(px * .94);
      const x0 = horiz ? W * .05 : W / 2, y0 = horiz ? H / 2 - (L.length - 1) * px * .52 : H * .2 - (L.length - 1) * px * .5;
      g.textAlign = horiz ? 'left' : 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      L.forEach((l, i) => {
        const y = y0 + i * px * 1.04, ultima = i === L.length - 1;
        g.save(); g.translate(x0, y); g.rotate(-.035);
        g.font = `900 ${px}px ${FUENTE}`;
        g.shadowColor = ultima ? 'rgba(255,216,58,.9)' : 'rgba(255,255,255,.6)'; g.shadowBlur = px * .35; g.lineWidth = px * .26; g.strokeStyle = '#0d0a18'; g.strokeText(l, 0, 0);
        g.shadowBlur = 0; g.lineWidth = px * .2; g.strokeText(l, 0, 0);
        g.fillStyle = ultima ? '#FFE135' : '#FFFFFF'; g.fillText(l, 0, 0);
        g.restore();
      });
    }
    if (spec.emoji) { const pe = Math.round(Math.min(W, H) * .24); g.font = `${pe}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(spec.emoji, horiz ? W * .88 : W * .84, horiz ? H * .2 : H * .44); }
    return await new Promise(r => motor.canvas.toBlob(r, 'image/png'));
  } finally { motor.destruir(); }
}
