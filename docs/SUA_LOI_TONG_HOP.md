# Danh sách sửa – Áo Dài Atelier

Làm hết các mục chưa đánh dấu bên dưới trong thư mục game/. Không đổi logic chấm điểm trừ khi mục ghi rõ. Sửa xong báo lại từng mục: file đã sửa, đã làm hay chưa làm được. Không commit hay push khi tôi chưa bảo.

## S01. Đổi nhãn bề mặt vải "mờ" thành "lì"
- Mọi chỗ ghi thuộc tính mặt vải không bóng đang là "mờ" đổi thành "lì" (cặp đối lập: bóng / lì).
- Áp dụng cả dữ liệu vải, gợi ý, lời nhận xét của khách và docs/ nếu có.

## S02. Đổi tên "Vải dày trơn" thành "Kate dày"
- Đổi ở mọi chỗ: dữ liệu vải, gợi ý, lời nhận xét, quy tắc chấm điểm tham chiếu theo tên, docs/ nếu có.
- Giữ nguyên thuộc tính: dày · lì · co giãn.

## S03. Dòng thuộc tính dưới tên vải dễ đọc hơn trên điện thoại
- Màu chữ: #4A3426 với độ mờ 75% (thay màu xám nhạt hiện tại).
- Cỡ chữ tối thiểu 13px trên màn hình hẹp (≤ 480px).
- Kiểm tra lại ô vải không bị tràn chữ sau khi tăng cỡ.

## S04. Cho người chơi thấy lựa chọn hợp tiêu chí khách ngay khi chọn (được đổi phần hiển thị, không đổi cách tính điểm)
Người chơi hiện chỉ biết lựa chọn ảnh hưởng thế nào khi ra tổng điểm, còn nhãn vải, hoạ tiết, kiểu chỉ tả vật liệu (bóng, lì, hoa nhí), không nối với tiêu chí khách.
1. **Nhãn tiêu chí trên từng lựa chọn:** mỗi vải, hoạ tiết, kiểu cổ, tay, độ dài tà có các nhãn tiêu chí nó tác động (ví dụ Thanh lịch, Thoải mái, Hợp công việc), lấy đúng từ quy tắc chấm điểm hiện có. Nhãn trùng tiêu chí của khách hiện tại được tô màu đỏ son #B5332E nền nhạt; nhãn khác để màu trung tính. Không ghi số điểm trên nhãn.
2. **Khung "Khách chấm theo" luôn hiện** ở các bước thiết kế: mỗi tiêu chí của khách có một thanh sao tạm tính, cập nhật ngay khi người chơi chọn hoặc đổi lựa chọn. Số sao tạm tính dùng đúng công thức chấm điểm ở bước khách thử áo (phần khâu tay chưa làm thì tính như mức trung bình).
3. **Dòng "Khách tránh"** trong khung đó, mỗi điều kiện có dấu tick xanh lá khi đang tránh được, dấu chéo đỏ khi vi phạm (ví dụ học sinh: vải mỏng, hoa văn lộ, cổ cách tân, tà ngắn, dáng suông), lấy từ quy định đang dùng để chấm.
4. Ngay sau mỗi lựa chọn, hiện một dòng phản hồi ngắn của khách gắn với tiêu chí bị ảnh hưởng (ví dụ "Vải lì nhìn sang, hợp đi làm").
5. Trên điện thoại khung "Khách chấm theo" thu gọn thành một dải ở trên, chạm để mở.
- Không đổi công thức chấm điểm; điểm cuối ở bước thử áo phải khớp thanh tạm tính.

## S05. Minigame khâu tay chấm theo vị trí mũi khâu (được đổi logic chấm của minigame này)
- Hiện tại bấm bừa đúng nhịp vẫn qua, đường khâu xéo vẫn được điểm tốt. Cần sửa để đúng tiêu chí: độ đều đường khâu.
- Mỗi mũi khâu đặt đúng chỗ người chơi bấm/chạm; tính độ lệch so với chấm chỉ dẫn gần nhất.
- Điểm minigame = trung bình độ chính xác các mũi (lệch ≤ 4px: đạt; lệch càng xa càng mất điểm; bấm ngoài đường chỉ dẫn: mũi hỏng).
- Mũi lệch phải hiện xéo đúng như vị trí đã bấm, để người chơi nhìn thấy đường khâu xấu.
- Điểm minigame quy ra Mềm mại và Thanh lịch như cũ; lời nhận xét của khách nói rõ khi đường khâu không đều.
- Kiểm tra trên điện thoại: vùng chạm đủ lớn, không bị cuộn trang khi chạm.
- Không giới hạn thời gian theo nhịp; người chơi đặt từng mũi theo tốc độ của mình.
- Trên màn hình hẹp (≤ 480px), phóng to vùng khâu cho đường chỉ dẫn chiếm gần hết chiều ngang, mỗi chấm có vùng chạm tối thiểu 40px.

