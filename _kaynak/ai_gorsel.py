"""Yapay zekâ projesi görseli (Future Camp nasıl çalışıyor) -> assets/proje/ai-hoca.png.
Şema, ekran görüntüsü değil; sayılar Beyinto'daki gerçek ders dosyalarından (2026-12-12: 241 ders)."""
from gorseller import cek, W, H

MAVI, MAVI2, SOLUK = "#1C3F94", "#2D57C2", "#EEF2FB"
INK, INK2, MUTED, CIZGI = "#14161c", "#4a4d57", "#7b7f8a", "#e3e6ee"
YESIL = "#1b8a5a"

ADIMLAR = [
    ("1", "İhtiyacı tanımlarım", "“Videodan anlamıyorum, görevi yapınca kontrol eden bir hoca istiyorum.”"),
    ("2", "Yapay zekâ kodu yazar", "Claude Code dersleri, görevleri ve kontrolleri kurar."),
    ("3", "Test eder, düzelttiririm", "Görevleri kendim çözerim; yanlışı, eksiği geri bildiririm."),
    ("4", "Öğrenirim", "Ders hazır; kendi Excel, SQL ve Power BI dosyamda çalışırım."),
]


def ekran():
    adim = "".join(f"""
      <div class="adim"><b>{n}</b><div><h4>{b}</h4><p>{a}</p></div></div>""" for n, b, a in ADIMLAR)
    return f"""<!doctype html><html lang="tr"><meta charset="utf-8"><style>
*{{box-sizing:border-box}} html,body{{margin:0;width:{W}px;height:{H}px;overflow:hidden}}
body{{font-family:"Segoe UI",system-ui,sans-serif;color:{INK};background:#fff;-webkit-font-smoothing:antialiased;
  padding:44px 56px;display:flex;flex-direction:column;gap:26px}}
.bas{{display:flex;align-items:baseline;justify-content:space-between;border-bottom:2px solid {MAVI};padding-bottom:14px}}
.bas h1{{margin:0;font-size:30px;color:{MAVI};letter-spacing:-.01em}}
.bas span{{font-size:15px;color:{MUTED}}}
.ana{{display:grid;grid-template-columns:1.05fr 1fr;gap:40px;flex:1}}
.akis{{display:flex;flex-direction:column;gap:12px}}
.adim{{display:flex;gap:16px;align-items:flex-start;padding:14px 16px;border:1px solid {CIZGI};border-radius:12px}}
.adim b{{flex:none;width:34px;height:34px;border-radius:50%;background:{MAVI};color:#fff;display:grid;place-items:center;font-size:16px}}
.adim h4{{margin:2px 0 4px;font-size:18px}} .adim p{{margin:0;font-size:14.5px;color:{INK2};line-height:1.4}}
.gorev{{border:1px solid {CIZGI};border-radius:14px;overflow:hidden;display:flex;flex-direction:column}}
.g-ust{{background:{SOLUK};padding:12px 18px;font-size:13px;color:{MAVI};font-weight:700;letter-spacing:.06em;text-transform:uppercase}}
.g-ic{{padding:18px;display:flex;flex-direction:column;gap:12px;font-size:15px;color:{INK2}}}
.g-ic h5{{margin:0;font-size:17px;color:{INK}}}
pre{{margin:0;background:#1e1e1e;color:#d4d4d4;border-radius:10px;padding:14px 16px;font:14px/1.55 Consolas,monospace}}
.k{{color:#569cd6}} .f{{color:#dcdcaa}}
.btn{{align-self:flex-start;background:{MAVI2};color:#fff;border-radius:8px;padding:8px 16px;font-weight:600;font-size:14px}}
.ok{{border-left:3px solid {YESIL};background:#eaf6f0;color:#14553a;padding:10px 14px;border-radius:6px;font-size:14.5px}}
.ipucu{{margin-top:auto;border-top:1px dashed {CIZGI};padding-top:14px;font-size:14.5px;line-height:1.45}}
.ipucu b{{color:{MAVI}}}
.g-ic{{flex:1}}
.alt{{display:flex;gap:12px}}
.alt div{{flex:1;background:{SOLUK};border-radius:10px;padding:12px 16px}}
.alt strong{{display:block;font-size:24px;color:{MAVI}}} .alt span{{font-size:13.5px;color:{INK2}}}
</style><body>
<div class="bas"><h1>Future Camp · yapay zekâyla kurduğum eğitim sistemi</h1><span>nasıl çalışıyor</span></div>
<div class="ana">
  <div class="akis">{adim}</div>
  <div class="gorev">
    <div class="g-ust">Örnek görev · SQL</div>
    <div class="g-ic">
      <h5>Her bölgenin toplam cirosunu bul, büyükten küçüğe sırala.</h5>
      <pre><span class="k">SELECT</span> Bolge, <span class="f">SUM</span>(Tutar) <span class="k">AS</span> Ciro
<span class="k">FROM</span> Satislar
<span class="k">GROUP BY</span> Bolge
<span class="k">ORDER BY</span> Ciro <span class="k">DESC</span>;</pre>
      <span class="btn">Kontrol et</span>
      <div class="ok">✓ Doğru. Sorgun kendi bilgisayarımdaki veritabanında çalıştırılıp sonucu karşılaştırıldı.</div>
      <div class="ipucu"><b>Takılırsam:</b> önce ipucu, sonra adım adım anlatım; her adımda kodun ne yaptığı ve nedeni yazar.</div>
    </div>
  </div>
</div>
<div class="alt">
  <div><strong>10</strong><span>kurs: SQL, Power BI, Excel, Python, finans, ERP, liderlik…</span></div>
  <div><strong>1 şirket</strong><span>bütün derslerde aynı kurgu veri: Kırak Metal</span></div>
  <div><strong>Ben + AI</strong><span>müfredat, sıra ve kontrol benden; kod ve içerik yapay zekâdan</span></div>
</div>
</body></html>"""


if __name__ == "__main__":
    cek("ai-hoca", ekran())
