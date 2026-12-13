/* 4. pres yatırım kararı: yatirim.py'deki modelin aynısı (window.YATIRIM girdileriyle) ve komite notunun çizimi. */
(function () {
  "use strict";
  var Y = window.YATIRIM;
  if (!Y) return;
  var d = document.documentElement, G = Y.g, P = Y.p;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var dil = function () { return d.getAttribute("data-lang") === "en" ? "en" : "tr"; };
  var L = function (tr, en) { return dil() === "en" ? en : tr; };
  var VARSAYILAN = { buyume: Math.round(G.buyume * 100), fiyat: P.presFiyat / 1e6, wacc: 34 };
  var durum = { secili: null };
  var EK_SAAT = 3 * P.kapMakine * (P.verimOee / P.oee - 1) + P.verimSaat * P.verimOee / P.oee;

  function sayi(x, k) { return x.toLocaleString(dil() === "en" ? "en-US" : "tr-TR", { minimumFractionDigits: k || 0, maximumFractionDigits: k || 0 }); }
  function yuzde(x, k) { var s = sayi(x * 100, k || 0); return dil() === "en" ? s + "%" : "%" + s; }
  function milyon(x, k) { var s = sayi(x / 1e6, k === undefined ? 1 : k); return dil() === "en" ? "₺" + s + "M" : s + " M₺"; }
  function yilEk(y) { return y + ["'da", "'de", "'de", "'te", "'te", "'te", "'da", "'de", "'de", "'da"][y % 10]; }

  /* Model: yatirim.py model() ile birebir */
  function model(g, fiyat, wacc, alim, verim) {
    var oeeKat = verim ? P.verimOee / P.oee : 1, bd = 0, tablo = [];
    if (verim) bd += P.verimMaliyet;
    if (alim !== null) bd += fiyat * Math.pow(1 + P.enflasyon, alim) / Math.pow(1 + wacc, alim);
    for (var y = 1; y <= P.yil; y++) {
      var talep = G.talep2026 * Math.pow(1 + g, y);
      var makine = 3 + (alim !== null && y > alim ? 1 : 0);
      var kap = makine * P.kapMakine * oeeKat + (verim ? P.verimSaat * oeeKat : 0);
      var fazla = Math.max(0, talep - P.esik * kap);
      var fason = Math.min(fazla, P.fasonTavan), kayip = fazla - fason;
      var enf = Math.pow(1 + P.enflasyon, y);
      var maliyet = (fason * P.fasonPrim + kayip * G.marjSaat) * enf, amort = 0;
      if (alim !== null && y > alim) {
        var alis = fiyat * Math.pow(1 + P.enflasyon, alim);
        maliyet += alis * P.bakim * Math.pow(1 + P.enflasyon, y - alim - 1);
        amort = y - alim <= P.omur ? alis / P.omur : 0;
      }
      var nakit = maliyet * (1 - P.vergi) - amort * P.vergi;
      if (alim !== null && y === P.yil) {
        var a2 = fiyat * Math.pow(1 + P.enflasyon, alim), yas = P.yil - alim;
        var piyasa = a2 * Math.pow(1 + P.enflasyon, yas) * Math.max(0, 1 - yas / P.ekoOmur);
        var defter = a2 * Math.max(0, P.omur - yas) / P.omur;
        nakit -= piyasa - (piyasa - defter) * P.vergi;
      }
      if (verim && y === 1) nakit -= P.verimMaliyet * P.vergi;
      bd += nakit / Math.pow(1 + wacc, y);
      tablo.push({ yil: 2026 + y, talep: talep, kap: kap, ic: Math.min(talep, P.esik * kap), fason: fason, kayip: kayip });
    }
    return { bd: bd, tablo: tablo, alim: alim, verim: verim };
  }
  function secenekler(g, fiyat, wacc) {
    var A = model(g, fiyat, wacc, null, false), B = model(g, fiyat, wacc, 0, false), C = A, D = model(g, fiyat, wacc, null, true);
    for (var k = 0; k < 6; k++) {
      var c = model(g, fiyat, wacc, k, false); if (c.bd < C.bd) C = c;
      var v = model(g, fiyat, wacc, k, true); if (v.bd < D.bd) D = v;
    }
    return { A: A, B: B, C: C, D: D };
  }
  window.YATIRIM_MODEL = secenekler;   // kontrol için: yatirim.py çıktısıyla karşılaştırılabilir

  function oku() { return { g: +$("#buyume").value / 100, fiyat: +$("#fiyat").value * 1e6, wacc: +$("#wacc").value / 100 }; }
  function esikBuyume(fiyat, wacc, kosul) {
    var lo = 0, hi = 0.4;
    if (!kosul(secenekler(hi, fiyat, wacc))) return null;
    if (kosul(secenekler(lo, fiyat, wacc))) return 0;
    for (var i = 0; i < 24; i++) { var m = (lo + hi) / 2; if (kosul(secenekler(m, fiyat, wacc))) hi = m; else lo = m; }
    return hi;
  }
  function esikFiyat(g, wacc) {
    var lo = 0.5e6, hi = 30e6;
    var ok = function (f) { var s = secenekler(g, f, wacc); return s.B.bd < s.A.bd; };
    if (!ok(lo)) return null;
    if (ok(hi)) return hi;
    for (var i = 0; i < 24; i++) { var m = (lo + hi) / 2; if (ok(m)) lo = m; else hi = m; }
    return lo;
  }
  function toplam(o, alan) { return o.tablo.reduce(function (t, r) { return t + r[alan]; }, 0); }
  function alimMetni(o) { return o.alim === null ? L("yok", "none") : L("Ocak ", "Jan ") + (2027 + o.alim); }

  function goster() {
    var v = oku();
    $("#buyumeD").textContent = yuzde(v.g);
    $("#fiyatD").textContent = milyon(v.fiyat, 1);
    $("#waccD").textContent = yuzde(v.wacc);
    [["#buyume", 0, 20], ["#fiyat", 4, 12], ["#wacc", 25, 45]].forEach(function (x) {
      var e = $(x[0]); e.style.setProperty("--dolu", ((+e.value - x[1]) / (x[2] - x[1]) * 100) + "%");
    });
    var S = secenekler(v.g, v.fiyat, v.wacc);
    var liste = [
      { h: "A", ad: L("Hiç alma", "Never buy"), alt: L("Fazlası fasona; fasoncu dolunca satış kaçar", "Excess to subcontractors; lost sales once they are full"), o: S.A },
      { h: "B", ad: L("Şimdi al", "Buy now"), alt: L("4. pres Ocak 2027'de devrede", "Fourth press running from January 2027"), o: S.B },
      { h: "C", ad: L("En iyi yılda al", "Buy in the best year"), alt: S.C.alim === null ? L("Hiçbir alım yılı kazandırmıyor", "No purchase year pays off") : L("Alım yılı 2027–2032 arasında en ucuzu", "Cheapest purchase year in 2027–2032"), o: S.C },
      { h: "D", ad: L("Önce verimlilik", "Efficiency first"), alt: L("P2'de SMED, OEE %78; pres gerekirse en iyi yılda", "SMED on P2, 78% OEE; press in the best year if needed"), o: S.D }
    ];
    var enIyi = liste.reduce(function (a, b) { return b.o.bd < a.o.bd - 1 ? b : a; });
    if (!durum.secili) durum.secili = enIyi.h;
    var maks = Math.max.apply(null, liste.map(function (s) { return s.o.bd; }));

    /* Karşılaştırma matrisi */
    $("#matris").innerHTML = "<thead><tr><th></th><th>" + L("Yol", "Path") + "</th><th>" + L("Pres alımı", "Press bought") + "</th><th>" + L("Fason, saat", "Subcontracted, h") + "</th><th>" + L("Kaçan satış, saat", "Lost sales, h") + "</th><th>" + L("8 yıllık maliyet<br>bugünkü değer", "8-year cost<br>present value") + "</th><th>" + L("Öneriye göre", "vs recommendation") + "</th></tr></thead><tbody>" +
      liste.map(function (s) {
        var f = s.o.bd - enIyi.o.bd;
        return '<tr tabindex="0" data-s="' + s.h + '" class="' + (s === enIyi ? "enIyi " : "") + (durum.secili === s.h ? "secili" : "") + '"><td class="harf">' + s.h + '</td><td class="yol"><b>' + s.ad + "</b><span>" + s.alt + "</span></td><td>" + alimMetni(s.o) + "</td><td>" + sayi(toplam(s.o, "fason")) + "</td><td>" + sayi(toplam(s.o, "kayip")) + '</td><td class="tutar">' + milyon(s.o.bd, 2) + '<span class="cubuk"><i style="width:' + (s.o.bd / maks * 100).toFixed(1) + '%"></i></span></td><td class="fark">' + (s === enIyi ? L("öneri", "recommended") : "+" + milyon(f, 2)) + "</td></tr>";
      }).join("") + "</tbody>";
    $$(".matris tbody tr").forEach(function (tr) {
      var sec = function () { durum.secili = tr.dataset.s; goster(); };
      tr.addEventListener("click", sec);
      tr.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sec(); } });
    });

    /* Öneri */
    var b = enIyi.o, kayipA = toplam(S.A, "kayip");
    $("#oneriB").textContent = enIyi.h === "A" ? L("Pres alınmasın; fason yetiyor.", "Do not buy; subcontracting is enough.")
      : enIyi.h === "D" && b.alim === null ? L("Pres alınmasın; önce verimlilik artırılsın.", "Do not buy; raise efficiency first.")
      : enIyi.h === "D" ? L("Şimdi değil. Önce verimlilik, pres " + yilEk(2027 + b.alim) + ".", "Not now. Efficiency first, the press in " + (2027 + b.alim) + ".")
      : b.alim === 0 ? L("Pres şimdi alınsın.", "Buy the press now.")
      : L("Pres " + (2027 + b.alim) + " başında alınsın.", "Buy the press at the start of " + (2027 + b.alim) + ".");
    var m = "";
    if (kayipA > 0) m += L("Hiçbir şey yapılmazsa sekiz yılda <b>" + sayi(kayipA) + " saatlik satış</b> kaçıyor: fasoncu da dolu. ", "If nothing is done, <b>" + sayi(kayipA) + " hours of sales</b> are lost over eight years: the subcontractor is full too. ");
    m += enIyi.h === "B" ? L("Presi şimdi almak, hiç almamaktan <b>" + milyon(S.A.bd - b.bd) + "</b> ucuz.", "Buying now is <b>" + milyon(S.A.bd - b.bd) + "</b> cheaper than never buying.")
      : L("Önerilen yol presi şimdi almaktan <b>" + milyon(S.B.bd - b.bd) + "</b>" + (enIyi.h !== "A" ? ", hiç almamaktan <b>" + milyon(S.A.bd - b.bd) + "</b>" : "") + " ucuz (bugünkü değerle).",
          "The recommended path is <b>" + milyon(S.B.bd - b.bd) + "</b> cheaper than buying now" + (enIyi.h !== "A" ? " and <b>" + milyon(S.A.bd - b.bd) + "</b> cheaper than never buying" : "") + " (present value).");
    if (enIyi.h === "D") m += L(" 450 bin ₺'lik verimlilik çalışması yılda yaklaşık " + sayi(Math.round(EK_SAAT / 10) * 10) + " saat kapasite açıyor" + (b.alim === null ? " ve presi gereksiz kılıyor." : "; pres ertelendikçe para " + yuzde(v.wacc) + " maliyetli sermaye olarak kasada kalıyor."),
      " The ₺450k efficiency work frees about " + sayi(Math.round(EK_SAAT / 10) * 10) + " hours of capacity a year" + (b.alim === null ? " and makes the press unnecessary." : "; every year of delay keeps cash that costs " + yuzde(v.wacc) + " in the bank."));
    var yetmez = b.alim === null ? null : b.tablo.filter(function (r) { return r.kayip > 0 && r.yil >= 2027 + b.alim; })[0];
    if (yetmez) m += L(" Bu büyüme sürerse dört pres de " + yilEk(yetmez.yil) + " yetmiyor; ikinci pres o yıldan önce komiteye yeniden gelmeli.", " If this growth continues, four presses fall short too in " + yetmez.yil + "; a second press must come back to the committee before then.");
    $("#oneriM").innerHTML = m;

    var sec = liste.filter(function (s) { return s.h === durum.secili; })[0];
    $("#grafikB").textContent = L("Kapasite ve talep · ", "Capacity and demand · ") + sec.h + " " + sec.ad + (sec.o.alim !== null ? L(", pres ", ", press ") + (2027 + sec.o.alim) : "");
    grafik(sec.o);
    kesisim(v);
    esikler(v);
  }

  function svgBas(el, W, H) { return '<svg viewBox="0 0 ' + W + " " + H + '" role="img">'; }

  /* Kapasite ve talep */
  function grafik(o) {
    var el = $("#grafik"), W = Math.max(300, Math.round(el.clientWidth || 640)), H = 270, SOL = 46, SAG = 70, UST = 18, ALT = 26;
    var max = 0;
    o.tablo.forEach(function (r) { max = Math.max(max, r.talep, r.kap); });
    max = Math.ceil(max / 4000) * 4000;
    var bw = (W - SOL - SAG) / o.tablo.length;
    var y = function (v) { return UST + (1 - v / max) * (H - UST - ALT); };
    var s = svgBas(el, W, H);
    for (var v = 0; v <= max; v += max / 4) s += '<line class="izg" x1="' + SOL + '" x2="' + (W - SAG) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (SOL - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + sayi(v) + "</text>";
    var kapYol = "";
    o.tablo.forEach(function (r, i) {
      var x = SOL + i * bw + bw * 0.16, w = bw * 0.68, alt = r.ic;
      s += '<rect x="' + x + '" y="' + y(r.ic) + '" width="' + w + '" height="' + (y(0) - y(r.ic)) + '" fill="var(--ic)"/>';
      if (r.fason > 0) s += '<rect x="' + x + '" y="' + y(alt + r.fason) + '" width="' + w + '" height="' + (y(alt) - y(alt + r.fason)) + '" fill="var(--fason)"/>';
      alt += r.fason;
      if (r.kayip > 0) s += '<rect x="' + x + '" y="' + y(alt + r.kayip) + '" width="' + w + '" height="' + (y(alt) - y(alt + r.kayip)) + '" fill="var(--kayip)"/>';
      kapYol += (i ? "L" : "M") + (SOL + i * bw) + " " + y(r.kap) + " L" + (SOL + (i + 1) * bw) + " " + y(r.kap);
      s += '<text x="' + (SOL + i * bw + bw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + r.yil + "</text>";
      if (o.alim !== null && i === o.alim) s += '<text class="etiket bordo" x="' + (SOL + i * bw + 4) + '" y="' + (y(r.kap) - 8) + '">' + L("4. pres", "4th press") + "</text>";
    });
    var son = o.tablo[o.tablo.length - 1];
    s += '<path d="' + kapYol + '" fill="none" stroke="var(--murekkep)" stroke-width="2"/><line class="eksen" x1="' + SOL + '" x2="' + (W - SAG) + '" y1="' + y(0) + '" y2="' + y(0) + '"/>';
    s += '<text class="etiket" x="' + (W - SAG + 6) + '" y="' + (y(son.kap) + 4) + '">' + L("kapasite", "capacity") + "</text>";
    if (son.kayip > 0) s += '<text class="etiket" x="' + (W - SAG + 6) + '" y="' + (y(son.talep) + 4) + '" style="fill:var(--kayip)">' + L("talep", "demand") + "</text>";
    el.innerHTML = s + "</svg>";
  }

  /* Büyüme hızına göre: B ve D'nin "hiç alma"ya göre farkı (eksi = daha ucuz) */
  function kesisim(v) {
    var el = $("#kesisim"), W = Math.max(300, Math.round(el.clientWidth || 640)), H = 280, SOL = 52, SAG = 120, UST = 22, ALT = 30;
    var gs = [], B = [], D = [];
    for (var g = 0; g <= 20; g += 1) { var s = secenekler(g / 100, v.fiyat, v.wacc); gs.push(g); B.push((s.B.bd - s.A.bd) / 1e6); D.push((s.D.bd - s.A.bd) / 1e6); }
    var hep = B.concat(D, [0]);
    var lo = Math.floor(Math.min.apply(null, hep)), hi = Math.ceil(Math.max.apply(null, hep));
    var adim = (hi - lo) > 8 ? 2 : 1;
    lo = Math.floor(lo / adim) * adim; hi = Math.ceil(hi / adim) * adim;
    var x = function (g) { return SOL + g / 20 * (W - SOL - SAG); }, y = function (m) { return UST + (hi - m) / (hi - lo) * (H - UST - ALT); };
    var svg = svgBas(el, W, H);
    svg += '<rect x="' + SOL + '" y="' + y(0) + '" width="' + (W - SOL - SAG) + '" height="' + (y(lo) - y(0)) + '" fill="rgba(140,42,30,.05)"/>';
    for (var m = lo; m <= hi; m += adim) svg += '<line class="izg" x1="' + SOL + '" x2="' + (W - SAG) + '" y1="' + y(m) + '" y2="' + y(m) + '"/><text x="' + (SOL - 8) + '" y="' + (y(m) + 4) + '" text-anchor="end">' + (m > 0 ? "+" : m < 0 ? "−" : "") + sayi(Math.abs(m)) + "</text>";
    svg += '<text x="' + SOL + '" y="' + (UST - 8) + '">' + L("M₺, hiç almamaya göre", "₺M vs never buying") + "</text>";
    [0, 5, 10, 15, 20].forEach(function (g) { svg += '<text x="' + x(g) + '" y="' + (H - 8) + '" text-anchor="middle">' + yuzde(g / 100) + "</text>"; });
    svg += '<line x1="' + SOL + '" x2="' + (W - SAG) + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="var(--gri2)" stroke-width="1.4" stroke-dasharray="5 4"/><text class="etiket" x="' + (W - SAG + 8) + '" y="' + (y(0) + 4) + '" style="fill:var(--gri)">' + L("A hiç alma", "A never buy") + "</text>";
    svg += '<text class="not" x="' + (W - SAG - 6) + '" y="' + (y(lo) - 8) + '" text-anchor="end">' + L("çizginin altı: hiç almamaktan ucuz", "below the line: cheaper than never buying") + "</text>";
    var cizgi = function (seri, renk, ad, kalin) {
      var p = seri.map(function (b, i) { return (i ? "L" : "M") + x(gs[i]).toFixed(1) + " " + y(b).toFixed(1); }).join(" ");
      return '<path d="' + p + '" fill="none" stroke="' + renk + '" stroke-width="' + kalin + '"/>';
    };
    svg += cizgi(B, "var(--murekkep)", "", 1.8) + cizgi(D, "var(--bordo)", "", 2.6);
    var yb = y(B[20]), yd = y(D[20]);
    if (Math.abs(yb - yd) < 16) { if (yb < yd) { yb -= 8; yd += 8; } else { yb += 8; yd -= 8; } }
    svg += '<text class="etiket" x="' + (W - SAG + 8) + '" y="' + (yb + 4) + '">' + L("B şimdi al", "B buy now") + '</text><text class="etiket bordo" x="' + (W - SAG + 8) + '" y="' + (yd + 4) + '">' + L("D verimlilik", "D efficiency") + "</text>";
    var gx = x(v.g * 100);
    svg += '<line x1="' + gx + '" x2="' + gx + '" y1="' + UST + '" y2="' + (H - ALT) + '" stroke="var(--murekkep)" stroke-width="1"/><text class="not" x="' + (gx + 6) + '" y="' + (UST + 12) + '">' + L("varsayım ", "assumed ") + yuzde(v.g) + "</text>";
    el.innerHTML = svg + "</svg>";
  }

  function esikler(v) {
    var li = [];
    var gB = esikBuyume(v.fiyat, v.wacc, function (s) { return s.B.bd < s.A.bd; });
    li.push(gB === null ? L("Bu fiyat ve sermaye maliyetiyle presi şimdi almak, %40 büyümede bile hiç almamaktan pahalı.", "At this price and cost of capital, buying now is worse than never buying even at 40% growth.")
      : L("Presi <b>şimdi almak</b> ancak yıllık büyüme <b>" + yuzde(gB, 1) + "</b> düzeyini geçerse hiç almamaktan ucuz.", "<b>Buying now</b> beats never buying only if annual growth exceeds <b>" + yuzde(gB, 1) + "</b>."));
    var gD = esikBuyume(v.fiyat, v.wacc, function (s) { return s.D.alim !== null; });
    li.push(gD === null ? L("Verimlilik çalışmasından sonra pres, %40 büyümeye kadar gerekmiyor.", "After the efficiency work, no press is needed below 40% growth.")
      : L("Verimlilik çalışmasından sonra pres ancak büyüme <b>" + yuzde(gD, 1) + "</b> düzeyini geçince gerekli oluyor.", "After the efficiency work, a press is only needed once growth exceeds <b>" + yuzde(gD, 1) + "</b>."));
    var f = esikFiyat(v.g, v.wacc);
    li.push(f === null ? L("Bu büyümede pres neredeyse bedava olsa bile şimdi almak hiç almamaktan pahalı: bakım ve boş kapasite.", "At this growth, buying now loses to never buying even if the press were nearly free: maintenance and idle capacity.")
      : f >= 30e6 ? L("Bu büyümede pres 30 M₺ olsa bile şimdi almak hiç almamaktan ucuz.", "At this growth, buying now beats never buying even at ₺30M.")
      : L("Bu büyümede şimdi almak, pres fiyatı <b>" + milyon(f) + "</b> altındaysa hiç almamaktan ucuz.", "At this growth, buying now beats never buying if the press costs less than <b>" + milyon(f) + "</b>."));
    li.push(L("Model kaçan satışı yalnız katkı payıyla ölçüyor; giden müşterinin sonraki yıllardaki siparişleri hesapta yok. Bu, kararı <b>presten yana</b> çevirebilecek en büyük eksik.", "The model costs lost sales at contribution margin only; future orders from customers who leave are not counted. This is the biggest omission and it would tilt the decision <b>towards the press</b>."));
    $("#esik").innerHTML = li.map(function (x) { return "<li>" + x + "</li>"; }).join("");
  }

  ["#buyume", "#fiyat", "#wacc"].forEach(function (s) { $(s).addEventListener("input", function () { durum.secili = null; goster(); }); });
  $("#sifirla").addEventListener("click", function () {
    $("#buyume").value = VARSAYILAN.buyume; $("#fiyat").value = VARSAYILAN.fiyat; $("#wacc").value = VARSAYILAN.wacc; durum.secili = null; goster();
  });
  var zam, gen = 0;
  window.addEventListener("resize", function () { clearTimeout(zam); zam = setTimeout(function () { var w = $("#grafik").clientWidth; if (Math.abs(w - gen) > 4) { gen = w; goster(); } }, 150); });

  var dilB = $$(".dil button");
  function dilKoy(l) {
    d.setAttribute("data-lang", l); d.lang = l;
    document.title = l === "en" ? "4th Press Investment Decision · Ali Berk Kırak" : "4. Pres Yatırım Kararı · Ali Berk Kırak";
    dilB.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.set === l)); });
    try { localStorage.setItem("lang", l); } catch (e) {}
    goster();
  }
  dilB.forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.set !== dil()) dilKoy(b.dataset.set); }); });
  $("#buyume").value = VARSAYILAN.buyume;
  dilKoy(dil());
})();
