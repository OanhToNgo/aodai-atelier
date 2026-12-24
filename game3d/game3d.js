// Màn thử 3D: một khách (cô dâu) trọn vòng trong tiệm may của bà.
// Luật chấm điểm, tên vải, màu, kiểu, lời khách dùng chung với bản web (../game/data.js, ../game/lang/vi.js).
import * as THREE from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';
import { buildBride, FAB } from './bride.js';
import { buildShop, BUC_CAO } from './shop.js';

const D = window.DATA, L = window.LANG && window.LANG.vi;
if (!D || !L) throw new Error('thiếu dữ liệu game (data.js, lang/vi.js)');

// ---------------- chữ ----------------
function T(path, vars) {
  let v = path.split('.').reduce((o, k) => (o == null ? o : o[k]), L);
  if (v == null) v = path.split('.').reduce((o, k) => (o == null ? o : o[k]), L.ui ? { ui: L.ui } : {});
  if (typeof v !== 'string') return v == null ? '' : v;
  return vars ? v.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '') : v;
}
const tcT = (t) => String(t).split(', ').map((x) => T('tc.' + x) || x).join(', ');
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Lời dẫn truyện của màn thử (bản nháp)
const TRUYEN = {
  vy: [
    'Bà ơi, hôm nay con mở cửa tiệm một mình.',
    'Bà dặn: áo dài đẹp nhất là chiếc hợp với người mặc. Con nhớ rồi.',
  ],
  ketTot: 'Chị cô dâu cười suốt lúc xoay trước gương. Chắc bà cũng vui lắm.',
  ketVua: 'Áo ổn rồi, nhưng con biết mình còn làm tốt hơn được. Lần sau con sẽ để ý hơn.',
  ketChua: 'Chị ấy chưa thật ưng. Con phải hỏi kỹ hơn chị muốn gì, như bà vẫn làm.',
};

// ---------------- luật (theo bản web) ----------------
const KHACH = D.khach.find((k) => k.id === 'co-dau');
const tim = (ds, id) => ds.find((x) => x.id === id) || null;
function apDungLuat(l, k) {
  if (!l.ap) return true;
  if (l.ap.khach && l.ap.khach.indexOf(k.id) < 0) return false;
  if (l.ap.dang && l.ap.dang.indexOf(k.dang) < 0) return false;
  return true;
}
const tcCuaKhach = (k, ds) => ds.find((t) => k.tieuChi.indexOf(t) >= 0) || null;
function taoC(don) {
  return { vai: tim(D.vai, don.vai), mau: tim(D.mau, don.mau), hoa: don.hoaTiet, co: don.co, tay: 'dai',
    doOm: don.doOm, doDaiTa: 'dai-qua-goi', phongCach: 'truyen-thong', viPham: 0 };
}
let cham = false;
function danhGiaLuat(l, c0) {
  let thieu = false, r;
  cham = false;
  const p = new Proxy(c0, { get(t, key) {
    const v = t[key]; if (key !== 'viPham') cham = true;
    if ((v === undefined || v === null) && key !== 'viPham') { thieu = true; return (key === 'vai' || key === 'mau') ? {} : v; }
    return v;
  } });
  try { r = l.dk(p); } catch (e) { return null; }
  return thieu ? null : !!r;
}
function cMotMuc(truong, id) {
  const c = { viPham: 0 };
  c[truong] = truong === 'vai' ? tim(D.vai, id) : truong === 'mau' ? tim(D.mau, id) : id;
  return c;
}
function tieuChiCuaMuc(truong, id) {
  const ds = [], c = cMotMuc(truong, id);
  for (const l of D.luat) if (danhGiaLuat(l, c) === true && cham) for (const t of l.tc) if (ds.indexOf(t) < 0) ds.push(t);
  return ds;
}
function phanUngMuc(truong, id) {
  const k = KHACH, c = cMotMuc(truong, id);
  let loi = null, khen = null;
  for (const l of D.luat) {
    if (!apDungLuat(l, k) || danhGiaLuat(l, c) !== true || !cham) continue;
    const tc = tcCuaKhach(k, l.tc); if (!tc) continue;
    if (l.loai === 'loi' && !loi) loi = { loai: 'loi', text: T('luat.' + l.id + '.msg') };
    if (l.loai === 'khen' && !khen) khen = { loai: 'khen', text: T('luat.' + l.id + '.msg') };
  }
  return loi || khen || { loai: 'trung', text: T('ui.khongYKien') };
}
function chamDiem(don, tam) {
  const k = KHACH, c = taoC(don);
  const dk = (l) => (tam ? danhGiaLuat(l, c) === true : l.dk(c));
  const sao = {}; k.tieuChi.forEach((t) => { sao[t] = 5; });
  const nhanXet = [];
  for (const l of D.luat) {
    if (!apDungLuat(l, k) || !dk(l)) continue;
    if (l.loai === 'loi') {
      const tc = tcCuaKhach(k, l.tc); if (!tc) continue;
      sao[tc] = Math.max(1, sao[tc] - 1);
      nhanXet.push({ loai: 'loi', tc, ten: T('luat.' + l.id + '.ten') || 'Chưa ổn', text: T('luat.' + l.id + '.msg') });
    } else nhanXet.push({ loai: 'khen', text: T('luat.' + l.id + '.msg') });
  }
  const kt = don.khauTay;
  if (kt != null) {
    const ah = D.tieuChiKhauTay.filter((t) => k.tieuChi.indexOf(t) >= 0);
    if (kt < D.khauTay.nguongTru && ah.length) {
      ah.forEach((t) => { sao[t] = Math.max(1, sao[t] - 1); });
      nhanXet.push({ loai: 'loi', tc: ah.join(', '), ten: T('ui.khauLech'), text: T('ui.khauNxXau', { d: kt }) });
    } else if (kt >= D.khauTay.nguongCong && ah.length) {
      ah.forEach((t) => { sao[t] = Math.min(5, sao[t] + 1); });
      nhanXet.push({ loai: 'khen', text: T('ui.khauNxTot', { d: kt }) });
    }
  }
  let tong = 0; k.tieuChi.forEach((t) => { tong += sao[t]; });
  tong = Math.round(tong / k.tieuChi.length * 2) / 2;
  return { sao, tong, nhanXet };
}
function saoHtml(v) {
  let h = '<span class="sao" aria-label="' + v + ' trên 5 sao">';
  for (let i = 1; i <= 5; i++) h += '<span class="' + (v >= i - 0.25 ? 'day' : '') + '">★</span>';
  return h + '</span>';
}

