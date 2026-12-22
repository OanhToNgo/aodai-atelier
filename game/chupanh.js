/* Chụp ảnh áo (US08): ghép ảnh khách mặc áo, tô màu vải + hoạ tiết, kèm số sao, xuất PNG. Không có tên khách.
   Chỉ dùng ảnh nhúng sẵn trong anh_chup.js (data URL) để canvas không bị khoá khi mở bằng file://. */
(function () {
  "use strict";
  var W = 900, H = 1200;

  function taiAnh(src) {
    return new Promise(function (ok, loi) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = loi; i.src = src; });
  }
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

  /* Ghép lớp tay + cổ + tà (S10) lên ảnh khách mặc áo trắng. Lựa chọn trùng ảnh gốc hoặc không có lớp thì giữ ảnh gốc.
     Dùng chung cho màn thử áo (game.js) và Chụp ảnh. Trả về Promise<{khach, mask, quan}> (data URL), hoặc null nếu không cần ghép.
     Chỉ dùng ảnh nhúng (anh_chup.js, anh_lop.js) nên canvas không bị khoá khi mở bằng file://. */
  var daGhep = {};
  window.ghepAo = function (khachId, chon) {
    var lop = (window.ANH_LOP || {})[khachId] || {};
    var ds = [["tay", chon.tay], ["co", chon.co], ["ta", chon.doDaiTa]].map(function (p) { return p[0] + ":" + p[1]; }).filter(function (k) { return lop[k]; });
    if (!ds.length) return null;
    var khoa = khachId + "|" + ds.join("|");
    if (daGhep[khoa]) return daGhep[khoa];
    var goc = window.ANH_CHUP[khachId];
    daGhep[khoa] = Promise.all([goc.khach, goc.mask, goc.quan].map(taiAnh)
      .concat(ds.map(function (k) { return Promise.all([taiAnh(lop[k].anh), taiAnh(lop[k].mat)]); }))).then(function (a) {
      function diem(img, x, y, w, h) { var c = canvas(w, h), g = c.getContext("2d"); g.drawImage(img, x, y); return { c: c, g: g, d: g.getImageData(0, 0, w, h) }; }
      var k = diem(a[0], 0, 0, 864, 1152), m = diem(a[1], 0, 0, 864, 1152), q = diem(a[2], 0, 0, 864, 1152);
      ds.forEach(function (ten, n) {
        var l = lop[ten], anh = a[3 + n][0], mat = a[3 + n][1], w = anh.width, h = anh.height;
        var p = diem(anh, 0, 0, w, h).d.data, t = diem(mat, 0, 0, w, h).d.data;
        for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
          var j = (y * w + x) * 4, r = t[j] / 255; if (!r) continue;
          var i = ((y + l.y) * 864 + x + l.x) * 4, K = k.d.data;
          var aCu = K[i + 3] * (1 - r), aMoi = p[j + 3] * r, al = aCu + aMoi;
          if (al) for (var c = 0; c < 3; c++) K[i + c] = (K[i + c] * aCu + p[j + c] * aMoi) / al;
          K[i + 3] = al;
          [[m, t[j + 1]], [q, t[j + 2]]].forEach(function (v) { var D = v[0].d.data; D[i] = D[i + 1] = D[i + 2] = 255; D[i + 3] = D[i + 3] * (1 - r) + v[1]; });
        }
      });
      function url(o) { o.g.putImageData(o.d, 0, 0); return o.c.toDataURL("image/png"); }
      return { khach: url(k), mask: url(m), quan: url(q) };
    });
    daGhep[khoa].catch(function () { delete daGhep[khoa]; });
    return daGhep[khoa];
  };

  // ô hoạ tiết lặp (cùng kiểu với bản SVG trong phacthao.js), k = tỉ lệ phóng
  function oHoa(hoa, mauHoa, k) {
    var kich = { "hoa-nhi": [20, 26], "hoa-lon": [64, 74], "ren": [14, 10] }[hoa];
    var c = canvas(Math.round(kich[0] * k), Math.round(kich[1] * k)), g = c.getContext("2d");
    g.scale(k, k); g.fillStyle = mauHoa; g.strokeStyle = mauHoa;
    function cham(x, y, r, a) { g.globalAlpha = a || 1; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill(); g.globalAlpha = 1; }
    if (hoa === "hoa-nhi") { cham(10, 9, 1.4); cham(10, 17, 1.4); cham(6, 13, 1.4); cham(14, 13, 1.4); cham(10, 13, 1); }
    if (hoa === "hoa-lon") { cham(32, 26, 7); cham(32, 50, 7); cham(20, 38, 7); cham(44, 38, 7); cham(32, 38, 3.5, 0.4); }
    if (hoa === "ren") { g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 10); g.quadraticCurveTo(7, 0, 14, 10); g.stroke(); cham(7, 6.5, 1); }
    return c;
  }
  function saoChu(g, x, y, v, co) { // v: 0..5 bước 0,5
    g.font = co + "px 'Segoe UI Symbol','Segoe UI',Arial,sans-serif"; g.textBaseline = "middle";
    for (var i = 0; i < 5; i++) {
      var cx = x + i * co * 1.12;
      g.fillStyle = "#d9ccb4"; g.fillText("★", cx, y);
      if (v >= i + 1) { g.fillStyle = "#e8a317"; g.fillText("★", cx, y); }
      else if (v >= i + 0.5) { g.save(); g.beginPath(); g.rect(cx, y - co, co * 0.5, co * 2); g.clip(); g.fillStyle = "#e8a317"; g.fillText("★", cx, y); g.restore(); }
    }
  }

  /* c = { khachId, mauHex, sangMau (bool), day ("mỏng"...), bong (bool), hoa, co, tay, doDaiTa, tong, chuSao } -> Promise<Blob> */
  window.chupAo = function (c) {
    return Promise.resolve(window.ghepAo(c.khachId, c)).then(function (gh) {
      var tai = gh || window.ANH_CHUP[c.khachId];
      return Promise.all([taiAnh(window.ANH_CHUP.nen), taiAnh(tai.khach), taiAnh(tai.mask), taiAnh(tai.quan)]);
    }).then(function (a) {
      var nen = a[0], kh = a[1], mask = a[2], quan = a[3];
      var cv = canvas(W, H), g = cv.getContext("2d");

      // nền phòng thử: cắt giữa theo chiều cao
      var s = H / nen.height; g.drawImage(nen, (W - nen.width * s) / 2, 0, nen.width * s, H);
      var tr = g.createLinearGradient(0, H * 0.55, 0, H); tr.addColorStop(0, "rgba(74,52,38,0)"); tr.addColorStop(1, "rgba(74,52,38,.35)");
      g.fillStyle = tr; g.fillRect(0, 0, W, H);

      // khách mặc áo trắng đặt giữa, cao ~ 1010
      var fh = 935, fw = fh * 864 / 1152, fx = (W - fw) / 2, fy = 66;
      g.drawImage(kh, fx, fy, fw, fh);

      function lop(veLop) { // lớp 864x1152 cắt theo mặt nạ áo
        var l = canvas(864, 1152), lg = l.getContext("2d"); veLop(lg); lg.globalCompositeOperation = "destination-in"; lg.drawImage(mask, 0, 0, 864, 1152); return l;
      }
      var mauHoa = c.sangMau ? "rgba(165,85,100,.7)" : "rgba(255,255,255,.8)";
      // 1) màu vải: multiply trong vùng áo
      g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = c.day === "mỏng" ? 0.85 : 1;
      g.drawImage(lop(function (lg) { lg.fillStyle = c.mauHex; lg.fillRect(0, 0, 864, 1152); }), fx, fy, fw, fh); g.restore();
      // quần cùng màu áo, luôn trơn (không hoạ tiết, không bóng)
      var lq = canvas(864, 1152), lqg = lq.getContext("2d"); lqg.fillStyle = c.mauHex; lqg.fillRect(0, 0, 864, 1152); lqg.globalCompositeOperation = "destination-in"; lqg.drawImage(quan, 0, 0, 864, 1152);
      g.save(); g.globalCompositeOperation = "multiply"; g.globalAlpha = c.day === "mỏng" ? 0.85 : 1; g.drawImage(lq, fx, fy, fw, fh); g.restore();
      // 2) hoạ tiết
      if (c.hoa && c.hoa !== "tron") {
        var oh = oHoa(c.hoa, mauHoa, 2.4);
        g.drawImage(lop(function (lg) { lg.fillStyle = lg.createPattern(oh, "repeat"); lg.fillRect(0, 0, 864, 1152); }), fx, fy, fw, fh);
      }
      // 3) vải bóng: vệt sáng
      if (c.bong) {
        g.save(); g.globalCompositeOperation = "soft-light";
        g.drawImage(lop(function (lg) {
          var gr = lg.createLinearGradient(0, 0, 864, 230); gr.addColorStop(0.3, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,.55)"); gr.addColorStop(0.7, "rgba(255,255,255,0)");
          lg.fillStyle = gr; lg.fillRect(0, 0, 864, 1152);
        }), fx, fy, fw, fh); g.restore();
      }

      // khung ảnh + nhãn (không ghi tên khách)
      g.lineWidth = 18; g.strokeStyle = "#B98B5E"; g.strokeRect(9, 9, W - 18, H - 18);
      g.lineWidth = 4; g.strokeStyle = "#F7F0E3"; g.strokeRect(22, 22, W - 44, H - 44);
      g.fillStyle = "rgba(251,245,232,.94)"; g.beginPath(); g.roundRect ? g.roundRect(40, 40, 250, 56, 14) : g.rect(40, 40, 250, 56); g.fill();
      g.fillStyle = "#8f2623"; g.font = "700 28px 'Segoe UI',Arial,sans-serif"; g.textBaseline = "middle"; g.fillText("Aodai Atelier", 58, 69);
      g.fillStyle = "rgba(251,245,232,.95)"; g.beginPath(); g.roundRect ? g.roundRect(W / 2 - 210, H - 190, 420, 140, 18) : g.rect(W / 2 - 210, H - 190, 420, 140); g.fill();
      saoChu(g, W / 2 - 5 * 56 * 1.12 / 2 + 2, H - 190 + 50, c.tong, 56);
      g.fillStyle = "#4A3426"; g.font = "700 32px 'Segoe UI',Arial,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(c.chuSao, W / 2, H - 190 + 107); g.textAlign = "left";

      return new Promise(function (ok, loi) { cv.toBlob(function (b) { b ? ok(b) : loi(new Error("Không tạo được ảnh")); }, "image/png"); });
    });
  };
})();
