#!/usr/bin/env python3
"""Build screenshots/contact-sheets/<slug>.png: desktop (w1100) beside mobile (w300) per route."""
import os
from PIL import Image, ImageDraw, ImageFont

SITES = [
    ("overview", "Overview", ["/"]),
    ("business-development", "Business Development", ["/ai-solutions/business-development"]),
    ("estimation", "Estimation", ["/ai-solutions/estimation"]),
    ("project-management", "Project Management", ["/ai-solutions/project-management"]),
    ("document-intelligence", "Document Intelligence", ["/ai-solutions/document-intelligence"]),
    ("executive-assistant", "Executive Assistant", ["/ai-solutions/executive-assistant"]),
    ("roi", "ROI calculator", ["/roi-calculator"]),
    ("status", "Status", ["/status"]),
]
DW, MW, GUT, CAP, BG = 1100, 300, 40, 7000, (228, 228, 228)
TITLE_H = 70


def font(size, bold=False):
    name = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    for d in ("/usr/share/fonts/truetype/dejavu/", "/usr/share/fonts/dejavu/", ""):
        try:
            return ImageFont.truetype(d + name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def rname(r):
    return "home" if r == "/" else r.strip("/").replace("/", "-")


def load(path, width):
    if not os.path.exists(path):
        return None
    im = Image.open(path).convert("RGB")
    im = im.resize((width, max(1, round(im.height * width / im.width))), Image.LANCZOS)
    if im.height > CAP:
        im = im.crop((0, 0, width, CAP))
        d = ImageDraw.Draw(im)
        d.rectangle((0, CAP - 36, width, CAP), fill=(30, 30, 30))
        d.text((12, CAP - 28), "... continues", fill="white", font=font(16, True))
    return im


os.makedirs("screenshots/contact-sheets", exist_ok=True)
for slug, brand, routes in SITES:
    rows = []
    for r in routes:
        base = f"screenshots/{slug}/{rname(r)}"
        d, m = load(base + "-desktop.png", DW), load(base + "-mobile.png", MW)
        if d is None and m is None:
            print("skip (missing)", slug, r)
            continue
        rows.append((r, d, m))
    if not rows:
        continue
    width = GUT * 3 + DW + MW
    height = sum(TITLE_H + max(d.height if d else 0, m.height if m else 0) + GUT for _, d, m in rows) + GUT
    sheet = Image.new("RGB", (width, height), BG)
    dr = ImageDraw.Draw(sheet)
    y = GUT
    for r, d, m in rows:
        dr.rectangle((GUT, y, width - GUT, y + TITLE_H - 15), fill=(30, 30, 34))
        dr.text((GUT + 16, y + 10), f"{brand}  {r}", fill="white", font=font(24, True))
        t = "Desktop 1440 / Mobile 390"
        dr.text((width - GUT - 16 - dr.textlength(t, font=font(20)), y + 14), t, fill=(200, 200, 200), font=font(20))
        y += TITLE_H
        if d:
            sheet.paste(d, (GUT, y))
        if m:
            sheet.paste(m, (GUT * 2 + DW, y))
        y += max(d.height if d else 0, m.height if m else 0) + GUT
    out = f"screenshots/contact-sheets/{slug}.png"
    sheet.save(out)
    print("wrote", out, sheet.size)
