"""Phân tích số liệu playtest Aodai Atelier từ file CSV xuất ở game (Ctrl+Shift+E).
Dùng:  python phan_tich_csv.py du_lieu1.csv [du_lieu2.csv ...]  > ket_qua.md
Gom nhiều CSV (mỗi máy một file) rồi in ra các bảng markdown cho chỉ số K1 đến K5 trong D5_KPI.md.
Chỉ dùng thư viện chuẩn. Nhóm mục tiêu: nữ 18 đến 30 tuổi (sửa NHOM_MUC_TIEU nếu giá trị trong game khác)."""
import csv, json, sys, statistics as st
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")   # in tiếng Việt đúng trên Windows
from collections import defaultdict

NHOM_MUC_TIEU = {"18-30"}          # giá trị cột nhom_tuoi được tính vào KPI
GIOI_MUC_TIEU = {"nu"}             # giá trị cột gioi_tinh được tính vào KPI (để rỗng = không lọc giới)
KHACH = ["hoc-sinh", "van-phong", "co-dau"]

def doc(files):
    luot = defaultdict(lambda: {"nhom": "", "gioi": "", "ev": []})
    for f in files:
        with open(f, encoding="utf-8-sig", newline="") as fh:
            for r in csv.DictReader(fh):
                L = luot[r["ma_luot"]]
                L["nhom"], L["gioi"] = r["nhom_tuoi"], r["gioi_tinh"]
                try: ct = json.loads(r["chi_tiet"]) if r["chi_tiet"] else {}
                except ValueError: ct = {"raw": r["chi_tiet"]}
                L["ev"].append({"loai": r["su_kien"], "khach": r["khach"], "buoc": r["buoc"], "ct": ct if isinstance(ct, dict) else {}})
    return luot

def tb(xs): return round(st.mean(xs), 2) if xs else "–"
def pct(a, b): return "–" if not b else "%d%% (%d/%d)" % (round(100 * a / b), a, b)

def main(files):
    luot = doc(files)
    muc_tieu = {k: v for k, v in luot.items() if (not NHOM_MUC_TIEU or v["nhom"] in NHOM_MUC_TIEU) and (not GIOI_MUC_TIEU or v["gioi"] in GIOI_MUC_TIEU)}
    print("# Kết quả phân tích số liệu playtest\n")
    print("- Tổng số lượt chơi: %d; trong nhóm mục tiêu: %d; ngoài nhóm (ghi riêng): %d\n" % (len(luot), len(muc_tieu), len(luot) - len(muc_tieu)))

    # K1: tỉ lệ chơi xong
    xong = sum(1 for v in muc_tieu.values() if any(e["loai"] == "hoan_tat" for e in v["ev"]))
    print("## K1. Tỉ lệ chơi xong cả 3 khách\n\n%s. Mục tiêu từ 80%%.\n" % pct(xong, len(muc_tieu)))

    # điểm, lỗi, khâu tay theo khách
    diem, loi, khau = defaultdict(list), defaultdict(list), defaultdict(list)
    for v in muc_tieu.values():
        for e in v["ev"]:
            if e["loai"] == "diem_khach":
                if isinstance(e["ct"].get("tong"), (int, float)): diem[e["khach"]].append(e["ct"]["tong"])
                if isinstance(e["ct"].get("soLoi"), (int, float)): loi[e["khach"]].append(e["ct"]["soLoi"])
            if e["loai"] == "khau_tay" and isinstance(e["ct"].get("diem"), (int, float)):
                khau[e["khach"]].append(e["ct"]["diem"])
    print("## K2, K3, K5. Lỗi, điểm và khâu tay theo từng khách\n")
    print("| Khách | Số lỗi trung bình (K2) | Điểm sao trung bình (K3) | Điểm khâu tay trung bình, 0–100 (K5) |\n|---|---|---|---|")
    for k in KHACH: print("| %s | %s | %s | %s |" % (k, tb(loi[k]), tb(diem[k]), tb(khau[k])))
    print("\nMục tiêu: lỗi giảm dần từ khách 1 đến 3; sao khách 1 cao nhất, khách 3 thấp nhất nhưng không dưới 2; khâu tay không dưới mức trung bình ở lần thứ 3.\n")

    # K4: thời gian từng bước, bước bỏ dở
    tg, ten = defaultdict(list), {}
    bo = defaultdict(int)
    for v in muc_tieu.values():
        for e in v["ev"]:
            if e["loai"] == "ra_buoc" and isinstance(e["ct"].get("thoiGianMs"), (int, float)):
                tg[(e["khach"], e["buoc"])].append(e["ct"]["thoiGianMs"] / 1000.0); ten[e["buoc"]] = e["ct"].get("ten", "")
            if e["loai"] == "bo_do": bo[(e["khach"], e["buoc"])] += 1
    print("## K4. Thời gian ở từng bước và bước bỏ dở\n")
    print("| Khách | Bước | Tên bước | Trung bình (giây) | Dài nhất (giây) | Số lượt bỏ dở |\n|---|---|---|---|---|---|")
    for key in sorted(set(tg) | set(bo), key=lambda x: (KHACH.index(x[0]) if x[0] in KHACH else 9, str(x[1]))):
        xs = tg.get(key, [])
        quá = " ⚠" if xs and max(xs) > 120 else ""
        print("| %s | %s | %s | %s | %s%s | %d |" % (key[0] or "–", key[1], ten.get(key[1], ""), tb(xs), round(max(xs), 1) if xs else "–", quá, bo.get(key, 0)))
    print("\nMục tiêu: không bước nào quá 2 phút (⚠ là có lượt vượt 120 giây).\n")

    # ghi chú: chụp ảnh
    chup = sum(1 for v in muc_tieu.values() for e in v["ev"] if e["loai"] == "chup_anh")
    print("## Khác\n\n- Số lần bấm Chụp ảnh: %d\n" % chup)
    print("K6 (điều học được) và K7 (muốn chơi tiếp) lấy từ phiếu hỏi sau khi chơi, điền tay vào báo cáo.")

if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    main(sys.argv[1:])
