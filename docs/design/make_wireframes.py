# -*- coding: utf-8 -*-
"""Generate Fitness Log lo-fi wireframes (6 screens) + navigation flow PNG."""
import os

from PIL import Image, ImageDraw, ImageFont

OUT = r"C:\Users\ASUS\Documents\deepseek-harness\default-workspace\design"
os.makedirs(OUT, exist_ok=True)

REG = r"C:\Windows\Fonts\segoeui.ttf"
BOLD = r"C:\Windows\Fonts\segoeuib.ttf"

SHEET = "#EDEFEE"
WHITE = "#FFFFFF"
LINE = "#D7DCD9"
INK = "#1B1F1D"
GRAY = "#79827D"
SOFT = "#F2F4F3"
SOFT2 = "#E9EDEA"
LIME = "#C9F45A"
LIME_INK = "#1B2410"
DANGER = "#C2554F"

W, H = 380, 800
PAD = 24
CW = W - 2 * PAD

_fonts = {}


def F(size, bold=False):
    key = (size, bold)
    if key not in _fonts:
        _fonts[key] = ImageFont.truetype(BOLD if bold else REG, size)
    return _fonts[key]


def txt(d, xy, s, size=11, bold=False, fill=INK, anchor="la"):
    d.text(xy, s, font=F(size, bold), fill=fill, anchor=anchor)


def text_w(d, s, size, bold=False):
    return d.textlength(s, font=F(size, bold))


def rrect(d, box, r, fill=None, outline=None, width=1):
    d.rounded_rectangle([int(v) for v in box], radius=int(r), fill=fill, outline=outline, width=int(max(1, round(width))))


def line(d, x1, y1, x2, y2, fill=LINE, width=1):
    d.line([x1, y1, x2, y2], fill=fill, width=int(max(1, round(width))))


def chevron(d, x, y, size=5, fill=INK, width=2, direction="left"):
    w = int(max(1, round(width)))
    if direction == "left":
        d.line([x + size, y - size, x, y, x + size, y + size], fill=fill, width=w, joint="curve")
    else:
        d.line([x - size, y - size, x, y, x - size, y + size], fill=fill, width=w, joint="curve")


def plus(d, cx, cy, arm=6, fill=INK, width=2):
    line(d, cx - arm, cy, cx + arm, cy, fill, width)
    line(d, cx, cy - arm, cx, cy + arm, fill, width)


def dash_seg(d, p1, p2, color="#B9C1BC", dash=7, gap=5, width=2):
    import math
    x1, y1 = p1
    x2, y2 = p2
    dist = math.hypot(x2 - x1, y2 - y1)
    if dist == 0:
        return
    ux, uy = (x2 - x1) / dist, (y2 - y1) / dist
    t = 0.0
    while t < dist:
        a = t
        b = min(t + dash, dist)
        d.line([x1 + ux * a, y1 + uy * a, x1 + ux * b, y1 + uy * b], fill=color, width=width)
        t += dash + gap


def dash_rect(d, box, color="#B9C1BC", r=14):
    x1, y1, x2, y2 = box
    dash_seg(d, (x1 + r, y1), (x2 - r, y1), color)
    dash_seg(d, (x1 + r, y2), (x2 - r, y2), color)
    dash_seg(d, (x1, y1 + r), (x1, y2 - r), color)
    dash_seg(d, (x2, y1 + r), (x2, y2 - r), color)
    for cx, cy, s, e in (
        (x1 + r, y1 + r, 180, 270),
        (x2 - r, y1 + r, 270, 360),
        (x2 - r, y2 - r, 0, 90),
        (x1 + r, y2 - r, 90, 180),
    ):
        d.arc([cx - r, cy - r, cx + r, cy + r], s, e, fill=color, width=2)


def dots(d, cx, cy, fill=GRAY):
    for dx in (-7, 0, 7):
        d.ellipse([cx + dx - 1.8, cy - 1.8, cx + dx + 1.8, cy + 1.8], fill=fill)


# ---------------------------------------------------------------- chrome
def status_bar(d, x, y):
    txt(d, (x + PAD, y + 16), "9:41", 9.5, True, INK)
    bx = x + W - PAD - 34
    rrect(d, [bx, y + 20, bx + 18, y + 27], 2, fill=None, outline=INK, width=1.2)
    d.rectangle([bx + 2, y + 22, bx + 10, y + 25], fill=INK)
    for i in range(3):
        h = 3 + i * 2
        d.rectangle([bx + 24 + i * 4, y + 27 - h, bx + 26 + i * 4, y + 27], fill=INK)


