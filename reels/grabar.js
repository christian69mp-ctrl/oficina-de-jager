// Graba un episodio fotograma a fotograma (1080×1920) con la oficina 3D real.
// Uso: node reels/grabar.js ep1 [fps=30] [desde=0] [hasta=fin] [salida=imagen.mp4]
// Antes: python3 reels/plato/construir.py  ·  python3 reels/ep1/timeline.py
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const http = require('http'); const { spawn } = require('child_process');
const RAIZ = path.resolve(__dirname, '..'), PL = path.join(__dirname, 'plato');
const [ep, fpsS = '30', desdeS = '0', hastaS = '', salida = 'imagen.mp4'] = process.argv.slice(2);
const fps = +fpsS, D = path.join(__dirname, ep);
const TIPOS = { '.html': 'text/html', '.js': 'application/javascript', '.png': 'image/png', '.json': 'application/json', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
srv.listen(0, async () => {
  const port = srv.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  if (process.env.HORA) await p.addInitScript(`window.__HORA = ${Number(process.env.HORA)};`);
  if (process.env.NAVIDAD) await p.addInitScript('window.__NAVIDAD = 1;');
  await p.addInitScript({ path: path.join(PL, 'vtime.js') });
  // three.js local si existe (más rápido y sin red)
  if (process.env.THREE_LOCAL) await p.route(/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/(.*)/, r => { const m = r.request().url().match(/three@0\.160\.0\/(.*)$/); r.fulfill({ path: path.join(process.env.THREE_LOCAL, m[1]), contentType: 'application/javascript' }); });
  await p.route(/fonts\.(googleapis|gstatic)|workers\.dev/, r => r.abort());
  await p.goto(`http://localhost:${port}/plato.html`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__r, null, { timeout: 120000 });
  // esperar personajes 3D (Nyx y empleados)
  await p.waitForFunction(() => (!__r.nyx3d || __r.nyx3d.root) && window.__antiParpadeo != null && Object.values(__r.agents).every(a => a.c.rig), null, { timeout: 240000, polling: 1000 }).catch(() => console.log('aviso: personajes 3D sin cargar del todo'));
  await p.addScriptTag({ path: path.join(PL, 'ctl.js') });
  await p.evaluate(tl => { window.__TL = tl; }, JSON.parse(fs.readFileSync(path.join(D, 'timeline.json'))));
  if (fs.existsSync(path.join(D, 'guion.js'))) { await p.addScriptTag({ path: path.join(D, 'guion.js') }); await p.addScriptTag({ path: path.join(__dirname, 'estilo2', 'motor.js') }); }
  else await p.addScriptTag({ path: path.join(D, 'reel.js') });
  await p.evaluate(() => window.__precarga || null);
  await p.evaluate(async () => { await document.fonts.load('900 80px "Inter Display"'); await document.fonts.load('800 40px "JetBrains Mono"'); await document.fonts.load('80px "Noto Color Emoji"'); __P.work(Object.keys(__r.agents)); for (let i = 0; i < 45; i++) __step(33.3); });
  const info = await p.evaluate(() => ({ FIN: __REEL.FIN, EV: __REEL.EV }));
  fs.writeFileSync(path.join(D, 'eventos.json'), JSON.stringify(info.EV));
  fs.writeFileSync(path.join(D, 'fin.txt'), String(info.FIN));
  const desde = +desdeS, hasta = hastaS ? +hastaS : info.FIN;
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', path.join(D, salida)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n0 = Math.round(desde * fps), n1 = Math.round(hasta * fps), t0 = Date.now();
  for (let i = 0; i < n0; i++) await p.evaluate(([t, dt]) => __REEL.render(t, dt), [i / fps, 1 / fps]);
  for (let i = n0; i < n1; i++) {
    const d = await p.evaluate(([t, dt]) => { __REEL.render(t, dt); return __P.jpg(0.93); }, [i / fps, 1 / fps]);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if ((i - n0) % 30 === 0) console.log(`fotograma ${i - n0}/${n1 - n0} · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log('listo', path.join(D, salida), ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  console.log(errs.slice(0, 8).join('\n') || 'sin errores'); await b.close(); srv.close();
});
