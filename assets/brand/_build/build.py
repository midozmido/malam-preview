# -*- coding: utf-8 -*-
# مولّد عدّة هوية مَعْلَم: باترنز + أيقونات + أشكال. شغّله: python prototype/assets/brand/_build/build.py
# كل الملفات بتتولد من هنا، فأي تعديل يتعمل هنا وبعدين يتعاد التشغيل (ماتعدّلش الـSVG بإيدك).
import os, math, random, json

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
INK, INK2, PAPER, ORANGE, MINT, YELLOW = "#012730", "#0a3540", "#DEE9E6", "#F15C31", "#6CC7B4", "#E0C93A"

# ورقتين علامة الشعار (من ملف الشعار الرسمي): A فوق يمين، B تحت شمال
LEAF_A = "M105,0 L0,0 L83,157 L253,157 L200,57 C182,22 145,0 105,0 Z"
LEAF_B = "M148,0 L253,0 L170,157 L0,157 L53,57 C71,22 108,0 148,0 Z"
LW, LH, STEP, ROW = 253, 157, 263, 163  # عرض الورقة، ارتفاعها، خطوة التكرار، نزلة الصف التاني


def w(rel, s):
    p = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8", newline="\n") as f:
        f.write(s.strip() + "\n")


def svg(vb, body, wh=None, extra=""):
    x, y, ww, hh = vb
    wh = wh or (ww, hh)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {ww} {hh}" width="{wh[0]}" height="{wh[1]}" {extra}>{body}</svg>'


def diamond(cx, cy, h, fill, op=1, extra=""):
    # نقطة الشعار: مربع مدوّر الأركان متلفّف 45
    r = round(h * 0.46, 2)
    o = f' opacity="{op}"' if op != 1 else ""
    return f'<rect x="{-h}" y="{-h}" width="{2*h}" height="{2*h}" rx="{r}" transform="translate({cx} {cy}) rotate(45)" fill="{fill}"{o}{extra}/>'


# ---------------------------------------------------------------- الباترنز
MANIFEST = {"patterns": [], "icons": [], "shapes": []}


def pat(name, ar, tile, make, note):
    for mode in ("dark", "light"):
        fg = PAPER if mode == "dark" else INK
        w(f"patterns/pattern-{name}-{mode}.svg", svg((0, 0, tile[0], tile[1]), make(mode, fg)))
    MANIFEST["patterns"].append({"name": name, "ar": ar, "w": tile[0], "h": tile[1], "note": note})


def p_tile(mode, fg):
    # بلاطة العلامة: ورق الشعار متعشّق في بعضه، وواحدة بس مليانة برتقالي
    W, H = STEP * 3, ROW * 4
    o = []
    for j in range(-1, 3):
        for i in range(-1, 4):
            ax, ay = 170 + STEP * i, ROW * 2 * j
            bx, by = STEP * i, ROW + ROW * 2 * j
            for kind, d, x, y in (("a", LEAF_A, ax, ay), ("b", LEAF_B, bx, by)):
                ii, jj = i % 3, j % 2
                if kind == "a" and ii == 1 and jj == 0:
                    o.append(f'<path d="{d}" transform="translate({x} {y})" fill="{ORANGE}"/>')
                elif (kind == "b" and ii == 2 and jj == 1) or (kind == "a" and ii == 0 and jj == 1):
                    o.append(f'<path d="{d}" transform="translate({x} {y})" fill="{fg}" fill-opacity=".05" stroke="{fg}" stroke-opacity=".2" stroke-width="2"/>')
                else:
                    o.append(f'<path d="{d}" transform="translate({x} {y})" fill="none" stroke="{fg}" stroke-opacity=".14" stroke-width="2"/>')
    return "".join(o)


def p_row(mode, fg):
    # صف العلامات (باترن الدليل): 6 فوق و6 تحت حدود بس وواحدة مليانة. بيتكرر بالعرض
    st = ORANGE if mode == "dark" else INK
    so = "1" if mode == "dark" else ".55"
    o = []
    for i in range(-1, 7):
        fa = ORANGE if i % 6 == 3 else "none"
        o.append(f'<path d="{LEAF_A}" transform="translate({170+STEP*i} 8)" fill="{fa}" stroke="{ORANGE if fa!="none" else st}" stroke-opacity="{1 if fa!="none" else so}" stroke-width="2.5"/>')
        o.append(f'<path d="{LEAF_B}" transform="translate({STEP*i} {8+ROW})" fill="none" stroke="{st}" stroke-opacity="{so}" stroke-width="2.5"/>')
    return "".join(o)


def p_trail(mode, fg):
    # الدرب المنقّط: دربين نقط رايحين جايين، وعلى كل درب مَعْلَم برتقالي
    W, H = 640, 320
    o = []
    for (y0, amp, ph, r, mark) in ((92, 44, 0.0, 2.6, 11), (236, 30, 2.3, 2.0, 30)):
        for k in range(40):
            x = k * 16 + 8
            y = y0 + amp * math.sin(2 * math.pi * x / W + ph)
            op = 0.16 + 0.26 * (0.5 + 0.5 * math.sin(2 * math.pi * x / W + ph + 1.2))
            if k == mark:
                o.append(f'<circle cx="{x}" cy="{y:.1f}" r="15" fill="none" stroke="{ORANGE}" stroke-opacity=".45" stroke-width="1.2"/>')
                o.append(diamond(x, round(y, 1), 6.2, ORANGE))
            elif abs(k - mark) == 1:
                continue
            else:
                o.append(f'<circle cx="{x}" cy="{y:.1f}" r="{r}" fill="{fg}" fill-opacity="{op:.2f}"/>')
    return "".join(o)


