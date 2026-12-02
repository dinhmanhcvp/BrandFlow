/* Khối hình học cho brand không hợp bình gốm (công nghệ, spa…): cầu, xuyến, nút xoắn, lăng trụ, cụm cầu.
   Cùng hình dạng trả về với createVessel: đáy ở y = 0, cao khoảng 1,5. */
export function createPrimitive({ shape = 'sphere', color = '#2FA4A0', color2 = '#5B7083', rnd = Math.random }) {
  const group = new THREE.Group(), lid = new THREE.Group(); group.add(lid);
  const mat = c => new THREE.MeshPhysicalMaterial({ color: new THREE.Color(c), roughness: .32, metalness: .08, clearcoat: .7, clearcoatRoughness: .22 });
  const GEO = {
    sphere: () => new THREE.SphereGeometry(.72, 64, 48),
    torus: () => new THREE.TorusGeometry(.52, .22, 48, 128),
    knot: () => new THREE.TorusKnotGeometry(.44, .15, 220, 28),
    prism: () => new THREE.CylinderGeometry(.6, .6, 1.25, 6, 1),
  };
  if (shape === 'cluster') { // 7 cầu nhỏ đặt theo hạt của brand
    for (let i = 0; i < 7; i++) {
      const r = .16 + rnd() * .22, a = rnd() * Math.PI * 2, d = i ? .25 + rnd() * .4 : 0;
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 30), mat(i % 2 ? color2 : color));
      m.position.set(Math.cos(a) * d, .75 + (rnd() - .5) * .7, Math.sin(a) * d); group.add(m);
    }
  } else {
    const m = new THREE.Mesh((GEO[shape] || GEO.sphere)(), mat(color));
    m.position.y = .75; if (shape === 'torus') m.rotation.x = Math.PI * .3; group.add(m);
  }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: radialTex([[0, 'rgba(10,14,20,.5)'], [.45, 'rgba(10,14,20,.16)'], [1, 'rgba(10,14,20,0)']]), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.02; group.add(shadow);
  return { group, lid, ember: null, shadow, top: 1.5, height: 1.5, hasLid: false };
}