def tab_icon(d, kind, cx, cy, color):
    if kind == "home":
        d.polygon([(cx - 11, cy - 1), (cx, cy - 12), (cx + 11, cy - 1)], fill=color)
        rrect(d, [cx - 8, cy - 1, cx + 8, cy + 9], 2, fill=color)
    elif kind == "stats":
        for i, h in enumerate((7, 11, 15)):
            bx = cx - 10 + i * 7
            rrect(d, [bx, cy + 8 - h, bx + 4.5, cy + 8], 1.5, fill=color)
    else:
        d.ellipse([cx - 5, cy - 11, cx + 5, cy - 1], fill=color)
        d.pieslice([cx - 10, cy + 1, cx + 10, cy + 21], 180, 360, fill=color)


def tab_bar(d, x, y, active=0):
    top = y + H - 68
    line(d, x, top, x + W, top, LINE, 1)
    labels = ("Home", "Stats", "Profile")
    icons = ("home", "stats", "profile")
    slot = CW / 3
    for i, (icon, label) in enumerate(zip(icons, labels)):
        cx = x + PAD + slot * i + slot / 2
        color = INK if i == active else "#AEB6B1"
        tab_icon(d, icon, cx, top + 24, color)
        txt(d, (cx, top + 42), label, 8.5, i == active, color, anchor="ma")


def phone_frame(d, x, y):
    rrect(d, [x, y, x + W, y + H], 34, fill=WHITE, outline=LINE, width=1.5)
    rrect(d, [x + W / 2 - 34, y + 9, x + W / 2 + 34, y + 21], 6, fill="#EFF1F0")
    status_bar(d, x, y)


# ---------------------------------------------------------------- atoms
def field(d, x, y, w, label, value=None, helper=None, h=46):
    txt(d, (x, y), label.upper(), 8.5, False, GRAY)
    rrect(d, [x, y + 15, x + w, y + 15 + h], 12, fill=SOFT, outline=LINE, width=1)
    txt(d, (x + 14, y + 15 + h / 2), value or "", 11, False, INK, anchor="lm")
    if helper:
        txt(d, (x, y + 15 + h + 6), helper, 8.5, False, GRAY)
    return y + 15 + h


def button(d, x, y, w, h, label, primary=True, danger=False):
    fill = LIME if primary else WHITE
    outline = None if primary else LINE
    color = LIME_INK if primary else (DANGER if danger else INK)
    rrect(d, [x, y, x + w, y + h], 14, fill=fill, outline=outline, width=1.5 if not primary else 0)
    txt(d, (x + w / 2, y + h / 2), label, 12, True, color, anchor="mm")
    return y + h


def pill(d, x, y, label, fill=SOFT2, color=INK, size=8.5):
    w = text_w(d, label, size, True) + 16
    rrect(d, [x, y, x + w, y + 20], 10, fill=fill)
    txt(d, (x + 8, y + 10), label, size, True, color, anchor="lm")
    return x + w


def stat_tile(d, x, y, w, big, small):
    rrect(d, [x, y, x + w, y + 62], 14, fill=SOFT, outline=LINE, width=1)
    txt(d, (x + 13, y + 16), big, 15, True, INK)
    txt(d, (x + 13, y + 39), small, 8.5, False, GRAY)


def stepper(d, x, y, w, label, value):
    txt(d, (x, y), label.upper(), 8.5, False, GRAY)
    rrect(d, [x, y + 15, x + w, y + 61], 12, fill=SOFT, outline=LINE, width=1)
    txt(d, (x + 16, y + 38), "–", 15, False, GRAY, anchor="lm")
    txt(d, (x + w / 2, y + 38), value, 13, True, INK, anchor="mm")
    plus(d, x + w - 17, y + 38, 5, INK, 1.6)
    return y + 61


def row_item(d, x, y, w, title, meta, right=None, h=54, danger=False):
    txt(d, (x + 14, y + 14), title, 11, True, DANGER if danger else INK)
    txt(d, (x + 14, y + 31), meta, 8.5, False, GRAY)
    if right:
        txt(d, (x + w - 14, y + h / 2), right, 9, False, GRAY, anchor="rm")
    else:
        chevron(d, x + w - 16, y + h / 2, 4.5, "#B4BCB7", 1.8, "right")