def p_horizon(mode, fg):
    # أفق الكوكب: حواف كواكب فوق بعض زي قشر السمك، وكل حافة منوّرة من اليمين بس
    W, H, R = 480, 240, 300
    defs, o = [], []
    n = 0
    for j in range(-1, 3):
        for (cx, cy) in ((240, 330 + H * j), (0, 450 + H * j), (480, 450 + H * j)):
            n += 1
            x0, x1, yc = cx - 240, cx + 240, cy - 180
            defs.append(f'<linearGradient id="h{n}" gradientUnits="userSpaceOnUse" x1="{x0}" y1="0" x2="{x1}" y2="0"><stop offset="0" stop-color="{fg}" stop-opacity="0"/><stop offset=".3" stop-color="{fg}" stop-opacity=".16"/><stop offset=".62" stop-color="{fg}" stop-opacity=".22"/><stop offset=".84" stop-color="{ORANGE}" stop-opacity=".95"/><stop offset="1" stop-color="{ORANGE}" stop-opacity="0"/></linearGradient>')
            o.append(f'<path d="M{x0} {yc} A{R} {R} 0 0 1 {x1} {yc}" fill="none" stroke="url(#h{n})" stroke-width="2"/>')
            o.append(f'<path d="M{x0+26} {yc+3} A{R-14} {R-14} 0 0 1 {x1-26} {yc+3}" fill="none" stroke="url(#h{n})" stroke-opacity=".35" stroke-width="1"/>')
    # نجمتين صغيرين تحت كل حافة
    for (x, y, h, op) in ((120, 118, 2.2, .35), (372, 96, 1.6, .28), (60, 218, 1.6, .25), (300, 206, 2.4, .32)):
        o.append(diamond(x, y, h, fg, op))
    return "<defs>" + "".join(defs) + "</defs>" + "".join(o)


def p_grid(mode, fg):
    # شبكة المعيّن: خطوط بميل ورقة الشعار، وعند كل تقاطع نقطة الشعار
    cw, ch = 84, 160
    W, H = cw * 3, ch * 2
    o = []
    for i in range(-1, 4):
        for j in range(0, 2):
            x, y = cw * i, ch * j
            o.append(f'<path d="M{x} {y} L{x+cw} {y+ch} M{x+cw} {y} L{x} {y+ch}" stroke="{fg}" stroke-opacity=".1" stroke-width="1.5" fill="none"/>')
    for j in range(0, 3):
        for i in range(0, 4):
            o.append(diamond(cw * i, ch * j, 4.2, fg, .3))
    for j in range(0, 2):
        for i in range(0, 3):
            cx, cy = cw * i + cw / 2, ch * j + ch / 2
            if i == 1 and j == 0:
                o.append(f'<circle cx="{cx}" cy="{cy}" r="16" fill="none" stroke="{ORANGE}" stroke-opacity=".4" stroke-width="1.2"/>')
                o.append(diamond(cx, cy, 7, ORANGE))
            else:
                o.append(diamond(cx, cy, 4.2, fg, .3))
    return "".join(o)


def p_stars(mode, fg):
    # سما النجوم: نجوم معيّنة صغيرة متوزعة، وواحدة برتقالي
    rnd = random.Random(27)
    W = H = 480
    o, pts = [], []
    while len(pts) < 46:
        x, y = rnd.uniform(14, W - 14), rnd.uniform(14, H - 14)
        if all((x - a) ** 2 + (y - b) ** 2 > 40 ** 2 for a, b in pts):
            pts.append((x, y))
    for k, (x, y) in enumerate(pts):
        if k == 7:
            o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="12" fill="none" stroke="{ORANGE}" stroke-opacity=".4" stroke-width="1"/>')
            o.append(diamond(round(x, 1), round(y, 1), 4.6, ORANGE))
        elif k % 3 == 0:
            o.append(diamond(round(x, 1), round(y, 1), round(rnd.uniform(1.6, 3.0), 1), fg, round(rnd.uniform(.25, .5), 2)))
        else:
            o.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rnd.uniform(.8,1.7):.1f}" fill="{fg}" fill-opacity="{rnd.uniform(.18,.42):.2f}"/>')
    return "".join(o)


pat("mark-tile", "بلاطة العلامة", (STEP * 3, ROW * 4), p_tile, "خلفية أقسام كاملة. بتتكرر في الاتجاهين")
pat("mark-row", "صف العلامات", (STEP * 6, ROW * 2 + 16), p_row, "شريط واحد بالعرض (repeat-x)، وده باترن الدليل الرسمي")
pat("trail", "الدرب المنقّط", (640, 320), p_trail, "خلفية هادية ورا النصوص. بتتكرر في الاتجاهين")
pat("horizon", "أفق الكوكب", (480, 240), p_horizon, "خلفية الأقسام الغامقة والفوتر. بتتكرر في الاتجاهين")
pat("diamond-grid", "شبكة المعيّن", (84 * 3, 160 * 2), p_grid, "خلفية كروت وجداول. بتتكرر في الاتجاهين")
pat("stars", "سما النجوم", (480, 480), p_stars, "ورا الكوكب والهيرو. بتتكرر في الاتجاهين")

