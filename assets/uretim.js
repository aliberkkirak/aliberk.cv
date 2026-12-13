/* Üretim planı simülatörü. Veri: window.URETIM (assets/uretim-veri.js), 56 senaryo Python'da önceden çözüldü.
   Anahtar: "talep|yontem|pres|bakim" (ör. "10|opt|1|ara"). */
(function () {
  "use strict";
  var V = window.URETIM, d = document.documentElement;
  if (!V) return;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var dil = function () { return d.getAttribute("data-lang") === "en" ? "en" : "tr"; };
  var NS = "http://www.w3.org/2000/svg";
  var HAT_EN = { H1: "Cold forging and threading", H2: "Laser cutting and press brake", H3: "Casting and machining", H4: "Profile cutting and galvanising" };
  var HAT_KISA = { tr: { H1: "soğuk dövme", H2: "lazer ve abkant", H3: "döküm", H4: "profil" },
                   en: { H1: "cold forging", H2: "laser and press brake", H3: "casting", H4: "profile" } };
  var durum = { talep: 0, yontem: "opt", pres: 0, bakim: "ara" };

  /* Biçim */
  function sayi(v) { return Math.round(v).toLocaleString(dil() === "en" ? "en-US" : "tr-TR"); }
  function tl(v) {
    var b = v / 1000;
    if (dil() === "en") return "₺" + (b >= 1000 ? (b / 1000).toFixed(2) + "m" : Math.round(b) + "k");
    return b >= 1000 ? (b / 1000).toFixed(2).replace(".", ",") + " milyon ₺" : sayi(b) + " bin ₺";
  }
  function yuzde(v) { return dil() === "en" ? Math.round(v) + "%" : "%" + Math.round(v); }
  function adet(v) { return sayi(v) + (dil() === "en" ? (Math.round(v) === 1 ? " unit" : " units") : " adet"); }
  function hatAd(h) { return dil() === "en" ? HAT_EN[h] : V.hatlar[h]; }
  function sen(o) {
    var k = [o.talep, o.yontem, o.pres, o.bakim].join("|");
    return V.senaryo[k];
  }
  function ile(degis) { var o = {}; for (var k in durum) o[k] = durum[k]; for (var k2 in degis) o[k2] = degis[k2]; return o; }

  /* Ölçek: her hat için bütün senaryoların en büyüğü (ayar değişince eksen oynamasın) */
  var ust = {};
  Object.keys(V.hatlar).forEach(function (h) {
    var m = 0;
    Object.keys(V.senaryo).forEach(function (k) {
      var x = V.senaryo[k].hat[h];
      x.talep.forEach(function (t, i) { m = Math.max(m, t, x.uretim[i] + x.fasonSaat[i], x.kapasite[i]); });
    });
    ust[h] = m * 1.06;
  });

  /* Grafikler: bir kez kurulur, sonra yalnız öznitelikler değişir */
  var W = 340, HH = 156, SOL = 26, ALT = 18, UST = 14, N = V.haftalar.length;
  var adim = (W - SOL - 4) / N, gen = adim * 0.68;
  function el(ad, oz, ana) { var e = document.createElementNS(NS, ad); for (var k in oz) e.setAttribute(k, oz[k]); if (ana) ana.appendChild(e); return e; }
  var cizim = {};
  var kap = $("#hatlar");
  Object.keys(V.hatlar).forEach(function (h) {
    var kart = document.createElement("article");
    kart.className = "hat";
    kart.innerHTML = '<div class="hat-ust"><p class="hat-ad"><small>' + h + '</small><span class="ad"></span></p><p class="hat-dol"></p></div><div class="hat-rozet"></div>';
    kap.appendChild(kart);
    var svg = el("svg", { viewBox: "0 0 " + W + " " + HH, role: "img" }, kart);
    var y = function (v) { return UST + (HH - UST - ALT) * (1 - v / ust[h]); };
    var izgara = [0.5, 1].map(function (o) {
      var v = Math.round(ust[h] * o / 10) * 10;
      el("line", { x1: SOL, x2: W, y1: y(v), y2: y(v), stroke: "rgba(150,175,230,.10)" }, svg);
      var t = el("text", { x: SOL - 4, y: y(v) + 3, "text-anchor": "end" }, svg); t.textContent = v;
      return v;
    });
    el("line", { x1: SOL, x2: W, y1: y(0), y2: y(0), stroke: "rgba(150,175,230,.25)" }, svg);
    var c = { kart: kart, svg: svg, y: y, a: [], o: [], f: [], k: [], b: [] };
    for (var i = 0; i < N; i++) {
      var x = SOL + i * adim + (adim - gen) / 2;
      c.a.push(el("rect", { x: x, width: gen, y: y(0), height: 0, rx: 1.5, fill: "var(--uret)" }, svg));
      c.o.push(el("rect", { x: x, width: gen, y: y(0), height: 0, rx: 1.5, fill: "var(--one)" }, svg));
      c.f.push(el("rect", { x: x, width: gen, y: y(0), height: 0, rx: 1.5, fill: "var(--fasonR)" }, svg));
      c.k.push(el("line", { x1: x - 2, x2: x + gen + 2, y1: y(0), y2: y(0), stroke: "#fff", "stroke-width": 1.6, "stroke-linecap": "round" }, svg));
      var b = el("text", { x: x + gen / 2, y: y(ust[h] * 0.45), "text-anchor": "middle", fill: "var(--yazi2)", style: "font-size:9px;font-weight:650" }, svg);
      c.b.push(b);
      if (i % 2 === 0) { var t = el("text", { x: x + gen / 2, y: HH - 4, "text-anchor": "middle" }, svg); t.textContent = V.haftalar[i]; }
    }
    c.cizgi = el("polyline", { fill: "none", stroke: "var(--talep)", "stroke-width": 2, "stroke-linejoin": "round" }, svg);
    c.nokta = [];
    for (var j = 0; j < N; j++) c.nokta.push(el("circle", { r: 2.4, fill: "var(--talep)" }, svg));
    cizim[h] = c;
  });

  function grafik(h, x) {
    var c = cizim[h], y = c.y, noktalar = [];
    for (var i = 0; i < N; i++) {
      var u = x.uretim[i], t = x.talep[i], f = x.fasonSaat[i];
      var a = Math.min(u, t), o = Math.max(0, u - t);
      c.a[i].setAttribute("y", y(a)); c.a[i].setAttribute("height", y(0) - y(a));
      c.o[i].setAttribute("y", y(a + o)); c.o[i].setAttribute("height", y(a) - y(a + o));
      c.f[i].setAttribute("y", y(u + f)); c.f[i].setAttribute("height", y(u) - y(u + f));
      var kp = x.kapasite[i];
      c.k[i].setAttribute("y1", y(kp)); c.k[i].setAttribute("y2", y(kp));
      c.k[i].style.opacity = kp > 0 ? 1 : 0;
      c.b[i].textContent = kp > 0 ? "" : (dil() === "en" ? "maint." : "bakım");
      var cx = +c.a[i].getAttribute("x") + gen / 2;
      noktalar.push(cx + "," + y(t));
      c.nokta[i].setAttribute("cx", cx); c.nokta[i].setAttribute("cy", y(t));
    }
    c.cizgi.setAttribute("points", noktalar.join(" "));
    c.svg.setAttribute("aria-label", hatAd(h) + ": " + (dil() === "en" ? "weekly hours" : "haftalık saat"));
    c.kart.querySelector(".ad").textContent = hatAd(h);
    var dol = c.kart.querySelector(".hat-dol");
    dol.textContent = (dil() === "en" ? "load " : "doluluk ") + yuzde(x.doluluk * 100);
    dol.className = "hat-dol" + (x.doluluk > 0.95 ? " sik" : "");
    var r = [];
    var mesaiHafta = x.mesai.filter(function (m) { return m > 0.5; }).length;
    if (mesaiHafta) r.push('<span class="rozet">' + mesaiHafta + (dil() === "en" ? " Saturday shift" + (mesaiHafta > 1 ? "s" : "") : " Cumartesi mesaisi") + "</span>");
    if (x.fason > 0) r.push('<span class="rozet f">' + adet(x.fason) + (dil() === "en" ? " subcontracted" : " fason") + "</span>");
    if (x.gecikme > 0) r.push('<span class="rozet g">' + adet(x.gecikme) + (dil() === "en" ? " late" : " gecikme") + "</span>");
    if (!r.length) r.push('<span class="rozet i">' + (dil() === "en" ? "Covered in-house" : "Kendi kapasitesiyle karşılanıyor") + "</span>");
    c.kart.querySelector(".hat-rozet").innerHTML = r.join("");
  }

  /* Yönetici okuması */
  function yorum(s) {
    var en = dil() === "en", K = HAT_KISA[dil()], parca = [];
    var opt = sen(ile({ yontem: "opt" })), kural = sen(ile({ yontem: "kural" }));
    var fasonHat = Object.keys(s.hat).filter(function (h) { return s.hat[h].fason > 0; });
    var tepe = { h: "H1", i: 0, r: 0 };
    Object.keys(s.hat).forEach(function (h) {
      var x = s.hat[h];
      x.talep.forEach(function (t, i) { if (x.kapasite[i] > 0 && t / x.kapasite[i] > tepe.r) tepe = { h: h, i: i, r: t / x.kapasite[i] }; });
    });
    if (durum.yontem === "kural") {
      var dus = 100 * (1 - opt.maliyet / kural.maliyet);
      parca.push(en
        ? "Chasing demand week by week costs <b>" + tl(s.maliyet) + "</b> extra" + (s.fason ? ", with " + adet(s.fason) + " subcontracted" : "") + ". Under the same conditions the optimised plan costs " + tl(opt.maliyet) + " (<b>" + Math.round(dus) + "% less</b>)" + (opt.fason < s.fason ? " by building ahead in quieter weeks." : ".")
        : "Talebi haftası haftasına kovalamak <b>" + tl(s.maliyet) + "</b> ek maliyet çıkarıyor" + (s.fason ? ", " + adet(s.fason) + " fasona gidiyor" : "") + ". Aynı koşulda optimize plan " + tl(opt.maliyet) + " (<b>%" + Math.round(dus) + " daha az</b>)" + (opt.fason < s.fason ? ": boş haftalarda öne çekerek." : "."));
    } else if (!s.fason) {
      parca.push(en
        ? "<b>No subcontracting needed.</b> The tightest point is " + K[tepe.h] + " in the week of " + V.haftalar[tepe.i] + ", where demand is " + yuzde(tepe.r * 100) + " of capacity; building ahead in the quieter weeks before it covers the peak."
        : "<b>Fasona gerek yok.</b> En sıkışık nokta " + V.haftalar[tepe.i] + " haftasında " + K[tepe.h] + (tepe.r > 1 ? ": talep kapasiteyi " + yuzde((tepe.r - 1) * 100) + " aşıyor." : ".") + " Ondan önceki boş haftalarda öne çekmek tepeyi karşılıyor.");
    } else {
      var liste = fasonHat.map(function (h) { return en ? K[h] + " (" + adet(s.hat[h].fason) + ")" : K[h] + " " + adet(s.hat[h].fason); }).join(", ");
      parca.push(en
        ? "Building ahead is no longer enough: subcontracting needed for <b>" + liste + "</b>."
        : "Öne çekmek artık yetmiyor: <b>" + liste + "</b> fasona gidiyor.");
    }
    if (s.gecikme > 0) {
      parca.push(en
        ? "<b>" + adet(s.gecikme) + " are delivered late</b>: the line goes into the maintenance week without stock and subcontractors cannot cover it."
        : "<b>" + adet(s.gecikme) + " teslimat gecikiyor</b>: hat bakım haftasına stoksuz giriyor, fasoncu da yetmiyor.");
    }
    if (durum.pres) {
      var presYok = sen(ile({ pres: 0 }));
      var fark = presYok.maliyet - s.maliyet;
      parca.push(en
        ? "The 4th press lowers cold forging load (" + yuzde(presYok.hat.H1.doluluk * 100) + " → " + yuzde(s.hat.H1.doluluk * 100) + ") and saves " + tl(fark) + " in 13 weeks; the press itself is not in this cost, so this is the input for the investment decision."
        : "4. pres soğuk dövmenin doluluğunu düşürüyor (" + yuzde(presYok.hat.H1.doluluk * 100) + " → " + yuzde(s.hat.H1.doluluk * 100) + ") ve 13 haftada " + tl(fark) + " tasarruf ettiriyor. Presin kendi bedeli bu hesapta yok; yatırım kararının girdisi bu.");
    } else if (s.hat.H1.fason > 0 && durum.yontem === "opt") {
      parca.push(en ? "Cold forging needs permanent capacity: try the 4th press." : "Soğuk dövme için kalıcı kapasite konuşulmalı: 4. presi açıp deneyin.");
    }
    if (durum.bakim === "oca") {
      var ara = sen(ile({ bakim: "ara" })), f2 = ara.maliyet - s.maliyet;
      parca.push(en
        ? "Moving maintenance to January " + (f2 >= 0 ? "saves " + tl(f2) : "adds " + tl(-f2)) + " versus December."
        : "Bakımı Ocak'a almak Aralık'a göre " + (f2 >= 0 ? tl(f2) + " tasarruf ettiriyor." : tl(-f2) + " daha pahalı."));
    }
    $("#yorum").innerHTML = parca.join(" ");
  }

  function goster() {
    var s = sen(durum);
    var opt = sen(ile({ yontem: "opt" })), kural = sen(ile({ yontem: "kural" }));
    var en = dil() === "en";
    var t = durum.talep;
    $("#talepDeger").textContent = t === 0 ? (en ? "Forecast" : "Tahmin") : (t > 0 ? "+" : "−") + yuzde(Math.abs(t));
    var ix = V.talep.indexOf(t);
    $("#talep").style.setProperty("--dolu", (ix / (V.talep.length - 1) * 100) + "%");
    $("#talep").setAttribute("aria-valuetext", $("#talepDeger").textContent);
    $("#kMaliyet").textContent = tl(s.maliyet);
    $("#kFason").textContent = adet(s.fason);
    $("#kGecikme").textContent = adet(s.gecikme);
    var diger = durum.yontem === "opt" ? kural : opt;
    var digerAd = durum.yontem === "opt" ? (en ? "chase demand" : "talebi kovala") : (en ? "optimised" : "optimize");
    [["#kMaliyetAlt", s.maliyet, diger.maliyet, tl], ["#kFasonAlt", s.fason, diger.fason, adet], ["#kGecikmeAlt", s.gecikme, diger.gecikme, adet]].forEach(function (a) {
      var e = $(a[0]);
      e.textContent = digerAd + ": " + a[3](a[2]);
      e.className = "kpi-alt" + (a[1] < a[2] ? " iyi" : a[1] > a[2] ? " kotu" : "");
    });
    $("#yontemNot").textContent = durum.yontem === "opt"
      ? (en ? "Optimised: a linear program picks production, overtime and subcontracting for the lowest extra cost." : "Optimize: doğrusal program üretimi, mesaiyi ve fasonu en düşük ek maliyetle seçiyor.")
      : (en ? "Chase demand: each week makes that week's demand; no building ahead. This is how many plants plan today." : "Talebi kovala: her hafta o haftanın talebi üretiliyor, öne çekme yok. Birçok fabrikanın bugünkü yöntemi.");
    Object.keys(V.hatlar).forEach(function (h) { grafik(h, s.hat[h]); });
    yorum(s);
    var parcalar = [["mesaiTL", "#8EADF7", en ? "Overtime" : "Fazla mesai"], ["fasonTL", "#F2B04B", en ? "Subcontracting premium" : "Fason primi"], ["stokTL", "#7F8BA6", en ? "Inventory carrying" : "Stok taşıma"]];
    var top = s.mesaiTL + s.fasonTL + s.stokTL || 1;
    $("#dagilim").innerHTML = parcalar.map(function (p) { return '<span style="flex-grow:' + s[p[0]] / top + ';background:' + p[1] + '"></span>'; }).join("");
    $("#dagilimLej").innerHTML = parcalar.map(function (p) { return '<li><i style="background:' + p[1] + '"></i>' + p[2] + " " + tl(s[p[0]]) + "</li>"; }).join("");
  }

  /* Ayarlar */
  var kaydir = $("#talep");
  kaydir.addEventListener("input", function () { durum.talep = V.talep[+kaydir.value]; goster(); });
  $$(".secim").forEach(function (g) {
    var ad = g.getAttribute("data-ayar"), b = Array.prototype.slice.call(g.querySelectorAll("button"));
    function isaretle() { b.forEach(function (x) { var on = x.dataset.v === durum[ad]; x.setAttribute("aria-checked", String(on)); x.tabIndex = on ? 0 : -1; }); }
    b.forEach(function (x, i) {
      x.addEventListener("click", function () { durum[ad] = x.dataset.v; isaretle(); goster(); });
      x.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        var n = b[(i + (e.key === "ArrowRight" ? 1 : b.length - 1)) % b.length];
        n.focus(); n.click(); e.preventDefault();
      });
    });
    isaretle();
  });
  var pres = $("#pres");
  pres.addEventListener("click", function () { durum.pres = durum.pres ? 0 : 1; pres.setAttribute("aria-checked", String(!!durum.pres)); goster(); });

  /* Dil */
  var dilB = $$(".lang button");
  function dilKoy(l) {
    d.setAttribute("data-lang", l); d.lang = l;
    document.title = l === "en" ? "Production Plan Simulator · Ali Berk Kırak" : "Üretim Planı Simülatörü · Ali Berk Kırak";
    dilB.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.set === l)); });
    try { localStorage.setItem("lang", l); } catch (e) {}
    goster();
  }
  dilB.forEach(function (b) { b.addEventListener("click", function () { if (b.dataset.set !== dil()) dilKoy(b.dataset.set); }); });
  dilKoy(dil());
})();