# ---------------------------------------------------------------- screens
def screen_login(d, x, y):
    cx, cy = x + PAD, y + 96
    rrect(d, [cx, cy + 8, cx + 52, cy + 60], 14, fill=INK)
    txt(d, (cx + 26, cy + 34), "FL", 17, True, LIME, anchor="mm")
    txt(d, (cx + 64, cy + 14), "Fitness Log", 15, True, INK)
    txt(d, (cx + 64, cy + 36), "Log the work. Watch it add up.", 9.5, False, GRAY)

    y1 = cy + 104
    field(d, cx, y1, CW, "email", "you@example.com")
    field(d, cx, y1 + 74, CW, "password", "••••••••")
    txt(d, (cx + CW, y1 + 168), "Forgot password?", 8.5, False, GRAY, anchor="ra")

    button(d, cx, y1 + 196, CW, 50, "Sign in")
    txt(d, (cx + CW / 2, y1 + 272), "New here?", 9, False, GRAY, anchor="ma")
    button(d, cx, y1 + 288, CW, 46, "Create account", primary=False)

    txt(d, (cx + CW / 2, y + H - 74), "By continuing you agree to the Terms and Privacy Policy.", 8, False, "#A9B1AC", anchor="mm")


def screen_register(d, x, y):
    cx, cy = x + PAD, y + 82
    chevron(d, cx + 2, cy + 8, 6, INK, 2.2, "left")
    txt(d, (cx + 20, cy), "Create account", 15, True, INK)
    txt(d, (cx + 20, cy + 24), "30 seconds, then your first set.", 9, False, GRAY)

    y1 = cy + 62
    field(d, cx, y1, CW, "display name", "Alex")
    field(d, cx, y1 + 74, CW, "email", "you@example.com")
    field(d, cx, y1 + 148, CW, "password", "••••••••", helper="At least 8 characters")
    button(d, cx, y1 + 252, CW, 50, "Create account")
    txt(d, (cx + CW / 2, y1 + 330), "Already have an account?", 9, False, GRAY, anchor="ma")
    button(d, cx, y1 + 346, CW, 46, "Sign in", primary=False)
    txt(d, (cx + CW / 2, y + H - 60), "Password is hashed with bcrypt on the server.", 8, False, "#A9B1AC", anchor="mm")


def screen_home(d, x, y):
    cx, cy = x + PAD, y + 58
    txt(d, (cx, cy), "THURSDAY, DEC 11", 8, False, GRAY)
    txt(d, (cx, cy + 16), "Your week", 17, True, INK)
    pill(d, cx + CW - 96, cy + 16, "3-day streak")

    y1 = cy + 58
    gap = 10
    tw = (CW - 2 * gap) / 3
    for i, (big, small) in enumerate((("4", "workouts"), ("18", "sets"), ("5,420", "kg lifted"))):
        stat_tile(d, cx + i * (tw + gap), y1, tw, big, small)

    y2 = y1 + 88
    txt(d, (cx, y2), "Recent", 11, True, INK)
    txt(d, (cx + CW, y2 + 1), "See all", 8.5, False, GRAY, anchor="ra")
    y2 += 22
    rrect(d, [cx, y2, cx + CW, y2 + 3 * 58 + 8], 14, fill=WHITE, outline=LINE, width=1)
    rows = (
        ("Bench Press", "Thu · 4 sets · 60 kg"),
        ("Back Squat", "Tue · 5 sets · 90 kg"),
        ("Deadlift", "Mon · 3 sets · 120 kg"),
    )
    for i, (title, meta) in enumerate(rows):
        ry = y2 + 4 + i * 58
        txt(d, (cx + 14, ry + 13), title, 11, True, INK)
        txt(d, (cx + 14, ry + 30), meta, 8.5, False, GRAY)
        chevron(d, cx + CW - 16, ry + 25, 4.5, "#B4BCB7", 1.8, "right")
        if i < 2:
            line(d, cx + 14, ry + 52, cx + CW - 14, ry + 52, "#EEF1EF", 1)

    # FAB
    fy = y + H - 148
    d.ellipse([cx + CW - 62, fy, cx + CW, fy + 62], fill=LIME)
    plus(d, cx + CW - 31, fy + 31, 10, LIME_INK, 2.4)

    # P1 placeholder
    dash_rect(d, [cx, y + 512, cx + CW, y + 600])
    txt(d, (cx + CW / 2, y + 540), "P1 · weekly volume chart", 9.5, False, "#9AA3A0", anchor="mm")
    txt(d, (cx + CW / 2, y + 562), "planned — not in v1", 8, False, "#B4BCB7", anchor="mm")
    tab_bar(d, x, y, active=0)


