"""Slide-wise manifest for MTG2A01_L02_S01: every page of the built lesson in play order, and for each page ALL its
entries together before the next page starts — the screen and its art, the top line, every VO clip in the order it
plays (exact Hindi line, when it plays, length, file), the sound effects, the interaction, the → button, and the
latest changes that apply to that page (CHANGES.md, up to R10-U).
Reads 3_BUILD/card.json and 3_BUILD/assets, so run it after a build.
    python 1_SPEC/make_slide_manifest.py  ->  MTG2A01_L02_S01_SLIDE_MANIFEST.xlsx (handoff root)
Page numbers are the user's: page 1 = T1 … page 12 = CEL (the cover and the phase gates are not numbered)."""
import json
import os
import struct
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CODE = "MTG2A01_L02_S01"
B = os.path.join(ROOT, "3_BUILD")
AUD = os.path.join(B, "assets", "Audio")
OUT = os.path.join(ROOT, f"{CODE}_SLIDE_MANIFEST.xlsx")

card = json.load(open(os.path.join(B, "card.json"), encoding="utf-8"))
TEXT = card["assets"]["audio_text"]
EXT = card["assets"].get("audio_ext", "ogg")
S = {s["id"]: s for s in card["slides"]}


def ogg_seconds(path):
    """length of an Ogg Opus / Vorbis file from its last page's granule position (no ffprobe needed)"""
    try:
        data = open(path, "rb").read()
    except OSError:
        return None
    if data[4:8] == b"ftyp":                                     # [R11-14] AAC .m4a: read the length with macOS afinfo
        import subprocess, re
        out = subprocess.run(["afinfo", path], capture_output=True, text=True).stdout
        m = re.search(r"estimated duration: ([\d.]+)", out)
        return round(float(m.group(1)), 2) if m else None
    if data[:4] == b"RIFF" and data[8:12] == b"WAVE":          # a few kit files are WAV data under an .ogg name
        import io, wave
        try:
            with wave.open(io.BytesIO(data)) as w:
                return round(w.getnframes() / w.getframerate(), 2)
        except wave.Error:
            return None
    last = data.rfind(b"OggS")
    if last < 0:
        return None
    granule = struct.unpack_from("<q", data, last + 6)[0]
    i = data.find(b"OpusHead")
    if i >= 0:
        return round((granule - struct.unpack_from("<H", data, i + 10)[0]) / 48000, 2)
    i = data.find(b"\x01vorbis")
    if i >= 0:
        return round(granule / struct.unpack_from("<I", data, i + 12)[0], 2)
    return None


def secs(aid):
    return ogg_seconds(os.path.join(AUD, f"{aid}.{EXT}")) if aid else None


def afile(aid):
    return f"assets/Audio/{aid}.{EXT}" if aid else ""


def ifile(name):
    return name if "/" in name or name.endswith(".svg") else f"assets/Images/{name}.webp"


rows = []          # (page, screen, kind, id, hindi, when, length, file, notes)
page_ord = []


def page(num, screen):
    page_ord.append((num, screen))
    return lambda kind, aid="", hindi="", when="", notes="", length=None, file=None: rows.append(
        [num, screen, kind, aid, hindi, when,
         length if length is not None else (secs(aid) if kind == "VO" else (secs(aid) if kind == "SFX" else None)),
         file if file is not None else (afile(aid) if kind in ("VO", "SFX") else (ifile(aid) if kind == "Image" and aid else "")),
         notes])


def vo(add, aid, when, notes=""):
    if aid:
        add("VO", aid, TEXT.get(aid, "(no text in card)"), when, notes)


# ------------------------------------------------------------------ cover
add = page("Cover", "Title screen «टप्पू मेंढक की कूद»")
add("Screen", "", "", "first screen", "pond cover: टप्पू and his friend, the title, the round play button")
add("Image", "sc_landing"); add("Image", "btn-play-round.svg", file="assets/Images/btn-play-round.svg")
add("Image", "btn-play-round-waiting.svg", "", "while the greeting plays", "grey 'waiting' play button", file="assets/Images/btn-play-round-waiting.svg")
vo(add, card.get("landing_audio"), "on open; the speaker replays it", "R9-1: tapping the speaker greys the play button (shown, disabled) until the greeting ends")
add("SFX", "sfx_play_button", "", "play button tap")
add("SFX", "bgm_lesson", "", "lesson music starts", "fades out on the game page")

