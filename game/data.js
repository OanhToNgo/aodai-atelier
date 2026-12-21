/* Toàn bộ nội dung game nằm ở đây. Sửa file này để đổi khách, vải, kiểu, quy tắc mà không cần đụng game.js. */
window.DATA = {
  /* ---------- Tuỳ chọn ---------- */
  vai: [
    /* van: kiểu vân của ô mẫu vải (xem VAN_VAI trong game.js). Hai vải khác tên phải có ô mẫu khác nhau. */
    { id: "lua-to-tam", day: "vừa", bong: "bóng", gian: false, van: "soi-min" },
    { id: "gam", day: "dày", bong: "bóng", gian: false, van: "det-chim" },
    { id: "satin", day: "vừa", bong: "bóng", gian: false, van: "tron-bong-gat" },
    { id: "voan", day: "mỏng", bong: "lì", gian: false, van: "luoi-thua" },
    { id: "lua-co-gian", day: "vừa", bong: "lì", gian: true, van: "gan-ngang" },
    { id: "kate-day", day: "dày", bong: "lì", gian: true, van: "cheo-tho" }
  ],
  mau: [
    { id: "trang", hex: "#f7f5f0", sang: true, tong: "trung tính" },
    { id: "do", hex: "#c0272d", sang: false, tong: "ấm" },
    { id: "hong", hex: "#f2a7c0", sang: true, tong: "ấm" },
    { id: "vang", hex: "#f0c93a", sang: true, tong: "ấm" },
    { id: "bac-ha", hex: "#9fdcc4", sang: true, tong: "lạnh" },
    { id: "xanh-dam", hex: "#1f3a6e", sang: false, tong: "lạnh" },
    { id: "tim", hex: "#6a3d9a", sang: false, tong: "lạnh" }
  ],
  hoaTiet: [
    { id: "tron", lon: false },
    { id: "hoa-nhi", lon: false },
    { id: "hoa-lon", lon: true },
    { id: "ren", lon: true }
  ],
  co: [
    { id: "cao-truyen-thong" },
    { id: "cao-vua" },
    { id: "tron" },
    { id: "v" },
    { id: "thuyen" }
  ],
  tay: [
    { id: "dai" },
    { id: "lung" },
    { id: "ngan" },
    { id: "phong" }
  ],
  doOm: [
    { id: "om" },
    { id: "vua" },
    { id: "suong" }
  ],
  doDaiTa: [
    { id: "dai-qua-goi" },
    { id: "ngang-goi" },
    { id: "tren-goi" }
  ],
  phongCach: [
    { id: "truyen-thong" },
    { id: "cach-tan" }
  ],

  /* ---------- Quy định trường (khách học sinh) ---------- */
  quyDinhTruong: {
    mau: "trang", khongMong: true, hoaTiet: "tron",
    co: "cao-truyen-thong", doDaiTa: "dai-qua-goi", doOm: "om"
  },

  /* ---------- Quy tắc dáng người ---------- */
  dang: {
    "manh-mai": {
      nen: {
        co: ["cao-vua"], doOm: ["vua"], vai: ["lua-to-tam", "gam", "satin"],
        mauSang: true, hoaTiet: ["hoa-lon", "ren"]
      },
      tranh: { doOm: ["om"], day: ["mỏng"] }
    },
    "can-doi": {
      nen: {},
      tranh: { vai: ["voan"] }
    },
    "tron-tria": {
      nen: {
        co: ["tron", "v", "thuyen"], tay: ["dai", "lung"], mem: true, gianVaDay: true,
        mauToi: true, tongLanh: true, hoaTiet: ["tron", "hoa-nhi"]
      },
      tranh: {
        co: ["cao-truyen-thong", "cao-vua"], tay: ["ngan"], bong: ["bóng"],
        hoaTiet: ["hoa-lon", "ren"], mauSang: true
      }
    }
  },

  /* ---------- Luật chấm điểm (US07) ----------
     loai: "loi" trừ 1 sao ở tiêu chí đầu tiên trong tc mà khách có; "khen" chỉ thêm câu khen.
     ap: danh sách id khách hoặc dáng áp dụng (bỏ trống = mọi khách).  c = lựa chọn đã quy đổi (xem game.js: nguCanhLuat). */
  luat: [
    /* --- Quy định trường (khách học sinh) --- */
    { id: "r01", ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "loi", dk: function (c) { return c.mau.id !== "trang"; } },
    { id: "r02", ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "loi", dk: function (c) { return c.vai.day === "mỏng"; } },
    { id: "r03", ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "loi", dk: function (c) { return c.hoa !== "tron"; } },
    { id: "r04", ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "loi", dk: function (c) { return c.co !== "cao-truyen-thong"; } },
    { id: "r05", ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "loi", dk: function (c) { return c.doDaiTa !== "dai-qua-goi"; } },
    { id: "r06", ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "loi", dk: function (c) { return c.doOm !== "om"; } },
    { id: "r07", ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "khen", dk: function (c) { return c.viPham === 0; } },

    /* --- Thoải mái (học sinh mặc cả buổi, nhân viên văn phòng ngồi cả ngày) --- */
    { id: "r08", ap: { khach: ["hoc-sinh", "van-phong"] }, tc: ["Thoải mái"], loai: "loi", dk: function (c) { return c.vai.day === "dày" && !c.vai.gian; } },
    { id: "r09", ap: { khach: ["hoc-sinh"] }, tc: ["Thoải mái"], loai: "khen", dk: function (c) { return c.vai.gian && c.vai.day !== "mỏng"; } },

    /* --- Hợp công việc (nhân viên ngân hàng) --- */
    { id: "r10", ap: { khach: ["van-phong"] }, tc: ["Hợp công việc"], loai: "loi", dk: function (c) { return c.phongCach === "cach-tan"; } },
    { id: "r11", ap: { khach: ["van-phong"] }, tc: ["Hợp công việc"], loai: "khen", dk: function (c) { return c.phongCach === "truyen-thong"; } },

    /* --- Dáng cân đối --- */
    { id: "r12", ap: { dang: ["can-doi"] }, tc: ["Thoải mái", "Thanh lịch"], loai: "loi", dk: function (c) { return c.vai.id === "voan"; } },

    /* --- Dáng mảnh mai (cô dâu) --- */
    { id: "r13", ap: { dang: ["manh-mai"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return c.co === "cao-vua"; } },
    { id: "r14", ap: { dang: ["manh-mai"] }, tc: ["Thoải mái", "Thanh lịch"], loai: "khen", dk: function (c) { return c.doOm === "vua"; } },
    { id: "r15", ap: { dang: ["manh-mai"] }, tc: ["Mềm mại", "Thanh lịch"], loai: "khen", dk: function (c) { return ["lua-to-tam", "gam", "satin"].indexOf(c.vai.id) >= 0; } },
    { id: "r16", ap: { dang: ["manh-mai"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return c.mau.sang; } },
    { id: "r17", ap: { dang: ["manh-mai"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return c.hoa === "hoa-lon" || c.hoa === "ren"; } },
    { id: "r18", ap: { dang: ["manh-mai"] }, tc: ["Thoải mái", "Thanh lịch"], loai: "loi", dk: function (c) { return c.doOm === "om"; } },
    { id: "r19", ap: { dang: ["manh-mai"] }, tc: ["Mềm mại", "Thanh lịch"], loai: "loi", dk: function (c) { return c.vai.day === "mỏng"; } },
    { id: "r20", ap: { khach: ["co-dau"] }, tc: ["Mềm mại"], loai: "loi", dk: function (c) { return c.vai.id === "kate-day"; } },

    /* --- Dáng tròn trịa (nhân viên văn phòng) --- */
    { id: "r21", ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return ["tron", "v", "thuyen"].indexOf(c.co) >= 0; } },
    { id: "r22", ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return c.tay === "dai" || c.tay === "lung"; } },
    { id: "r23", ap: { dang: ["tron-tria"] }, tc: ["Thoải mái"], loai: "khen", dk: function (c) { return c.vai.gian && c.vai.day !== "mỏng"; } },
    { id: "r24", ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return !c.mau.sang && c.mau.tong === "lạnh"; } },
    { id: "r25", ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return c.hoa === "tron" || c.hoa === "hoa-nhi"; } },
    { id: "r26", ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "loi", dk: function (c) { return c.co === "cao-truyen-thong" || c.co === "cao-vua"; } },
    { id: "r27", ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "loi", dk: function (c) { return c.tay === "ngan"; } },
    { id: "r28", ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch", "Mềm mại"], loai: "loi", dk: function (c) { return c.vai.bong === "bóng"; } },
    { id: "r29", ap: { dang: ["tron-tria"] }, tc: ["Hợp công việc", "Thanh lịch"], loai: "loi", dk: function (c) { return c.hoa === "hoa-lon" || c.hoa === "ren"; } },
    { id: "r30", ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "loi", dk: function (c) { return c.mau.sang; } }
  ],
  /* Điểm khâu tay cộng/trừ tối đa 1 sao vào các tiêu chí này (nếu khách có) */
  tieuChiKhauTay: ["Mềm mại", "Thanh lịch"],

  /* ---------- Khách ---------- */
  khach: [
    {
      id: "hoc-sinh",
      anh: "assets/trong/khach_hoc_sinh.png", anhAoDai: "assets/trong/khach_hoc_sinh_aodai.png",
      dang: "can-doi",
      soDo: { nguc: 82, eo: 64, mong: 88, cao: 158 },
      tieuChi: ["Đúng quy định", "Thoải mái"],
      kieuCoDinh: { co: "cao-truyen-thong", tay: "dai", doOm: "om", doDaiTa: "dai-qua-goi", phongCach: "truyen-thong" },
      mauChoPhep: ["trang"]
    },
    {
      id: "van-phong",
      anh: "assets/trong/khach_van_phong.png", anhAoDai: "assets/trong/khach_van_phong_aodai.png",
      dang: "tron-tria",
      soDo: { nguc: 96, eo: 82, mong: 102, cao: 160 },
      tieuChi: ["Thanh lịch", "Thoải mái", "Hợp công việc"],
      kieuCoDinh: null,
      mauChoPhep: null
    },
    {
      id: "co-dau",
      anh: "assets/trong/khach_co_dau.png", anhAoDai: "assets/trong/khach_co_dau_aodai.png",
      dang: "manh-mai",
      soDo: { nguc: 80, eo: 60, mong: 86, cao: 165 },
      tieuChi: ["Thanh lịch", "Mềm mại"],
      kieuCoDinh: null,
      mauChoPhep: null
    }
  ],

  /* ---------- Ảnh dùng chung (đã tách nền trong suốt bằng tools/tach_nen.py) ---------- */
  anh: {
    thoMay: "assets/trong/co_tho_vy.png",
    manocanh: { "manh-mai": "assets/trong/manocanh_manh_mai.png", "can-doi": "assets/trong/manocanh_can_doi.png", "tron-tria": "assets/trong/manocanh_tron_tria.png" },
    khauTay: "assets/khau_tay_mep_ta.png"
  },

  /* ---------- Cấu hình chung ---------- */
  khauTay: {
    soDiem: 11, nguongTru: 50, nguongCong: 80,
    anhRong: 1344, anhCao: 756,
    /* toạ độ các chấm khâu trên ảnh assets/khau_tay_mep_ta.png (pixel của ảnh gốc), theo thứ tự từ trái sang phải */
    diem: [[289, 514], [373, 527], [460, 537], [543, 546], [630, 550], [713, 550], [797, 549], [882, 543], [965, 533], [1048, 519], [1129, 501]],
    /* Chấm theo vị trí từng mũi (đơn vị: pixel của ảnh gốc 1344 px rộng; trên màn hình thường nhỏ hơn khoảng 2 lần) */
    pxMotMm: 17,          /* tỉ lệ của game: 17 px ảnh = 1 mm; khoảng cách giữa hai mũi (~84 px) = khoảng 5 mm, đúng mũi khâu tay ở mép tà. Người chơi thấy đơn vị mm (chưa dùng phân, li: chờ US ngôn ngữ thợ may). */
    datPx: 4,             /* mũi lệch <= 4 px so với chấm gần nhất: đạt trọn điểm */
    hongPx: 28,           /* lệch >= 28 px: mũi này 0 điểm; giữa 4 và 28 px mất điểm dần */
    /* Nhịp kiểu audition: vòng tròn thu nhỏ quanh từng chấm, bấm khi vòng khít chấm */
    nhipMs: 750,          /* hai chấm liên tiếp hiện vòng cách nhau 0,75 giây */
    vongMs: 1100,         /* vòng thu nhỏ trong 1,1 giây; lúc vòng khít chấm là thời điểm bấm lý tưởng */
    nhipDatMs: 220,       /* bấm lệch <= 0,22 giây so với lý tưởng: đạt trọn điểm nhịp */
    nhipLechMs: 650,      /* lệch >= 0,65 giây: 0 điểm nhịp; quá hạn này mà chưa bấm = mũi trượt */
    trongSoViTri: 0.5,    /* điểm khâu tay = 50% độ thẳng của mũi khâu (vị trí) + 50% nhịp */
    ngoaiDuongPx: 45,     /* bấm cách xa đường chỉ dẫn hơn 45 px: mũi hỏng (0 điểm) */
    vungChamToiThieuPx: 40 /* (không dùng nữa: bấm ở đâu cũng nhận, mũi tính cho chấm kế tiếp) */
  }
};