# ---------------------------------------------------------------- الأيقونات
# كل أيقونة: شبكة 64، خط 3.1 مدوّر، ركن واحد كبير فوق يمين زي ورقة الشعار، ونقطة الشعار البرتقالي
BOX = "M17 10 H40 a14 14 0 0 1 14 14 V47 a7 7 0 0 1 -7 7 H17 a7 7 0 0 1 -7 -7 V17 a7 7 0 0 1 7 -7 Z"
ICONS = [
    # (الاسم، العربي، المجموعة، [مسارات]، (cx, cy, half))
    ("ads", "الحملات الإعلانية", "خدمات", ["M27 17 L45 27 V37 L27 47 Z", "M45 27.5 H49 a4.5 4.5 0 0 1 0 9 H45", "M36 42.5 L38 51 H43.5", "M20.5 24.5 L15 32 L20.5 39.5"], (8, 32, 3.8)),
    ("web", "تصميم وبرمجة المواقع", "خدمات", ["M15 12 H42 a14 14 0 0 1 14 14 V45 a7 7 0 0 1 -7 7 H15 a7 7 0 0 1 -7 -7 V19 a7 7 0 0 1 7 -7 Z", "M8 23 H55.6", "M14 17.5 H21", "M26.5 31 L21 37.5 L26.5 44", "M37.5 31 L43 37.5 L37.5 44"], (32, 37.5, 3.2)),
    ("brand", "تصميم الهوية البصرية", "خدمات", ["M10 49 C13 32 21 21 32 21 C43 21 51 32 54 49", "M13.5 21 H26 M38 21 H50.5", "M11 18.4 a2.6 2.6 0 1 0 .01 0 Z", "M53 18.4 a2.6 2.6 0 1 0 .01 0 Z", "M7.5 49 h5 M51.5 49 h5"], (32, 21, 4.2)),
    ("social", "إدارة السوشيال ميديا", "خدمات", ["M18 13 H39 a15 15 0 0 1 15 15 V36 a8 8 0 0 1 -8 8 H31 L21 53 V44 H18 a8 8 0 0 1 -8 -8 V21 a8 8 0 0 1 8 -8 Z", "M19 24.5 H40", "M19 33 H30", "M52 3.5 L55.5 7 L52 10.5 L48.5 7 Z"], (37.5, 33, 3.2)),
    ("video", "تصوير وإنتاج الفيديو", "خدمات", ["M10 21 V15 a5 5 0 0 1 5 -5 H21", "M43 10 H49 a5 5 0 0 1 5 5 V21", "M54 43 V49 a5 5 0 0 1 -5 5 H43", "M21 54 H15 a5 5 0 0 1 -5 -5 V43", "M26.5 24.5 L41 33 L26.5 41.5 Z"], (45, 19, 3.1)),
    ("consult", "الاستشارات التسويقية", "خدمات", ["M32 10 a22 22 0 1 0 .01 0 Z", "M32 14.5 V17.5 M32 46.5 V49.5 M14.5 32 H17.5 M46.5 32 H49.5", "M32 19 L37 32 L32 45 L27 32 Z"], (44.6, 14, 4)),

    ("contact", "تواصل", "تواصل", ["M18 13 H39 a15 15 0 0 1 15 15 V36 a8 8 0 0 1 -8 8 H31 L21 53 V44 H18 a8 8 0 0 1 -8 -8 V21 a8 8 0 0 1 8 -8 Z", "M21.5 28.5 h.01", "M30.5 28.5 h.01"], (40.5, 28.5, 3.4)),
    ("whatsapp", "واتساب", "تواصل", ["M10.5 54 L15.8 43 A21 21 0 1 1 24.1 50 Z", "M26 22.5 C24.5 31.5 32.5 39.5 41.5 38 L43 33.5 L37.5 31.5 L35.5 34 C33 33 31 31 30 28.5 L32.5 26.5 L30.5 21 Z"], (43.5, 21, 3.2)),
    ("phone", "جوال", "تواصل", ["M24 8 H36 a9 9 0 0 1 9 9 V51 a5 5 0 0 1 -5 5 H24 a5 5 0 0 1 -5 -5 V13 a5 5 0 0 1 5 -5 Z", "M27.5 15 H32.5"], (32, 47.5, 3.2)),
    ("mail", "بريد", "تواصل", ["M16 15 H42 a12 12 0 0 1 12 12 V43 a6 6 0 0 1 -6 6 H16 a6 6 0 0 1 -6 -6 V21 a6 6 0 0 1 6 -6 Z", "M12 21 L26.5 31.5", "M37.5 31.5 L52 21.5"], (32, 34.5, 3.8)),
    ("location", "موقع", "تواصل", ["M32 56 C22 44 15 36 15 27 a17 17 0 0 1 34 0 C49 36 42 44 32 56 Z"], (32, 27, 4.4)),
    ("calendar", "تقويم", "تواصل", ["M16 14 H42 a12 12 0 0 1 12 12 V46 a6 6 0 0 1 -6 6 H16 a6 6 0 0 1 -6 -6 V20 a6 6 0 0 1 6 -6 Z", "M10 25.5 H53.5", "M22 9 V17", "M39 9 V17", "M19.5 34 H24 M30 34 H34.5 M19.5 43 H24"], (41.5, 39, 3.8)),
    ("clock", "ساعات العمل", "تواصل", ["M32 10 a22 22 0 1 0 .01 0 Z", "M32 21 V32 L40.5 37.5"], (32, 10, 3.8)),
    ("globe", "اللغة", "تواصل", ["M32 10 a22 22 0 1 0 .01 0 Z", "M10 32 H54", "M32 10 C22 18 22 46 32 54", "M32 10 C42 18 42 46 32 54"], (47.6, 16.4, 3.8)),

    ("arrow", "سهم (للأمام)", "واجهة", ["M45 32 H15", "M26 21 L15 32 L26 43"], (52, 32, 3.4)),
    ("arrow-up", "سهم مايل", "واجهة", ["M44 44 L19 19", "M19 38 V19 H38"], (49.5, 49.5, 3.4)),
    ("chevron", "فتح وقفل", "واجهة", ["M18 28 L32 42 L46 28"], (32, 18, 3.4)),
    ("menu", "قايمة", "واجهة", ["M14 20 H50", "M27 32 H50", "M14 44 H50"], (17, 32, 3.4)),
    ("close", "قفل", "واجهة", ["M17 17 L26.5 26.5 M37.5 37.5 L47 47", "M47 17 L37.5 26.5 M26.5 37.5 L17 47"], (32, 32, 3.8)),
    ("plus", "زوّد", "واجهة", ["M32 14 V25 M32 39 V50", "M14 32 H25 M39 32 H50"], (32, 32, 3.8)),
    ("check", "تمام", "واجهة", ["M32 10 a22 22 0 1 0 .01 0 Z", "M22 32.5 L29.5 40 L42.5 25"], (47.6, 16.4, 3.8)),
    ("lock", "قفل وأمان", "واجهة", ["M21 28 H39 a9 9 0 0 1 9 9 V49 a5 5 0 0 1 -5 5 H21 a5 5 0 0 1 -5 -5 V33 a5 5 0 0 1 5 -5 Z", "M23 28 V21 a9 9 0 0 1 18 0 V28"], (32, 41, 3.8)),
    ("search", "بحث", "واجهة", ["M28 12 a16 16 0 1 0 .01 0 Z", "M40 40 L52 52"], (28, 28, 3.8)),
    ("download", "تحميل", "واجهة", ["M32 17 V38", "M21.5 28 L32 38.5 L42.5 28", "M12 44 V47 a6 6 0 0 0 6 6 H46 a6 6 0 0 0 6 -6 V44"], (32, 10, 3.4)),
    ("share", "مشاركة", "واجهة", ["M46 10.5 a5.5 5.5 0 1 0 .01 0 Z", "M18 26.5 a5.5 5.5 0 1 0 .01 0 Z", "M23 29.2 L41 18.8", "M23 34.8 L41 45.2"], (46, 48, 4.2)),
    ("play", "تشغيل", "واجهة", ["M32 10 a22 22 0 1 0 .01 0 Z", "M27.5 22.5 L43 32 L27.5 41.5 Z"], (16.4, 47.6, 3.8)),
    ("link", "رابط", "واجهة", ["M30 20 L34 16 a9.9 9.9 0 0 1 14 14 L44 34", "M34 44 L30 48 a9.9 9.9 0 0 1 -14 -14 L20 30"], (32, 32, 3.6)),
    ("user", "الفريق", "واجهة", ["M32 12 a9.5 9.5 0 1 0 .01 0 Z", "M12 54 C13 42 21 37 32 37 C43 37 51 42 52 54"], (48, 15, 3.4)),

    ("real-estate", "العقار", "قطاعات", ["M18 54 V17 a7 7 0 0 1 7 -7 H32 a14 14 0 0 1 14 14 V54", "M10 54 H54", "M26 22 H30 M26 31 H30 M35.5 31 H39.5"], (32, 44.5, 3.8)),
    ("cafe", "الكافيهات والمطاعم", "قطاعات", ["M13 22 H45 V37 a13 13 0 0 1 -13 13 H26 a13 13 0 0 1 -13 -13 Z", "M45 26 H48 a6 6 0 0 1 0 12 H45", "M11 56 H47", "M23 8 C26 10.5 20 13 23 15.5"], (34.5, 11.5, 3.4)),
    ("health", "الصحة والعمل الخيري", "قطاعات", ["M32 53 C20 44 10.5 36 10.5 25.5 a10.75 10.75 0 0 1 21.5 -3 a10.75 10.75 0 0 1 21.5 3 C53.5 36 44 44 32 53 Z"], (32, 32, 4.2)),
    ("education", "التعليم", "قطاعات", ["M32 13 L56 24.5 L32 36 L8 24.5 Z", "M18 30 V41.5 C22 47 42 47 46 41.5 V30", "M56 24.5 V37"], (56, 42.5, 3.4)),
    ("cars", "السيارات", "قطاعات", ["M14 41.5 H9 V34.5 a4 4 0 0 1 4 -4 H17.5 L23 20 H36 a10 10 0 0 1 8.7 5 L48 30.5 H51 a5 5 0 0 1 5 5 V41.5 H50", "M25 41.5 H39", "M17.5 30.5 H48", "M19.5 36.5 a5.5 5.5 0 1 0 .01 0 Z"], (44.5, 42, 4.2)),
    ("transport", "النقل", "قطاعات", ["M8 42 V20 a4 4 0 0 1 4 -4 H29 a8 8 0 0 1 8 8 V42", "M37 26 H45.5 L55 35.5 V42 H51", "M8 42 H12 M24 42 H39", "M18 37.5 a5.5 5.5 0 1 0 .01 0 Z", "M45 37.5 a5.5 5.5 0 1 0 .01 0 Z"], (22.5, 28.5, 3.8)),
    ("energy", "الطاقة", "قطاعات", ["M35 8 L15 35 H30 L27 56 L48 28 H33.5 Z"], (50, 13, 3.4)),
    ("jewelry", "المجوهرات", "قطاعات", ["M20 12 H44 L54 26 L32 54 L10 26 Z", "M10 26 H54", "M25 26 L32 53 L39 26"], (32, 19, 3.4)),
    ("jobs", "التوظيف", "قطاعات", ["M16 21 H42 a12 12 0 0 1 12 12 V46 a6 6 0 0 1 -6 6 H16 a6 6 0 0 1 -6 -6 V27 a6 6 0 0 1 6 -6 Z", "M24 21 V16 a4 4 0 0 1 4 -4 H36 a4 4 0 0 1 4 4 V21", "M10 35 H26 M38 35 H54"], (32, 35, 3.8)),

    ("step-listen", "نسمع ونشخص", "الطريقة", ["M20 26 a15 15 0 0 1 30 0 C50 35 42 37 42 45 a8 8 0 0 1 -15 4", "M27 27 a8 8 0 0 1 16 0"], (35, 30, 3.4)),
    ("step-plan", "نقرر ونخطط", "الطريقة", ["M38 36 V11", "M38 12 H52 L47.5 18.5 L52 25 H38", ("M19 46 C22 34 34 46 38 36", 'stroke-dasharray=".1 6.6"')], (14, 50, 4)),
    ("step-do", "ننفذ", "الطريقة", ["M54 10 L8 28 L26 36 L34 54 Z", "M26 36 L54 10"], (15.5, 48.5, 3.6)),
    ("step-measure", "نقيس ونعدل", "الطريقة", ["M10 12 V48 a6 6 0 0 0 6 6 H54", "M19 42 L28 31 L36 37 L46 23.5"], (50, 18.5, 4)),
    ("flag", "المَعْلَم", "الطريقة", ["M22 54 V10", "M22 12 H40 a10 10 0 0 1 10 10 V32 H22", "M12 54 H40"], (36, 22, 3.8)),
    ("target", "الهدف", "الطريقة", ["M32 10 a22 22 0 1 0 .01 0 Z", "M32 21 a11 11 0 1 0 .01 0 Z"], (32, 32, 4.2)),
]