TRANS = card.get("phase_transition_audio", {})


def gate(phase, before):
    a = page("Gate", f"Phase gate → {phase} (before {before})")
    a("Screen", "", "", "between phases", "dark 60% blur scrim with the phase card")
    vo(a, TRANS.get(phase), "on the gate", "file4 recording (kit)")
    a("SFX", "sfx_whoosh", "", "page transition")


NAV_TEACH = ("→ hidden while the page plays; appears (pulsing) only when the page is done (R10-P). After it has appeared, "
             "tapping the speaker replays the page's last lines and greys → (disabled, still shown) until the VO ends, then it is live again.")
NAV_Q = ("No → on this page (auto_advance_from = 3: pages 4–11 move on by themselves). When the right answer and its ending "
         "have played, the page unlocks and the lesson goes to the next page on its own; if that ever fails, → comes back after 5.2 s.")

# ------------------------------------------------------------------ T1–T3 bridge teach
TEACH_SCREEN = {"T1": "दो-दो की गिनती · 0 → 10", "T2": "पाँच-पाँच की गिनती · 0 → 30 (camera follows)", "T3": "दस-दस की गिनती · 0 → 50 (camera follows)"}
gate("tutorial", "page 1")
for n, sid in ((1, "T1"), (2, "T2"), (3, "T3")):
    s = S[sid]; d = s["data"]
    add = page(n, f"{sid} · BRIDGE_TEACH · {TEACH_SCREEN[sid]}")
    add("Screen", "", "", "", f"pond frame: lily pads {d['lo']}–{d['hi']}, numbers under every pad; टप्पू starts on {d['lo']}, "
        f"his friend waits on {d['hi']}. No caption — the VO carries it." + (" The camera tours to the friend and back, then follows each jump." if d.get("camera") else ""))
    add("Text", "", d.get("heading", ""), "heading inside the frame")
    add("Image", "lesson_frog", "", "", "टप्पू (and lesson_frog_leap, his legs-out hop frame)")
    add("Image", d.get("friend", "lesson_friend_gold"), "", "", "टप्पू's friend on the last pad")
    add("Image", "prop_lily"); add("Image", "sc_pond_v4", "", "", "pond background")
    k = 0
    for si, st in enumerate(d["steps"], 1):
        if st.get("wait_tap"):
            add("Interaction", "", "", f"step {si}: waits for a tap on टप्पू",
                f"टप्पू pulses with a hand cue (repeats every 6 s); the tap makes him jump {d['step']} steps")
        for c in st["clips"]:
            k += 1
            acts = []
            if c.get("focus"): acts.append(f"{'friend' if c['focus'] == 'friend' else 'टप्पू'} glows")
            if c.get("wave"): acts.append("friend waves")
            if c.get("cam") == "tour": acts.append("camera glides to the friend and back")
            if c.get("cam") == "recap": acts.append("camera pulls back for the recap")
            if c.get("dot") is not None: acts.append(f"dot steps onto {c['dot']}")
            if c.get("glow") is not None: acts.append(f"pad {c['glow']} glows")
            if c.get("mark") is not None: acts.append(f"number {c['mark']} pops")
            if c.get("span"): acts.append(f"pads {c['span'][0] + 1}–{c['span'][1]} light up one by one")
            if c.get("happy"): acts.append("happy line (the meeting has already played)")
            if c.get("pause_after"): acts.append(f"then a {c['pause_after']} ms pause")
            if c.get("glow_end") is not None: acts.append(f"pad {c['glow_end']} glows after the line")
            if c.get("jump"):
                a_, b_ = c["jump"]
                when = (f"step {si} · after the tap: " if st.get("wait_tap") else f"step {si} · ") + \
                       f"टप्पू jumps {a_} → {b_} FIRST; the VO starts only after he has landed (R10-O)"
                if b_ == d["hi"]:
                    when += ", and after the meeting animation"
                    acts.append("MEETING (R10-O, same on pages 1–3): the last leaf opens out, the friend steps aside, both frogs glow, "
                                "jump for joy ×3, then the friend waves")
            else:
                when = f"step {si}" + (" · count word" if c["vo"].startswith("vo_c_") else "")
            vo(add, c["vo"], when, "; ".join(acts))
    add("SFX", "sfx_frog_hop", "", "each jump (0.7)"); add("SFX", "sfx_frog_croak", "", "each jump; the meeting")
    add("SFX", "sfx_water_splash", "", "each landing on a pad (0.85)")
    add("Navigation", "", "", "end of the page", NAV_TEACH)
    if sid == "T1":
        add("Change", "", "", "", "R10-O: the friend's wave after the meeting is no longer T1-only data (wave_end removed); "
            "every page now plays the same built-in meeting")
    if sid in ("T2", "T3"):
        add("Change", "", "", "", "R10-O: tapped jumps — टप्पू lands first, then the VO «… पर पहुँच गया!» (it used to start mid-air)")

