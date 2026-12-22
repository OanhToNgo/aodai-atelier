"""Tách lớp tay / cổ / tà (S10) từ ảnh khách mặc áo trắng trong assets/lop_ao/.
Chạy một lần (sau tools/tach_nen.py):  python tools/tach_lop_ao.py   (cần Pillow, numpy, scipy)
Ra:  assets/trong/lop/<khach>_<phan>.png    ảnh lớp đã tách nền (cắt theo khung bao)
     assets/trong/lop/<khach>_<phan>_m.png  mặt nạ: kênh R = chỗ lớp thay ảnh gốc, G = vải áo, B = quần
     anh_lop.js                             hai loại ảnh trên nhúng sẵn (data URL) để game ghép được cả khi mở bằng file://
Ảnh gốc giữ nguyên."""
import base64, glob, io, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(HERE, "assets")
OUT = os.path.join(A, "trong", "lop")
W, H = 864, 1152
KHACH = {"van-phong": "van_phong", "co-dau": "co_dau"}
# phần -> tên lựa chọn (trùng id trong data.js, "-" đổi thành "_")
PHAN = {"tay": ["lung", "ngan", "phong"], "co": ["cao-vua", "tron", "v", "thuyen"], "ta": ["ngang-goi", "tren-goi"]}
# vùng được phép thay của từng phần (toạ độ ảnh 864x1152); ngoài vùng luôn giữ ảnh gốc
VUNG = {
    "tay": [[(0, 340), (392, 340), (400, 400), (470, 400), (480, 340), (864, 340), (864, 730), (0, 730)]],
    "co": [[(335, 270), (535, 270), (535, 440), (335, 440)]],
    "ta": [[(0, 640), (864, 640), (864, 1045), (0, 1045)]],
}


def tim_anh(ten):
    ds = glob.glob(os.path.join(A, "lop_ao", "**", ten + ".png"), recursive=True)
    return ds[0] if ds else None


def nen_trong(a):
    """Vùng người (bool): bỏ nền sáng nối với mép ảnh, như tools/tach_nen.py."""
    mn = a.min(axis=2); sat = a.max(axis=2) - mn
    rows = np.arange(H)[:, None] > 0.78 * H
    lab, _ = ndi.label((mn >= 214) & (sat <= 40) | (rows & (mn >= 170) & (sat <= 40)))
    mep = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(mep))
    fg = ndi.binary_opening(fg, iterations=2)
    l2, k = ndi.label(fg)
    if k > 1:
        fg = l2 == 1 + int(np.argmax(ndi.sum(fg, l2, range(1, k + 1))))
    return ndi.binary_erosion(fg, iterations=1)


def mo(m, r):
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)))