## S06. Hai vải khác tên phải nhìn khác nhau
- Rà danh sách vải trong game/: vải nào có ô mẫu (màu, độ bóng, vân) trùng hoặc gần giống vải khác thì chỉnh cho khác rõ bằng mắt, đúng với thuộc tính của nó (bóng thì có vệt sáng, lì thì phẳng, dày thì vân thô hơn).
- Báo lại danh sách các cặp vải đã chỉnh.

## S07. Ô góp ý sau khi chơi, gửi về Google Form
Màn tổng kết sau khách thứ 3 (US09) thêm một khung "Góp ý cho tiệm", gửi câu trả lời về Google Form của tôi (câu trả lời tự vào Google Sheet). Game chạy trên GitHub Pages, không có máy chủ, nên không lưu góp ý trong game.
1. Các ô (khớp Google Form "Góp ý cho tiệm", xưng "bạn"):
   - Nhóm tuổi: chọn một (dưới 11 / 11–15 / 16–18 / 19–30 / trên 30).
   - "Sau khi chơi, bạn nhớ được điều gì về áo dài?" (ô chữ nhiều dòng)
   - "Bước nào khó hoặc khó hiểu nhất với bạn?" (ô chữ nhiều dòng)
   - "Bạn còn muốn góp ý gì cho tiệm?" (ô chữ nhiều dòng, không bắt buộc)
2. Gửi kèm tự động, người chơi không thấy: phiên bản game (ngày build), thiết bị (điện thoại / máy tính theo độ rộng màn hình), điểm từng khách, và số liệu US10 dạng JSON (thời gian từng bước, bước bỏ dở, điểm khâu tay).
3. Nút "Gửi góp ý": gửi bằng fetch POST tới địa chỉ formResponse của form, mode "no-cors". Gửi xong hiện "Cảm ơn bạn đã góp ý!" và khoá nút để không gửi trùng. Mất mạng thì báo "Chưa gửi được, thử lại nhé" và giữ nguyên chữ đã nhập.
4. Không bắt buộc gửi: có nút "Bỏ qua" để về màn tổng kết như cũ.
5. Địa chỉ form và mã các ô đặt trong một hằng số cấu hình ở đầu file:
   - FORM_URL (gửi tới): https://docs.google.com/forms/d/e/1FAIpQLSfmwhjVLk8UAz3UvmtMI5-hvzPd_e3zP3_wnbFvZq6cKUYnOw/formResponse
   - Nhóm tuổi: entry.43250330 (giá trị gửi đúng chữ lựa chọn trong form: "Dưới 11 tuổi", "11 đến 15 tuổi", "16 đến 18 tuổi", "19 đến 30 tuổi", "Trên 30 tuổi")
   - Nhớ được gì về áo dài: entry.1731616568
   - Bước khó nhất: entry.214326482
   - Góp ý khác: entry.1302885769
   - Số liệu (ẩn, JSON): entry.1753912070
6. Trên điện thoại: ô chữ cỡ tối thiểu 16px (để trình duyệt không tự phóng to), bàn phím bật lên không che nút Gửi.
- Không đổi logic chơi và chấm điểm.

## S08. Cô thợ Vy đứng chạm sàn, cạnh bàn máy may
- Ở màn tiệm chính, ảnh cô thợ (co_tho_vy.png) đang có chân lơ lửng trên không. Hạ ảnh xuống để đế giày chạm đúng mặt sàn của nền tiệm (nen_tiem_chinh.png).
- Đặt cô thợ đứng cạnh bàn máy may, khoảng cách từ mép ảnh cô tới mép bàn khoảng 10px.
- Kiểm tra trên cả máy tính và điện thoại (≤ 480px): khi nền co giãn, cô thợ vẫn chạm sàn và giữ khoảng cách với bàn (đặt vị trí theo tỉ lệ của nền, không theo px cố định của khung trình duyệt).
- Nếu khách đứng trong tiệm chính cũng bị lơ lửng thì sửa giống vậy và báo lại.