# ------------------------------------------------------------------ G1–G3 jump pick
gate("guided", "page 4")
for n, sid in ((4, "G1"), (5, "G2"), (6, "G3")):
    s = S[sid]; d = s["data"]
    add = page(n, f"{sid} · JUMP_PICK · frog on {d['at']}, {d['step']} steps → ?")
    add("Screen", "", "", "", f"number line {d['lo']}–{d['hi']}; earlier jumps {', '.join(map(str, d['prior']))} drawn as red arcs; "
        f"the frog stands on {d['at']}; three options below")
    add("Text", "", d.get("ost", ""), "top line, the whole page", "R11-5: right answers, hints and wrong tries never rewrite it (heard in the VO only)")
    add("Image", d.get("frog", "lesson_frog"))
    add("Interaction", "", "", "options", f"options {', '.join(map(str, d['options']))}; answer {d['answer']}. Locked while the question plays.")
    for c in d["q"]:
        vo(add, c["vo"], "question, on open", f"number {c['glow']} glows" if c.get("glow") is not None else "")
    if d["wa1"].get("replay_q"):
        for c in d["q"]:
            vo(add, c["vo"], "1st wrong try · the question plays again", "option wiggles")
    else:
        vo(add, d["wa1"]["vo"], "1st wrong try", "option wiggles")
    vo(add, d["wa2"]["vo"], "2nd wrong try (hint)", "the steps walk forward one by one with rising pops (R9-4)")
    vo(add, d["wa3"]["vo"], "3rd wrong try", "the other options fade; the answer pulses with the hand cue")
    vo(add, d["correct"], "correct answer", f"confetti; the frog hops {d['at']} → {d['answer']} while this plays")
    add("SFX", "sfx_ref_tap", "", "option tap"); add("SFX", "sfx_ref_correct", "", "right answer"); add("SFX", "sfx_ref_wrong", "", "wrong answer")
    add("SFX", "sfx_pop", "", "each hint step"); add("SFX", "sfx_frog_hop", "", "the frog's hop")
    add("Navigation", "", "", "after the right answer", NAV_Q)

