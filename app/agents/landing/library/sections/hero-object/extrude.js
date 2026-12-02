/* Hình đùn 3D từ một biểu tượng hình học (không đùn font chữ để khỏi tải font 3D nặng).
   Mỗi dáng vẽ bằng THREE.Shape trong khung khoảng [-0,7; 0,7]; cùng hình dạng trả về với createVessel. */
const poly = pts => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const rounded = (x, y, w, h, r) => { const s = new THREE.Shape(); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
const EXTRUDE_SHAPES = {
  leaf: () => { const s = new THREE.Shape(); s.moveTo(0, -.72); s.bezierCurveTo(.62, -.3, .52, .42, 0, .72); s.bezierCurveTo(-.52, .42, -.62, -.3, 0, -.72); return [s]; },
  drop: () => { const s = new THREE.Shape(); s.moveTo(0, .75); s.bezierCurveTo(.2, .4, .6, 0, .6, -.25); s.bezierCurveTo(.6, -.6, .25, -.72, 0, -.72); s.bezierCurveTo(-.25, -.72, -.6, -.6, -.6, -.25); s.bezierCurveTo(-.6, 0, -.2, .4, 0, .75); return [s]; },
  bolt: () => [poly([[.15, .75], [-.45, -.05], [-.05, -.05], [-.2, -.75], [.45, .1], [.05, .1]])],
  star: () => [poly([...Array(10)].map((_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .3 : .72; return [Math.cos(a) * r, Math.sin(a) * r]; }))],
  grid: () => [rounded(-.66, .04, .62, .62, .12), rounded(.04, .04, .62, .62, .12), rounded(-.66, -.66, .62, .62, .12), rounded(.04, -.66, .62, .62, .12)],
  chevron: () => [poly([[-.55, .65], [-.12, .65], [.45, 0], [-.12, -.65], [-.55, -.65], [.02, 0]])],
  arch: () => {
    const s = new THREE.Shape(); s.moveTo(-.6, -.72); s.lineTo(-.6, .1); s.absarc(0, .1, .6, Math.PI, 0, true); s.lineTo(.6, -.72); s.closePath();
    const h = new THREE.Path(); h.moveTo(-.3, -.55); h.lineTo(-.3, .1); h.absarc(0, .1, .3, Math.PI, 0, true); h.lineTo(.3, -.55); h.closePath(); s.holes.push(h); return [s];
  },
  wave: () => { const top = [...Array(25)].map((_, i) => { const x = -.72 + i * .06; return [x, .1 + .25 * Math.sin(x * 4.4)]; }); return [poly([...top, ...top.slice().reverse().map(([x, y]) => [x, y - .38])])]; },
};

export function createExtrude({ shape = 'leaf', color = '#8B4513' }) {
  const group = new THREE.Group(), lid = new THREE.Group(); group.add(lid);
  const geo = new THREE.ExtrudeGeometry((EXTRUDE_SHAPES[shape] || EXTRUDE_SHAPES.leaf)(), { depth: .3, bevelEnabled: true, bevelThickness: .05, bevelSize: .04, bevelSegments: 4, curveSegments: 28 });
  geo.center();
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: new THREE.Color(color), roughness: .38, metalness: .12, clearcoat: .5 }));
  m.position.y = .78; group.add(m);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: radialTex([[0, 'rgba(10,14,20,.5)'], [.45, 'rgba(10,14,20,.16)'], [1, 'rgba(10,14,20,0)']]), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.02; group.add(shadow);
  return { group, lid, ember: null, shadow, top: 1.56, height: 1.56, hasLid: false };
}
