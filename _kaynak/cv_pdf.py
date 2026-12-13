"""Özgeçmiş PDF'leri (TR + EN), tek sayfa A4: assets/Ali-Berk-Kirak-CV.pdf, -EN.pdf.

    python _kaynak/cv_pdf.py

İçerik sitedeki metinle aynı tutulur; site değişince burayı da güncelle.
Yalnız biten projeler girer; devam edenler tek satırda "devam ediyor" diye yazılır.
"""
from __future__ import annotations

import subprocess
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
BRAVE = r"C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe"

TR = dict(
    dosya="Ali-Berk-Kirak-CV.pdf", lang="tr",
    unvan="İşletme · Operasyon · Veriyle karar",
    ozet="Nuh Naci Yazgan Üniversitesi'nde İşletme 3. sınıf öğrencisiyim. Bir imalat şirketinde stajyer olarak başladım, "
         "performansım üzerine kadroya geçtim ve BT'den satışa birçok birimde çalıştım. Excel, Power BI ve SQL'i, "
         "yöneticinin karar verebileceği net tablolar kurmak için kullanıyorum.",
    b_deneyim="Deneyim", b_proje="Projeler", b_egitim="Eğitim", b_yetkinlik="Yetkinlikler", b_dil="Diller", b_surdur="Sürdürdüğüm eğitimler",
    is_baslik="Operasyon ve İş Destek Personeli", is_yer="Kumtel Gıda · İmalat", is_tarih="Şubat 2025 – Şubat 2026",
    is_giris="Stajyer olarak başladım; performansım üzerine kadroya alındım ve şirketin neredeyse her biriminde görev aldım.",
    is_maddeler=[("Satış ve Pazarlama", "Müşteri görüşmeleri, teklif hazırlama, fuar çalışmaları."),
                 ("Bilgi Teknolojileri", "Bilgisayar, yazıcı ve ambalaj makinelerinin kurulumu; sistem desteği."),
                 ("Grafik Tasarım", "Katalog, sosyal medya, etiket ve ambalaj tasarımı.")],
    proje_not="Kırak Metal kurgusal bir imalat şirketidir; veri eğitim amacıyla üretilmiştir. Dosyalar: github.com/aliberkkirak",
    projeler=[
        ("Satış Performans Paneli", "Power BI · Power Query · DAX", "Büyüyor muyuz, büyümeyi hangi bölge taşıyor?",
         "Üç yıllık ERP dökümünü temizleyip yıldız şemaya bağladım. Ocak–Ekim 2026 cirosu %21,3 arttı; ama fiyatlar %24 zamlandı, "
         "sipariş sayısı %1,2 düştü, marj 1,7 puan eridi: büyüme fiyattan geliyor. Gerçek büyümeyi İhracat ve Marmara taşıyor."),
        ("İade Analizi", "Power BI · DAX", "Hangi bölge ve ürün daha çok geri dönüyor, neden?",
         "İade oranı (tutar / ciro) 2026'da %0,88'den %1,41'e çıktı: Mayıs'tan beri ölçü dışı döküm parçalar (kalite). Doğu ve "
         "Güneydoğu'daki yüksek oran nakliye hasarından (lojistik). Panel yapay zekâ desteğiyle kuruldu; iş yorumu benim."),
        ("Bütçe ve Gerçekleşen", "Excel", "Plandan hangi ay ve bölgede, ne kadar saptık?",
         "Geçen yılın ay ve bölge verisinden zam ve hacim varsayımlarıyla bütçe kuran model. Ocak–Ekim'de bütçenin %6,8 altında: "
         "fiyat tuttu, hacim tutmadı; açık Akdeniz, Ege ve Güneydoğu'dan. Yapay zekâ desteğiyle kuruldu; yöntem ve yorum benim."),
        ("Müşteri Değer Analizi", "SQL Server", "Ciromuzun çoğunu hangi müşteriler getiriyor?",
         "Üç tabloyu birleştirip 32 müşteriyi ciroya ve paya göre sıralayan sorgu. İlk dört müşteri cironun %55,4'ünü getiriyor."),
        ("Üretim: Planlama, Kokpit, 4. Pres Kararı", "Python · tahmin · OEE · bugünkü değer", "Siparişi karşılayabilir miyiz, kapasiteyi ne kaybettiriyor, yeni pres alınmalı mı?",
         "Üç bağlı proje: 13 haftalık talep tahmini ve doğrusal programlı plan (ek maliyet −%78); makine bazında OEE ve duruş nedenleri "
         "(döküm hurdası, P2 kalıp değişimi); 8 yıllık yatırım notu: önce verimlilik, pres 2029'da. Yapay zekâ desteğiyle; sorular ve kararlar benim."),
        ("Future Camp: Kendi Eğitim Sistemim", "Yapay zekâ · Claude Code", "Videodan öğrenemiyorsam, yapay zekâya bana göre bir hoca kurdurabilir miyim?",
         "Yedi alanda 240'tan fazla interaktif ders; görevleri açık dosyama bakarak kontrol ediyor. İhtiyacı tanımlayan, tasarlayan "
         "ve test eden bendim; kodu yapay zekâ yazdı."),
    ],
    devam="",
    egitim=[("2024 – 2028", "İşletme, Lisans", "Nuh Naci Yazgan Üniversitesi · 3. sınıf · GANO 3,14 / 4,00"),
            ("2026 · 2027", "Erasmus+ (iki dönem)", "Radom, Polonya (2026 bahar) · Univ. Vanvitelli, Caserta, İtalya (2027 bahar, kabul)"),
            ("2018 – 2021", "İngiliz Dili ve Edebiyatı", "Kafkas Üniversitesi")],
    surdur=["Google Project Management Professional Certificate · Coursera", "SQL Ultimate Course · Data with Baraa, Udemy", "Power BI · Data with Baraa"],
    is_yet=["Müşteri görüşmesi ve teklif hazırlama", "Fuar ve pazarlama çalışmaları", "Proje yönetimi", "Birimler arası koordinasyon", "Grafik tasarım ve BT desteği"],
    araclar=[("Excel", "Orta", "Özet tablo · Arama fonksiyonları · Grafik"),
             ("Power BI", "Gelişiyor", "Power Query · Veri modeli · DAX"),
             ("SQL", "Gelişiyor", "SQL Server · JOIN · GROUP BY · Alt sorgu")],
    diller=[("Türkçe", "Ana dil"), ("İngilizce", "C1")],
    b_is="İş", b_arac="Analitik araçlar",
)