# ------------------------------------------------------------------ G4–G7 sequence fill
SEQ = {
    "G4": ("grasshopper", "R10-Q / R10-R: plain page (meadow edges removed); a branch from the user's reference reaches in from the right "
           "edge just past the strip (prop_branch_g4_ref + its big leaf prop_branch_g4_ref_leaf, which sways); all numbers and the «?» "
           "are on the strip from the start; the grasshopper starts on 30 and hops 32 → 34 → 36 with the counting VO",
           "after the answer the grasshopper flies onto the branch's big leaf, which rocks"),
    "G5": ("rabbit", "R10-S / R10-T: plain page (garden edges removed); the carrot lies on its side (29°) at the last box's RIGHT edge, "
           "128 px (reference) wide, never left of where the landed rabbit's right side will be — no overlap",
           "the rabbit lands on the last box, picks the carrot up (it turns and shrinks into the paws), eats it in 4 bites, hearts, happy hop"),
    "G6": ("squirrel", "R10-S / R10-T: plain page (woodland edges removed); the acorn stands at the last box's RIGHT edge, 100 px "
           "(reference) wide, never under the landed squirrel",
           "the squirrel lands, picks the acorn up, eats it in 4 bites, hearts, happy hop"),
    "G7": ("earthworm", "R10-S / R10-T: plain page (garden edges removed); the leaf on box 100 is the user's reference leaf "
           "(prop_leaf_g10_ref: light green, brown stalk), placed as on that screen",
           "the worm crawls to the leaf on 100, rears back and takes a big bite (scalloped bite, leaf crumbs), then chews"),
}
FOODIMG = {"G4": ["prop_branch_g4_ref", "prop_branch_g4_ref_leaf"], "G5": ["prop_food_carrot"], "G6": ["prop_food_acorn"], "G7": ["prop_leaf_g10_ref"]}
for n, sid in ((7, "G4"), (8, "G5"), (9, "G6"), (10, "G7")):
    s = S[sid]; d = s["data"]
    seq = ", ".join("?" if v is None else str(v) for v in d["seq"])
    name, change, ending = SEQ[sid]
    add = page(n, f"{sid} · SEQ_FILL · {name} · {seq}")
    add("Screen", "", "", "", f"number strip {seq} on a plain page; the {name} stands on the strip (146 px tall); options below. "
        "All boxes are visible from the start.")
    add("Text", "", d.get("ost", ""), "top line, the whole page", "R10-A: wrong tries, hints and right answers never rewrite it")
    add("Image", d["animal"], "", "", f"the {name}")
    for im in FOODIMG[sid]:
        add("Image", im)
    for c in d.get("intro", []):
        acts = [f"box {c['reveal'] + 1} glows" if c.get("reveal") is not None else "", f"hops to box {c['hop'] + 1}" if c.get("hop") else ""]
        vo(add, c["vo"], "intro, on open", "; ".join(a for a in acts if a))
    for c in d["q"]:
        vo(add, c["vo"], "question", "the options appear after it")
    add("Interaction", "", "", "options", f"options {', '.join(map(str, d['options']))}; "
        f"{len(d['blanks'])} blank(s), filled one at a time (the active «?» pulses)")
    for bi, bl in enumerate(d["blanks"], 1):
        tag = f"blank {bi} (answer {bl['answer']})"
        vo(add, bl.get("wa1"), f"{tag} · 1st wrong try", "option wiggles")
        vo(add, bl.get("pre_hint"), f"{tag} · 2nd wrong try, before the hint")
        vo(add, bl.get("hint"), f"{tag} · 2nd wrong try · hint popup", f"popup number line {bl['hint_range'][0]}–{bl['hint_range'][1]}: "
           "the animal and red jumps, dots count up one at a time with rising pops (R9-4/R9-5)")
        vo(add, bl.get("after_hint"), f"{tag} · after the hint")
        vo(add, bl.get("wa3"), f"{tag} · 3rd wrong try", "the other options fade; the answer pulses with the hand cue")
        vo(add, bl.get("correct"), f"{tag} · correct", "the number flies into the box, confetti; the animal moves on while this plays")
    add("Interaction", "", "", "after the last blank", ending)
    move = {"G4": "sfx_grasshopper", "G5": "sfx_animal_hop", "G6": "sfx_animal_hop", "G7": "sfx_wriggle"}[sid]
    add("SFX", move, "", "the animal's move")
    if sid != "G4":
        add("SFX", "sfx_eating", "", "each bite (user's eating sound)")
    add("SFX", "sfx_ref_tap", "", "option tap"); add("SFX", "sfx_ref_correct", "", "right answer"); add("SFX", "sfx_ref_wrong", "", "wrong answer")
    add("SFX", "sfx_pop", "", "hint dots" + ("; the food jumps into the paws" if sid in ("G5", "G6") else ""))
    add("Navigation", "", "", "after the ending", NAV_Q)
    add("Change", "", "", "", change)

# ------------------------------------------------------------------ game
gate("practice", "page 11")
g = S["GAME"]["data"]
add = page(11, "GAME · SPACE_PODS · «अंतरिक्ष की सैर»")
add("Screen", "", "", "", "full-screen space game: menu of three level cards (2s / 5s / 10s); each level has its own sky, ground and "
    "planet (R8-6); 3 rounds per level, seat the animals in the pods in order, then lift-off")
