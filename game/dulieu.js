/* Ghi số liệu chơi thử vào localStorage (không gửi đi đâu cả) và xuất CSV.
   Mỗi lượt chơi: mã lượt ngẫu nhiên, nhóm tuổi, giới tính (không hỏi tên), danh sách sự kiện có thời điểm. */
(function () {
  "use strict";
  var KEY = "aodai_atelier_luot_choi";
  var boNho = [];            // dự phòng khi localStorage không dùng được
  var dangChoi = null;       // id lượt đang chơi
  var viTri = null;          // { khach, buoc, ten, t } bước hiện tại

  function doc() {
    try { var s = localStorage.getItem(KEY); return s ? JSON.parse(s) : []; } catch (e) { return boNho; }
  }
  function luu(ds) { try { localStorage.setItem(KEY, JSON.stringify(ds)); } catch (e) { boNho = ds; } }
  function bayGio() { return new Date().toISOString(); }
  function maLuot() {
    var b = new Uint8Array(5), c = window.crypto || window.msCrypto;
    if (c && c.getRandomValues) c.getRandomValues(b); else for (var i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 256);
    var s = ""; for (var j = 0; j < b.length; j++) s += ("0" + b[j].toString(16)).slice(-2);
    return "L" + s.toUpperCase();
  }
  function sua(id, fn) { var ds = doc(); for (var i = 0; i < ds.length; i++) if (ds[i].ma === id) { fn(ds[i]); break; } luu(ds); }

  function ghi(loai, khach, buoc, chiTiet) {
    if (!dangChoi) return;
    sua(dangChoi, function (l) { l.suKien.push({ t: bayGio(), loai: loai, khach: khach || "", buoc: buoc || "", chiTiet: chiTiet === undefined ? "" : chiTiet }); });
  }

  var DuLieu = {
    batDau: function (nhomTuoi, gioiTinh) {
      var ds = doc(), id = maLuot();
      ds.push({ ma: id, batDau: bayGio(), nhomTuoi: nhomTuoi, gioiTinh: gioiTinh, ketThuc: null, suKien: [] });
      luu(ds); dangChoi = id; viTri = null;
      ghi("bat_dau", "", "", { nhomTuoi: nhomTuoi, gioiTinh: gioiTinh });
      return id;
    },
    vaoBuoc: function (khach, buoc, ten) { viTri = { khach: khach, buoc: buoc, ten: ten, t: Date.now() }; ghi("vao_buoc", khach, buoc, ten); },
    raBuoc: function () { if (!viTri) return; ghi("ra_buoc", viTri.khach, viTri.buoc, { ten: viTri.ten, thoiGianMs: Date.now() - viTri.t }); },
    ghi: ghi,
    hoanTat: function (chiTiet) {
      if (!dangChoi) return;
      ghi("hoan_tat", "", "", chiTiet);
      sua(dangChoi, function (l) { l.ketThuc = "hoan_tat"; });
      dangChoi = null; viTri = null;
    },
    boDo: function () { // gọi khi đóng/tải lại trang giữa chừng
      if (!dangChoi) return;
      ghi("bo_do", viTri ? viTri.khach : "", viTri ? viTri.buoc : "", viTri ? { ten: viTri.ten, thoiGianMs: Date.now() - viTri.t } : "");
      sua(dangChoi, function (l) { l.ketThuc = "bo_do"; });
      dangChoi = null; viTri = null;
    },
    docTatCa: doc,
    tomTatLuotCuoi: function () { // số liệu gọn của lượt vừa chơi, gửi kèm góp ý
      var ds = doc(), l = ds[ds.length - 1];
      if (!l) return {};
      var buocMs = {}, boDo = [], khau = [];
      l.suKien.forEach(function (e) {
        if (e.loai === "ra_buoc" && e.chiTiet) buocMs[e.khach + "_b" + e.buoc] = (buocMs[e.khach + "_b" + e.buoc] || 0) + e.chiTiet.thoiGianMs;
        if (e.loai === "bo_do") boDo.push(e.khach + "_b" + e.buoc);
        if (e.loai === "khau_tay") khau.push({ khach: e.khach, diem: e.chiTiet.diem, viTri: e.chiTiet.viTri, nhip: e.chiTiet.nhip, mH: e.chiTiet.soMuiHong });
      });
      return { luot: l.ma, thoiGianBuocMs: buocMs, buocBoDo: boDo, khauTay: khau };
    },
    xuatCSV: function () {
      function o(v) { v = (v === undefined || v === null) ? "" : (typeof v === "object" ? JSON.stringify(v) : String(v)); return '"' + v.replace(/"/g, '""') + '"'; }
      var dong = [["ma_luot", "nhom_tuoi", "gioi_tinh", "thoi_diem", "khach", "buoc", "su_kien", "chi_tiet"].join(",")];
      doc().forEach(function (l) {
        l.suKien.forEach(function (e) { dong.push([o(l.ma), o(l.nhomTuoi), o(l.gioiTinh), o(e.t), o(e.khach), o(e.buoc), o(e.loai), o(e.chiTiet)].join(",")); });
      });
      var blob = new Blob(["\ufeff" + dong.join("\r\n")], { type: "text/csv;charset=utf-8" });
      var a = document.createElement("a"), d = new Date();
      a.href = URL.createObjectURL(blob);
      a.download = "aodai_atelier_du_lieu_" + d.getFullYear() + ("0" + (d.getMonth() + 1)).slice(-2) + ("0" + d.getDate()).slice(-2) + ".csv";
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 500);
      return dong.length - 1;
    }
  };
  window.DuLieu = DuLieu;

  // lượt chơi còn dang dở từ lần trước (ví dụ trình duyệt bị tắt đột ngột) được đánh dấu bỏ dở
  var ds = doc(), doi = false;
  ds.forEach(function (l) {
    if (!l.ketThuc) {
      var cuoi = null; l.suKien.forEach(function (e) { if (e.loai === "vao_buoc") cuoi = e; });
      l.suKien.push({ t: bayGio(), loai: "bo_do", khach: cuoi ? cuoi.khach : "", buoc: cuoi ? cuoi.buoc : "", chiTiet: "khoi_phuc_lan_sau" });
      l.ketThuc = "bo_do"; doi = true;
    }
  });
  if (doi) luu(ds);
  window.addEventListener("pagehide", DuLieu.boDo);
})();
