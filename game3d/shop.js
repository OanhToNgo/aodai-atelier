// Tiệm may của bà: căn phòng nhỏ dựng bằng code. Bục thử áo ở gốc toạ độ.
export const BUC_CAO = 0.1;

export function buildShop(THREE, opts = {}) {
  const g = new THREE.Group();
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const std = (o) => new THREE.MeshStandardMaterial({ color: o.color ?? '#fff', roughness: o.rough ?? 0.7, metalness: o.metal ?? 0, map: o.map || null,
    emissive: o.emissive || '#000', emissiveIntensity: o.ei ?? 1, side: o.side ?? THREE.FrontSide });
  function add(geo, mat, x, y, z, parent = g, shadow = true) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
  }
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  function tex(w, h, draw, rep) {
    const c = mk(w, h); draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
    return t;
  }
  const W = 6.4, BACK = -2.4, FRONT = 3.4;

  // sàn gỗ
  const sanTex = tex(512, 512, (c, w, h) => {
    const rows = 8;
    for (let r = 0; r < rows; r++) {
      const y = r * h / rows;
      for (let k = 0, x = -((r * 137) % 200); x < w; k++) {
        const len = 180 + ((r * 31 + k * 57) % 140);
        const l = 40 + ((r * 13 + k * 29) % 18);
        c.fillStyle = `hsl(28, 38%, ${l}%)`; c.fillRect(x, y, len, h / rows);
        c.strokeStyle = 'rgba(60,35,20,.18)'; c.lineWidth = 1;
        for (let s = 0; s < 6; s++) { c.beginPath(); const yy = y + 6 + s * (h / rows - 12) / 5; c.moveTo(x, yy); c.bezierCurveTo(x + len * 0.3, yy + 3, x + len * 0.6, yy - 3, x + len, yy); c.stroke(); }
        c.fillStyle = 'rgba(40,22,12,.55)'; c.fillRect(x, y, 2, h / rows);
        x += len;
      }
      c.fillStyle = 'rgba(40,22,12,.55)'; c.fillRect(0, y, w, 2);
    }
  }, [4, 4]);
  const san = add(new THREE.PlaneGeometry(W, FRONT - BACK), std({ map: sanTex, rough: 0.55 }), 0, 0, (FRONT + BACK) / 2);
  san.rotation.x = -Math.PI / 2; san.castShadow = false;

  // tường
  const tuongMat = std({ color: '#EFE3CF', rough: 0.95 });
  const goMat = std({ color: '#7A4F31', rough: 0.6 });
  const goSang = std({ color: '#A8754B', rough: 0.55 });
  const sau = add(new THREE.PlaneGeometry(W, 3.2), tuongMat, 0, 1.6, BACK); sau.castShadow = false;
  for (const sx of [-1, 1]) {
    const t = add(new THREE.PlaneGeometry(FRONT - BACK, 3.2), tuongMat, sx * W / 2, 1.6, (FRONT + BACK) / 2);
    t.rotation.y = -sx * Math.PI / 2; t.castShadow = false;
    add(box(0.04, 0.9, FRONT - BACK), goMat, sx * (W / 2 - 0.02), 0.45, (FRONT + BACK) / 2, g, false);
    add(box(0.07, 0.05, FRONT - BACK), goSang, sx * (W / 2 - 0.035), 0.92, (FRONT + BACK) / 2, g, false);
  }
  add(box(W, 0.9, 0.04), goMat, 0, 0.45, BACK + 0.02, g, false);
  add(box(W, 0.05, 0.07), goSang, 0, 0.92, BACK + 0.035, g, false);

  // cửa sổ có nắng
  const cs = new THREE.Group(); cs.position.set(-1.7, 1.75, BACK + 0.03); g.add(cs);
  add(new THREE.PlaneGeometry(1.1, 1.3), std({ color: '#FFF6E2', emissive: '#FFE9C2', ei: 1.3 }), 0, 0, 0, cs, false);
  for (const [w, h, x, y] of [[1.24, 0.07, 0, 0.68], [1.24, 0.07, 0, -0.68], [0.07, 1.4, 0.6, 0], [0.07, 1.4, -0.6, 0], [0.04, 1.3, 0, 0], [1.1, 0.04, 0, 0.1]])
    add(box(w, h, 0.06), std({ color: '#5F3B25', rough: 0.5 }), x, y, 0.02, cs, false);
  const remMat = new THREE.MeshStandardMaterial({ color: '#C9DCCB', roughness: 0.9, side: THREE.DoubleSide });
  for (const sx of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(0.42, 1.7, 12, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.04 * Math.sin(p.getX(i) * 40));
    geo.computeVertexNormals();
    add(geo, remMat, sx * 0.78, -0.05, 0.09, cs, false);
  }

  // biển tên tiệm
  const bien = tex(1024, 256, (c, w, h) => {
    c.fillStyle = '#5B3A24'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#D9A848'; c.lineWidth = 10; c.strokeRect(18, 18, w - 36, h - 36);
    c.fillStyle = '#F4D88E'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 104px "Be Vietnam Pro", Georgia, serif'; c.fillText('Áo Dài Atelier', w / 2, h * 0.44);
    c.font = '500 40px "Be Vietnam Pro", Georgia, serif'; c.fillStyle = '#EBD9B0'; c.fillText('tiệm may của bà', w / 2, h * 0.78);
  });
  add(box(1.5, 0.375, 0.04), std({ map: bien, rough: 0.5 }), 0.2, 2.55, BACK + 0.04, g, false);

  // kệ vải bên phải
  const ke = new THREE.Group(); ke.position.set(1.8, 0, BACK + 0.3); g.add(ke);
  for (const sx of [-1, 1]) add(box(0.05, 2.1, 0.45), goMat, sx * 0.62, 1.05, 0, ke);
  const MAU = ['#B5332E', '#F2A7C0', '#F0C93A', '#9FDCC4', '#1F3A6E', '#6A3D9A', '#F7F5F0', '#C0272D', '#E6CFA6', '#3E6B4F', '#D98C5F', '#8C2F4B'];
  for (let r = 0; r < 4; r++) {
    const y = 0.35 + r * 0.5;
    add(box(1.24, 0.04, 0.45), goSang, 0, y, 0, ke);
    for (let k = 0; k < 5; k++) {
      const col = MAU[(r * 5 + k) % MAU.length];
      const cuon = add(new THREE.CylinderGeometry(0.075, 0.075, 0.42, 24), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.45, sheen: 1, sheenColor: new THREE.Color('#fff') }), -0.46 + k * 0.23, y + 0.095, 0.02, ke);
      cuon.rotation.x = Math.PI / 2;
    }
  }

  // bàn máy may bên trái
  const ban = new THREE.Group(); ban.position.set(-1.75, 0, -0.55); ban.rotation.y = 0.5; g.add(ban);
  add(box(1.1, 0.05, 0.6), goSang, 0, 0.75, 0, ban);
  for (const [x, z] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) add(box(0.05, 0.73, 0.05), goMat, x, 0.365, z, ban);
  const den = std({ color: '#1E1B1A', rough: 0.25, metal: 0.4 });
  add(box(0.42, 0.06, 0.2), den, 0, 0.805, 0, ban);
  add(box(0.08, 0.26, 0.16), den, 0.17, 0.97, 0, ban);
  add(box(0.4, 0.09, 0.15), den, 0.0, 1.11, 0, ban);
  add(box(0.06, 0.15, 0.08), den, -0.17, 0.98, 0, ban);
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 24), std({ color: '#C9A24A', metal: 0.8, rough: 0.3 }), 0.24, 1.0, 0, ban).rotation.z = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 16), std({ color: '#B5332E', rough: 0.5 }), 0.1, 1.18, 0, ban);
  add(box(0.3, 0.012, 0.004), std({ color: '#D9A848', metal: 0.8, rough: 0.3 }), 0.0, 1.11, 0.077, ban, false);
  // kéo, thước dây trên bàn
  add(new THREE.TorusGeometry(0.06, 0.008, 8, 40), std({ color: '#E8C46A', rough: 0.5 }), -0.35, 0.785, 0.12, ban).rotation.x = Math.PI / 2;

  // ma-nơ-canh
  const ma = new THREE.Group(); ma.position.set(1.55, 0, -0.9); ma.rotation.y = -0.5; g.add(ma);
  const maPts = [[0.0, 1.0], [0.13, 1.0], [0.12, 1.07], [0.14, 1.18], [0.16, 1.27], [0.15, 1.34], [0.07, 1.4], [0.04, 1.42], [0.04, 1.5], [0.0, 1.5]].map(([r, y]) => new THREE.Vector2(r, y));
  const maGeo = new THREE.LatheGeometry(maPts, 40); maGeo.scale(1, 1, 0.75);
  add(maGeo, std({ color: '#E3D3B8', rough: 0.85 }), 0, 0, 0, ma);
  add(new THREE.CylinderGeometry(0.015, 0.015, 1.0, 12), std({ color: '#3B2A20', metal: 0.4, rough: 0.4 }), 0, 0.5, 0, ma);
  add(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 32), goMat, 0, 0.02, 0, ma);
  add(new THREE.TorusGeometry(0.152, 0.006, 8, 48), std({ color: '#F0C93A', rough: 0.6 }), 0, 1.24, 0, ma).rotation.x = Math.PI / 2 - 0.15;

  // gương đứng
  const guong = new THREE.Group(); guong.position.set(-0.95, 0, -1.9); guong.rotation.y = 0.35; g.add(guong);
  add(box(0.7, 1.85, 0.05), std({ color: '#8C6A3F', rough: 0.4, metal: 0.3 }), 0, 0.98, 0, guong);
  add(new THREE.PlaneGeometry(0.6, 1.72), std({ color: '#D9E2E4', rough: 0.04, metal: 1 }), 0, 0.98, 0.027, guong, false);

  // thảm tròn + bục thử áo
  const tham = tex(512, 512, (c, w) => {
    const r = w / 2; c.translate(r, r);
    const ring = (rr, col) => { c.beginPath(); c.arc(0, 0, rr, 0, Math.PI * 2); c.fillStyle = col; c.fill(); };
    ring(r, '#8C2F2B'); ring(r * 0.93, '#E9D3A6'); ring(r * 0.88, '#A6382F');
    c.fillStyle = '#E9D3A6';
    for (let k = 0; k < 24; k++) { c.save(); c.rotate(k / 24 * Math.PI * 2); c.beginPath(); c.ellipse(0, -r * 0.75, 14, 30, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
    ring(r * 0.55, '#E9D3A6'); ring(r * 0.5, '#B8453A');
  });
  const thamM = add(new THREE.CircleGeometry(1.15, 64), std({ map: tham, rough: 0.95 }), 0, 0.004, 0, g);
  thamM.rotation.x = -Math.PI / 2; thamM.castShadow = false;
  const buc = new THREE.Group(); g.add(buc);
  add(new THREE.CylinderGeometry(0.5, 0.53, BUC_CAO, 64), std({ color: '#6B4429', rough: 0.45 }), 0, BUC_CAO / 2, 0, buc);
  add(new THREE.TorusGeometry(0.505, 0.008, 8, 80), std({ color: '#D9A848', metal: 0.8, rough: 0.3 }), 0, BUC_CAO - 0.004, 0, buc).rotation.x = Math.PI / 2;

  // đèn treo
  const lamps = [];
  for (const [x, z] of [[-1.45, -0.9], [1.5, -0.5]]) {
    add(new THREE.CylinderGeometry(0.004, 0.004, 0.8, 6), std({ color: '#222' }), x, 2.8, z, g, false);
    const chao = add(new THREE.ConeGeometry(0.16, 0.16, 32, 1, true), std({ color: '#2F5D50', rough: 0.5, side: THREE.DoubleSide }), x, 2.36, z, g, false);
    add(new THREE.SphereGeometry(0.045, 16, 10), std({ color: '#FFF2D0', emissive: '#FFE2A8', ei: 2.2 }), x, 2.3, z, g, false);
    lamps.push(chao);
  }

  // chậu cây
  for (const [x, z, s] of [[-2.7, -2.0, 1.1], [2.75, 0.4, 0.9]]) {
    add(new THREE.CylinderGeometry(0.17 * s, 0.13 * s, 0.32 * s, 24), std({ color: '#B4603E', rough: 0.8 }), x, 0.16 * s, z);
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4, leaf = add(new THREE.SphereGeometry(1, 12, 8), std({ color: k % 2 ? '#5E8A55' : '#76A06A', rough: 0.7 }), x + Math.cos(a) * 0.12 * s, (0.5 + (k % 3) * 0.18) * s, z + Math.sin(a) * 0.12 * s);
      leaf.scale.set(0.06 * s, 0.2 * s, 0.025 * s); leaf.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5);
    }
  }

  // cửa ra vào (tường trái) + chuông gió
  const cua = new THREE.Group(); cua.position.set(-W / 2 + 0.03, 0, 1.6); cua.rotation.y = Math.PI / 2; g.add(cua);
  add(box(1.0, 2.15, 0.06), std({ color: '#5F3B25', rough: 0.5 }), 0, 1.075, 0, cua, false);
  const canh = add(box(0.88, 2.05, 0.05), std({ color: '#8A5A36', rough: 0.55 }), 0, 1.04, 0.02, cua, false);
  add(new THREE.PlaneGeometry(0.6, 0.8), std({ color: '#FFF3D6', emissive: '#FFE6B8', ei: 0.9 }), 0, 1.45, 0.05, cua, false);
  add(new THREE.SphereGeometry(0.025, 12, 8), std({ color: '#D9A848', metal: 0.8, rough: 0.3 }), 0.33, 1.0, 0.07, cua, false);

  return { group: g, buc, cuaPos: new THREE.Vector3(-W / 2 + 0.5, 0, 1.6), lamps };
}
