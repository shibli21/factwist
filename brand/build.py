"""Build every Factwist brand file in the Glossy Toy look.

    python brand/build.py            (from the workspace root; about one minute)

It renders Twist from the 3D scene in engine/src/gym/brand.video.js, then writes:
    avatar-800.png          channel picture (circle-crop safe)
    watermark-150.png       the avatar in a black ring, transparent outside the circle
    mascot-twist.png        Twist, full figure
    banner-2560x1440.png    channel banner; Twist, the name and the line sit inside the 1546 x 423 safe centre
    palette.png, brand-tokens.json   colours and type
Change Twist in brand.video.js (TWIST, makeTwist), the words and colours here.
"""
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

BRAND = Path(__file__).resolve().parent
ENGINE = BRAND.parent / "engine"
FONT = ENGINE / "public/fonts/Poppins-ExtraBold.ttf"
TMP = ENGINE / "out-gym"
INK, GOLD, CREAM, WHITE = "#130c10", "#f5be32", "#f6efe0", "#ffffff"
COLOURS = [
    ("Ink", "#130c10", "the line on people, hats and held props; caption outline"),
    ("Head", "#fef9e8", "stickman heads (they take the colour of the scene light)"),
    ("Twist Teal", "#1f8a88", "Twist's jacket"),
    ("Twist Gold", "#f5be32", "Twist's fringe and pin, the tilted T, the key word on a thumbnail"),
    ("Tie Orange", "#f59e2d", "Twist's tie"),
    ("Hero Teal", "#1981a0", "glossy hero paint"),
    ("Hero Red", "#c44140", "glossy hero paint, spinners, drums"),
    ("Hero Green", "#35873a", "glossy hero paint"),
    ("Brass", "#f2b24a", "polished trim on every hero prop"),
    ("Steel", "#c3c9cb", "polished trim, rivets"),
    ("Sky Lilac", "#b9b1bf", "golden-hour sky and haze"),
    ("Shade Violet", "#3b334c", "ground in shadow"),
    ("Pill Navy", "#141a33", "pill labels"),
    ("Pill Rim", "#7fc4f0", "pill label outline"),
    ("Cream", "#f6efe0", "wordmark, paper, signs"),
]


def render(comp, frame, out):
    subprocess.run(f'bunx remotion still src/index.jsx {comp} "{out}" --frame={frame} --gl=angle --log=error', cwd=ENGINE, shell=True, check=True)
    return Image.open(out).convert("RGB")


def text(draw, xy, s, font, fill, stroke, width, anchor="ls"):
    draw.text(xy, s, font=font, fill=fill, stroke_width=width, stroke_fill=stroke, anchor=anchor)


