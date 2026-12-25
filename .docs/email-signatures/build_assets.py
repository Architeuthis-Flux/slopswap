#!/usr/bin/env python3
"""Make the images the email signature generator (misc/email-signatures.html) uses for "Find me on the internet".

Email cannot draw the dock on docs.jumperless.org (no CSS masks, no SVG, no reliable background pictures), so this
draws it once in a headless Chrome and saves plain PNGs:

  sig-icon-<name>.png, sig-icon-<name>-grey.png   one icon each, see-through, for the row of icons
  sig-icon-jumperless.png, ...-grey.png           the Jumperless mark at the same height, the link to jumperless.org
  sig-icon-discord-tall.png, ...-tall-grey.png    Discord drawn to the full height (its shape is wide and short)
  sig-findme-top.png, sig-findme-left.png,
  sig-findme-<name>.png, sig-findme-right.png     the card cut into pieces, so each icon is its own picture and link

Inputs (paths as arguments):
  --icons   folder of simple-icons SVGs      npm install simple-icons@10        (node_modules/simple-icons/icons)
  --font    Roboto Slab 700 woff2            npm install @fontsource/roboto-slab (files/roboto-slab-latin-700-normal.woff2)
  --bg      the dock's background            Jumperless-docs, docs/assets/BusinessCard2022Backpsd.png
  --logo    the Jumperless mark              Jumperless-docs, docs/assets/ColorJumpLogo200.png (the docs site's
                                             favicon is this picture at 16 px, too small to use itself)
  --out     where to write                   misc/

Needs: pip install playwright pillow, and a Chrome (--chrome /path/to/chrome).
The numbers in CARD and ICON_PX must match the same numbers in the page's script, and an icon that is not square has
its width there (its `w`) as this prints it.

A picture that changes shape gets a new name, and the old file stays where it is: emails already sent ask for the
old name at the old size. That is why the square Discord icon (sig-icon-discord.png, no longer made here) is still
in misc/ beside the tall one.

  python3 .docs/email-signatures/build_assets.py --out misc \
      --icons node_modules/simple-icons/icons \
      --font node_modules/@fontsource/roboto-slab/files/roboto-slab-latin-700-normal.woff2 \
      --bg ../Jumperless-docs/docs/assets/BusinessCard2022Backpsd.png \
      --logo ../Jumperless-docs/docs/assets/ColorJumpLogo200.png

The banner (misc/jumperless-signature.png, and the same file on docs.jumperless.org) is not made here: it is the
Dirty Deeds Jumperless artwork (Jumperless-docs, docs/assets/DirtyDeedsJumperlesssm.png) made 810 wide and saved
with 255 colours.
"""
import argparse
import base64
import io
import json
import re
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

# name (simple-icons file), colour in the rainbow set: the wordmark's letters, leaving out the navy and the yellow,
# which disappear on a dark and on a white mail window
ICONS = [("discord", "#FC0D16"), ("github", "#EB0189"), ("bluesky", "#8B138D"),
         ("twitter", "#0CAAE9"), ("mastodon", "#05A651"), ("youtube", "#F7931E")]
GREY = "#777777"
TALL = ["discord"]    # shapes much shorter than their square: in the row they are drawn to the full height, so wider
ICON_PX = 18          # size an icon is shown at in the row
ICON_SCALE = 4        # saved 4x for sharp screens

# the card, in the pixels it is shown at
CARD = {"w": 340, "h": 110, "top": 62, "cell": 44, "icon": 24, "icon_top": 8, "radius": 8, "title_px": 21, "title_top": 15}
CARD_SCALE = 3
TITLE = "Find Me On The Internet"


def svg_path(folder: Path, name: str) -> str:
    return re.search(r'<path d="([^"]+)"', (folder / f"{name}.svg").read_text()).group(1)


def data_uri(p: Path, mime: str) -> str:
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()


def shoot(chrome: str, html: str, w: int, h: int, scale: int) -> Image.Image:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome, args=["--no-sandbox"])
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=scale)
        pg.set_content(html)
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(200)
        png = pg.screenshot(omit_background=True, clip={"x": 0, "y": 0, "width": w, "height": h})
        b.close()
    return Image.open(io.BytesIO(png)).convert("RGBA")


def icons_sheet(paths: dict, colours: list) -> str:
    cells = "".join(
        f'<svg viewBox="0 0 24 24" width="{ICON_PX}" height="{ICON_PX}" style="position:absolute;left:{i * ICON_PX}px;top:0">'
        f'<path d="{paths[name]}" fill="{c}"/></svg>' for i, (name, c) in enumerate(colours))
    return f'<!doctype html><body style="margin:0;background:transparent">{cells}</body>'


def card_page(paths: dict, font: Path, bg: Path) -> str:
    c = CARD
    side = (c["w"] - len(ICONS) * c["cell"]) // 2
    icons = "".join(
        f'<svg viewBox="0 0 24 24" width="{c["icon"]}" height="{c["icon"]}" style="position:absolute;'
        f'left:{side + i * c["cell"] + (c["cell"] - c["icon"]) // 2}px;top:{c["top"] + c["icon_top"]}px">'
        f'<path d="{paths[name]}" fill="rgba(255,255,255,0.89)"/></svg>' for i, (name, _) in enumerate(ICONS))
    return f'''<!doctype html><meta charset="utf-8"><style>
@font-face {{ font-family:"Roboto Slab"; font-weight:700; src:url({data_uri(font, "font/woff2")}) format("woff2"); }}
body {{ margin:0; background:transparent; }}
.card {{ position:relative; width:{c["w"]}px; height:{c["h"]}px; border-radius:{c["radius"]}px; overflow:hidden;
  background:url({data_uri(bg, "image/png")}) center / cover no-repeat; }}
.card::before {{ content:""; position:absolute; inset:0; background:rgba(0,0,0,0.28); }}
.title {{ position:absolute; left:0; right:0; top:{c["title_top"]}px; margin:0; text-align:center; white-space:nowrap;
  font:700 {c["title_px"]}px/1.2 "Roboto Slab",Georgia,serif; color:#FFFFFFE4; }}
</style><div class="card"><p class="title">{TITLE}</p>{icons}</div>'''


