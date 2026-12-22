# Prompt Gemini: lớp áo dài cho bước thử áo

Mục đích: khi khách thử áo, hình áo đổi đúng theo kiểu tay, cổ, độ dài tà người chơi đã chọn. Mỗi ảnh chỉ đổi MỘT phần so với ảnh gốc; Claude Code tách phần đó thành lớp rồi ghép.

## Cách làm
1. Mỗi prompt: mở một cuộc trò chuyện Gemini mới, tải lên ảnh gốc của khách, dán **Phần chung** rồi dán **một** dòng yêu cầu bên dưới.
   - Khách văn phòng: ảnh gốc `khach_van_phong_aodai.png`
   - Khách cô dâu: ảnh gốc `khach_co_dau_aodai.png`
   - Khách học sinh không cần (kiểu cố định theo quy định trường).
2. Tải ảnh về, đặt tên đúng cột "Tên file", lưu vào `assets/lop_ao/`.
3. Kiểm ảnh trước khi lưu (bảng kiểm cuối file). Ảnh lệch thì yêu cầu Gemini làm lại, đừng chỉnh tay.

## Phần chung (dán trước mỗi yêu cầu)
```
Edit this exact image. Keep everything identical: same character, face, hair, glasses, pose, body shape, shoes, trousers, camera angle, framing, image size (864x1152), position of the character in the frame, art style, line weight and lighting. The ao dai stays plain white with no pattern, same soft fabric folds and shading. Plain white background. Change ONLY the part described below, nothing else:
```

## Yêu cầu (9 ảnh mỗi khách)
Ảnh gốc đang là: cổ cao truyền thống, tay dài, tà dài qua gối. Ba kiểu đó không cần vẽ.

| Phần | Tên file (thay `<khach>` bằng `van_phong` hoặc `co_dau`) | Dòng yêu cầu |
|---|---|---|
| Tay | `<khach>_tay_lung.png` | Change only the sleeves to three-quarter length sleeves ending just below the elbow, fitted, showing the forearms. |
| Tay | `<khach>_tay_ngan.png` | Change only the sleeves to short cap sleeves ending just below the shoulder, showing the whole arms. |
| Tay | `<khach>_tay_phong.png` | Change only the sleeves to short puff sleeves, gathered and rounded at the shoulder, ending above the elbow. |
| Tay | `<khach>_tay_canh_tien.png` | Change only the sleeves to flowing angel sleeves (tay cánh tiên): loose and wide from the shoulder, flaring out like a bell, made of soft light fabric that drapes and falls in gentle waves, ending around the elbow with the lower edge wider than the top. The forearms are visible below the sleeve. Do not change the hands, bracelet, watch or ring. |
| Cổ | `<khach>_co_cao_vua.png` | Change only the collar: make it a very low mandarin collar, only about 1 cm tall, a thin band that barely rises above the neckline. The neck must be clearly more visible than in the original, with the collar edge sitting well below the jawline. Keep the sleeves long exactly as they are. |
| Cổ | `<khach>_co_tron.png` | Remove the standing collar and change the neckline to a round neckline sitting at the base of the neck. |
| Cổ | `<khach>_co_v.png` | Remove the standing collar and change the neckline to a modest V-neckline, the point about 4 cm below the collarbone. |
| Cổ | `<khach>_co_thuyen.png` | Remove the standing collar and change the neckline to a wide boat neckline running straight from shoulder to shoulder, close to the collarbone. |
| Tà | `<khach>_ta_ngang_goi.png` | Change only the length of the front and back flaps of the ao dai so they end exactly at the knees. The side slits start at the waist as before. Show more of the white trousers below. |
| Tà | `<khach>_ta_tren_goi.png` | Change only the length of the front and back flaps of the ao dai so they end about 10 cm above the knees. The side slits start at the waist as before. Show more of the white trousers below. |

Tổng cộng 18 ảnh (9 cho văn phòng, 9 cho cô dâu).

## Bảng kiểm mỗi ảnh
- Đặt ảnh mới chồng lên ảnh gốc (hoặc lật qua lại): mặt, tóc, giày, vị trí người không xê dịch.
- Chỉ phần được yêu cầu thay đổi; áo vẫn trắng trơn, không hoạ tiết, không đổi màu da.
- Khung ảnh vẫn dọc, nhân vật đứng cùng chỗ, nền trắng trơn.
- Kiểu cổ: cổ áo không lẫn với tóc; tay ngắn: tay hiện da đầy đủ, không mất đồng hồ (khách văn phòng).