def wordmark(height):
    """FACTWIST in Poppins ExtraBold, cream with an ink outline; the middle T, shared by "fact" and "twist", is gold and tilted."""
    font = ImageFont.truetype(str(FONT), height)
    sw = max(4, height // 9)
    parts = [("FAC", CREAM), ("T", GOLD), ("WIST", CREAM)]
    widths = [font.getlength(p) for p, _ in parts]
    pad = sw * 3
    img = Image.new("RGBA", (int(sum(widths)) + pad * 2, int(height * 1.5) + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    x, base = pad, pad + int(height * 1.12)
    for (p, col), w in zip(parts, widths):
        if p == "T":
            t = Image.new("RGBA", (int(w) + pad * 2, img.height), (0, 0, 0, 0))
            text(ImageDraw.Draw(t), (pad, base), p, font, col, INK, sw)
            t = t.rotate(-9, resample=Image.BICUBIC, center=(pad + w / 2, base - height * 0.36))
            img.alpha_composite(t, (int(x) - pad, 0))
        else:
            text(d, (x, base), p, font, col, INK, sw)
        x += w
    return img.crop(img.getbbox())


def shadowed(layer, blur=14, offset=(0, 10), strength=0.55):
    sh = Image.new("RGBA", layer.size, (0, 0, 0, 0))
    a = layer.split()[3].point(lambda v: int(v * strength))
    sh.paste((19, 12, 16, 255), (0, 0), a)
    big = Image.new("RGBA", (layer.width + blur * 6, layer.height + blur * 6), (0, 0, 0, 0))
    big.alpha_composite(sh, (blur * 3 + offset[0], blur * 3 + offset[1]))
    big = big.filter(ImageFilter.GaussianBlur(blur))
    big.alpha_composite(layer, (blur * 3, blur * 3))
    return big


def main():
    TMP.mkdir(exist_ok=True)
    a = render("gym-brand", 0, TMP / "brand0.png")
    full = render("gym-brand", 1, TMP / "brand1.png")
    ban = render("gym-banner", 0, TMP / "banner.png")

    # avatar: the middle square of the avatar view
    w, h = a.size
    y0 = (h - w) // 2
    avatar = a.crop((0, y0, w, y0 + w)).resize((800, 800), Image.LANCZOS)
    avatar.save(BRAND / "avatar-800.png")

    # watermark: the avatar inside an ink ring, transparent outside
    S = 600
    wm = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, S - 1, S - 1), fill=255)
    wm.paste(avatar.resize((S, S), Image.LANCZOS), (0, 0), mask)
    ImageDraw.Draw(wm).ellipse((10, 10, S - 11, S - 11), outline=INK, width=26)
    wm.resize((150, 150), Image.LANCZOS).save(BRAND / "watermark-150.png")

    full.save(BRAND / "mascot-twist.png")

    # banner: picture, a soft dark band behind the words, the wordmark and the line, all inside the safe centre
    ban = ban.resize((2560, 1440), Image.LANCZOS).convert("RGBA")
    safe = (507, 508, 2053, 931)
    wmk = wordmark(190)
    line_font = ImageFont.truetype(str(FONT), 58)
    line = "True stories with a twist."
    lw = line_font.getlength(line)
    tx = 1010  # the words start to the right of Twist
    veil = Image.new("RGBA", ban.size, (0, 0, 0, 0))
    ImageDraw.Draw(veil).rounded_rectangle((tx - 70, safe[1] + 20, 2053, safe[3] - 20), radius=60, fill=(19, 12, 16, 120))
    ban.alpha_composite(veil.filter(ImageFilter.GaussianBlur(40)))
    mark = shadowed(wmk)
    scale = min(1.0, (2053 - tx - 20) / wmk.width)
    if scale < 1:
        mark = mark.resize((int(mark.width * scale), int(mark.height * scale)), Image.LANCZOS)
    ban.alpha_composite(mark, (tx - 42, safe[1] + 62))
    d = ImageDraw.Draw(ban)
    text(d, (tx, safe[3] - 70), line, line_font, WHITE, INK, 9)
    assert tx + lw < 2053, "tagline leaves the safe area"
    ban.convert("RGB").save(BRAND / "banner-2560x1440.png")

    # palette and tokens
    pal = Image.new("RGB", (1500, 100 + 96 * len(COLOURS)), "#fbf8f1")
    d = ImageDraw.Draw(pal)
    d.text((40, 28), "Factwist palette: Glossy Toy", font=ImageFont.truetype(str(FONT), 44), fill=INK)
    small = ImageFont.truetype(str(FONT), 30)
    for i, (name, hx, use) in enumerate(COLOURS):
        y = 100 + i * 96
        d.rounded_rectangle((40, y, 240, y + 76), radius=16, fill=hx, outline=INK, width=3)
        d.text((270, y + 4), f"{name}  {hx}", font=small, fill=INK)
        d.text((270, y + 42), use, font=ImageFont.truetype(str(FONT), 22), fill="#5a5560")
    pal.save(BRAND / "palette.png")
    tokens = {
        "name": "Factwist", "line": "True stories with a twist.", "look": "Glossy Toy",
        "colours": {n.lower().replace(" ", "_"): {"hex": hx, "use": use} for n, hx, use in COLOURS},
        "type": {"captions_labels_wordmark": "Poppins ExtraBold (OFL), engine/public/fonts/Poppins-ExtraBold.ttf"},
        "captions": {"case": "sentence", "words": "1 to 2", "fill": "#ffffff", "outline": "#000000", "position": "centred, 69% down"},
        "ink": {"hex": INK, "weight": "about 3% of head width", "on": "people, hats, held props; never the world"},
    }
    (BRAND / "brand-tokens.json").write_text(json.dumps(tokens, indent=2) + "\n", encoding="utf-8")
    for f in ("brand0.png", "brand1.png", "banner.png"):
        (TMP / f).unlink(missing_ok=True)
    print("wrote avatar-800.png, watermark-150.png, mascot-twist.png, banner-2560x1440.png, palette.png, brand-tokens.json")


if __name__ == "__main__":
    main()
