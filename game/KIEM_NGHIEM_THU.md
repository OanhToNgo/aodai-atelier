# Tự kiểm tiêu chí nghiệm thu

Cách kiểm: chạy trình duyệt qua server cục bộ (`http://127.0.0.1`), điều khiển bằng script (bấm nút, gửi sự kiện chuột), chụp màn hình và đọc kết quả. Chưa có người thật bấm tay, và chưa kiểm khi mở thẳng bằng `file://`. Ghi chú cuối bảng nói rõ những gì còn chưa chắc.

| US | Tiêu chí | Kết quả | Ghi chú kiểm |
|---|---|---|---|
| US01 | Khách hiện lời kể; kể xong hiện khung "Yêu cầu của khách" với từ khoá; bấm Nhận đơn sang bước số đo | **Đạt** | Đã xem hình ở cỡ máy tính và điện thoại dọc. Lời kể gõ từng chữ, có nút Đọc nhanh. |
| US02 | Hiện số đo 3 vòng và ma-nơ-canh có 3 núm; chỉnh theo bước 1 cm, hiện số đang đặt; khớp cả 3 thì đổi ảnh dáng và hiện tên dáng; chưa khớp thì không sang bước sau và báo vòng nào chưa khớp | **Đạt** | Núm vặn là nút +/− trong hộp thoại (không bấm trực tiếp lên núm vẽ trên ảnh). Đã chạy đủ cho cả 3 khách. |
| US03 | Khung Yêu cầu ở góc; học sinh chỉ chọn được màu trắng; chọn vải mỏng vẫn được nhưng bị trừ điểm; bấm Tiếp lưu lựa chọn | **Đạt** | Học sinh chọn voan vẫn qua được và bị trừ "Đúng quy định" ở bước chấm. Mẫu vải xem trước vẽ bằng CSS vì không có ảnh mẫu vải. |
| US04 | Khung Yêu cầu ở góc; học sinh kiểu cố định chỉ bấm xác nhận; khách 2, 3 tự chọn mọi tuỳ chọn; hình áo SVG đổi ngay | **Đạt** | Bản phác thảo SVG đổi theo cổ, tay, độ ôm, tà, phong cách, màu, hoạ tiết, độ bóng. Hình còn đơn giản. |
| US05 | Bấm May chạy hoạt cảnh 2 đến 3 giây, không thao tác khó | **Đạt** | Đo được khoảng 2,6 giây. Kéo và kim là emoji, hơi lệch nét vẽ so với ảnh. |
| US06 | Đặt 11 mũi khâu tại chỗ bấm, không giới hạn thời gian; điểm = trung bình độ chính xác vị trí từng mũi (lệch ≤ 4 px là đạt), 0 đến 100; có hướng dẫn một dòng | **Đạt** | 11 chấm, toạ độ dò từ ảnh và kiểm bằng cách vẽ lên ảnh. Chơi chuẩn cho 100 điểm, chơi lệch cho 43. Cảm giác nhịp 0,75 giây cần người chơi thật đánh giá. |
| US07 | Hiện sao từng tiêu chí, điểm tổng, nhận xét; lỗi nói rõ lỗi gì | **Đạt** | Nhãn lỗi ghi tên lỗi và tiêu chí bị trừ. Đã chạy bộ chấm trên 6 tổ hợp cho cả 3 khách. Ba luật tôi tự đặt thêm (gấm không co giãn, kiểu cách tân với nhân viên ngân hàng, Kate dày với cô dâu) cần bạn xác nhận. |
| US08 | Bấm Chụp ảnh tải về PNG của áo kèm số sao, không kèm tên khách | **Đạt** | Đã xem ảnh xuất ra và bấm nút trong luồng chơi thật. Ảnh chỉ có áo, nền phòng thử, nhãn "Aodai Atelier" và số sao. |
| US09 | Khách tiếp theo mở khách kế; xong khách 3 hiện tổng điểm cả 3 khách và nút Chơi lại | **Đạt** | Đã chạy trọn 3 khách rồi Chơi lại. Câu nhận xét tổng kết do tôi tự viết. |
| US10 | Mã lượt ngẫu nhiên; ghi vào/ra từng bước, lựa chọn, số lỗi, điểm khâu tay, điểm từng khách, bước bỏ dở vào localStorage; màn đầu có nhóm tuổi và giới tính, không hỏi tên; xuất CSV bằng nút ẩn hoặc phím tắt | **Đạt** | Đã kiểm nội dung CSV và sự kiện bỏ dở khi đóng trang. Có cả phím tắt Ctrl+Shift+E và dòng chữ mờ ở màn đầu. |

## Yêu cầu kỹ thuật và hình ảnh

| Yêu cầu | Kết quả | Ghi chú |
|---|---|---|
| HTML, CSS, JS thuần, không framework, không bước build; nội dung nằm trong `data.js` | **Đạt** | Script Python trong `tools/` chỉ dùng khi thay ảnh, không cần để chơi. |
| Giao diện tiếng Việt, không quảng cáo, không đăng nhập, không gửi dữ liệu ra ngoài | **Đạt** | Không có lời gọi mạng. |
| Dùng ảnh có sẵn trong `assets`, không tự vẽ nhân vật hay nền bằng SVG; SVG chỉ cho bản phác thảo áo | **Đạt** | Nhân vật và ma-nơ-canh đã tách nền trong suốt (`assets/trong/`). |
| Hiển thị được trên màn hình điện thoại dọc | **Chưa đạt trọn** | Mới xem hình ở màn đầu và bước nhận đơn ở cỡ 375 px. Các bước còn lại có luật co giãn trong CSS nhưng chưa xem hình ở cỡ điện thoại. |
| Mở `index.html` trực tiếp bằng `file://` là chơi được | **Chưa kiểm** | Khung xem trước của app không chạy script cục bộ nên tôi chỉ kiểm qua `http://127.0.0.1`. Phần dễ lỗi nhất khi mở `file://`: khách mặc áo tô màu (mặt nạ ảnh trong SVG) và lưu localStorage. Nút Chụp ảnh đã được thiết kế riêng để chạy được trên `file://` nhưng cũng chưa kiểm. |

## Việc còn lại cần người
- Chơi thử bằng tay một lượt trọn vẹn trên máy bạn, mở trực tiếp `index.html`.
- Xem lại giao diện bước 2 đến 8 ở cỡ điện thoại dọc.
- Xác nhận ba luật chấm điểm tôi tự thêm và các câu nhận xét, câu tổng kết.

## Ghi chú về hình ảnh (cập nhật cuối)
- Khách mặc áo dài: tô màu vải bằng mặt nạ tách từ ảnh trắng, quần tô cùng màu áo và luôn trơn; cổ tròn, V, thuyền vẽ đè lên cổ đứng của ảnh gốc. Đây là cách làm tạm cho MVP, không phải quy trình art thật: xem lại ở cỡ phóng lớn vẫn còn vài viền mảnh và mép gồ ghề.
- Khi làm bản thật nên có artist cung cấp lớp tách sẵn (thân, tà trước, tà sau, cổ, quần, tóc) cho từng khách.