add("Text", "", g.get("title", ""), "menu heading")
for L in g["levels"]:
    add("Image", L["cast"], "", f"{L['label']}", "the level's animal")
add("Image", "sc_space_menu.svg", file="assets/Images/sc_space_menu.svg")
for f in ("sc_space_l2.svg", "sc_space_l5.svg", "sc_space_l10.svg"):
    add("Image", f, file=f"assets/Images/{f}")
add("Image", "sp_pod")
vo(add, g.get("title_vo"), "menu opens")
vo(add, g.get("choose_vo"), f"menu: {g.get('inactivity_ms', 10000) // 1000} s idle", "the cards call first, then this one short line")
for L in g["levels"]:
    for ri, R in enumerate(L["rounds"], 1):
        if R.get("vo"):
            vo(add, R["vo"], f"{L['label']} · round {ri} intro (first round only)")
    vo(add, L.get("done"), f"{L['label']} done → back to the menu", "the card gets its badge")
vo(add, g.get("guide_vo"), "round 1 demo", "a ghost hand shows the move")
nums = sorted({n for L in g["levels"] for R in L["rounds"] for n in R["seq"] if f"vo_g_n_{n}" in TEXT})
for n_ in nums:
    vo(add, f"vo_g_n_{n_}", "the number, said when an animal is seated")
vo(add, g.get("all_done_vo"), "all three levels done")
for sfx, w in (("bgm_space", "music loop (ducks under speech)"), ("sfx_space_ready", "level / round starts"), ("sfx_space_dock", "animal docks"),
               ("sfx_space_twinkle", "right seat"), ("sfx_space_sputter", "wrong seat"), ("sfx_space_chime", "row of five complete"),
               ("sfx_space_ignite", "engines start"), ("sfx_space_launch", "lift-off"), ("sfx_space_travel", "camera to the next dock"),
               ("sfx_space_flyby", "leftover animals leave"), ("sfx_space_rabbit", "rabbit picked up"), ("sfx_space_squirrel", "squirrel picked up")):
    add("SFX", sfx, "", w)
add("Navigation", "", "", "", "no → on the game page: it moves on by itself when all three levels are done")

# ------------------------------------------------------------------ celebration
c = S["CEL"]
add = page(12, "CEL · CELEBRATION")
add("Screen", "", "", "", "Swifty's celebration animation (sprite sheets in assets/UI/celebration/) with confetti")
add("Text", "", c.get("prompt_hi", ""), "on screen")
vo(add, c["audio"]["prompt"], "on open, lip-synced", "recording from HI02H09_L01_S01")
add("SFX", c["audio"].get("sfx", "sfx_celebrate"), "", "on open")
add("Navigation", "", "", "", "the end button appears after the VO")

# ------------------------------------------------------------------ every page
ALL = [["Pages 1–3, 12", "→ button", "R10-P", "Hidden until the page first unlocks it, then shown pulsing. Once it has appeared, a speaker tap greys it out "
        "(disabled but visible) for the whole replay; it is live again when the VO ends (no clip and no sequence gap for 400 ms; "
        "if the page has nothing to replay, after 0.9 s)."],
       ["All pages", "Speaker", "R10-U", "Grey and deaf for the whole of a VO sequence (body.spk-busy), not only while one clip plays — the CSS rule "
        "for it was disabled by a stray ======= line until R10-U."],
       ["All pages", "→ sound", "", "sfx_next_button on every → tap; sfx_whoosh on page changes; lesson music dips under every sound effect."]]

# ------------------------------------------------------------------ workbook
wb = Workbook()
HEAD = Font(bold=True, color="FFFFFF"); HFILL = PatternFill("solid", fgColor="1F4E78")
BAND = PatternFill("solid", fgColor="D9E2F3"); BANDF = Font(bold=True, size=12, color="1F3864")
KIND = {"VO": "FFFFFF", "SFX": "F2F2F2", "Image": "EAF4E4", "Screen": "FFF8E1", "Text": "FFF8E1",
        "Interaction": "FDEBDD", "Navigation": "E8E3F3", "Change": "FFF2CC"}