def screen_add(d, x, y):
    cx, cy = x + PAD, y + 54
    chevron(d, cx + 2, cy + 8, 6, INK, 2.2, "left")
    txt(d, (cx + 20, cy), "New workout", 15, True, INK)
    txt(d, (cx + CW, cy + 8), "Cancel", 9, False, GRAY, anchor="rm")

    y1 = cy + 58
    field(d, cx, y1, CW, "exercise *", "Bench Press")
    field(d, cx, y1 + 74, CW, "date *", "Thu, Dec 11")

    y2 = y1 + 150
    half = (CW - 12) / 2
    stepper(d, cx, y2, half, "sets *", "4")
    stepper(d, cx + half + 12, y2, half, "reps *", "12")

    y3 = y2 + 78
    field(d, cx, y3, CW, "weight (kg) *", "60.0")

    y4 = y3 + 74
    txt(d, (cx, y4), "NOTES", 8.5, False, GRAY)
    rrect(d, [cx, y4 + 15, cx + CW, y4 + 165], 12, fill=SOFT, outline=LINE, width=1)
    txt(d, (cx + 14, y4 + 30), "Optional — how it felt, tempo, RPE…", 9, False, "#A9B1AC")

    txt(d, (cx, y4 + 186), "Session volume", 8.5, False, GRAY)
    txt(d, (cx + CW, y4 + 186), "4 × 12 × 60 = 2,880 kg", 10, True, INK, anchor="ra")

    line(d, x, y + H - 92, x + W, y + H - 92, LINE, 1)
    button(d, cx, y + H - 78, CW, 50, "Save workout")
    txt(d, (cx + CW / 2, y + H - 112), "Save is disabled until the four required fields are valid.", 8, False, "#A9B1AC", anchor="ma")


def screen_detail(d, x, y):
    cx, cy = x + PAD, y + 54
    chevron(d, cx + 2, cy + 8, 6, INK, 2.2, "left")
    txt(d, (cx + 20, cy), "Bench Press", 15, True, INK)
    dots(d, cx + CW - 6, cy + 8)

    txt(d, (cx, cy + 34), "Thu, Dec 11 · 18:42", 9, False, GRAY)

    y1 = cy + 62
    gap = 9
    tw = (CW - 2 * gap) / 3
    for i, (big, small) in enumerate((("4", "sets"), ("12", "reps/set"), ("2,880", "kg volume"))):
        stat_tile(d, cx + i * (tw + gap), y1, tw, big, small)

    y2 = y1 + 84
    txt(d, (cx, y2), "Set log", 11, True, INK)
    txt(d, (cx + CW, y2 + 1), "Edit", 8.5, False, GRAY, anchor="ra")
    y2 += 22
    rrect(d, [cx, y2, cx + CW, y2 + 4 * 44 + 6], 14, fill=WHITE, outline=LINE, width=1)
    for i in range(4):
        ry = y2 + 3 + i * 44
        txt(d, (cx + 16, ry + 22), f"Set {i + 1}", 9.5, False, GRAY, anchor="lm")
        txt(d, (cx + CW - 16, ry + 22), "12  ×  60 kg", 11, True, INK, anchor="rm")
        if i < 3:
            line(d, cx + 16, ry + 41, cx + CW - 16, ry + 41, "#EEF1EF", 1)

    y3 = y2 + 4 * 44 + 26
    txt(d, (cx, y3), "Notes", 10, True, INK)
    txt(d, (cx, y3 + 18), "Felt strong — add 2.5 kg next session.", 9.5, False, GRAY)

    y4 = y + H - 96
    line(d, x, y4 - 12, x + W, y4 - 12, LINE, 1)
    button(d, cx, y4, (CW - 12) / 2, 46, "Edit", primary=False)
    rrect(d, [cx + (CW - 12) / 2 + 12, y4, cx + CW, y4 + 46], 14, fill=WHITE, outline=LINE, width=1.5)
    txt(d, (cx + CW - (CW - 12) / 4 - 6, y4 + 23), "Delete", 12, True, DANGER, anchor="mm")