EN = dict(
    dosya="Ali-Berk-Kirak-CV-EN.pdf", lang="en",
    unvan="Business · Operations · Data-driven decisions",
    ozet="Third-year Business Administration student at Nuh Naci Yazgan University. I joined a manufacturing company as an intern, "
         "was hired full-time on the strength of my performance and worked across many departments, from IT to sales. "
         "I use Excel, Power BI and SQL to build clear views a manager can decide on.",
    b_deneyim="Experience", b_proje="Projects", b_egitim="Education", b_yetkinlik="Skills", b_dil="Languages", b_surdur="Current training",
    is_baslik="Operations & Business Support Associate", is_yer="Kumtel Gıda · Manufacturing, Türkiye", is_tarih="Feb 2025 – Feb 2026",
    is_giris="Joined as an intern and was hired full-time on the strength of my performance, going on to work across almost every department.",
    is_maddeler=[("Sales & Marketing", "Client meetings, preparing quotations, trade fairs."),
                 ("IT", "Set-up of computers, printers and packaging machines; system support."),
                 ("Graphic Design", "Catalogue, social media, label and packaging design.")],
    proje_not="Kırak Metal is a fictional manufacturer; the data was generated for training. Files: github.com/aliberkkirak",
    projeler=[
        ("Sales Performance Dashboard", "Power BI · Power Query · DAX", "Are we growing, and which region drives it?",
         "Cleaned three years of ERP exports and built a star schema. January–October 2026 revenue rose 21.3%, but prices went up 24%, "
         "orders fell 1.2% and margin lost 1.7 points: the growth comes from price, carried by Exports and Marmara."),
        ("Returns Analysis", "Power BI · DAX", "Which regions and products come back most, and why?",
         "Return rate (value / revenue) rose from 0.88% to 1.41% in 2026: out-of-tolerance cast parts since May (quality). The high rate in "
         "the East and South-East comes from transport damage (logistics). Built with AI assistance; the business reading is mine."),
        ("Budget vs Actual", "Excel", "Where did we miss the plan, by month and region?",
         "A model building the budget from last year's month and region data with price and volume assumptions. January–October came in "
         "6.8% below budget: price held, volume did not. Built with AI assistance; the method and reading are mine."),
        ("Customer Value Analysis", "SQL Server", "Which customers bring in most of our revenue?",
         "A query joining three tables that ranks 32 customers by revenue and share. The top four bring in 55.4% of revenue."),
        ("Production: Planning, Cockpit, Press Decision", "Python · forecasting · OEE · NPV", "Can we meet orders, what costs us capacity, should we buy a press?",
         "Three linked projects: a 13-week demand forecast and linear-programming plan (extra cost −78%); machine-level OEE and downtime "
         "causes; an 8-year investment memo: efficiency first, press in 2029. Built with AI; questions and decisions are mine."),
        ("Future Camp: My Own Training System", "AI · Claude Code", "If videos don't work for me, can I get AI to build me a tutor of my own?",
         "Over 240 interactive lessons across seven areas; it checks tasks against the file I have open. I defined the need, "
         "designed and tested it; the AI wrote the code."),
    ],
    devam="",
    egitim=[("2024 – 2028", "BA, Business Administration", "Nuh Naci Yazgan University · 3rd year · GPA 3.14 / 4.00"),
            ("2026 · 2027", "Erasmus+ (two semesters)", "Radom, Poland (spring 2026) · Univ. Vanvitelli, Caserta, Italy (spring 2027, accepted)"),
            ("2018 – 2021", "English Language and Literature", "Kafkas University")],
    surdur=["Google Project Management Professional Certificate · Coursera", "SQL Ultimate Course · Data with Baraa, Udemy", "Power BI · Data with Baraa"],
    is_yet=["Client meetings and quotations", "Trade fairs and marketing", "Project management", "Cross-department coordination", "Graphic design and IT support"],
    araclar=[("Excel", "Intermediate", "Pivot tables · Lookups · Charts"),
             ("Power BI", "Developing", "Power Query · Data modelling · DAX"),
             ("SQL", "Developing", "SQL Server · JOIN · GROUP BY · Subqueries")],
    diller=[("Turkish", "Native"), ("English", "C1")],
    b_is="Business", b_arac="Analytical tools",
)

