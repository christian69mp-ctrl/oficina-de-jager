// Fachadas industriales «FÁBRICA JAGER» y «ALMACÉN JAGER»: panel sándwich nervado, ventana corrida iluminada,
// peto con el rótulo de letras corpóreas, logotipo, puerta de peatones con marquesina, puertas seccionales,
// máquinas de clima y extractores en la cubierta. Solo se ven desde fuera (grupo «frente»).
import * as THREE from 'three';

function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const DORADO = '#f2c46b';
// panel nervado (se repite)
const nervado = (base, luz) => { const t = cv(128, 256, (g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) { const x = i * 32; const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, 'rgba(0,0,0,.28)'); gr.addColorStop(0.18, luz); gr.addColorStop(0.32, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(0,0,0,.08)'); g.fillStyle = gr; g.fillRect(x, 0, 32, H); }
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, H - 2, W, 2); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
// ventana corrida: montantes y cristal iluminado por dentro
const ventanaTex = (tono) => { const t = cv(512, 64, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1a2233'); gr.addColorStop(0.5, tono); gr.addColorStop(1, '#2a3448'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.18)'; for (let x = 0; x < W; x += 64) g.fillRect(x + 6, 6, 18, H - 12);
  g.fillStyle = '#171a20'; for (let x = 0; x <= W; x += 64) g.fillRect(x - 3, 0, 6, H); g.fillRect(0, 0, W, 4); g.fillRect(0, H - 4, W, 4); }); t.wrapS = THREE.RepeatWrapping; return t; };
// rótulo de letras corpóreas retroiluminadas
function rotulo(texto, w, h, color) {
  const t = cv(2048, 300, (g, W, H) => { g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = 210; g.font = `900 ${fs}px "Chakra Petch", "Arial Black", sans-serif`;
    while (g.measureText(texto).width > W - 80 && fs > 40) { fs -= 8; g.font = `900 ${fs}px "Chakra Petch", "Arial Black", sans-serif`; }
    g.shadowColor = color; g.shadowBlur = 40; g.fillStyle = color; g.fillText(texto, W / 2, H / 2 + 6);
    g.shadowBlur = 0; g.fillStyle = '#fff7e6'; g.fillText(texto, W / 2, H / 2 + 6);
    g.lineWidth = 5; g.strokeStyle = 'rgba(80,50,10,.55)'; g.strokeText(texto, W / 2, H / 2 + 6); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
}
function logo(r, color) {
  const t = cv(256, 256, (g, W) => { g.fillStyle = '#0e1118'; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 4, 0, 7); g.fill();
    g.lineWidth = 12; g.strokeStyle = color; g.shadowColor = color; g.shadowBlur = 18; g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 16, 0, 7); g.stroke();
    g.fillStyle = color; g.font = '900 150px "Chakra Petch", "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('J', W / 2, W / 2 + 8); });
  return new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
}
const seccionalTex = (color) => cv(256, 256, (g, W, H) => { g.fillStyle = '#c9ced6'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 32) { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, y, W, 3); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, y + 3, W, 2); }
  g.fillStyle = '#20252e'; for (let x = 24; x < W - 20; x += 54) g.fillRect(x, 70, 40, 18);
  g.fillStyle = color; g.fillRect(0, H - 14, W, 14); g.fillStyle = '#111'; for (let x = -20; x < W; x += 28) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + 14, H - 14); g.lineTo(x + 24, H - 14); g.lineTo(x + 10, H); g.fill(); } });

/**
 * Crea una fachada en el plano z = zf, mirando a +z, centrada en cx, con ancho w.
 * opts: { nombre, sub, color, alto, puertas: [x relativos de puertas seccionales], acceso: x relativo de la puerta de peatones }
 */
