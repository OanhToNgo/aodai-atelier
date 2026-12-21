/* Bản phác thảo áo dài bằng SVG (nét bút trên nền giấy). Dùng cho bước 3-4.
   veAo({ mau:"#hex", bong:bool, mong:bool, hoa:"tron|hoa-nhi|hoa-lon|ren", co, tay, doOm, doDaiTa, phongCach }) -> chuỗi SVG */
(function () {
  "use strict";
  var B = { om: 38, vua: 47, suong: 58 }, W = { om: 29, vua: 40, suong: 54 }, H = { om: 38, vua: 48, suong: 62 };
  var HEM = { "dai-qua-goi": 420, "ngang-goi": 380, "tren-goi": 335 };
  var TAY_END = { dai: 245, lung: 185, ngan: 128, phong: 130 };
  var INK = "#4A3426", DA = "#f2dcc4";
  var uid = 0;

  function sang(hex) {
    var r = parseInt(hex.substr(1, 2), 16), g = parseInt(hex.substr(3, 2), 16), b = parseInt(hex.substr(5, 2), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  function neck(co) {
    switch (co) {
      case "tron": return { nl: [134, 66], nr: [166, 66], back: "Q150,92 134,66" };
      case "v": return { nl: [134, 66], nr: [166, 66], back: "L150,106 L134,66" };
      case "thuyen": return { nl: [120, 72], nr: [180, 72], back: "Q150,82 120,72" };
      default: return { nl: [139, 66], nr: [161, 66], back: "L139,66" };
    }
  }
  function sleeve(s, b, kind) {
    var cx = 150, yE = TAY_END[kind], ox = cx + s * (b + 22), ix = cx + s * (b + 8);
    if (kind === "phong") {
      return "M" + (cx + s * 50) + ",78 C" + (cx + s * (b + 40)) + ",80 " + (cx + s * (b + 44)) + ",124 " + (cx + s * (b + 24)) + ",130 L" +
        (cx + s * (b + 4)) + ",130 C" + (cx + s * (b - 2)) + ",124 " + (cx + s * (b + 4)) + ",116 " + (cx + s * b) + ",112 Z";
    }
    return "M" + (cx + s * 50) + ",78 Q" + (cx + s * (b + 20)) + ",150 " + ox + "," + yE + " L" + ix + "," + yE +
      " Q" + (cx + s * (b + 3)) + "," + ((yE + 112) / 2) + " " + (cx + s * b) + ",112 Z";
  }
  function arm(s, b, yE) {
    return "M" + (150 + s * (b + 11)) + "," + (yE - 6) + " L" + (150 + s * (b + 11)) + ",246 L" + (150 + s * (b + 19)) + ",246 L" + (150 + s * (b + 19)) + "," + (yE - 6) + " Z";
  }

  /* Các mẫu hoạ tiết SVG dùng chung (k = tỉ lệ phóng). id mẫu: hn+id (hoa nhí), hl+id (hoa lớn), rn+id (ren) */
  window.hoaDefs = function (id, mauHoa, k) {
    function S(v) { return v * k; }
    return '<pattern id="hn' + id + '" width="' + S(20) + '" height="' + S(26) + '" patternUnits="userSpaceOnUse"><g transform="scale(' + k + ')" fill="' + mauHoa + '"><circle cx="10" cy="9" r="1.4"/><circle cx="10" cy="17" r="1.4"/><circle cx="6" cy="13" r="1.4"/><circle cx="14" cy="13" r="1.4"/><circle cx="10" cy="13" r="1"/></g></pattern>' +
      '<pattern id="hl' + id + '" width="' + S(64) + '" height="' + S(74) + '" patternUnits="userSpaceOnUse"><g transform="scale(' + k + ')" fill="' + mauHoa + '"><circle cx="32" cy="26" r="7"/><circle cx="32" cy="50" r="7"/><circle cx="20" cy="38" r="7"/><circle cx="44" cy="38" r="7"/><circle cx="32" cy="38" r="3.5" fill-opacity=".4"/></g></pattern>' +
      '<pattern id="rn' + id + '" width="' + S(14) + '" height="' + S(10) + '" patternUnits="userSpaceOnUse"><g transform="scale(' + k + ')"><path d="M0,10 Q7,0 14,10" fill="none" stroke="' + mauHoa + '" stroke-width="1.2"/><circle cx="7" cy="6.5" r="1" fill="' + mauHoa + '"/></g></pattern>';
  };
  window.sangHex = sang;

  window.veAo = function (c) {
    var id = "p" + (++uid);
    var om = c.doOm || "vua", co = c.co || "cao-vua", tay = c.tay || "dai", ta = c.doDaiTa || "ngang-goi";
    var b = B[om], w = W[om], h = H[om], hem = HEM[ta], n = neck(co);
    var mau = c.mau || "#f7f5f0", hoa = c.hoa || "tron";
    var mauHoa = sang(mau) > 0.6 ? "rgba(165,85,100,.7)" : "rgba(255,255,255,.8)";
    var op = c.mong ? 0.72 : 1;

    var body = "M" + n.nl + " L104,80 L" + (150 - b) + ",118 Q" + (150 - w - 3) + ",160 " + (150 - w) + ",200 Q" + (150 - h) + ",232 " + (150 - h) + ",262 L" + (150 - h - 8) + "," + hem +
      " L" + (150 + h + 8) + "," + hem + " L" + (150 + h) + ",262 Q" + (150 + h) + ",232 " + (150 + w) + ",200 Q" + (150 + w + 3) + ",160 " + (150 + b) + ",118 L196,80 L" + n.nr + " " + n.back + " Z";
    var back = "M" + (150 - h) + ",262 L" + (150 - h - 22) + "," + (hem + 10) + " L" + (150 + h + 22) + "," + (hem + 10) + " L" + (150 + h) + ",262 Z";
    var shapes = [{ d: back, shade: true }, { d: sleeve(-1, b, tay) }, { d: sleeve(1, b, tay) }, { d: body }];
    if (co === "cao-truyen-thong") shapes.push({ d: "M140,54 L148,55 L150,60 L152,55 L160,54 L165,69 L135,69 Z" });
    if (co === "cao-vua") shapes.push({ d: "M141,60 L148,61 L150,64 L152,61 L159,60 L164,69 L136,69 Z" });

    var out = '<svg class="phac" viewBox="0 -10 300 530" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + T("ui.phacAlt") + '">';
    out += '<defs>' +
      '<filter id="but' + id + '"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter>' +
      '<linearGradient id="bg' + id + '" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0.25" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity=".5"/><stop offset="0.75" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      hoaDefs(id, mauHoa, 1) +
      '</defs>';
    out += '<rect y="-10" width="300" height="530" fill="#FBF5E8"/>';
    out += '<g stroke="#eadcc0" stroke-width=".7">';
    for (var i = 20; i < 300; i += 20) out += '<line x1="' + i + '" y1="0" x2="' + i + '" y2="520"/>';
    for (var j = 20; j < 520; j += 20) out += '<line x1="0" y1="' + j + '" x2="300" y2="' + j + '"/>';
    out += '</g><g filter="url(#but' + id + ')" stroke-linejoin="round" stroke-linecap="round">';
    // đầu, cổ, ngực (da)
    out += '<path d="M141,44 L159,44 L164,66 L180,72 L150,110 L120,72 L136,66 Z" fill="' + DA + '" stroke="' + INK + '" stroke-width="1.6"/>';
    out += '<ellipse cx="150" cy="27" rx="19" ry="23" fill="' + DA + '" stroke="' + INK + '" stroke-width="2"/>';
    out += '<path d="M131,28 C128,8 140,0 150,0 C162,0 173,8 169,28 C166,18 160,12 150,11 C140,12 134,18 131,28 Z" fill="' + INK + '"/>';
    // tay (da) + bàn tay
    [-1, 1].forEach(function (s) {
      out += '<path d="' + arm(s, b, TAY_END[tay]) + '" fill="' + DA + '" stroke="' + INK + '" stroke-width="1.6"/>';
      out += '<ellipse cx="' + (150 + s * (b + 15)) + '" cy="258" rx="7" ry="11" fill="' + DA + '" stroke="' + INK + '" stroke-width="1.6"/>';
    });
    // quần
    out += '<path d="M124,258 L108,496 L145,496 L150,290 L155,496 L192,496 L176,258 Z" fill="#fbf9f4" stroke="' + INK + '" stroke-width="2"/>';
    // áo: nền màu, hoạ tiết, độ bóng, nét viền
    // vải mỏng: cả áo là MỘT nhóm trong suốt (không để các mảnh chồng lên nhau lộ ra đậm nhạt khác nhau)
    if (op < 1) shapes.forEach(function (sh) { out += '<path d="' + sh.d + '" fill="#fbf7ee"/>'; }); // nền lót: che da ngực và ống quần lộ qua vải mỏng
    out += '<g opacity="' + op + '">';
    shapes.forEach(function (sh) {
      out += '<path d="' + sh.d + '" fill="' + mau + '"/>';
      if (hoa === "hoa-nhi") out += '<path d="' + sh.d + '" fill="url(#hn' + id + ')"/>';
      if (hoa === "hoa-lon") out += '<path d="' + sh.d + '" fill="url(#hl' + id + ')"/>';
      if (hoa === "ren") out += '<path d="' + sh.d + '" fill="url(#rn' + id + ')"/>';
      if (c.bong) out += '<path d="' + sh.d + '" fill="url(#bg' + id + ')"/>';
      if (sh.shade) out += '<path d="' + sh.d + '" fill="rgba(60,40,20,.12)"/>';
    });
    out += '</g>';
    shapes.forEach(function (sh) { out += '<path d="' + (sh.shade ? sh.d.replace(" Z", "") : sh.d) + '" fill="none" stroke="' + INK + '" stroke-width="2.2"/>'; });
    // chi tiết theo phong cách
    if (c.phongCach === "cach-tan") {
      out += '<path d="M' + (150 - w) + ',200 Q150,208 ' + (150 + w) + ',200" fill="none" stroke="' + INK + '" stroke-width="1.6"/>';
      for (var y = 100; y <= 190; y += 18) out += '<circle cx="150" cy="' + y + '" r="2.2" fill="' + INK + '"/>';
    } else {
      var dung = co === "cao-truyen-thong" || co === "cao-vua";
      if (dung) { // vạt chéo chỉ có ở áo cổ cao: từ chân cổ bên vai xuống nách, rồi cúc dọc sườn
        var ax = 150 - b + 3;
        out += '<path d="M133,71 Q128,98 ' + ax + ',120 L' + (ax + 1) + ',176" fill="none" stroke="' + INK + '" stroke-width="1.6"/>';
        [[139, 61], [131, 80], [ax - 0.5, 118], [ax, 140], [ax + 0.5, 160]].forEach(function (q) { out += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="1.9" fill="' + INK + '"/>'; });
      }
    }
    out += '<path d="M' + (150 - w + 8) + ',150 L' + (150 - w + 12) + ',196 M' + (150 + w - 8) + ',150 L' + (150 + w - 12) + ',196" stroke="' + INK + '" stroke-width="1" opacity=".5" fill="none"/>';
    out += '</g></svg>';
    return out;
  };
})();
