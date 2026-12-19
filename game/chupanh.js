/* Chụp ảnh áo (US08): ghép ảnh khách mặc áo, tô màu vải + hoạ tiết, kèm số sao, xuất PNG. Không có tên khách.
   Chỉ dùng ảnh nhúng sẵn trong anh_chup.js (data URL) để canvas không bị khoá khi mở bằng file://. */
(function () {
  "use strict";
  var W = 900, H = 1200;

  /* Cổ áo khác cổ cao: ảnh gốc luôn có cổ đứng, nên vẽ đè: (1) vải phủ kín cổ đứng, (2) da cổ với đường viền cổ tròn / V / thuyền.
     Toạ độ theo ảnh 864x1152. Trả về các path SVG (Path2D dùng được luôn), hoặc null nếu là cổ cao. */
  var CO_ANH = {
    "hoc-sinh":  { phu: "M408 352 L412 338 L428 323 L474 321 L484 336 L482 354 L452 366 L433 368 L412 364 Z", cx: 436, y0: 332, L: 414, R: 478, da: "#f2c5a0", toi: "#e6ae8a" },
    "van-phong": { phu: "M406 354 L410 342 L426 331 L480 330 L484 344 L480 358 L440 368 L430 368 L410 364 Z", cx: 432, y0: 331, L: 412, R: 480, da: "#f2c5a0", toi: "#e6ae8a" },
    "co-dau":    { phu: "M410 354 L414 342 L428 330 L482 328 L488 342 L484 358 L452 368 L432 368 L414 364 Z", cx: 434, y0: 331, L: 416, R: 482, da: "#f2c5a0", toi: "#e6ae8a" }
  };
  window.coAo = function (khachId, coId) {
    var p = CO_ANH[khachId]; if (!p || coId === "cao-truyen-thong" || coId === "cao-vua") return null;
    var x = p.cx, ye = 358, hang; // ye: chỗ mép cổ chạm vai
    if (coId === "thuyen") hang = { a: 56, ye: 356, sau: 9 };
    else if (coId === "v") hang = { a: 30, ye: 352, sau: 46 };
    else hang = { a: 34, ye: 352, sau: 24 };
    var xl = x - hang.a, xr = x + hang.a, yb = hang.ye + hang.sau;
    var qy = hang.ye + hang.sau * 2 - (coId === "thuyen" ? 6 : 0);
    var vien = coId === "v" ? "M" + xl + " " + hang.ye + " L" + x + " " + yb + " L" + xr + " " + hang.ye
      : "M" + xl + " " + hang.ye + " Q" + x + " " + qy + " " + xr + " " + hang.ye;
    var duoi = coId === "v" ? "L" + x + " " + yb + " L" + xl + " " + hang.ye : "Q" + x + " " + qy + " " + xl + " " + hang.ye;
    var da = "M" + p.L + " " + (p.y0 - 12) + " Q" + p.cx + " " + (p.y0 + 14) + " " + p.R + " " + (p.y0 - 12) + " L" + (p.R - 4) + " 346 L" + xr + " " + hang.ye + " " + duoi + " L" + (p.L + 4) + " 346 Z";
    return { phu: p.phu, da: da, vien: vien, mauDa: p.da, mauToi: p.toi, y0: p.y0, cx: p.cx, cat: 346, L: p.L, R: p.R };
  };

  function taiAnh(src) {
    return new Promise(function (ok, loi) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = loi; i.src = src; });
  }
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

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

  /* c = { khachId, mauHex, sangMau (bool), day ("mỏng"...), bong (bool), hoa, tong } -> Promise<Blob> */
  window.chupAo = function (c) {
    var tai = window.ANH_CHUP[c.khachId];
    return Promise.all([taiAnh(window.ANH_CHUP.nen), taiAnh(tai.khach), taiAnh(tai.mask), taiAnh(tai.quan), taiAnh(tai.toc)]).then(function (a) {
      var nen = a[0], kh = a[1], mask = a[2], quan = a[3], toc = a[4];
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

      // cổ tròn / V / thuyền: vẽ đè lên cổ đứng của ảnh gốc
      var co = window.coAo(c.khachId, c.co);
      if (co) {
        g.save(); g.translate(fx, fy); g.scale(fw / 864, fh / 1152);
        g.save(); g.beginPath(); g.rect(0, co.cat, 864, 400); g.clip(); g.fillStyle = c.mauHex; g.fill(new Path2D(co.phu)); g.restore();
        var gn = g.createLinearGradient(0, co.y0 - 2, 0, co.y0 + 34); gn.addColorStop(0, co.mauToi); gn.addColorStop(1, co.mauDa);   // bóng cổ dưới cằm hoà vào da, không thành dải
        g.fillStyle = gn; g.fill(new Path2D(co.da));
        g.lineCap = "round"; g.lineWidth = 5; g.strokeStyle = c.mauHex; g.stroke(new Path2D(co.vien));
        g.restore();
        g.drawImage(toc, fx, fy, fw, fh);   // tóc vẽ lại lên trên để không bị lớp cổ đè
      }

      // khung ảnh + nhãn (không ghi tên khách)
      g.lineWidth = 18; g.strokeStyle = "#B98B5E"; g.strokeRect(9, 9, W - 18, H - 18);
      g.lineWidth = 4; g.strokeStyle = "#F7F0E3"; g.strokeRect(22, 22, W - 44, H - 44);
      g.fillStyle = "rgba(251,245,232,.94)"; g.beginPath(); g.roundRect ? g.roundRect(40, 40, 250, 56, 14) : g.rect(40, 40, 250, 56); g.fill();
      g.fillStyle = "#8f2623"; g.font = "700 28px 'Segoe UI',Arial,sans-serif"; g.textBaseline = "middle"; g.fillText("Aodai Atelier", 58, 69);
      g.fillStyle = "rgba(251,245,232,.95)"; g.beginPath(); g.roundRect ? g.roundRect(W / 2 - 210, H - 190, 420, 140, 18) : g.rect(W / 2 - 210, H - 190, 420, 140); g.fill();
      saoChu(g, W / 2 - 5 * 56 * 1.12 / 2 + 2, H - 190 + 50, c.tong, 56);
      g.fillStyle = "#4A3426"; g.font = "700 32px 'Segoe UI',Arial,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(c.tong + " / 5 sao", W / 2, H - 190 + 107); g.textAlign = "left";

      return new Promise(function (ok, loi) { cv.toBlob(function (b) { b ? ok(b) : loi(new Error("Không tạo được ảnh")); }, "image/png"); });
    });
  };
})();