// ---------------- dựng cảnh ----------------
const canvas = document.getElementById('stage');
const coarse = matchMedia('(pointer: coarse)').matches;
const quality = new URLSearchParams(location.search).get('q') || ((navigator.hardwareConcurrency || 8) <= 4 ? 'low' : 'high');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  document.getElementById('dang-tai').textContent = 'Trình duyệt này không chạy được WebGL nên không hiện được bản 3D.';
  throw e;
}
let pr = Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2);
renderer.setPixelRatio(pr);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#2a1d16');
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;
scene.add(new THREE.HemisphereLight(0xfff2e2, 0x7a5c48, 0.85));
const key = new THREE.DirectionalLight(0xfff0dc, 2.5);
key.position.set(-1.8, 3.6, 2.8); key.castShadow = true;
key.shadow.mapSize.set(quality === 'low' ? 1024 : 2048, quality === 'low' ? 1024 : 2048);
Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 2.6, bottom: -1.2, near: 0.5, far: 10 });
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
scene.add(key);
const nang = new THREE.DirectionalLight(0xffe2b8, 0.9); nang.position.set(-1.7, 2.2, -3); scene.add(nang);
const rim = new THREE.DirectionalLight(0xffe6d2, 0.7); rim.position.set(2.5, 2.2, -1.5); scene.add(rim);

const shop = buildShop(THREE);
scene.add(shop.group);
const bride = buildBride(THREE, { quality });
scene.add(bride.root);

