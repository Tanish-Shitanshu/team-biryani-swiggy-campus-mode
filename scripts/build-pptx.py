#!/usr/bin/env python3
"""
Builds the editable 5-slide widescreen PowerPoint (.pptx) deck for
TEAM BIRYANI — Swiggy Campus Mode (Food for Thought Challenge 2.0).
Matches the Swiggy Ember / Obsidian / Mint visual system and exact CFO numbers.
"""
import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_PPTX = os.path.join(ROOT, "docs", "deck", "TEAM_BIRYANI_YourCollege.pptx")
SHOTS = os.path.join(ROOT, "docs", "screenshots")

# Swiggy Palette
ORANGE = RGBColor(0xFC, 0x80, 0x19)
ORANGE_DARK = RGBColor(0xD9, 0x5F, 0x00)
ORANGE_SOFT = RGBColor(0xFF, 0xF4, 0xE8)
ORANGE_BORDER = RGBColor(0xFF, 0xD4, 0xAA)
INK = RGBColor(0x11, 0x13, 0x1C)
INK_2 = RGBColor(0x24, 0x28, 0x38)
SLATE = RGBColor(0x47, 0x50, 0x66)
MUTED = RGBColor(0x6C, 0x74, 0x89)
CANVAS = RGBColor(0xFB, 0xF9, 0xF6)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
BORDER = RGBColor(0xE8, 0xE2, 0xDA)
GREEN = RGBColor(0x1B, 0xA6, 0x72)
GREEN_DARK = RGBColor(0x0E, 0x7A, 0x52)
GREEN_SOFT = RGBColor(0xEA, 0xF9, 0xF2)
GREEN_BORDER = RGBColor(0xB2, 0xE9, 0xD0)
VIOLET = RGBColor(0x6D, 0x28, 0xD9)
VIOLET_SOFT = RGBColor(0xF3, 0xEE, 0xFF)
VIOLET_BORDER = RGBColor(0xD8, 0xC7, 0xFF)
DARK_BG = RGBColor(0x11, 0x15, 0x22)
DARK_CARD = RGBColor(0x1A, 0x20, 0x33)
AMBER_BG = RGBColor(0xFE, 0xF3, 0xC7)
AMBER_TXT = RGBColor(0x92, 0x40, 0x0E)
RED = RGBColor(0xDC, 0x26, 0x26)
PEACH_TXT = RGBColor(0xFD, 0xBA, 0x74)
MINT_TXT = RGBColor(0x6E, 0xE7, 0xB7)
LIGHT_TXT = RGBColor(0xCB, 0xD5, 0xE1)

FONT = "Helvetica Neue"

prs = Presentation()
prs.slide_width = Inches(13.333)
prs.slide_height = Inches(7.5)
BLANK = prs.slide_layouts[6]


def set_bg(slide, color):
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_rect(slide, x, y, w, h, fill_rgb, border_rgb=None, border_pt=1.0, rounded=True):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE
    shp = slide.shapes.add_shape(shape_type, Inches(x), Inches(y), Inches(w), Inches(h))
    if rounded:
        shp.adjustments[0] = 0.06
    shp.fill.solid()
    shp.fill.fore_color.rgb = fill_rgb
    if border_rgb:
        shp.line.color.rgb = border_rgb
        shp.line.width = Pt(border_pt)
    else:
        shp.line.fill.background()
    return shp


def add_textbox(slide, x, y, w, h, text, size=10, bold=False, color=INK, align=PP_ALIGN.LEFT, font=FONT):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(2)
    lines = text.split("\n")
    for idx, line in enumerate(lines):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.alignment = align
        run = p.add_run()
        run.text = line
        run.font.name = font
        run.font.size = Pt(size)
        run.font.bold = bold
        run.font.color.rgb = color
    return tb


def add_bullets(slide, x, y, w, h, items, size=9.2, color=INK_2, bold_prefix=True):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = Pt(2)
    for idx, item in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.space_after = Pt(4.5)
        if bold_prefix and ":" in item:
            head, rest = item.split(":", 1)
            r1 = p.add_run()
            r1.text = "• " + head + ":"
            r1.font.name = FONT
            r1.font.size = Pt(size)
            r1.font.bold = True
            r1.font.color.rgb = color
            r2 = p.add_run()
            r2.text = rest
            r2.font.name = FONT
            r2.font.size = Pt(size)
            r2.font.color.rgb = color
        else:
            r = p.add_run()
            r.text = "• " + item
            r.font.name = FONT
            r.font.size = Pt(size)
            r.font.color.rgb = color
    return tb


