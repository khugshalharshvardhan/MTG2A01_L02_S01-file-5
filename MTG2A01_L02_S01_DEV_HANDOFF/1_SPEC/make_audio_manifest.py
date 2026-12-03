"""Audio manifest for MTG2A01_L02_S01: every VO clip the built lesson plays (page, where it is used, the exact Hindi
line, length, source) and every sound effect / music file, with what changed in the VO since the Round 5 card
(1_SPEC/_vo_baseline_round5.json). Reads 3_BUILD/card.json and 3_BUILD/assets/Audio, so run it after a build.
    PYTHONUTF8=1 python 1_SPEC/make_audio_manifest.py  ->  MTG2A01_L02_S01_AUDIO_MANIFEST.xlsx (handoff root)"""
import json
import os
import re
import shutil
import subprocess
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CODE = "MTG2A01_L02_S01"
AUD = os.path.join(ROOT, "3_BUILD", "assets", "Audio")
OUT = os.path.join(ROOT, f"{CODE}_AUDIO_MANIFEST.xlsx")
FFPROBE = shutil.which("ffprobe")

card = json.load(open(os.path.join(ROOT, "3_BUILD", "card.json"), encoding="utf-8"))
base = json.load(open(os.path.join(HERE, "_vo_baseline_round5.json"), encoding="utf-8"))
text, old = card["assets"]["audio_text"], base["assets"]["audio_text"]
ext = card["assets"].get("audio_ext", "ogg")

SCREEN = {"T1": "Teach · 2s (0–10)", "T2": "Teach · 5s (0–30)", "T3": "Teach · 10s (0–50)",
          "G1": "Q1 · frog 50 → ?", "G2": "Q2 · frog 14 → ?", "G3": "Q3 · frog 30 → ?",
          "G4": "Q4 · grasshopper 30…36, ?", "G5": "Q5 · rabbit 10…16, ?, ?", "G6": "Q6 · squirrel 55, 60, 65, ?, ?",
          "G7": "Q7 · earthworm 50, 60, ?, 80, ?, 100", "GAME": "Game · अंतरिक्ष की सैर", "CEL": "Celebration"}
ROLE = {"q": "question", "intro": "intro", "wa1": "1st wrong try", "wa2": "2nd wrong try (hint)", "wa3": "3rd wrong try (answer shown)",
        "correct": "correct answer", "hint": "hint popup", "pre_hint": "before the hint", "after_hint": "after the hint",
        "title_vo": "menu title", "choose_vo": "menu: 10 s idle", "guide_vo": "round 1 demo (ghost hand)",
        "all_done_vo": "all three levels done", "done": "level done → menu", "prompt": "page line"}