const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 40);
const VIEW = {
  tiem:  { p: [2.6, 1.9, 4.4], t: [-0.3, 1.0, -0.6] },
  cua:   { p: [0.9, 1.5, 3.6], t: [-1.2, 0.95, 0.9] },
  toan:  { p: [0.6, 1.2, 4.0], t: [0, 0.93, 0] },
  gan:   { p: [0.3, 1.38, 1.6], t: [0, 1.22, 0] },
  gau:   { p: [0.08, 0.62, 1.05], t: [0, 0.3, 0.1] },
};
const cam = { p: new THREE.Vector3(...VIEW.tiem.p), t: new THREE.Vector3(...VIEW.tiem.t), fly: null, ten: 'tiem' };
// khung nhìn tự lùi xa cho vừa màn hình (điện thoại dọc cần lùi xa hơn), tính cả phần bảng chữ che
const KHUNG = {
  toan: { t: () => new THREE.Vector3(0, 0.95, 0), dir: [0.15, 0.07, 1], hw: 0.5, hh: 1.0 },
  gan:  { t: () => new THREE.Vector3(0, 1.24, 0), dir: [0.18, 0.08, 1], hw: 0.32, hh: 0.4 },
  gau:  { t: () => bride.hemPoint(0.5, 0.05), dir: [0.04, 0.3, 1], hw: 0.14, hh: 0.08 },
};
function khungNhin(ten) {
  const k = KHUNG[ten], t = k.t();
  const vf = THREE.MathUtils.degToRad(camera.fov) / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
  const fv = Math.max(0.35, (layout.h - 2 * layout.oy - 60) / layout.h), fw = Math.max(0.35, (layout.w - 2 * layout.ox - 40) / layout.w);
  const d = Math.max(k.hh / (Math.tan(vf) * fv), k.hw / (Math.tan(hf) * fw));
  const p = new THREE.Vector3(...k.dir).normalize().multiplyScalar(d).add(t);
  return { p: p.toArray(), t: t.toArray() };
}
function bay(view, dur = 1.4) {
  cam.ten = typeof view === 'string' ? view : null;
  const v = typeof view === 'string' ? (KHUNG[view] ? khungNhin(view) : VIEW[view]) : view;
  cam.fly = { p0: cam.p.clone(), t0: cam.t.clone(), p1: new THREE.Vector3(...v.p), t1: new THREE.Vector3(...v.t), k: 0, dur };
}
let layout = { w: 1, h: 1, ox: 0, oy: 0, hep: false };
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  const khau = document.getElementById('lop-khau'); khau.width = w * pr; khau.height = h * pr;
  camera.aspect = w / h;
  layout.hep = w <= 820;
  // dời tâm hình cho khỏi bị bảng chữ che: máy tính lệch trái, điện thoại lệch lên
  const bang = document.getElementById('bang');
  const ox = layout.hep ? 0 : Math.min(400, bang.offsetWidth + 12) / 2;
  const oy = layout.hep ? Math.min(h * 0.46, bang.offsetHeight + 8) / 2 : 0;
  layout = { ...layout, w, h, ox, oy };
  camera.fov = layout.hep ? (w / h < 0.7 ? 44 : 38) : 32;
  camera.setViewOffset(w, h, ox, oy, w, h);
  camera.updateProjectionMatrix();
  if (cam.ten && KHUNG[cam.ten] && cam.ten !== 'gau') {
    const v = khungNhin(cam.ten);
    if (cam.fly) { cam.fly.p1.set(...v.p); cam.fly.t1.set(...v.t); } else { cam.p.set(...v.p); cam.t.set(...v.t); }
  }
}
addEventListener('resize', resize);
new ResizeObserver(resize).observe(document.getElementById('bang'));

// ---------------- điều khiển người xem ----------------
let yaw = 0, yawV = 0, keo = null, dangXoay = 0, chanTuongTac = false;
canvas.addEventListener('pointerdown', (e) => { if (chanTuongTac) return; keo = { x: e.clientX, t: performance.now() }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  if (!keo) return;
  const dx = e.clientX - keo.x, now = performance.now();
  yaw += dx * 0.01; yawV = (dx * 0.01) / Math.max(0.008, (now - keo.t) / 1000);
  keo = { x: e.clientX, t: now };
});
const tha = () => { keo = null; };
canvas.addEventListener('pointerup', tha); canvas.addEventListener('pointercancel', tha);

const nutQuat = document.getElementById('nut-quat'), nutXoay = document.getElementById('nut-xoay'), nutCan = document.getElementById('nut-can');
let quat = 0, quatCur = 0;
nutQuat.onclick = () => { quat = quat ? 0 : 1; nutQuat.setAttribute('aria-pressed', !!quat); };
nutXoay.onclick = () => { dangXoay = 1.6; };
nutCan.onclick = () => {
  const can = nutCan.getAttribute('aria-pressed') !== 'true';
  nutCan.setAttribute('aria-pressed', can); bay(can ? 'gan' : 'toan', 0.9);
};
function hienDieuKhien(on) { document.getElementById('dieu-khien').hidden = !on; }

// ---------------- trạng thái đơn ----------------
const AO_MAU = { vai: 'lua-co-gian', mau: { id: 'trang', hex: '#E6D8C2' }, hoa: 'tron', co: 'cao-truyen-thong', doOm: 'vua' };
let don, buoc;
function moiDon() { don = { vai: null, mau: null, hoaTiet: null, co: null, doOm: null, khauTay: null, mui: [] }; }
function apAo() {
  const m = don.mau ? tim(D.mau, don.mau) : null;
  bride.setOutfit({
    vai: don.vai || AO_MAU.vai, mau: m ? { id: m.id, hex: m.hex } : AO_MAU.mau, hoa: don.hoaTiet || AO_MAU.hoa,
    co: don.co || AO_MAU.co, doOm: don.doOm || AO_MAU.doOm, stitches: don.mui,
  });
}

