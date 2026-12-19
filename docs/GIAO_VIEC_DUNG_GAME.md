# Giao việc: dựng game web "Aodai Atelier" (MVP)

## Mục tiêu
Dựng một game web nhỏ, chơi xong trong khoảng 10 đến 15 phút: người chơi là thợ may áo dài, phục vụ lần lượt 3 khách. Game dùng làm bằng chứng cho hồ sơ Business Analyst mảng game, nên phải chạy ổn, rõ ràng, đúng các tiêu chí nghiệm thu dưới đây.

## Kỹ thuật
- HTML, CSS, JavaScript thuần. Không framework, không bước build. Mở index.html là chơi.
- Cấu trúc: index.html, style.css, game.js, data.js (toàn bộ nội dung khách, vải, kiểu, quy tắc chấm điểm nằm trong data.js để sửa không cần đụng logic).
- Chạy tốt trên trình duyệt máy tính, hiển thị được trên màn hình điện thoại dọc.
- Giao diện tiếng Việt.
- Hình áo dài vẽ bằng SVG đơn giản: thân áo, cổ, tay, hai tà, quần; màu áo đổi theo vải đã chọn, cổ/tay/độ ôm/độ dài tà đổi theo kiểu đã chọn.
- Không quảng cáo, không đăng nhập, không gửi dữ liệu ra ngoài.

## Vòng lặp mỗi khách (8 bước)
1. Nhận đơn
2. Số đo và dáng người
3. Chọn vải
4. Chọn kiểu
5. Cắt và may máy
6. Khâu tay mép dưới tà áo (minigame bắt buộc)
7. Khách thử áo và chấm điểm
8. Chụp ảnh (P2), rồi sang khách tiếp

Thứ tự khách: học sinh, nhân viên văn phòng, cô dâu. Xong khách 3 hiện màn tổng kết.

## Dữ liệu khách
| | Học sinh | Nhân viên văn phòng | Cô dâu |
|---|---|---|---|
| Dáng người | Cân đối | Tròn trịa (đầy đặn) | Mảnh mai |
| Lời kể (mẫu, viết lại cho tự nhiên) | Em sắp lên cấp 3, trường yêu cầu mặc áo dài trắng thứ Hai. Em muốn áo đúng quy định, mặc cả buổi không nóng. | Chị làm ngân hàng, tuần nào cũng mặc áo dài đi làm. Chị muốn áo nhã nhặn, ngồi cả ngày vẫn thoải mái, và trông thon gọn hơn. | Tháng sau chị cưới. Chị muốn áo dài thật sang và mềm mại trong ngày cưới. |
| Từ khoá (khung Yêu cầu của khách) | đi học; trắng; vải không mỏng; cổ truyền thống; dáng ôm; tà không ngắn | đi làm; nhã nhặn; thoải mái; trông thon gọn | ngày cưới; sang trọng; mềm mại |
| Tiêu chí chấm | Đúng quy định, Thoải mái | Thanh lịch, Thoải mái, Hợp công việc | Thanh lịch, Mềm mại |
| Thiết kế | Kiểu cố định theo quy định trường, người chơi chỉ chọn vải và xác nhận kiểu | Người chơi tự chọn mọi tuỳ chọn | Người chơi tự chọn mọi tuỳ chọn |

## Tuỳ chọn
- Vải (mỗi loại có thuộc tính độ dày: mỏng/vừa/dày; độ bóng: bóng/mờ; co giãn: có/không). Danh sách mẫu: lụa tơ tằm (vừa, bóng, không), gấm (dày, bóng, không), satin (vừa, bóng, không), voan (mỏng, mờ, không), lụa co giãn (vừa, mờ, có), vải dày trơn (dày, mờ, có).
- Màu: trắng, đỏ, hồng, vàng, xanh bạc hà, xanh đậm, tím. Học sinh chỉ được chọn trắng.
- Hoạ tiết: trơn, hoa nhí chạy dọc, hoa lớn, ren.
- Cổ: cổ cao truyền thống, cổ cao vừa, cổ tròn, cổ V, cổ thuyền.
- Tay: dài, lửng, ngắn, phồng.
- Độ ôm: ôm, vừa người, suông.
- Độ dài tà: dài qua gối, ngang gối, trên gối.
- Phong cách: truyền thống, cách tân.

## Quy định trường (khách học sinh)
Vải trắng, không mỏng; không hoa văn lộ (chỉ trơn); cổ truyền thống; tà không ngắn (dài qua gối); dáng ôm, không suông.

