#!/usr/bin/env python3
"""Build a three-panel contact sheet from proof-<rc>/steps.json and steps/*.png.

Usage: python3 scripts/contact-sheet-rc.py proof-<rc>/ [--out proof-<rc>/contact-sheet.png]
"""
import argparse
import json
import os
import sys
import textwrap

from PIL import Image, ImageDraw, ImageFont

W1, W2, W3 = 900, 260, 420
PAD = 10
MAX_H = 12000
PLACEHOLDER_H = 300
BG = (255, 255, 255)
GREY = (200, 200, 200)


def font(size):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


F = font(15)
FB = font(18)


def load_panel(path, width):
    if not os.path.exists(path):
        img = Image.new("RGB", (width, PLACEHOLDER_H), GREY)
        d = ImageDraw.Draw(img)
        d.text((10, PLACEHOLDER_H // 2), "missing", fill=(60, 60, 60), font=FB)
        return img
    im = Image.open(path).convert("RGB")
    h = max(1, round(im.height * width / im.width))
    return im.resize((width, h), Image.LANCZOS)


def text_panel(s, height):
    img = Image.new("RGB", (W3, height), (245, 245, 245))
    d = ImageDraw.Draw(img)
    result = str(s.get("result", ""))
    color = (0, 120, 0) if result.lower().startswith("pass") else (180, 0, 0)
    y = 8
    d.text((8, y), f"Step {s.get('step', '')}  [{result.upper()}]", fill=color, font=FB)
    y += 30
    for label in ("action", "expected", "actual"):
        d.text((8, y), label.capitalize() + ":", fill=(0, 0, 0), font=F)
        y += 20
        for line in textwrap.wrap(str(s.get(label, "")), 50) or [""]:
            if y > height - 20:
                d.text((8, y), "...", fill=(0, 0, 0), font=F)
                return img
            d.text((8, y), line, fill=(40, 40, 40), font=F)
            y += 18
        y += 8
    return img


def build_row(proof, s):
    n = int(s["step"]) if str(s["step"]).isdigit() else 0
    base = f"{n:02d}-{s['slug']}"
    p1 = load_panel(os.path.join(proof, "steps", f"{base}-1440.png"), W1)
    p2 = load_panel(os.path.join(proof, "steps", f"{base}-390.png"), W2)
    h = max(p1.height, p2.height, 260)
    row = Image.new("RGB", (W1 + W2 + W3 + 4 * PAD, h + PAD), BG)
    row.paste(p1, (PAD, 0))
    row.paste(p2, (W1 + 2 * PAD, 0))
    row.paste(text_panel(s, h), (W1 + W2 + 3 * PAD, 0))
    return row


def save_page(rows, path):
    width = rows[0].width
    page = Image.new("RGB", (width, sum(r.height for r in rows) + PAD), BG)
    y = PAD
    for r in rows:
        page.paste(r, (0, y))
        y += r.height
    page.save(path)
    print(f"{path} {page.width}x{page.height}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("proof")
    ap.add_argument("--out")
    a = ap.parse_args()
    proof = a.proof.rstrip("/")
    out = a.out or os.path.join(proof, "contact-sheet.png")
    with open(os.path.join(proof, "steps.json")) as f:
        steps = json.load(f)
    if not steps:
        sys.exit("steps.json is empty")
    stem, ext = os.path.splitext(out)
    pages, cur, h = [], [], PAD
    for s in steps:
        r = build_row(proof, s)
        if cur and h + r.height > MAX_H:
            pages.append(cur)
            cur, h = [], PAD
        cur.append(r)
        h += r.height
    pages.append(cur)
    for i, rows in enumerate(pages):
        save_page(rows, out if i == 0 else f"{stem}-{i + 1}{ext}")


if __name__ == "__main__":
    main()