def tall(chrome: str, d: str, colour: str) -> Image.Image:
    """One icon drawn so that its shape, not its square, is ICON_PX tall: as wide as that makes it, to a whole pixel."""
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome, args=["--no-sandbox"])
        pg = b.new_page(viewport={"width": 4 * ICON_PX, "height": ICON_PX}, device_scale_factor=ICON_SCALE)
        pg.set_content(f'<svg viewBox="0 0 24 24" width="24" height="24"><path d="{d}"/></svg>')
        x, y, w, h = pg.evaluate("(() => { const b = document.querySelector('path').getBBox(); return [b.x, b.y, b.width, b.height]; })()")
        wide = round(w * ICON_PX / h)
        pg.set_content(f'<!doctype html><body style="margin:0;background:transparent"><svg viewBox="{x} {y} {w} {h}" '
                       f'width="{wide}" height="{ICON_PX}" style="position:absolute;left:0;top:0"><path d="{d}" fill="{colour}"/></svg></body>')
        png = pg.screenshot(omit_background=True, clip={"x": 0, "y": 0, "width": wide, "height": ICON_PX})
        b.close()
    return Image.open(io.BytesIO(png)).convert("RGBA")


def mark(src: Path, out: Path) -> dict:
    """The Jumperless mark as an icon: as tall as the others and as wide as its shape asks, in its own colours and
    as a grey shape for the grey set. It is a picture already, so it is only made smaller."""
    im = Image.open(src).convert("RGBA")
    h = ICON_PX * ICON_SCALE
    w = round(im.width * h / im.height / ICON_SCALE) * ICON_SCALE          # a whole number of pixels when shown
    small = im.resize((w, h), Image.LANCZOS)
    grey = Image.new("RGBA", small.size, tuple(int(GREY[i:i + 2], 16) for i in (1, 3, 5)) + (0,))
    grey.putalpha(small.getchannel("A"))
    sizes = {}
    for name, picture in (("sig-icon-jumperless.png", small), ("sig-icon-jumperless-grey.png", grey)):
        picture.save(out / name)
        sizes[name] = (out / name).stat().st_size
    return {"shown_at": [w // ICON_SCALE, ICON_PX], "bytes": sizes}


def to_palette(im: Image.Image) -> Image.Image:
    """255 colours and see-through, in one palette for the whole card, so the pieces cut from it meet without a seam."""
    return im.quantize(colors=255, method=Image.FASTOCTREE, dither=Image.FLOYDSTEINBERG)


def main() -> None:
    ap = argparse.ArgumentParser()
    for name in ("icons", "font", "bg", "logo", "out"):
        ap.add_argument(f"--{name}", required=True, type=Path)
    ap.add_argument("--chrome", default="/usr/bin/google-chrome")
    ap.add_argument("--whole", type=Path, help="also save the uncut card here")
    a = ap.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    paths = {name: svg_path(a.icons, name) for name, _ in ICONS}
    sizes, shown = {}, {}

    # the row of icons: one sheet per colour set, cut into squares
    for suffix, colours in (("", ICONS), ("-grey", [(n, GREY) for n, _ in ICONS])):
        sheet = shoot(a.chrome, icons_sheet(paths, colours), ICON_PX * len(ICONS), ICON_PX, ICON_SCALE)
        s = ICON_PX * ICON_SCALE
        for i, (name, colour) in enumerate(colours):
            if name in TALL:
                f = a.out / f"sig-icon-{name}-tall{suffix}.png"
                picture = tall(a.chrome, paths[name], colour)
                shown[f.name] = [picture.width // ICON_SCALE, ICON_PX]
            else:
                f = a.out / f"sig-icon-{name}{suffix}.png"
                picture = sheet.crop((i * s, 0, (i + 1) * s, s))
            picture.save(f)
            sizes[f.name] = f.stat().st_size

    made = mark(a.logo, a.out)
    sizes.update(made["bytes"])
    shown["sig-icon-jumperless.png"] = made["shown_at"]

    # the card: drawn whole, given one palette, then cut
    c, k = CARD, CARD_SCALE
    whole = shoot(a.chrome, card_page(paths, a.font, a.bg), c["w"], c["h"], k)
    pal = to_palette(whole)
    if a.whole:                                  # the uncut card, to look at; not used by the page
        pal.save(a.whole)
    side = (c["w"] - len(ICONS) * c["cell"]) // 2
    cuts = {"top": (0, 0, c["w"], c["top"]), "left": (0, c["top"], side, c["h"]),
            "right": (c["w"] - side, c["top"], c["w"], c["h"])}
    for i, (name, _) in enumerate(ICONS):
        cuts[name] = (side + i * c["cell"], c["top"], side + (i + 1) * c["cell"], c["h"])
    for name, box in cuts.items():
        f = a.out / f"sig-findme-{name}.png"
        pal.crop(tuple(v * k for v in box)).save(f)
        sizes[f.name] = f.stat().st_size
    print(json.dumps({"card_px": whole.size, "side": side, "not_square_shown_at": shown, "bytes": sizes, "card_total": sum(v for n, v in sizes.items() if "findme" in n),
                      "icons_total": sum(v for n, v in sizes.items() if "icon" in n)}, indent=1))


if __name__ == "__main__":
    main()
