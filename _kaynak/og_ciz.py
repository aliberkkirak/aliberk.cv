"""Paylaşım görseli (assets/paylas.png, 1200×630) — og.html'in Pillow ile çizilmiş hali.

WhatsApp küçük önizlemede görselin ortasından kare keser (x 285–915), bu yüzden
logo, ad ve alt satır ortada ve ortadaki 560 px'e sığar.
Çalıştır:  python _kaynak/og_ciz.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

KOK = Path(__file__).resolve().parent.parent
W, H = 1200, 630
ZEMIN = (10, 16, 32)
PM, PM_P, PM_Y = (28, 63, 148), (45, 87, 194), (142, 173, 247)
GRI = (127, 139, 166)

garamond = KOK / "assets/fonts/EBGaramond-600-latin.woff2"
segoe = "C:/Windows/Fonts/seguisb.ttf"   # Türkçe büyük harfler (İ, Ş) için


def isik(img, merkez, yaricap, renk, guc):
    """Yumuşak mavi ışık halkası."""
    kat = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(kat)
    x, y = merkez
    rx, ry = yaricap
    d.ellipse((x - rx, y - ry, x + rx, y + ry), fill=renk + (guc,))
    kat = kat.filter(ImageFilter.GaussianBlur(max(rx, ry) * 0.45))
    img.alpha_composite(kat)


def ortala(d, y, metin, font, renk, aralik=0):
    if aralik:
        genis = sum(d.textlength(c, font=font) for c in metin) + aralik * (len(metin) - 1)
        x = (W - genis) / 2
        for c in metin:
            d.text((x, y), c, font=font, fill=renk)
            x += d.textlength(c, font=font) + aralik
    else:
        genis = d.textlength(metin, font=font)
        d.text(((W - genis) / 2, y), metin, font=font, fill=renk)


img = Image.new("RGBA", (W, H), ZEMIN + (255,))
isik(img, (600, 230), (330, 250), PM_P, 120)
isik(img, (1200, 0), (520, 320), PM, 110)

# Logo: yuvarlak köşeli, çapraz geçişli kare
B, R = 132, 30
logo = Image.new("RGBA", (B, B))
gec = Image.linear_gradient("L").resize((B, B))  # üstten alta: parlak → koyu
renkli = Image.composite(Image.new("RGBA", (B, B), PM + (255,)), Image.new("RGBA", (B, B), PM_P + (255,)), gec)
maske = Image.new("L", (B, B), 0)
ImageDraw.Draw(maske).rounded_rectangle((0, 0, B - 1, B - 1), R, fill=255)
logo.paste(renkli, (0, 0), maske)
golge = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ImageDraw.Draw(golge).rounded_rectangle((534 + 10, 110 + 26, 534 + B - 10, 110 + B + 18), R, fill=PM_P + (150,))
img.alpha_composite(golge.filter(ImageFilter.GaussianBlur(22)))
img.alpha_composite(logo, (534, 110))

d = ImageDraw.Draw(img)
f_logo = ImageFont.truetype(segoe, 44)
yazi = "ABK"
gx = d.textlength(yazi, font=f_logo) + 2 * 2
x0 = 534 + (B - gx) / 2
for c in yazi:
    d.text((x0, 110 + B / 2), c, font=f_logo, fill="white", anchor="lm")
    x0 += d.textlength(c, font=f_logo) + 2

f_ad = ImageFont.truetype(str(garamond), 88)
ortala(d, 278, "Ali Berk Kırak", f_ad, (255, 255, 255))
ortala(d, 398, "İŞLETME · VERİYLE KARAR", ImageFont.truetype(segoe, 23), PM_Y, aralik=3.2)

f_alt = ImageFont.truetype(segoe, 22)
sol, sag = "aliberk.cv", "  ·  Özgeçmiş ve projeler"
gen = d.textlength(sol, font=f_alt) + d.textlength(sag, font=f_alt)
x = (W - gen) / 2
d.text((x, 548), sol, font=f_alt, fill="white")
d.text((x + d.textlength(sol, font=f_alt), 548), sag, font=f_alt, fill=GRI)

img.convert("RGB").save(KOK / "assets/paylas.png", optimize=True)
print("yazıldı:", KOK / "assets/paylas.png")
