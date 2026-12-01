// Control del plató: cámara, empleados y lectura de fotogramas
window.__P = (() => {
  const r = __r, T = r.THREE;
  r.controls.minDistance = 0.05; r.controls.maxDistance = 600; r.controls.maxPolarAngle = Math.PI; r.controls.enableDamping = false;
  r.renderer.shadowMap.autoUpdate = false; r.renderer.shadowMap.needsUpdate = true;
  let n = 0;
  const P = {
    cam(pos, target, fov = 58, roll = 0) {
      r.stopCam(); const c = r.camera; c.position.set(...pos); r.controls.target.set(...target);
      if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
      c.up.set(Math.sin(roll), Math.cos(roll), 0);
    },
    nivel(nv) { if (r.nivel !== nv) r.setNivel(nv); },
    work(ids) { for (const id of ids) { const a = r.agents[id]; if (!a || a.action || a.agenda.length) continue; a.agenda.push({ type: 'do', pose: 'work', dur: 9999, status: 'Trabajando', color: '#5ce8ff' }); } },
    hablar(on) { r.director.mode = on ? 'habla' : 'espera'; r.director.modeT = on ? 1e9 : 0; r.director.speaking = on; },
    frame(dt, shadowsEvery = 4) {
      if (n++ % shadowsEvery === 0) r.renderer.shadowMap.needsUpdate = true;
      __step(dt);
      const g = document.querySelector('#viewport canvas');
      const c = P.out || (P.out = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 }));
      const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none';
      x.drawImage(g, 0, 0, 1080, 1920);
      return x;
    },
    jpg(q = 0.93) { return P.out.toDataURL('image/jpeg', q); },
  };
  return P;
})();
