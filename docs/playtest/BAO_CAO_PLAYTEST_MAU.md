# Báo cáo playtest – Aodai Atelier (mẫu)

> Cách dùng: sao chép file này thành `BAO_CAO_PLAYTEST_<ngày>.md`, điền vào các chỗ có dấu `[...]`, xoá các dòng hướng dẫn (bắt đầu bằng `>`). Số liệu K1 đến K5 lấy từ `phan_tich_csv.py`. K6 và K7 lấy từ phiếu hỏi sau khi chơi. Mục tiêu từng chỉ số lấy từ `docs/D5_KPI.md`.

## 1. Thông tin buổi chơi thử

| Mục | Nội dung |
|---|---|
| Ngày chơi thử | [dd/mm/yyyy] |
| Phiên bản game | [mã commit, ví dụ `a83fd8b`] |
| Thiết bị, trình duyệt | [máy tính / điện thoại dọc; Chrome / Edge ...] |
| Cách mở game | [file:// hay http://127.0.0.1] |
| Số người chơi thử | [tổng] (trong nhóm mục tiêu: [n], ngoài nhóm: [n]) |
| Người quan sát | [vai trò, không ghi tên người chơi] |

> Nhóm mục tiêu: nữ 18 đến 30 tuổi (D1). KPI chỉ tính trên nhóm này. Người ngoài nhóm ghi riêng ở mục 5.

## 2. Mục tiêu buổi chơi thử
- Kiểm tra giả thuyết: [chép từ D3/D5, ví dụ "vòng lặp 3 khách đủ cuốn để người chơi chơi hết"].
- Câu hỏi cần trả lời: [các câu hỏi thiết kế K1 đến K7].

## 3. Kết quả theo chỉ số

> Mỗi dòng: điền số đo được, đối chiếu mục tiêu, đánh giá Đạt / Chưa đạt / Chưa đủ dữ liệu, rồi ghi một câu giải thích.

| # | Chỉ số | Mục tiêu | Kết quả | Đánh giá | Giải thích ngắn |
|---|---|---|---|---|---|
| K1 | Tỉ lệ chơi xong cả 3 khách | Từ 80% | [..% (x/y)] | [ ] | [..] |
| K2 | Số lỗi vi phạm quy định hoặc trái dáng người, theo khách | Giảm dần từ khách 1 đến 3 | [K1: .. / K2: .. / K3: ..] | [ ] | [..] |
| K3 | Điểm sao trung bình theo khách | Khách 1 cao nhất, khách 3 thấp nhất, không dưới 2 | [.. / .. / ..] | [ ] | [..] |
| K4 | Thời gian ở từng bước, bước bỏ dở | Không bước nào quá 2 phút | [bước dài nhất: .., .. giây; bỏ dở nhiều nhất: bước ..] | [ ] | [..] |
| K5 | Điểm khâu tay trung bình | Không ai dưới mức trung bình ở lần thứ 3 | [.. / 100; lần 3: ..] | [ ] | [..] |
| K6 | Số điều người chơi kể lại được về áo dài | Mỗi người ít nhất 1 điều | [..] | [ ] | [..] |
| K7 | Điểm muốn chơi tiếp, thang 1 đến 5 | Trung bình từ 4 | [..] | [ ] | [..] |

> Dán các bảng chi tiết do `phan_tich_csv.py` in ra vào phụ lục A.

## 4. Điều quan sát được

### 4.1 Điều chạy tốt
- [..]

### 4.2 Chỗ người chơi khựng lại hoặc hiểu sai
> Ghi theo bước, kèm số lượt gặp và câu người chơi nói (trích nguyên văn ngắn, không ghi tên).

| Bước | Hiện tượng | Số người gặp | Nguyên nhân dự đoán |
|---|---|---|---|
| [bước 2: số đo] | [..] | [../..] | [..] |
| [bước 6: khâu tay] | [ví dụ: bấm toàn chấm vàng, không hiểu nhịp] | [..] | [..] |

### 4.3 Lỗi kỹ thuật và hiển thị
| Mô tả | Thiết bị, trình duyệt | Mức độ (chặn / khó chịu / nhỏ) | Cách tái hiện |
|---|---|---|---|
| [..] | [..] | [..] | [..] |

> Nhớ kiểm: màn hình điện thoại dọc ở các bước 2 đến 8; mở bằng `file://`; khách mặc áo tô màu có hiện đúng không; nút Chụp ảnh có tải được ảnh không.

## 5. Người chơi ngoài nhóm mục tiêu
> Không tính vào KPI. Dùng để phát hiện chỗ giao diện hoặc lời kể khó hiểu.

| Nhóm tuổi / giới | Điều đáng chú ý |
|---|---|
| [..] | [..] |

## 6. Phản hồi sau khi chơi (phiếu hỏi)

| Câu hỏi | Câu trả lời tiêu biểu |
|---|---|
| 1. Nhớ được điều gì về áo dài sau khi chơi? | [..] |
| 2. Bước nào khó hoặc khó hiểu nhất? | [..] |
| 3. Nếu có thêm khách mới, có muốn chơi tiếp không? (1 đến 5) | [..] |

## 7. Kết luận
- Giả thuyết [..]: [được ủng hộ / chưa được ủng hộ / chưa đủ dữ liệu], vì [..].
- Rủi ro mới phát hiện: [..].

## 8. Đề xuất thay đổi (đưa vào backlog)

> Mỗi đề xuất gắn với bằng chứng ở mục 3 hoặc 4. Sắp xếp theo ưu tiên.

| # | Đề xuất | Bằng chứng | Ảnh hưởng tới US | Ưu tiên (Cao / TB / Thấp) | Công sức (S / M / L) |
|---|---|---|---|---|---|
| 1 | [ví dụ: nới ngưỡng chấm khâu tay] | [K5: ..] | [US06] | [..] | [..] |
| 2 | [..] | [..] | [..] | [..] | [..] |

> Gợi ý các điểm cần cân nhắc từ bản dựng hiện tại: ngưỡng chấm khâu tay (`khauTay` trong `data.js`); ba luật chấm do tôi tự đặt (gấm không co giãn, kiểu cách tân với nhân viên ngân hàng, vải dày trơn với cô dâu); các câu nhận xét và câu tổng kết; chất lượng hình ảnh áo (cần artist).

## 9. Việc tiếp theo
- [ ] [người phụ trách, hạn]

## Phụ lục A. Bảng số liệu từ CSV
> Chạy: `python docs/playtest/phan_tich_csv.py file1.csv file2.csv > ket_qua.md` rồi dán nội dung `ket_qua.md` vào đây.

[dán kết quả]

## Phụ lục B. Phiếu quan sát (để người quan sát điền trong lúc chơi)

| Người chơi (mã lượt) | Nhóm tuổi | Bước khựng lại (và vì sao) | Lỗi gặp | Câu người chơi nói |
|---|---|---|---|---|
| [..] | [..] | [..] | [..] | [..] |
