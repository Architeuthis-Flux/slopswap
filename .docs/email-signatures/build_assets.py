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

The shop logo, the other banner the page offers, is made here too, from the picture on the front page of
shop.jumperless.org (the "architeuthis-flux-nav" section there; the file is DirtyDeedsJumperlessbuttons.opt.svg in
the shop theme's assets, saved from the page's source):

  sig-shop-top.png, sig-shop-left.png, sig-shop-right.png   the wordmark's parts, links to the shop
  sig-shop-<figure>.png                                     one piece for each person and the dog, each its own link
  sig-shop-pop-<figure>.png                                 that figure alone, for the hover (it steps forward)

  python3 .docs/email-signatures/build_assets.py --out misc --shop DirtyDeedsJumperlessbuttons.opt.svg

With --shop and none of --icons, --font, --bg and --logo, only the shop logo's pictures are made. SHOP here and
SHOP in the page's script are the same numbers, and the page's figures have the boxes this prints.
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

# The shop logo, in the artwork's own pixels (1449 x 781). Above `top` it is all wordmark: one piece. Below, it is
# cut into columns at `cols`, a person in each but the first and last, which are the wordmark's ends. The dog sits
# under the third person, so that column is cut again at `dog`. A figure's name is its group's id in the SVG.
SHOP = {"w": 1449, "h": 781, "top": 275, "dog": 657,
        "cols": [0, 126, 334, 480, 735, 868, 950, 1135, 1335, 1449],
        "names": ["left", "jacketguy", "redlady", "chick", "cop", "child", "oldlady", "shirtguy", "right"],
        "groups": {"jacketguy": "JacketGuy", "redlady": "RedLady", "chick": "Chick", "dog": "Dog", "cop": "Cop",
                   "child": "Child", "oldlady": "OldLady", "shirtguy": "ShirtGuy"}}
SHOP_SHOWN = (230, 124)   # drawn this big, the artwork's shape to a whole pixel
SHOP_SCALE = 3            # and saved 3x: 690 x 372, sharp up to the widest the signature shows it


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


def shop(chrome: str, svg: Path, out: Path, whole: Path = None) -> dict:
    """The shop logo: drawn once see-through, given one palette and cut into its pieces; then each figure alone."""
    w, h = SHOP_SHOWN
    k = SHOP_SCALE
    text = svg.read_text(encoding="utf-8")
    page = ('<!doctype html><meta charset="utf-8"><body style="margin:0;background:transparent">'
            + text[text.index("<svg"):] + "</body>")
    alone = {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=chrome, args=["--no-sandbox"])
        pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=k)
        pg.set_content(page)
        pg.evaluate(f"""(() => {{ const s = document.querySelector('svg'); s.setAttribute('width', {w});
            s.setAttribute('height', {h}); s.style.display = 'block'; }})()""")
        pg.wait_for_timeout(1500)
        clip = {"x": 0, "y": 0, "width": w, "height": h}
        full = Image.open(io.BytesIO(pg.screenshot(omit_background=True, clip=clip))).convert("RGBA")
        # where each figure is, in the artwork's pixels
        boxes = pg.evaluate("""(groups) => { const s = document.querySelector('svg'), f = %d / s.getBoundingClientRect().width, o = {};
            for (const [name, id] of Object.entries(groups)) { const r = s.getElementById(id).getBoundingClientRect();
              o[name] = [Math.floor(r.left * f), Math.floor(r.top * f), Math.ceil(r.right * f), Math.ceil(r.bottom * f)]; }
            return o; }""" % SHOP["w"], SHOP["groups"])
        for name, gid in SHOP["groups"].items():
            pg.evaluate("""(id) => { for (const c of document.querySelector('svg').children)
                if (c.tagName !== 'defs') c.style.display = c.id === id ? '' : 'none'; }""", gid)
            pg.wait_for_timeout(150)
            alone[name] = Image.open(io.BytesIO(pg.screenshot(omit_background=True, clip=clip))).convert("RGBA")
        b.close()

    sizes = {}
    pal = to_palette(full)
    if whole:
        pal.save(whole)
    f = full.width / SHOP["w"]                       # the artwork's pixels to the saved picture's
    px = lambda v: round(v * f)
    top, dog = px(SHOP["top"]), px(SHOP["dog"])
    cuts = {"top": (0, 0, full.width, top)}
    for name, x0, x1 in zip(SHOP["names"], SHOP["cols"], SHOP["cols"][1:]):
        if name == "chick":
            cuts["chick"] = (px(x0), top, px(x1), dog)
            cuts["dog"] = (px(x0), dog, px(x1), full.height)
        else:
            cuts[name] = (px(x0), top, px(x1), full.height)
    for name, box in cuts.items():
        target = out / f"sig-shop-{name}.png"
        pal.crop(box).save(target)
        sizes[target.name] = target.stat().st_size
    # each figure alone, cut to its box: what steps forward on hover
    for name, (x0, y0, x1, y1) in boxes.items():
        target = out / f"sig-shop-pop-{name}.png"
        to_palette(alone[name].crop((int(x0 * f), int(y0 * f), -int(-x1 * f // 1), -int(-y1 * f // 1)))).save(target)
        sizes[target.name] = target.stat().st_size
    return {"shop_px": full.size, "figure_boxes": boxes, "bytes": sizes,
            "pieces_total": sum(v for n, v in sizes.items() if "pop" not in n),
            "pop_total": sum(v for n, v in sizes.items() if "pop" in n)}


def main() -> None:
    ap = argparse.ArgumentParser()
    for name in ("icons", "font", "bg", "logo"):
        ap.add_argument(f"--{name}", type=Path)
    ap.add_argument("--out", required=True, type=Path)
    ap.add_argument("--shop", type=Path, help="the shop logo's SVG: also make its pieces")
    ap.add_argument("--chrome", default="/usr/bin/google-chrome")
    ap.add_argument("--whole", type=Path, help="also save the uncut card here")
    ap.add_argument("--whole-shop", type=Path, help="also save the uncut shop logo here")
    a = ap.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    dock = [a.icons, a.font, a.bg, a.logo]
    if any(dock) and not all(dock):
        ap.error("--icons, --font, --bg and --logo go together")
    if not any(dock) and not a.shop:
        ap.error("nothing to make: give --icons, --font, --bg and --logo, or --shop, or all of them")
    if a.shop:
        print(json.dumps(shop(a.chrome, a.shop, a.out, a.whole_shop), indent=1))
    if not any(dock):
        return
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
