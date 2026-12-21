/* Logic game. Nội dung nằm trong data.js. Hình ảnh là ảnh có sẵn trong assets/. */
(function () {
  "use strict";
  /* Cấu hình Google Form "Góp ý cho tiệm" (S07). Đổi form thì chỉ sửa ở đây. */
  var PHIEN_BAN = "2026-12-21";
  var GOP_Y = {
    FORM_URL: "https://docs.google.com/forms/d/e/1FAIpQLSfmwhjVLk8UAz3UvmtMI5-hvzPd_e3zP3_wnbFvZq6cKUYnOw/formResponse",
    TUOI: "entry.43250330",
    NHO_DUOC: "entry.1731616568",
    KHO_NHAT: "entry.214326482",
    KHAC: "entry.1302885769",
    SO_LIEU: "entry.1753912070",
    NHOM_TUOI: ["Dưới 11 tuổi", "11 đến 15 tuổi", "16 đến 18 tuổi", "19 đến 30 tuổi", "Trên 30 tuổi"]
  };
  var D = window.DATA;
  /* Chữ hiển thị lấy qua T() từ lang/vi.js, lang/en.js. id và khoá tiếng Việt trong data.js chỉ là mã nội bộ. */
  function tenT(nhom, id) { return T(nhom + "." + id); }
  function thap(s) { return String(s).toLowerCase(); }
  function tcT(t) { return String(t).split(", ").map(function (x) { return T("tc." + x); }).join(", "); }
  function khachT(k, f) { return T("khach." + k.id + "." + f); }
  function luatT(l, f) { return T.opt("luat." + l.id + "." + f); }
  function theVai(v) { return T("day." + v.day) + " · " + T("bong." + v.bong) + " · " + T(v.gian ? "gian.co" : "gian.khong"); }
  function tenLog(x) { // tên lỗi ghi vào file dữ liệu: luôn tiếng Việt, để số liệu hai ngôn ngữ cùng một dạng
    return x.id === "khau-tay" ? T("ui.khauLech", null, "vi") : (T.opt("luat." + x.id + ".ten") !== undefined ? T("luat." + x.id + ".ten", null, "vi") : T("ui.loiMacDinh", null, "vi"));
  }
  var taiVe = false; // true khi đổi ngôn ngữ giữa chừng: vẽ lại màn hiện tại, giữ nguyên lượt chơi
  var root = document.getElementById("man-hinh");
  var tienDo = document.getElementById("tien-do");
  var sanKhau = document.getElementById("san-khau");
  var nen = document.getElementById("nen");

  /* Trạng thái lượt chơi */
  var state = { khachIdx: 0, buoc: 0, loiSoDo: 0, don: [{}, {}, {}], tam: {} };

  /* Đăng ký các màn hình: man[buoc] dựng giao diện vào root. */
  var man = {};

  function el(html) {
    var t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstChild;
  }
  function hienThi(node) { root.innerHTML = ""; root.classList.remove("rong", "lech-trai"); root.appendChild(node); }
  function khach() { return D.khach[state.khachIdx]; }

  /* Sân khấu: đặt nhân vật (ảnh PNG trong suốt) vào cảnh. opts: {tho: "trai"|"giua"|..., khach: "phai", nen: "phong-thu"} */
  function canh(items, phongThu) {
    nen.className = phongThu ? "phong-thu" : "";
    sanKhau.innerHTML = "";
    items.forEach(function (it) {
      var img = new Image();
      img.className = "nv " + it.vitri; img.src = it.src; img.alt = "";
      sanKhau.appendChild(img);
    });
  }
  function canhThoVaKhach() {
    canh([{ src: D.anh.thoMay, vitri: "trai" }, { src: khach().anh, vitri: "phai" }]);
  }

  function capNhatTienDo() {
    if (state.buoc === 0) { tienDo.textContent = ""; return; }
    if (state.buoc === 9) { tienDo.textContent = T("ui.tongKet"); return; }
    tienDo.textContent = T("ui.tienDo", { k: state.khachIdx + 1, n: D.khach.length, b: state.buoc, ten: T("buoc")[state.buoc - 1] });
  }
  function ghiRaBuoc(b) { // số liệu cần ghi khi rời một bước
    var idk = D.khach[state.khachIdx].id, don = state.don[state.khachIdx];
    if (b === 2) DuLieu.ghi("so_do", idk, 2, { soLanBamTiepSai: state.loiSoDo });
    if (b === 3) DuLieu.ghi("lua_chon", idk, 3, { vai: don.vai, mau: don.mau, hoaTiet: don.hoaTiet });
    if (b === 4) DuLieu.ghi("lua_chon", idk, 4, { co: don.co, tay: don.tay, doOm: don.doOm, doDaiTa: don.doDaiTa, phongCach: don.phongCach });
    if (b === 6 && don.khauTay) DuLieu.ghi("khau_tay", idk, 6, { diem: don.khauTay.diem, viTri: don.khauTay.doChinhXac, nhip: don.khauTay.nhip, soMuiHong: don.khauTay.soMuiHong, lechTrungBinhPx: don.khauTay.lechTrungBinhPx });
    if (b === 7 && don.ketQua) DuLieu.ghi("diem_khach", idk, 7, { tong: don.ketQua.tong, sao: don.ketQua.sao, soLoi: don.ketQua.soLoi, loi: don.ketQua.nhanXet.filter(function (x) { return x.loai === "loi"; }).map(function (x) { return tenLog(x) + " (" + x.tc + ")"; }) });
  }
  function di(buoc) {
    if (state.buoc >= 1 && state.buoc <= 8) { ghiRaBuoc(state.buoc); DuLieu.raBuoc(); }
    state.buoc = buoc; capNhatTienDo();
    if (buoc >= 1 && buoc <= 8) DuLieu.vaoBuoc(D.khach[state.khachIdx].id, buoc, T("buoc", null, "vi")[buoc - 1]);
    if (buoc === 9) {
      var ds = D.khach.map(function (k, i) { return { khach: k.id, diem: state.don[i].ketQua.tong }; });
      var tong = 0; ds.forEach(function (x) { tong += x.diem; });
      DuLieu.hoanTat({ tong: tong, tuongKhach: ds });
    }
    man[buoc]();
  }

  /* ---- Màn mở đầu (có hỏi nhóm tuổi và giới tính cho US10, không hỏi tên) ---- */
  var NHOM_TUOI = ["duoi-18", "18-30", "tren-30"];
  var GIOI_TINH = ["nu", "nam", "khac", "khong-noi"];
  man[0] = function () {
    canh([{ src: D.anh.thoMay, vitri: "trai" }]);
    function nhom(ten, ds, nhan, ns) {
      return '<fieldset class="nhom-chon"><legend>' + nhan + '</legend>' + ds.map(function (x) {
        return '<label class="chon-radio"><input type="radio" name="' + ten + '" value="' + x + '"><span>' + T(ns + "." + x) + '</span></label>';
      }).join("") + '</fieldset>';
    }
    var n = el('<section class="the gioi-thieu">' +
      '<h1>Aodai Atelier</h1>' +
      '<div class="ngon-ngu ngon-ngu-lon" role="group" aria-label="' + T("ui.nhanNgonNgu") + '"><button type="button" data-ngon-ngu="vi">Việt - VN</button><button type="button" data-ngon-ngu="en">English - ENG</button></div>' +
      '<p>' + T("ui.moDau1") + '</p>' +
      '<p class="mo">' + T("ui.moDau2") + '</p>' +
      '<div class="khao-sat">' + nhom("tuoi", NHOM_TUOI, T("ui.nhomTuoi"), "tuoi") + nhom("gioi", GIOI_TINH, T("ui.gioiTinh"), "gioiTinh") +
      '<p class="mo">' + T("ui.thongKe") + '</p></div>' +
      '<p class="mo ai-tao">' + T("ui.aiTao") + '</p>' +
      '<div class="hang-nut"><button class="nut" id="bat-dau" disabled>' + T("ui.vaoTiem") + '</button></div>' +
      '<button class="xuat-an" id="xuat-an" title="' + T("ui.xuatAnTitle") + '">' + T("ui.xuatAn") + '</button>' +
      '</section>');
    hienThi(n);
    T.dat(T.lang()); // tô sáng nút ngôn ngữ vừa vẽ
    var nut = n.querySelector("#bat-dau");
    ["tuoi", "gioi"].forEach(function (f) { // đổi ngôn ngữ giữa chừng: giữ lại mục đã chọn
      var v = state.tam[f], rd = v && n.querySelector('input[name=' + f + '][value="' + v + '"]'); if (rd) rd.checked = true;
    });
    function kiemTra() {
      var a = n.querySelector('input[name=tuoi]:checked'), b = n.querySelector('input[name=gioi]:checked');
      state.tam.tuoi = a ? a.value : null; state.tam.gioi = b ? b.value : null;
      nut.disabled = !(a && b);
    }
    n.addEventListener("change", kiemTra); kiemTra();
    nut.onclick = function () {
      DuLieu.batDau(n.querySelector('input[name=tuoi]:checked').value, n.querySelector('input[name=gioi]:checked').value);
      di(1);
    };
    n.querySelector("#xuat-an").onclick = xuatDuLieu;
  };
  function xuatDuLieu() {
    var so = DuLieu.xuatCSV();
    tienDo.textContent = so ? T("ui.daXuat", { n: so }) : T("ui.chuaCoDuLieu");
    setTimeout(capNhatTienDo, 2500);
  }
  document.addEventListener("keydown", function (e) { // phím tắt xuất dữ liệu
    if (e.ctrlKey && e.shiftKey && (e.key === "E" || e.key === "e")) { e.preventDefault(); xuatDuLieu(); }
  });

  /* ---- Bước 1: Nhận đơn (US01) ---- */
  man[1] = function () {
    canhThoVaKhach();
    var k = khach();
    var n = el('<section class="the">' +
      '<div class="vai-tro">' + khachT(k, "vaiTro") + '</div>' +
      '<div class="loi-ke dang-go" id="loi-ke" aria-live="polite"></div>' +
      '<div class="yeu-cau an" id="yeu-cau"><h3>' + T("ui.yeuCau") + '</h3><div class="the-tu" id="the-tu"></div></div>' +
      '<div class="hang-nut">' +
        '<button class="nut phu" id="bo-qua">' + T("ui.docNhanh") + '</button>' +
        '<button class="nut an" id="nhan-don">' + T("ui.nhanDon") + '</button>' +
      '</div></section>');
    hienThi(n);

    var loiKe = n.querySelector("#loi-ke"), yc = n.querySelector("#yeu-cau");
    var theTu = n.querySelector("#the-tu"), nutNhan = n.querySelector("#nhan-don"), nutQua = n.querySelector("#bo-qua");
    var i = 0, timer = null, xong = false;

    var chuLoi = khachT(k, "loiKe");
    theTu.innerHTML = khachT(k, "tuKhoa").map(function (t) { return '<span class="tu-khoa">' + t + '</span>'; }).join("");

    function ketThuc() {
      if (xong) return; xong = true;
      clearInterval(timer);
      loiKe.textContent = chuLoi;
      loiKe.classList.remove("dang-go");
      yc.classList.remove("an"); nutNhan.classList.remove("an"); nutQua.classList.add("an");
    }
    if (taiVe) ketThuc(); else timer = setInterval(function () {
      i += 2; loiKe.textContent = chuLoi.slice(0, i);
      if (i >= chuLoi.length) ketThuc();
    }, 28);
    nutQua.onclick = ketThuc;
    nutNhan.onclick = function () { di(2); };
  };

  /* ---- Bước 2: Số đo và dáng người (US02) ---- */
  var VONG = [{ key: "nguc" }, { key: "eo" }, { key: "mong" }];
  function tenVong(v) { return T("vong." + v.key); }
  var DAT_BAN_DAU = { nguc: 88, eo: 70, mong: 94 }; // khác số đo cả 3 khách, người chơi phải tự chỉnh

  man[2] = function () {
    var k = khach();
    var dat = (taiVe && state.tam.dat) || { nguc: DAT_BAN_DAU.nguc, eo: DAT_BAN_DAU.eo, mong: DAT_BAN_DAU.mong };
    state.tam.dat = dat;
    if (!taiVe) state.loiSoDo = 0;

    // ma-nơ-canh đứng bên phải, mặc định ảnh dáng cân đối; khớp đủ thì đổi sang ảnh dáng của khách
    canh([{ src: D.anh.thoMay, vitri: "trai" }, { src: D.anh.manocanh["can-doi"], vitri: "phai" }]);
    var imgMn = sanKhau.querySelector(".phai");
    imgMn.id = "manocanh";

    var n = el('<section class="the">' +
      '<h2>' + T("ui.soDoTitle") + '</h2>' +
      '<p class="mo" style="margin:0 0 8px">' + T("ui.soDoHuongDan") + '</p>' +
      '<div class="so-do-khach"><span class="vai-tro">' + khachT(k, "vaiTro") + '</span> ' +
        VONG.map(function (v) { return '<span class="chip-so">' + tenVong(v) + ' <b>' + k.soDo[v.key] + ' cm</b></span>'; }).join("") +
      '</div>' +
      '<div class="nup-bang">' +
        VONG.map(function (v) {
          return '<div class="nup-hang" data-k="' + v.key + '">' +
            '<span class="nup-ten">' + tenVong(v) + '</span>' +
            '<button class="nup" data-d="-1" aria-label="' + T("ui.giam", { ten: thap(tenVong(v)) }) + '">−</button>' +
            '<span class="nup-so"><b id="so-' + v.key + '">' + dat[v.key] + '</b> cm</span>' +
            '<button class="nup" data-d="1" aria-label="' + T("ui.tang", { ten: thap(tenVong(v)) }) + '">+</button>' +
            '<span class="nup-tt" id="tt-' + v.key + '"></span></div>';
        }).join("") +
      '</div>' +
      '<div class="ten-dang an" id="ten-dang"></div>' +
      '<div class="bao-loi an" id="bao-loi" role="alert"></div>' +
      '<div class="hang-nut"><button class="nut" id="tiep">' + T("ui.tiep") + '</button></div>' +
      '</section>');
    hienThi(n);

    var tenDang = n.querySelector("#ten-dang"), baoLoi = n.querySelector("#bao-loi");

    function khop(key) { return dat[key] === k.soDo[key]; }
    function capNhat() {
      VONG.forEach(function (v) {
        n.querySelector("#so-" + v.key).textContent = dat[v.key];
        var tt = n.querySelector("#tt-" + v.key), ok = khop(v.key);
        tt.textContent = ok ? T("ui.khop") : ""; tt.className = "nup-tt" + (ok ? " ok" : "");
        n.querySelector('[data-k="' + v.key + '"]').classList.toggle("khop", ok);
      });
      var tatCa = VONG.every(function (v) { return khop(v.key); });
      imgMn.src = D.anh.manocanh[tatCa ? k.dang : "can-doi"];
      imgMn.classList.toggle("khop", tatCa);
      tenDang.classList.toggle("an", !tatCa);
      if (tatCa) { tenDang.textContent = T("ui.dangNguoi", { ten: tenT("dang", k.dang) }); baoLoi.classList.add("an"); }
      return tatCa;
    }

    function buoc(key, d) { dat[key] = Math.max(60, Math.min(130, dat[key] + d)); capNhat(); }
    n.querySelectorAll(".nup").forEach(function (b) {
      var key = b.parentNode.getAttribute("data-k"), d = +b.getAttribute("data-d"), t1, t2;
      function dung() { clearTimeout(t1); clearInterval(t2); }
      b.addEventListener("pointerdown", function (e) {
        e.preventDefault(); buoc(key, d);
        t1 = setTimeout(function () { t2 = setInterval(function () { buoc(key, d); }, 70); }, 400);
      });
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { b.addEventListener(ev, dung); });
      b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); buoc(key, d); } });
    });

    n.querySelector("#tiep").onclick = function () {
      if (capNhat()) { state.dangDaXacNhan = k.dang; di(3); return; }
      state.loiSoDo++;
      var chua = VONG.filter(function (v) { return !khop(v.key); }).map(function (v) { return thap(tenVong(v)); });
      baoLoi.textContent = T("ui.chuaKhop", { ds: chua.join(", ") });
      baoLoi.classList.remove("an");
    };
    capNhat();
  };

  /* ---- Bảng "Yêu cầu của khách" + "Tiêu chí của khách" + "Điều khách không hài lòng" (S04), dùng cho bước 3, 4 ---- */
  function yeuCauGoc(k, thuGon) {
    return '<aside class="yeu-cau yeu-cau-goc' + (thuGon ? ' thu-gon' : '') + '" id="bang-khach">' +
      '<button type="button" class="yc-dau" aria-expanded="false"><span class="yc-ten">' + T("ui.ycTen", { vaiTro: khachT(k, "vaiTro") }) + '</span>' +
      '<span class="yc-tom" id="yc-tom"></span><span class="yc-mui" aria-hidden="true">▾</span></button>' +
      '<div class="yc-than"><div class="yc-trai"><div class="the-tu">' +
      khachT(k, "tuKhoa").map(function (t) { return '<span class="tu-khoa">' + t + '</span>'; }).join("") + '</div>' +
      '<h4>' + T("ui.tieuChiKhach") + '</h4><div id="yc-sao"></div>' +
      '<div class="mo yc-ghi">' + T("ui.tamTinhGhi") + '</div></div>' +
      '<div class="yc-phai"><h4>' + T("ui.khongHaiLong") + '</h4><div class="mo yc-ghi2">' + T("ui.chuThich") + '</div><div class="yc-tranh" id="yc-tranh"></div></div></div></aside>';
  }
  function apDungLuat(l, k) {
    if (!l.ap) return true;
    if (l.ap.khach && l.ap.khach.indexOf(k.id) < 0) return false;
    if (l.ap.dang && l.ap.dang.indexOf(k.dang) < 0) return false;
    return true;
  }
  function tcCuaKhach(k, ds) { for (var i = 0; i < ds.length; i++) if (k.tieuChi.indexOf(ds[i]) >= 0) return ds[i]; return null; }
  function taoC(don) { // gom lựa chọn của đơn thành đối tượng cho các luật trong data.js
    return {
      vai: tim(D.vai, don.vai), mau: tim(D.mau, don.mau), hoa: don.hoaTiet, co: don.co, tay: don.tay,
      doOm: don.doOm, doDaiTa: don.doDaiTa, phongCach: don.phongCach, viPham: 0
    };
  }
  /* Chấm tạm khi chưa chọn đủ: luật nào đụng tới mục chưa chọn thì bỏ qua (null). true/false = luật có/không vi phạm. */
  function danhGiaLuat(l, c0) {
    var thieu = false, r;
    danhGiaLuat.cham = false; // luật có đụng tới lựa chọn nào của đơn không (luật chỉ đếm vi phạm thì không)
    var p = new Proxy(c0, { get: function (t, key) {
      var v = t[key]; if (key !== "viPham") danhGiaLuat.cham = true;
      if ((v === undefined || v === null) && key !== "viPham") { thieu = true; return (key === "vai" || key === "mau") ? {} : v; }
      return v;
    } });
    try { r = l.dk(p); } catch (e) { return null; }
    return thieu ? null : !!r;
  }
  var TRUONG_C = { vai: "vai", mau: "mau", hoa: "hoaTiet", co: "co", tay: "tay", doOm: "doOm", doDaiTa: "doDaiTa", phongCach: "phongCach" };
  function cMotMuc(truong, id) { // đối tượng c chỉ có một mục được chọn, để biết lựa chọn đó ảnh hưởng tiêu chí nào
    var c = { viPham: 0 };
    c[truong] = (truong === "vai") ? tim(D.vai, id) : (truong === "mau") ? tim(D.mau, id) : id;
    return c;
  }
  function tieuChiCuaMuc(truong, id) { // các tiêu chí mà lựa chọn này làm đổi điểm (lấy từ luật trong data.js, mọi khách)
    var ds = [], c = cMotMuc(truong, id);
    D.luat.forEach(function (l) {
      if (danhGiaLuat(l, c) === true && danhGiaLuat.cham) l.tc.forEach(function (t) { if (ds.indexOf(t) < 0) ds.push(t); });
    });
    return ds;
  }
  function nhanTieuChi(truong, id, k) { // nhãn nhỏ dưới mỗi lựa chọn: tiêu chí của khách hiện tại tô đỏ son, tiêu chí khác để trung tính
    return tieuChiCuaMuc(truong, id).map(function (t) {
      return '<i class="nhan-tc' + (k.tieuChi.indexOf(t) >= 0 ? ' hop' : '') + '">' + tcT(t) + '</i>';
    }).join("");
  }
  function phanUngMuc(k, truong, id) { // câu khách nói ngay sau khi chọn: lấy từ luật chạm tới tiêu chí của khách
    var c = cMotMuc(truong, id), loi = null, khen = null, dau = { truong: truong, id: id };
    D.luat.forEach(function (l) {
      if (!apDungLuat(l, k) || danhGiaLuat(l, c) !== true || !danhGiaLuat.cham) return;
      var tc = tcCuaKhach(k, l.tc); if (!tc) return;
      if (l.loai === "loi" && !loi) loi = { loai: "loi", tc: tc, text: luatT(l, "msg"), dau: dau };
      if (l.loai === "khen" && !khen) khen = { loai: "khen", tc: tc, text: luatT(l, "msg"), dau: dau };
    });
    return loi || khen || { loai: "trung", tc: null, text: T("ui.khongYKien"), dau: dau };
  }
  function capNhatBang(n, k, don) { // vẽ lại sao tạm tính và danh sách "Điều khách không hài lòng" theo lựa chọn hiện tại
    var r = chamDiem(k, don, true), tong = 0;
    k.tieuChi.forEach(function (t) { tong += r.sao[t]; });
    n.querySelector("#yc-sao").innerHTML = k.tieuChi.map(function (t) {
      return '<div class="yc-sao-hang"><span>' + tcT(t) + '</span><span class="sao-hang">' + saoHtml(r.sao[t]) + '</span></div>';
    }).join("");
    n.querySelector("#yc-tom").textContent = T("ui.tamTinh", { n: (Math.round(tong / k.tieuChi.length * 2) / 2).toString().replace(".", T.lang() === "vi" ? "," : ".") });
    var c = taoC(don), da = {}, ht = [];
    D.luat.forEach(function (l) {
      if (!apDungLuat(l, k) || l.loai !== "loi") return;
      var tenL = luatT(l, "tranh") || luatT(l, "ten"); if (da[tenL]) return; da[tenL] = 1;
      var v = danhGiaLuat(l, c);
      ht.push('<span class="tranh ' + (v === null ? "chua" : v ? "vp" : "ok") + '"><b>' + (v === null ? "○" : v ? "✗" : "✓") + '</b> ' + tenL + '</span>');
    });
    n.querySelector("#yc-tranh").innerHTML = ht.join("");
  }
  function ganBangKhach(n) { // trên điện thoại bảng thu thành thanh ở đầu, chạm để mở
    var b = n.querySelector("#bang-khach"), nut = b.querySelector(".yc-dau");
    nut.onclick = function () { var mo = b.classList.toggle("mo"); nut.setAttribute("aria-expanded", mo ? "true" : "false"); };
  }
  function tim(ds, id) { for (var i = 0; i < ds.length; i++) if (ds[i].id === id) return ds[i]; return null; }
  function sang(hex) { // độ sáng 0..1
    var r = parseInt(hex.substr(1, 2), 16), g = parseInt(hex.substr(3, 2), 16), b = parseInt(hex.substr(5, 2), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  var HOA = {
    "tron": "none",
    "hoa-nhi": "radial-gradient(circle, @ 2px, transparent 3px)",
    "hoa-lon": "radial-gradient(circle, @ 12px, transparent 13px)",
    "ren": "radial-gradient(circle at 50% 100%, transparent 6px, @ 7px, @ 9px, transparent 10px)"
  };
  var HOA_SIZE = { "hoa-nhi": "12px 20px", "hoa-lon": "46px 46px", "ren": "16px 12px" };
  /* Vân và vệt sáng của ô mẫu theo từng vải (CSS). bóng: có vệt sáng; lì: phẳng, không vệt sáng; dày: vân thô hơn. */
  var VET_SANG = "linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,.5) 48%, rgba(255,255,255,0) 66%)";
  var VAN_VAI = {
    "soi-min":       { lop: [VET_SANG, "repeating-linear-gradient(90deg, rgba(255,255,255,.14) 0 1px, transparent 1px 3px)"] },                 // lụa tơ tằm: vệt sáng mềm + sợi dọc rất mịn
    "tron-bong-gat": { lop: ["linear-gradient(105deg, transparent 16%, rgba(255,255,255,.85) 28%, transparent 40%, transparent 54%, rgba(255,255,255,.65) 67%, transparent 80%)"] }, // satin: mặt trơn, hai vệt sáng gắt
    "det-chim":      { lop: ["linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,255,255,.35) 50%, rgba(255,255,255,0) 65%)",
                             "repeating-linear-gradient(45deg, rgba(0,0,0,.16) 0 2px, transparent 2px 14px)", "repeating-linear-gradient(-45deg, rgba(0,0,0,.16) 0 2px, transparent 2px 14px)"] }, // gấm: vân dệt chìm ô thoi, dày, có ánh
    "luoi-thua":     { lop: ["repeating-linear-gradient(0deg, rgba(255,255,255,.55) 0 1px, transparent 1px 8px)", "repeating-linear-gradient(90deg, rgba(255,255,255,.55) 0 1px, transparent 1px 8px)"] }, // voan: lưới thưa, trong
    "gan-ngang":     { lop: ["repeating-linear-gradient(0deg, rgba(0,0,0,.09) 0 1px, transparent 1px 3px)"] },                               // lụa co giãn: gân dệt kim ngang mịn, phẳng
    "cheo-tho":      { lop: ["repeating-linear-gradient(135deg, rgba(0,0,0,.2) 0 3px, transparent 3px 8px)"] }                                  // kate dày: vân chéo thô, phẳng
  };
  function veMau(el2, vai, mau, hoa) { // mẫu vải xem trước bằng CSS
    var hex = mau ? mau.hex : "#e9e1d2", anh = [], co = [];
    var mauHoa = sang(hex) > 0.6 ? "rgba(90,60,40,.45)" : "rgba(255,255,255,.7)";
    if (hoa && hoa !== "tron") { anh.push(HOA[hoa].replace(/@/g, mauHoa)); co.push(HOA_SIZE[hoa]); }
    var van = vai && VAN_VAI[vai.van];
    if (van) van.lop.forEach(function (l) { anh.push(l); co.push("auto"); });
    anh.push("linear-gradient(0deg, rgba(0,0,0,.05), rgba(0,0,0,.05))"); co.push("auto");
    el2.style.backgroundColor = hex;
    el2.style.backgroundImage = anh.join(",");
    el2.style.backgroundSize = co.join(",");
    el2.style.opacity = vai && vai.day === "mỏng" ? 0.62 : 1;
    el2.style.borderWidth = vai && vai.day === "dày" ? "6px" : "2px";
  }

  /* ---- Bước 3: Chọn vải (US03) ----
     Màn chính (hub): xem vải đã chọn, chọn màu, hoạ tiết. Loại vải chọn ở màn riêng "Tủ vải" (nền là tủ vải), chọn xong quay lại màn chính. */
  man[3] = function () {
    var k = khach(), don = state.don[state.khachIdx];
    if (!don.hoaTiet) don.hoaTiet = "tron";
    if (k.mauChoPhep && !don.mau) don.mau = k.mauChoPhep[0];
    if (state.man3 === "tu" && taiVe) tuVai(); else if (!don.vai) tuVai(); else hub(taiVe && state.tam.puHub ? { dau: state.tam.puHub } : null);
  };

  /* Màn "Tủ vải": giá gỗ có các cuộn vải dựng đứng; chạm một cuộn để xem chi tiết bên dưới, rồi bấm "Chọn vải này" */
  function tuVai() {
    canh([]);
    var k = khach(), don = state.don[state.khachIdx], choPhep = k.mauChoPhep, tamV = (taiVe && state.tam.vai) || {};
    var chon = tamV.chon || don.vai || null, mauChon = tamV.mauChon || don.mau || (choPhep ? choPhep[0] : null), mau = tim(D.mau, mauChon);
    state.man3 = "tu"; state.tam.vai = tamV;
    var n = el('<section class="the the-tu-vai">' + yeuCauGoc(k, true) +
      '<h2>' + T("ui.tuVai") + '</h2>' +
      '<div class="tu-go"><div class="ke" id="ke-vai"></div></div>' +
      '<h4>' + T("ui.mau") + '</h4><div class="luoi mau" id="l-mau"></div>' +
      '<div class="chi-tiet" id="chi-tiet"></div>' +
      '<div class="hang-nut">' + (don.vai ? '<button class="nut phu" id="quay-lai">' + T("ui.giuVai") + '</button>' : '') + '<button class="nut" id="chon-vai" disabled>' + T("ui.chonVaiNay") + '</button></div></section>');
    hienThi(n); root.classList.add("rong");
    var CAO = [92, 100, 86, 96, 90, 98]; // chiều cao các cuộn hơi khác nhau cho tự nhiên
    n.querySelector("#ke-vai").innerHTML = D.vai.map(function (v, i) {
      return '<button class="cuon-dung" data-id="' + v.id + '" aria-label="' + tenT("vai", v.id) + '" style="height:' + CAO[i % CAO.length] + '%"><span class="cuon-mau" data-v="' + v.id + '"></span></button>';
    }).join("");
    n.querySelector("#l-mau").innerHTML = D.mau.map(function (m) {
      var khoa = choPhep && choPhep.indexOf(m.id) < 0;
      return '<button class="o-mau' + (khoa ? ' khoa' : '') + '" data-id="' + m.id + '" style="--c:' + m.hex + '" ' + (khoa ? 'disabled' : '') +
        ' title="' + tenT("mau", m.id) + (khoa ? T("ui.khongDuocChon") : '') + '" aria-label="' + tenT("mau", m.id) + '"></button>';
    }).join("");
    function veCuon() { n.querySelectorAll(".cuon-mau").forEach(function (e) { veMau(e, tim(D.vai, e.dataset.v), mau, "tron"); e.style.borderWidth = "0"; e.style.opacity = 1; }); }
    function xemChiTiet() {
      tamV.chon = chon; tamV.mauChon = mauChon;
      veCuon();
      n.querySelectorAll("#l-mau .o-mau").forEach(function (b) { b.classList.toggle("chon", b.dataset.id === mauChon); });
      n.querySelectorAll(".cuon-dung").forEach(function (b) { b.classList.toggle("chon", b.dataset.id === chon); });
      var ct = n.querySelector("#chi-tiet"), v = chon && tim(D.vai, chon);
      if (!v) { ct.innerHTML = '<p class="mo" style="margin:0">' + T("ui.chamCuon") + '</p>'; n.querySelector("#chon-vai").disabled = true; return; }
      var tenMau = mau ? tenT("mau", mau.id) : "";
      ct.innerHTML = '<div class="ct-mau" id="ct-mau"></div><div class="ct-chu"><h3>' + tenT("vai", v.id) + '</h3>' +
        '<div class="ct-the"><i>' + T("day." + v.day) + '</i><i>' + T("bong." + v.bong) + '</i><i>' + T(v.gian ? "gian.co" : "gian.khong") + '</i>' + (tenMau ? '<i>' + T("ui.mauTag", { m: thap(tenMau) }) + '</i>' : '') + '</div>' +
        '<div class="nhan-hang">' + nhanTieuChi("vai", v.id, k) + '</div></div>';
      veMau(ct.querySelector("#ct-mau"), v, mau, "tron"); ct.querySelector("#ct-mau").style.borderWidth = "3px";
      n.querySelector("#chon-vai").disabled = !(chon && mauChon);
    }
    xemChiTiet(); capNhatBang(n, k, don); ganBangKhach(n);
    n.addEventListener("click", function (e) {
      if (e.target.closest("#quay-lai")) return hub(null);
      if (e.target.closest("#chon-vai")) {
        don.vai = chon; don.mau = mauChon; state.tam.vai = null;
        var pv = phanUngMuc(k, "vai", chon), pm = phanUngMuc(k, "mau", mauChon);   // ưu tiên lời khách chê, rồi lời khen
        return hub(pv.loai === "loi" ? pv : pm.loai === "loi" ? pm : pv.loai === "khen" ? pv : pm);
      }
      var m = e.target.closest("#l-mau .o-mau"); if (m && !m.disabled) { mauChon = m.dataset.id; mau = tim(D.mau, mauChon); xemChiTiet(); return; }
      var b = e.target.closest(".cuon-dung"); if (!b) return;
      chon = b.dataset.id; xemChiTiet();
    });
  }

  function hub(phanUng) {
    state.man3 = "hub"; state.tam.puHub = phanUng ? phanUng.dau : null;
    if (phanUng && phanUng.dau && taiVe) phanUng = phanUngMuc(khach(), phanUng.dau.truong, phanUng.dau.id); // viết lại câu khách theo ngôn ngữ mới
    canhThoVaKhach();
    var k = khach(), don = state.don[state.khachIdx];
    var n = el('<section class="the">' + yeuCauGoc(k) +
      '<h2>' + T("ui.chonVai") + '</h2>' +
      '<div class="phan-ung" id="phan-ung" aria-live="polite">' + T("ui.hoaHuongDan") + '</div>' +
      '<div class="chon-bo">' +
        '<div class="chon-trai">' +
          '<h4>' + T("ui.loaiVaiMau") + '</h4><button class="lua vai-hien" id="mo-tu"><b id="ten-vai"></b><span id="tt-vai"></span><u>' + T("ui.doiVai") + '</u></button>' +
          '<h4>' + T("ui.hoaTiet") + '</h4><div class="luoi hoa" id="l-hoa"></div>' +
        '</div>' +
        '<div class="chon-phai"><div class="mau-vai" id="mau-vai"></div><div class="mo" id="mo-ta-vai"></div></div>' +
      '</div>' +
      '<div class="hang-nut"><button class="nut" id="tiep" disabled>' + T("ui.tiep") + '</button></div></section>');
    hienThi(n);

    var lHoa = n.querySelector("#l-hoa");
    lHoa.innerHTML = D.hoaTiet.map(function (h) { return '<button class="lua nho" data-id="' + h.id + '">' + tenT("hoaTiet", h.id) + '<em class="nhan-hang">' + nhanTieuChi("hoa", h.id, k) + '</em></button>'; }).join("");

    function noiPhanUng(p) {
      var o = n.querySelector("#phan-ung"); o.className = "phan-ung " + p.loai;
      o.innerHTML = (p.tc ? '<b>' + tcT(p.tc) + ':</b> ' : '') + p.text;
    }
    function ve() {
      n.querySelectorAll("#l-hoa .lua").forEach(function (b) { b.classList.toggle("chon", b.dataset.id === don.hoaTiet); });
      var vai = tim(D.vai, don.vai), mau = tim(D.mau, don.mau);
      n.querySelector("#ten-vai").textContent = vai ? tenT("vai", vai.id) : T("ui.chuaChonVai");
      n.querySelector("#tt-vai").textContent = vai ? theVai(vai) + (mau ? " · " + T("ui.mauTag", { m: thap(tenT("mau", mau.id)) }) : "") : "";
      veMau(n.querySelector("#mau-vai"), vai, mau, don.hoaTiet);
      n.querySelector("#mo-ta-vai").textContent = (vai ? tenT("vai", vai.id) : T("ui.chuaChonVai")) + (mau ? " · " + tenT("mau", mau.id) : "") +
        (don.hoaTiet && don.hoaTiet !== "tron" ? " · " + thap(tenT("hoaTiet", don.hoaTiet)) : "");
      n.querySelector("#tiep").disabled = !(don.vai && don.mau);
      capNhatBang(n, k, don);
    }
    ganBangKhach(n);
    if (phanUng) noiPhanUng(phanUng);
    n.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.id === "mo-tu") return tuVai();
      if (!b.dataset.id) return;
      var p = b.parentNode.id;
      if (p === "l-hoa") { don.hoaTiet = b.dataset.id; var pu = phanUngMuc(k, "hoa", b.dataset.id); state.tam.puHub = pu.dau; noiPhanUng(pu); }
      ve();
    });
    n.querySelector("#tiep").onclick = function () { di(4); }; // lựa chọn đã lưu trong state.don[khachIdx]
    ve();
  }

  /* ---- Bước 4: Chọn kiểu (US04) ---- */
  var NHOM_KIEU = [
    { k: "co", ds: D.co }, { k: "tay", ds: D.tay }, { k: "doOm", ds: D.doOm },
    { k: "doDaiTa", ds: D.doDaiTa }, { k: "phongCach", ds: D.phongCach }
  ];
  man[4] = function () {
    canhThoVaKhach();
    var k = khach(), don = state.don[state.khachIdx], codinh = !!k.kieuCoDinh;
    if (codinh) NHOM_KIEU.forEach(function (g) { don[g.k] = k.kieuCoDinh[g.k]; });

    var n = el('<section class="the">' + yeuCauGoc(k) +
      '<h2>' + T("ui.chonKieu") + '</h2>' +
      (codinh ? '<p class="mo" style="margin:0 0 6px">' + T("ui.kieuCoDinh") + '</p>' : '<div class="phan-ung" id="phan-ung" aria-live="polite">' + T("ui.kieuHuongDan") + '</div>') +
      '<div class="kieu-bo"><div class="phac-khung" id="phac"></div><div class="kieu-chon">' +
      NHOM_KIEU.map(function (g) {
        return '<h4>' + T("nhomKieu." + g.k) + '</h4><div class="chip-hang" data-g="' + g.k + '">' +
          g.ds.map(function (o) {
            return '<button class="lua nho" data-id="' + o.id + '"' + (codinh ? ' disabled' : '') + '>' + tenT(g.k, o.id) + (codinh ? '' : '<em class="nhan-hang">' + nhanTieuChi(g.k, o.id, k) + '</em>') + '</button>';
          }).join("") + '</div>';
      }).join("") +
      '</div></div>' +
      '<div class="hang-nut"><button class="nut" id="tiep" disabled>' + (codinh ? T("ui.xacNhanKieu") : T("ui.tiep")) + '</button></div></section>');
    hienThi(n); root.classList.add("rong");
    if (taiVe && state.tam.pu4) { var o4 = n.querySelector("#phan-ung"), p4 = phanUngMuc(k, state.tam.pu4.truong, state.tam.pu4.id); if (o4) { o4.className = "phan-ung " + p4.loai; o4.innerHTML = (p4.tc ? '<b>' + tcT(p4.tc) + ':</b> ' : '') + p4.text; } }
    if (!taiVe) state.tam.pu4 = null;

    function ve() {
      var vai = tim(D.vai, don.vai), mau = tim(D.mau, don.mau);
      n.querySelector("#phac").innerHTML = veAo({
        mau: mau ? mau.hex : "#f7f5f0", bong: vai && vai.bong === "bóng", mong: vai && vai.day === "mỏng", hoa: don.hoaTiet,
        co: don.co, tay: don.tay, doOm: don.doOm, doDaiTa: don.doDaiTa, phongCach: don.phongCach
      });
      NHOM_KIEU.forEach(function (g) {
        n.querySelectorAll('[data-g="' + g.k + '"] .lua').forEach(function (b) { b.classList.toggle("chon", b.dataset.id === don[g.k]); });
      });
      n.querySelector("#tiep").disabled = !NHOM_KIEU.every(function (g) { return don[g.k]; });
      capNhatBang(n, k, don);
    }
    ganBangKhach(n);
    n.addEventListener("click", function (e) {
      var b = e.target.closest(".lua"); if (!b || b.disabled) return;
      var g = b.parentNode.getAttribute("data-g"); don[g] = b.dataset.id;
      var p = phanUngMuc(k, g, b.dataset.id), o = n.querySelector("#phan-ung");
      state.tam.pu4 = p.dau;
      if (o) { o.className = "phan-ung " + p.loai; o.innerHTML = (p.tc ? '<b>' + tcT(p.tc) + ':</b> ' : '') + p.text; }
      ve();
    });
    n.querySelector("#tiep").onclick = function () { di(5); }; // kiểu đã lưu trong state.don[khachIdx]
    ve();
  };

  /* ---- Bước 5: Cắt và may máy (US05) ---- */
  man[5] = function () {
    canhThoVaKhach();
    var don = state.don[state.khachIdx];
    var n = el('<section class="the">' +
      '<h2>' + T("ui.mayTitle") + '</h2>' +
      '<p class="mo" id="loi-may" style="margin:0 0 8px">' + T("ui.maySanSang") + '</p>' +
      '<div class="may-khung">' +
        '<div class="may-vai" id="may-vai"><div class="nua trai"></div><div class="nua phai"></div></div>' +
        '<span class="keo" id="keo">✂️</span>' +
        '<div class="duong-chi" id="duong-chi"></div>' +
        '<span class="kim" id="kim">🪡</span>' +
      '</div>' +
      '<div class="hang-nut"><button class="nut" id="may">' + T("ui.may") + '</button><button class="nut an" id="sang-6">' + T("ui.sangKhau") + '</button></div>' +
      '</section>');
    hienThi(n);

    var vai = tim(D.vai, don.vai), mau = tim(D.mau, don.mau);
    n.querySelectorAll(".nua").forEach(function (nua) { veMau(nua, vai, mau, don.hoaTiet); nua.style.opacity = 1; });
    var tho = sanKhau.querySelector(".trai");
    var nutMay = n.querySelector("#may"), loi = n.querySelector("#loi-may"), khung = n.querySelector(".may-khung");

    nutMay.onclick = function () {
      nutMay.disabled = true;
      loi.textContent = T("ui.dangCat");
      khung.classList.add("dang-cat");                          // kéo cắt chạy ngang qua tấm vải (~1 giây)
      setTimeout(function () {
        khung.classList.add("da-cat");                           // hai mảnh vải tách ra
        loi.textContent = T("ui.dangMay");
        tho.classList.add("may"); khung.classList.add("dang-may"); // đường chỉ chạy dần (~1,5 giây)
      }, 1000);
      setTimeout(function () {
        tho.classList.remove("may");
        loi.textContent = T("ui.mayXong");
        n.querySelector("#sang-6").classList.remove("an"); nutMay.classList.add("an");
      }, 2600);
    };
    n.querySelector("#sang-6").onclick = function () { di(6); };
  };

  /* ---- Bước 6: Khâu tay mép tà (US06, S05) ----
     Người chơi đặt từng mũi khâu đúng chỗ bấm/chạm, theo tốc độ của mình (không có nhịp, không giới hạn thời gian).
     Mỗi mũi được so với chấm chỉ dẫn gần nhất chưa khâu; điểm minigame = trung bình độ chính xác các mũi (0..100). */
  var NS = "http://www.w3.org/2000/svg";
  var CHAM = window.matchMedia && window.matchMedia("(pointer: coarse), (max-width: 700px)").matches; // màn cảm ứng / điện thoại
  function chinhXacMui(lech, K) { // lệch <= datPx: đạt trọn; càng xa càng mất điểm; từ hongPx trở đi: 0
    return Math.max(0, Math.min(1, 1 - (lech - K.datPx) / (K.hongPx - K.datPx)));
  }
  function khoangCachDenDuong(x, y, ds) { // khoảng cách từ điểm tới đường chỉ dẫn (các đoạn nối các chấm)
    var best = Infinity;
    for (var j = 0; j < ds.length - 1; j++) {
      var ax = ds[j][0], ay = ds[j][1], bx = ds[j + 1][0], by = ds[j + 1][1], dx = bx - ax, dy = by - ay;
      var t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      best = Math.min(best, Math.hypot(x - (ax + t * dx), y - (ay + t * dy)));
    }
    return best;
  }
  man[6] = function () {
    canh([]); // minigame dùng toàn bộ khung hình, không có nhân vật
    var K = D.khauTay, don = state.don[state.khachIdx];
    var n = el('<section class="the">' +
      '<h2>' + T("ui.khauTitle") + '</h2>' +
      '<p class="mo" id="huong-dan" style="margin:0 0 8px">' + T("ui.khauHuongDan") + '</p>' +
      '<div class="khau-khung"><img src="' + D.anh.khauTay + '" alt="' + T("ui.mepTa") + '" draggable="false">' +
        '<svg id="khau-svg" viewBox="0 0 ' + K.anhRong + ' ' + K.anhCao + '"></svg></div>' +
      '<div class="khau-tt"><span id="khau-so">' + T("ui.mui", { a: 0, b: K.soDiem }) + '</span><span id="khau-nx"></span></div>' +
      '<div class="hang-nut"><button class="nut" id="bat-dau-khau">' + T("ui.batDauKhau") + '</button><button class="nut an" id="sang-7">' + T("ui.khachThu") + '</button></div>' +
      '</section>');
    hienThi(n); root.classList.add("rong");

    var svg = n.querySelector("#khau-svg"), so = n.querySelector("#khau-so");
    function tao(ten, thuoc) { var e = document.createElementNS(NS, ten); for (var a in thuoc) e.setAttribute(a, thuoc[a]); svg.appendChild(e); return e; }
    var RDOT = 9, RMAX = 70; // bán kính chấm và vòng lớn nhất (đơn vị ảnh)
    var chamEl = K.diem.map(function (p) { return tao("circle", { cx: p[0], cy: p[1], r: RDOT, fill: "rgba(181,51,46,.28)", stroke: "rgba(181,51,46,.85)", "stroke-width": 3 }); });
    var chi = tao("polyline", { points: "", fill: "none", stroke: "rgba(74,52,38,.55)", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": "10 8" });

    var t0 = 0, chay = false, raf = 0, daBam = [], kq = [], vong = [];   // kq[j]: kết quả mũi j; vong[j]: vòng thu nhỏ của chấm j
    function hen(j) { return t0 + j * K.nhipMs + K.vongMs; }              // thời điểm lý tưởng để bấm chấm j (vòng khít chấm)
    function huongDuong(j) { var a = K.diem[Math.max(0, j - 1)], c = K.diem[Math.min(K.diem.length - 1, j + 1)]; return Math.atan2(c[1] - a[1], c[0] - a[0]); }
    function loiNoi(x, y, txt, mau) {
      var t = tao("text", { x: x, y: y - 30, "text-anchor": "middle", "font-size": 28, "font-weight": 700, fill: mau, stroke: "#fff", "stroke-width": 5, "paint-order": "stroke" });
      t.textContent = txt; setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 800);
    }
    function toaDo(e) { // điểm chạm màn hình -> toạ độ ảnh gốc (đúng cả khi vùng khâu được phóng to trên điện thoại)
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var q = pt.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y];
    }
    function chamNhip(lechMs) { // 1 khi bấm đúng lúc, 0 khi lệch >= nhipLechMs
      var a = Math.abs(lechMs); return Math.max(0, Math.min(1, 1 - (a - K.nhipDatMs) / (K.nhipLechMs - K.nhipDatMs)));
    }
    function mauDiem(d) { return d >= 0.75 ? "#8DAA7B" : d >= 0.45 ? "#e0b84a" : "#B5332E"; }
    function xong() { return kq.filter(Boolean).length >= K.soDiem; }
    function chuaXong() { for (var j = 0; j < K.soDiem; j++) if (!kq[j]) return j; return -1; }

    function khung() { // mỗi khung hình: thu nhỏ các vòng, đánh trượt mũi quá hạn
      if (!chay) return;
      var now = Date.now();
      for (var j = 0; j < K.soDiem; j++) {
        if (kq[j]) { if (vong[j]) { vong[j].remove(); vong[j] = null; } continue; }
        var sinh = t0 + j * K.nhipMs;
        if (now < sinh) continue;
        if (!vong[j]) vong[j] = tao("circle", { cx: K.diem[j][0], cy: K.diem[j][1], fill: "none", stroke: "#B5332E", "stroke-width": 5 });
        var tien = Math.min(1, (now - sinh) / K.vongMs);
        vong[j].setAttribute("r", RDOT + (RMAX - RDOT) * (1 - tien));
        vong[j].setAttribute("stroke-opacity", .35 + .65 * tien);
        if (now > hen(j) + K.nhipLechMs) { // quá hạn: trượt mũi này
          kq[j] = { x: K.diem[j][0], y: K.diem[j][1], lechPx: null, lechMs: null, hong: true, viTri: 0, nhip: 0, diem: 0 };
          chamEl[j].setAttribute("fill", "#B5332E"); chamEl[j].setAttribute("fill-opacity", .7);
          loiNoi(K.diem[j][0], K.diem[j][1], T("ui.truot"), "#7a1f1b"); capNhat();
        }
      }
      if (xong()) return ketThuc();
      raf = requestAnimationFrame(khung);
    }
    function capNhat() { so.textContent = T("ui.mui", { a: kq.filter(Boolean).length, b: K.soDiem }); }

    function bat(e) {
      if (!chay) return;
      e.preventDefault();
      var now = Date.now(), j = chuaXong();
      if (j < 0 || now < t0 + j * K.nhipMs) return;            // chưa có vòng nào hiện ra
      var q = toaDo(e), x = q[0], y = q[1];
      var lechPx = Math.hypot(x - K.diem[j][0], y - K.diem[j][1]), lechMs = now - hen(j);
      // Trên màn cảm ứng ngón tay không chạm chính xác tới từng px: ngưỡng không được nhỏ hơn mức ngón tay làm được (6 px đạt, 24 px hỏng, tính trên màn hình)
      var tl = svg.getBoundingClientRect().width / K.anhRong, K2 = K;
      if (CHAM) K2 = { datPx: Math.max(K.datPx, 6 / tl), hongPx: Math.max(K.hongPx, 24 / tl), ngoaiDuongPx: Math.max(K.ngoaiDuongPx, 28 / tl) };
      var hong = lechPx >= K2.hongPx || khoangCachDenDuong(x, y, K.diem) > K2.ngoaiDuongPx;   // bấm lệch xa chấm / ngoài đường chỉ = mũi hỏng
      var viTri = hong ? 0 : chinhXacMui(lechPx, K2), nhip = chamNhip(lechMs), d = (viTri + nhip) / 2;
      kq[j] = { x: Math.round(x), y: Math.round(y), lechPx: Math.round(lechPx), lechMs: Math.round(lechMs), hong: hong, viTri: viTri, nhip: nhip, diem: d };
      // mũi khâu vẽ đúng chỗ đã bấm, xuôi theo đường chỉ: lệch chỗ nào thì xấu ở chỗ đó
      var ang = huongDuong(j), dx = Math.cos(ang) * 22, dy = Math.sin(ang) * 22, mau = hong ? "#7a1f1b" : mauDiem(d);
      tao("line", { x1: x - dx, y1: y - dy, x2: x + dx, y2: y + dy, stroke: mau, "stroke-width": 9, "stroke-linecap": "round" });
      tao("circle", { cx: x, cy: y, r: 3.5, fill: "#fff" });
      chamEl[j].setAttribute("fill", mau); chamEl[j].setAttribute("fill-opacity", .5);
      daBam.push(x.toFixed(1) + "," + y.toFixed(1)); chi.setAttribute("points", daBam.join(" "));
      var chu = T("ui." + (hong ? "hong" : (viTri < 0.5 ? "lech" : Math.abs(lechMs) > K.nhipDatMs ? (lechMs < 0 ? "som" : "tre") : d >= 0.85 ? "hoanHao" : "tot")));
      loiNoi(x, y, chu, hong ? "#7a1f1b" : d >= 0.75 ? "#4f7a3c" : d >= 0.45 ? "#9a7410" : "#8f2623");
      capNhat();
    }
    function ketThuc() {
      chay = false; cancelAnimationFrame(raf); vong.forEach(function (v) { if (v) v.remove(); });
      var tv = 0, tn = 0, hong = 0, lechTong = 0, soCoLech = 0;
      kq.forEach(function (c) { tv += c.viTri; tn += c.nhip; if (c.hong) hong++; if (c.lechPx !== null) { lechTong += c.lechPx; soCoLech++; } });
      var viTri = tv / K.soDiem * 100, nhip = tn / K.soDiem * 100;
      var diem = Math.round(viTri * K.trongSoViTri + nhip * (1 - K.trongSoViTri));      // kết hợp độ thẳng của mũi khâu và nhịp
      var lechMm = soCoLech ? Math.round(lechTong / soCoLech / K.pxMotMm * 10) / 10 : null;
      don.khauTay = { diem: diem, doChinhXac: Math.round(viTri), nhip: Math.round(nhip), soMuiHong: hong, lechTrungBinhPx: soCoLech ? Math.round(lechTong / soCoLech) : null, chiTiet: kq };
      don.khauTay.lechMm = lechMm;
      hienKetQuaKhau(n, don.khauTay);
    }
    function hienKetQuaKhau(n, kt) { // viết kết quả khâu tay (dùng lại khi đổi ngôn ngữ sau khi đã khâu xong)
      var diem = kt.diem, viTri = kt.doChinhXac, nhip = kt.nhip, hong = kt.soMuiHong, lechMm = kt.lechMm;
      var nx = diem >= K.nguongCong && viTri >= 75 ? "nxTot" : viTri < 60 ? "nxLech" : nhip < 60 ? "nxNhip" : "nxOn";
      n.querySelector("#huong-dan").innerHTML = '<b style="font-size:18px;color:var(--nhan-toi)">' + T("ui.diemKhau", { d: diem }) + '</b> · ' + T("ui." + nx) +
        ' <span class="mo">' + T("ui.chiTietKhau", { v: viTri, n: nhip, h: hong ? T("ui.muiHong", { n: hong }) : "", l: (lechMm === null || lechMm === undefined) ? "" : T("ui.lechTB", { mm: String(lechMm).replace(".", T.lang() === "vi" ? "," : ".") }) }) + '</span>';
      so.textContent = T("ui.daKhauXong", { n: K.soDiem });
      n.querySelector("#sang-7").classList.remove("an"); n.querySelector("#bat-dau-khau").classList.add("an");
    }
    if (taiVe && don.khauTay) hienKetQuaKhau(n, don.khauTay); // đã khâu xong: không cho khâu lại khi đổi ngôn ngữ
    n.querySelector("#bat-dau-khau").onclick = function () {
      this.classList.add("an"); n.querySelector("#huong-dan").textContent = T("ui.bamKhiKhit");
      t0 = Date.now() + 700; chay = true; raf = requestAnimationFrame(khung);
    };
    svg.addEventListener("pointerdown", bat);
    n.querySelector("#sang-7").onclick = function () { chay = false; cancelAnimationFrame(raf); di(7); };
  };

  /* ---- Chấm điểm (US07): đọc luật trong data.js ---- */
  function chamDiem(k, don, tam) { // tam = true: chấm tạm khi chưa chọn đủ (luật đụng mục chưa chọn thì bỏ qua), cùng công thức với chấm thật
    var c = taoC(don);
    function apDung(l) { return apDungLuat(l, k); }
    function tcCuaKhachLocal(ds) { return tcCuaKhach(k, ds); }
    function dk(l) { return tam ? danhGiaLuat(l, c) === true : l.dk(c); }
    var sao = {}; k.tieuChi.forEach(function (t) { sao[t] = 5; });
    var nhanXet = [], soLoi = 0;

    // lượt 1: đếm vi phạm quy định trường để luật "khen đúng quy định" dùng được
    D.luat.forEach(function (l) { if (apDung(l) && l.loai === "loi" && l.tc[0] === "Đúng quy định" && dk(l)) c.viPham++; });
    D.luat.forEach(function (l) {
      if (!apDung(l) || !dk(l)) return;
      if (l.loai === "loi") {
        var tc = tcCuaKhachLocal(l.tc); if (!tc) return;
        sao[tc] = Math.max(1, sao[tc] - 1); soLoi++;
        nhanXet.push({ loai: "loi", tc: tc, id: l.id, ten: luatT(l, "ten") || T("ui.loiMacDinh"), text: luatT(l, "msg") });
      } else nhanXet.push({ loai: "khen", tc: null, id: l.id, text: luatT(l, "msg") });
    });

    // điểm khâu tay: cộng/trừ tối đa 1 sao vào Mềm mại, Thanh lịch (nếu khách có)
    var kt = don.khauTay ? don.khauTay.diem : null;
    if (kt !== null) {
      var anhHuong = D.tieuChiKhauTay.filter(function (t) { return k.tieuChi.indexOf(t) >= 0; });
      if (kt < D.khauTay.nguongTru && anhHuong.length) {
        anhHuong.forEach(function (t) { sao[t] = Math.max(1, sao[t] - 1); }); soLoi++;
        nhanXet.push({ loai: "loi", tc: anhHuong.join(", "), id: "khau-tay", ten: T("ui.khauLech"), text: T("ui.khauNxXau", { d: kt }) });
      } else if (kt >= D.khauTay.nguongCong && anhHuong.length) {
        anhHuong.forEach(function (t) { sao[t] = Math.min(5, sao[t] + 1); });
        nhanXet.push({ loai: "khen", tc: null, id: "khau-tay", text: T("ui.khauNxTot", { d: kt }) });
      }
    }
    var tong = 0; k.tieuChi.forEach(function (t) { tong += sao[t]; });
    tong = Math.round(tong / k.tieuChi.length * 2) / 2;
    return { sao: sao, tong: tong, nhanXet: nhanXet, soLoi: soLoi };
  }
  function saoHtml(v) { // v: 0..5, bước 0,5
    var h = "";
    for (var i = 1; i <= 5; i++) h += '<span class="sao ' + (v >= i ? "day" : (v >= i - 0.5 ? "nua" : "")) + '">★</span>';
    return h;
  }

  /* Khách mặc áo dài trắng, tô màu vải bằng multiply chỉ trong vùng áo (mask), phủ hoạ tiết và độ bóng */
  var uidAo = 0;
  function khachMacAo(k, don) {
    var id = "t" + (++uidAo), mau = tim(D.mau, don.mau), vai = tim(D.vai, don.vai), hex = mau.hex;
    var mauHoa = sang(hex) > 0.6 ? "rgba(165,85,100,.7)" : "rgba(255,255,255,.8)";
    var maskSrc = k.anhAoDai.replace("khach_", "ao_").replace("_aodai", "");
    var mx = '<rect width="864" height="1152" mask="url(#m' + id + ')" ';
    var out = '<svg class="nv phai thu-ao" viewBox="0 0 864 1152" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>' +
      '<mask id="m' + id + '" style="mask-type:alpha"><image href="' + maskSrc + '" width="864" height="1152"/></mask>' +
      '<mask id="q' + id + '" style="mask-type:alpha"><image href="' + maskSrc.replace("/ao_", "/quan_") + '" width="864" height="1152"/></mask>' +
      '<linearGradient id="g' + id + '" x1="0" y1="0" x2="1" y2="0.2"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      hoaDefs(id, mauHoa, 2.4) + '</defs>' +
      '<image href="' + k.anhAoDai + '" width="864" height="1152"/>' +
      mx + 'fill="' + hex + '" opacity="' + (vai.day === "mỏng" ? 0.85 : 1) + '" style="mix-blend-mode:multiply"/>' +
      '<rect width="864" height="1152" mask="url(#q' + id + ')" fill="' + hex + '" opacity="' + (vai.day === "mỏng" ? 0.85 : 1) + '" style="mix-blend-mode:multiply"/>'; // quần cùng màu áo, luôn trơn
    if (don.hoaTiet === "hoa-nhi") out += mx + 'fill="url(#hn' + id + ')"/>';
    if (don.hoaTiet === "hoa-lon") out += mx + 'fill="url(#hl' + id + ')"/>';
    if (don.hoaTiet === "ren") out += mx + 'fill="url(#rn' + id + ')"/>';
    if (vai.bong === "bóng") out += mx + 'fill="url(#g' + id + ')" style="mix-blend-mode:soft-light"/>';
    var co = coAo(k.id, don.co); // cổ không phải cổ cao: vẽ đè lên cổ đứng của ảnh gốc
    if (co) out += '<defs><clipPath id="cc' + id + '"><rect x="0" y="' + co.cat + '" width="864" height="400"/></clipPath><linearGradient id="cd' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + (co.y0 - 8) + '" x2="0" y2="' + (co.y0 + 6) + '"><stop offset="0" stop-color="' + co.mauDa + '" stop-opacity="0"/><stop offset="1" stop-color="' + co.mauDa + '"/></linearGradient></defs>' +
      '<path d="' + co.phu + '" fill="' + hex + '" clip-path="url(#cc' + id + ')"/><path d="' + co.da + '" fill="url(#cn' + id + ')"/>' +
      '<path d="' + co.vien + '" fill="none" stroke="' + hex + '" stroke-width="5" stroke-linecap="round"/><path d="' + co.vien + '" fill="none" stroke="rgba(60,40,30,.55)" stroke-width="1.6" transform="translate(0 2.5)"/>' +
      '<defs><linearGradient id="cn' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + (co.y0 - 2) + '" x2="0" y2="' + (co.y0 + 34) + '"><stop offset="0" stop-color="' + co.mauToi + '"/><stop offset="1" stop-color="' + co.mauDa + '"/></linearGradient><linearGradient id="cs' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + co.mauToi + '" stop-opacity=".5"/><stop offset=".45" stop-color="' + co.mauToi + '" stop-opacity="0"/></linearGradient></defs>';
    if (co) out += '<image href="' + maskSrc.replace("/ao_", "/toc_") + '" width="864" height="1152"/>'; // tóc vẽ lại trên cùng
    return out + '</svg>';
  }

  /* ---- Bước 7: Khách thử áo và chấm điểm (US07) ---- */
  man[7] = function () {
    var k = khach(), don = state.don[state.khachIdx];
    var kq = don.ketQua = chamDiem(k, don);
    canh([], true);
    sanKhau.insertAdjacentHTML("beforeend", khachMacAo(k, don));

    var hang = k.tieuChi.map(function (t, i) {
      return '<div class="tc-hang" style="animation-delay:' + (0.5 + i * 0.55) + 's"><span class="tc-ten">' + tcT(t) + '</span><span class="sao-hang">' + saoHtml(kq.sao[t]) + '</span><b>' + kq.sao[t] + '/5</b></div>';
    }).join("");
    var loi = kq.nhanXet.filter(function (x) { return x.loai === "loi"; }), khen = kq.nhanXet.filter(function (x) { return x.loai === "khen"; });
    var delay = 0.5 + k.tieuChi.length * 0.55;
    var n = el('<section class="the">' +
      '<h2>' + T("ui.thuAo") + '</h2>' +
      '<div class="tc-bang">' + hang + '</div>' +
      '<div class="tong-diem" style="animation-delay:' + delay + 's">' + T("ui.diemKhach") + ' <span class="sao-hang to">' + saoHtml(kq.tong) + '</span> <b>' + kq.tong + '/5</b></div>' +
      '<div class="nhan-xet" style="animation-delay:' + (delay + 0.5) + 's">' +
        (loi.length ? '<h4>' + T("ui.chuaOn") + '</h4><ul>' + loi.map(function (x) { return '<li class="loi"><span class="nhan-tru">' + x.ten + '</span>' + x.text + '<span class="tru-sao">' + T("ui.truSao", { tc: tcT(x.tc) }) + '</span></li>'; }).join("") + '</ul>' : '') +
        (khen.length ? '<h4>' + T("ui.lamTot") + '</h4><ul>' + khen.map(function (x) { return '<li class="khen">' + x.text + '</li>'; }).join("") + '</ul>' : '') +
        (!loi.length && !khen.length ? '<p class="mo">' + T("ui.vuaVan") + '</p>' : '') +
      '</div>' +
      '<div class="hang-nut"><button class="nut" id="tiep">' + T("ui.tiep") + '</button></div></section>');
    hienThi(n); root.classList.add("lech-trai");
    n.querySelector("#tiep").onclick = function () { di(8); };
  };

  /* ---- Bước 8: Hoàn thành đơn, sang khách tiếp (US09; nút Chụp ảnh của US08 sẽ thêm vào đây) ---- */
  man[8] = function () {
    var k = khach(), don = state.don[state.khachIdx], kq = don.ketQua, cuoi = state.khachIdx === D.khach.length - 1;
    canh([], true);
    sanKhau.insertAdjacentHTML("beforeend", khachMacAo(k, don));
    var loi = T(kq.tong >= 4 ? "ui.haiLong3" : kq.tong >= 3 ? "ui.haiLong2" : "ui.haiLong1");
    var n = el('<section class="the gioi-thieu">' +
      '<h2>' + T("ui.hoanThanh", { vaiTro: khachT(k, "vaiTro"), vaiTroThap: thap(khachT(k, "vaiTro")) }) + '</h2>' +
      '<p>' + loi + '</p>' +
      '<div class="tong-diem" style="opacity:1;animation:none">' + T("ui.diem") + ' <span class="sao-hang to">' + saoHtml(kq.tong) + '</span> <b>' + kq.tong + '/5</b></div>' +
      '<p class="mo">' + T("ui.daXongKhach", { a: state.khachIdx + 1, b: D.khach.length }) + '</p>' +
      '<p class="mo" id="chup-tt" role="status"></p>' +
      '<div class="hang-nut" id="hang-nut-8"><button class="nut phu" id="chup">' + T("ui.chup") + '</button><button class="nut" id="tiep-khach">' + (cuoi ? T("ui.xemTongKet") : T("ui.khachTiep")) + '</button></div>' +
      '</section>');
    hienThi(n); root.classList.add("lech-trai");
    var nutChup = n.querySelector("#chup"), tt = n.querySelector("#chup-tt");
    nutChup.onclick = function () { // US08: tải ảnh PNG của áo kèm số sao, không kèm tên khách
      nutChup.disabled = true; tt.textContent = T("ui.dangChup");
      var mau = tim(D.mau, don.mau), vai = tim(D.vai, don.vai);
      chupAo({ khachId: k.id, mauHex: mau.hex, sangMau: sang(mau.hex) > 0.6, day: vai.day, bong: vai.bong === "bóng", hoa: don.hoaTiet, co: don.co, tong: kq.tong, chuSao: T("ui.anhSao", { n: kq.tong }) })
        .then(function (blob) {
          var ten = "aodai_atelier_ao_" + (state.khachIdx + 1) + ".png", a = document.createElement("a");
          a.href = URL.createObjectURL(blob); a.download = ten; document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 800);
          tt.textContent = T("ui.daLuuAnh", { ten: ten }); DuLieu.ghi("chup_anh", k.id, 8, "");
        })
        .catch(function () { tt.textContent = T("ui.chupLoi"); })
        .then(function () { nutChup.disabled = false; });
    };
    n.querySelector("#tiep-khach").onclick = function () {
      if (cuoi) { di(9); return; }
      state.khachIdx++; di(1);
    };
  };

  /* ---- Tổng kết sau khách thứ 3 (US09) ---- */
  man[9] = function () {
    canh([{ src: D.anh.thoMay, vitri: "trai" }]);
    var tong = 0;
    var hang = D.khach.map(function (k, i) {
      var kq = state.don[i].ketQua; tong += kq.tong;
      return '<div class="tc-hang" style="opacity:1;animation:none"><span class="tc-ten">' + khachT(k, "vaiTro") + '</span><span class="sao-hang">' + saoHtml(kq.tong) + '</span><b>' + kq.tong + '/5</b></div>';
    }).join("");
    var toiDa = D.khach.length * 5;
    var xepLoai = T(tong >= toiDa * 0.85 ? "ui.xep3" : tong >= toiDa * 0.6 ? "ui.xep2" : "ui.xep1");
    var n = el('<section class="the gioi-thieu">' +
      '<h1>' + T("ui.tongKetTitle") + '</h1>' +
      '<div class="tc-bang" style="text-align:left">' + hang + '</div>' +
      '<div class="tong-diem" style="opacity:1;animation:none">' + T("ui.tongDiem", { n: D.khach.length }) + ' <b>' + tong + '/' + toiDa + '</b></div>' +
      '<p>' + xepLoai + '</p>' +
      '<form class="gop-y" id="gop-y" novalidate><h2>' + T("ui.gopY") + '</h2>' +
      '<fieldset><legend>' + T("ui.gyTuoi") + '</legend>' + GOP_Y.NHOM_TUOI.map(function (t, i) { // giá trị gửi đi luôn là chữ tiếng Việt khớp lựa chọn trong Google Form; chữ hiện theo ngôn ngữ
        return '<label class="chon-radio"><input type="radio" name="gy-tuoi" value="' + t + '"' + (i === 0 ? ' required' : '') + '><span>' + T("gopYTuoi")[i] + '</span></label>';
      }).join("") + '</fieldset>' +
      '<label class="gy-o">' + T("ui.gyNho") + '<textarea id="gy-nho" rows="3" required></textarea></label>' +
      '<label class="gy-o">' + T("ui.gyKho") + '<textarea id="gy-kho" rows="3" required></textarea></label>' +
      '<label class="gy-o">' + T("ui.gyKhac") + '<textarea id="gy-khac" rows="3"></textarea></label>' +
      '<p class="gy-tb" id="gy-tb" role="status" aria-live="polite"></p>' +
      '<div class="hang-nut"><button type="button" class="nut phu" id="gy-bo">' + T("ui.gyBo") + '</button><button type="submit" class="nut" id="gy-gui">' + T("ui.gyGui") + '</button></div></form>' +
      '<div class="hang-nut"><button class="nut" id="choi-lai">' + T("ui.choiLai") + '</button></div></section>');
    hienThi(n);
    var form = n.querySelector("#gop-y"), tb = n.querySelector("#gy-tb"), nutGui = n.querySelector("#gy-gui"), daGui = !!state.tam.daGui;
    var gy = state.tam.gy = state.tam.gy || {}; // đổi ngôn ngữ giữa chừng: giữ chữ đã gõ, trạng thái đã gửi / bỏ qua
    if (taiVe) {
      ["nho", "kho", "khac"].forEach(function (f) { if (gy[f]) n.querySelector("#gy-" + f).value = gy[f]; });
      var rd = gy.tuoi && form.querySelector('input[name=gy-tuoi][value="' + gy.tuoi + '"]'); if (rd) rd.checked = true;
      if (gy.bo) form.style.display = "none";
      if (daGui) { tb.className = "gy-tb ok"; tb.textContent = T("ui.gyCamOn"); nutGui.textContent = T("ui.gyDaGui"); nutGui.disabled = true; }
    }
    form.addEventListener("input", function () {
      var c = form.querySelector("input[name=gy-tuoi]:checked");
      gy.tuoi = c ? c.value : null; gy.nho = n.querySelector("#gy-nho").value; gy.kho = n.querySelector("#gy-kho").value; gy.khac = n.querySelector("#gy-khac").value;
    });
    n.querySelector("#gy-bo").onclick = function () { form.style.display = "none"; gy.bo = true; };
    [].forEach.call(form.querySelectorAll("textarea"), function (t) { // bàn phím bật lên không che ô đang gõ
      t.addEventListener("focus", function () { setTimeout(function () { t.scrollIntoView({ block: "center", behavior: "smooth" }); }, 300); });
    });
    form.onsubmit = function (ev) {
      ev.preventDefault();
      if (daGui) return;
      var tuoi = form.querySelector("input[name=gy-tuoi]:checked"), nho = n.querySelector("#gy-nho").value.trim(), kho = n.querySelector("#gy-kho").value.trim();
      if (!tuoi || !nho || !kho) { tb.className = "gy-tb loi"; tb.textContent = T("ui.gyThieu"); return; }
      var so = { phienBan: PHIEN_BAN, thietBi: window.innerWidth <= 700 ? "điện thoại" : "máy tính", ngonNgu: T.lang(), diemKhach: D.khach.map(function (k, i) { return { khach: k.id, diem: state.don[i].ketQua.tong }; }) };
      var tt = DuLieu.tomTatLuotCuoi(); for (var kk in tt) so[kk] = tt[kk];
      var body = new URLSearchParams();
      body.append(GOP_Y.TUOI, tuoi.value); body.append(GOP_Y.NHO_DUOC, nho); body.append(GOP_Y.KHO_NHAT, kho);
      body.append(GOP_Y.KHAC, n.querySelector("#gy-khac").value.trim()); body.append(GOP_Y.SO_LIEU, JSON.stringify(so));
      nutGui.disabled = true; tb.className = "gy-tb"; tb.textContent = T("ui.gyDangGui");
      fetch(GOP_Y.FORM_URL, { method: "POST", mode: "no-cors", body: body }).then(function () {
        daGui = true; state.tam.daGui = true; tb.className = "gy-tb ok"; tb.textContent = T("ui.gyCamOn"); nutGui.textContent = T("ui.gyDaGui");
      }).catch(function () {
        nutGui.disabled = false; tb.className = "gy-tb loi"; tb.textContent = T("ui.gyLoi");
      });
    };
    n.querySelector("#choi-lai").onclick = function () {
      state.khachIdx = 0; state.buoc = 0; state.loiSoDo = 0; state.don = [{}, {}, {}]; state.tam = {}; state.man3 = null;
      di(0);
    };
  };

  window.AODAI = { chamDiem: chamDiem, state: state, di: di }; // phục vụ kiểm thử trong console

  /* Đổi ngôn ngữ giữa chừng: vẽ lại đúng màn đang chơi, mọi lựa chọn nằm trong state nên lượt chơi không mất */
  T.onDoi(function () {
    var cuon = root.scrollTop;
    taiVe = true;
    try { capNhatTienDo(); man[state.buoc](); } finally { taiVe = false; }
    root.scrollTop = cuon;
  });
  T.dat(T.lang()); // áp dụng ngôn ngữ đã lưu (nút ở thanh trên, thẻ title, thuộc tính lang)
  man[0]();
})();