CSS = """
@page{size:A4;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,sans-serif;color:#1d2433;font-size:8.6pt;line-height:1.3;width:210mm;padding:9mm 15mm 5mm}
h1{font-family:'EB Garamond',serif;font-weight:600;font-size:27pt;color:#1C3F94;line-height:1}
.unvan{margin-top:5px;font-size:10pt;font-weight:600;color:#1C3F94;letter-spacing:.02em}
.ilet{margin-top:6px;color:#4a5468;font-size:9pt}
.ilet b{color:#1d2433;font-weight:600}
.ozet{margin-top:10px;padding-top:10px;border-top:2px solid #1C3F94}
h2{font-family:'EB Garamond',serif;font-weight:600;font-size:14pt;color:#1C3F94;margin:7px 0 3px;padding-bottom:2px;border-bottom:1px solid #d5dbe8}
.satir{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.ad{font-weight:650}
.tarih{color:#5a6478;font-size:8.8pt;white-space:nowrap}
.yer{color:#4a5468}
ul{margin:4px 0 0 14px}
li{margin:1.5px 0}
.proje{margin-top:4px}
.proje .soru{font-family:'EB Garamond',serif;font-style:italic;font-size:10.5pt;color:#1C3F94}
.not{color:#5a6478;font-size:8.6pt;margin-bottom:2px}
.devam{margin-top:6px;color:#4a5468;font-size:8.8pt}
.iki{display:grid;grid-template-columns:1fr 1fr;gap:0 22px}
.k{color:#5a6478}
"""