symbols = []
for name, ar, group, paths, (cx, cy, h) in ICONS:
    body = ""
    for p in paths:
        d, ex = (p, "") if isinstance(p, str) else p
        body += f'<path d="{d}"{(" " + ex) if ex else ""}/>'
    r = round(h * .46, 2)
    dot = f'<rect class="ico__dot" x="{-h}" y="{-h}" width="{2*h}" height="{2*h}" rx="{r}" transform="translate({cx} {cy}) rotate(45)" fill="{ORANGE}" stroke="none"/>'
    inner = f'<g class="ico__line">{body}</g>{dot}'
    attrs = f'fill="none" color="{INK}" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"'
    w(f"icons/{name}.svg", svg((0, 0, 64, 64), inner, extra=attrs))
    symbols.append(f'<symbol id="i-{name}" viewBox="0 0 64 64">{inner}</symbol>')
    MANIFEST["icons"].append({"name": name, "ar": ar, "group": group})
w("icons/sprite.svg", f'<svg xmlns="http://www.w3.org/2000/svg" style="display:none">{"".join(symbols)}</svg>')

# ---------------------------------------------------------------- الأشكال
MARK = f'<path d="{LEAF_A}" transform="translate(170 0)"/><path d="{LEAF_B}" transform="translate(0 {ROW})"/>'
GLASS_DEFS = (
    '<linearGradient id="gl" x1=".95" y1="0" x2=".1" y2="1"><stop offset="0" stop-color="#FFB08A"/><stop offset=".28" stop-color="#F9703F"/><stop offset=".62" stop-color="#F15C31"/><stop offset="1" stop-color="#A9300F"/></linearGradient>'
    '<linearGradient id="rim" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#FFD2BC" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
    '<radialGradient id="core" cx=".62" cy=".3" r=".7"><stop offset="0" stop-color="#FFE1CF" stop-opacity=".75"/><stop offset=".5" stop-color="#FF8A55" stop-opacity=".18"/><stop offset="1" stop-color="#F15C31" stop-opacity="0"/></radialGradient>'
    '<filter id="sh" x="-30%" y="-30%" width="160%" height="190%"><feGaussianBlur stdDeviation="16"/></filter>'
)


