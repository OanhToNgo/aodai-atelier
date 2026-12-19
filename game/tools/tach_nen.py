"""Tách nền trắng của ảnh nhân vật / ma-nơ-canh thành trong suốt.
Chỉ xoá vùng trắng NỐI VỚI MÉP ẢNH (không xoá áo dài trắng ở giữa), rồi làm mềm viền.
Chạy:  python tools/tach_nen.py   (cần Pillow, numpy, scipy). Ảnh gốc giữ nguyên, kết quả vào assets/trong/."""
from PIL import ImageDraw
import glob, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(HERE, "assets")
OUT = os.path.join(SRC, "trong")
NAMES = ["co_tho_vy", "khach_hoc_sinh", "khach_van_phong", "khach_co_dau",
         "khach_hoc_sinh_aodai", "khach_van_phong_aodai", "khach_co_dau_aodai",
         "manocanh_manh_mai", "manocanh_can_doi", "manocanh_tron_tria"]
THRESH = 214
# Vùng xoá thủ công (x, y, bán kính) trên ảnh gốc: mảng sáng nằm sâu bên trong hình mà bộ lọc tự động không bắt được
DA_GIAC = {"khach_hoc_sinh_aodai": [(505, 486), (516, 486), (524, 560), (531, 620), (538, 668), (524, 668), (512, 640), (503, 590), (502, 540)]}
GAU_TAY = {"co_dau": [(400, 1002), (440, 1002), (470, 1006), (490, 1007), (510, 1004), (525, 998), (534, 992), (535, 972), (700, 972)],
           "van_phong": [(400, 979), (480, 978), (500, 974), (520, 968), (532, 965), (533, 958), (700, 958)]}
# khe lộ quần trắng giữa tà trước và tà sau: KHÔNG tô (toạ độ ảnh gốc 864x1152)
KHE_QUAN = {"hoc_sinh": [(527, 668), (537, 668), (541, 740), (543, 800), (554, 860), (566, 940), (560, 975), (524, 975), (525, 880), (526, 750)],
            "van_phong": [(525, 712), (540, 712), (546, 765), (556, 840), (568, 920), (558, 962), (534, 962), (531, 860), (525, 780)]}
# dải giữa hai đường may của tà sau cô dâu: đây là quần lộ ra, tô như quần (toạ độ ảnh gốc)
TA_QUAN = {"co_dau": [(523, 640), (529, 670), (534, 700), (535, 730), (537, 760), (538, 790), (540, 820), (543, 850), (546, 880), (551, 910), (555, 940), (558, 972),
                      (575, 972), (572, 940), (568, 910), (563, 880), (558, 850), (558, 820), (551, 790), (547, 760), (543, 730), (539, 700), (535, 670), (530, 640)]}
THEM_VUNG = {"van_phong": [(538, 760, 600, 962), (560, 690, 600, 760)]}
QUAN_DAY = {"hoc_sinh": 1038}
THU_CONG = {"khach_hoc_sinh": [(478, 310, 24)],
            "khach_hoc_sinh_aodai": [(472, 312, 20), (522, 330, 22)]}