def data_url(im):
    b = io.BytesIO(); im.save(b, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()


def mot_lop(goc, moi, phan, ao_goc):
    g = goc.astype(float); v = moi.astype(float)
    khac = ndi.gaussian_filter(np.abs(v - g).max(axis=2), 1) > 26
    vung = Image.new("L", (W, H), 0)
    for da_giac in VUNG[phan]:
        ImageDraw.Draw(vung).polygon(da_giac, fill=255)
    vung = np.asarray(vung) > 0
    khac &= vung
    khac = ndi.binary_opening(khac)
    lab, k = ndi.label(khac)
    if k:   # bỏ đốm lẻ do Gemini vẽ lại hơi khác (mắt đồng hồ, nút áo...)
        cs = ndi.sum(khac, lab, range(1, k + 1))
        khac = np.isin(lab, [i + 1 for i, s in enumerate(cs) if s >= 150])
    R = ndi.binary_dilation(khac, iterations=4) & vung

    fg = nen_trong(moi)
    mn = moi.min(axis=2).astype(int); mx = moi.max(axis=2).astype(int); sat = mx - mn
    # khe nền kín (giữa tay trần và thân): trắng tinh, mới lộ ra so với ảnh gốc
    trang = (mn >= 250) & (sat <= 5) & fg
    lt, kt = ndi.label(trang)
    for i in range(1, kt + 1):
        m = lt == i
        if m.sum() > 250 and (m & khac).sum() > 0.6 * m.sum() and mn[m].mean() >= 253:
            fg &= ~m

    toc = ndi.binary_opening(mx < 100, iterations=2)
    vai = fg & (mn >= 105) & (sat <= 34) & ~toc
    vai = ndi.binary_closing(vai, iterations=2) & fg & (sat <= 45) & ~toc
    quan = np.zeros_like(vai)
    if phan == "ta":   # nét viền gấu tách áo với quần: mảng trắng chạm đáy là quần
        loi = ndi.binary_erosion(fg & (mn >= 170) & (sat <= 34), iterations=1)
        lq, kq = ndi.label(loi)
        for i in range(1, kq + 1):
            ys = np.where(lq == i)[0]
            if ys.max() > 1000 and len(ys) > 400:
                quan |= lq == i
        quan = ndi.binary_closing(ndi.binary_dilation(quan, iterations=3), iterations=6) & vai
        le, ke = ndi.label(vai & ~quan)   # mảnh vải vụn nằm trong quần (nếp gấp đậm) cũng là quần
        for i in range(1, ke + 1):
            m = le == i
            if m.sum() < 1500 and np.where(m)[0].min() > 760 and (ndi.binary_dilation(m, iterations=4) & quan).any():
                quan |= m
        # quần cùng màu với tà cũ nên gần như không "khác": phải thay cả chỗ quần lộ ra và chỗ tà cũ nay là nền
        R = ndi.binary_dilation(khac | quan | (ao_goc & ~fg), iterations=4) & vung
    ao = vai & ~quan
    return R, fg, ao, quan


def main():
    os.makedirs(OUT, exist_ok=True)
    js = {}
    thieu = []
    for kid, ten in KHACH.items():
        goc = np.asarray(Image.open(os.path.join(A, "khach_%s_aodai.png" % ten)).convert("RGB"))
        ao_goc = np.asarray(Image.open(os.path.join(A, "trong", "ao_%s.png" % ten)))[..., 3] > 0
        js[kid] = {}
        for phan, ds in PHAN.items():
            for chon in ds:
                f = tim_anh("khach_%s_%s_%s" % (ten, phan, chon.replace("-", "_")))
                if not f:
                    thieu.append((kid, phan, chon)); continue
                moi = np.asarray(Image.open(f).convert("RGB").resize((W, H)))
                R, fg, ao, quan = mot_lop(goc, moi, phan, ao_goc)
                ys, xs = np.where(ndi.binary_dilation(R, iterations=4))
                box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
                lop = Image.fromarray(moi).convert("RGBA")
                lop.putalpha(Image.fromarray(mo(fg, 1.0)))
                mat = Image.merge("RGB", [Image.fromarray(mo(m, 0.8)) for m in (R, ao & R, quan & R)])
                # chỗ không dùng tới thì để trống cho ảnh nhẹ
                can = mo(ndi.binary_dilation(R, iterations=4), 0) > 0
                la = np.array(lop); la[~can] = 0; lop = Image.fromarray(la)
                lop, mat = lop.crop(box), mat.crop(box)
                goc_ten = "%s_%s_%s" % (ten, phan, chon.replace("-", "_"))
                lop.save(os.path.join(OUT, goc_ten + ".png"), optimize=True)
                mat.save(os.path.join(OUT, goc_ten + "_m.png"), optimize=True)
                js[kid]["%s:%s" % (phan, chon)] = (box[0], box[1], data_url(lop), data_url(mat))
                print(goc_ten, "thay", int(R.sum()), "px")

    ra = ["/* Tự sinh bởi tools/tach_lop_ao.py, đừng sửa tay. */", "window.ANH_LOP = {"]
    for kid, d in js.items():
        ra.append('  "%s": {' % kid)
        ra += ['    "%s": { x: %d, y: %d, anh: "%s", mat: "%s" },' % ((k,) + v) for k, v in d.items()]
        ra.append("  },")
    ra.append("};")
    open(os.path.join(HERE, "anh_lop.js"), "w", encoding="utf-8").write("\n".join(ra) + "\n")
    print("thiếu:", thieu or "không")
    print("anh_lop.js", round(os.path.getsize(os.path.join(HERE, "anh_lop.js")) / 1e6, 2), "MB")


main()