def glass(paths_fn, vb, shadow):
    # خامة عنصر الهوية في الدليل: زجاج برتقالي منوّر من فوق يمين، حافته بتلمع، وتحته ضل
    return svg(vb, f'<defs>{GLASS_DEFS}</defs>{shadow}<g fill="url(#gl)">{paths_fn}</g><g fill="url(#core)">{paths_fn}</g><g fill="none" stroke="url(#rim)" stroke-width="3">{paths_fn}</g>')


def shape(name, ar, s, size, note):
    w(f"shapes/{name}.svg", s)
    MANIFEST["shapes"].append({"name": name, "ar": ar, "w": size[0], "h": size[1], "note": note})


shape("mark", "علامة الشعار (الورقتين)", svg((0, 0, 423, 320), f'<g fill="{ORANGE}">{MARK}</g>'), (423, 320), "العنصر البصري الأساسي. برتقالي مسطح")
shape("mark-outline", "العلامة حدود", svg((-4, -4, 431, 328), f'<g fill="none" stroke="{ORANGE}" stroke-width="3">{MARK}</g>'), (431, 328), "على الخلفيات الغامقة والفاتحة")
shape("mark-glass", "العلامة زجاج", glass(MARK, (-50, -40, 523, 440), f'<g fill="#000" opacity=".4" filter="url(#sh)" transform="translate(-22 46)">{MARK}</g>'), (523, 440), "بطل الهيرو والأقسام المهمة. منوّرة من فوق يمين")
shape("leaf-a", "الورقة العليا", svg((0, 0, LW, LH), f'<path d="{LEAF_A}" fill="{ORANGE}"/>'), (LW, LH), "نص العلامة، وقناع للصور")
shape("leaf-b", "الورقة السفلى", svg((0, 0, LW, LH), f'<path d="{LEAF_B}" fill="{ORANGE}"/>'), (LW, LH), "نص العلامة، وقناع للصور")
shape("leaf-glass", "ورقة زجاج", glass(f'<path d="{LEAF_A}"/>', (-40, -30, 333, 257), f'<path d="{LEAF_A}" fill="#000" opacity=".4" filter="url(#sh)" transform="translate(-16 34)"/>'), (333, 257), "عنصر عايم في الخلفية")
DIA = '<rect x="-70" y="-70" width="140" height="140" rx="32" transform="translate(100 100) rotate(45)"/>'
shape("diamond", "نقطة الشعار (المعيّن)", svg((0, 0, 200, 200), f'<g fill="{ORANGE}">{DIA}</g>'), (200, 200), "النقطة اللي في آخر الشعار. للعلامات والنقط")
shape("diamond-glass", "المعيّن زجاج", glass(DIA, (-30, -20, 260, 270), f'<g fill="#000" opacity=".4" filter="url(#sh)" transform="translate(-10 34)">{DIA}</g>'), (260, 270), "زرار أو علامة بارزة")