def screen_profile(d, x, y):
    cx, cy = x + PAD, y + 58
    txt(d, (cx, cy), "PROFILE", 8, False, GRAY)
    d.ellipse([cx, cy + 20, cx + 60, cy + 80], fill=SOFT2)
    txt(d, (cx + 30, cy + 50), "YZ", 17, True, INK, anchor="mm")
    txt(d, (cx + 74, cy + 30), "Yao Liu", 14, True, INK)
    txt(d, (cx + 74, cy + 50), "yao@example.com", 9, False, GRAY)

    y1 = cy + 104
    gap = 10
    tw = (CW - 2 * gap) / 3
    for i, (big, small) in enumerate((("42", "workouts"), ("12", "this month"), ("3", "day streak"))):
        stat_tile(d, cx + i * (tw + gap), y1, tw, big, small)

    y2 = y1 + 86
    rrect(d, [cx, y2, cx + CW, y2 + 4 * 52], 14, fill=WHITE, outline=LINE, width=1)
    items = (
        ("Body metrics", "P1"),
        ("Units", "kg"),
        ("Notifications", "on"),
        ("Export data", "P1"),
    )
    for i, (title, right) in enumerate(items):
        ry = y2 + i * 52
        txt(d, (cx + 14, ry + 15), title, 10.5, True, INK)
        txt(d, (cx + CW - 14, ry + 27), right, 9, False, GRAY, anchor="rm")
        if i < 3:
            line(d, cx + 14, ry + 52, cx + CW - 14, ry + 52, "#EEF1EF", 1)

    y3 = y2 + 4 * 52 + 14
    rrect(d, [cx, y3, cx + CW, y3 + 52], 14, fill=WHITE, outline=LINE, width=1)
    txt(d, (cx + 14, y3 + 27), "Log out", 10.5, True, DANGER, anchor="lm")

    txt(d, (cx + CW / 2, y + H - 92), "Fitness Log · v0.1.0 (build 1)", 8, False, "#A9B1AC", anchor="mm")
    tab_bar(d, x, y, active=2)


# ---------------------------------------------------------------- sheet
def build_sheet():
    cols, rows = 3, 2
    gap, margin = 44, 56
    header = 132
    cap = 56
    width = margin * 2 + cols * W + (cols - 1) * gap
    height = margin + header + rows * (H + cap) + (rows - 1) * 28 + margin
    img = Image.new("RGB", (width, height), SHEET)
    d = ImageDraw.Draw(img)

    txt(d, (margin, 62), "FITNESS LOG · WIREFRAMES v1", 24, True, INK)
    txt(d, (margin, 98), "Six screens + navigation · lo-fi · dark theme applied at build", 11, False, GRAY)
    txt(d, (width - margin, 66), "DQ-01 · issue #24", 9.5, False, GRAY, anchor="ra")
    txt(d, (width - margin, 84), "2026-12-11", 9.5, False, GRAY, anchor="ra")
    line(d, margin, 122, width - margin, 122, "#DCE0DE", 1)

    screens = (
        (screen_login, "01 · Login", "Auth gate — email + password. Social login is out of scope."),
        (screen_register, "02 · Register", "Same form language; display name drives avatar initials."),
        (screen_home, "03 · Home", "Weekly summary + last three workouts + FAB to add."),
        (screen_add, "04 · Add workout", "The only non-auth form. Four required fields, notes optional."),
        (screen_detail, "05 · Workout detail", "Set log, volume, notes; edit and delete actions."),
        (screen_profile, "06 · Profile", "Read-mostly in v1: stats, units, log out."),
    )

    for idx, (fn, title, note) in enumerate(screens):
        r, c = divmod(idx, cols)
        x = margin + c * (W + gap)
        y = margin + header + r * (H + cap + 28)
        phone_frame(d, x, y)
        fn(d, x, y)
        txt(d, (x + 2, y + H + 18), title, 12, True, INK)
        txt(d, (x + 2, y + H + 36), note, 9, False, GRAY)

    out = os.path.join(OUT, "wireframes.png")
    img.save(out, quality=95)
    print("saved", out, img.size)


