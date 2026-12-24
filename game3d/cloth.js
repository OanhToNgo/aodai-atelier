// Mô phỏng vải bằng Verlet + ràng buộc khoảng cách (kiểu PBD).
// Lưới (cols x rows) hạt; hạt bị ghim thì vị trí do bên ngoài đặt mỗi khung hình.
// Ba loại ràng buộc: kéo giãn (ô kề), cắt (đường chéo), uốn (cách một ô).

export class Cloth {
  constructor(cols, rows) {
    this.cols = cols; this.rows = rows;
    const n = cols * rows;
    this.n = n;
    this.pos = new Float32Array(n * 3);
    this.prev = new Float32Array(n * 3);
    this.pinned = new Uint8Array(n);
    const c = [];
    const id = (i, j) => j * cols + i;
    const push = (a, b, type) => c.push(a, b, type);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      if (i + 1 < cols) push(id(i, j), id(i + 1, j), 0);
      if (j + 1 < rows) push(id(i, j), id(i, j + 1), 0);
      if (i + 1 < cols && j + 1 < rows) { push(id(i, j), id(i + 1, j + 1), 1); push(id(i + 1, j), id(i, j + 1), 1); }
      if (i + 2 < cols) push(id(i, j), id(i + 2, j), 2);
      if (j + 2 < rows) push(id(i, j), id(i, j + 2), 2);
    }
    const m = c.length / 3;
    this.ca = new Uint32Array(m); this.cb = new Uint32Array(m);
    this.ct = new Uint8Array(m); this.rest = new Float32Array(m);
    for (let k = 0; k < m; k++) { this.ca[k] = c[k * 3]; this.cb[k] = c[k * 3 + 1]; this.ct[k] = c[k * 3 + 2]; }
    this.m = m;
  }
  // chiều dài nghỉ lấy từ vị trí hiện tại (vải "may" theo hình ban đầu)
  setRest() {
    const p = this.pos;
    for (let k = 0; k < this.m; k++) {
      const a = this.ca[k] * 3, b = this.cb[k] * 3;
      this.rest[k] = Math.hypot(p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]);
    }
    this.prev.set(p);
  }
  // dây neo (long-range attachment): mỗi hạt không được xa hạt bị ghim cùng cột hơn chiều dài vải dọc cột,
  // để tà không bị giãn dài ra dưới trọng lực
  computeTethers(anchorRow) {
    const cols = this.cols, rows = this.rows;
    this.anchor = new Int32Array(this.n).fill(-1); this.tlen = new Float32Array(this.n);
    const vrest = new Float32Array(this.n);
    for (let k = 0; k < this.m; k++) if (this.ct[k] === 0 && this.cb[k] - this.ca[k] === cols) vrest[this.cb[k]] = this.rest[k];
    for (let i = 0; i < cols; i++) {
      let L = 0;
      for (let j = anchorRow + 1; j < rows; j++) { const id = j * cols + i; L += vrest[id]; this.anchor[id] = anchorRow * cols + i; this.tlen[id] = L; }
    }
  }
  tether() {
    if (!this.anchor) return;
    const p = this.pos, A = this.anchor, TL = this.tlen;
    for (let i = 0; i < this.n; i++) {
      const a = A[i]; if (a < 0 || this.pinned[i]) continue;
      const k = i * 3, q = a * 3;
      const dx = p[k] - p[q], dy = p[k + 1] - p[q + 1], dz = p[k + 2] - p[q + 2];
      const L = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (L > TL[i]) { const s = TL[i] / L; p[k] = p[q] + dx * s; p[k + 1] = p[q + 1] + dy * s; p[k + 2] = p[q + 2] + dz * s; }
    }
  }
  // f: { iter, damping, stretch, shear, bend, gravity, wind:[x,y,z], windGain, turb }
  step(dt, f, t, collide) {
    const p = this.pos, q = this.prev, pin = this.pinned, n = this.n, cols = this.cols;
    const g = f.gravity * dt * dt, d = 1 - f.damping;
    const wx = f.wind[0] * dt * dt, wy = f.wind[1] * dt * dt, wz = f.wind[2] * dt * dt;
    const wl = Math.hypot(wx, wy, wz);
    for (let i = 0; i < n; i++) {
      if (pin[i]) continue;
      const k = i * 3;
      const x = p[k], y = p[k + 1], z = p[k + 2];
      let ax = 0, ay = -g, az = 0;
      if (wl > 0) {
        const ci = i % cols, rj = (i / cols) | 0;
        // gió giật: nhiễu theo vị trí trên lưới và thời gian
        const gust = 0.55 + 0.45 * Math.sin(t * 2.3 + rj * 0.21 + ci * 0.13) * Math.sin(t * 1.1 + ci * 0.31 - rj * 0.07);
        const s = f.windGain * gust;
        ax += wx * s; ay += wy * s + Math.abs(wl) * s * 0.25 * Math.sin(t * 3.1 + ci * 0.4 + rj * 0.17); az += wz * s;
      }
      p[k] = x + (x - q[k]) * d + ax;
      p[k + 1] = y + (y - q[k + 1]) * d + ay;
      p[k + 2] = z + (z - q[k + 2]) * d + az;
      q[k] = x; q[k + 1] = y; q[k + 2] = z;
    }
    // độ cứng mỗi vòng lặp sao cho độ cứng tổng không phụ thuộc số vòng
    const it = f.iter;
    const kk = [f.stretch, f.shear, f.bend].map((s) => 1 - Math.pow(1 - Math.min(0.999, s), 1 / it));
    const ca = this.ca, cb = this.cb, ct = this.ct, rest = this.rest, m = this.m;
    for (let r = 0; r < it; r++) {
      for (let c = 0; c < m; c++) {
        const ia = ca[c], ib = cb[c];
        const pa = pin[ia], pb = pin[ib];
        if (pa && pb) continue;
        const a = ia * 3, b = ib * 3;
        const dx = p[b] - p[a], dy = p[b + 1] - p[a + 1], dz = p[b + 2] - p[a + 2];
        const L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-9;
        const type = ct[c];
        let diff = (L - rest[c]) / L;
        // uốn chỉ chống gập (bị nén), không chống kéo: vải mềm hơn mà vẫn giữ hình
        if (type === 2 && diff > 0) continue;
        diff *= kk[type];
        const wa = pa ? 0 : 1, wb = pb ? 0 : 1, ws = wa + wb;
        const sa = diff * wa / ws, sb = diff * wb / ws;
        p[a] += dx * sa; p[a + 1] += dy * sa; p[a + 2] += dz * sa;
        p[b] -= dx * sb; p[b + 1] -= dy * sb; p[b + 2] -= dz * sb;
      }
      if (r === it - 1 || r === (it >> 1)) { this.tether(); if (collide) collide(p, pin, n); }
    }
  }
}
