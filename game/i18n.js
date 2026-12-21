/* Chọn ngôn ngữ (vi / en). Chữ hiển thị nằm trong lang/vi.js và lang/en.js.
   T("đường.dẫn", {tham_số}) trả về chữ theo ngôn ngữ hiện tại; thiếu bản en thì dùng bản vi.
   Mã nội bộ (id vải, tên tiêu chí tiếng Việt dùng làm khoá) giữ nguyên, chỉ chữ hiển thị đổi theo ngôn ngữ. */
(function () {
  "use strict";
  var KEY = "aodai_ngon_ngu", cur = "vi", onDoi = null;
  try { var s = localStorage.getItem(KEY); if (s === "en" || s === "vi") cur = s; } catch (e) { /* trình duyệt chặn localStorage: dùng mặc định */ }

  function lay(lang, path) {
    var o = (window.LANG || {})[lang], p = path.split(".");
    for (var i = 0; i < p.length && o !== undefined && o !== null; i++) o = o[p[i]];
    return o;
  }
  function T(path, tham, lang) {
    lang = lang || cur;
    var v = lay(lang, path);
    if (v === undefined && lang !== "vi") v = lay("vi", path);
    if (v === undefined) return path;
    if (typeof v === "string" && tham) v = v.replace(/\{(\w+)\}/g, function (m, k) { return tham[k] !== undefined ? tham[k] : m; });
    return v;
  }
  T.opt = function (path, tham) { var v = lay(cur, path); if (v === undefined) v = lay("vi", path); return v === undefined ? undefined : T(path, tham); };
  T.lang = function () { return cur; };
  T.onDoi = function (fn) { onDoi = fn; };
  T.dat = function (lang) {
    if (lang !== "vi" && lang !== "en") return;
    var doi = lang !== cur; cur = lang;
    try { localStorage.setItem(KEY, lang); } catch (e) { /* bỏ qua */ }
    document.documentElement.lang = lang;
    document.title = T("ui.tieuDe");
    [].forEach.call(document.querySelectorAll("[data-ngon-ngu]"), function (b) {
      var on = b.getAttribute("data-ngon-ngu") === lang;
      b.classList.toggle("chon", on); b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var g = document.getElementById("chon-ngon-ngu"); if (g) g.setAttribute("aria-label", T("ui.nhanNgonNgu"));
    if (doi && onDoi) onDoi();
  };
  window.T = T;
  document.addEventListener("click", function (e) { // mọi nút có data-ngon-ngu (thanh trên và màn bắt đầu)
    var b = e.target.closest && e.target.closest("[data-ngon-ngu]");
    if (b) T.dat(b.getAttribute("data-ngon-ngu"));
  });
})();