const bang = document.getElementById('bang');
function hien(html) { bang.innerHTML = html; bang.scrollTop = 0; resize(); }
const BUOC = ['Mở đầu', 'Nhận đơn', 'Thiết kế', 'Khâu tay mép tà', 'Thử áo', 'Hoàn thành'];
function tienDo(i) { document.getElementById('tien-do').textContent = i > 0 ? `Bước ${i}/5 · ${BUOC[i]}` : ''; }
const loiThoai = (ai, text, khach) => `<div class="loi-thoai"><span class="ai${khach ? ' khach' : ''}">${esc(ai)}</span><p>${esc(text)}</p></div>`;

// ---------------- hoạt cảnh khách bước vào ----------------
let dien = null;   // { t, dur, path:[...] }
function khachVao(xong) {
  const a = new THREE.Vector3(-2.6, 0, 1.6), b = new THREE.Vector3(-0.9, 0, 1.25), c = new THREE.Vector3(0, BUC_CAO, 0);
  const curve = new THREE.QuadraticBezierCurve3(a, b, c);
  dien = { t: 0, dur: 4.2, curve, xong };
  bride.body.position.copy(a);
  bride.resetCloth(60);
}

// ---------------- các màn ----------------
function man0() {
  buoc = 0; tienDo(0); hienDieuKhien(false); moiDon(); apAo();
  bride.setWedding(false);
  bride.body.position.set(-2.6, 0, 1.6); bride.body.visible = false; bride.root.visible = false;
  bay('tiem', 0.01);
  hien(`<h2>Áo Dài Atelier</h2>
    <p>Màn chơi thử bản 3D: một vị khách, một chiếc áo dài cưới, trong tiệm may của bà.</p>
    <p class="mo">Kéo ngang trên hình để xoay khách. Bật “Quạt gió” để xem tà áo bay, mỗi loại vải rủ và bay một kiểu.</p>
    <div class="hang-nut"><button class="nut" id="tiep">Vào tiệm</button></div>`);
  document.getElementById('tiep').onclick = man1;
}
function man1() {
  tienDo(0);
  let i = 0;
  const ve = () => {
    hien(loiThoai('Vy', TRUYEN.vy[i]) + `<div class="hang-nut"><button class="nut" id="tiep">Tiếp</button></div>`);
    document.getElementById('tiep').onclick = () => {
      i++;
      if (i < TRUYEN.vy.length) ve();
      else {
        hien(loiThoai('Vy', 'Có khách! Mời chị vào ạ.'));
        bride.root.visible = true; bride.body.visible = true;
        bay('cua', 1.2);
        khachVao(() => { bay('toan', 1.6); man2(); });
      }
    };
  };
  ve();
}
function man2() {
  buoc = 1; tienDo(1); hienDieuKhien(true);
  const k = KHACH, sd = k.soDo;
  hien(loiThoai(T('khach.co-dau.vaiTro'), T('khach.co-dau.loiKe'), true) +
    `<div class="tu-khoa-hang">${(T('khach.co-dau.tuKhoa') || []).map((t) => `<span class="tu-khoa">${esc(t)}</span>`).join('')}</div>
    <div class="the-so">Dáng <b>${esc(T('dang.' + k.dang))}</b> · ngực ${sd.nguc} · eo ${sd.eo} · mông ${sd.mong} cm<br>
    Khách chấm theo: <b>${k.tieuChi.map(tcT).join(', ')}</b></div>
    <p class="mo">Chị đang mặc áo mẫu của tiệm. Mỗi lựa chọn của bạn hiện ngay lên người khách.</p>
    <div class="hang-nut"><button class="nut" id="tiep">Bắt đầu thiết kế</button></div>`);
  document.getElementById('tiep').onclick = () => man3('vai');
}