for n in NAMES:
    im = Image.open(os.path.join(SRC, n + ".png")).convert("RGB")
    a = np.asarray(im).astype(np.int16)
    H, W = a.shape[:2]
    mn = a.min(axis=2); sat = a.max(axis=2) - mn
    # 1) nền = vùng sáng nối với mép ảnh; vùng bóng đổ dưới chân (xám be, ít màu) cũng được tính để nối khe giữa hai chân
    rows = np.arange(H)[:, None] > 0.78 * H
    mask = (mn >= THRESH) | (rows & (mn >= 170) & (sat <= 40))
    lab, k = ndi.label(mask)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border))
    fg = ~bg
    fg = ndi.binary_opening(fg, iterations=2)
    lab2, k2 = ndi.label(fg)
    if k2 > 1:
        sizes = ndi.sum(fg, lab2, range(1, k2 + 1)); fg = lab2 == (1 + int(np.argmax(sizes)))
    # 2) ảnh mặc đồ màu (không phải áo dài trắng): bỏ mảng trắng kín giữa tay/thân, giữa hai chân
    if "aodai" not in n:
        lw, kw = ndi.label((mn >= 240) & (sat <= 12) & fg)
        for i in range(1, kw + 1):
            m = lw == i; ar = m.sum(); cy = ndi.center_of_mass(m)[0]
            if 150 < ar < 0.05 * H * W and 0.25 * H < cy < 0.88 * H:
                fg &= ~m
    # 3) túi nền trắng/xám nhạt kín nằm sát viền ngoài (giữa lọn tóc và đầu, giữa hai quai túi, giữa tay và thân...)
    if "aodai" not in n:
        gan = ndi.distance_transform_edt(fg)                  # khoảng cách từ pixel người tới nền
        rows = np.arange(H)[:, None] * np.ones((1, W))
        # hai tầng: mảng trắng thuần (mọi cỡ < 3% ảnh) và mảng xám nhạt rất nhỏ (< 500 px, vd. cái chêm cạnh đuôi tóc)
        for nguong_mn, nguong_sat, tran_dt, tb_min in [(228, 12, 0.03 * H * W, 241), (180, 12, 120, 186)]:
            pure = (mn >= nguong_mn) & (sat <= nguong_sat) & fg
            lp, kp = ndi.label(pure)
            for i in range(1, kp + 1):
                m = lp == i
                if m.sum() < tran_dt and mn[m].mean() >= tb_min and gan[m].min() <= 14 and rows[m].mean() < 0.86 * H:   # chừa giày (nửa dưới), mắt, răng (xa viền)
                    fg &= ~ndi.binary_dilation(m, iterations=1)
    if n in DA_GIAC:  # khe trắng mảnh giữa thân và tay áo: tô đa giác rồi xoá phần trắng thuần trong đó
        dg = Image.new("L", (W, H), 0); ImageDraw.Draw(dg).polygon(DA_GIAC[n], fill=255)
        vung = (np.asarray(dg) > 0) & (mn >= 247) & (sat <= 10)
        fg &= ~ndi.binary_dilation(vung, iterations=1)
    if "aodai" in n:   # vùng đầu: mảng trắng sát mép nền (quầng sáng quanh tóc) không thuộc áo
        gan2 = ndi.distance_transform_edt(fg)
        dau = np.zeros_like(fg); dau[:332, :] = True
        trang_dau = dau & fg & (mn >= 215) & (sat <= 16) & (gan2 <= 14)
        lt2, kt2 = ndi.label(trang_dau)
        for i in range(1, kt2 + 1):
            m2 = lt2 == i
            if m2.sum() < 1500: fg &= ~ndi.binary_dilation(m2, iterations=1)
    for (cx, cy, r) in {"khach_co_dau_aodai": [(375, 350, 14), (531, 342, 11)]}.get(n, []):   # mảnh trắng cạnh tóc, xa mép hơn ngưỡng tự động
        yy, xx = np.ogrid[:H, :W]
        vung = ((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r) & (mn >= 200) & (sat <= 20)
        fg &= ~ndi.binary_dilation(vung, iterations=1)
    for (cx, cy, r) in THU_CONG.get(n, []):
        yy, xx = np.ogrid[:H, :W]
        vung = ((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r) & (mn >= (175 if 'aodai' not in n else 249)) & (sat <= (16 if 'aodai' not in n else 10))
        fg &= ~ndi.binary_dilation(vung, iterations=1)
    fg = ndi.binary_erosion(fg, iterations=2)
    alpha = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))
    # 4) làm sạch quầng sáng ở rìa: pixel rìa còn sáng (lẫn nền trắng) lấy màu của pixel bên trong gần nhất
    rgb = np.asarray(im).copy()
    loi = ndi.binary_erosion(fg, iterations=4)
    _, idx = ndi.distance_transform_edt(~loi, return_indices=True)
    rim = fg & ~loi & (mn >= 195)
    rgb[rim] = rgb[idx[0][rim], idx[1][rim]]
    out = Image.fromarray(rgb).convert("RGBA"); out.putalpha(alpha)
    out.save(os.path.join(OUT, n + ".png"), optimize=True)
    print(n, round(fg.mean() * 100, 1))


