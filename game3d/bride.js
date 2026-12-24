// Cô dâu mặc áo dài, dựng hoàn toàn bằng code Three.js.
// Thân áo là hình giải tích; tà áo dưới eo là vải mô phỏng thật (cloth.js), rủ và bay theo vải đã chọn.
// buildBride(THREE) trả về { root, body, setOutfit, setWedding, update, hemPoint, ... }.
// Đơn vị: mét. Toạ độ "local" của người: chân ở y = 0, mặt nhìn về +z.

import { Cloth } from './cloth.js';

const SKIN = '#F2D0B5', HAIR = '#2A1B16', CREAM = '#F5EEE2', LINING = '#EFE6D6';
const GOLD = '#D9A848', LEAF = '#86A374';

// màu thêu, ren theo màu vải
const EMB = {
  trang:     { emb: '#C9A24A', lace: '#E4DCCB' },
  do:        { emb: '#D9A848', lace: '#F6EEE2' },
  hong:      { emb: '#B98A2E', lace: '#FFF7F2' },
  vang:      { emb: '#B5332E', lace: '#FFF6DE' },
  'bac-ha':  { emb: '#FFFFFF', lace: '#FFFFFF' },
  'xanh-dam':{ emb: '#D9A848', lace: '#E9EEF7' },
  tim:       { emb: '#E8C46A', lace: '#F3ECF8' },
};

// Thông số vải: hình (độ nhám, ánh lụa, dị hướng, vân) và chuyển động (độ rủ, độ cứng, ăn gió)
export const FAB = {
  'lua-to-tam':  { rough: 0.36, sheen: 1.0, sheenR: 0.32, aniso: 0.55, spec: 0.75, nScale: 0.22, weave: 'fine',  nRep: [64, 180],
                   sim: { damping: 0.012, bend: 0.10, shear: 0.6, windGain: 1.0 } },
  'gam':         { rough: 0.46, sheen: 0.7, sheenR: 0.45, aniso: 0.25, spec: 0.6, nScale: 0.9, weave: 'jacquard', nRep: [8, 24],
                   sim: { damping: 0.03, bend: 0.55, shear: 0.9, windGain: 0.35 } },
  'satin':       { rough: 0.19, sheen: 0.45, sheenR: 0.22, aniso: 0.85, spec: 1.0, nScale: 0.06, weave: 'fine',  nRep: [90, 250],
                   sim: { damping: 0.015, bend: 0.14, shear: 0.6, windGain: 0.8 } },
  'voan':        { rough: 0.62, sheen: 0.7, sheenR: 0.55, aniso: 0.0, spec: 0.35, nScale: 0.35, weave: 'mesh',  nRep: [60, 170], opacity: 0.58,
                   sim: { damping: 0.035, bend: 0.03, shear: 0.4, windGain: 1.7 } },
  'lua-co-gian': { rough: 0.58, sheen: 0.45, sheenR: 0.5, aniso: 0.1, spec: 0.4, nScale: 0.3, weave: 'knit',  nRep: [70, 200],
                   sim: { damping: 0.02, bend: 0.22, shear: 0.7, windGain: 0.7 } },
  'kate-day':    { rough: 0.86, sheen: 0.12, sheenR: 0.7, aniso: 0.0, spec: 0.25, nScale: 0.6, weave: 'twill', nRep: [40, 110],
                   sim: { damping: 0.04, bend: 0.85, shear: 0.95, windGain: 0.25 } },
};

// cổ áo: chiều cao cổ đứng, và đường khoét (độ sâu trước/sau, mét)
const COLLAR = {
  'cao-truyen-thong': { h: 0.062 },
  'cao-vua':          { h: 0.034 },
  'tron':             { h: 0, cut: 'tron' },
  'v':                { h: 0, cut: 'v' },
  'thuyen':           { h: 0, cut: 'thuyen' },
};

function hexMix(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - t) + ((pb >> 16) & 255) * t);
  const g = Math.round(((pa >> 8) & 255) * (1 - t) + ((pb >> 8) & 255) * t);
  const bl = Math.round((pa & 255) * (1 - t) + (pb & 255) * t);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}