const NHOM = [
  { truong: 'vai', ten: 'Vải', ds: () => D.vai, nhan: (x) => T('vai.' + x.id),
    thuoc: (x) => `${T('day.' + x.day)} · ${T('bong.' + x.bong)} · ${T(x.gian ? 'gian.co' : 'gian.khong')}` },
  { truong: 'mau', ten: 'Màu', ds: () => D.mau, nhan: (x) => T('mau.' + x.id), oMau: (x) => x.hex },
  { truong: 'hoaTiet', ten: 'Hoạ tiết', ds: () => D.hoaTiet, nhan: (x) => T('hoaTiet.' + x.id) },
  { truong: 'co', ten: 'Cổ', ds: () => D.co, nhan: (x) => T('co.' + x.id) },
  { truong: 'doOm', ten: 'Độ ôm', ds: () => D.doOm, nhan: (x) => T('doOm.' + x.id) },
];
const TRUONG_LUAT = { vai: 'vai', mau: 'mau', hoaTiet: 'hoa', co: 'co', doOm: 'doOm' };
let phanUng = null;
function man3(tab) {
  buoc = 2; tienDo(2); hienDieuKhien(true);
  const n = NHOM.find((x) => x.truong === tab);
  const r = chamDiem(don, true);
  const du = NHOM.every((x) => don[x.truong]);
  const tabs = NHOM.map((x) => `<button role="tab" data-tab="${x.truong}" aria-selected="${x.truong === tab}" class="${don[x.truong] ? 'xong' : ''}">${x.ten}</button>`).join('');
  const opts = n.ds().map((x) => {
    const tcs = tieuChiCuaMuc(TRUONG_LUAT[n.truong], x.id).map((t) => `<i class="nhan-tc${KHACH.tieuChi.indexOf(t) >= 0 ? ' hop' : ''}">${esc(tcT(t))}</i>`).join('');
    return `<button data-id="${x.id}" aria-pressed="${don[n.truong] === x.id}"><span class="ten">${n.oMau ? `<span class="o-mau" style="background:${x.hex}"></span>` : ''}${esc(n.nhan(x))}</span>` +
      (n.thuoc ? `<span class="thuoc">${esc(n.thuoc(x))}</span>` : '') + tcs + `</button>`;
  }).join('');
  const pu = phanUng ? `<div class="loi-thoai phan-ung ${phanUng.loai}"><span class="ai khach">${esc(T('khach.co-dau.vaiTro'))}</span><p>${esc(phanUng.text)}</p></div>` : '';
  hien(`<h2>Thiết kế áo cưới</h2>${pu}
    <div class="tabs" role="tablist">${tabs}</div>
    <div class="lua-chon">${opts}</div>
    <div class="sao-tam">${KHACH.tieuChi.map((t) => `<span>${esc(tcT(t))} ${saoHtml(r.sao[t])}</span>`).join('')}<span class="mo">tạm tính, chưa gồm khâu tay</span></div>
    <div class="hang-nut"><button class="nut" id="tiep" ${du ? '' : 'disabled'}>Tiếp: khâu tay mép tà</button>
    ${du ? '' : `<span class="mo">Còn: ${NHOM.filter((x) => !don[x.truong]).map((x) => x.ten.toLowerCase()).join(', ')}</span>`}</div>`);
  bang.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { phanUng = null; man3(b.dataset.tab); }; });
  bang.querySelectorAll('[data-id]').forEach((b) => {
    b.onclick = () => {
      don[n.truong] = b.dataset.id; apAo();
      phanUng = phanUngMuc(TRUONG_LUAT[n.truong], b.dataset.id);
      const idx = NHOM.indexOf(n), tiep = NHOM.slice(idx + 1).concat(NHOM.slice(0, idx)).find((x) => !don[x.truong]);
      man3(n.truong);
      if (tiep) setTimeout(() => { if (buoc === 2) { bang.querySelector(`[data-tab="${tiep.truong}"]`)?.classList.add('goi-y'); } }, 0);
    };
  });
  document.getElementById('tiep').onclick = man4;
}

