# Áo Dài Atelier · màn thử 3D

Bản thử đồ hoạ 3D dựng hoàn toàn bằng code (Three.js, không dùng ảnh): một khách là cô dâu, trọn vòng trong tiệm may của bà.

Vòng chơi: Vy mở tiệm, cô dâu bước vào kể yêu cầu, người chơi chọn vải, màu, hoạ tiết, cổ, độ ôm (áo đổi ngay trên người khách), khâu tay mép tà theo nhịp, khách thử áo và chấm sao.

- Tà áo dưới eo là vải mô phỏng thật (cloth.js): rủ, bay theo quạt và khi khách xoay. Mỗi loại vải có độ rủ, độ cứng, độ ăn gió và độ bóng riêng (bảng FAB trong bride.js).
- Luật chấm điểm, tên vải, màu, kiểu và lời khách lấy chung từ bản web: ../game/data.js, ../game/lang/vi.js.
- Chạy: mở game3d/index.html qua một máy chủ web (GitHub Pages, hoặc `python3 -m http.server` ở thư mục gốc repo). Thêm `?q=low` để chạy nhẹ trên máy yếu.

Tệp: index.html, style3d.css, game3d.js (luồng chơi), bride.js (nhân vật, áo), cloth.js (vải), shop.js (tiệm), lib/ (Three.js 0.170).