# الكوكب: كرة منوّرة من فوق يمين بس، والباقي بيدوب في الكحلي
planet = svg((0, 0, 600, 600), (
    '<defs>'
    '<radialGradient id="pb" cx=".72" cy=".24" r=".95"><stop offset="0" stop-color="#FFC9A8"/><stop offset=".12" stop-color="#FF8D5A"/><stop offset=".3" stop-color="#F15C31"/><stop offset=".52" stop-color="#8E2D17"/><stop offset=".74" stop-color="#0c2c35"/><stop offset="1" stop-color="#012730"/></radialGradient>'
    '<radialGradient id="pg" cx=".5" cy=".5" r=".5"><stop offset=".7" stop-color="#F15C31" stop-opacity=".5"/><stop offset=".86" stop-color="#F15C31" stop-opacity=".12"/><stop offset="1" stop-color="#F15C31" stop-opacity="0"/></radialGradient>'
    '<linearGradient id="pr" x1="1" y1="0" x2=".2" y2=".8"><stop offset="0" stop-color="#FFE3D2" stop-opacity=".95"/><stop offset=".5" stop-color="#FF9A6B" stop-opacity=".3"/><stop offset="1" stop-color="#FF9A6B" stop-opacity="0"/></linearGradient>'
    '<clipPath id="pc"><circle cx="300" cy="300" r="210"/></clipPath>'
    '</defs>'
    '<circle cx="330" cy="270" r="285" fill="url(#pg)"/>'
    '<circle cx="300" cy="300" r="210" fill="url(#pb)"/>'
    '<g clip-path="url(#pc)" fill="none" stroke="#FFD2BC" stroke-opacity=".12" stroke-width="1.5"><ellipse cx="300" cy="300" rx="210" ry="64" transform="rotate(-24 300 300)"/><ellipse cx="300" cy="300" rx="210" ry="128" transform="rotate(-24 300 300)"/></g>'
    '<circle cx="300" cy="300" r="209" fill="none" stroke="url(#pr)" stroke-width="2.5"/>'
))
shape("planet", "الكوكب", planet, (600, 600), "كرة منوّرة من فوق يمين. ورا عنصر الهوية أو في الهيرو")

crescent = svg((0, 0, 600, 600), (
    '<defs>'
    '<linearGradient id="cr" x1="1" y1="0" x2=".3" y2=".9"><stop offset="0" stop-color="#FFD9C4"/><stop offset=".3" stop-color="#F15C31"/><stop offset="1" stop-color="#F15C31" stop-opacity="0"/></linearGradient>'
    '<radialGradient id="cb" cx=".7" cy=".25" r=".9"><stop offset="0" stop-color="#12414d"/><stop offset=".6" stop-color="#06303a"/><stop offset="1" stop-color="#012730"/></radialGradient>'
    '<mask id="cm"><rect width="600" height="600" fill="#000"/><circle cx="300" cy="300" r="210" fill="#fff"/><circle cx="276" cy="322" r="212" fill="#000"/></mask>'
    '<filter id="cg" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>'
    '</defs>'
    '<circle cx="300" cy="300" r="210" fill="url(#cb)"/>'
    '<g mask="url(#cm)"><rect width="600" height="600" fill="url(#cr)" filter="url(#cg)" opacity=".8"/><rect width="600" height="600" fill="url(#cr)"/></g>'
))
shape("planet-crescent", "الكوكب هلال", crescent, (600, 600), "كوكب غامق وحافته بس منوّرة. للخلفيات الكحلي")

horizon = svg((0, 0, 1600, 500), (
    '<defs>'
    '<linearGradient id="hz" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1600" y2="0"><stop offset="0" stop-color="#012730"/><stop offset=".45" stop-color="#3a1f1c"/><stop offset=".8" stop-color="#D24E27"/><stop offset="1" stop-color="#F15C31"/></linearGradient>'
    '<linearGradient id="hf" gradientUnits="userSpaceOnUse" x1="0" y1="110" x2="0" y2="470"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="hm" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="500"><rect width="1600" height="500" fill="url(#hf)"/></mask>'
    '<linearGradient id="hr" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1600" y2="0"><stop offset="0" stop-color="#FFB894" stop-opacity="0"/><stop offset=".5" stop-color="#FFB894" stop-opacity=".35"/><stop offset=".86" stop-color="#FFE7DA" stop-opacity="1"/><stop offset="1" stop-color="#FFE7DA" stop-opacity=".6"/></linearGradient>'
    '<filter id="hb" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="18"/></filter>'
    '<clipPath id="hc"><rect width="1600" height="500"/></clipPath>'
    '</defs>'
    '<g clip-path="url(#hc)">'
    '<path d="M-200 300 A2600 2600 0 0 1 1800 300" fill="none" stroke="url(#hr)" stroke-width="26" filter="url(#hb)" opacity=".7"/>'
    '<path d="M-200 300 A2600 2600 0 0 1 1800 300 V560 H-200 Z" fill="url(#hz)" mask="url(#hm)"/>'
    '<path d="M-200 300 A2600 2600 0 0 1 1800 300" fill="none" stroke="url(#hr)" stroke-width="2.5"/>'
    '</g>'
))
shape("planet-horizon", "أفق الكوكب", horizon, (1600, 500), "حافة كوكب كبير منوّرة من اليمين. قاعدة الفوتر والأقسام الغامقة")

