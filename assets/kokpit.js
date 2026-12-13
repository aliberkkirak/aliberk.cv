/* Üretim kokpiti: assets/kokpit-veri.js'teki ay × makine × vardiya toplamlarından tesis akışı, OEE denklemi,
   zaman hesabı, duruş nedenleri, aylık eğilim ve iş emirleri. Bütün oranlar toplanmış süre ve adetlerden. */
(function () {
  "use strict";
  var K = window.KOKPIT;
  if (!K) return;
  var d = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var dil = function () { return d.getAttribute("data-lang") === "en" ? "en" : "tr"; };
  var L = function (tr, en) { return dil() === "en" ? en : tr; };
  var I = {}; K.alan.forEach(function (a, i) { I[a] = i; });
  var KODLAR = K.alan.slice(12);
  var HAT = ["H1", "H2", "H3", "H4"];
  var HAT_AD = { H1: ["Soğuk dövme", "Cold forging"], H2: ["Lazer ve abkant", "Laser and bending"], H3: ["Döküm", "Casting"], H4: ["Profil", "Profiles"] };
  var KOD_EN = { D01: "Planned maintenance", D02: "Die / tool change", D03: "Mechanical failure", D04: "Electrical failure", D05: "Waiting for material", D06: "No operator", D07: "Waiting for QC approval", D08: "Cleaning" };
  var SORUMLU = { D01: ["Bakım", "Maintenance"], D02: ["Üretim", "Production"], D03: ["Bakım", "Maintenance"], D04: ["Bakım", "Maintenance"], D05: ["Planlama", "Planning"], D06: ["İK", "HR"], D07: ["Kalite", "Quality"], D08: ["Üretim", "Production"] };
  var AY = { tr: ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki"], en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct"] };
  var durum = { donem: "yil", hat: "tum", vardiya: "tum", olcu: "OEE" };

  function sayi(x, k) { return x.toLocaleString(dil() === "en" ? "en-US" : "tr-TR", { minimumFractionDigits: k || 0, maximumFractionDigits: k || 0 }); }
  function yuzde(x, k) { var s = sayi(x * 100, k === undefined ? 1 : k); return dil() === "en" ? s + "%" : "%" + s; }
  function saat(dk) { return sayi(dk / 60); }
  function aylar(donem) { return donem === "yil" ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] : donem === "son3" ? [8, 9, 10] : [10]; }
  function onceki(donem) { return donem === "son3" ? [5, 6, 7] : donem === "10" ? [9] : null; }
  function bant(o) { return o >= 0.77 ? "y" : o >= 0.70 ? "s" : "k"; }

  function topla(ay, hat, vardiya, makine) {
    var t = { plan: 0, planli: 0, plansiz: 0, ppt: 0, calisma: 0, ideal: 0, uretilen: 0, hatali: 0, kod: {} };
    KODLAR.forEach(function (k) { t.kod[k] = 0; });
    K.satir.forEach(function (r) {
      if (ay.indexOf(r[0]) < 0) return;
      if (makine && r[1] !== makine) return;
      if (hat !== "tum" && K.makine[r[1]].hat !== hat) return;
      if (vardiya !== "tum" && r[2] !== vardiya) return;
      ["plan", "planli", "plansiz", "ppt", "calisma", "ideal", "uretilen", "hatali"].forEach(function (a) { t[a] += r[I[a]]; });
      KODLAR.forEach(function (k) { t.kod[k] += r[I[k]]; });
    });
    t.A = t.ppt ? t.calisma / t.ppt : 0;
    t.P = t.calisma ? t.ideal / t.calisma : 0;
    t.Q = t.uretilen ? (t.uretilen - t.hatali) / t.uretilen : 0;
    t.OEE = t.A * t.P * t.Q;
    return t;
  }

  /* Kapsam satırı */
  function kapsam() {
    var don = { yil: L("OCAK–EKİM 2026", "JANUARY–OCTOBER 2026"), son3: L("AĞUSTOS–EKİM 2026", "AUGUST–OCTOBER 2026"), "10": L("EKİM 2026", "OCTOBER 2026") }[durum.donem];
    var hat = durum.hat === "tum" ? L("4 HAT", "4 LINES") : durum.hat + " " + HAT_AD[durum.hat][dil() === "en" ? 1 : 0].toLocaleUpperCase(dil() === "en" ? "en" : "tr");
    var v = durum.vardiya === "tum" ? L("TÜM VARDİYALAR", "ALL SHIFTS") : { Sabah: L("SABAH", "DAY"), "Akşam": L("AKŞAM", "EVENING"), Gece: L("GECE", "NIGHT") }[durum.vardiya] + L(" VARDİYASI", " SHIFT");
    $("#kapsam").textContent = "▸ " + don + " · " + hat + " · " + v;
  }

  /* Tesis akışı */
  function akis() {
    var ay = aylar(durum.donem);
    var h = HAT.map(function (hat) {
      var th = topla(ay, hat, durum.vardiya);
      var mak = Object.keys(K.makine).filter(function (m) { return K.makine[m].hat === hat; }).map(function (m) {
        var t = topla(ay, "tum", durum.vardiya, m);
        if (!t.ppt) return '<div class="mak"><div class="mak-ust"><span class="lamba" style="background:var(--cizgi2)"></span>' + m + '</div><p class="mak-oee" style="color:var(--yazi3)">—</p><p class="apq-m">' + L("bu vardiya yok", "no such shift") + "</p></div>";
        var c = function (ad, v) { return "<span>" + ad + '</span><span class="c"><i style="width:' + (v * 100).toFixed(1) + '%"></i></span><b>' + sayi(v * 100) + "</b>"; };
        return '<div class="mak"><div class="mak-ust"><span class="lamba ' + bant(t.OEE) + '"></span>' + m + '</div><p class="mak-oee">' + sayi(t.OEE * 100, 1) + '<small>%</small></p><div class="apq-m">' + c("A", t.A) + c("P", t.P) + c("Q", t.Q) + "</div></div>";
      }).join("");
      return '<button type="button" class="hat-k' + (durum.hat === hat ? " secili" : "") + '" data-hat="' + hat + '" aria-pressed="' + (durum.hat === hat) + '"><div class="hat-ust"><span class="hat-kod">' + hat + '</span><span class="hat-ad">' + HAT_AD[hat][dil() === "en" ? 1 : 0] + '</span><span class="hat-oee">' + (th.ppt ? yuzde(th.OEE) : "—") + '</span></div><div class="makineler">' + mak + "</div></button>";
    }).join("");
    var a = $("#akis");
    a.innerHTML = h;
    a.classList.toggle("odak", durum.hat !== "tum");
    $$(".hat-k").forEach(function (b) {
      b.addEventListener("click", function () { durum.hat = durum.hat === b.dataset.hat ? "tum" : b.dataset.hat; ciz(); });
    });
  }

  /* OEE denklemi */
  function oeeBlok(t, o) {
    $("#oeeSay").innerHTML = t.ppt ? sayi(t.OEE * 100, 1) + "<small>%</small>" : "—";
    var f = "";
    if (o && o.ppt && t.ppt) {
      var x = t.OEE - o.OEE, iyi = x >= 0;
      f = '<span class="' + (iyi ? "iyi" : "kotu") + '">' + (iyi ? "▲ " : "▼ ") + sayi(Math.abs(x * 100), 1) + L(" puan", " pts") + "</span> " + (durum.donem === "son3" ? L("önceki 3 aya göre", "vs previous 3 months") : L("eylüle göre", "vs September"));
    } else f = L("dünya standardı %85 · fark ", "world class 85% · gap ") + sayi((0.85 - t.OEE) * 100, 1) + L(" puan", " pts");
    $("#oeeFark").innerHTML = f;
    var p = function (v, ad) { return "<div><b>" + sayi(v * 100, 1) + "</b><span>" + ad + "</span></div>"; };
    $("#denklem").innerHTML = p(t.A, L("kullanılabilirlik", "availability")) + "<em>×</em>" + p(t.P, L("performans", "performance")) + "<em>×</em>" + p(t.Q, L("kalite", "quality")) + "<em>=</em>" + p(t.OEE, "OEE");
    var saglam = t.uretilen - t.hatali;
    $("#ozet").innerHTML = "<div><dt>" + L("Sağlam parça", "Good parts") + "</dt><dd>" + sayi(saglam) + "</dd></div><div><dt>" + L("Hurda oranı", "Scrap rate") + "</dt><dd>" + yuzde(t.uretilen ? t.hatali / t.uretilen : 0) + "</dd></div><div><dt>" + L("Plansız duruş", "Unplanned stops") + "</dt><dd>" + saat(t.plansiz) + L(" sa", " h") + "</dd></div><div><dt>" + L("Kayıp süre payı", "Share of time lost") + "</dt><dd>" + yuzde(t.ppt ? 1 - t.OEE : 0, 0) + "</dd></div>";
  }

  /* Zaman hesabı */
  function zaman(t) {
    var deger = t.ideal * t.Q;
    var p = [
      ["var(--deger)", L("Değerli süre", "Value-adding time"), deger, "deger"],
      ["var(--kalite)", L("Hatalı parçaya giden", "Spent on defects"), t.ideal - deger],
      ["var(--hiz)", L("Hız kaybı", "Speed loss"), t.calisma - t.ideal],
      ["var(--plansiz)", L("Arıza ve beklemeler", "Breakdowns and waiting"), t.plansiz],
      ["var(--planli)", L("Planlı duruş (OEE dışı)", "Planned stops (outside OEE)"), t.planli]
    ];
    $("#serit").innerHTML = p.map(function (s) { return '<span title="' + s[1] + '" style="flex-grow:' + Math.max(0, s[2]).toFixed(1) + ";background:" + s[0] + '"></span>'; }).join("");
    var top = t.plan || 1;
    var satir = '<tr class="toplam"><td>' + L("Planlanan süre", "Scheduled time") + "</td><td>" + saat(t.plan) + "</td><td>100</td></tr>" + p.slice().reverse().map(function (s) {
      return '<tr class="' + (s[3] || "") + '"><td><i style="background:' + s[0] + '"></i>' + s[1] + "</td><td>" + (s[3] ? "" : '<span class="eksi">−</span>') + saat(s[2]) + "</td><td>" + sayi(s[2] / top * 100, 1) + "</td></tr>";
    }).join("");
    $("#defter").innerHTML = "<thead><tr><th>" + L("Kalem", "Item") + "</th><th>" + L("Saat", "Hours") + "</th><th>%</th></tr></thead><tbody>" + satir + "</tbody>";
  }

  /* Duruş nedenleri */
  function nedenler(t) {
    var k = KODLAR.slice().sort(function (a, b) { return t.kod[b] - t.kod[a]; });
    var m = t.kod[k[0]] || 1, top = k.reduce(function (s, c) { return s + t.kod[c]; }, 0) || 1, kum = 0;
    $("#neden").innerHTML = "<thead><tr><th>" + L("Neden", "Reason") + "</th><th></th><th class=\"s\">" + L("Saat", "Hours") + "</th><th class=\"s\">" + L("Küm.", "Cum.") + "</th><th>" + L("Tür", "Type") + "</th><th>" + L("Sorumlu", "Owner") + "</th></tr></thead><tbody>" + k.map(function (c) {
      kum += t.kod[c];
      var pl = K.kod[c].grup === "Planlı";
      return '<tr><td class="ad">' + (dil() === "en" ? KOD_EN[c] : K.kod[c].ad) + '</td><td class="cubuk"><span><i style="width:' + (t.kod[c] / m * 100).toFixed(1) + "%;background:" + (pl ? "var(--planli)" : "var(--plansiz)") + '"></i></span></td><td class="s">' + saat(t.kod[c]) + '</td><td class="s">' + sayi(kum / top * 100) + '</td><td><span class="gr ' + (pl ? "planli" : "plansiz") + '">' + (pl ? L("PLANLI", "PLANNED") : L("PLANSIZ", "UNPLANNED")) + '</span></td><td class="bolum">' + SORUMLU[c][dil() === "en" ? 1 : 0] + "</td></tr>";
    }).join("") + "</tbody>";
  }

  /* Aylık eğilim: hat başına küçük çizgi */
  function trend() {
    var ay = aylar(durum.donem), o = durum.olcu;
    var seri = HAT.map(function (h) { var v = []; for (var m = 1; m <= 10; m++) { var t = topla([m], h, durum.vardiya); v.push(t.ppt ? t[o] : null); } return v; });
    var hep = [].concat.apply([], seri).filter(function (x) { return x !== null; });
    var lo = Math.min.apply(null, hep), hi = Math.max.apply(null, hep), pay = (hi - lo) * 0.12 || 0.01;
    lo -= pay; hi += pay;
    var W = 300, H = 46;
    var x = function (i) { return i * W / 9; }, y = function (v) { return H - (v - lo) / (hi - lo) * H; };
    $("#trend").innerHTML = HAT.map(function (h, j) {
      var v = seri[j], nok = [], son = null;
      v.forEach(function (a, i) { if (a !== null) { nok.push(x(i).toFixed(1) + "," + y(a).toFixed(1)); son = a; } });
      var sec = durum.hat === "tum" || durum.hat === h;
      var bolge = '<rect x="' + (x(ay[0] - 1) - 6) + '" y="-4" width="' + (x(ay[ay.length - 1] - 1) - x(ay[0] - 1) + 12) + '" height="' + (H + 8) + '" fill="rgba(242,183,5,.07)"/>';
      var renk = son === null ? "var(--yazi3)" : o === "OEE" ? ({ y: "var(--yesil)", s: "var(--sari)", k: "var(--kirmizi)" })[bant(son)] : "var(--yazi)";
      var noktalar = v.map(function (a, i) { return a === null ? "" : '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(a).toFixed(1) + '" r="2.2" fill="' + renk + '"><title>' + AY[dil()][i] + " · " + yuzde(a) + "</title></circle>"; }).join("");
      return '<div class="sp' + (sec ? "" : " soluk") + '" data-hat="' + h + '"><div class="sp-ad">' + h + "<small>" + HAT_AD[h][dil() === "en" ? 1 : 0] + '</small></div><svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true">' + bolge +
        '<polyline points="' + nok.join(" ") + '" fill="none" stroke="' + renk + '" stroke-width="1.6" vector-effect="non-scaling-stroke"/>' + noktalar + '</svg><div class="sp-son">' + (son === null ? "—" : sayi(son * 100, 1)) + "<small>" + L("Ekim", "Oct") + "</small></div></div>";
    }).join("") + '<div class="ay-ekseni"><span></span><div>' + AY[dil()].map(function (a) { return "<span>" + a + "</span>"; }).join("") + "</div><span></span></div>";
    $$(".sp").forEach(function (s) { s.addEventListener("click", function () { durum.hat = durum.hat === s.dataset.hat ? "tum" : s.dataset.hat; ciz(); }); });
  }

  /* İş emirleri */
  function emirler() {
    var b = K.bulgu;
    var e = [
      { no: "İE-26-117", p: 1, f: { donem: "yil", hat: "H3", vardiya: "tum", olcu: "Q" }, bolum: L("Kalite + Döküm", "Quality + Casting"), hat: "H3 · D1",
        b: L("Dökümde iki üründe hurda Mayıs'ta patladı", "Scrap on two castings jumped in May"),
        k: yuzde(b.dp_hurda_once) + " → " + yuzde(b.dp_hurda_sonra), ks: L("DP-301 / DP-303 hurda, Oca–Nis → May–Eki", "DP-301 / DP-303 scrap, Jan–Apr → May–Oct"),
        t: L("Aynı hatta diğer döküm ürünlerinde hurda " + yuzde(b.diger_hurda) + " düzeyinde: sorun hatta değil, bu iki ürünün kalıbında. <b>İade Analizi'ndeki \"ölçü dışı\" döküm iadeleri de aynı ay başlıyor;</b> hatalı parçaların bir kısmı müşteriye kadar gitmiş. Döküm OEE'si Ocak–Nisan " + yuzde(b.dokum_oee_once) + ", Mayıs–Ekim " + yuzde(b.dokum_oee_sonra) + ".",
          "Other castings on the same line stay at " + yuzde(b.diger_hurda) + ": the problem is the dies of these two products, not the line. <b>The \"out of tolerance\" casting returns in the Returns Analysis start the same month;</b> some defective parts reached customers. Casting OEE: " + yuzde(b.dokum_oee_once) + " in January–April, " + yuzde(b.dokum_oee_sonra) + " in May–October."),
        a: L("İki kalıbı ölçüme gönder; düzelene kadar her vardiya başında ilk parça onayı.", "Send both dies for measurement; until fixed, approve the first part at the start of every shift.") },
      { no: "İE-26-118", p: 2, f: { donem: "yil", hat: "H1", vardiya: "tum", olcu: "OEE" }, bolum: L("Üretim (H1 ustası)", "Production (H1 lead)"), hat: "H1 · P2",
        b: L("P2'de kalıp değişimi iki kat uzun", "Die changes on P2 take twice as long"),
        k: sayi(b.p2_kalip_dk) + " / " + sayi(b.p13_kalip_dk) + L(" dk", " min"), ks: L("ortalama kalıp değişimi, P2 / P1–P3", "average die change, P2 / P1–P3"),
        t: L("Planlı duruş sayıldığı için <b>OEE'de görünmüyor ama kapasiteyi yiyor</b>: ayda yaklaşık " + sayi(b.p2_fazla_saat_ay, 1) + " saat. Soğuk dövme, Üretim Planlama'da darboğaz çıkan hat; burada kazanılan her saat fasondan ve cumartesi mesaisinden kurtarılan saat. 4. Pres projesinde bu iyileştirme presi erteliyor.",
          "Because it counts as planned downtime, <b>it is invisible in OEE but eats capacity</b>: about " + sayi(b.p2_fazla_saat_ay, 1) + " hours a month. Cold forging is the bottleneck in the Production Planning project; every hour won here is an hour not bought from subcontractors or Saturday shifts. In the 4th Press project this improvement postpones the press."),
        a: L("P2'de SMED çalışması: P1 ekibinin yöntemini (kalıbı önceden hazırlama, standart bağlama) P2'ye taşı.", "SMED workshop on P2: copy the P1 crew's method (prepare the die in advance, standard clamping).") },
      { no: "İE-26-119", p: 2, f: { donem: "yil", hat: "H2", vardiya: "Akşam", olcu: "P" }, bolum: L("Vardiya amiri", "Shift supervisor"), hat: "H2 · L1–L2",
        b: L("Lazerde akşam vardiyası yavaş", "The evening shift on the lasers is slow"),
        k: yuzde(b.lazer_p_sabah, 0) + " → " + yuzde(b.lazer_p_aksam, 0), ks: L("performans, sabah → akşam", "performance, day → evening"),
        t: L("Arıza ve bekleme süreleri iki vardiyada benzer; fark hızda. Akşam vardiyası aynı makinede aynı sürede <b>" + yuzde(1 - b.lazer_p_aksam / b.lazer_p_sabah, 0) + " daha az parça</b> çıkarıyor. Kayda geçmeyen küçük duruşlar ve yavaş çalışma bunu açıklıyor. OEE sabah " + yuzde(b.lazer_oee_sabah) + ", akşam " + yuzde(b.lazer_oee_aksam) + ".",
          "Breakdowns and waiting are similar on both shifts; the gap is speed. On the same machines and in the same time the evening shift makes <b>" + yuzde(1 - b.lazer_p_aksam / b.lazer_p_sabah, 0) + " fewer parts</b>. Unrecorded micro-stops and slow running explain it. OEE: " + yuzde(b.lazer_oee_sabah) + " day, " + yuzde(b.lazer_oee_aksam) + " evening."),
        a: L("Akşam vardiyasında bir hafta mikro duruş kaydı tut; sebep ayarsa usta desteği, malzemeyse besleme saatini değiştir.", "Log micro-stops on the evening shift for a week; if it is setup, add a lead hand; if material, move the feeding time.") }
    ];
    $("#emirler").innerHTML = e.map(function (x, i) {
      return '<article class="emir"><div class="emir-meta"><span class="emir-no">' + x.no + '</span><span class="oncelik p' + x.p + '">' + L("ÖNCELİK ", "PRIORITY ") + x.p + "</span><dl><dt>" + L("Sorumlu", "Owner") + "</dt><dd>" + x.bolum + "</dd><dt>" + L("Yer", "Location") + "</dt><dd>" + x.hat + '</dd></dl></div><div class="emir-govde"><h3>' + x.b + '</h3><p class="kanit">' + x.k + "<small>" + x.ks + "</small></p><p>" + x.t + '</p><p class="aksiyon">' + x.a + '</p><button type="button" data-i="' + i + '">' + L("VERİYİ PANODA GÖSTER ↑", "SHOW IN THE BOARD ↑") + "</button></div></article>";
    }).join("");
    $$(".emir button").forEach(function (b) {
      b.addEventListener("click", function () {
        var f = e[+b.dataset.i].f;
        Object.keys(f).forEach(function (k) { durum[k] = f[k]; });
        ciz();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }

  function isaretle() {
    $$(".anah[data-f]").forEach(function (g) {
      Array.prototype.forEach.call(g.querySelectorAll("button"), function (b) {
        var on = b.dataset.v === String(durum[g.dataset.f]);
        b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1;
      });
    });
  }
  function ciz() {
    isaretle(); kapsam(); akis();
    var ay = aylar(durum.donem), o = onceki(durum.donem);
    var t = topla(ay, durum.hat, durum.vardiya);
    oeeBlok(t, o ? topla(o, durum.hat, durum.vardiya) : null);
    zaman(t); nedenler(t); trend();
  }
  $$(".anah[data-f]").forEach(function (g) {
    g.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      durum[g.dataset.f] = b.dataset.v; ciz();
    });
  });

  var dilB = $$(".dil button");
  function dilKoy(l) {
    d.setAttribute("data-lang", l); d.lang = l;
    document.title = l === "en" ? "Production Cockpit · Ali Berk Kırak" : "Üretim Kokpiti · Ali Berk Kırak";
    dilB.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.set === l)); });
    try { localStorage.setItem("lang", l); } catch (e) {}
    ciz(); emirler();
  }
  dilB.forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.set !== dil()) dilKoy(b.dataset.set); }); });
  dilKoy(dil());
})();