export function crearFachada(K, padre, { cx, zf, w, alto, nombre, sub, color = DORADO, puertas = [], acceso = null, cubierta = [] }) {
  const { std, glowM, box, cyl } = K; const g = new THREE.Group(); g.position.set(cx, 0, zf); padre.add(g);
  const PETO = 1.7, H = alto + PETO;
  const panel = nervado('#3b4252', 'rgba(255,255,255,.14)'); panel.repeat.set(w / 1.0, 1);
  const panelM = std(0xffffff, { map: panel, roughness: 0.5, metalness: 0.45 });
  // muro: zócalo de hormigón, panel nervado y peto oscuro con remate dorado
  box(w, 0.7, 0.35, std(0x8a8d93, { roughness: 0.9 }), 0, 0.35, 0.05, g);
  box(w, alto - 0.7, 0.22, panelM, 0, 0.7 + (alto - 0.7) / 2, 0, g);
  box(w + 0.3, PETO, 0.4, std(0x14171e, { metalness: 0.6, roughness: 0.35 }), 0, alto + PETO / 2, 0.08, g);
  box(w + 0.3, 0.08, 0.44, glowM(new THREE.Color(color).getHex(), 1.6), 0, alto + 0.04, 0.1, g, false);
  box(w + 0.34, 0.12, 0.46, std(0x9aa1ad, { metalness: 0.9, roughness: 0.25 }), 0, H + 0.06, 0.08, g);
  // ventana corrida iluminada
  const vt = ventanaTex('#ffd99a'); vt.repeat.set(w / 8, 1);
  const vent = new THREE.Mesh(new THREE.PlaneGeometry(w - 1.2, 0.95), new THREE.MeshBasicMaterial({ map: vt, toneMapped: false })); vent.position.set(0, alto - 1.35, 0.115); g.add(vent);
  box(w - 1.0, 0.07, 0.25, std(0x9aa1ad, { metalness: 0.9, roughness: 0.25 }), 0, alto - 1.88, 0.16, g);
  // pilastras de acero
  const acero = std(0x232831, { metalness: 0.85, roughness: 0.3 });
  const libre = x => (acceso == null || Math.abs(x - acceso) > 4) && puertas.every(px => Math.abs(x - px) > 2.7) && !(sub && Math.abs(x) < Math.min(w * 0.42, 14) / 2 + 0.3);
  for (let x = -w / 2; x <= w / 2 + 0.01; x += 8) if (libre(x)) box(0.35, alto, 0.35, acero, x, alto / 2, 0.15, g);   // sin pilastras delante de puertas ni del rótulo
  // rótulo y logotipo en el peto
  const largo = Math.min(w * 0.62, nombre.length * 1.25);
  const r = rotulo(nombre, largo, largo * 300 / 2048, color); r.position.set(0.9, alto + PETO / 2 + 0.02, 0.3); g.add(r);
  const lg = logo(0.68, color); lg.position.set(0.9 - largo / 2 - 0.25, alto + PETO / 2 + 0.02, 0.3); g.add(lg);
  if (sub) { const sw = Math.min(w * 0.42, 14); const s = rotulo(sub.toUpperCase(), sw, sw * 300 / 2048, '#9fe8ff'); s.position.set(0, alto - 2.45, 0.13); g.add(s); }
  // focos bañadores bajo el peto
  for (let x = -w / 2 + 4; x < w / 2; x += 8) { box(0.3, 0.14, 0.35, acero, x, alto - 0.08, 0.35, g); box(0.24, 0.03, 0.28, glowM(0xfff1d6, 2.4), x, alto - 0.16, 0.38, g, false); }
  // puertas seccionales con marco de franjas y semáforo
  const st = seccionalTex(color);
  for (const px of puertas) {
    box(4.0, 4.1, 0.3, std(0xf2b705, { roughness: 0.6 }), px, 2.05, 0.12, g);
    const d = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.8), std(0xffffff, { map: st, metalness: 0.4, roughness: 0.45 })); d.position.set(px, 1.9, 0.29); g.add(d);
    box(4.3, 0.12, 1.2, std(0x2a2e38, { metalness: 0.7 }), px, 4.25, 0.7, g);
    cyl(0.09, 0.09, 0.08, glowM(0x34d399, 2.2), px + 2.25, 3.3, 0.33, g, 12).rotation.x = Math.PI / 2;
    cyl(0.09, 0.09, 0.08, std(0x5a1a1a), px + 2.25, 3.55, 0.33, g, 12).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) box(0.25, 0.9, 0.25, std(0xf2b705), px + s * 2.35, 0.45, 0.55, g);
  }
  // acceso de peatones: puerta de cristal, marquesina volada con luz y número
  if (acceso != null) {
    const ax = acceso;
    box(2.6, 3.0, 0.05, new THREE.MeshPhysicalMaterial({ color: 0x9fc3ff, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55 }), ax, 1.5, 0.14, g, false);
    box(2.75, 3.1, 0.12, acero, ax, 1.55, 0.1, g); box(0.06, 3.0, 0.08, acero, ax, 1.5, 0.17, g);
    box(3.2, 0.18, 1.8, std(0x14171e, { metalness: 0.7, roughness: 0.3 }), ax, 3.35, 0.95, g);
    box(3.2, 0.04, 0.06, glowM(new THREE.Color(color).getHex(), 2), ax, 3.24, 1.83, g, false);
    box(2.6, 0.03, 1.4, glowM(0xfff1d6, 1.6), ax, 3.25, 0.9, g, false);
    for (const s of [-1, 1]) box(0.08, 3.35, 0.08, acero, ax + s * 1.5, 1.67, 1.75, g);
    const placa = rotulo('ACCESO', 1.6, 1.6 * 300 / 2048 * 1.6, color); placa.position.set(ax, 3.62, 1.87); g.add(placa);
    box(3.6, 0.06, 2.2, std(0x6f737b, { roughness: 0.9 }), ax, 0.03, 1.1, g);
  }
  // cubierta: climatizadoras, extractores giratorios y baliza roja
  const giran = [];
  for (const [x, z, tipo] of cubierta) {
    if (tipo === 'clima') { box(2.2, 1.0, 1.4, std(0xb9bec7, { metalness: 0.6, roughness: 0.35 }), x, alto + 0.5, -z, g);
      for (const dx of [-0.5, 0.5]) { cyl(0.36, 0.36, 0.06, std(0x1b1e25), x + dx, alto + 1.03, -z, g, 18); const a = box(0.6, 0.02, 0.08, std(0x5b616c), x + dx, alto + 1.07, -z, g); giran.push(a); } }
    else { cyl(0.32, 0.38, 0.9, std(0xc3c8d0, { metalness: 0.8, roughness: 0.3 }), x, alto + 0.45, -z, g, 16);
      const tp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(0xd8dce2, { metalness: 0.85, roughness: 0.25 })); tp.position.set(x, alto + 0.9, -z); g.add(tp); giran.push(tp); }
  }
  const baliza = cyl(0.12, 0.12, 0.16, glowM(0xff3030, 3), w / 2 - 0.6, H + 0.9, 0.05, g, 12); box(0.05, 0.8, 0.05, acero, w / 2 - 0.6, H + 0.45, 0.05, g);
  let t = 0;
  return { grupo: g, update(dt) { t += dt; for (const a of giran) a.rotation.y += dt * 3.2; baliza.visible = (t % 1.6) < 0.8; } };
}
