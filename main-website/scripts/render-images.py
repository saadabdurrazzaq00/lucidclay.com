"""Regenerate the share image and icons from the built site.

Needs: npm run build, then pip install playwright pillow && playwright install chromium
Writes into public/; run the build again afterwards.
"""
import pathlib
from playwright.sync_api import sync_playwright
from PIL import Image

root = pathlib.Path(__file__).resolve().parent.parent
mark = (root / "dist/mark.svg").read_text()
font = (root / "public/fonts/mona-sans.woff2").as_uri()
tmp = root / "dist/_share.html"
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    tmp.write_text(f"""<meta charset=utf-8><style>@font-face{{font-family:M;src:url({font});font-weight:200 900;font-stretch:75% 125%}}
    body{{margin:0;width:1200px;height:630px;background:#1450e0;color:#fff;font-family:M;position:relative;overflow:hidden}}
    svg{{position:absolute;right:56px;top:75px;height:480px;width:420px}}h1{{position:absolute;left:64px;bottom:130px;margin:0;width:660px;font:620 80px/.96 M;font-stretch:112%;letter-spacing:-.045em}}
    p{{position:absolute;left:64px;bottom:56px;margin:0;font:560 28px M}}</style><h1>Hard problems, shaped into clear software.</h1><p>Lucid Clay</p>{mark}""")
    page.goto(tmp.as_uri()); page.wait_for_timeout(500)
    page.screenshot(path=root / "public/share.png")
    browser.close()
tmp.unlink()

logo = Image.open(root / "public/logo.webp").convert("RGBA")
for size, name, bg in [(180, "apple-touch-icon.png", (255, 255, 255, 255)), (48, "favicon-48.png", (0, 0, 0, 0))]:
    canvas = Image.new("RGBA", (size, size), bg)
    inner = round(size * (0.74 if bg[3] else 1))
    im = logo.copy(); im.thumbnail((inner, inner), Image.LANCZOS)
    canvas.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2))
    canvas.save(root / "public" / name, optimize=True)
