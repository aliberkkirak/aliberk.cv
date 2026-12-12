(function () {
  "use strict";
  var d = document.documentElement;
  var azHareket = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var METIN = {
    tr: {
      title: "Ali Berk Kırak · İşletme ve Veri",
      kopya: "Bağlantı kopyalandı",
      yakinda: "Bu bağlantı yakında eklenecek",
      paylas: "Ali Berk Kırak · İşletme öğrencisi, veriyle karar (Excel, Power BI, SQL)"
    },
    en: {
      title: "Ali Berk Kırak · Business & Data",
      kopya: "Link copied",
      yakinda: "This link is coming soon",
      paylas: "Ali Berk Kırak · Business student, data-driven decisions (Excel, Power BI, SQL)"
    }
  };
  var dil = function () { return d.getAttribute("data-lang") === "en" ? "en" : "tr"; };
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };

  /* Bildirim */
  var toast = $(".toast"), tz;
  function bildir(s) {
    toast.textContent = s; toast.classList.add("on");
    clearTimeout(tz); tz = setTimeout(function () { toast.classList.remove("on"); }, 2200);
  }

  /* Dil */
  var butonlar = $$(".lang button");
  function dilKoy(l, yumusak) {
    function uygula() {
      d.setAttribute("data-lang", l); d.lang = l; updateResume(l);
      document.title = METIN[l].title;
      butonlar.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.set === l)); });
      try { localStorage.setItem("lang", l); } catch (e) {}
    }
    if (!yumusak || azHareket) return uygula();
    d.classList.add("swap");
    setTimeout(function () { uygula(); requestAnimationFrame(function () { d.classList.remove("swap"); }); }, 180);
  }
  butonlar.forEach(function (b) {
    b.addEventListener("click", function () { if (b.dataset.set !== dil()) dilKoy(b.dataset.set, true); });
  });
  dilKoy(dil(), false);

  /* Match the résumé to the active language on the first visit. */

  function updateResume(language) {
    $$(".cv-indir").forEach(function (a) { a.href = language === "en" ? "assets/Ali-Berk-Kirak-CV-EN.pdf" : "assets/Ali-Berk-Kirak-CV.pdf"; });
  }
  updateResume(dil());

  /* Henüz bağlanmamış düğmeler */
  $$("[data-todo]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); bildir(METIN[dil()].yakinda); });
  });

  /* Paylaş: telefonda yerel paylaşım menüsü, yoksa kopyala */
  $("#paylas").addEventListener("click", function () {
    var url = "https://aliberk.cv/" + (dil() === "en" ? "?lang=en" : "");
    if (navigator.share) {
      navigator.share({ title: "Ali Berk Kırak", text: METIN[dil()].paylas, url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () { bildir(METIN[dil()].kopya); });
    } else { prompt("", url); }
  });

  /* Sayarak artan rakamlar */
  function say(el) {
    var hedef = +el.dataset.hedef, bas = null, sure = 1400;
    var yaz = function (n) { el.textContent = Math.round(n).toLocaleString("tr-TR"); };
    if (azHareket) return yaz(hedef);
    function adim(t) {
      if (!bas) bas = t;
      var p = Math.min(1, (t - bas) / sure);
      yaz(hedef * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(adim);
    }
    /* Önce 0 yazmıyoruz: animasyon hiç çalışmazsa (arka plan sekmesi, sayfayı
       okuyan botlar) HTML'deki gerçek rakam kalsın. Ne olursa olsun sonda hedefe otur. */
    requestAnimationFrame(adim);
    setTimeout(function () { yaz(hedef); }, sure + 300);
  }

  /* Kartlar ekrana girdikçe belirsin */
  var kartlar = $$(".r");
  function goster(k) {
    if (k.classList.contains("in")) return;
    k.classList.add("in");
    /* Gecikme yalnız ilk girişte: sonra hover ve dokunuşlar beklemesin */
    setTimeout(function () { k.style.transitionDelay = ""; }, 900);
    $$(".say", k).forEach(say);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (g) {
      g.forEach(function (x) { if (x.isIntersecting) { goster(x.target); io.unobserve(x.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    kartlar.forEach(function (k, i) { k.style.transitionDelay = Math.min(i, 2) * 80 + "ms"; io.observe(k); });
  } else { kartlar.forEach(goster); }

  /* Tam ekran görsel */
  var lb = $("#lb"), lbImg = $(".lb-sahne img"), lbAlt = $(".lb-alt"), lbSay = $(".lb-say");
  var resimler = $$(".shot img"), basliklar = $$(".proje h3"), simdiki = 0;
  function ac(i) {
    simdiki = (i + resimler.length) % resimler.length;
    lbImg.src = resimler[simdiki].src; lbImg.alt = resimler[simdiki].alt;
    var h = basliklar[simdiki].querySelector('[data-l="' + dil() + '"]');
    lbAlt.textContent = h ? h.textContent : "";
    lbSay.textContent = (simdiki + 1) + " / " + resimler.length;
  }
  $$(".shot").forEach(function (b) {
    b.addEventListener("click", function () {
      ac(+b.dataset.i);
      if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
      d.style.overflow = "hidden";
    });
  });
  function kapat() { if (lb.close) lb.close(); else lb.removeAttribute("open"); }
  lb.addEventListener("close", function () { d.style.overflow = ""; });
  $(".lb-x").addEventListener("click", kapat);
  $(".lb-onceki").addEventListener("click", function () { ac(simdiki - 1); });
  $(".lb-sonraki").addEventListener("click", function () { ac(simdiki + 1); });
  document.addEventListener("keydown", function (e) {
    if (!lb.open) return;
    if (e.key === "ArrowLeft") ac(simdiki - 1);
    if (e.key === "ArrowRight") ac(simdiki + 1);
  });
  /* Kaydırarak geç (tek parmak; iki parmak yakınlaştırmaya kalır) */
  var sx = null, sy = 0;
  lb.addEventListener("touchstart", function (e) {
    if (e.touches.length === 1) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; } else sx = null;
  }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (sx === null || (window.visualViewport && window.visualViewport.scale > 1.05)) return;
    var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) ac(simdiki + (dx < 0 ? 1 : -1));
    sx = null;
  }, { passive: true });

  /* Üst çubuk: sayfa kayınca alt çizgi */
  var ust = $("#top");
  function ustGolge() { ust.classList.toggle("golgeli", window.scrollY > 8); }
  window.addEventListener("scroll", ustGolge, { passive: true }); ustGolge();
  /* Telefon menüsü */
  var menuDugme = $(".menu-ac");
  function menuKoy(ac) {
    ust.classList.toggle("acik", ac);
    menuDugme.setAttribute("aria-expanded", String(ac));
  }
  menuDugme.addEventListener("click", function () { menuKoy(!ust.classList.contains("acik")); });
  $$(".menu a").forEach(function (a) { a.addEventListener("click", function () { menuKoy(false); }); });
  document.addEventListener("click", function (e) { if (!ust.contains(e.target)) menuKoy(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") menuKoy(false); });

  /* Projeler: telefonda yana kaydırınca noktalar */
  var kay = $("#projeKay"), noktalar = $$(".kaydir i");
  if (kay && noktalar.length) {
    var bekle = false;
    kay.addEventListener("scroll", function () {
      if (bekle) return; bekle = true;
      requestAnimationFrame(function () {
        bekle = false;
        var ilk = kay.firstElementChild, adim = ilk.offsetWidth + 14;
        var i = Math.min(noktalar.length - 1, Math.round(kay.scrollLeft / adim));
        noktalar.forEach(function (n, j) { n.classList.toggle("on", j === i); });
      });
    }, { passive: true });
  }

  $("#yil").textContent = new Date().getFullYear();
})();
