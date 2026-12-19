"""Sinh game/anh_chup.js: nhúng ảnh (data URL) dùng cho nút Chụp ảnh.
Lý do: mở index.html bằng file:// thì canvas bị 'tainted' nếu vẽ ảnh từ file ngoài và không xuất được PNG; ảnh nhúng dạng data URL thì xuất được.
Chạy lại sau khi sửa ảnh trong assets/ (chạy tools/tach_nen.py trước):  python tools/tao_anh_chup.py"""
import base64, io, os
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(HERE, "assets")

def png_url(path):
    return "data:image/png;base64," + base64.b64encode(open(path, "rb").read()).decode()

def jpg_url(path, w):
    im = Image.open(path).convert("RGB"); im = im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "JPEG", quality=82); return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()

parts = ["/* Tự sinh bởi tools/tao_anh_chup.py, đừng sửa tay. */", "window.ANH_CHUP = {"]
for k, ten in [("hoc-sinh", "hoc_sinh"), ("van-phong", "van_phong"), ("co-dau", "co_dau")]:
    parts.append('  "%s": { khach: "%s", mask: "%s", quan: "%s", toc: "%s" },' % (k, png_url(os.path.join(A, "trong", "khach_%s_aodai.png" % ten)), png_url(os.path.join(A, "trong", "ao_%s.png" % ten)), png_url(os.path.join(A, "trong", "quan_%s.png" % ten)), png_url(os.path.join(A, "trong", "toc_%s.png" % ten))))
parts.append('  nen: "%s"' % jpg_url(os.path.join(A, "nen_phong_thu.png"), 1344))
parts.append("};")
open(os.path.join(HERE, "anh_chup.js"), "w", encoding="utf-8").write("\n".join(parts) + "\n")
print(round(os.path.getsize(os.path.join(HERE, "anh_chup.js")) / 1e6, 2), "MB")
