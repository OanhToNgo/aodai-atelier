/* Toàn bộ nội dung game nằm ở đây. Sửa file này để đổi khách, vải, kiểu, quy tắc mà không cần đụng game.js. */
window.DATA = {
  /* ---------- Tuỳ chọn ---------- */
  vai: [
    /* van: kiểu vân của ô mẫu vải (xem VAN_VAI trong game.js). Hai vải khác tên phải có ô mẫu khác nhau. */
    { id: "lua-to-tam", ten: "Lụa tơ tằm", day: "vừa", bong: "bóng", gian: false, van: "soi-min" },
    { id: "gam", ten: "Gấm", day: "dày", bong: "bóng", gian: false, van: "det-chim" },
    { id: "satin", ten: "Satin", day: "vừa", bong: "bóng", gian: false, van: "tron-bong-gat" },
    { id: "voan", ten: "Voan", day: "mỏng", bong: "lì", gian: false, van: "luoi-thua" },
    { id: "lua-co-gian", ten: "Lụa co giãn", day: "vừa", bong: "lì", gian: true, van: "gan-ngang" },
    { id: "kate-day", ten: "Kate dày", day: "dày", bong: "lì", gian: true, van: "cheo-tho" }
  ],
  mau: [
    { id: "trang", ten: "Trắng", hex: "#f7f5f0", sang: true, tong: "trung tính" },
    { id: "do", ten: "Đỏ", hex: "#c0272d", sang: false, tong: "ấm" },
    { id: "hong", ten: "Hồng", hex: "#f2a7c0", sang: true, tong: "ấm" },
    { id: "vang", ten: "Vàng", hex: "#f0c93a", sang: true, tong: "ấm" },
    { id: "bac-ha", ten: "Xanh bạc hà", hex: "#9fdcc4", sang: true, tong: "lạnh" },
    { id: "xanh-dam", ten: "Xanh đậm", hex: "#1f3a6e", sang: false, tong: "lạnh" },
    { id: "tim", ten: "Tím", hex: "#6a3d9a", sang: false, tong: "lạnh" }
  ],
  hoaTiet: [
    { id: "tron", ten: "Trơn", lon: false },
    { id: "hoa-nhi", ten: "Hoa nhí chạy dọc", lon: false },
    { id: "hoa-lon", ten: "Hoa lớn", lon: true },
    { id: "ren", ten: "Ren", lon: true }
  ],
  co: [
    { id: "cao-truyen-thong", ten: "Cổ cao truyền thống" },
    { id: "cao-vua", ten: "Cổ cao vừa" },
    { id: "tron", ten: "Cổ tròn" },
    { id: "v", ten: "Cổ V" },
    { id: "thuyen", ten: "Cổ thuyền" }
  ],
  tay: [
    { id: "dai", ten: "Tay dài" },
    { id: "lung", ten: "Tay lửng" },
    { id: "ngan", ten: "Tay ngắn" },
    { id: "phong", ten: "Tay phồng" }
  ],
  doOm: [
    { id: "om", ten: "Ôm" },
    { id: "vua", ten: "Vừa người" },
    { id: "suong", ten: "Suông" }
  ],
  doDaiTa: [
    { id: "dai-qua-goi", ten: "Dài qua gối" },
    { id: "ngang-goi", ten: "Ngang gối" },
    { id: "tren-goi", ten: "Trên gối" }
  ],
  phongCach: [
    { id: "truyen-thong", ten: "Truyền thống" },
    { id: "cach-tan", ten: "Cách tân" }
  ],

  /* ---------- Quy định trường (khách học sinh) ---------- */
  quyDinhTruong: {
    mau: "trang", khongMong: true, hoaTiet: "tron",
    co: "cao-truyen-thong", doDaiTa: "dai-qua-goi", doOm: "om"
  },

  /* ---------- Quy tắc dáng người ---------- */
  dang: {
    "manh-mai": {
      ten: "Mảnh mai",
      nen: {
        co: ["cao-vua"], doOm: ["vua"], vai: ["lua-to-tam", "gam", "satin"],
        mauSang: true, hoaTiet: ["hoa-lon", "ren"]
      },
      tranh: { doOm: ["om"], day: ["mỏng"] }
    },
    "can-doi": {
      ten: "Cân đối",
      nen: {},
      tranh: { vai: ["voan"] }
    },
    "tron-tria": {
      ten: "Tròn trịa",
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
    { ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "loi", dk: function (c) { return c.mau.id !== "trang"; }, ten: "Sai màu", tranh: "Màu khác trắng", msg: "Áo không phải màu trắng, trái quy định của trường." },
    { ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "loi", dk: function (c) { return c.vai.day === "mỏng"; }, ten: "Vải mỏng", msg: "Vải mỏng trái quy định: trường yêu cầu vải không mỏng, áo trắng mỏng dễ lộ." },
    { ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "loi", dk: function (c) { return c.hoa !== "tron"; }, ten: "Có hoa văn", msg: "Áo có hoa văn, trái quy định: trường chỉ cho phép áo trơn." },
    { ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "loi", dk: function (c) { return c.co !== "cao-truyen-thong"; }, ten: "Sai kiểu cổ", tranh: "Cổ cách tân, không phải cổ truyền thống", msg: "Cổ áo không phải cổ cao truyền thống như trường yêu cầu." },
    { ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "loi", dk: function (c) { return c.doDaiTa !== "dai-qua-goi"; }, ten: "Tà quá ngắn", tranh: "Tà ngắn", msg: "Tà áo ngắn hơn quy định: trường yêu cầu tà dài qua gối." },
    { ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "loi", dk: function (c) { return c.doOm !== "om"; }, ten: "Không ôm người", tranh: "Áo rộng, không ôm", msg: "Áo không ôm người: trường yêu cầu dáng ôm, không suông." },
    { ap: { khach: ["hoc-sinh"] }, tc: ["Đúng quy định"], loai: "khen", dk: function (c) { return c.viPham === 0; }, msg: "Áo đúng mọi quy định của trường: trắng, trơn, cổ truyền thống, tà dài qua gối, dáng ôm." },

    /* --- Thoải mái (học sinh mặc cả buổi, nhân viên văn phòng ngồi cả ngày) --- */
    { ap: { khach: ["hoc-sinh", "van-phong"] }, tc: ["Thoải mái"], loai: "loi", dk: function (c) { return c.vai.day === "dày" && !c.vai.gian; }, ten: "Vải dày, không co giãn", msg: "Vải dày mà không co giãn nên mặc cả ngày sẽ nóng và bí." },
    { ap: { khach: ["hoc-sinh"] }, tc: ["Thoải mái"], loai: "khen", dk: function (c) { return c.vai.gian && c.vai.day !== "mỏng"; }, msg: "Vải co giãn, không mỏng nên mặc cả buổi học vẫn thoải mái." },

    /* --- Hợp công việc (nhân viên ngân hàng) --- */
    { ap: { khach: ["van-phong"] }, tc: ["Hợp công việc"], loai: "loi", dk: function (c) { return c.phongCach === "cach-tan"; }, ten: "Kiểu quá nổi", msg: "Kiểu cách tân hơi nổi cho môi trường ngân hàng, kiểu truyền thống sẽ nhã nhặn hơn." },
    { ap: { khach: ["van-phong"] }, tc: ["Hợp công việc"], loai: "khen", dk: function (c) { return c.phongCach === "truyen-thong"; }, msg: "Kiểu truyền thống nhã nhặn, rất hợp môi trường ngân hàng." },

    /* --- Dáng cân đối --- */
    { ap: { dang: ["can-doi"] }, tc: ["Thoải mái", "Thanh lịch"], loai: "loi", dk: function (c) { return c.vai.id === "voan"; }, ten: "Voan mỏng", msg: "Voan mỏng dễ lộ và khó giữ form, mặc sẽ không thoải mái." },

    /* --- Dáng mảnh mai (cô dâu) --- */
    { ap: { dang: ["manh-mai"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return c.co === "cao-vua"; }, msg: "Cổ cao vừa làm dáng mảnh mai thêm thanh thoát." },
    { ap: { dang: ["manh-mai"] }, tc: ["Thoải mái", "Thanh lịch"], loai: "khen", dk: function (c) { return c.doOm === "vua"; }, msg: "Áo may vừa người giữ được dáng mảnh mai mà vẫn nhẹ nhàng." },
    { ap: { dang: ["manh-mai"] }, tc: ["Mềm mại", "Thanh lịch"], loai: "khen", dk: function (c) { return ["lua-to-tam", "gam", "satin"].indexOf(c.vai.id) >= 0; }, msg: "Vải mềm và bóng làm áo rủ đẹp, thêm sang trọng." },
    { ap: { dang: ["manh-mai"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return c.mau.sang; }, msg: "Màu sáng hợp dáng mảnh mai, nhìn tươi và đầy đặn hơn." },
    { ap: { dang: ["manh-mai"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return c.hoa === "hoa-lon" || c.hoa === "ren"; }, msg: "Hoạ tiết lớn hoặc ren giúp dáng mảnh mai trông đầy đặn hơn." },
    { ap: { dang: ["manh-mai"] }, tc: ["Thoải mái", "Thanh lịch"], loai: "loi", dk: function (c) { return c.doOm === "om"; }, ten: "Áo ôm sát", msg: "Áo ôm sát làm dáng mảnh mai trông gò bó, may vừa người sẽ hợp hơn." },
    { ap: { dang: ["manh-mai"] }, tc: ["Mềm mại", "Thanh lịch"], loai: "loi", dk: function (c) { return c.vai.day === "mỏng"; }, ten: "Vải mỏng", msg: "Vải mỏng dễ lộ và không giữ được form áo cho dáng mảnh mai." },
    { ap: { khach: ["co-dau"] }, tc: ["Mềm mại"], loai: "loi", dk: function (c) { return c.vai.id === "kate-day"; }, ten: "Vải dày cứng", msg: "Kate dày cứng, khó rủ nên áo cưới thiếu mềm mại." },

    /* --- Dáng tròn trịa (nhân viên văn phòng) --- */
    { ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return ["tron", "v", "thuyen"].indexOf(c.co) >= 0; }, msg: "Cổ tròn, cổ V hoặc cổ thuyền làm phần cổ thoáng hơn, nhìn thon gọn hơn." },
    { ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return c.tay === "dai" || c.tay === "lung"; }, msg: "Tay dài hoặc lửng che bắp tay, nhìn gọn gàng." },
    { ap: { dang: ["tron-tria"] }, tc: ["Thoải mái"], loai: "khen", dk: function (c) { return c.vai.gian && c.vai.day !== "mỏng"; }, msg: "Vải mềm co giãn, đủ dày nên ôm dáng thoải mái và không bị lộ." },
    { ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return !c.mau.sang && c.mau.tong === "lạnh"; }, msg: "Màu tối, tông lạnh giúp dáng trông thon gọn hơn." },
    { ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "khen", dk: function (c) { return c.hoa === "tron" || c.hoa === "hoa-nhi"; }, msg: "Hoạ tiết trơn hoặc hoa nhí chạy dọc kéo dài dáng người." },
    { ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "loi", dk: function (c) { return c.co === "cao-truyen-thong" || c.co === "cao-vua"; }, ten: "Cổ cao", msg: "Cổ cao làm cổ trông ngắn hơn, cổ tròn, cổ V hoặc cổ thuyền sẽ hợp hơn." },
    { ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "loi", dk: function (c) { return c.tay === "ngan"; }, ten: "Tay ngắn", msg: "Tay ngắn làm bắp tay lộ rõ, tay dài hoặc lửng sẽ gọn hơn." },
    { ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch", "Mềm mại"], loai: "loi", dk: function (c) { return c.vai.bong === "bóng"; }, ten: "Vải bóng", msg: "Vải bóng bắt sáng làm dáng trông đầy đặn hơn, vải lì sẽ thon gọn hơn." },
    { ap: { dang: ["tron-tria"] }, tc: ["Hợp công việc", "Thanh lịch"], loai: "loi", dk: function (c) { return c.hoa === "hoa-lon" || c.hoa === "ren"; }, ten: "Hoạ tiết lớn", msg: "Hoạ tiết lớn làm dáng trông đầy đặn và hơi nổi, không hợp môi trường ngân hàng." },
    { ap: { dang: ["tron-tria"] }, tc: ["Thanh lịch"], loai: "loi", dk: function (c) { return c.mau.sang; }, ten: "Màu sáng", msg: "Màu sáng làm dáng trông đầy đặn hơn, màu tối tông lạnh sẽ thon gọn hơn." }
  ],
  /* Điểm khâu tay cộng/trừ tối đa 1 sao vào các tiêu chí này (nếu khách có) */
  tieuChiKhauTay: ["Mềm mại", "Thanh lịch"],
  nhanXetKhauTay: {
    tot: "Đường khâu tay đều và đẹp ({d}/100) nên áo thêm mềm mại, thanh lịch.",
    xau: "Đường khâu tay không đều, nhiều mũi lệch khỏi đường chỉ ({d}/100) nên mép tà gợn, áo kém mềm mại, kém thanh lịch."
  },

  /* ---------- Khách ---------- */
  khach: [
    {
      id: "hoc-sinh",
      vaiTro: "Học sinh",
      anh: "assets/trong/khach_hoc_sinh.png", anhAoDai: "assets/trong/khach_hoc_sinh_aodai.png",
      dang: "can-doi",
      soDo: { nguc: 82, eo: 64, mong: 88, cao: 158 },
      loiKe: "Em sắp lên cấp 3 rồi ạ. Trường em yêu cầu thứ Hai nào cũng phải mặc áo dài trắng. Chị may cho em một chiếc đúng quy định nhé, mà em mặc cả buổi học cũng đừng bị nóng ạ.",
      tuKhoa: ["đi học", "trắng", "vải không mỏng", "cổ truyền thống", "dáng ôm", "tà không ngắn"],
      tieuChi: ["Đúng quy định", "Thoải mái"],
      kieuCoDinh: { co: "cao-truyen-thong", tay: "dai", doOm: "om", doDaiTa: "dai-qua-goi", phongCach: "truyen-thong" },
      mauChoPhep: ["trang"]
    },
    {
      id: "van-phong",
      vaiTro: "Nhân viên văn phòng",
      anh: "assets/trong/khach_van_phong.png", anhAoDai: "assets/trong/khach_van_phong_aodai.png",
      dang: "tron-tria",
      soDo: { nguc: 96, eo: 82, mong: 102, cao: 160 },
      loiKe: "Chị làm ở ngân hàng, tuần nào cũng mặc áo dài đi làm. Chị cần một chiếc nhã nhặn, ngồi cả ngày vẫn thoải mái, và nếu được thì mặc vào trông thon gọn hơn một chút.",
      tuKhoa: ["đi làm", "nhã nhặn", "thoải mái", "trông thon gọn"],
      tieuChi: ["Thanh lịch", "Thoải mái", "Hợp công việc"],
      kieuCoDinh: null,
      mauChoPhep: null
    },
    {
      id: "co-dau",
      vaiTro: "Cô dâu",
      anh: "assets/trong/khach_co_dau.png", anhAoDai: "assets/trong/khach_co_dau_aodai.png",
      dang: "manh-mai",
      soDo: { nguc: 80, eo: 60, mong: 86, cao: 165 },
      loiKe: "Tháng sau chị cưới. Chị muốn một chiếc áo dài thật sang, mặc vào mềm mại và nhẹ nhàng cho đúng ngày trọng đại của chị.",
      tuKhoa: ["ngày cưới", "sang trọng", "mềm mại"],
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
  buoc: [
    "Nhận đơn", "Số đo và dáng người", "Chọn vải", "Chọn kiểu",
    "Cắt và may máy", "Khâu tay mép tà", "Khách thử áo", "Chụp ảnh"
  ],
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
