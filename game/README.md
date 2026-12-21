# Aodai Atelier (MVP)

Game web nhỏ: bạn là thợ may áo dài, phục vụ lần lượt 3 khách (học sinh, nhân viên văn phòng, cô dâu). Chơi khoảng 10 đến 15 phút. HTML, CSS, JavaScript thuần, không framework, không gửi dữ liệu ra ngoài.

## Cách chạy
Mở file `index.html` bằng Chrome hoặc Edge là chơi được (không cần cài gì, không cần mạng).
Nếu trình duyệt chặn điều gì khi mở trực tiếp, chạy một server cục bộ trong thư mục `game`:

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

rồi mở http://127.0.0.1:8765/index.html.

## Về hình ảnh
Hình ảnh nhân vật, ma-nơ-canh và bối cảnh trong game do AI tạo (không dùng ảnh người thật làm tham chiếu). Game có một dòng ghi chú này ở màn đầu.

## Xuất dữ liệu chơi thử
Mỗi lượt chơi được ghi vào localStorage của trình duyệt (mã lượt ngẫu nhiên, nhóm tuổi, giới tính, thời điểm vào/ra từng bước, lựa chọn, số lỗi, điểm khâu tay, điểm từng khách, bước bỏ dở). Không hỏi tên.

- Bấm **Ctrl+Shift+E** ở bất kỳ màn nào, hoặc dòng chữ mờ "Xuất dữ liệu" ở màn đầu.
- Trình duyệt tải về `aodai_atelier_du_lieu_<ngày>.csv` (mở được bằng Excel, đọc đúng tiếng Việt). Mỗi dòng là một sự kiện: `ma_luot, nhom_tuoi, gioi_tinh, thoi_diem, khach, buoc, su_kien, chi_tiet`.
- Dữ liệu nằm theo từng trình duyệt và từng địa chỉ mở trang (mở bằng `file://` và bằng `http://127.0.0.1` là hai kho riêng). Muốn gom dữ liệu nhiều người chơi, xuất CSV trên từng máy rồi nối lại.

## Sửa nội dung trong `data.js`
Toàn bộ nội dung nằm trong `data.js`, sửa không cần đụng logic:

| Muốn sửa | Mục trong `data.js` |
|---|---|
| Lời kể, từ khoá, số đo, tiêu chí chấm của khách | `khach` |
| Vải, màu, hoạ tiết, cổ, tay, độ ôm, độ dài tà, phong cách | `vai`, `mau`, `hoaTiet`, `co`, `tay`, `doOm`, `doDaiTa`, `phongCach` |
| Quy tắc trường, quy tắc dáng người | `quyDinhTruong`, `dang` |
| Luật chấm điểm, câu khen, câu chê, tên lỗi | `luat` (mỗi luật: `tc` tiêu chí bị tác động, `loai` loi/khen, `dk` điều kiện, `msg` câu nhận xét, `ten` nhãn lỗi) |
| Ảnh ma-nơ-canh, ảnh khâu tay | `anh` |
| Số chấm khâu, toạ độ chấm, nhịp vòng thu nhỏ (ms), ngưỡng lệch (px) của từng mũi, trọng số vị trí/nhịp, ngưỡng cộng/trừ sao | `khauTay` |

## Cấu trúc thư mục
- `index.html`, `style.css`, `game.js` (luồng game và chấm điểm), `data.js` (nội dung), `phacthao.js` (bản phác thảo áo SVG), `dulieu.js` (ghi số liệu, xuất CSV), `chupanh.js` (chụp ảnh PNG).
- `assets/`: ảnh gốc. `assets/trong/`: ảnh đã tách nền trắng thành trong suốt và mặt nạ vùng áo.
- `anh_chup.js`: ảnh nhúng dạng data URL, chỉ để nút Chụp ảnh xuất được PNG khi mở bằng `file://`.
- `tools/`: script Python dựng lại ảnh khi thay asset (cần Pillow, numpy, scipy):
  1. `python tools/tach_nen.py` tách nền, tạo mặt nạ áo, quần và tóc vào `assets/trong/` (`ao_*`, `quan_*`, `toc_*`). Một số toạ độ chỉnh tay theo từng khách nằm ở đầu file (khe quần, gấu áo, mảnh trắng cạnh tóc), phải sửa lại nếu đổi ảnh.
  2. `python tools/tao_anh_chup.py` sinh lại `anh_chup.js`.

## Ngoài phạm vi
Áo Nhật Bình, ma-nơ-canh co giãn mượt theo số đo, tiền tệ, cửa hàng, mở khoá vải, âm thanh, lưu tiến trình giữa các lần chơi, đăng nhập, chia sẻ mạng xã hội.