## Quy tắc dáng người
| Dáng | Nên | Tránh |
|---|---|---|
| Mảnh mai | Cổ cao vừa; may vừa người; vải mềm, bóng (lụa tơ tằm, gấm, satin); màu sáng; hoạ tiết lớn hoặc ren | Ôm sát; vải mỏng |
| Cân đối | Tự do | Voan mỏng |
| Tròn trịa | Cổ tròn, chữ V hoặc cổ thuyền; tay dài hoặc lửng; vải mềm co giãn, đủ dày; màu tối, tông lạnh; trơn hoặc hoa nhí chạy dọc | Cổ cao; tay ngắn; vải bóng; hoạ tiết lớn; màu sáng |

## Chấm điểm
- Mỗi tiêu chí của khách chấm 1 đến 5 sao, bắt đầu 5 sao và trừ theo lỗi.
- Mỗi lựa chọn vi phạm quy định trường hoặc rơi vào cột Tránh của dáng người: trừ 1 sao ở tiêu chí liên quan, và thêm một câu nhận xét giải thích (ví dụ: "Cổ cao làm cổ chị trông ngắn hơn, cổ tròn sẽ hợp hơn").
- Mỗi lựa chọn thuộc cột Nên: thêm một câu khen giải thích vì sao hợp.
- Điểm khâu tay (0 đến 100) cộng hoặc trừ tối đa 1 sao vào Mềm mại và Thanh lịch (nếu khách có các tiêu chí này): dưới 50 trừ 1, từ 80 cộng 1, không vượt 5.
- Ánh xạ tiêu chí: Đúng quy định nhận lỗi quy định trường; Thoải mái nhận lỗi độ ôm, độ dày, co giãn; Thanh lịch nhận lỗi cổ, màu, hoạ tiết; Hợp công việc nhận lỗi phong cách và hoạ tiết quá nổi; Mềm mại nhận lỗi chất vải và điểm khâu tay.
- Điểm khách = trung bình các tiêu chí, làm tròn 0,5 sao.

## Tiêu chí nghiệm thu (theo backlog)
US01 Nhận đơn: khách hiện lời kể; kể xong hiện khung nhỏ "Yêu cầu của khách" gồm từ khoá; bấm Nhận đơn sang bước số đo.
US02 Số đo và dáng người: hiện vài số đo chính (vòng ngực, eo, mông, chiều cao) và dáng người.
US03 Chọn vải: khung Yêu cầu của khách hiện ở góc; học sinh chỉ chọn được màu trắng, chọn vải mỏng vẫn được nhưng bị trừ điểm; bấm Tiếp lưu lựa chọn.
US04 Chọn kiểu: khung Yêu cầu của khách hiện ở góc; học sinh kiểu cố định theo quy định trường, chỉ bấm xác nhận; khách 2 và 3 tự chọn mọi tuỳ chọn; hình áo SVG cập nhật ngay khi đổi lựa chọn.
US05 Cắt và may máy: bấm May chạy hoạt cảnh ngắn (2 đến 3 giây), không thao tác khó.
US06 Khâu tay mép tà: người chơi bấm lần lượt các điểm chấm dọc mép dưới tà (khoảng 10 đến 12 điểm) theo nhịp; điểm = độ chính xác vị trí và nhịp, quy ra 0 đến 100; có hướng dẫn một dòng trước khi bắt đầu.
US07 Chấm điểm: hiện sao từng tiêu chí, điểm tổng của khách, các câu nhận xét; lỗi vi phạm nói rõ lỗi gì.
US08 Chụp ảnh (P2): bấm Chụp ảnh tải về ảnh PNG của áo kèm số sao, không kèm tên khách.
US09 Chuyển khách và tổng kết: bấm Khách tiếp theo mở khách kế; xong khách 3 hiện tổng điểm cả 3 khách và nút Chơi lại.
US10 Ghi số liệu: mỗi lượt chơi có mã lượt ngẫu nhiên; ghi thời điểm vào/ra từng bước, lựa chọn, số lỗi, điểm khâu tay, điểm từng khách, bước bỏ dở (nếu đóng giữa chừng) vào localStorage. Màn đầu có ô chọn nhóm tuổi người chơi (dưới 18, 18 đến 30, trên 30) và giới tính (nữ, nam, khác, không nói), không hỏi tên. Có nút ẩn hoặc phím tắt Xuất dữ liệu ra file CSV.

## Đầu ra mong đợi
- Thư mục game chạy được bằng cách mở index.html.
- README.md ngắn: cách chạy, cách xuất dữ liệu chơi thử, cách sửa nội dung trong data.js.
- Danh sách tiêu chí nghiệm thu đã tự kiểm, đánh dấu đạt hoặc chưa đạt.

## Ngoài phạm vi
Áo Nhật Bình, tiền tệ, cửa hàng, mở khoá vải, âm thanh, lưu tiến trình giữa các lần chơi, đăng nhập, chia sẻ mạng xã hội.