// ---------------- khâu tay ----------------
const lop = document.getElementById('lop-khau'), g2 = lop.getContext('2d');
let khau = null, lopBan = false;
function man4() {
  buoc = 3; tienDo(3); hienDieuKhien(false); quat = 0; nutQuat.setAttribute('aria-pressed', 'false');
  nutCan.setAttribute('aria-pressed', 'false');
  yaw = 0; yawV = 0; dangXoay = 0;
  // máy quay nhìn thẳng vào gấu tà trước, theo vị trí thật của gấu lúc này
  bay('gau', 1.2);
  hien(`<h2>Khâu tay mép tà</h2>
    <p>Mép gấu tà trước cần khâu tay cho đều. Mỗi chấm là một mũi: bấm khi vòng vàng thu khít chấm, và bấm đúng vào chấm.</p>
    <p class="mo">Bấm lệch chỗ thì mũi chỉ lệch, bấm lệch nhịp thì mũi chỉ chùng. Đường khâu càng đều, tà càng rủ đẹp.</p>
    <div class="hang-nut"><button class="nut" id="tiep">Bắt đầu khâu</button></div>`);
  document.getElementById('tiep').onclick = () => {
    hien(`<h2>Khâu tay mép tà</h2><p id="khau-tt">Mũi 1/${D.khauTay.soDiem}</p>`);
    bay('gau', 0.4);
    batDauKhau();
  };
}
function batDauKhau() {
  const n = D.khauTay.soDiem, cfg = D.khauTay;
  bride.resetCloth(90);   // trải tà phẳng lại trước khi khâu
  bride.pause(true); chanTuongTac = true;
  const fs = []; for (let i = 0; i < n; i++) fs.push(0.24 + 0.52 * i / (n - 1));
  khau = { fs, t0: Infinity, i: 0, mui: [], n, cfg };
  // chỉ bắt đầu tính nhịp khi máy quay đã dừng hẳn ở gấu tà
  const cho = () => { if (!khau) return; if (cam.fly) return requestAnimationFrame(cho); khau.t0 = performance.now() + 700; };
  cho();
  lop.classList.add('bat'); lop.style.visibility = 'visible';
}
function diemManHinh(f, up) {
  const v = bride.hemPoint(f, up).project(camera);
  return { x: (v.x * 0.5 + 0.5) * layout.w, y: (-v.y * 0.5 + 0.5) * layout.h };
}
lop.addEventListener('pointerdown', (e) => {
  if (!khau || khau.i >= khau.n || !isFinite(khau.t0)) return;
  e.preventDefault();
  const r = lop.getBoundingClientRect();
  ghiMui(e.clientX - r.left, e.clientY - r.top, performance.now());
});
function ghiMui(x, y, now) {
  const k = khau, i = k.i, cfg = k.cfg;
  const ly = k.t0 + i * cfg.nhipMs + cfg.vongMs;     // thời điểm lý tưởng
  const p = diemManHinh(k.fs[i], 0.03);
  const q = i + 1 < k.n ? diemManHinh(k.fs[i + 1], 0.03) : diemManHinh(k.fs[i - 1], 0.03);
  const buocPx = Math.hypot(q.x - p.x, q.y - p.y) || 40;
  // vùng chạm vừa ngón tay: trọn điểm trong khoảng 1/3 khoảng cách hai mũi (ít nhất 14 px), hết điểm khi lệch cả một mũi
  const lechPx = Math.hypot(x - p.x, y - p.y);
  const tot = Math.max(14, 0.33 * buocPx), hong = Math.max(44, 1.0 * buocPx);
  const sViTri = lechPx <= tot ? 1 : lechPx >= hong ? 0 : 1 - (lechPx - tot) / (hong - tot);
  const dt = Math.abs(now - ly);
  const sNhip = dt <= cfg.nhipDatMs ? 1 : dt >= cfg.nhipLechMs ? 0 : 1 - (dt - cfg.nhipDatMs) / (cfg.nhipLechMs - cfg.nhipDatMs);
  // độ lệch của mũi trên vải (mét) để vẽ lên áo
  const mpp = 0.52 * 0.45 / (k.n - 1) / buocPx;   // mét trên mỗi px, xấp xỉ
  k.mui.push({ f: k.fs[i], x, y, ex: (x - p.x) * mpp, ey: -(y - p.y) * mpp, diem: cfg.trongSoViTri * sViTri + (1 - cfg.trongSoViTri) * sNhip, truot: false });
  k.i++;
  capNhatKhau();
}
function capNhatKhau() {
  const k = khau, tt = document.getElementById('khau-tt');
  if (k.i < k.n) { if (tt) tt.textContent = `Mũi ${k.i + 1}/${k.n}`; return; }
  const diem = Math.round(k.mui.reduce((s, m) => s + m.diem, 0) / k.n * 100);
  don.khauTay = diem;
  don.mui = k.mui.map((m) => ({ f: m.f, ex: m.truot ? 0 : m.ex, ey: m.truot ? -0.01 : m.ey, ok: m.diem >= 0.5 }));
  lop.classList.remove('bat');
  setTimeout(() => {
    khau = null; lopBan = true;
    bride.pause(false); chanTuongTac = false; apAo();
    const nx = diem >= D.khauTay.nguongCong ? 'Đường khâu đều, mép tà sẽ rủ mềm.' : diem < D.khauTay.nguongTru ? 'Nhiều mũi lệch, mép tà dễ gợn.' : 'Đường khâu tạm ổn.';
    hien(`<h2>Khâu xong</h2><p>Điểm khâu tay: <b>${diem}/100</b>. ${nx}</p>
      <div class="hang-nut"><button class="nut" id="tiep">Mời khách thử áo</button><button class="nut phu" id="lai">Khâu lại</button></div>`);
    document.getElementById('tiep').onclick = man5;
    document.getElementById('lai').onclick = () => { don.khauTay = null; don.mui = []; apAo(); man4(); };
  }, 900);
}
function veKhau(now) {
  const k = khau; if (!k) return;
  const cfg = k.cfg, s = pr;
  g2.setTransform(s, 0, 0, s, 0, 0);
  g2.clearRect(0, 0, layout.w, layout.h);
  // mũi quá hạn coi như trượt
  if (!isFinite(k.t0)) return;
  while (k.i < k.n && now > k.t0 + k.i * cfg.nhipMs + cfg.vongMs + cfg.nhipLechMs) {
    const p = diemManHinh(k.fs[k.i], 0.03);
    k.mui.push({ f: k.fs[k.i], x: p.x, y: p.y + 14, ex: 0, ey: -0.01, diem: 0, truot: true }); k.i++; capNhatKhau();
  }
  const pts = k.fs.map((f) => diemManHinh(f, 0.03));
  g2.setLineDash([6, 6]); g2.strokeStyle = 'rgba(255,255,255,.75)'; g2.lineWidth = 2;
  g2.beginPath(); pts.forEach((p, i) => (i ? g2.lineTo(p.x, p.y) : g2.moveTo(p.x, p.y))); g2.stroke(); g2.setLineDash([]);
  pts.forEach((p, i) => {
    g2.beginPath(); g2.arc(p.x, p.y, layout.hep ? 9 : 7, 0, Math.PI * 2);
    g2.fillStyle = i < k.i ? 'rgba(255,255,255,.35)' : '#fff'; g2.fill();
    g2.strokeStyle = 'rgba(60,30,10,.6)'; g2.lineWidth = 1.5; g2.stroke();
  });
  // các mũi đã khâu
  // mũi khâu thẳng, chạy dọc theo mép gấu
  g2.strokeStyle = '#F4D88E'; g2.lineWidth = 3; g2.lineCap = 'round';
  const huong = pts.length > 1 ? Math.atan2(pts[pts.length - 1].y - pts[0].y, pts[pts.length - 1].x - pts[0].x) : 0;
  const dai = pts.length > 1 ? Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) * 0.32 : 10;
  const cx = Math.cos(huong) * dai, cy = Math.sin(huong) * dai;
  for (const m of k.mui) {
    g2.beginPath(); g2.moveTo(m.x - cx, m.y - cy); g2.lineTo(m.x + cx, m.y + cy); g2.stroke();
    if (m.truot) { g2.fillStyle = '#ffb3a7'; g2.font = '600 13px system-ui'; g2.fillText('trượt', m.x - 14, m.y + 22); }
  }
  // vòng thu nhỏ quanh các chấm đang tới
  for (let i = k.i; i < Math.min(k.n, k.i + 2); i++) {
    const hien0 = k.t0 + i * cfg.nhipMs, ly = hien0 + cfg.vongMs;
    if (now < hien0) continue;
    const a = Math.max(0, (ly - now) / cfg.vongMs);
    const p = pts[i], R = (layout.hep ? 9 : 7) + 50 * a;
    g2.beginPath(); g2.arc(p.x, p.y, R, 0, Math.PI * 2);
    g2.strokeStyle = i === k.i ? '#D9A848' : 'rgba(217,168,72,.45)'; g2.lineWidth = i === k.i ? 4 : 2; g2.stroke();
  }
}