# إطارات الصور (أقنعة): لونها كحلي عشان تتشاف، واستخدامها mask-image أو قناع في Figma
shape("frame-tilt", "إطار مايل", svg((0, 0, 800, 1000), f'<path d="M150 0 H520 C660 0 740 60 770 190 L800 1000 H650 L0 1000 Z" fill="{INK}" transform="translate(0 0)"/>'), (800, 1000), "صورة بورتريه بميل ورقة الشعار وركن مدوّر فوق يمين")
shape("frame-leaf", "إطار الورقة", svg((0, 0, 1012, 628), f'<path d="{LEAF_A}" fill="{INK}" transform="scale(4)"/>'), (1012, 628), "صورة عرضية جوه ورقة الشعار")
shape("frame-arch", "إطار الركن", svg((0, 0, 800, 1000), f'<path d="M60 0 H480 a320 320 0 0 1 320 320 V940 a60 60 0 0 1 -60 60 H60 a60 60 0 0 1 -60 -60 V60 a60 60 0 0 1 60 -60 Z" fill="{INK}"/>'), (800, 1000), "صورة بركن واحد كبير فوق يمين (نفس ركن الأيقونات)")
shape("frame-tag", "لوحة الميم", svg((0, 0, 1000, 620), f'<path d="M0 620 L150 250 L150 90 a90 90 0 0 1 90 -90 H700 C850 0 940 80 1000 250 V620 Z" fill="{INK}"/>'), (1000, 620), "لوحة كلام أو صورة، من شكل حرف الميم في الدليل")

# فواصل
row = "".join(f'<path d="{LEAF_A}" transform="translate({(170+STEP*i)*.16:.2f} 1.5) scale(.16)" fill="{ORANGE if i==3 else "none"}" stroke="{ORANGE}" stroke-width="9"/><path d="{LEAF_B}" transform="translate({STEP*i*.16:.2f} {1.5+ROW*.16:.2f}) scale(.16)" fill="none" stroke="{ORANGE}" stroke-width="9"/>' for i in range(6))
shape("divider-row", "فاصل صف العلامات", svg((-2, 0, 284, 54), row), (284, 54), "بين قسمين، أو عدّاد خطوات (العلامة المليانة = الحالية)")
trail = "".join(f'<circle cx="{12+k*24}" cy="{20+8*math.sin(k/3.2):.1f}" r="2.4" fill="{ORANGE}" fill-opacity="{.25+.03*k if k<13 else .25+.03*(25-k):.2f}"/>' for k in range(26) if k not in (12, 13)) + diamond(312, round(20 + 8 * math.sin(12.5 / 3.2), 1), 7, ORANGE)
shape("divider-trail", "فاصل الدرب", svg((0, 0, 624, 40), trail), (624, 40), "فاصل خفيف بين فقرتين")
shape("divider-slant", "فاصل مايل", svg((0, 0, 1440, 160), f'<path d="M0 160 V110 L60 0 H1180 C1300 0 1370 40 1410 110 L1440 160 Z" fill="{INK}"/>'), (1440, 160), "حافة قسم طالعة بميل الورقة وركنها المدوّر")
shape("divider-horizon", "فاصل الأفق", svg((0, 0, 1440, 120), '<defs><linearGradient id="dh" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1440" y2="0"><stop offset="0" stop-color="#F15C31" stop-opacity="0"/><stop offset=".55" stop-color="#F15C31" stop-opacity=".35"/><stop offset=".88" stop-color="#FFB894"/><stop offset="1" stop-color="#F15C31" stop-opacity="0"/></linearGradient></defs><path d="M0 110 A2700 2700 0 0 1 1440 110" fill="none" stroke="url(#dh)" stroke-width="2.5"/>'), (1440, 120), "خط أفق منوّر من اليمين بين قسمين غامقين")
# شريط التدرج وجواه صف العلامات (زي الدليل)
band = svg((0, 0, 1760, 400), (
    '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F15C31"/><stop offset=".32" stop-color="#7c2f1f"/><stop offset=".62" stop-color="#0a3540"/><stop offset="1" stop-color="#012730"/></linearGradient>'
    '<radialGradient id="bs" cx=".78" cy=".1" r=".8"><stop offset="0" stop-color="#F15C31" stop-opacity=".5"/><stop offset="1" stop-color="#F15C31" stop-opacity="0"/></radialGradient></defs>'
    '<rect width="1760" height="400" rx="28" fill="url(#bg)"/><rect width="1760" height="400" rx="28" fill="url(#bs)"/><rect x="1" y="1" width="1758" height="398" rx="27" fill="none" stroke="#DEE9E6" stroke-opacity=".14" stroke-width="2"/>'
    + "".join(f'<path d="{LEAF_A}" transform="translate({176+STEP*i} 40)" fill="{ORANGE if i==3 else "none"}" stroke="{ORANGE if i==3 else PAPER}" stroke-opacity="{1 if i==3 else .55}" stroke-width="2.5"/><path d="{LEAF_B}" transform="translate({6+STEP*i} {40+ROW})" fill="none" stroke="{PAPER}" stroke-opacity=".55" stroke-width="2.5"/>' for i in range(6))
))
shape("band-gradient", "شريط التدرج بالباترن", band, (1760, 400), "باترن الدليل جوه التدرج البرتقالي الكحلي. فوق الفوتر أو كارت مميز")

w("manifest.json", json.dumps(MANIFEST, ensure_ascii=False, indent=1))
print("patterns", len(MANIFEST["patterns"]) * 2, "icons", len(MANIFEST["icons"]), "shapes", len(MANIFEST["shapes"]))