# ---------------------------------------------------------------------------
# Mặt nạ vùng ÁO (không gồm da, tóc, quần, giày) cho ảnh khach_*_aodai.png.
# Ghi ra assets/trong/ao_<khach>.png: trắng, alpha = vùng áo. Code dùng nó làm mask để tô màu vải (multiply) và phủ hoạ tiết.
for tenkhach in ["hoc_sinh", "van_phong", "co_dau"]:
    im = Image.open(os.path.join(SRC, "khach_%s_aodai.png" % tenkhach)).convert("RGB")
    a = np.asarray(im).astype(np.int16)
    fgmask = np.asarray(Image.open(os.path.join(OUT, "khach_%s_aodai.png" % tenkhach)).split()[-1]) > 128
    H, W = fgmask.shape
    mn = a.min(axis=2); mx = a.max(axis=2); sat = mx - mn
    trang = (mn >= 185) & (sat <= 30) & fgmask
    trang = ndi.binary_erosion(trang, iterations=2)          # cắt đứt các nét viền mảnh giữa áo và quần
    lab, k = ndi.label(trang)
    sizes = ndi.sum(trang, lab, range(1, k + 1))
    chinh = 1 + int(np.argmax(sizes))
    ys_chinh = np.where(lab == chinh)[0]; gau = ys_chinh.max()    # gấu áo = đáy mảng trắng lớn nhất
    ao = np.zeros_like(trang)
    for i in range(1, k + 1):                                     # giữ mọi mảng đủ lớn bắt đầu TRÊN gấu áo (thân, tay, tà sau, cổ); bỏ quần, giày
        m = lab == i
        if m.sum() > 0.0007 * H * W and np.where(m)[0].min() < gau - 15 and ndi.center_of_mass(m)[0] < gau - 0.06 * H:
            ao |= m
    ao[int(gau + 0.02 * H):, :] = False                           # dưới gấu áo là quần
    ao_loi = ao.copy()
    cot = np.where(ao_loi.any(axis=0), H - 1 - np.argmax(ao_loi[::-1, :], axis=0), -1)   # đáy áo theo từng cột (gấu áo lượn sóng)
    cot = ndi.maximum_filter1d(cot, size=15)
    # lấy lại các mảng trắng mảnh bị phép co cắt mất (tà sau, cổ đứng): trắng chưa co, sát vùng áo, trên gấu
    trang0 = (mn >= 185) & (sat <= 30) & fgmask
    them = ((mn >= (105 if tenkhach != "co_dau" else 185)) & (sat <= (26 if tenkhach != "co_dau" else 30)) & fgmask) & ndi.binary_dilation(ao, iterations=18)
    them[int(gau + 0.01 * H):, :] = False
    lt, kt = ndi.label(them)
    for i in range(1, kt + 1):
        mm = lt == i
        if (mm & ao).any() or mm.sum() > 60:                       # mảng dính vùng áo, hoặc đủ lớn (tà sau)
            ao |= mm
    ao = ndi.binary_dilation(ao, iterations=3) & fgmask        # lấy lại phần rìa bị co
    ao = ndi.binary_closing(ao, iterations=4) & fgmask
    ao = ndi.binary_fill_holes(ao) & fgmask
    # khe tà sau: nối các đoạn áo cách nhau <= 26px theo hàng (chỉ lấp điểm trắng/xám nhạt)
    noi = ndi.binary_closing(ao, structure=np.ones((1, 27), bool)) & fgmask & (mn >= 200) & (sat <= 30)
    noi[int(gau - 0.12 * H):, :] = False if False else noi[int(gau - 0.12 * H):, :]
    ao |= noi
    # quần nằm ngay dưới gấu: cắt theo đáy áo từng cột (+6px), cột chưa có áo thì cắt ở gấu chung
    gioi = np.where(cot >= 0, cot + 6, int(gau + 0.01 * H))
    cot_ngang = np.arange(H)[:, None]
    ao &= (cot_ngang <= gioi[None, :]) | (cot_ngang < gau - 0.12 * H)    # chỉ cắt trong vùng gấu, để tà sau và tay không bị cắt
    # tóc (khối tối dày) rủ lên áo không được tô màu vải
    toi = (mx < 120)
    toi = ndi.binary_opening(toi, iterations=3)
    toi_goc = ndi.binary_opening(mx < 100, iterations=2)
    ao &= ~toi_goc
    # viền sáng mờ giữa tóc và áo (điểm ảnh trung gian): coi là vải để không còn đường trắng quanh tóc ở vai
    vung_vai = np.zeros_like(ao); vung_vai[250:440, :] = True
    ao |= vung_vai & fgmask & ndi.binary_dilation(ao, iterations=3) & ~toi_goc
    # cổ và vai: mọi mảng trắng/xám nhạt sát vùng áo (mặt trong cổ đứng, viền sáng cạnh tóc) đều là vải
    cuoi_toi = ndi.binary_dilation(ndi.binary_opening(mx < 120, iterations=3), iterations=1)
    vung_co = np.zeros_like(ao); vung_co[290:430, :] = True
    ao |= vung_co & fgmask & (mn >= 140) & (sat <= 32) & ndi.binary_dilation(ao, iterations=14) & ~cuoi_toi
    # chỉnh tay theo từng khách: tô thêm tà sau chưa bắt được, và cắt đúng theo đường gấu áo (ảnh gốc: toạ độ 864x1152)
    for (x0, y0, x1, y1) in THEM_VUNG.get(tenkhach, []):
        mk = np.zeros_like(ao); mk[y0:y1, x0:x1] = True
        ao |= mk & fgmask & (mn >= 100) & (sat <= 30) & ~ndi.binary_dilation(ndi.binary_opening(mx < 120, iterations=3), iterations=3)
    if tenkhach in KHE_QUAN:
        kq = Image.new("L", (W, H), 0); ImageDraw.Draw(kq).polygon(KHE_QUAN[tenkhach], fill=255)
        pl = np.asarray(kq) > 0
        qt = ndi.binary_closing(pl & (mn >= 226) & (sat <= 14), iterations=4) & pl    # quần trắng sáng trong khe (nối liền, hết lốm đốm)
        qt = ndi.binary_opening(qt, iterations=2)
        ao &= ~qt                                                   # phần xám bóng trong khe là tà sau, vẫn tô
        ao |= pl & fgmask & ~qt & (mn >= 100) & (mn < 226) & (sat <= 30) & (np.arange(H)[:, None] < 960)
    if tenkhach in TA_QUAN:
        tq = Image.new("L", (W, H), 0); ImageDraw.Draw(tq).polygon(TA_QUAN[tenkhach], fill=255)
        tqm = np.asarray(tq) > 0
        ao &= ~tqm
    if tenkhach in GAU_TAY:
        px, py = zip(*GAU_TAY[tenkhach])
        hem = np.interp(np.arange(W), px, py)
        ao &= (np.arange(H)[:, None] <= hem[None, :] + 3)
    alpha = Image.fromarray((ao * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    out = Image.new("RGBA", (W, H), (255, 255, 255, 0)); out.putalpha(alpha)
    out.save(os.path.join(OUT, "ao_%s.png" % tenkhach), optimize=True)
    print("ao", tenkhach, round(ao.mean() * 100, 1))

    # mặt nạ QUẦN (cùng màu áo, không hoạ tiết): phần trắng ngoài vùng áo, từ ngang eo trở xuống, kể cả quần lộ ra ở khe tà
    q = fgmask & (mn >= 150) & (sat <= 30) & ~ndi.binary_dilation(ao, iterations=1)
    q[:640, :] = False
    if tenkhach in QUAN_DAY: q[QUAN_DAY[tenkhach]:, :] = False
    q = ndi.binary_opening(q, iterations=1)
    lq, kq2 = ndi.label(q)
    if kq2:
        sz = ndi.sum(q, lq, range(1, kq2 + 1)); q = np.isin(lq, [j + 1 for j, v in enumerate(sz) if v > 400])
    if tenkhach in KHE_QUAN:
        hop = np.zeros_like(q); hop[660:975, 515:605] = True
        q |= hop & fgmask & ~ao & (mn >= 100) & (sat <= 26)   # mọi vệt trắng/xám còn sót trong khe tà đều là quần
        q |= pl & fgmask & ~ao & (mn >= 100) & (sat <= 40)   # quần lộ trong khe tà: tô như quần, kể cả vệt mảnh
    if tenkhach in TA_QUAN: q |= tqm & fgmask & (mn >= 100) & (sat <= 40)
    q = ndi.binary_closing(q, iterations=2) & fgmask
    q = ndi.binary_dilation(q, iterations=2) & fgmask & ~ndi.binary_opening(mx < 100, iterations=1)   # phủ lấn 2px vào đường nối với áo, hết viền sáng
    qa = Image.fromarray((q * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    oq = Image.new("RGBA", (W, H), (255, 255, 255, 0)); oq.putalpha(qa)
    oq.save(os.path.join(OUT, "quan_%s.png" % tenkhach), optimize=True)

# Lớp TÓC (vẽ đè lên cùng, sau lớp cổ): ảnh gốc, chỉ giữ pixel tóc để cổ tròn/V/thuyền không đè lên tóc. assets/trong/toc_<khach>.png
for tenkhach in ["hoc_sinh", "van_phong", "co_dau"]:
    im = Image.open(os.path.join(SRC, "khach_%s_aodai.png" % tenkhach)).convert("RGB")
    a = np.asarray(im).astype(np.int16); mxv = a.max(axis=2)
    fgm = np.asarray(Image.open(os.path.join(OUT, "khach_%s_aodai.png" % tenkhach)).split()[-1]) > 128
    toc = ndi.binary_opening(mxv < 125, iterations=2) & fgm
    toc = ndi.binary_closing(ndi.binary_dilation(toc, iterations=1), iterations=3) & fgm
    toc[430:, :] = False; toc[:150, :] = False
    ta = Image.fromarray((toc * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))
    ot = im.convert("RGBA"); ot.putalpha(ta); ot.save(os.path.join(OUT, "toc_%s.png" % tenkhach), optimize=True)