// ---------------- thử áo, kết quả ----------------
function man5() {
  buoc = 4; tienDo(4); hienDieuKhien(true);
  bride.setWedding(true);
  bay('toan', 1.2);
  setTimeout(() => { dangXoay = 1.8; quat = 0.45; nutQuat.setAttribute('aria-pressed', 'true'); }, 900);
  const kq = chamDiem(don, false);
  don.ketQua = kq;
  const loi = kq.nhanXet.filter((x) => x.loai === 'loi'), khen = kq.nhanXet.filter((x) => x.loai === 'khen');
  const cau = kq.tong >= 4 ? T('ui.haiLong3') : kq.tong >= 3 ? T('ui.haiLong2') : T('ui.haiLong1');
  hien(`<div class="ket-qua"><h2>Khách thử áo</h2>
    ${KHACH.tieuChi.map((t) => `<div class="tc-hang"><span>${esc(tcT(t))}</span><span>${saoHtml(kq.sao[t])} <b>${kq.sao[t]}/5</b></span></div>`).join('')}
    <div class="tong">${esc(T('ui.diemKhach'))} ${saoHtml(kq.tong)} ${String(kq.tong).replace('.', ',')}/5</div>
    <p>${esc(cau)}</p>
    ${loi.length ? `<h3>Chưa ổn</h3><ul>${loi.map((x) => `<li class="loi"><b>${esc(x.ten)}:</b> ${esc(x.text)} <span class="mo">(−1 sao ${esc(tcT(x.tc))})</span></li>`).join('')}</ul>` : ''}
    ${khen.length ? `<h3>Làm tốt</h3><ul>${khen.map((x) => `<li>${esc(x.text)}</li>`).join('')}</ul>` : ''}
    <div class="hang-nut"><button class="nut" id="tiep">Xong đơn</button></div></div>`);
  document.getElementById('tiep').onclick = man6;
}
function man6() {
  buoc = 5; tienDo(5);
  const kq = don.ketQua;
  const cau = kq.tong >= 4 ? TRUYEN.ketTot : kq.tong >= 3 ? TRUYEN.ketVua : TRUYEN.ketChua;
  hien(loiThoai('Vy', cau) + `<p>Điểm đơn này: ${saoHtml(kq.tong)} <b>${String(kq.tong).replace('.', ',')}/5</b></p>
    <p class="mo">Đây là bản thử đồ hoạ 3D, mới có một khách. Bạn thấy vải, tà áo và tiệm may thế nào? Nhắn góp ý cho người làm game nhé.</p>
    <div class="hang-nut"><button class="nut" id="lai">May lại áo khác</button>
    <a href="https://oanhtongo.github.io/aodai-atelier/game/">Chơi bản web đầy đủ</a></div>`);
  document.getElementById('lai').onclick = () => {
    moiDon(); phanUng = null; bride.setWedding(false); apAo(); bride.resetCloth(60); bay('toan'); man3('vai');
  };
}