def build_flow():
    width, height = 1180, 760
    img = Image.new("RGB", (width, height), SHEET)
    d = ImageDraw.Draw(img)

    txt(d, (56, 52), "NAVIGATION FLOW", 20, True, INK)
    txt(d, (56, 82), "Solid = v1 (P0) · dashed = P1 · every screen is reachable in two taps from Home", 10, False, GRAY)
    line(d, 56, 108, width - 56, 108, "#DCE0DE", 1)

    nodes = {
        "login": (60, 160, "Login", "email · password"),
        "register": (60, 330, "Register", "name · email · password"),
        "home": (440, 160, "Home", "week summary · recent"),
        "add": (480, 330, "Add workout", "form · save"),
        "detail": (440, 500, "Workout detail", "set log · edit / delete"),
        "stats": (860, 160, "Stats", "P1 — charts"),
        "profile": (860, 330, "Profile", "settings · log out"),
    }
    nw, nh = 232, 74

    def node(key, dashed=False):
        x, y, title, sub = nodes[key]
        if dashed:
            rrect(d, [x, y, x + nw, y + nh], 14, fill=WHITE, outline="#B9C1BC", width=1.5)
        else:
            rrect(d, [x, y, x + nw, y + nh], 14, fill=WHITE, outline=INK, width=1.6)
        txt(d, (x + 18, y + 20), title, 12, True, INK)
        txt(d, (x + 18, y + 42), sub, 9, False, GRAY)

    for key in nodes:
        node(key, dashed=key == "stats")

    def arrow(p1, p2, dashed=False, label=None, curve=0):
        x1, y1 = p1
        x2, y2 = p2
        if dashed:
            # manual dash
            import math
            dx, dy = x2 - x1, y2 - y1
            dist = math.hypot(dx, dy)
            steps = max(2, int(dist // 9))
            for i in range(steps):
                if i % 2:
                    continue
                ax = x1 + dx * i / steps
                ay = y1 + dy * i / steps
                bx = x1 + dx * (i + 1) / steps
                by = y1 + dy * (i + 1) / steps
                d.line([ax, ay, bx, by], fill="#8D968F", width=2)
        else:
            d.line([x1, y1, x2, y2], fill=INK, width=2)
        # arrowhead
        import math
        ang = math.atan2(y2 - y1, x2 - x1)
        for s in (-1, 1):
            d.line(
                [x2, y2,
                 x2 - 10 * math.cos(ang - s * 0.42),
                 y2 - 10 * math.sin(ang - s * 0.42)],
                fill=INK if not dashed else "#8D968F",
                width=2,
            )
        if label:
            mx, my = (x1 + x2) / 2, (y1 + y2) / 2
            tw = text_w(d, label, 8.5)
            d.rectangle([mx - tw / 2 - 6, my - 9, mx + tw / 2 + 6, my + 9], fill=SHEET)
            txt(d, (mx, my), label, 8.5, False, GRAY, anchor="mm")

    def head(x, y, ang):
        import math
        for s in (-1, 1):
            d.line(
                [x, y, x - 11 * math.cos(ang - s * 0.45), y - 11 * math.sin(ang - s * 0.45)],
                fill=INK,
                width=2,
            )

    def elbow_label(x, y, text, anchor="rm"):
        tw = text_w(d, text, 8.5)
        if anchor == "rm":
            box = [x - tw - 4, y - 9, x + 4, y + 9]
        else:
            box = [x - 4, y - 9, x + tw + 4, y + 9]
        d.rectangle(box, fill=SHEET)
        txt(d, (x, y), text, 8.5, False, GRAY, anchor=anchor)

    # login <-> register
    arrow((128, 234), (128, 330), label="create")
    arrow((236, 330), (236, 234), label="sign in")
    # login -> home
    arrow((292, 197), (440, 197), label="sign in")
    # home -> add / add -> home
    arrow((560, 234), (560, 330), label="FAB +")
    arrow((660, 330), (660, 234), label="save")
    # home -> detail: straight drop, clear of the Add node
    d.line([456, 234, 456, 488], fill=INK, width=2)
    head(456, 500, 1.5708)
    elbow_label(472, 452, "tap a row", anchor="lm")
    # home -> stats (P1)
    arrow((672, 197), (860, 197), dashed=True, label="P1 tab")
    # home -> profile
    arrow((672, 220), (850, 330), label="tab")

    txt(d, (56, 660), "Register success goes straight to Home, same as sign in · Log out returns to Login · save / back land on Home.", 9.5, False, GRAY)
    txt(d, (56, 684), "Solid = P0 paths · dashed = P1 · Home is the hub: every screen is within two taps.", 9.5, False, GRAY)

    out = os.path.join(OUT, "navigation.png")
    img.save(out, quality=95)
    print("saved", out, img.size)


if __name__ == "__main__":
    build_sheet()
    build_flow()