def add_chrome(slide, num_str, kicker, title, subtitle, footer_left, footer_right, dark=False):
    set_bg(slide, DARK_BG if dark else CANVAS)
    # Left brand accent ribbon
    add_rect(slide, 0, 0, 0.09, 7.5, ORANGE, rounded=False)
    # Slide badge
    b = add_rect(slide, 0.48, 0.25, 0.72, 0.24, ORANGE, rounded=True)
    b.adjustments[0] = 0.5
    add_textbox(slide, 0.48, 0.25, 0.72, 0.24, num_str, size=8, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_textbox(slide, 1.28, 0.25, 6.4, 0.25, kicker.upper(), size=8.5, bold=True, color=PEACH_TXT if dark else ORANGE_DARK)
    # Right brand pills
    add_textbox(slide, 9.65, 0.22, 1.0, 0.3, "swiggy", size=13, bold=True, color=ORANGE, align=PP_ALIGN.RIGHT)
    p1 = add_rect(slide, 10.72, 0.25, 1.12, 0.24, DARK_CARD if dark else INK, border_rgb=BORDER if dark else None, rounded=True)
    p1.adjustments[0] = 0.5
    add_textbox(slide, 10.72, 0.25, 1.12, 0.24, "CAMPUS MODE", size=7.2, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    p2 = add_rect(slide, 11.9, 0.25, 0.98, 0.24, DARK_CARD if dark else ORANGE_SOFT, border_rgb=ORANGE_BORDER, rounded=True)
    p2.adjustments[0] = 0.5
    add_textbox(slide, 11.9, 0.25, 0.98, 0.24, "TEAM BIRYANI", size=7.2, bold=True, color=PEACH_TXT if dark else ORANGE_DARK, align=PP_ALIGN.CENTER)
    # Divider
    add_rect(slide, 0.48, 0.56, 12.4, 0.015, RGBColor(0x33, 0x3A, 0x52) if dark else BORDER, rounded=False)
    # Title & Sub
    add_textbox(slide, 0.48, 0.64, 12.4, 0.48, title, size=21, bold=True, color=WHITE if dark else INK)
    add_textbox(slide, 0.48, 1.10, 12.4, 0.34, subtitle, size=10, color=LIGHT_TXT if dark else SLATE)
    # Footer
    add_rect(slide, 0.48, 7.12, 12.4, 0.01, RGBColor(0x33, 0x3A, 0x52) if dark else BORDER, rounded=False)
    add_textbox(slide, 0.48, 7.16, 8.8, 0.24, footer_left, size=7.6, color=LIGHT_TXT if dark else MUTED)
    add_textbox(slide, 9.4, 7.16, 3.48, 0.24, footer_right, size=7.6, color=LIGHT_TXT if dark else MUTED, align=PP_ALIGN.RIGHT)


def style_table(tbl, col_widths, headers, rows, highlight_row=None):
    for i, w in enumerate(col_widths):
        tbl.columns[i].width = Inches(w)
    for c, h in enumerate(headers):
        cell = tbl.cell(0, c)
        cell.fill.solid()
        cell.fill.fore_color.rgb = INK
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        p = cell.text_frame.paragraphs[0]
        p.alignment = PP_ALIGN.RIGHT if c > 0 else PP_ALIGN.LEFT
        r = p.add_run()
        r.text = h
        r.font.name = FONT
        r.font.size = Pt(8.2)
        r.font.bold = True
        r.font.color.rgb = WHITE
    for r_idx, row in enumerate(rows, start=1):
        bg = ORANGE_SOFT if highlight_row == r_idx else (WHITE if r_idx % 2 == 1 else CANVAS)
        for c, val in enumerate(row):
            cell = tbl.cell(r_idx, c)
            cell.fill.solid()
            cell.fill.fore_color.rgb = bg
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            p = cell.text_frame.paragraphs[0]
            p.alignment = PP_ALIGN.RIGHT if c > 0 else PP_ALIGN.LEFT
            r = p.add_run()
            r.text = val
            r.font.name = FONT
            r.font.size = Pt(8.4)
            r.font.bold = (c == 0 or highlight_row == r_idx or val.startswith("+") or val.startswith("≥") or "[[FILL" in val)
            if "[[FILL" in val:
                r.font.color.rgb = AMBER_TXT
            elif val.startswith("+") or val.startswith("≥"):
                r.font.color.rgb = GREEN_DARK
            else:
                r.font.color.rgb = INK


# =============================================================================
# SLIDE 1: CAMPUS INSIGHT & PRIMARY RESEARCH
# =============================================================================
s1 = prs.slides.add_slide(BLANK)
add_chrome(
    s1,
    "01 / 05",
    "Campus Insight & Primary Research Validation",
    "Campuses Are Synchronized, Yet Swiggy Serves Every Student Solo",
    "India's 45M college students share hostel gates, mess charts & shuttles — yet solo delivery drains student wallets and Swiggy's unit margins every night.",
    "Swiggy Food for Thought Challenge 2.0 • TEAM BIRYANI (Tanish Shitanshu, Mohit, Sukhraj, Trishay)",
    "Slide 1 / 5 • Primary kit: docs/research/SURVEY.md",
)

macros = [
    ("45.0M", "India Higher-Ed Students", "AISHE 2023–24 • Female GPI 1.08", ORANGE),
    ("3,500+", "Student Rewards Campuses", "300K+ enrolled • Streaks in 4,800+", GREEN),
    ("7,000+", "DeskEats Tech Parks", "Offices won • 4-yr Campus Gap open", VIOLET),
    ("62 Tools", "Swiggy MCP AI Stack", "Food • Instamart • Dineout • Scenes", INK),
]
for i, (val, lbl, src, accent) in enumerate(macros):
    x = 0.48 + i * 3.13
    add_rect(s1, x, 1.50, 3.01, 0.84, WHITE, BORDER)
    add_rect(s1, x, 1.50, 0.08, 0.84, accent, rounded=False)
    add_textbox(s1, x + 0.16, 1.55, 2.75, 0.34, val, size=18, bold=True, color=INK)
    add_textbox(s1, x + 0.16, 1.88, 2.75, 0.20, lbl, size=8.3, bold=True, color=INK_2)
    add_textbox(s1, x + 0.16, 2.08, 2.75, 0.18, src, size=7.2, color=MUTED)

# Left Dark Problem vs Opportunity Visual Box
add_rect(s1, 0.48, 2.48, 6.72, 1.92, DARK_BG)
add_textbox(s1, 0.64, 2.56, 6.4, 0.22, "THE CORE STRUCTURAL INEFFICIENCY AT EVERY HOSTEL GATE", size=8, bold=True, color=PEACH_TXT)
add_rect(s1, 0.64, 2.84, 2.82, 1.40, RGBColor(0x30, 0x16, 0x1D), RED, 1.2)
add_textbox(s1, 0.74, 2.90, 2.62, 0.24, "TODAY: 4 SOLO ORDERS TO SAME GATE", size=8, bold=True, color=RGBColor(0xFC, 0xA5, 0xA5))
add_bullets(s1, 0.74, 3.16, 2.62, 1.04, [
    "4 bikes × ₹42 = ₹168 rider cost",
    "4 fees × ₹40 = ₹160 (-₹8 net loss)",
    "8–12 min idle rider wait per gate",
], size=8.6, color=WHITE, bold_prefix=False)

add_textbox(s1, 3.52, 3.30, 0.62, 0.48, "5-MIN\nPOOL\n→", size=8.5, bold=True, color=ORANGE, align=PP_ALIGN.CENTER)

add_rect(s1, 4.20, 2.84, 2.84, 1.40, RGBColor(0x11, 0x33, 0x2A), GREEN, 1.2)
add_textbox(s1, 4.30, 2.90, 2.64, 0.24, "CAMPUS MODE: 1 POOLED DROP", size=8, bold=True, color=MINT_TXT)
add_bullets(s1, 4.30, 3.16, 2.64, 1.04, [
    "1 bike • 4 meals = ₹60–₹78 (-64%)",
    "Students: ₹18 fee or 19/13 Coins",
    "Swiggy: +₹10 to +₹49 net swing",
], size=8.6, color=WHITE, bold_prefix=False)

# 4-Way Gap Cards
gaps = [
    ("1. STUDENTS", "Solo fees kill affordability; WhatsApp group polls waste 25m; disliked mess nights & shuttles spark daily stress.", "High abandonment • 25m debate", ORANGE_DARK, ORANGE_SOFT),
    ("2. SWIGGY P&L", "Solo ₹42 rider payout vs ₹40 fee loses money on low-AOV meals; coupon-only Student Rewards misses density.", "-₹2 delivery margin / solo order", RED, RGBColor(0xFE, 0xF2, 0xF2)),
    ("3. RIDERS & GATES", "Single-order handoffs cause idle waits at security desks, slashing rider hourly payouts and jamming gates.", "8–12 min wasted idle wait / bike", VIOLET, VIOLET_SOFT),
    ("4. CLUBS & CAFÉS", "Tech & cultural clubs lack food sponsors & GST bills while nearby Dineout cafés sit half-empty 2–6 PM.", "Untapped ₹5K–₹50K club demand", GREEN_DARK, GREEN_SOFT),
]
for i, (g_head, g_body, g_tag, col, bg_p) in enumerate(gaps):
    gx = 0.48 + (i % 2) * 3.42
    gy = 4.52 + (i // 2) * 1.26
    add_rect(s1, gx, gy, 3.30, 1.16, WHITE, BORDER)
    add_textbox(s1, gx + 0.12, gy + 0.08, 3.06, 0.20, g_head, size=8, bold=True, color=col)
    add_textbox(s1, gx + 0.12, gy + 0.28, 3.06, 0.56, g_body, size=8.2, color=INK_2)
    pill = add_rect(s1, gx + 0.12, gy + 0.86, 2.75, 0.22, bg_p, rounded=True)
    pill.adjustments[0] = 0.5
    add_textbox(s1, gx + 0.16, gy + 0.86, 2.68, 0.22, g_tag, size=7.2, bold=True, color=col)

# Right Primary Research Card
add_rect(s1, 7.36, 2.48, 5.52, 3.42, ORANGE_SOFT, ORANGE_BORDER)
add_textbox(s1, 7.52, 2.56, 3.4, 0.24, "Primary Campus Survey Validation", size=10, bold=True, color=ORANGE_DARK)
add_textbox(s1, 10.95, 2.56, 1.80, 0.24, "[[FILL: N=___]]", size=8.2, bold=True, color=AMBER_TXT, align=PP_ALIGN.RIGHT)

tbl_shape = s1.shapes.add_table(6, 2, Inches(7.52), Inches(2.86), Inches(5.20), Inches(1.92))
style_table(
    tbl_shape.table,
    [3.65, 1.55],
    ["Student Pain Point Measured on Campus", "Measured"],
    [
        ["Abandon cart due to delivery + platform fees", "[[FILL: ___%]]"],
        ["Would join 5-min Pool for ₹16–₹25 / Coins", "[[FILL: ___%]]"],
        ["Prefer 4s voice pay for daily snacks/usuals", "[[FILL: ___%]]"],
        ["Nights/wk skipping mess over disliked food", "[[FILL: ___/wk]]"],
        ["Avg time debating 4+ friend orders", "[[FILL: ___ min]]"],
    ],
)

add_textbox(s1, 7.52, 4.90, 3.4, 0.22, "1-Hr Hostel Gate Time-Motion Audit", size=9, bold=True, color=INK)
add_textbox(s1, 10.75, 4.90, 1.98, 0.22, "[[FILL: 8–9 PM]]", size=8, bold=True, color=AMBER_TXT, align=PP_ALIGN.RIGHT)
for i, (v, l) in enumerate([("[[FILL]]", "Solo bikes / hr"), ("[[FILL]] m", "Avg rider wait"), ("[[FILL]]", "Same-kitchen pairs")]):
    bx = 7.52 + i * 1.77
    add_rect(s1, bx, 5.18, 1.66, 0.60, WHITE, ORANGE_BORDER)
    add_textbox(s1, bx, 5.23, 1.66, 0.25, v, size=9, bold=True, color=AMBER_TXT, align=PP_ALIGN.CENTER)
    add_textbox(s1, bx, 5.50, 1.66, 0.22, l, size=7.4, color=MUTED, align=PP_ALIGN.CENTER)

add_rect(s1, 7.36, 6.02, 5.52, 0.94, GREEN_SOFT, GREEN_BORDER)
add_textbox(s1, 7.52, 6.08, 5.20, 0.20, "THE EXACT SWIGGY LOOPHOLE WE TARGET", size=7.8, bold=True, color=GREEN_DARK)
add_textbox(s1, 7.52, 6.29, 5.20, 0.60, "Swiggy owns offices (7,000+ DeskEats) & burns coupons on 3,500+ campuses, yet leaves solo hostel orders losing -₹2/order with zero pooling or social layer — while Snacc proved hardware CapEx fails.", size=8.4, color=INK)


# =============================================================================
# SLIDE 2: PROPOSED SOLUTION & ARCHITECTURE
# =============================================================================
s2 = prs.slides.add_slide(BLANK)
add_chrome(
    s2,
    "02 / 05",
    "Proposed Solution & Native Swiggy MCP Architecture",
    "Swiggy Campus Mode: One Verified Tab, ₹0 CapEx, Built on Swiggy MCP",
    "The missing 4-year college counterpart to Swiggy DeskEats — uniting 3 interlocking loops over 14 new Campus MCP tools and Swiggy's Food, Dineout & Scenes stack.",
    "Swiggy Food for Thought Challenge 2.0 • TEAM BIRYANI • Every AI output carries an explainable 'Why?' chip",
    "Slide 2 / 5",
)

loops = [
    ("LOOP 1 • FIRST-IN-INDIA NOVELTY", "SpeakPay, Pools & Mess Radar", ORANGE_SOFT, ORANGE_BORDER, ORANGE_DARK, [
        "SpeakPay (4s Voice→Pay): Hinglish voice/text → Best 2 kitchens → UPI Pay. Works with 0 Coins & 0 history.",
        "5-Min Live Pool: Runs during prep (0 delay); 5-factor targeted pings; auto-picks Shared Bag vs Ride Along.",
        "Mess Radar & Tribes: Photo OCR / CSV upload → Top-15 quiz → k-means Tribes (Lauki vs Brinjal alerts).",
    ]),
    ("LOOP 2 • AI GROUP NOVELTY", "Envelopes, Outings & Split", VIOLET_SOFT, VIOLET_BORDER, VIOLET, [
        "Prompt-to-Envelopes: 1 Hinglish prompt → 4 budget-capped meal packs → 20s group vote → winning cart.",
        "Shuttle Outing AI: Hidden private budgets → 3 Dineout + Scenes/Cinema timelines + Leave Now alert.",
        "Fixed-Budget Splitwise: Min-transfer settlement via UPI deep links & QR codes (zero RBI escrow).",
    ]),
    ("LOOP 3 • ZERO-CAC SOCIAL NOVELTY", "Wall, Vibe Squads & ClubSync", GREEN_SOFT, GREEN_BORDER, GREEN_DARK, [
        "Campus Wall + 5★ Nudges: Verified college feed; +5 Coins strictly on real distinct peer reorder conversions.",
        "Vibe Squads: Vibe DNA quiz → Persona → 4–6 peer Dineout groups (women-only safety toggle).",
        "ClubSync Sponsors: Auto-matches clubs & local kitchens for QR check-ins & printable GST invoices.",
    ]),
]
for i, (tag, head, bg, bdr, col, pts) in enumerate(loops):
    lx = 0.48 + i * 4.18
    add_rect(s2, lx, 1.50, 4.04, 2.22, bg, bdr)
    add_textbox(s2, lx + 0.14, 1.58, 3.76, 0.20, tag, size=7.8, bold=True, color=col)
    add_textbox(s2, lx + 0.14, 1.79, 3.76, 0.28, head, size=12, bold=True, color=INK)
    add_bullets(s2, lx + 0.14, 2.12, 3.76, 1.52, pts, size=8.6, color=INK_2)

# Bottom Left: MCP Architecture Stack
add_rect(s2, 0.48, 3.88, 6.72, 3.08, DARK_BG)
add_textbox(s2, 0.64, 3.98, 5.2, 0.22, "GENUINE JSON-RPC 2.0 SWIGGY MCP + CAMPUS MCP STACK", size=8, bold=True, color=PEACH_TXT)
add_rect(s2, 0.64, 4.30, 1.55, 1.98, RGBColor(0x2A, 0x1E, 0x18), ORANGE, 1.4)
add_textbox(s2, 0.70, 4.40, 1.43, 0.22, "SWIGGY APP", size=8.5, bold=True, color=PEACH_TXT, align=PP_ALIGN.CENTER)
add_textbox(s2, 0.70, 4.65, 1.43, 1.55, "Campus Tab\n\nVoice SpeakPay\nSwiggy Genie Bot\nEmber / Neon UI\n\nEvery card: Why?", size=8.4, color=WHITE, align=PP_ALIGN.CENTER)

add_textbox(s2, 2.21, 5.12, 0.26, 0.3, "→", size=14, bold=True, color=PEACH_TXT, align=PP_ALIGN.CENTER)

add_rect(s2, 2.48, 4.30, 1.66, 1.98, RGBColor(0x23, 0x1A, 0x3A), VIOLET, 1.4)
add_textbox(s2, 2.54, 4.40, 1.54, 0.22, "CONTEXT BRAIN", size=8.5, bold=True, color=RGBColor(0xE9, 0xD5, 0xFF), align=PP_ALIGN.CENTER)
add_textbox(s2, 2.54, 4.68, 1.54, 1.50, "Taste & Vibe DNA\nMess + Shuttle\nLive Weather\n5-Factor Targeting\n\nKeyless + Gemini", size=8.3, color=WHITE, align=PP_ALIGN.CENTER)

add_textbox(s2, 4.16, 5.12, 0.26, 0.3, "→", size=14, bold=True, color=MINT_TXT, align=PP_ALIGN.CENTER)

add_rect(s2, 4.44, 4.30, 2.60, 0.94, RGBColor(0x11, 0x33, 0x2A), GREEN, 1.3)
add_textbox(s2, 4.54, 4.38, 2.40, 0.22, "POST /api/mcp/swiggy (Existing)", size=8.2, bold=True, color=MINT_TXT)
add_textbox(s2, 4.54, 4.62, 2.40, 0.54, "Food • Dineout • Scenes • Cart\nMirrors 62 Swiggy MCP tools + OAuth", size=7.9, color=WHITE)

add_rect(s2, 4.44, 5.34, 2.60, 0.94, RGBColor(0x2D, 0x1E, 0x14), ORANGE, 1.3)
add_textbox(s2, 4.54, 5.42, 2.40, 0.22, "POST /api/mcp/campus (14 New)", size=8.2, bold=True, color=PEACH_TXT)
add_textbox(s2, 4.54, 5.66, 2.40, 0.54, "SpeakPay • Pools • Tribes • Outings\nUnit-tested math • Closed-loop Coins", size=7.9, color=WHITE)

add_rect(s2, 0.64, 6.42, 6.40, 0.40, DARK_CARD, RGBColor(0x33, 0x3A, 0x52))
add_textbox(s2, 0.64, 6.48, 6.40, 0.28, "36 Verified Server Routes • Persistent DB + PostgreSQL DDL Ready • Live MCP Trace at /judge", size=8.2, bold=True, color=LIGHT_TXT, align=PP_ALIGN.CENTER)

# Bottom Right: 10-Year Consumer Lifecycle Bridge
add_rect(s2, 7.36, 3.88, 5.52, 3.08, WHITE, BORDER)
add_textbox(s2, 7.54, 3.98, 5.16, 0.22, "SWIGGY'S MISSING 10-YEAR CONSUMER LIFECYCLE BRIDGE", size=8.2, bold=True, color=INK)
add_textbox(s2, 7.54, 4.22, 5.16, 0.42, "Capture students in Year 1 at near-₹0 CAC → lock repeat habit with closed-loop Coins → auto-graduate into high-LTV tiers.", size=8.4, color=SLATE)

steps = [
    (7.54, 5.42, 1.60, 0.90, ORANGE, "NEW • AGES 18–22", "CAMPUS MODE", "₹5 Nudge CAC\nPools & Tribes"),
    (9.32, 5.04, 1.60, 1.28, INK, "EXISTING • 22–27", "DESKEATS 2.0", "7,000+ Tech Parks\nSeamless Graduate"),
    (11.10, 4.66, 1.60, 1.66, RGBColor(0x4C, 0x1D, 0x95), "HIGH LTV • 27+", "ONE BLCK", "Food + Dineout\n+ Instamart\n10-Yr Lock-In"),
]
for sx, sy, sw, sh, col, top_l, mid_l, bot_l in steps:
    add_rect(s2, sx, sy, sw, sh, col)
    add_textbox(s2, sx + 0.06, sy + 0.08, sw - 0.12, 0.20, top_l, size=7.2, bold=True, color=PEACH_TXT, align=PP_ALIGN.CENTER)
    add_textbox(s2, sx + 0.06, sy + 0.30, sw - 0.12, 0.26, mid_l, size=10.5, bold=True, color=WHITE, align=PP_ALIGN.CENTER)
    add_textbox(s2, sx + 0.06, sy + 0.56, sw - 0.12, sh - 0.62, bot_l, size=7.8, color=LIGHT_TXT, align=PP_ALIGN.CENTER)

add_rect(s2, 7.54, 6.44, 5.16, 0.38, ORANGE_SOFT, ORANGE_BORDER)
add_textbox(s2, 7.54, 6.50, 5.16, 0.26, "Closed-Loop Swiggy Campus Coins keep 100% of repeat spend inside Swiggy", size=8.2, bold=True, color=ORANGE_DARK, align=PP_ALIGN.CENTER)


# =============================================================================
# SLIDE 3: USER JOURNEY & LIVE PROTOTYPE SCREENSHOTS
# =============================================================================
s3 = prs.slides.add_slide(BLANK)
add_chrome(
    s3,
    "03 / 05",
    "User Journey, Multi-Stakeholder Flow & Live Prototype (30% Rubric)",
    "Real Working Prototype — Seamless Value for Students, Partners & Riders",
    "Live screenshots from our full-stack Next.js 15 + Swiggy MCP web app (36 API routes, 60/60 tests, Mobile OTP Auth, Payment Sandbox, Swiggy Genie Bot, Ember ↔ Hostel Neon).",
    "Prototype Honesty: Sandbox data via Simulated Swiggy MCP + Razorpay/PayPal Sandbox • Live OAuth read-only switch included (LIVE_ORDERING=false)",
    "Slide 3 / 5",
    dark=True,
)

screens = [
    ("speakpay.png", "1. SpeakPay (4s → Pay)", "0-Coin first-time user speaks craving → Best 2 kitchens + Razorpay/PayPal UPI."),
    ("pool.png", "2. 5-Min Delivery Pool", "5-factor peer targeting (zero spam). Compares Shared Bag split vs Ride Along Coins."),
    ("mess.png", "3. Mess Radar + OCR", "Photo/CSV menu upload → Top-15 quiz → Lauki vs Brinjal Tribes & escape pools."),
    ("vibe.png", "4. Vibe Squads & Dineout", "Vibe DNA → Persona match → 4–6 peer Dineout bookings with women-only toggle."),
]
for i, (fname, cap, desc) in enumerate(screens):
    px = 0.48 + i * 3.13
    add_rect(s3, px, 1.50, 3.01, 4.46, DARK_CARD, RGBColor(0x33, 0x3A, 0x52))
    img_path = os.path.join(SHOTS, fname)
    if os.path.exists(img_path):
        pic = s3.shapes.add_picture(img_path, Inches(px + 0.14), Inches(1.58), height=Inches(3.58))
        pic.left = int(Inches(px) + (Inches(3.01) - pic.width) / 2)
    add_textbox(s3, px + 0.12, 5.24, 2.77, 0.24, cap, size=9, bold=True, color=PEACH_TXT)
    add_textbox(s3, px + 0.12, 5.48, 2.77, 0.42, desc, size=7.5, color=LIGHT_TXT)

stakes = [
    ("STUDENT EXPERIENCE", "4s voice pay, ₹15–₹25 pooled fees or Coins, 45s party Envelopes + Splitwise QR & Shuttle Leave-Now alerts.", ORANGE, PEACH_TXT),
    ("RESTAURANT PARTNER", "Anonymized Mess-Escape demand forecasts, ₹5K–₹50K ClubSync bulk orders & 20+ student City Run fills.", GREEN, MINT_TXT),
    ("DELIVERY PARTNER", "1 pickup → up to 6 hostel gate drops; cuts 8–12m idle waits & boosts hourly payouts with zero extra miles.", VIOLET, RGBColor(0xE9, 0xD5, 0xFF)),
    ("SWIGGY & JUDGE COCKPIT", "Inspect live JSON-RPC MCP Trace, persistent DB (36 APIs), CFO Sandbox & Guided Autoplay at /judge.", RGBColor(0x38, 0xBD, 0xF8), RGBColor(0x7D, 0xD3, 0xFC)),
]
for i, (st_h, st_b, bcol, tcol) in enumerate(stakes):
    sx = 0.48 + i * 3.13
    add_rect(s3, sx, 6.08, 3.01, 0.94, DARK_CARD, RGBColor(0x2D, 0x35, 0x4E))
    add_rect(s3, sx, 6.08, 0.06, 0.94, bcol, rounded=False)
    add_textbox(s3, sx + 0.14, 6.13, 2.78, 0.20, st_h, size=7.6, bold=True, color=tcol)
    add_textbox(s3, sx + 0.14, 6.34, 2.78, 0.62, st_b, size=7.6, color=LIGHT_TXT)


# =============================================================================
# SLIDE 4: BUSINESS IMPACT & SURPLUS-DERIVED UNIT ECONOMICS
# =============================================================================
s4 = prs.slides.add_slide(BLANK)
add_chrome(
    s4,
    "04 / 05",
    "Business Impact & Surplus-Derived Unit Economics",
    "Every Rupee Backed by Logistics Surplus — Profitable Even at 100% Coin Redemption",
    "Zero arbitrary rewards. Model: ₹40 solo fee, ₹42 solo rider cost, ₹6 Mode-A / ₹12 Mode-B marginal rider cost, 65% student / 35% Swiggy split, 1.5:1 Anchor weight.",
    "Swiggy Food for Thought Challenge 2.0 • Illustrative CFO model — every invariant proven in tests/unit/economics.test.ts",
    "Slide 4 / 5",
)

# Native Vector Dual Horizontal Chart (Top Left): 100% consistent across PowerPoint, Keynote & Google Slides
add_rect(s4, 0.48, 1.50, 7.18, 1.98, WHITE, BORDER)
add_textbox(s4, 0.64, 1.56, 6.86, 0.22, "N = 4 POOL PROOF: RIDER COST DROPS 54–64% & SWIGGY FLIPS MARGIN-POSITIVE (₹)", size=8.4, bold=True, color=INK)

# Left Sub-chart: Rider Cost / Order
add_textbox(s4, 0.64, 1.84, 3.2, 0.18, "RIDER COST PER ORDER (₹)", size=7.4, bold=True, color=SLATE)
rider_bars = [
    ("Solo (N=1)", 1.68, "₹42.0", RED),
    ("Mode B (N=4)", 0.78, "₹19.5 (-54%)", VIOLET),
    ("Mode A (N=4)", 0.60, "₹15.0 (-64%)", GREEN),
]
for idx, (lbl, bw, val_str, col) in enumerate(rider_bars):
    by = 2.08 + idx * 0.36
    add_textbox(s4, 0.64, by, 0.96, 0.24, lbl, size=7.8, bold=True, color=INK)
    add_rect(s4, 1.62, by + 0.02, bw, 0.21, col, rounded=True)
    add_textbox(s4, 1.66 + bw, by, 1.20, 0.24, val_str, size=8.0, bold=True, color=col)
add_textbox(s4, 0.64, 3.20, 3.30, 0.20, "4-order batch: ₹168 solo → ₹60 Mode A / ₹78 Mode B", size=6.9, color=MUTED)

# Center Vertical Divider
add_rect(s4, 4.02, 1.86, 0.015, 1.50, BORDER, rounded=False)

# Right Sub-chart: Swiggy Net Delivery Margin (4 Orders)
add_textbox(s4, 4.16, 1.84, 3.40, 0.18, "SWIGGY NET DELIVERY MARGIN (4 ORDERS, ₹)", size=7.4, bold=True, color=SLATE)
zero_x = 5.36
add_rect(s4, zero_x, 2.04, 0.015, 1.12, INK, rounded=False)
add_textbox(s4, 4.86, 3.20, 1.00, 0.20, "₹0 Break-even", size=6.9, color=MUTED, align=PP_ALIGN.CENTER)

# Solo -₹8 (pointing LEFT of zero line!)
add_textbox(s4, 4.16, 2.08, 0.90, 0.24, "4 Solo Orders", size=7.8, bold=True, color=INK)
add_rect(s4, zero_x - 0.28, 2.10, 0.28, 0.21, RED, rounded=True)
add_textbox(s4, zero_x + 0.06, 2.08, 1.35, 0.24, "-₹8.0 (Loss)", size=8.0, bold=True, color=RED)

# Mode A +₹2.3
add_textbox(s4, 4.16, 2.44, 0.96, 0.24, "Mode A Shared", size=7.8, bold=True, color=INK)
add_rect(s4, zero_x, 2.46, 0.20, 0.21, GREEN, rounded=True)
add_textbox(s4, zero_x + 0.24, 2.44, 1.90, 0.24, "+₹2.3 (+₹10.3 swing)", size=8.0, bold=True, color=GREEN_DARK)

# Mode B +₹41.4
add_textbox(s4, 4.16, 2.80, 0.96, 0.24, "Mode B Coins", size=7.8, bold=True, color=INK)
add_rect(s4, zero_x, 2.82, 1.38, 0.21, ORANGE, rounded=True)
add_textbox(s4, zero_x + 1.42, 2.80, 0.72, 0.24, "+₹41.4", size=8.0, bold=True, color=ORANGE_DARK)

# Exact N=2..6 Table
tbl4 = s4.shapes.add_table(6, 5, Inches(0.48), Inches(3.60), Inches(7.18), Inches(2.14))
style_table(
    tbl4.table,
    [1.02, 1.50, 1.46, 1.42, 1.78],
    ["Pool Size", "Mode A Fee", "Mode B (A/J)", "Rider Saved", "Swiggy vs Solo"],
    [
        ["N = 2", "₹25 (save ₹15)", "11 / 8 Coins", "₹36 / ₹30", "+₹3.2 / +₹16.7"],
        ["N = 3", "₹20 (save ₹20)", "17 / 11 Coins", "₹72 / ₹60", "+₹7.1 / +₹32.7"],
        ["N = 4 ★", "₹18 (save ₹22)", "19 / 13 Coins", "₹108 / ₹90", "+₹10.3 / +₹49.4"],
        ["N = 5", "₹16 (save ₹24)", "21 / 14 Coins", "₹144 / ₹120", "+₹14.2 / +₹66.1"],
        ["N = 6", "₹15 (save ₹25)", "22 / 15 Coins", "₹180 / ₹150", "+₹17.4 / +₹82.1"],
    ],
    highlight_row=3,
)

# 3-Way Impact KPI Tiles
kpis = [
    ("STUDENT & CAC IMPACT", "-55% Fee", "₹40 → ₹18 or 19 Coins\n₹5 CAC / 5★ Nudge order", GREEN_SOFT, GREEN_BORDER, GREEN_DARK),
    ("RIDER & MARGIN IMPACT", "-64% Cost", "₹42 → ₹15 rider cost/order\n35% surplus kept by Swiggy", ORANGE_SOFT, ORANGE_BORDER, ORANGE_DARK),
    ("SWIGGY SCALE IMPACT", "₹0 CapEx", "100% software on MCP\n+35–50% order frequency", VIOLET_SOFT, VIOLET_BORDER, VIOLET),
]
for i, (ktag, kv, ks, kbg, kbdr, kcol) in enumerate(kpis):
    kx = 0.48 + i * 2.44
    add_rect(s4, kx, 5.88, 2.30, 1.08, kbg, kbdr)
    add_textbox(s4, kx, 5.93, 2.30, 0.16, ktag, size=6.6, bold=True, color=kcol, align=PP_ALIGN.CENTER)
    add_textbox(s4, kx, 6.08, 2.30, 0.36, kv, size=19, bold=True, color=kcol, align=PP_ALIGN.CENTER)
    add_textbox(s4, kx + 0.08, 6.46, 2.14, 0.44, ks, size=7.6, bold=True, color=INK_2, align=PP_ALIGN.CENTER)

# Right Column: 500-Campus Scale Hero + 5 Revenue Levers
add_rect(s4, 7.82, 1.50, 5.06, 2.38, DARK_BG)
add_textbox(s4, 7.98, 1.60, 4.74, 0.22, "500-CAMPUS ILLUSTRATIVE SCALE (8.5 ACTIVE MOS/YR)", size=8, bold=True, color=PEACH_TXT)
add_rect(s4, 7.98, 1.90, 2.30, 0.80, DARK_CARD, RGBColor(0x33, 0x3A, 0x52))
add_textbox(s4, 8.10, 1.96, 2.06, 0.20, "Annualized GOV", size=7.8, color=LIGHT_TXT)
add_textbox(s4, 8.10, 2.18, 2.06, 0.42, "₹391.2 Cr", size=19, bold=True, color=PEACH_TXT)

add_rect(s4, 10.42, 1.90, 2.30, 0.80, DARK_CARD, RGBColor(0x33, 0x3A, 0x52))
add_textbox(s4, 10.54, 1.96, 2.06, 0.20, "Rider Cost Saved", size=7.8, color=LIGHT_TXT)
add_textbox(s4, 10.54, 2.18, 2.06, 0.42, "₹21.0 Cr", size=19, bold=True, color=MINT_TXT)

add_rect(s4, 7.98, 2.82, 4.74, 0.60, RGBColor(0x11, 0x33, 0x2A), GREEN)
add_textbox(s4, 8.10, 2.88, 2.8, 0.22, "NET ANNUAL CONTRIBUTION", size=7.8, bold=True, color=MINT_TXT)
add_textbox(s4, 8.10, 3.10, 2.9, 0.22, "+₹22.35 pooled swing • ₹4.7 Cr Coin liability", size=7.2, color=LIGHT_TXT)
add_textbox(s4, 10.95, 2.92, 1.65, 0.40, "₹88.1 Cr", size=18, bold=True, color=MINT_TXT, align=PP_ALIGN.RIGHT)
add_textbox(s4, 7.98, 3.48, 4.74, 0.34, "Editable live in /judge → CFO Sandbox (2,200 students/campus, 30% adoption, 50% pooled, 70% Coin redemption, +35% Dineout lift).", size=7.3, color=LIGHT_TXT)

add_rect(s4, 7.82, 4.02, 5.06, 2.94, WHITE, BORDER)
add_textbox(s4, 7.98, 4.12, 4.74, 0.22, "5 COMPOUNDING REVENUE & RETENTION LEVERS", size=8.2, bold=True, color=INK)
levers = [
    ("1. Order Frequency Lift", "+35–50% orders/mo", "SpeakPay 4s checkout + Mess Radar eliminate cart abandonment", 0.94, ORANGE),
    ("2. Closed-Loop Campus Coins", "100% Swiggy spend", "30-day expiry locks repeat orders across Food, Dineout & Instamart", 0.86, GREEN),
    ("3. Dineout + Scenes Share Gain", "+35% Dineout lift", "Shuttle Outings, City Runs & Vibe Squads steal Zomato Gold", 0.76, VIOLET),
    ("4. Featured Envelope & Mess Ads", "High-intent CPC", "Kitchens bid for Mess-Escape spike & party Envelope slots", 0.66, INK),
    ("5. ClubSync Sponsored Bulk", "₹5K–₹50K AOV", "Captures offline hackathon & fest budgets with QR ROI + GST", 0.58, ORANGE_DARK),
]
for i, (lt, lv, ls, frac, col) in enumerate(levers):
    ly = 4.38 + i * 0.49
    add_textbox(s4, 7.98, ly, 3.2, 0.19, lt, size=8.3, bold=True, color=INK)
    add_textbox(s4, 11.10, ly, 1.62, 0.19, lv, size=8.1, bold=True, color=col, align=PP_ALIGN.RIGHT)
    add_textbox(s4, 7.98, ly + 0.17, 4.74, 0.15, ls, size=7.0, color=MUTED)
    add_rect(s4, 7.98, ly + 0.34, 4.74, 0.08, RGBColor(0xEF, 0xEA, 0xE3), rounded=True)
    add_rect(s4, 7.98, ly + 0.34, 4.74 * frac, 0.08, col, rounded=True)


# =============================================================================
# SLIDE 5: EXECUTION PLAN, COSTS, KPIs & GUARDRAILS
# =============================================================================
s5 = prs.slides.add_slide(BLANK)
add_chrome(
    s5,
    "05 / 05",
    "Execution Plan, Pilot Costs, Dependencies & Safety Guardrails",
    "Ship-Ready 3-Phase Rollout Across Swiggy's 3,500+ Campuses — ₹0 Break Burn",
    "Zero physical lockers, zero student runners, zero restaurant POS changes in v1 — software MVP launches on existing Swiggy MCP with <6-week pilot payback.",
    "Swiggy Food for Thought Challenge 2.0 • TEAM BIRYANI — Tanish Shitanshu, Mohit, Sukhraj & Trishay",
    "Slide 5 / 5 • Ready to Pilot",
)

phases = [
    ("PHASE 1 • WEEKS 1–4 (PILOT)", "5 Campuses (Hostel + Outskirts)", DARK_BG, None, PEACH_TXT, WHITE, [
        "Seed via existing Swiggy Campus Catalysts",
        "Launch SpeakPay, 5-Min Pools, Mess Radar & Envelopes",
        "Validate pool fill rate, gate wait drop & Coin burn",
    ]),
    ("PHASE 2 • MONTHS 2–5 (SCALE)", "Top 200 Dense Campuses", ORANGE_SOFT, ORANGE_BORDER, ORANGE_DARK, INK, [
        "Roll out Shuttle Outings, City Runs & Vibe Squads",
        "Activate ClubSync QR sponsorships + GST invoices",
        "Monetize featured Envelope & Mess-Escape ad slots",
    ]),
    ("PHASE 3 • MONTHS 6–12 (NATIONAL)", "3,500+ Student Rewards Campuses", GREEN_SOFT, GREEN_BORDER, GREEN_DARK, INK, [
        "Expand Swiggy Campus Coins redemption to Instamart",
        "Add multi-day Trip Ledgers & kitchen prep-sync",
        "Auto-graduate seniors → Swiggy DeskEats 2.0",
    ]),
]
for i, (ptag, phead, bg, bdr, tcol, bcol, pts) in enumerate(phases):
    px = 0.48 + i * 4.22
    add_rect(s5, px, 1.50, 3.96, 1.62, bg, bdr)
    add_textbox(s5, px + 0.14, 1.57, 3.68, 0.20, ptag, size=7.8, bold=True, color=tcol)
    add_textbox(s5, px + 0.14, 1.77, 3.68, 0.26, phead, size=11.5, bold=True, color=bcol)
    add_bullets(s5, px + 0.14, 2.08, 3.68, 0.98, pts, size=8.4, color=LIGHT_TXT if bg == DARK_BG else INK_2, bold_prefix=False)
    if i < 2:
        add_textbox(s5, px + 3.96, 2.12, 0.26, 0.36, "▶", size=14, bold=True, color=ORANGE if i == 0 else GREEN, align=PP_ALIGN.CENTER)

# Bottom Left: Pilot Budget + Dependencies + KPI Table
add_rect(s5, 0.48, 3.26, 6.72, 1.44, WHITE, BORDER)
add_textbox(s5, 0.64, 3.34, 4.9, 0.20, "ESTIMATED PILOT COST & INTERNAL DEPENDENCIES", size=8, bold=True, color=ORANGE_DARK)
pb = add_rect(s5, 5.80, 3.32, 1.24, 0.24, GREEN, rounded=True)
pb.adjustments[0] = 0.5
add_textbox(s5, 5.80, 3.32, 1.24, 0.24, "< 6-Wk Payback", size=7.5, bold=True, color=WHITE, align=PP_ALIGN.CENTER)

add_rect(s5, 0.64, 3.62, 3.14, 0.96, ORANGE_SOFT, ORANGE_BORDER)
add_textbox(s5, 0.74, 3.68, 2.94, 0.18, "4-WEEK PILOT COST (5 CAMPUSES)", size=7.4, bold=True, color=ORANGE_DARK)
add_textbox(s5, 0.74, 3.86, 2.94, 0.28, "~₹14–18 Lakh", size=14, bold=True, color=INK)
add_textbox(s5, 0.74, 4.16, 2.94, 0.36, "6 eng + 1 PM + 1 designer (6-wk sprint) + ₹3–4L Catalysts. ₹0 CapEx.", size=7.4, color=SLATE)

add_rect(s5, 3.92, 3.62, 3.12, 0.96, CANVAS, BORDER)
add_textbox(s5, 4.02, 3.68, 2.92, 0.18, "SWIGGY DEPENDENCIES (ALL LIVE)", size=7.4, bold=True, color=INK)
add_textbox(s5, 4.02, 3.88, 2.92, 0.64, "• Student Rewards ID verification API\n• Swiggy MCP (Food / Dineout / Scenes)\n• Existing Cart/UPI Intent & Catalysts", size=7.7, color=SLATE)

add_rect(s5, 0.48, 4.78, 6.72, 2.22, WHITE, BORDER)
add_textbox(s5, 0.64, 4.84, 6.40, 0.18, "NORTH-STAR & GUARDRAIL PILOT KPIs", size=8, bold=True, color=INK)
tbl5 = s5.shapes.add_table(6, 2, Inches(0.64), Inches(5.04), Inches(6.40), Inches(1.42))
style_table(
    tbl5.table,
    [4.75, 1.65],
    ["Success Metric", "Pilot Target"],
    [
        ["Pool Fill Rate (N ≥ 2 within 5-min prep window)", "≥ 55%"],
        ["Orders / Active Student / Month", "+35–50% lift"],
        ["Targeted Mess-Radar Alert CTR", "≥ 18%"],
        ["Swiggy Campus Coin Redemption (Closed-Loop)", "65–75%"],
        ["Notification Mute Rate (Anti-Spam Guardrail)", "< 5%"],
    ],
)
for row in tbl5.table.rows:
    row.height = Inches(0.23)
    for cell in row.cells:
        cell.margin_top = Pt(1.5)
        cell.margin_bottom = Pt(1.5)
        for p in cell.text_frame.paragraphs:
            for r in p.runs:
                r.font.size = Pt(7.9)
add_rect(s5, 0.64, 6.56, 6.40, 0.36, GREEN_SOFT, GREEN_BORDER)
add_textbox(s5, 0.74, 6.60, 6.20, 0.28, "Stage-Gate: Unlock Phase 2 (200 campuses) once Pool Fill ≥ 55%, Contribution Margin > Solo & Mute Rate < 5%.", size=7.6, bold=True, color=GREEN_DARK)

# Bottom Right: 5 Safety Guardrails
add_rect(s5, 7.36, 3.26, 5.52, 3.70, WHITE, BORDER)
add_textbox(s5, 7.52, 3.34, 5.20, 0.20, "BUILT-IN RISK & SAFETY GUARDRAILS (ENGINEERED IN CODE)", size=8, bold=True, color=INK)
risks = [
    ("1", "Zero Notification Fatigue", "5-factor score ≥0.45, opt-in only, max 2 pings/day, 45m cooldown & quiet hours."),
    ("2", "Zero Anchor Delivery Delay", "Join window runs during kitchen prep (2–5m); 0 joiners = normal solo delivery."),
    ("3", "Campus Safety & Privacy First", "Verified college IDs, friends-only names, women-only Vibe toggle, PII Wall moderation."),
    ("4", "Anti-Gaming Coin Integrity", "40/day earn cap, 20% bill cap, distinct-account conversions only, bad kitchens blocked."),
    ("5", "Zero Semester-Break Burn", "100% software architecture auto-hibernates during 3.5-month breaks at ₹0 idle cost."),
]
for i, (rnum, rhead, rbody) in enumerate(risks):
    ry = 3.64 + i * 0.64
    add_rect(s5, 7.52, ry, 5.20, 0.56, CANVAS, BORDER)
    dot = add_rect(s5, 7.62, ry + 0.13, 0.30, 0.30, ORANGE_SOFT, ORANGE_BORDER)
    add_textbox(s5, 7.62, ry + 0.15, 0.30, 0.26, rnum, size=9, bold=True, color=ORANGE_DARK, align=PP_ALIGN.CENTER)
    add_textbox(s5, 8.00, ry + 0.05, 4.64, 0.20, rhead, size=8.6, bold=True, color=INK)
    add_textbox(s5, 8.00, ry + 0.24, 4.64, 0.28, rbody, size=7.6, color=SLATE)

os.makedirs(os.path.dirname(OUT_PPTX), exist_ok=True)
prs.save(OUT_PPTX)
print(f"Saved editable PPTX: {OUT_PPTX} ({os.path.getsize(OUT_PPTX) / 1024:.1f} KB)")
