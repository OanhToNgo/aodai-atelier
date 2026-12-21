/* Chữ tiếng Việt. Phần "ui" là chữ giao diện; các nhóm còn lại (vai, mau, khach, luat...) lấy theo id trong data.js. */
window.LANG = window.LANG || {};
window.LANG.vi = Object.assign({
 "vai": {
  "lua-to-tam": "Lụa tơ tằm",
  "gam": "Gấm",
  "satin": "Satin",
  "voan": "Voan",
  "lua-co-gian": "Lụa co giãn",
  "kate-day": "Kate dày"
 },
 "mau": {
  "trang": "Trắng",
  "do": "Đỏ",
  "hong": "Hồng",
  "vang": "Vàng",
  "bac-ha": "Xanh bạc hà",
  "xanh-dam": "Xanh đậm",
  "tim": "Tím"
 },
 "hoaTiet": {
  "tron": "Trơn",
  "hoa-nhi": "Hoa nhí chạy dọc",
  "hoa-lon": "Hoa lớn",
  "ren": "Ren"
 },
 "co": {
  "cao-truyen-thong": "Cổ cao truyền thống",
  "cao-vua": "Cổ cao vừa",
  "tron": "Cổ tròn",
  "v": "Cổ V",
  "thuyen": "Cổ thuyền"
 },
 "tay": {
  "dai": "Tay dài",
  "lung": "Tay lửng",
  "ngan": "Tay ngắn",
  "phong": "Tay phồng"
 },
 "doOm": {
  "om": "Ôm",
  "vua": "Vừa người",
  "suong": "Suông"
 },
 "doDaiTa": {
  "dai-qua-goi": "Dài qua gối",
  "ngang-goi": "Ngang gối",
  "tren-goi": "Trên gối"
 },
 "phongCach": {
  "truyen-thong": "Truyền thống",
  "cach-tan": "Cách tân"
 },
 "dang": {
  "manh-mai": "Mảnh mai",
  "can-doi": "Cân đối",
  "tron-tria": "Tròn trịa"
 },
 "khach": {
  "hoc-sinh": {
   "vaiTro": "Học sinh",
   "loiKe": "Em sắp lên cấp 3 rồi ạ. Trường em yêu cầu thứ Hai nào cũng phải mặc áo dài trắng. Chị may cho em một chiếc đúng quy định nhé, mà em mặc cả buổi học cũng đừng bị nóng ạ.",
   "tuKhoa": [
    "đi học",
    "trắng",
    "vải không mỏng",
    "cổ truyền thống",
    "dáng ôm",
    "tà không ngắn"
   ]
  },
  "van-phong": {
   "vaiTro": "Nhân viên văn phòng",
   "loiKe": "Chị làm ở ngân hàng, tuần nào cũng mặc áo dài đi làm. Chị cần một chiếc nhã nhặn, ngồi cả ngày vẫn thoải mái, và nếu được thì mặc vào trông thon gọn hơn một chút.",
   "tuKhoa": [
    "đi làm",
    "nhã nhặn",
    "thoải mái",
    "trông thon gọn"
   ]
  },
  "co-dau": {
   "vaiTro": "Cô dâu",
   "loiKe": "Tháng sau chị cưới. Chị muốn một chiếc áo dài thật sang, mặc vào mềm mại và nhẹ nhàng cho đúng ngày trọng đại của chị.",
   "tuKhoa": [
    "ngày cưới",
    "sang trọng",
    "mềm mại"
   ]
  }
 },
 "buoc": [
  "Nhận đơn",
  "Số đo và dáng người",
  "Chọn vải",
  "Chọn kiểu",
  "Cắt và may máy",
  "Khâu tay mép tà",
  "Khách thử áo",
  "Chụp ảnh"
 ],
 "luat": {
  "r01": {
   "ten": "Sai màu",
   "tranh": "Màu khác trắng",
   "msg": "Áo không phải màu trắng, trái quy định của trường."
  },
  "r02": {
   "ten": "Vải mỏng",
   "msg": "Vải mỏng trái quy định: trường yêu cầu vải không mỏng, áo trắng mỏng dễ lộ."
  },
  "r03": {
   "ten": "Có hoa văn",
   "msg": "Áo có hoa văn, trái quy định: trường chỉ cho phép áo trơn."
  },
  "r04": {
   "ten": "Sai kiểu cổ",
   "tranh": "Cổ cách tân, không phải cổ truyền thống",
   "msg": "Cổ áo không phải cổ cao truyền thống như trường yêu cầu."
  },
  "r05": {
   "ten": "Tà quá ngắn",
   "tranh": "Tà ngắn",
   "msg": "Tà áo ngắn hơn quy định: trường yêu cầu tà dài qua gối."
  },
  "r06": {
   "ten": "Không ôm người",
   "tranh": "Áo rộng, không ôm",
   "msg": "Áo không ôm người: trường yêu cầu dáng ôm, không suông."
  },
  "r07": {
   "msg": "Áo đúng mọi quy định của trường: trắng, trơn, cổ truyền thống, tà dài qua gối, dáng ôm."
  },
  "r08": {
   "ten": "Vải dày, không co giãn",
   "msg": "Vải dày mà không co giãn nên mặc cả ngày sẽ nóng và bí."
  },
  "r09": {
   "msg": "Vải co giãn, không mỏng nên mặc cả buổi học vẫn thoải mái."
  },
  "r10": {
   "ten": "Kiểu quá nổi",
   "msg": "Kiểu cách tân hơi nổi cho môi trường ngân hàng, kiểu truyền thống sẽ nhã nhặn hơn."
  },
  "r11": {
   "msg": "Kiểu truyền thống nhã nhặn, rất hợp môi trường ngân hàng."
  },
  "r12": {
   "ten": "Voan mỏng",
   "msg": "Voan mỏng dễ lộ và khó giữ form, mặc sẽ không thoải mái."
  },
  "r13": {
   "msg": "Cổ cao vừa làm dáng mảnh mai thêm thanh thoát."
  },
  "r14": {
   "msg": "Áo may vừa người giữ được dáng mảnh mai mà vẫn nhẹ nhàng."
  },
  "r15": {
   "msg": "Vải mềm và bóng làm áo rủ đẹp, thêm sang trọng."
  },
  "r16": {
   "msg": "Màu sáng hợp dáng mảnh mai, nhìn tươi và đầy đặn hơn."
  },
  "r17": {
   "msg": "Hoạ tiết lớn hoặc ren giúp dáng mảnh mai trông đầy đặn hơn."
  },
  "r18": {
   "ten": "Áo ôm sát",
   "msg": "Áo ôm sát làm dáng mảnh mai trông gò bó, may vừa người sẽ hợp hơn."
  },
  "r19": {
   "ten": "Vải mỏng",
   "msg": "Vải mỏng dễ lộ và không giữ được form áo cho dáng mảnh mai."
  },
  "r20": {
   "ten": "Vải dày cứng",
   "msg": "Kate dày cứng, khó rủ nên áo cưới thiếu mềm mại."
  },
  "r21": {
   "msg": "Cổ tròn, cổ V hoặc cổ thuyền làm phần cổ thoáng hơn, nhìn thon gọn hơn."
  },
  "r22": {
   "msg": "Tay dài hoặc lửng che bắp tay, nhìn gọn gàng."
  },
  "r23": {
   "msg": "Vải mềm co giãn, đủ dày nên ôm dáng thoải mái và không bị lộ."
  },
  "r24": {
   "msg": "Màu tối, tông lạnh giúp dáng trông thon gọn hơn."
  },
  "r25": {
   "msg": "Hoạ tiết trơn hoặc hoa nhí chạy dọc kéo dài dáng người."
  },
  "r26": {
   "ten": "Cổ cao",
   "msg": "Cổ cao làm cổ trông ngắn hơn, cổ tròn, cổ V hoặc cổ thuyền sẽ hợp hơn."
  },
  "r27": {
   "ten": "Tay ngắn",
   "msg": "Tay ngắn làm bắp tay lộ rõ, tay dài hoặc lửng sẽ gọn hơn."
  },
  "r28": {
   "ten": "Vải bóng",
   "msg": "Vải bóng bắt sáng làm dáng trông đầy đặn hơn, vải lì sẽ thon gọn hơn."
  },
  "r29": {
   "ten": "Hoạ tiết lớn",
   "msg": "Hoạ tiết lớn làm dáng trông đầy đặn và hơi nổi, không hợp môi trường ngân hàng."
  },
  "r30": {
   "ten": "Màu sáng",
   "msg": "Màu sáng làm dáng trông đầy đặn hơn, màu tối tông lạnh sẽ thon gọn hơn."
  }
 }
}, {
  tc: { "Đúng quy định": "Đúng quy định", "Thoải mái": "Thoải mái", "Hợp công việc": "Hợp công việc", "Thanh lịch": "Thanh lịch", "Mềm mại": "Mềm mại" },
  day: { "mỏng": "mỏng", "vừa": "vừa", "dày": "dày" },
  bong: { "bóng": "bóng", "lì": "lì" },
  gian: { co: "co giãn", khong: "không co giãn" },
  tuoi: { "duoi-18": "Dưới 18", "18-30": "18 đến 30", "tren-30": "Trên 30" },
  gioiTinh: { nu: "Nữ", nam: "Nam", khac: "Khác", "khong-noi": "Không nói" },
  vong: { nguc: "Vòng ngực", eo: "Vòng eo", mong: "Vòng mông" },
  nhomKieu: { co: "Cổ", tay: "Tay", doOm: "Độ ôm", doDaiTa: "Độ dài tà", phongCach: "Phong cách" },
  gopYTuoi: ["Dưới 11 tuổi", "11 đến 15 tuổi", "16 đến 18 tuổi", "19 đến 30 tuổi", "Trên 30 tuổi"],
  ui: {
    tieuDe: "Aodai Atelier",
    nhanNgonNgu: "Ngôn ngữ",
    tienDo: "Khách {k}/{n} · Bước {b}/8: {ten}",
    tongKet: "Tổng kết",
    daXuat: "Đã xuất {n} dòng dữ liệu",
    chuaCoDuLieu: "Chưa có dữ liệu để xuất",
    tiep: "Tiếp",
    /* màn bắt đầu */
    moDau1: "Bạn là thợ may áo dài. Hôm nay có 3 khách ghé tiệm, mỗi người một câu chuyện riêng.",
    moDau2: "Lắng nghe, đo người, chọn vải, chọn kiểu, may, rồi khâu tay mép tà. Chơi khoảng 10 đến 15 phút.",
    nhomTuoi: "Nhóm tuổi của bạn",
    gioiTinh: "Giới tính",
    thongKe: "Chỉ để thống kê buổi chơi thử, không hỏi tên. Dữ liệu lưu ngay trên máy này.",
    aiTao: "Hình ảnh nhân vật và bối cảnh trong game do AI tạo.",
    vaoTiem: "Vào tiệm",
    xuatAn: "Xuất dữ liệu",
    xuatAnTitle: "Xuất dữ liệu chơi thử ra file CSV (phím tắt Ctrl+Shift+E)",
    /* bước 1 */
    yeuCau: "Yêu cầu của khách",
    docNhanh: "Đọc nhanh",
    nhanDon: "Nhận đơn",
    /* bước 2 */
    soDoTitle: "Số đo và dáng người",
    soDoHuongDan: "Vặn 3 núm đồng trên ma-nơ-canh cho khớp số đo của khách.",
    giam: "Giảm {ten} 1 cm",
    tang: "Tăng {ten} 1 cm",
    khop: "✓ khớp",
    dangNguoi: "Dáng người: {ten}",
    chuaKhop: "Chưa khớp số đo của khách: {ds}.",
    /* bảng yêu cầu của khách */
    ycTen: "Yêu cầu của khách · {vaiTro}",
    tieuChiKhach: "Tiêu chí của khách",
    tamTinhGhi: "Tạm tính theo lựa chọn hiện tại, chưa gồm điểm khâu tay.",
    khongHaiLong: "Điều khách không hài lòng",
    chuThich: "✓ = bạn đã tránh được · ✗ = áo đang mắc điều này · ○ = chưa chọn",
    tamTinh: "tạm tính {n}★",
    /* bước 3 */
    tuVai: "Tủ vải",
    mau: "Màu",
    giuVai: "Giữ vải hiện tại",
    chonVaiNay: "Chọn vải này",
    khongDuocChon: " (không được chọn)",
    chamCuon: "Chạm vào một cuộn vải trên giá để xem.",
    mauTag: "màu {m}",
    chonVai: "Chọn vải",
    hoaHuongDan: "Chọn hoạ tiết: khách sẽ nhận xét ngay.",
    loaiVaiMau: "Loại vải và màu",
    doiVai: "Đổi vải hoặc màu (mở tủ vải)",
    hoaTiet: "Hoạ tiết",
    chuaChonVai: "Chưa chọn vải",
    khongYKien: "Khách chưa có ý kiến gì đặc biệt về lựa chọn này.",
    /* bước 4 */
    chonKieu: "Chọn kiểu",
    kieuCoDinh: "Kiểu áo cố định theo quy định của trường. Bạn xem lại rồi xác nhận.",
    kieuHuongDan: "Chọn cổ, tay, độ ôm, độ dài tà và phong cách: khách sẽ nhận xét ngay.",
    xacNhanKieu: "Xác nhận kiểu",
    /* bước 5 */
    mayTitle: "Cắt và may máy",
    maySanSang: "Vải và kiểu đã sẵn sàng. Bấm May để cắt vải và may thân áo.",
    may: "May",
    dangCat: "Đang cắt vải...",
    dangMay: "Đang may máy...",
    mayXong: "Xong rồi! Thân áo đã được may.",
    sangKhau: "Khâu tay mép tà",
    /* bước 6 */
    khauTitle: "Khâu tay mép tà",
    khauHuongDan: "Vòng tròn sẽ thu nhỏ dần quanh từng chấm đỏ: bấm đúng lúc vòng khít chấm, và bấm thật sát chấm để mũi khâu thẳng hàng. Nhịp đúng và mũi thẳng thì điểm cao.",
    mepTa: "Mép dưới tà áo",
    mui: "Mũi {a}/{b}",
    batDauKhau: "Bắt đầu khâu",
    khachThu: "Khách thử áo",
    bamKhiKhit: "Bấm khi vòng tròn thu nhỏ khít chấm đỏ!",
    truot: "Trượt", hong: "Hỏng", lech: "Lệch", som: "Sớm", tre: "Trễ", hoanHao: "Hoàn hảo!", tot: "Tốt",
    nxTot: "Đường khâu thẳng, đều và đúng nhịp!",
    nxLech: "Đường khâu không đều, nhiều mũi lệch khỏi đường chỉ nên mép tà sẽ không phẳng.",
    nxNhip: "Mũi khâu khá thẳng nhưng lỡ nhịp nhiều.",
    nxOn: "Đường khâu khá ổn, còn vài mũi lệch hoặc lỡ nhịp.",
    diemKhau: "Điểm khâu tay: {d}/100",
    chiTietKhau: "(độ thẳng {v}, nhịp {n}{h}{l})",
    muiHong: " · {n} mũi hỏng/trượt",
    lechTB: " · lệch trung bình {mm} mm",
    daKhauXong: "Đã khâu xong {n} mũi",
    /* chấm điểm */
    loiMacDinh: "Lỗi",
    khauLech: "Khâu tay lệch",
    khauNxXau: "Đường khâu tay không đều, nhiều mũi lệch khỏi đường chỉ ({d}/100) nên mép tà gợn, áo kém mềm mại, kém thanh lịch.",
    khauNxTot: "Đường khâu tay đều và đẹp ({d}/100) nên áo thêm mềm mại, thanh lịch.",
    /* bước 7 */
    thuAo: "Khách thử áo",
    chuaOn: "Chưa ổn (mỗi lỗi trừ 1 sao ở tiêu chí ghi bên dưới)",
    truSao: "−1 sao · {tc}",
    lamTot: "Làm tốt",
    vuaVan: "Chiếc áo vừa vặn, không có điểm gì đặc biệt.",
    diemKhach: "Điểm của khách:",
    /* bước 8 */
    hoanThanh: "Hoàn thành đơn của {vaiTroThap}",
    haiLong3: "Khách rất hài lòng với chiếc áo!",
    haiLong2: "Khách khá hài lòng.",
    haiLong1: "Khách chưa hài lòng lắm với chiếc áo.",
    diem: "Điểm:",
    daXongKhach: "Đã xong {a}/{b} khách.",
    chup: "📷 Chụp ảnh",
    dangChup: "Đang chụp ảnh...",
    daLuuAnh: "Đã lưu ảnh {ten} vào thư mục tải xuống.",
    chupLoi: "Chưa chụp được ảnh, bạn thử lại nhé.",
    xemTongKet: "Xem tổng kết",
    khachTiep: "Khách tiếp theo",
    anhSao: "{n} / 5 sao",
    /* tổng kết */
    tongKetTitle: "Tổng kết",
    tongDiem: "Tổng điểm cả {n} khách:",
    xep3: "Tiệm may đắt khách! Khách nào cũng muốn quay lại.",
    xep2: "Khách quen sẽ còn ghé tiệm, nhưng vẫn còn chỗ để trau dồi tay nghề.",
    xep1: "Cần luyện thêm tay nghề: nghe kỹ lời khách và xem lại gợi ý ở từng bước.",
    choiLai: "Chơi lại",
    /* góp ý */
    gopY: "Góp ý cho tiệm",
    gyTuoi: "Nhóm tuổi của bạn",
    gyNho: "Sau khi chơi, bạn nhớ được điều gì về áo dài?",
    gyKho: "Bước nào khó hoặc khó hiểu nhất với bạn?",
    gyKhac: "Bạn còn muốn góp ý gì cho tiệm? (không bắt buộc)",
    gyThieu: "Bạn chọn nhóm tuổi và điền hai ô đầu giúp tiệm nhé.",
    gyBo: "Bỏ qua",
    gyGui: "Gửi góp ý",
    gyDangGui: "Đang gửi…",
    gyCamOn: "Cảm ơn bạn đã góp ý!",
    gyDaGui: "Đã gửi",
    gyLoi: "Chưa gửi được, thử lại nhé",
    phacAlt: "Bản phác thảo áo dài"
  }
});