export function buildBride(THREE, opts = {}) {
  const makeCanvas = opts.makeCanvas || ((w, h) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  });
  const quality = opts.quality || 'high';
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const root = new THREE.Group();          // thêm vào scene; không biến đổi
  const body = new THREE.Group();          // di chuyển, xoay người bằng nhóm này
  const clothRoot = new THREE.Group();     // tà áo, toạ độ thế giới
  root.add(body, clothRoot);

  let outfit = { vai: 'lua-co-gian', mau: { id: 'trang', hex: '#f7f5f0' }, hoa: 'tron', co: 'cao-truyen-thong', doOm: 'vua' };

  function std(o) {
    return new THREE.MeshStandardMaterial({ color: o.color ?? '#ffffff', roughness: o.rough ?? 0.6, metalness: o.metal ?? 0, map: o.map || null,
      side: o.side ?? THREE.FrontSide, vertexColors: !!o.vc });
  }
  function add(geo, mat, pos, opt = {}) {
    const mesh = new THREE.Mesh(geo, mat);
    if (pos) mesh.position.copy(pos);
    mesh.castShadow = opt.shadow !== false;
    mesh.receiveShadow = true;
    (opt.parent || body).add(mesh);
    return mesh;
  }

  // ================= kết cấu vẽ bằng canvas =================
  function blossom(g, x, y, r, c1, c2) {
    g.fillStyle = c1;
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2 - Math.PI / 2;
      g.beginPath();
      g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.32, a, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = c2; g.beginPath(); g.arc(x, y, r * 0.26, 0, Math.PI * 2); g.fill();
  }
  function cloud(g, x, y, s, P) {
    g.strokeStyle = P.emb; g.lineWidth = 3 * s; g.lineCap = 'round';
    g.beginPath();
    g.arc(x, y, 10 * s, Math.PI * 0.9, Math.PI * 2.2);
    g.arc(x + 18 * s, y + 2 * s, 8 * s, Math.PI * 1.1, Math.PI * 2.3);
    g.stroke();
    g.beginPath(); g.arc(x + 4 * s, y + 2 * s, 4 * s, 0, Math.PI * 1.6); g.stroke();
  }
  function bez(p, t) {
    const u = 1 - t;
    return [0, 1].map(i => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]);
  }
  function bezD(p, t) {
    const u = 1 - t;
    return [0, 1].map(i => 3 * u * u * (p[1][i] - p[0][i]) + 6 * u * t * (p[2][i] - p[1][i]) + 3 * t * t * (p[3][i] - p[2][i]));
  }
  function phoenix(g, cx, cy, s, P) {
    const gold = g.createLinearGradient(cx - 120 * s, cy - 150 * s, cx + 120 * s, cy + 200 * s);
    gold.addColorStop(0, P.embL); gold.addColorStop(0.5, P.emb); gold.addColorStop(1, P.embD);
    g.save(); g.translate(cx, cy); g.scale(s, s);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const plumes = [
      [[-10, 40], [-80, 140], [40, 220], [-30, 420]],
      [[0, 40], [-20, 160], [90, 230], [60, 440]],
      [[10, 36], [60, 140], [150, 200], [130, 400]],
      [[-16, 36], [-130, 120], [-60, 250], [-110, 380]],
      [[16, 30], [120, 90], [190, 160], [190, 330]],
    ];
    for (const [i, p] of plumes.entries()) {
      for (let k = 0; k < 3; k++) {
        g.strokeStyle = k === 0 ? P.embD : (k === 1 ? gold : P.embL);
        g.lineWidth = [16, 11, 3][k];
        g.beginPath(); g.moveTo(...p[0]); g.bezierCurveTo(...p[1], ...p[2], ...p[3]); g.stroke();
      }
      g.strokeStyle = P.emb; g.lineWidth = 2.2;
      for (let t = 0.15; t < 0.95; t += 0.07) {
        const pt = bez(p, t), d = bezD(p, t);
        const L = Math.hypot(d[0], d[1]) || 1, nx = -d[1] / L, ny = d[0] / L;
        const len = 16 + 10 * Math.sin(t * 9 + i);
        g.beginPath(); g.moveTo(pt[0], pt[1]);
        g.lineTo(pt[0] + nx * len + d[0] / L * 8, pt[1] + ny * len + d[1] / L * 8);
        g.moveTo(pt[0], pt[1]);
        g.lineTo(pt[0] - nx * len + d[0] / L * 8, pt[1] - ny * len + d[1] / L * 8);
        g.stroke();
      }
      const e = p[3];
      g.fillStyle = gold; g.beginPath(); g.ellipse(e[0], e[1], 15, 22, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = P.embD; g.beginPath(); g.ellipse(e[0], e[1] + 2, 8, 12, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = P.embL; g.beginPath(); g.ellipse(e[0], e[1] + 3, 3.5, 5, 0, 0, Math.PI * 2); g.fill();
    }
    for (const side of [-1, 1]) {
      for (let row = 0; row < 3; row++) {
        for (let f = 0; f < 7; f++) {
          const a = (-0.2 - f * 0.17) * Math.PI * 0.5;
          const len = 95 - row * 24 - f * 4;
          const bx = side * (12 + row * 6), by = -6 - row * 8;
          g.save(); g.translate(bx, by); g.rotate(side * (a + 0.2) - (side > 0 ? 0 : Math.PI));
          g.scale(side > 0 ? 1 : -1, 1);
          g.fillStyle = row === 0 ? P.embD : (row === 1 ? gold : P.embL);
          g.beginPath(); g.ellipse(len * 0.55, 0, len * 0.55, 9 - row * 1.5, 0, 0, Math.PI * 2); g.fill();
          g.restore();
        }
      }
    }
    g.fillStyle = gold; g.beginPath(); g.ellipse(0, 10, 26, 44, 0.15, 0, Math.PI * 2); g.fill();
    g.strokeStyle = P.embD; g.lineWidth = 2;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(0, 0 + k * 14, 14, 0.3, Math.PI - 0.3); g.stroke(); }
    g.strokeStyle = gold; g.lineWidth = 16;
    g.beginPath(); g.moveTo(4, -24); g.bezierCurveTo(30, -70, -10, -90, 18, -122); g.stroke();
    g.fillStyle = gold; g.beginPath(); g.ellipse(24, -128, 14, 11, -0.3, 0, Math.PI * 2); g.fill();
    g.fillStyle = P.embD; g.beginPath(); g.moveTo(36, -132); g.lineTo(54, -124); g.lineTo(36, -122); g.fill();
    g.fillStyle = P.embD; g.beginPath(); g.arc(27, -131, 2.6, 0, Math.PI * 2); g.fill();
    g.strokeStyle = P.embL; g.lineWidth = 3.5;
    for (let k = 0; k < 3; k++) {
      g.beginPath(); g.moveTo(16, -136);
      g.quadraticCurveTo(-4 - k * 8, -160 - k * 6, 8 - k * 12, -176 + k * 6); g.stroke();
      g.fillStyle = P.embL; g.beginPath(); g.arc(8 - k * 12, -176 + k * 6, 4, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  // hoạ tiết dệt chìm của gấm (một ô 64 px trên tấm vải 512 px), dùng chung cho màu và vân nổi
  function jacquardTile(g, x0, y0, s, fill) {
    g.save(); g.translate(x0, y0); g.scale(s, s);
    g.fillStyle = fill; g.strokeStyle = fill; g.lineWidth = 3;
    // vòng tròn chữ thọ cách điệu + bốn cánh mây
    g.beginPath(); g.arc(32, 32, 13, 0, Math.PI * 2); g.stroke();
    g.fillRect(30, 21, 4, 22); g.fillRect(21, 30, 22, 4);
    for (const [cx, cy] of [[0, 0], [64, 0], [0, 64], [64, 64]]) { g.beginPath(); g.arc(cx, cy, 8, 0, Math.PI * 2); g.fill(); }
    g.beginPath(); g.arc(32, 0, 4, 0, Math.PI * 2); g.arc(32, 64, 4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(0, 32, 4, 0, Math.PI * 2); g.arc(64, 32, 4, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function laceLayer(g, w, h, top, col, scale = 1) {
    // ren: lưới lục giác mảnh + bông ren tròn (vòng cánh nhỏ quanh nhuỵ) xen lá cuộn
    g.save();
    g.strokeStyle = col; g.globalAlpha = 0.3; g.lineWidth = 0.9 * scale;
    const st = 9 * scale;
    for (let y = top, r = 0; y < h + st; y += st * 0.866, r++) {
      for (let x = (r % 2) * st / 2; x < w + st; x += st) {
        g.beginPath(); g.arc(x, y, st * 0.5, 0, Math.PI * 2); g.stroke();
      }
    }
    g.globalAlpha = 0.9; g.lineWidth = 1.8 * scale;
    const T = 72 * scale;
    for (let y = top + T / 2, r = 0; y < h; y += T, r++) {
      for (let x = (r % 2 ? T : T / 2); x < w + T / 2; x += T) {
        const R = 14 * scale;
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * Math.PI * 2;
          g.beginPath(); g.arc(x + Math.cos(a) * R, y + Math.sin(a) * R, 5.5 * scale, 0, Math.PI * 2); g.stroke();
        }
        g.beginPath(); g.arc(x, y, 7 * scale, 0, Math.PI * 2); g.stroke();
        g.fillStyle = col; g.beginPath(); g.arc(x, y, 3 * scale, 0, Math.PI * 2); g.fill();
        // lá cuộn nối sang bông bên cạnh
        g.beginPath(); g.moveTo(x + R + 6 * scale, y);
        g.bezierCurveTo(x + T * 0.4, y - 16 * scale, x + T * 0.55, y + 16 * scale, x + T - R - 6 * scale, y + T / 2 - 6 * scale); g.stroke();
      }
    }
    g.restore();
  }
  function laceHem(g, w, h, col) {
    g.save(); g.fillStyle = col; g.strokeStyle = col; g.globalAlpha = 0.9;
    const band = 70;
    g.globalAlpha = 0.35; g.fillRect(0, h - band, w, band); g.globalAlpha = 0.95; g.lineWidth = 2;
    for (let x = 0; x < w; x += 32) {
      g.beginPath(); g.arc(x + 16, h - band, 16, Math.PI, 0); g.stroke();
      g.beginPath(); g.arc(x + 16, h - band + 26, 7, 0, Math.PI * 2); g.stroke();
    }
    g.restore();
  }

  const Y_TOP = 1.40, Y_WAIST = 1.03, Y_BOT_F = 0.10, Y_BOT_B = 0.12;
  const hbPx = (h, front) => Math.round(h * (Y_TOP - Y_WAIST) / (Y_TOP - (front ? Y_BOT_F : Y_BOT_B)));

  function upperEmb(g, w, hb, P, front) {
    if (front) {
      g.strokeStyle = P.emb; g.lineWidth = 6; g.lineCap = 'round';
      const q = [[w * 0.5, 2], [w * 0.42, hb * 0.22], [w * 0.10, hb * 0.36]];
      g.beginPath(); g.moveTo(...q[0]); g.quadraticCurveTo(...q[1], ...q[2]); g.stroke();
      g.strokeStyle = P.emb; g.lineWidth = 3.5;
      g.beginPath(); g.moveTo(w * 0.70, hb * 0.66); g.quadraticCurveTo(w * 0.63, hb * 0.48, w * 0.67, hb * 0.34); g.stroke();
      blossom(g, w * 0.67, hb * 0.34, 20, P.emb, P.embL); blossom(g, w * 0.74, hb * 0.50, 14, P.emb, P.embL); blossom(g, w * 0.62, hb * 0.53, 11, P.emb, P.embL);
    } else {
      phoenix(g, w * 0.5, hb * 0.5, 0.55, P);
    }
  }
  function goldBorders(g, w, h, top, P) {
    g.fillStyle = P.emb; g.fillRect(0, top, 10, h - top); g.fillRect(w - 10, top, 10, h - top);
    g.fillStyle = P.embD; g.fillRect(10, top, 3, h - top); g.fillRect(w - 13, top, 3, h - top);
    g.fillStyle = P.emb; g.fillRect(0, h - 46, w, 46);
    g.fillStyle = P.embD; g.fillRect(0, h - 50, w, 4);
    g.fillStyle = P.embL;
    for (let x = 14; x < w; x += 28) {
      g.beginPath(); g.moveTo(x, h - 38); g.lineTo(x + 9, h - 23); g.lineTo(x, h - 8); g.lineTo(x - 9, h - 23); g.fill();
    }
  }
  function placketLine(g, w, hb, P) {
    // đường cài khuy chéo từ cổ sang nách (áo trơn: chỉ viền cùng màu, đậm hơn)
    g.strokeStyle = P.dark; g.lineWidth = 3; g.lineCap = 'round';
    const q = [[w * 0.5, 2], [w * 0.42, hb * 0.22], [w * 0.10, hb * 0.36]];
    g.beginPath(); g.moveTo(...q[0]); g.quadraticCurveTo(...q[1], ...q[2]); g.stroke();
  }

  function palette() {
    const base = outfit.mau.hex, e = EMB[outfit.mau.id] || EMB.do;
    return { base, dark: hexMix(base, '#000000', 0.22), light: hexMix(base, '#ffffff', 0.25),
      emb: e.emb, embL: hexMix(e.emb, '#ffffff', 0.45), embD: hexMix(e.emb, '#000000', 0.3), lace: e.lace };
  }
  function drawPanel(g, w, h, front) {
    const P = palette(), hb = hbPx(h, front);
    g.globalAlpha = 1;
    g.fillStyle = P.base; g.fillRect(0, 0, w, h);
    if (outfit.vai === 'gam') {
      const jc = hexMix(P.base, '#000000', 0.18);
      const jl = hexMix(P.base, '#ffffff', 0.16);
      for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { jacquardTile(g, x + 1, y + 1, 1, jl); jacquardTile(g, x, y, 1, jc); }
    }
    placketLine(g, w, hb, P);
    if (outfit.hoa === 'hoa-nhi') {
      for (let x = 24, c = 0; x < w; x += 48, c++) for (let y = (c % 2 ? 20 : 48); y < h; y += 56) blossom(g, x, y, 7, P.emb, P.embL);
    } else if (outfit.hoa === 'hoa-lon') {
      upperEmb(g, w, hb, P, front);
      if (front) {
        g.save(); g.translate(0, hb); g.scale(1, (h - hb) / 1024);
        for (const [x, y, r] of [[70, 880, 30], [440, 900, 26], [150, 940, 18], [400, 790, 20], [60, 740, 16], [460, 560, 16], [50, 480, 14]]) blossom(g, x, y, r, P.emb, P.embL);
        cloud(g, 70, 140, 1.4, P); cloud(g, 380, 210, 1.2, P); cloud(g, 400, 620, 1.1, P);
        phoenix(g, 250, 330, 1.25, P);
        g.restore();
      } else {
        for (let i = 0; i < 14; i++) {
          const x = 60 + (i * 137) % 400, y = hb + 120 + (i * 263) % (h - hb - 260);
          blossom(g, x, y, 10, P.emb, P.embL);
        }
      }
      goldBorders(g, w, h, hb, P);
    } else if (outfit.hoa === 'ren') {
      laceLayer(g, w, h, 0, P.lace);
      laceHem(g, w, h, P.lace);
    }
  }

  function canvasTex(w, h, repeat) {
    const c = makeCanvas(w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    return { c, t };
  }
  const TW = quality === 'low' ? 384 : 512, TH = TW * 3;
  const texF = canvasTex(TW, TH), texB = canvasTex(TW, TH), texS = canvasTex(128, 128, true);
  // ô hoạ tiết cho tay áo
  function drawSleeveTile() {
    const g = texS.c.getContext('2d'), P = palette(), s = 128;
    g.fillStyle = P.base; g.fillRect(0, 0, s, s);
    if (outfit.vai === 'gam') {
      const jc = hexMix(P.base, '#000000', 0.18), jl = hexMix(P.base, '#ffffff', 0.16);
      jacquardTile(g, 1, 1, 1, jl); jacquardTile(g, 0, 0, 1, jc); jacquardTile(g, 65, 65, 1, jl); jacquardTile(g, 64, 64, 1, jc);
      jacquardTile(g, 65, 1, 1, jl); jacquardTile(g, 64, 0, 1, jc); jacquardTile(g, 1, 65, 1, jl); jacquardTile(g, 0, 64, 1, jc);
    }
    if (outfit.hoa === 'hoa-nhi') { blossom(g, 32, 32, 7, P.emb, P.embL); blossom(g, 96, 96, 7, P.emb, P.embL); }
    else if (outfit.hoa === 'hoa-lon') { blossom(g, 64, 64, 12, P.emb, P.embL); }
    else if (outfit.hoa === 'ren') { laceLayer(g, s, s, 0, P.lace, 1); }
    texS.t.needsUpdate = true;
  }
  texS.t.repeat.set(3, 8);

  // mặt nạ khoét cổ (trắng = giữ, đen = khoét)
  const AW = 256, AH = 768;
  const alF = canvasTex(AW, AH), alB = canvasTex(AW, AH);
  alF.t.colorSpace = alB.t.colorSpace = THREE.NoColorSpace;
  function drawCut(g, front) {
    g.fillStyle = '#fff'; g.fillRect(0, 0, AW, AH);
    const cut = COLLAR[outfit.co].cut; if (!cut) return;
    const yBot = front ? Y_BOT_F : Y_BOT_B, pxm = AH / (Y_TOP - yBot);
    let d, sw, shape;
    if (cut === 'tron') { d = front ? 0.055 : 0.022; sw = 0.62; shape = (s) => 1 - (s / sw) ** 2; }
    else if (cut === 'v') { d = front ? 0.11 : 0.022; sw = front ? 0.5 : 0.6; shape = front ? (s) => 1 - Math.abs(s) / sw : (s) => 1 - (s / sw) ** 2; }
    else { d = front ? 0.034 : 0.028; sw = 1.02; shape = (s) => 0.62 + 0.38 * (1 - s * s); }
    g.fillStyle = '#000'; g.beginPath(); g.moveTo(0, 0);
    for (let k = 0; k <= 64; k++) {
      const s = -1 + 2 * k / 64, u = (s + 1) / 2;
      const depth = Math.abs(s) <= sw ? Math.max(0, d * shape(s)) : 0;
      g.lineTo(u * AW, depth * pxm);
    }
    g.lineTo(AW, 0); g.closePath(); g.fill();
  }

  // vân vải (normal map) theo kiểu dệt
  const nmCache = {};
  function normalTex(kind) {
    if (nmCache[kind]) return nmCache[kind];
    const S = 256, c = makeCanvas(S, S), g = c.getContext('2d');
    const H = new Float32Array(S * S);
    const TAU = Math.PI * 2;
    if (kind === 'jacquard') {
      const hc = makeCanvas(S, S), hg = hc.getContext('2d');
      hg.fillStyle = '#000'; hg.fillRect(0, 0, S, S);
      hg.filter = 'blur(3px)';
      jacquardTile(hg, 0, 0, S / 64, '#fff');
      const d = hg.getImageData(0, 0, S, S).data;
      for (let i = 0; i < S * S; i++) H[i] = d[i * 4] / 255 + 0.08 * Math.sin((i % S) / S * TAU * 64) * Math.sin(((i / S) | 0) / S * TAU * 64);
    } else {
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const u = x / S * TAU, v = y / S * TAU;
        let h;
        if (kind === 'fine') h = 0.5 * Math.sin(u * 16) * Math.sin(v * 16) + 0.15 * Math.sin(u * 3 + v * 2);
        else if (kind === 'knit') h = Math.sin(u * 12 + 2.2 * Math.abs(Math.sin(v * 10))) * 0.6;
        else if (kind === 'twill') h = Math.sin((u + v) * 12) * 0.7 + 0.2 * Math.sin(u * 24);
        else h = Math.max(Math.abs(Math.sin(u * 14)), Math.abs(Math.sin(v * 14)));  // mesh
        H[y * S + x] = h;
      }
    }
    const img = g.createImageData(S, S), D = img.data;
    const str = 2.2;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const hx = H[y * S + ((x + 1) % S)] - H[y * S + ((x - 1 + S) % S)];
      const hy = H[((y + 1) % S) * S + x] - H[((y - 1 + S) % S) * S + x];
      let nx = -hx * str, ny = hy * str, nz = 1; const L = Math.hypot(nx, ny, nz);
      nx /= L; ny /= L; nz /= L;
      const k = (y * S + x) * 4;
      D[k] = (nx * 0.5 + 0.5) * 255; D[k + 1] = (ny * 0.5 + 0.5) * 255; D[k + 2] = (nz * 0.5 + 0.5) * 255; D[k + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
    nmCache[kind] = t;
    return t;
  }

  // ================= vật liệu vải =================
  function fabricMat(map, alphaMap) {
    return new THREE.MeshPhysicalMaterial({ color: 0xffffff, map, alphaMap: alphaMap || null, alphaTest: alphaMap ? 0.5 : 0,
      side: THREE.DoubleSide, roughness: 0.5, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color('#ffffff') });
  }
  const matF = fabricMat(texF.t, alF.t), matB = fabricMat(texB.t, alB.t), matS = fabricMat(texS.t), matC = fabricMat(null);
  matS.side = THREE.FrontSide;
  const fabricMats = [matF, matB, matS, matC];
  function applyFabric() {
    const f = FAB[outfit.vai], P = palette();
    const nm = normalTex(f.weave);
    for (const m of fabricMats) {
      m.roughness = f.rough;
      m.sheen = f.sheen; m.sheenRoughness = f.sheenR;
      m.sheenColor.set(hexMix(P.base, '#ffffff', 0.55));
      m.specularIntensity = f.spec;
      m.anisotropy = f.aniso; m.anisotropyRotation = Math.PI / 2;
      let n = nm;
      if (m === matS || m === matC) {
        if (m.normalMap && m.normalMap !== nm) m.normalMap.dispose();
        n = nm.clone(); n.needsUpdate = true; n.repeat.set(f.nRep[0] / 8, f.nRep[1] / 8 * 0.6);
      }
      else { nm.repeat.set(f.nRep[0], f.nRep[1]); }
      m.normalMap = n; m.normalScale.set(f.nScale, f.nScale);
      const op = Math.min(1, (f.opacity ?? 1) + (m === matS ? 0.25 : 0));
      m.transparent = op < 1; m.opacity = op; m.depthWrite = op >= 1;
      m.needsUpdate = true;
    }
    matC.color.set(P.base);
  }

  // ================= hình dáng =================
  const prof = (pts) => {
    const n = pts.length, m = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      m.push((b[0] - a[0]) / (b[1] - a[1]));
    }
    return (y) => {
      if (y <= pts[0][1]) return pts[0][0];
      for (let i = 1; i < n; i++) {
        if (y <= pts[i][1]) {
          const [r0, y0] = pts[i - 1], [r1, y1] = pts[i], h = y1 - y0, t = (y - y0) / h;
          const t2 = t * t, t3 = t2 * t;
          return (2 * t3 - 3 * t2 + 1) * r0 + (t3 - 2 * t2 + t) * h * m[i - 1]
               + (-2 * t3 + 3 * t2) * r1 + (t3 - t2) * h * m[i];
        }
      }
      return pts[n - 1][0];
    };
  };
  function lathe(pts, segs, zScale) {
    const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), segs, Math.PI, Math.PI * 2);
    g.scale(1, 1, zScale);
    g.computeVertexNormals();
    return g;
  }

  const PANTS = [[0.168, 0.0], [0.162, 0.08], [0.152, 0.35], [0.146, 0.62], [0.15, 0.82], [0.15, 0.9], [0.13, 0.97], [0.112, 1.0]];
  const pantsR = prof(PANTS);
  const pantsMat = new THREE.MeshPhysicalMaterial({ color: CREAM, roughness: 0.45, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide });
  add(lathe(PANTS, 48, 0.74), pantsMat);
  for (const sx of [-1, 1]) {
    const shoe = add(new THREE.SphereGeometry(1, 20, 12), std({ color: '#9E2A26', rough: 0.4 }), V3(sx * 0.06, 0.018, 0.115));
    shoe.scale.set(0.036, 0.022, 0.06);
  }

  const BODY = [[0.140, 0.985], [0.126, 1.03], [0.117, 1.07], [0.124, 1.12], [0.146, 1.18], [0.157, 1.225], [0.158, 1.27], [0.165, 1.305], [0.152, 1.338], [0.112, 1.366], [0.062, 1.388], [0.054, 1.40]];
  function fitBody(fit) {
    return BODY.map(([r, y]) => {
      if (fit === 'om') return [r * (y < 1.2 ? 0.95 : 0.985), y];
      if (fit === 'suong' && y < 1.22 && y > 0.99) return [r + (0.152 - r) * 0.85, y];
      return [r, y];
    });
  }
  let bodyR = prof(fitBody('vua'));

  // thân người bên dưới (lộ ra ở cổ khoét; dưới ngực là lớp lót)
  {
    const pts = fitBody('om').filter(([, y]) => y >= 1.0).map(([r, y]) => [Math.max(0.02, r - 0.007), y]);
    pts.push([0.046, 1.405], [0.038, 1.42]);
    const g = lathe(pts, 48, 0.68);
    const col = [], p = g.attributes.position, cs = new THREE.Color(SKIN), cl = new THREE.Color(LINING);
    for (let i = 0; i < p.count; i++) { const c = p.getY(i) > 1.295 ? cs : cl; col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    add(g, std({ color: '#ffffff', rough: 0.7, vc: true }), null);
  }
  // cổ người
  add(new THREE.CylinderGeometry(0.036, 0.041, 0.15, 24), std({ color: SKIN, rough: 0.7 }), V3(0, 1.455, 0));

  // cổ áo đứng + viền
  const collar = add(new THREE.CylinderGeometry(0.05, 0.056, 1, 40, 1, true), matC, V3(0, 1.43, 0));
  const collarTrim = add(new THREE.TorusGeometry(0.05, 0.0035, 8, 48), std({ color: GOLD, metal: 0.6, rough: 0.35 }), V3(0, 1.46, 0));
  collarTrim.rotation.x = Math.PI / 2;
  function applyCollar() {
    const h = COLLAR[outfit.co].h;
    collar.visible = collarTrim.visible = h > 0;
    if (h > 0) {
      collar.scale.set(1, h, 0.9); collar.position.y = Y_TOP - 0.004 + h / 2;
      collarTrim.position.y = Y_TOP - 0.004 + h; collarTrim.scale.set(1, 0.9, 1);
      collarTrim.material.color.set(outfit.hoa === 'hoa-lon' ? palette().emb : palette().dark);
    }
  }

  // ================= hai vạt áo: thân giải tích + tà mô phỏng =================
  const NU = quality === 'low' ? 28 : 36;
  const N1 = 22, N2 = 14, NS = quality === 'low' ? 36 : 46;
  const NV = N1 + N2 + NS, JW = N1 + N2;   // hàng JW nằm ở eo
  function makePanel(front) {
    const yBot = front ? Y_BOT_F : Y_BOT_B, zDir = front ? 1 : -1, tailLen = Y_WAIST - yBot;
    const ys = [];
    for (let j = 0; j <= NV; j++) {
      if (j <= N1) ys.push(Y_TOP - (j / N1) * 0.12);
      else if (j <= JW) ys.push(Y_TOP - 0.12 - ((j - N1) / N2) * (Y_TOP - 0.12 - Y_WAIST));
      else ys.push(Y_WAIST - ((j - JW) / NS) * tailLen);
    }
    const C = NU + 1, nVert = C * (NV + 1);
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(nVert * 3), uv = new Float32Array(nVert * 2), idx = [];
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const k = j * C + i;
      uv[k * 2] = i / NU; uv[k * 2 + 1] = 1 - (Y_TOP - ys[j]) / (Y_TOP - yBot);
      if (i < NU && j < NV) {
        const a = k, b = k + 1, c = k + C, d = c + 1;
        if (front) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
      }
    }
    geo.setIndex(idx);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    // hình "lúc may" (local): dưới eo hơi xoè, hẹp dần sau chỗ xẻ
    const local = new Float32Array(nVert * 3);
    function shapeLocal(rows) {
      for (let j = 0; j <= rows; j++) {
        const y = ys[j];
        const v = Math.max(0, Y_WAIST - y) / tailLen;
        const R = Math.max(bodyR(y), y < 1.0 ? pantsR(y) + 0.022 : 0) + 0.06 * v;
        const open = Math.min(1, v * 6);
        const th0 = Math.PI / 2 - (Math.PI / 2 - 1.2) * open * open * (3 - 2 * open);
        const flat = Math.min(1, v * 2.5) * 0.7;
        const ZK = 0.68 + 0.06 * Math.min(1, v * 3);
        for (let i = 0; i <= NU; i++) {
          const s = i / NU * 2 - 1, th = s * th0;
          const x = Math.sin(th) * R;
          let z = Math.cos(th) * R * ZK * zDir;
          z = z * (1 - flat) + zDir * R * ZK * 0.55 * flat;
          const k = (j * C + i) * 3;
          local[k] = x; local[k + 1] = y; local[k + 2] = z;
        }
      }
    }
    // vải: các hàng từ JW-1 xuống gấu; hai hàng đầu bị ghim theo thân
    const cloth = new Cloth(C, NV - JW + 2), off = (JW - 1) * C;
    for (let i = 0; i < 2 * C; i++) cloth.pinned[i] = 1;
    const mesh = new THREE.Mesh(geo, front ? matF : matB);
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
    clothRoot.add(mesh);
    return { geo, pos, local, ys, cloth, off, shapeLocal, mesh, front };
  }
  const panels = [makePanel(true), makePanel(false)];

  // biến đổi local -> thế giới (người chỉ dịch chuyển và xoay quanh trục đứng)
  const T = { x: 0, y: 0, z: 0, c: 1, s: 0 };
  function readTransform() {
    T.x = body.position.x; T.y = body.position.y; T.z = body.position.z;
    T.c = Math.cos(body.rotation.y); T.s = Math.sin(body.rotation.y);
  }
  function placeRows(P, from, to) {
    const L = P.local, out = P.pos, C = NU + 1;
    for (let k = from * C * 3; k < (to + 1) * C * 3; k += 3) {
      const lx = L[k], ly = L[k + 1], lz = L[k + 2];
      out[k] = T.c * lx + T.s * lz + T.x;
      out[k + 1] = ly + T.y;
      out[k + 2] = -T.s * lx + T.c * lz + T.z;
    }
  }
  // va chạm: quần (elip theo chiều cao) và mặt sàn
  const RT = new Float32Array(300);
  function buildRadiusTable() { for (let i = 0; i < 300; i++) { const y = i * 0.005; RT[i] = y < 1.0 ? pantsR(y) : bodyR(y); } }
  // "nếp nhớ" của vải: kéo rất nhẹ về dáng rủ tự nhiên, để tà trở về phía trước sau khi gió tắt
  const MEM = 0.006;
  let memNow = null;
  function collide(p, pin, n) {
    const mem = memNow;
    for (let i = 0; i < n; i++) {
      if (pin[i]) continue;
      const k = i * 3;
      const dx = p[k] - T.x, dz = p[k + 2] - T.z;
      let lx = T.c * dx - T.s * dz, lz = T.s * dx + T.c * dz;
      let ly = p[k + 1] - T.y;
      if (mem) { lx += (mem[k] - lx) * MEM; ly += (mem[k + 1] - ly) * MEM; lz += (mem[k + 2] - lz) * MEM; }
      if (ly < 0.006) ly = 0.006;
      const ri = Math.max(0, Math.min(299, (ly / 0.005) | 0));
      const rx = RT[ri] + 0.012, rz = RT[ri] * (ly < 1.0 ? 0.74 : 0.68) + 0.012;
      const e = (lx / rx) ** 2 + (lz / rz) ** 2;
      if (e < 1) { const sc = 1 / Math.sqrt(e || 1e-6); lx *= sc; lz *= sc; }
      p[k] = T.c * lx + T.s * lz + T.x;
      p[k + 1] = ly + T.y;
      p[k + 2] = -T.s * lx + T.c * lz + T.z;
    }
  }
  function copyClothToGeo(P) {
    P.pos.set(P.cloth.pos.subarray(2 * (NU + 1) * 3), (JW + 1) * (NU + 1) * 3);
  }
  function resetCloth(prewarm = 90) {
    readTransform(); buildRadiusTable();
    for (const P of panels) {
      P.shapeLocal(NV);
      placeRows(P, 0, NV);
      P.cloth.pos.set(P.pos.subarray(P.off * 3));
      P.cloth.setRest();
      // hình lúc may hơi xoè nên đường dọc dài hơn khi buông thẳng: thu chiều dài nghỉ để gấu cách sàn như rập
      const cp = P.cloth.pos, C = NU + 1, mid = NU >> 1;
      let L = 0;
      for (let j = 1; j < P.cloth.rows - 1; j++) {
        const a = (j * C + mid) * 3, b = ((j + 1) * C + mid) * 3;
        L += Math.hypot(cp[b] - cp[a], cp[b + 1] - cp[a + 1], cp[b + 2] - cp[a + 2]);
      }
      const want = Y_WAIST - (P.front ? Y_BOT_F : Y_BOT_B) + 0.03;
      const k = Math.min(1, want / L);
      for (let c = 0; c < P.cloth.m; c++) P.cloth.rest[c] *= (P.cloth.ct[c] === 0 && Math.abs(P.cloth.ca[c] - P.cloth.cb[c]) === 1) ? 1 : k;
      P.cloth.computeTethers(1);
    }
    const f = simParams(0);
    for (const P of panels) P.mem = null;
    for (let s = 0; s < prewarm; s++) for (const P of panels) { memNow = null; P.cloth.step(1 / 60, f, s / 60, collide); }
    for (const P of panels) {
      const c = P.cloth.pos, m = new Float32Array(c.length);
      for (let k = 0; k < c.length; k += 3) {
        const dx = c[k] - T.x, dz = c[k + 2] - T.z;
        m[k] = T.c * dx - T.s * dz; m[k + 1] = c[k + 1] - T.y; m[k + 2] = T.s * dx + T.c * dz;
      }
      P.mem = m;
    }
    for (const P of panels) { copyClothToGeo(P); P.geo.attributes.position.needsUpdate = true; P.geo.computeVertexNormals(); }
  }
  const wind = new THREE.Vector3();
  function simParams(windAmt) {
    const s = FAB[outfit.vai].sim;
    return { iter: quality === 'low' ? 6 : 9, damping: s.damping, stretch: 1, shear: s.shear, bend: s.bend, gravity: 9.8,
      wind: [wind.x * windAmt, wind.y * windAmt, wind.z * windAmt], windGain: s.windGain };
  }

  // ================= tay áo =================
  function taperTube(points, r0, r1, rMid) {
    const curve = new THREE.CatmullRomCurve3(points);
    const N = 48, M = 20;
    const fr = curve.computeFrenetFrames(N, false);
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, P = curve.getPointAt(t);
      const r = t < 0.5 ? r0 + (rMid - r0) * (t / 0.5) : rMid + (r1 - rMid) * ((t - 0.5) / 0.5);
      for (let j = 0; j <= M; j++) {
        const a = j / M * Math.PI * 2;
        const n = fr.normals[i].clone().multiplyScalar(Math.cos(a)).add(fr.binormals[i].clone().multiplyScalar(Math.sin(a)));
        pos.push(P.x + n.x * r, P.y + n.y * r, P.z + n.z * r);
        uv.push(j / M, t);
        if (i < N && j < M) { const k = i * (M + 1) + j; idx.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    return { g, curve };
  }
  const cuffs = [];
  for (const sx of [-1, 1]) {
    const pts = [V3(0.125 * sx, 1.318, 0.0), V3(0.172 * sx, 1.275, 0.0), V3(0.188 * sx, 1.165, 0.01),
                 V3(0.182 * sx, 1.07, 0.055), V3(0.11 * sx, 1.0, 0.155), V3(0.045 * sx, 0.982, 0.185)];
    const { g, curve } = taperTube(pts, 0.038, 0.025, 0.033);
    add(g, matS);
    const end = curve.getPointAt(0.985), tan = curve.getTangentAt(0.985);
    const cuff = add(new THREE.TorusGeometry(0.026, 0.0035, 8, 32), std({ color: GOLD, metal: 0.6, rough: 0.35 }), end);
    cuff.lookAt(end.clone().add(tan)); cuffs.push(cuff);
    const hand = add(new THREE.SphereGeometry(1, 20, 14), std({ color: SKIN, rough: 0.7 }), end.clone().add(tan.clone().multiplyScalar(0.02)));
    hand.scale.set(0.022, 0.027, 0.03);
  }

  // ================= đầu =================
  const H = V3(0, 1.595, 0.0), HR = V3(0.104, 0.126, 0.112);
  const headGeo = new THREE.SphereGeometry(1, 48, 36);
  {
    const p = headGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y < 0) { const k = 1 - 0.32 * (-y) ** 1.6; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * (1 - 0.1 * (-y))); }
    }
    headGeo.computeVertexNormals();
  }
  const head = new THREE.Group(); head.position.copy(H); body.add(head);
  add(headGeo, std({ color: SKIN, rough: 0.65 }), null, { parent: head }).scale.copy(HR);
  function onHead(lat, lon, lift = 0) {
    let x = Math.sin(lon) * Math.cos(lat), y = Math.sin(lat), z = Math.cos(lon) * Math.cos(lat);
    if (y < 0) { const k = 1 - 0.32 * (-y) ** 1.6; x *= k; z *= 1 - 0.1 * (-y); }
    return V3(x * HR.x * (1 + lift), y * HR.y * (1 + lift), z * HR.z * (1 + lift));
  }
  function feature(geoScale, lat, lon, o, lift = 0.0, rotZ = 0) {
    const mat = o.transparent ? new THREE.MeshStandardMaterial({ color: o.color, transparent: true, opacity: o.opacity, depthWrite: false, roughness: 0.8 }) : std(o);
    const m = add(new THREE.SphereGeometry(1, 16, 10), mat, onHead(lat, lon, lift), { parent: head, shadow: false });
    m.scale.set(...geoScale);
    const n = onHead(lat, lon, 1).sub(onHead(lat, lon, 0)).normalize();
    head.updateMatrixWorld(true);
    m.lookAt(head.localToWorld(m.position.clone().add(n)));
    m.rotateZ(rotZ);
    return m;
  }
  const eyes = [];
  for (const sx of [-1, 1]) {
    eyes.push(feature([0.016, 0.025, 0.006], -0.06, sx * 0.37, { color: '#2B1B17', rough: 0.3 }, 0.0, sx * 0.35));
    eyes.push(feature([0.0055, 0.0055, 0.003], 0.01, sx * 0.37 - sx * 0.03, { color: '#ffffff', rough: 0.2 }, 0.07));
    feature([0.02, 0.0028, 0.003], 0.11, sx * 0.385, { color: '#2B1B17' }, 0.03, sx * 0.1);
    feature([0.019, 0.003, 0.003], 0.2, sx * 0.36, { color: '#4A3426' }, 0.02, sx * -0.12);
    feature([0.024, 0.016, 0.003], -0.24, sx * 0.55, { color: '#F08F86', transparent: true, opacity: 0.35 }, 0.02);
  }
  feature([0.005, 0.006, 0.004], -0.2, 0, { color: '#EBC2A6', rough: 0.7 }, 0.0);
  feature([0.012, 0.0045, 0.005], -0.41, 0, { color: '#C0392F', rough: 0.4 }, 0.0);
  feature([0.01, 0.005, 0.005], -0.46, 0, { color: '#B23229', rough: 0.4 }, -0.01);
  for (const sx of [-1, 1]) {
    add(new THREE.SphereGeometry(1, 14, 10), std({ color: SKIN, rough: 0.7 }), onHead(-0.1, sx * 1.62, -0.04), { parent: head }).scale.set(0.01, 0.02, 0.014);
    const ep = onHead(-0.3, sx * 1.5, 0.08);
    add(new THREE.SphereGeometry(0.0075, 12, 8), std({ color: GOLD, metal: 0.8, rough: 0.25 }), ep, { parent: head });
    add(new THREE.SphereGeometry(0.0055, 12, 8), std({ color: '#F3EEE6', metal: 0.1, rough: 0.2 }), ep.clone().add(V3(0, -0.017, 0)), { parent: head });
  }
  const hairGeo = new THREE.SphereGeometry(1, 48, 36);
  {
    const p = hairGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const face = z > 0.12 && y < 0.62 - 0.25 * Math.abs(x);
      const low = y < -0.18 && z > -0.45;
      if (face || low) { p.setXYZ(i, x * 0.8, y * 0.8, z * 0.8); }
      else if (y < 0) { const k = 1 - 0.25 * (-y) ** 1.6; p.setX(i, x * k); }
    }
    hairGeo.computeVertexNormals();
  }
  const hairMat = std({ color: HAIR, rough: 0.42 });
  add(hairGeo, hairMat, V3(0, 0.006, -0.006), { parent: head }).scale.set(HR.x * 1.07, HR.y * 1.05, HR.z * 1.06);
  add(new THREE.SphereGeometry(0.048, 24, 16), hairMat, V3(0, -0.055, -0.105), { parent: head }).scale.set(1.1, 0.9, 0.85);

  // ================= đồ cưới: khăn đóng, kiềng, bó hoa =================
  const wedding = new THREE.Group(); body.add(wedding);
  const khanMat = fabricMat(null); khanMat.side = THREE.FrontSide;
  const khanDark = new THREE.MeshPhysicalMaterial({ color: '#7a1e1c', roughness: 0.5, sheen: 1, sheenRoughness: 0.4 });
  const khan = new THREE.Group(); khan.position.set(0, 0.07, 0.0); khan.rotation.x = -0.22; head.add(khan);
  {
    const R = 0.108, r = 0.036;
    const g = new THREE.TorusGeometry(R, r, 24, 140);
    const p = g.attributes.position, tmp = V3(0, 0, 0);
    for (let i = 0; i < p.count; i++) {
      tmp.fromBufferAttribute(p, i);
      const u = Math.atan2(tmp.y, tmp.x);
      const cx = Math.cos(u) * R, cy = Math.sin(u) * R;
      const dx = tmp.x - cx, dy = tmp.y - cy, dz = tmp.z;
      const v = Math.atan2(dz, Math.hypot(tmp.x, tmp.y) - R);
      const k = 1 + 0.1 * Math.sin(16 * u + 1.6 * v);
      p.setXYZ(i, cx + dx * k, cy + dy * k, dz * k * 1.25);
    }
    g.computeVertexNormals();
    const ring = add(g, khanMat, null, { parent: khan }); ring.rotation.x = Math.PI / 2;
    add(new THREE.SphereGeometry(0.1, 32, 12, 0, Math.PI * 2, 0, 0.9), khanDark, V3(0, -0.035, 0), { parent: khan }).scale.set(1, 0.7, 1);
    for (const sx of [-1, 1]) {
      const pts = [];
      for (let t = 0; t <= 1; t += 0.1) { const a = sx * (0.85 - t * 1.0), rr = R + r * 0.95; pts.push(V3(Math.sin(a) * rr, 0.03 - t * 0.055, Math.cos(a) * rr)); }
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.012, 8, false), khanMat, null, { parent: khan });
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => q.clone().multiplyScalar(1.012).add(V3(0, 0.004, 0)))), 24, 0.0035, 6, false),
        std({ color: GOLD, metal: 0.6, rough: 0.35 }), null, { parent: khan });
    }
    add(new THREE.SphereGeometry(0.009, 16, 10), std({ color: GOLD, metal: 0.8, rough: 0.25 }), V3(0, -0.03, R + r + 0.004), { parent: khan });
  }
  const kieng = new THREE.Group(); kieng.position.set(0, 1.392, 0.004); kieng.rotation.x = 0.32; wedding.add(kieng);
  {
    const ring = add(new THREE.TorusGeometry(0.074, 0.0085, 12, 64), std({ color: GOLD, metal: 0.85, rough: 0.25 }), null, { parent: kieng });
    ring.rotation.x = Math.PI / 2; ring.scale.set(1, 0.82, 1);
    for (const sx of [-1, 1]) add(new THREE.SphereGeometry(0.012, 14, 10), std({ color: GOLD, metal: 0.85, rough: 0.25 }), V3(sx * 0.018, 0, 0.061), { parent: kieng }).scale.set(1, 1, 0.8);
    add(new THREE.SphereGeometry(0.009, 14, 10), std({ color: '#C0392F', metal: 0.1, rough: 0.2 }), V3(0, -0.02, 0.064), { parent: kieng });
  }
  {
    const b = new THREE.Group(); b.position.set(0, 0.99, 0.225); b.rotation.x = 0.35; b.scale.setScalar(1.2); wedding.add(b); b.updateMatrixWorld(true);
    const petal = new THREE.MeshPhysicalMaterial({ color: '#FBF4E8', roughness: 0.6, sheen: 1, sheenColor: new THREE.Color('#ffffff') });
    const petal2 = new THREE.MeshPhysicalMaterial({ color: '#E7D7BC', roughness: 0.6, sheen: 1 });
    const ribbon = new THREE.MeshPhysicalMaterial({ color: '#E9D7B4', roughness: 0.4, sheen: 1, side: THREE.DoubleSide });
    add(new THREE.CylinderGeometry(0.016, 0.012, 0.11, 12), std({ color: '#6E8C5E' }), V3(0, -0.07, -0.01), { parent: b });
    add(new THREE.TorusGeometry(0.02, 0.008, 8, 20), ribbon, V3(0, -0.035, 0.01), { parent: b }).scale.set(1.4, 0.7, 0.6);
    for (const sx of [-1, 1]) add(new THREE.PlaneGeometry(0.014, 0.13), ribbon, V3(sx * 0.012, -0.1, 0.012), { parent: b }).rotation.z = sx * 0.18;
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2;
      const leaf = add(new THREE.SphereGeometry(1, 12, 8), std({ color: LEAF, rough: 0.6 }), V3(Math.cos(a) * 0.055, Math.sin(a) * 0.03, Math.sin(a) * 0.04 - 0.005), { parent: b });
      leaf.scale.set(0.012, 0.03, 0.006); leaf.lookAt(b.localToWorld(leaf.position.clone().multiplyScalar(3))); leaf.rotateX(Math.PI / 2);
    }
    const roses = [[0, 0.03, 0.02, 0.027], [-0.035, 0.015, 0.015, 0.024], [0.035, 0.015, 0.015, 0.024],
                   [-0.02, -0.018, 0.022, 0.023], [0.02, -0.018, 0.022, 0.023], [0, 0.0, 0.04, 0.025],
                   [-0.05, -0.012, -0.005, 0.02], [0.05, -0.012, -0.005, 0.02], [0, 0.05, -0.01, 0.021]];
    for (const [x, y, z, r] of roses) {
      add(new THREE.SphereGeometry(r, 18, 12), petal, V3(x, y, z), { parent: b });
      for (let k = 0; k < 2; k++) {
        const pet = add(new THREE.TorusGeometry(r * (0.55 - k * 0.25), r * 0.13, 6, 20), petal2, V3(x, y, z).add(V3(x, y, z + 0.05).normalize().multiplyScalar(r * (0.82 + k * 0.1))), { parent: b, shadow: false });
        pet.lookAt(b.localToWorld(V3(x, y, z).multiplyScalar(2.2).add(V3(0, 0, 0.05))));
      }
    }
    for (const [x, y, z] of [[-0.018, 0.045, 0.012], [0.025, 0.048, 0.0], [-0.055, 0.012, 0.0], [0.058, 0.01, 0.0], [0.0, -0.035, 0.04]])
      add(new THREE.SphereGeometry(0.008, 10, 8), std({ color: '#C94A3F', rough: 0.5 }), V3(x, y, z), { parent: b });
  }
  function setWedding(on) { wedding.visible = on; khan.visible = on; }
  setWedding(false);

  // ================= điều khiển =================
  function drawStitches(g) {
    const st = outfit.stitches; if (!st || !st.length) return;
    const pxv = TH / (Y_TOP - Y_BOT_F), pxu = TW / 0.5, P = palette();
    g.save(); g.lineCap = 'round';
    g.strokeStyle = hexMix(P.base, '#000000', 0.25); g.globalAlpha = 0.5; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, TH - 0.045 * pxv); g.lineTo(TW, TH - 0.045 * pxv); g.stroke();
    g.globalAlpha = 1; g.lineWidth = 3;
    for (const m of st) {
      const x = m.f * TW + m.ex * pxu, y = TH - (0.03 + m.ey) * pxv;
      g.strokeStyle = m.ok ? P.embL : '#f3e7da';
      g.beginPath(); g.moveTo(x - 7, y + 5); g.lineTo(x + 7, y - 5); g.stroke();
    }
    g.restore();
  }
  function redrawAll() {
    drawPanel(texF.c.getContext('2d'), TW, TH, true); drawStitches(texF.c.getContext('2d')); texF.t.needsUpdate = true;
    drawPanel(texB.c.getContext('2d'), TW, TH, false); texB.t.needsUpdate = true;
    drawSleeveTile();
    drawCut(alF.c.getContext('2d'), true); alF.t.needsUpdate = true;
    drawCut(alB.c.getContext('2d'), false); alB.t.needsUpdate = true;
    khanMat.color.set(outfit.mau.hex); khanMat.sheenColor = new THREE.Color(hexMix(outfit.mau.hex, '#ffffff', 0.5));
    khanDark.color.set(hexMix(outfit.mau.hex, '#000000', 0.35));
    const ce = outfit.hoa === 'hoa-lon' ? palette().emb : GOLD;
    for (const c of cuffs) { c.visible = outfit.hoa === 'hoa-lon'; c.material.color.set(ce); }
  }
  function setOutfit(o) {
    const fitChanged = o.doOm && o.doOm !== outfit.doOm;
    outfit = { ...outfit, ...o };
    if (fitChanged) bodyR = prof(fitBody(outfit.doOm));
    applyFabric(); redrawAll(); applyCollar();
    if (fitChanged) resetCloth();
  }

  let acc = 0, simT = 0, paused = false, windAmt = 0;
  let blinkT = 2;
  function update(dt, t) {
    readTransform();
    for (const P of panels) {
      P.shapeLocal(JW);
      placeRows(P, 0, JW);
      P.cloth.pos.set(P.pos.subarray(P.off * 3, (P.off + 2 * (NU + 1)) * 3), 0);
    }
    if (!paused) {
      acc += Math.min(dt, 0.05);
      let steps = 0;
      const f = simParams(windAmt);
      while (acc >= 1 / 60 && steps < 3) {
        for (const P of panels) { memNow = P.mem; P.cloth.step(1 / 60, f, simT, collide); }
        acc -= 1 / 60; simT += 1 / 60; steps++;
      }
      if (steps === 3) acc = 0;
    }
    for (const P of panels) { copyClothToGeo(P); P.geo.attributes.position.needsUpdate = true; P.geo.computeVertexNormals(); }
    blinkT -= dt;
    let open = 1;
    if (blinkT < 0) { const k = -blinkT / 0.14; open = k < 1 ? Math.abs(1 - 2 * k) : 1; if (k >= 1) blinkT = 2.5 + Math.random() * 2.5; }
    for (let i = 0; i < eyes.length; i += 2) { eyes[i].scale.y = 0.025 * Math.max(0.08, open); eyes[i + 1].visible = open > 0.6; }
    head.rotation.z = 0.04 * Math.sin(t * 0.6);
    head.rotation.x = 0.03 + 0.02 * Math.sin(t * 0.45);
  }

  // điểm trên mép gấu tà trước (thế giới), f từ 0 đến 1 theo bề ngang; lên = độ cao trên gấu (mét)
  function hemPoint(f, up = 0.012, out = new THREE.Vector3()) {
    const P = panels[0], C = NU + 1, x = f * NU, i0 = Math.floor(x), i1 = Math.min(NU, i0 + 1), a = x - i0;
    const rowH = (Y_WAIST - Y_BOT_F) / NS, jb = NV, jt = NV - Math.max(1, Math.round(up / rowH));
    const r = up / ((jb - jt) * rowH);
    const get = (i, j, c) => P.pos[(j * C + i) * 3 + c];
    for (let c = 0; c < 3; c++) {
      const b = get(i0, jb, c) * (1 - a) + get(i1, jb, c) * a;
      const tt = get(i0, jt, c) * (1 - a) + get(i1, jt, c) * a;
      out.setComponent(c, b + (tt - b) * r);
    }
    return out;
  }

  applyFabric(); redrawAll(); applyCollar(); resetCloth(150);
  return {
    root, body, update, setOutfit, setWedding, hemPoint,
    setWind(dir, amt) { wind.copy(dir).normalize().multiplyScalar(13); windAmt = amt; },
    pause(v) { paused = v; },
    resetCloth,
    get outfit() { return outfit; },
    head,
  };
}
