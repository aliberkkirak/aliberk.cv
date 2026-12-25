(function () {
  "use strict";
  var d = document.documentElement;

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
  function dilKoy(l) {
    function uygula() {
      d.setAttribute("data-lang", l); d.lang = l; updateResume(l);
      document.title = METIN[l].title;
      const en=l==="en";
      $(".menu-ac").setAttribute("aria-label",en?"Menu":"Menü");
      $("#menu").setAttribute("aria-label",en?"Navigation":"Bölümler");
      $("#lb").setAttribute("aria-label",en?"Project image":"Proje görseli");
      $(".lb-x").setAttribute("aria-label",en?"Close":"Kapat");
      $(".lb-onceki").setAttribute("aria-label",en?"Previous":"Önceki");
      $(".lb-sonraki").setAttribute("aria-label",en?"Next":"Sonraki");
      $$(".shot").forEach(function(btn){
        const t=baslik(btn);
        if (btn.closest(".rapor")) $("img",btn).alt=t;
        btn.setAttribute("aria-label",(en?"Enlarge ":"Büyüt · ")+t)
      });
      butonlar.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.set === l)); });
      try { localStorage.setItem("lang", l); } catch (e) {}
    }
    return uygula();

  }
  butonlar.forEach(function (b) {
    b.addEventListener("click", function () { if (b.dataset.set !== dil()) dilKoy(b.dataset.set); });
  });
  dilKoy(dil());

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
      navigator.clipboard.writeText(url).then(function () { bildir(METIN[dil()].kopya); }).catch(function(){prompt("", url)});
    } else { prompt("", url); }
  });

  /* Tam ekran görsel */
  var lb = $("#lb"), lbImg = $(".lb-sahne img"), lbAlt = $(".lb-alt"), lbSay = $(".lb-say");
  function baslik(btn) {
    var proje = btn.closest(".proje"), secici = "[data-l=" + dil() + "]";
    var ad = $("h3 " + secici, proje).textContent;
    var sayfa = $(".rapor-menu [aria-pressed=true] " + secici, proje);
    return sayfa ? ad + " · " + sayfa.textContent : ad;
  }

  var sayfalar = $$(".rapor-menu button"), rapor = $("#rapor-gorsel");
  function sayfaSec(secim) {
    sayfalar.forEach(function (b) {
      b.setAttribute("aria-pressed", String(b === secim));
      var hedef = b.getAttribute("aria-controls");
      document.getElementById(hedef).hidden = b !== secim;
    });
    var img = $("img", rapor);
    img.src = secim.dataset.src;
    img.alt = baslik(rapor);
    rapor.setAttribute("aria-label", (dil() === "en" ? "Enlarge " : "Büyüt · ") + img.alt);
  }
  sayfalar.forEach(function (b) {
    b.addEventListener("click", function () { sayfaSec(b); });
  });

  // Rapor kendi dört sayfası arasında, diğer projeler kendi aralarında gezinir.
  var digerleri = $$(".proje:not(.rapor) .shot"), grup, simdiki = 0;
  function ac(i) {
    simdiki = (i + grup.length) % grup.length;
    var raporAcik = grup === sayfalar;
    if (raporAcik) sayfaSec(grup[simdiki]);
    var btn = raporAcik ? rapor : grup[simdiki];
    var img = $("img", btn);
    $(".lb-sahne").classList.toggle("rapor-acik", raporAcik);
    lbImg.parentElement.classList.toggle("rapor-ekran", raporAcik);
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbAlt.textContent = baslik(btn);
    lbSay.textContent = (simdiki + 1) + " / " + grup.length;
  }
  $$(".shot").forEach(function (b) {
    b.addEventListener("click", function () {
      grup = b === rapor ? sayfalar : digerleri;
      ac(grup.indexOf(b === rapor ? $(".rapor-menu [aria-pressed=true]") : b));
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


  $("#yil").textContent = new Date().getFullYear();
})();