def html(d):
    e = lambda s: s.replace("&", "&amp;").replace("<", "&lt;")
    p = [f'<!DOCTYPE html><html lang="{d["lang"]}"><head><meta charset="utf-8">'
         f'<link rel="stylesheet" href="../../assets/fonts.css"><style>{CSS}</style></head><body>',
         '<h1>Ali Berk Kırak</h1>', f'<div class="unvan">{e(d["unvan"])}</div>',
         '<div class="ilet"><b>aliberk.cv</b> · aliberkkrk@gmail.com · +90 507 207 42 38 · github.com/aliberkkirak</div>',
         f'<p class="ozet">{e(d["ozet"])}</p>',
         f'<h2>{d["b_deneyim"]}</h2>',
         f'<div class="satir"><span><span class="ad">{e(d["is_baslik"])}</span> · <span class="yer">{e(d["is_yer"])}</span></span>'
         f'<span class="tarih">{d["is_tarih"]}</span></div>',
         f'<p style="margin-top:2px">{e(d["is_giris"])}</p><ul>']
    p += [f'<li><b>{e(a)}</b>: {e(b)}</li>' for a, b in d["is_maddeler"]]
    p += ['</ul>', f'<h2>{d["b_proje"]}</h2>', f'<p class="not">{e(d["proje_not"])}</p>']
    for ad, arac, soru, metin in d["projeler"]:
        p.append(f'<div class="proje"><div class="satir"><span class="ad">{e(ad)}</span><span class="tarih">{e(arac)}</span></div>'
                 f'<div class="soru">{e(soru)}</div><div>{e(metin)}</div></div>')
    if d["devam"]:
        p.append(f'<p class="devam">{e(d["devam"])}</p>')
    p.append(f'<h2>{d["b_egitim"]}</h2>')
    for t, ad, yer in d["egitim"]:
        p.append(f'<div class="satir" style="margin-top:3px"><span><span class="ad">{e(ad)}</span> · <span class="yer">{e(yer)}</span></span>'
                 f'<span class="tarih">{t}</span></div>')
    p.append(f'<div style="margin-top:6px" class="k">{d["b_surdur"]}:</div><ul>' + "".join(f'<li>{e(s)}</li>' for s in d["surdur"]) + '</ul>')
    p.append(f'<h2>{d["b_yetkinlik"]}</h2><div class="iki"><div><div class="ad">{d["b_is"]}</div><ul>'
             + "".join(f'<li>{e(s)}</li>' for s in d["is_yet"]) + '</ul></div>'
             f'<div><div class="ad">{d["b_arac"]}</div><ul>'
             + "".join(f'<li><b>{a}</b> <span class="k">({s})</span>: {e(x)}</li>' for a, s, x in d["araclar"]) + '</ul>'
             f'<div class="ad" style="margin-top:6px">{d["b_dil"]}</div><div>'
             + " · ".join(f'{a} <span class="k">({b})</span>' for a, b in d["diller"]) + '</div></div></div>')
    p.append('</body></html>')
    return "".join(p)


def main():
    out = KOK / "_kaynak" / "out"
    out.mkdir(exist_ok=True)
    for d in (TR, EN):
        h = out / ("cv-" + d["lang"] + ".html")
        h.write_text(html(d), encoding="utf-8")
        pdf = KOK / "assets" / d["dosya"]
        subprocess.run([BRAVE, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=3000",
                        f"--print-to-pdf={pdf}", h.as_uri()], check=True, capture_output=True)
        print("yazıldı:", pdf)


if __name__ == "__main__":
    main()