WRAP = Alignment(wrap_text=True, vertical="top")

ws = wb.active; ws.title = "Slide-wise"
header = ["Page", "Screen", "#", "Entry", "Id / asset", "Hindi (spoken or shown)", "When / trigger", "Length (s)", "File", "Notes / latest change"]
ws.append(header)
for cell in ws[1]:
    cell.font = HEAD; cell.fill = HFILL; cell.alignment = Alignment(vertical="center", wrap_text=True)
counts = {}
for num, screen in page_ord:
    mine = [r for r in rows if r[0] == num and r[1] == screen]
    ws.append([f"PAGE {num}" if isinstance(num, int) else str(num).upper(), screen] + [""] * 8)
    for cell in ws[ws.max_row]:
        cell.fill = BAND; cell.font = BANDF
    for i, r in enumerate(mine, 1):
        p, sc, kind, aid, hindi, when, length, file, notes = r
        ws.append([p, sc, i, kind, aid, hindi, when, length, file, notes])
        for cell in ws[ws.max_row]:
            cell.fill = PatternFill("solid", fgColor=KIND.get(kind, "FFFFFF")); cell.alignment = WRAP
        counts[kind] = counts.get(kind, 0) + 1
for i, w in enumerate([8, 34, 5, 12, 26, 58, 40, 9, 34, 70], 1):
    ws.column_dimensions[get_column_letter(i)].width = w
ws.freeze_panes = "C2"; ws.auto_filter.ref = ws.dimensions

ws2 = wb.create_sheet("All pages")
ws2.append(["Applies to", "Element", "Change", "Behaviour"])
for cell in ws2[1]:
    cell.font = HEAD; cell.fill = HFILL
for r in ALL:
    ws2.append(r)
for i, w in enumerate([12, 14, 10, 120], 1):
    ws2.column_dimensions[get_column_letter(i)].width = w
for row in ws2.iter_rows(min_row=2):
    for cell in row:
        cell.alignment = WRAP

vo_ids = [r[3] for r in rows if r[2] == "VO"]
missing = sorted({a for a in vo_ids if not os.path.isfile(os.path.join(AUD, f"{a}.{EXT}"))})
unplayed = sorted(a for a in TEXT if a not in set(vo_ids))
ws0 = wb.create_sheet("Summary", 0)
for r in [["Lesson", f"{CODE} · {card['title']['hi']}"],
          ["Pages", "Cover, phase gates, pages 1–12 (1–3 teach T1–T3 · 4–6 G1–G3 · 7–10 G4–G7 · 11 game · 12 celebration)"],
          ["Order", "Slide-wise: every entry of a page is listed together, in play order, before the next page"],
          ["VO entries (rows)", len(vo_ids)], ["Distinct VO clips", len(set(vo_ids))],
          ["VO declared in the card but never played", ", ".join(unplayed) or "none"],
          ["VO files missing", ", ".join(missing) or "none"],
          ["Total length of distinct VO (s)", round(sum(secs(a) or 0 for a in set(vo_ids)), 1)],
          ["Entries by kind", ", ".join(f"{k} {v}" for k, v in counts.items())],
          ["Up to date with", "CHANGES.md through R11-5 (2026-12-04)"],
          ["Note", "Spoken numbers are Hindi words; shown numbers are digits. Lengths are read from the audio files. "
                   "vo_pt_tutorial / vo_pt_guided / vo_pt_practice and sfx_whoosh are WAV data saved under an .ogg name (kit files)."]]:
    ws0.append(r)
ws0.column_dimensions["A"].width = 34; ws0.column_dimensions["B"].width = 110
for cell in ws0["A"]:
    cell.font = Font(bold=True)
for row in ws0.iter_rows():
    for cell in row:
        cell.alignment = WRAP
wb.save(OUT)
print(f"{os.path.basename(OUT)}: {len(page_ord)} pages/screens, {len(rows)} entries, {len(vo_ids)} VO rows "
      f"({len(set(vo_ids))} distinct), missing files: {missing or 'none'}, unplayed: {unplayed or 'none'}")
