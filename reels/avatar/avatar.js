// Avatar del jefe para la foto de perfil: gorra hacia delante, ojos verdes, estilo urbano.
window.__AVATAR = (() => {
  const r = __r, T = r.THREE;
  const L = { skin: '#dcae88', hair: 'short', hairC: '#1c1612', top: 'hoodie', topC: '#121419', pants: '#15171c', shoes: '#f2f2f2', beard: true, eyeC: 0x2fbf6a };
  const c = r.makeCharacter(L, 0x22d3ee); r.scene.add(c.g);
  const std = (col, o = {}) => new T.MeshStandardMaterial({ color: col, roughness: o.r ?? .55, metalness: o.m ?? .1, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 0 });
  const h = c.head;
  // gorra: copa + visera hacia delante + botón + logo J dorado
  const capM = std(0x0d0f14, { r: .6 });
  const copa = new T.Mesh(new T.SphereGeometry(0.262, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), capM); copa.position.set(0, 0.085, -0.01); copa.scale.set(1.03, 0.66, 1.07); h.add(copa);
  const banda = new T.Mesh(new T.CylinderGeometry(0.266, 0.268, 0.05, 32, 1, true), std(0x0a0b10)); banda.position.set(0, 0.085, -0.01); banda.scale.set(1.02, 1, 1.06); h.add(banda);
  const visera = new T.Mesh(new T.CylinderGeometry(0.215, 0.215, 0.02, 40, 1, false, -Math.PI / 2, Math.PI), capM); visera.position.set(0, 0.088, 0.215); visera.rotation.x = 0.2; visera.scale.set(1.0, 1, 1.35);
  const borde = new T.Mesh(new T.TorusGeometry(0.215, 0.006, 6, 40, Math.PI), std(0x2a2d36)); borde.rotation.x = Math.PI / 2 + 0.2; borde.rotation.z = Math.PI; borde.scale.set(1.0, 1.35, 1); borde.position.set(0, 0.086, 0.215); h.add(borde); h.add(visera);
  const boton = new T.Mesh(new T.SphereGeometry(0.022, 12, 8), capM); boton.position.set(0, 0.255, -0.01); h.add(boton);
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.clearRect(0, 0, 256, 256); g.fillStyle = '#e6c072'; g.font = '900 210px "Inter Display", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('J', 128, 140);
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace;
  const logo = new T.Mesh(new T.PlaneGeometry(0.11, 0.11), new T.MeshStandardMaterial({ map: tx, transparent: true, metalness: .9, roughness: .25, emissive: 0xffcf7a, emissiveMap: tx, emissiveIntensity: .5 }));
  logo.position.set(0, 0.165, 0.232); logo.rotation.x = -0.5; h.add(logo);
  // cejas con actitud y sonrisa de lado
  c.mouth.rotation.z = Math.PI / 2 + 0.09; c.mouth.position.x = 0.008; c.mouth.scale.set(1, .85, .6);
  h.children.filter(o => o.geometry && o.geometry.type === 'CircleGeometry').forEach(o => o.visible = false);
  const barbaM = std(0x2a2019, { r: .9 }); const barba = new T.Mesh(new T.SphereGeometry(0.182, 28, 14, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.44), barbaM); barba.position.set(0, -0.075, 0.05); barba.scale.set(1.04, 0.95, 1.06); h.add(barba);
  const bigote = new T.Mesh(new T.CapsuleGeometry(0.012, 0.07, 4, 8), barbaM); bigote.rotation.z = Math.PI / 2; bigote.position.set(0, -0.083, 0.214); h.add(bigote);
  h.children.filter(o => o.geometry && o.geometry.type === 'CapsuleGeometry' && Math.abs(o.position.y - 0.088) < .01).forEach(b => { b.rotation.z += (b.position.x > 0 ? -0.22 : 0.22); b.position.y -= 0.006; });
  // cadena dorada
  const oro = std(0xe6c072, { r: .22, m: 1, e: 0x6b4a10, ei: .3 });
  const cadena = new T.Mesh(new T.TorusGeometry(0.115, 0.011, 8, 40), oro); cadena.position.set(0, 1.19, 0.1); cadena.rotation.x = Math.PI / 2 - 0.55; c.body.add(cadena);
  const colgante = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.008, 20), oro); colgante.position.set(0, 1.08, 0.2); colgante.rotation.x = Math.PI / 2 - 0.3; c.body.add(colgante);
  // sin tarjeta de empleado: él es el jefe
  c.body.children.filter(o => o.geometry && (o.geometry.type === 'TorusGeometry' && Math.abs(o.position.y - 1.12) < .01 || o.geometry.type === 'BoxGeometry' && Math.abs(o.position.y - 1.0) < .01 && Math.abs(o.position.z - 0.2) < .01)).forEach(o => o.visible = false);
  const pos = new T.Vector3(0, 0, 1.4); c.g.position.copy(pos);
  return { c, pos, pose(t) { r.poseCharacter(c, 'idle', t, 0, { sitting: false }); c.g.position.copy(pos); c.g.rotation.y = 0.12; } };
})();
