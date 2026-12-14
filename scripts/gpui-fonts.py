"""Static TTF instances of the suite fonts for crates/uwu-gpui.

GPUI's text systems (CoreText, DirectWrite, cosmic-text) take TTF/OTF, not WOFF2, and handle
variable weights unevenly, so the crate embeds one static file per weight it uses. Run after a
font changes:  python3 scripts/gpui-fonts.py   (needs fonttools + brotli, fonts/uwu-sans-source/requirements.txt)
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "crates/uwu-gpui/assets/fonts"
FONTS = {"UwU Sans": "UwUSans[wght].woff2", "UwU Console": "UwUConsole[wght].woff2"}
WEIGHTS = {400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold"}

OUT.mkdir(parents=True, exist_ok=True)
for family, src in FONTS.items():
    for wght, style in WEIGHTS.items():
        font = instantiateVariableFont(TTFont(ROOT / "fonts" / src), {"wght": wght})
        font.flavor = None
        name = font["name"]
        for rec in list(name.names):
            if rec.nameID in (16, 17, 21, 22, 25):
                name.removeNames(nameID=rec.nameID)
        # Regular and Bold use the RIBBI family name; Medium/SemiBold get their own family (16/17 keep the typographic one).
        ribbi = style in ("Regular", "Bold")
        name.setName(family if ribbi else f"{family} {style}", 1, 3, 1, 0x409)
        name.setName(style if ribbi else "Regular", 2, 3, 1, 0x409)
        name.setName(family, 16, 3, 1, 0x409)
        name.setName(style, 17, 3, 1, 0x409)
        name.setName(f"{family} {style}", 4, 3, 1, 0x409)
        name.setName(f"{family.replace(' ', '')}-{style}", 6, 3, 1, 0x409)
        font["OS/2"].usWeightClass = wght
        font["OS/2"].fsSelection = (font["OS/2"].fsSelection & ~0b1100001) | (0b100000 if style == "Bold" else 0b1000000 if style == "Regular" else 0)
        font["head"].macStyle = 1 if style == "Bold" else 0
        font.save(OUT / f"{family.replace(' ', '')}-{style}.ttf")
print("wrote", sorted(p.name for p in OUT.iterdir()))