// ---------------- vòng lặp ----------------
const clock = new THREE.Clock();
let t = 0, fpsAcc = 0, fpsN = 0, haCap = false;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const windDir = new THREE.Vector3(-0.45, 0.05, 1);
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  t += dt;
  // khách bước vào
  if (dien) {
    dien.t += dt;
    const k = Math.min(1, dien.t / dien.dur), s = k * k * (3 - 2 * k);
    const p = dien.curve.getPoint(s), tan = dien.curve.getTangent(Math.min(0.999, s));
    bride.body.position.copy(p);
    bride.body.position.y = (s > 0.88 ? BUC_CAO * (s - 0.88) / 0.12 : 0) + Math.abs(Math.sin(dien.t * 6.5)) * 0.012 * (1 - k);
    const huong = Math.atan2(tan.x, tan.z);
    yaw = k < 0.85 ? huong : huong + (0 - huong) * ((k - 0.85) / 0.15);
    if (k >= 1) { const f = dien.xong; dien = null; bride.body.position.set(0, BUC_CAO, 0); yaw = 0; f && f(); }
  } else if (!chanTuongTac) {
    if (dangXoay > 0) { const w = Math.PI * 2 / 1.6; const st = Math.min(dangXoay, dt); yaw += w * st; dangXoay -= st; }
    else if (!keo) { yaw += yawV * dt; yawV *= Math.pow(0.04, dt); }
  }
  bride.body.rotation.y = yaw;
  quatCur += (quat - quatCur) * Math.min(1, dt * 2);
  bride.setWind(windDir, quatCur);
  bride.update(reduce ? Math.min(dt, 0.016) : dt, t);
  // máy quay
  if (cam.fly) {
    cam.fly.k = Math.min(1, cam.fly.k + dt / cam.fly.dur);
    const s = cam.fly.k * cam.fly.k * (3 - 2 * cam.fly.k);
    cam.p.lerpVectors(cam.fly.p0, cam.fly.p1, s); cam.t.lerpVectors(cam.fly.t0, cam.fly.t1, s);
    if (cam.fly.k >= 1) cam.fly = null;
  }
  const dao = buoc === 0 && !dien ? 0.06 * Math.sin(t * 0.25) : 0;
  camera.position.set(cam.p.x + dao, cam.p.y, cam.p.z);
  camera.lookAt(cam.t);
  renderer.render(scene, camera);
  if (khau) { veKhau(performance.now()); lopBan = true; }
  else if (lopBan) { lop.width = lop.width; lop.style.visibility = 'hidden'; lopBan = false; }   // xoá hẳn lớp khâu
  // máy yếu: hạ độ phân giải một lần
  if (!haCap && t > 2) {
    fpsAcc += dt; fpsN++;
    if (fpsN === 90) { if (fpsAcc / fpsN > 1 / 28) { haCap = true; pr = 1; renderer.setPixelRatio(1); resize(); } fpsAcc = 0; fpsN = 0; }
  }
});

resize();
document.getElementById('dang-tai').hidden = true;
man0();
window.AODAI3D = { don: () => don, chamDiem, bride, khau: () => khau, diem: (f) => diemManHinh(f, 0.03) };