# ---------------------------------------------------------------- لوحة المعاينة (brand/index.html)
def board():
    P = MANIFEST["patterns"]; I = MANIFEST["icons"]; S = MANIFEST["shapes"]
    scale = {"mark-tile": .42, "mark-row": .3, "trail": .8, "horizon": .8, "diamond-grid": .7, "stars": .8}
    pats = ""
    for p in P:
        k = scale[p["name"]]
        bs = f'{p["w"]*k:.0f}px {p["h"]*k:.0f}px'
        rep = "repeat-x" if p["name"] == "mark-row" else "repeat"
        pos = "center" if p["name"] == "mark-row" else "0 0"
        pats += f'<div class="pt"><div class="sw sw--d" style="background-image:url(patterns/pattern-{p["name"]}-dark.svg);background-size:{bs};background-repeat:{rep};background-position:{pos}"></div><div class="sw sw--l" style="background-image:url(patterns/pattern-{p["name"]}-light.svg);background-size:{bs};background-repeat:{rep};background-position:{pos}"></div><p><b>{p["ar"]}</b><span>pattern-{p["name"]}</span></p></div>'
    groups = []
    for i in I:
        if i["group"] not in groups: groups.append(i["group"])
    icons = ""
    for g in groups:
        icons += f'<h3>{g}</h3><div class="ig">' + "".join(f'<figure><img src="icons/{i["name"]}.svg" alt=""><figcaption>{i["ar"]}<small>{i["name"]}</small></figcaption></figure>' for i in I if i["group"] == g) + '</div>'
    shapes = "".join(f'<figure class="sh{" sh--w" if s["w"]>s["h"]*2.4 else ""}{" sh--p" if s["name"].startswith("frame") or s["name"]=="divider-slant" else ""}"><div><img src="shapes/{s["name"]}.svg" alt=""></div><figcaption>{s["ar"]}<small>{s["name"]}</small></figcaption></figure>' for s in S)
    html = f'''<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>عدّة هوية مَعْلَم</title>
<link rel="stylesheet" href="../../css/tokens.css"><style>
*{{box-sizing:border-box;margin:0}}body{{background:var(--ink);color:var(--paper);font-family:var(--font);padding:64px 72px 96px;max-width:1600px;margin:auto}}
header{{display:flex;align-items:flex-end;justify-content:space-between;gap:32px;padding-bottom:40px;border-bottom:1px solid var(--paper-20)}}header img{{height:84px}}
h1{{font-size:64px;font-weight:900;line-height:1.1}}h1 i{{font-style:normal;color:var(--orange)}}header p{{color:var(--paper-70);font-size:20px;margin-top:10px}}
h2{{font-size:36px;font-weight:900;margin:72px 0 8px}}h2 small{{font:500 16px var(--font-lat);color:var(--orange);margin-inline-start:14px;letter-spacing:.04em}}h2+p{{color:var(--paper-70);font-size:18px;margin-bottom:28px}}
h3{{font-size:17px;font-weight:700;color:var(--ink-70);margin:26px 0 12px}}
.pg{{display:grid;grid-template-columns:1fr 1fr;gap:28px}}.pt{{display:grid;grid-template-columns:1fr 1fr;gap:0;border-radius:20px;overflow:hidden;background:var(--ink-2)}}
.sw{{height:250px}}.sw--d{{background-color:var(--ink)}}.sw--l{{background-color:var(--paper)}}.pt p{{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;padding:14px 22px;font-size:19px}}.pt span,.ic small,figcaption small{{font:500 13px var(--font-lat);color:var(--mint);direction:ltr}}
.ic{{background:var(--paper);color:var(--ink);border-radius:28px 96px 28px 28px;padding:20px 48px 48px}}
.ig{{display:grid;grid-template-columns:repeat(10,1fr);gap:22px 10px}}.ig figure{{text-align:center}}.ig img{{width:64px;height:64px}}.ig figcaption{{font-size:14px;font-weight:500;margin-top:6px;line-height:1.35}}.ig small{{display:block;color:var(--ink-70)!important}}
.sg{{display:grid;grid-template-columns:repeat(6,1fr);gap:24px}}.sh>div{{height:200px;border-radius:20px;background:radial-gradient(120% 120% at 80% 0%,#0f4553 0%,var(--ink-2) 45%,#011d24 100%);display:grid;place-items:center;padding:22px}}.sh img{{max-width:100%;max-height:156px}}
.sh--w{{grid-column:span 2}}.sh--p>div{{background:var(--paper)}}.sh figcaption{{font-size:16px;margin-top:10px;display:flex;justify-content:space-between;gap:8px}}
</style></head><body>
<header><div><h1>عدّة هوية <i>مَعْلَم</i></h1><p>{len(P)} باترنز بنسختين · {len(I)} أيقونة · {len(S)} شكل. كلها مبنية من علامة الشعار ونقطته ومن عناصر دليل الهوية.</p></div><img src="../img/logo-dark.svg" alt="مَعْلَم"></header>
<h2>الباترنز<small>PATTERNS</small></h2><p>كل باترن بنسخة للغامق ونسخة للفاتح، وبيتكرر من غير فواصل. البرتقالي دايمًا علامة واحدة بس.</p><div class="pg">{pats}</div>
<h2>الأيقونات<small>ICONS</small></h2><p>شبكة 64، خط واحد مدوّر، ركن كبير فوق يمين زي ورقة الشعار، ونقطة الشعار البرتقالي في كل أيقونة.</p><div class="ic">{icons}</div>
<h2>الأشكال<small>SHAPES</small></h2><p>ورق الشعار ونقطته بخامة الزجاج، الكوكب المنوّر من ناحية واحدة، إطارات الصور، والفواصل.</p><div class="sg">{shapes}</div>
</body></html>'''
    w("index.html", html)

board()