def duration(aid):
    f = os.path.join(AUD, f"{aid}.{ext}")
    if not (FFPROBE and os.path.isfile(f)):
        return None
    r = subprocess.run([FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True)
    try:
        return round(float(r.stdout.strip()), 2)
    except ValueError:
        return None


def describe(aid, path):
    """a readable 'where' from the JSON key path of a VO id inside a slide's data"""
    keys = [k for k in path if isinstance(k, str)]
    idx = [k for k in path if isinstance(k, int)]
    if "steps" in keys:
        return f"step {idx[0] + 1}" + (" · count word (number pops)" if aid.startswith("vo_c_") else "")
    if "blanks" in keys:
        last = [k for k in keys if k != "blanks"][-1]
        return f"blank {idx[0] + 1} · {ROLE.get(last, last)}"
    if "levels" in keys:
        lvl = card_slide["data"]["levels"][idx[0]]
        if "rounds" in keys:
            return f"{lvl['label']} · round {idx[1] + 1} intro (only the first round played)"
        return f"{lvl['label']} · {ROLE.get(keys[-1], keys[-1])}"
    k = [k for k in keys if k not in ("vo",)]
    return ROLE.get(k[0], k[0]) if k else ""


def walk(node, path, hits):
    if isinstance(node, dict):
        for k, v in node.items():
            walk(v, path + [k], hits)
    elif isinstance(node, list):
        for i, v in enumerate(node):
            walk(v, path + [i], hits)
    elif isinstance(node, str) and node in text:
        hits.append((node, path))


# every place each VO id is used, in play order
uses = {}
order = []
def use(aid, page, screen, where):
    if aid not in uses:
        uses[aid] = []; order.append(aid)
    if (page, screen, where) not in uses[aid]:
        uses[aid].append((page, screen, where))

use(card.get("landing_audio"), "Cover", "Title screen", "greeting (speaker replays it)")
for ph, aid in card.get("phase_transition_audio", {}).items():
    use(aid, "Transition", f"before the {ph} pages", "transition line")
for i, card_slide in enumerate(card["slides"]):
    hits = []
    walk(card_slide["data"], [], hits)
    if card_slide["type"] == "CELEBRATION":
        hits.append((card_slide["audio"]["prompt"], ["prompt"]))
    for aid, path in hits:
        use(aid, i + 1, f"{card_slide['id']} · {SCREEN.get(card_slide['id'], card_slide['type'])}",
            describe(aid, path))
    if card_slide["type"] == "SPACE_PODS":
        for L in card_slide["data"]["levels"]:
            for R in L["rounds"]:
                for n in R["seq"]:
                    if f"vo_g_n_{n}" in text:
                        use(f"vo_g_n_{n}", i + 1, f"{card_slide['id']} · {SCREEN['GAME']}", "number said when an animal is seated")


def source(aid):
    if aid in ("vo_pt_tutorial", "vo_pt_guided", "vo_pt_practice"):
        return "file4 recording (kit)"
    if aid == "vo_well_done":
        return "recording from HI02H09_L01_S01"
    if aid in ("vo_g_title", "vo_g_choose"):
        return "cut from the vo_g_menu recording (TTS credits exhausted)"
    return "Gemini TTS (Leda)"


def status(aid):
    if aid not in old:
        return "NEW"
    return "TEXT CHANGED" if old[aid] != text[aid] else "unchanged"


wb = Workbook()
HEAD = Font(bold=True, color="FFFFFF"); HFILL = PatternFill("solid", fgColor="1F4E78")
FILL = {"NEW": PatternFill("solid", fgColor="E2EFDA"), "TEXT CHANGED": PatternFill("solid", fgColor="FFF2CC"),
        "REMOVED": PatternFill("solid", fgColor="FCE4D6")}
WRAP = Alignment(wrap_text=True, vertical="top")


def sheet(ws, header, rows, widths, status_col=None):
    ws.append(header)
    for c in ws[1]:
        c.font = HEAD; c.fill = HFILL; c.alignment = Alignment(vertical="center", wrap_text=True)
    for r in rows:
        ws.append(r)
        if status_col is not None and r[status_col] in FILL:
            for c in ws[ws.max_row]:
                c.fill = FILL[r[status_col]]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.alignment = WRAP
    ws.freeze_panes = "A2"; ws.auto_filter.ref = ws.dimensions


vo_rows = []
for n, aid in enumerate(order, 1):
    u = uses[aid]
    vo_rows.append([n, ", ".join(dict.fromkeys(str(p) for p, _, _ in u)), "; ".join(dict.fromkeys(s for _, s, _ in u)),
                    aid, text[aid], "; ".join(dict.fromkeys(w for _, _, w in u if w)), duration(aid), source(aid), status(aid),
                    old.get(aid, "") if status(aid) == "TEXT CHANGED" else "", f"assets/Audio/{aid}.{ext}"])
unused = [a for a in text if a not in uses]
for aid in unused:
    vo_rows.append([len(vo_rows) + 1, "—", "(declared, not played)", aid, text[aid], "", duration(aid), source(aid), status(aid), "", f"assets/Audio/{aid}.{ext}"])

ws = wb.active; ws.title = "VO"
sheet(ws, ["#", "Page", "Screen", "Audio id", "Hindi line (spoken)", "Where it plays", "Length (s)", "Source", "Change since Round 5", "Old line", "File"],
      vo_rows, [5, 8, 30, 18, 60, 34, 9, 26, 14, 40, 30], status_col=8)

removed = [[aid, old[aid]] for aid in old if aid not in text]
ws = wb.create_sheet("Removed VO")
sheet(ws, ["Audio id", "Hindi line (no longer played)"], removed, [20, 80])

SFX = {
    "sfx_water_splash": "teach pages: टप्पू lands on a lily pad (user's water splash)",
    "sfx_frog_hop": "टप्पू's hop (teach pages, G1)", "sfx_frog_croak": "टप्पू's croak on each hop; frog in the game",
    "sfx_animal_hop": "rabbit / squirrel hops (G5, G6), grasshopper landing", "sfx_grasshopper": "G4 grasshopper flight (user's sound)",
    "sfx_wriggle": "G7 earthworm crawl", "sfx_eating": "G5–G7 bites (user's eating sound)", "sfx_pop": "hint step counts; food jumps into the paws",
    "sfx_ref_correct": "right answer (G1–G7)", "sfx_ref_wrong": "wrong answer (G1–G7)", "sfx_ref_tap": "option tap",
    "bgm_space": "game page music loop (ducks under speech)", "sfx_space_chime": "game: row of five complete",
    "sfx_space_twinkle": "game: right seat", "sfx_space_sputter": "game: wrong seat (engine cough)",
    "sfx_space_dock": "game: animal docks in a pod", "sfx_space_ignite": "game: engines start", "sfx_space_launch": "game: lift-off",
    "sfx_space_travel": "game: camera to the next dock", "sfx_space_flyby": "game: leftover animals leave", "sfx_space_ready": "game: level / round starts",
    "sfx_space_rabbit": "game: rabbit picked up", "sfx_space_squirrel": "game: squirrel picked up", "sfx_space_puff": "game (unused since R6)",
    "bgm_lesson": "lesson music (fades out on the game page)", "sfx_play_button": "cover play button", "sfx_next_button": "→ button",
    "sfx_whoosh": "page transitions", "sfx_celebrate": "celebration page", "sfx_fb_correct": "engine feedback (right)", "sfx_fb_incorrect": "engine feedback (wrong)",
}
sfx_rows = []
for f in sorted(os.listdir(AUD)):
    aid, e = os.path.splitext(f)
    if aid in text or e != "." + ext:
        continue
    sfx_rows.append([aid, SFX.get(aid, ""), duration(aid), f"assets/Audio/{f}"])
ws = wb.create_sheet("SFX & music")
sheet(ws, ["Audio id", "Where it plays", "Length (s)", "File"], sfx_rows, [22, 60, 10, 34])

counts = {s: sum(1 for r in vo_rows if r[8] == s) for s in ("NEW", "TEXT CHANGED", "unchanged")}
ws = wb.create_sheet("Summary", 0)
for r in [["Lesson", f"{CODE} · {card['title']['hi']}"], ["VO clips played", len(order)], ["VO declared but not played", len(unused)],
          ["New since Round 5", counts["NEW"]], ["Text changed since Round 5", counts["TEXT CHANGED"]], ["Unchanged", counts["unchanged"]],
          ["Removed since Round 5", len(removed)], ["Sound effects / music files", len(sfx_rows)],
          ["Total VO length (s)", round(sum(r[6] or 0 for r in vo_rows), 1)],
          ["Note", "Spoken numbers are Hindi words; shown numbers are digits. Lines marked 'Gemini TTS' are synthetic takes awaiting a human re-record."]]:
    ws.append(r)
ws.column_dimensions["A"].width = 30; ws.column_dimensions["B"].width = 90
for c in ws["A"]:
    c.font = Font(bold=True)
wb.save(OUT)
print(f"{os.path.basename(OUT)}: {len(order)} VO played, {len(unused)} unused, new {counts['NEW']}, changed {counts['TEXT CHANGED']}, removed {len(removed)}, {len(sfx_rows)} sfx")
