# CHANGES: MTG2A01_L02_S01 «टप्पू मेंढक की कूद» (skip counting by 2s, 5s and 10s to 100)

**What this build is.** The SME draft (`_v1_factory_build/`) rebuilt to match the review deck
`1_SPEC/MTG2A01_L02_S01_FINALreview.pptx`, which replaces almost the whole lesson. It uses the
draft's engine (`2026.07.16i-r4-unified`, pinned in `4_ENGINE/`) plus four additive modules
for this lesson in `4_ENGINE/mtg_modules.js` / `mtg_styles.css`: `BRIDGE_TEACH`, `JUMP_PICK`,
`SEQ_FILL` and `SPACE_PODS`. Folder structure and layout follow the HI02H11_L02_S05 handoff.
The deck text is kept verbatim in `1_SPEC/_SME_RECOMMENDATIONS.txt`.

**Decisions confirmed with the user (2026-10-30):**
* deck flow only: the old pages are removed, including the 2s/5s chants, the 100-chart and the 30-40-50 pattern on deck slides 19–22;
* the deck's slide 18 «Alternate suggestion» (slider) is skipped;
* all VO is Gemini TTS, voice **Leda** (as in file4);
* new art is generated with Gemini and keyed in-house.

**Flow (12 screens):** landing → T1 2s bridge → T2 5s bridge (2 taps) → T3 10s bridge (camera, 2 taps)
→ G1–G3 «where will the frog land?» → G4–G7 fill the sequence → the «अंतरिक्ष की सैर» game → celebration.

Status: ✅ DONE · ⚑ FLAGGED (built, with a stated difference) · N/C (no change asked)

## Checklist, deck slide by deck slide

| # | deck | change asked | status | proof |
|---|---|---|---|---|
| 1 | 1 | lesson name «टप्पू मेंढक की कूद»; «जम्पी» → «टप्पू» everywhere | ✅ | `card.title.hi`, landing VO; no «जम्पी» left in the card |
| 2 | 3 | landing like the right-hand mock: big title, pond scene with the frog jumping over stones, «शुरू करें» | ✅ | `01_landing.png` (`sc_landing.webp`) |
| 3 | 4 | T1: pond, stones 0–10 equally spaced, टप्पू on 0, friend near 10, stones neutral, highlights and arcs revealed during the animation, watch-only | ✅ | `02_T1_BRIDGE_2s.png`; walk: «T1 आगे enabled at end» |
| 4 | 4 | step 1: highlight each character as named; friend waves; deck VO | ✅ | clips `vo_t1_1a/b/c` with `focus` / `wave` |
| 5 | 4 | step 2: glow 0, highlight 1 then 2, one jump 0→2 with a curved trail; deck VO («…दो की संख्या पर…», romanised «ki sankhya» written in Devanagari) | ✅ | `vo_t1_2a…c` + `vo_c_1`, `vo_c_2` drive the dot |
| 6 | 4 | step 3: pause after the question, highlight 3 then 4, jump 2→4, glow 4 | ✅ | `pause_after: 900`, `vo_c_3/4`, `jump [2,4]` |
| 7 | 4 | (missing in the deck) 4→6 | ⚑ | the deck jumps from step 3 to «6 से 8»; a 4→6 step was added on the same pattern: «टप्पू ने फिर दो कदम की छलाँग लगाई और छह पर पहुँच गया!» |
| 8 | 4 | step 4: 6→8, glow 8 | ✅ | `vo_t1_4` |
| 9 | 4 | step 5: 8→10, friend waves on landing | ✅ | `vo_t1_5`, `wave_end` |
| 10 | 4 | step 6: both frogs happy; 2, 4, 6, 8, 10 lit one at a time with the VO; all 5 trails visible | ✅ | `T1_end.png`: 5 arcs, 5 marks |
| 11 | 5 | T2 steps 1–5: 0–30, friend at 30, light dot through 1–5, jumps to 20 with equal arcs and glows; deck VO | ✅ | `03_T2_BRIDGE_5s.png` |
| 12 | 5 | T2 steps 6–9: hand cue on टप्पू, tap enabled after the VO, 20→25 and 25→30 on taps, tap disabled during the jump | ✅ | walk: «T2 tap 1/2 offered»; `T2_tapwait.png` |
| 13 | 5 | T2 steps 10–11: happy bounce; 5…30 highlighted, all six arcs; आगे after the VO | ✅ | `T2_end.png` (6 arcs) |
| 14 | 6 | T3 steps 1–4: 0–50, friend near 50; ten unit spaces lit before the 0→10 jump; jumps to 30 | ✅ | `span` + `jump` on `vo_t3_2b` |
| 15 | 6 | T3 steps 5–8: camera settles on 30–50 and holds; OST «टप्पू पर टैप कीजिए।» / «टप्पू पर फिर टैप कीजिए।»; 30→40, 40→50 on taps; no wrong-answer feedback | ✅ | `04_T3_BRIDGE_10s.png`, `T3_tapwait.png` |
| 16 | 6 | camera note: the pond scrolls as टप्पू moves (frame, heading, bar and nav fixed); zoom out to 0–50 for the recap | ✅ | `cam: "follow"` / `[29,53]` / `"all"`; `T3_end.png` |
| 17 | 7 | G1: frog at 50, options 51 · 55 · 60; 50 glows on «पचास पर है»; OST «सही संख्या पर टैप कीजिए।» | ✅ | `05_G1_JUMP_PICK.png` |
| 18 | 7 | G1 feedback: correct VO + frog 50→55; WA1 wiggle + VO; WA2 «पचास से पाँच कदम आगे देखिए।» + glow the 5 spaces; WA3 fade, pulse 55, hand | ✅ | walk: «G1 WA3 fades…/guides…», `G1_wa3.png`, `G1_correct.png` |
| 19 | 7 notes | G2 (2s): frog at 14, options 15 · 16 · 18, OST «सही! 16», WA2/WA3 lines | ✅ | walk G2 ✓ |
| 20 | 7 notes | G3 (10s): frog at 30, options 35 · 50 · 40, OST «सही! 40», WA2/WA3 lines | ✅ | walk G3 ✓ |
| 21 | 8 | G4: grasshopper hops 30→32→34→36 with VO1–VO4, then the question and the blank; options after the VO | ✅ | `08_G4_SEQ_FILL.png` |
| 22 | 8 | G4 correct: «शाबाश! छत्तीस से दो आगे—अड़तीस!», 38 in the box, sequence highlighted, आगे after feedback; WA1 wiggle + «दो-दो करके गिनिए…» | ✅ | `G4_done.png` |
| 23 | 8 | G4 WA2 «संकेत» popup: screen dimmed, options disabled, line 34–40, animal still at 36, arc 36→38 «+2», glow 38, auto-close (~5 s), then «अगली संख्या क्या होगी?…» | ✅ | `G4_hint.png`; walk: «hint popup opens / closes by itself» |
| 24 | 8 | G4 WA3: fade 40 and 37, glow 38 + hand, no tick before the tap | ⚑ | built. The deck line says «मेंढक…»; the animal on this screen is the grasshopper, so the VO says «टिड्डा दो कदम की छलाँग लगाकर अड़तीस पर पहुँचेगा।» |
| 25 | 9 | G5: 10…16,_,_ options 17–20; one box at a time; used option fades; animal on top jumps on each correct answer | ✅ | `09_G5_SEQ_FILL.png`, `G5_done.png` |
| 26 | 9 | G5 WA2 = number-line hint popup (the deck replaces the +2 arrow) per blank; then «सही संख्या पर टैप कीजिए।»; WA3 lines | ⚑ | built. WA3 says «खरगोश…» where the deck says «मेंढक…» (the animal is the rabbit) |
| 27 | 10 | G6: 55,60,65,_,_ options 66 · 70 · 75 · 80 (per the mock), hint popups 64–70 and 69–75 (+5) | ✅ | `10_G6_SEQ_FILL.png`, `G6_hint.png` |
| 28 | 10 | G6 conflicts | ⚑ | the VO names a **गिलहरी** while the hint text and mock show a rabbit, so a squirrel is used throughout. The second WA3 «…सत्तर पर पहुँचेगी» was changed to «…पचहत्तर पर…» because the answer is 75 |
| 29 | 11 | G7: 50,60,_,80,_,100 options 61 · 70 · 75 · 90; deck VO; WA2 = «साठ/अस्सी से दस आगे गिनिए।» then the +10 popup (grasshopper); WA3; the grasshopper jumps to the filled box; filled numbers disabled | ✅ | `11_G7_SEQ_FILL.png`, `G7_hint.png`, `G7_done.png` |
| 30 | 12–14 | game «अंतरिक्ष की सैर»: menu VO + 3 cards; prefilled pods; drag into pods (any order, checked per pod); round-1 ghost-hand guidance + 7 s inactivity repeat once; correct = number VO + snap + lock; wrong = pod wiggle + smoke, animal returns, VO only on the first wrong per round; round complete = numbers lit L→R, pods fly away, distractors exit, next round loads; after 3 rounds the menu shows a badge; «कमाल!…» after all three | ✅ | `12_GAME_menu.png`, `GAME_round.png`, `GAME_wrongdrop.png`, `GAME_menu_badge.png`; walk: all 9 rounds filled, «GAME all levels → celebration» |
| 31 | 15 | the 9 number sets and distractors exactly as in the table | ✅ | `ROUNDS` in the builder (asserts ≤ 100 and distractors ∉ sequence) |
| 32 | 16 | one cast per level (frog / rabbit / grasshopper); 1 distractor, then 2 in round 3; ground order shuffled; gentle bob, still while dragging; full screen, no instruction bar | ✅ | `CAST`, `shuffle`, `.sp-astro-in` bob paused on `.dragging` |
| 33 | 17 | celebration | N/C | unchanged |
| 34 | 18 | «Alternate suggestion» slider / «simple tap on the patthar» | N/C | skipped, per the user's decision |
| 35 | 19–22 | old pages 3, 5, 6, 17 | ✅ | removed, per the user's decision («deck flow only») |
| 36 | — | old pages not in the deck | ✅ | removed (old 20-page flow → 12 screens) |
| 37 | — | skill code | ⚑ | the draft's card said `MTG2A01_L03_S01`; aligned to the folder and deck: `MTG2A01_L02_S01` / LO `MTG2A01_L02` |

## Changed beyond the deck (each with its reason)

* **Layout follows file4** (as you instructed): stage background token `--bg:#F2F7FA` (the draft used the older warm `#FAF7F1`).
* **T1 heading «दो-दो की गिनती»**: the T2/T3 mocks have headings and the T1 mock shows an empty card, so T1 got one too, for consistency.
* **Question screens enable आगे after the correct feedback** (deck slide 8 says this for G4), instead of the engine's auto-advance.
* **Game**: the mock's home button is left out (the deck says the menu returns only after 3 rounds). The ghost-hand guidance runs on round 1 of **each** level. A small Swiftie sits in the corner and the audio button replays the current line.
* **Landing VO** reworded only for the rename: «…टप्पू मेंढक के साथ…».
* **Celebration audio**: `sfx_correct` was requested by the draft but never shipped (404). It is now copied from the kit (HI02H11_L02_S05), not synthesised.

## Verification

* **Behavioural walk** (`1_SPEC/_drive_mechanics.py`, audio stubbed): **74 pass · 0 FAIL**, 0 console errors.
  It covers every tap on टप्पू, every WA1/WA2/WA3 rung on G1–G7 (including popup open and close), all 9 game rounds
  (including a wrong drop) and the hand-off to the celebration. Proof is in `5_SCREENSHOTS/_drive/`.
* **Receipt** (`verify_bundle.py 3_BUILD --delivery`), verbatim: `17 pass · 5 FAIL · 4 warn`
  * FAIL engine `2026.07.16i` vs `2026.08.04b`: the draft arrived on 07.16i and no Maths factory canon exists on this machine (same situation as MTG1A04). Porting the engine is a separate job.
  * FAIL review PPT / page shots: these are produced in `2_BUILT_REVIEW_DECK/` and `5_SCREENSHOTS/` (file4 structure), not inside `3_BUILD/` where the receipt looks.
  * FAIL dist / dist freshness: there is no dist step for this structure. `3_BUILD` is **13 MB** (real MP3s, WebP sprites and pruned UI; it was 39 MB). The rest is kit Swiftie animations, which are left untouched. For comparison, file4's `3_BUILD` is 89 MB.
  * WARN «PICK dominates»: the checker does not recognise `SPACE_PODS` (a drag/produce game). WARN `vo_pt_mastery`: there is no gate before the celebration, by design. The two content-sync WARNs are expected because there is no canon engine.
* **Not verified by machine:** real-audio timing (headless Chrome does not decode the clips). Before release, a person should play the 3 teach screens with sound and confirm each jump lands on its spoken number.

## Assets

* **VO:** 154 clips, Gemini TTS, voice Leda; sources in `1_SPEC/vo_src_wav/`, shipped as MP3 (mono 48k).
* **EAR-CHECK** (generated through the fallback ladder; listen to these before release): `vo_c_3`, `vo_c_5`, `vo_c_30`,
  `vo_q4_ok`, `vo_q7_pre1`, `vo_g_n_61`, `vo_g_n_65`, `vo_g_n_67`, `vo_g_n_69`, `vo_g_n_70`, `vo_g_n_75`.
  These are placeholder-quality TTS, as file4's were. `1_SPEC/VO_RECORDING_LIST.md` lists all 154 lines for a human recording.
* **Art (Gemini, keyed by `1_SPEC/key_art.py`):** टप्पू, the friend frog, grasshopper, rabbit, squirrel, reeds, the pod, 3 astronauts,
  the space background and the landing scene. Raw renders are in `1_SPEC/game_art_src/`. The generator left its chroma background opaque,
  so the in-house keyer removes it and turns the magenta seen through the glass domes into light-blue glass. The pond, stones,
  number lines, arcs and smoke are drawn in CSS/SVG.

## Observations: noticed, NOT changed

* The celebration line «शाबाश! तुमने कूद-कूद कर गिनती सीख ली!» is in the *tum* register, while every deck line uses *aap* (कीजिए). It was kept as the deck left it.
* The guided-practice WA3 lines on deck slides 7–9 say «मेंढक» even where the screen animal is not a frog. Only the screens with a different animal were changed (rows 24, 26 and 28).
* Deck slide 9's WA2 text still lists the old «arrow +2» animation next to the instruction to use the number line. The number line was used.
* The phase-gate lines «चलिए, साथ में करें!» / «अब आपकी बारी!» come from the engine and were not reviewed in the deck.

---

# ROUND 3: file4's shell (user request, 2026-10-30)

> "take all swifty animations (transitions), buttons, their sfx, hand nudge and all from this file [HI02H11_L02_S05]
> … when the play button will appear, when any button will be inactive / active … extract all the things from this file and implement"

**How:** the lesson now runs on **file4's engine itself**, `4_ENGINE/lesson_template.html` (`2026.08.04b-r4-unified`, the
S05 copy with its shell, confetti and train set), instead of the draft's `2026.07.16i`. Our four modules are injected
into it at build time and the template is never edited, so every shell behaviour below is file4's own code, not a copy.
The old engine is kept in `4_ENGINE/_old_engine_2026.07.16i/`.

| # | from file4 | status | proof |
|---|---|---|---|
| R3-1 | **Transition Swifty:** the peek-up talking Swifty (`peeking_talk_up.webp`), blurred stage, soft `sfx_whoosh`, headline wiped in when Swifty says it (`CARD.gate.title_cue_ms`), 12 s watchdog, आगे off while it is up. Before T1, before G1 and before the game | ✅ | `SHELL_gate_tutorial/guided/practice.png`; walk: «transition opens / next slide mounts» ×3 |
| R3-2 | **Transition VO:** file4's recorded `vo_pt_*` clips (the same three lines as ours), so its measured cues (3370 / 3520 / 940 ms) apply unchanged | ✅ | `1_SPEC/kit_audio/` |
| R3-3 | **Cover play button:** file4's drawn ▶ (`play_btn.svg`), grey and disabled (`sg-waiting`, `play_btn_disabled.svg`) while the greeting speaks, `idle-pulse` only after 5 s idle, `sfx_play_button` on press; drifting stars + tap-burst (`startnew_bg_plain` + `bgdeco_*`) | ✅ | `SHELL_cover_idle.png`; walk: «play button becomes tappable», «idle pulse after ~5 s» |
| R3-4 | **Next button:** file4's arrow-only → pill (52 px arrow), `sfx_next_button` on press; while it pulses, every other animation stops (`nav-live`) | ✅ | `T1_end.png` |
| R3-5 | **When the buttons are on/off (file4's rule):** teach pages show → only after their VO/animation ends. From the first question on (`auto_advance_from: 3`, file4 hard-codes 5), the button is **hidden** (`auto-next`) and a solved page **moves on by itself** after the correct feedback, with file4's 5.2 s fail-safe that brings the button back | ✅ | walk: «T1–T3 आगे shown + enabled at end», «G1–G7 आगे hidden», «correct → moves on by itself» |
| R3-6 | **Hand nudge:** `nudge_hand_new.svg` with file4's `nudgeMove` bob, on Tappu's tap cue, on the WA3 answer and as the game's ghost-drag hand. The WA3 hand is an *earned* hand (`pointNudgeAt(el, true)`), which is file4's phase rule | ✅ | `G1_wa3.png`, `GAME_wrongdrop.png` |
| R3-7 | **Header Swifty:** file4's round head (`sw_head_*`) that changes expression (talking / celebrate / hint / try-again) | ✅ | every question screenshot |
| R3-8 | **Feedback sounds:** file4's recordings `sfx_fb_correct` / `sfx_fb_incorrect` on every right/wrong answer and drop (the synthesised tones are the fallback) | ✅ | `mtgRight()` / `mtgWrong()` in `mtg_modules.js` |
| R3-9 | **Correct-answer confetti:** file4's (FLN kit recipe 7, whole-window), replacing the side cannons | ✅ | `G1_correct.png` |
| R3-10 | **Lesson music:** `bgm_lesson.ogg` starts on the play-button tap, plays at 0.30, ducks under SFX/VO | ✅ | file4's BGM code, unchanged |
| R3-11 | **Celebration Swifty:** file4's celebration kit; she jumps on «शाबाश», then lip-syncs **our** line (track measured from `vo_well_done` by the kit's `make_lipsync.py`); `sfx_celebrate`; arrow-only end button | ✅ | `13_CELEBRATION.png`; build log «lip-sync from vo_well_done (3611 ms)» |

**Changed in our modules to fit file4's engine:** hand art and earned-hand flag, feedback sounds, the game's Swifty
(file4's round head) and replay button (file4's header audio-chip graphic). The full-screen game hides `#swBuddy` / `#navBtn`.

**Removed from file4 because this lesson has no train or runner:** at build time the runner warm-up is switched off,
and the train whistle and chug are dropped from the sound pre-load list. The train art is not shipped.

**Audio format:** now `.ogg` like file4 (its engine hard-codes `.ogg` for SFX and music). Our 151 VO clips are Opus 40k mono.

**Verification:** walk `1_SPEC/_drive_mechanics.py`: **84 pass · 0 FAIL**, 0 console errors (it now also covers the cover,
the three transitions and the button rule). Receipt, verbatim: `16 pass · 5 FAIL · 4 warn`. The stale-engine FAIL is
**gone**. The new «start_mascot.png / start_btn.png missing» is the checker's fixed list: neither file is referenced
by this page, and file4 does not ship them either. The other FAILs are as before (review deck and shots live in
`2_BUILT_REVIEW_DECK/` and `5_SCREENSHOTS/`; there is no dist step). Bundle 17.5 MB; the growth is file4's music (2.4 MB),
celebration sheets and transition art.

**⚑ One conflict for you to decide:** deck slide 8 says «Enable Next after the feedback finishes» on the question
pages. file4's rule (R3-5) moves a solved page on by itself, with no button. I followed your instruction to use file4's
button behaviour. To go back to the deck's version, set `auto_advance_from` to `99` in the builder and rebuild.

**EAR-CHECK (new):** the three `vo_pt_*` transition clips are file4's recordings. Confirm they say exactly
«ध्यान से देखिए और मेरे साथ जानिए। चलिए, शुरू करें!» / «बहुत बढ़िया! अब हम साथ मिलकर शुरू करते हैं। चलिए, साथ में करें!» / «वाह! अब आपकी बारी।»

---

# ROUND 3b: file4's title-page entrance (user request, 2026-10-30)

> "https://github.com/khugshalharshvardhan/HI02H11_L02_S05_DEV_HANDOFF-file4- — extract all the swift transitions, confetti,
> title page start animation, celebration screen animation, layout and other standard things"

The GitHub repo is the **same commit (556bd40)** as the local file4 ported in Round 3, with no local changes. So the
transitions, confetti, celebration Swifty, buttons, button sounds, hand nudge, music and button on/off rules were
already in. The one thing still missing was the **title-page entrance**. file4 draws it only for its train cover
(`landing_hero.kind = "matra_train"`), so it could not come across as-is.

| # | from file4's cover | here | status |
|---|---|---|---|
| R3b-1 | the cover card: translucent white with an inset white border, 536 px tall, title at the top (`.lt-cloud-card`) | `.fc-card`, same values | ✅ |
| R3b-2 | the train rolls in from the right and parks | टप्पू hops in from the right over the pond stones (3 hops, squash on landing), starting when the loading screen has gone, as the train does | ✅ |
| R3b-3 | its smoke leaves the chimney and gathers into a cloud (13 puffs round a soft body and a white core, file4's puff gradient) | each hop's splash sends puffs up into the same 13-puff cloud | ✅ |
| R3b-4 | the title is written on the cloud (soft-edged reveal, left to right) with `sfx_pop`; when it lands, pop + bell | same reveal, same sounds | ✅ |
| R3b-5 | the greeting waits for the title; the ▶ stays hidden/grey (`sg-waiting`) until the greeting ends; 9 s fail-safe | file4's own engine hook (`window.landingTrainReady` / `__ltReady`), so its gating is unchanged | ✅ |
| R3b-6 | no subtitle on the cover | subtitle line hidden | ✅ |

Code: `4_ENGINE/mtg_cover.js` + `mtg_cover.css` (injected with the lesson modules), card `landing_hero: {kind:"frog_cover"}`.
Proof: `5_SCREENSHOTS/01_landing.png` (the settled cover; measured pond bottom 371 px, ▶ top 391 px, no overlap). The walk is
**84 pass · 0 FAIL**, 0 console errors. One run crashed inside Chrome/Selenium; the rerun was clean.

**Not ported, and why:** file4's train itself, its whistle and its chug are train art and train sounds. The frog
gets a soft synthesised "hop" tone instead (no frog SFX recording exists in the kit).

---

# ROUND 4: the user's pond, frog and rock art (2026-11-02)

> "i've added image of pond and frog and rock in my assets-image folder i want the same layout of pond and frog apply this"
> (with a mock: pond across the screen, a row of rocks in the water, टप्पू on the left, the friend waving on the right)

| # | change | where | status |
|---|---|---|---|
| R4-1 | `pond.png` → `sc_pond` (1600×533 WebP). On the teaching screens it is drawn as a **9-slice**: the two banks keep their shape and only the water stretches, so one pond serves 0–10, 0–30 and the wide scrolling 0–50 world | `BRIDGE_TEACH` | ✅ |
| R4-2 | `frog and rock.png` split into `chr_tappu` (the darker frog), `chr_friend` (the yellow frog) and `prop_rock` | `1_SPEC/art_keyed/` | ✅ |
| R4-3 | every number is one of the user's rocks in the water, its number below on the water (navy with a white halo); the lit / marked / glow states are drawn on the rock itself | `BRIDGE_TEACH` | ✅ |
| R4-4 | टप्पू sits on rock 0 (deck: "directly on the stone marked 0") and hops rock to rock; the friend stands on the far bank | `BRIDGE_TEACH` | ✅ |
| R4-5 | the scene is sized from the frame's real width (it was a fixed 1113 px, which clipped the far bank and the friend in this engine) | `BRIDGE_TEACH` | ✅ |
| R4-6 | the user's टप्पू also on G1–G3 (it replaces the generated frog everywhere) and on the cover, whose pond is now the user's pond with five of the user's rocks | `JUMP_PICK`, `mtg_cover.js` | ✅ |

Sources: the user's two files moved from `3_BUILD/assets/Images/` to `1_SPEC/art_user_src/` (the build regenerates
`3_BUILD`, so assets live in `1_SPEC` and are copied in). The generated frogs they replace are kept in
`1_SPEC/art_keyed_r2_generated/`. Walk: **84 pass · 0 FAIL**, 0 console errors. Screens: `5_SCREENSHOTS/02–04`, `01_landing.png`.

## ROUND 5 — re-audit against the shared deck (Drive copy of MTG2A01_L02_S01_FINALreview.pptx, byte-identical to 1_SPEC's)
Every VO line, OST, option set, hint range and game number set was compared with the deck, slide by slide. One mismatch was found and fixed:
- **G4 WA1:** the deck says «दो-दो करके गिनिए। अगली सही संख्या पर टैप कीजिए।» is both VO **and** OST. The screen kept the shorter question OST. It now shows the full line (`wa1_ost`).

The known, deliberate deviations still stand: #7 (the 4→6 jump), #24 and #26 (टिड्डा/खरगोश in place of «मेंढक»), and #28 (the G6 squirrel; पचहत्तर). Deck slide 18's slider was skipped by the user, and slides 19–22 are old-draft pages that the deck flow removed. Walk: 84 pass · 0 FAIL.

- **R5-2:** the yellow caption box was removed from the three teaching screens (`.br-cap` loses its background, border and shadow), so the text stands on its own and no longer pushes into the → button. The question pages never used it.
- **R5-3:** the jump arrows are bolder and readable over grass and water: thicker red dots, a white halo under them, and a larger arrowhead that points along the curve with a white edge, as in the deck. This changes every arc, on the teaching screens, G1–G3 and the hint popups.
- **R5-4:** टप्पू's friend is mirrored to face टप्पू across the pond on all three teaching screens (`.br-friend` uses `scale:-1 1`; it is centred with `translate` so the flip does not move it). The friend appears nowhere else.
- **R5-5:** the 5s screen (0–30) now has the 10s screen's camera: it opens zoomed out, follows टप्पू as he jumps, settles on 19–31 for the two taps, and zooms out for the recap. Both camera screens use the 2s screen's spacing (80 px a step, up from 46), so the rocks are large. टप्पू is never wider than one step, so he sits on a single rock. For the 30–50 taps the view zooms out just far enough to fit the range; the whole scene scales together and the numbers grow back to stay readable. The zoomed views are centred vertically.
- **R5-6:** the "tap me" pulse on टप्पू used `mtgPulseBig` (`transform:scale`), which replaced his `translate(-50%)` centring, so while pulsing he slid half his width right onto the next rock. His pulse now keeps the centring (`brFrogPulse`, scale 1.06). Measured: 0 px off the rock centre during the pulse on both tap screens. The same bug moved glowing number-line labels on G1–G7 and the hint popups (`.nl-lbl.glow`), which now use `mtgPulseCx`.
- **R5-7:** in the space game, the animals waiting on the ground now float side to side (±14 px) with a light lift and lean, on a 3.6 s cycle, staggered so they do not move in step. They still hold still while being dragged (deck: "keep their positions stable during dragging"). Measured in the live game: about 22 px of side-to-side travel at the test window size.
- **R5-8 (replaces R5-7):** the waiting animals now travel right and left across the ground (±60 px, a 6 s cycle, with a light lift and lean). They all move in step, so the gaps between them never close. Checked at both extremes: they stay inside the scene and clear of Swifty. They still hold still while dragged. Walk: 84 pass · 0 FAIL.
- **R5-9:** the space game (page 11) now uses the user's art: «game frog» for 2s, «game rabbit» for 5s, and «game Squirrel» in place of the grasshopper for 10s. The art shows on the ground, in the pods and on the menu cards. Each number badge sits on the suit's chest star, at measured positions frog [0.51,0.62], rabbit [0.52,0.68] and squirrel [0.70,0.62]. Sources moved to `1_SPEC/art_user_src/`; cropped copies are in `1_SPEC/art_keyed/sp_*.png`; the old generated astronauts are kept in `1_SPEC/art_keyed_r2_generated/`. The grasshopper on G4/G7 is unchanged (game only).
- **R5-10:** animals riding in a rocket (the menu cards, seated pods and the take-off flight) are shown through a window cut to the glass dome (`.sp-dome`, measured on sp_pod: glass x 84..307, hull at y 136), so no head or ear pokes out of the rocket. Each helmet is centred in the dome from measured sprite points (`rider`: frog [0.48,0.02], rabbit [0.48,0.15], squirrel [0.57,0.08]) and sized to about 60% of the glass, so the face stays clear of the hull and the seat back.
- **R5-11:** the numbers under the stones on the three teaching screens are larger: in-between numbers 16→25 px, jump numbers 27→34 px. The jump numbers stay a step bigger so the pattern still stands out. The camera zoom still enlarges them when zoomed out. Checked on 0–10, 18–31 and the 29–50 tap view: no overlaps.

---

# ROUND 6: SME feedback on teaching, guided practice and the game (2026-11-27)

Baseline: the build as left on 2026-11-19 (lotus pads, lesson art, spaceport game). Backups of the engine, styles, build script and card from before this round are in the session scratchpad.

| # | SME ask | what changed | where | status |
|---|---|---|---|---|
| R6-1 | A1: remove the on-screen text at the bottom of the teaching screens | the caption and count chips are gone; the VO carries the words (`cap` stays in the card as the script) | `BRIDGE_TEACH`, `.br-cap` | ✅ |
| R6-2 | A1: in the closing count (2, 4, 6, 8, 10…) each number pops out and back in sync with the VO | each count word's clip pops its number (×1.8 and back, gold ring) and its pad as the word starts; on T2/T3 the camera pans along with the count | `pop()`, `.br-num.pop` | ✅ |
| R6-3 | A2: टप्पू starts on 0, the friend waits on the last number, both end together on it | the friend stands on the last pad (no separate leaf); on the last jump it steps aside and टप्पू lands beside it, both on that number | `BRIDGE_TEACH` | ✅ |
| R6-4 | A2/T3: pads tiny while the friend's pad was huge; enlarge pads, stones, frogs; keep proportions | one pad size for every number (larger and fuller); the zoomed-out openings that compacted the spacing are gone. T2/T3 open at full size on टप्पू, glide to the friend and back during the first line, follow every jump at full size, and recap at 0.72 scale panning with the count. The 30–50 tap view no longer zooms out to 22 numbers. Waterline lowered, scene taller (the caption's room) | `BRIDGE_TEACH`, build cams `tour` / `follow` / `recap` | ✅ |
| R6-5 | B3: टप्पू between 49 and 50 | the frog is smaller (80 px), its body centre is on the tick (measured 0 px off on G1 and G3), feet just above the line, and the tick he stands on is gold and taller so it shows between his feet. Same rule on every landing | `JUMP_PICK`, `nl.here()` | ✅ |
| R6-6 | B4: G1 hint highlight stays on | the yellow hint path is cleared as soon as the hint ends, and again on a correct answer (G1–G3). Measured: 0 lit segments after the hint | `JUMP_PICK` | ✅ |
| R6-7 | B5: G4 options stay after the right answer | the chosen number now flies into its blank; after the last blank the other options fade out at once (G4–G7; between blanks on G5–G7 they stay, since they are still needed) | `SEQ_FILL`, `mtgFlyInto` | ✅ |
| R6-8 | C6: menu VO too long; cards should invite a tap; idle 10 s → short instruction | the menu says only «अंतरिक्ष की सैर के लिए यात्री तैयार हैं!». The cards float gently. After 10 s idle the cards "call" one by one, then «पहले चुनिए—दो-दो, पाँच-पाँच या दस-दस की गिनती।» (at most twice) | `SPACE_PODS` | ✅ ⚑ |
| R6-9 | C7: first round: seated VO + one demo, no repeats | the first round of the game says who is seated (the seated pods bounce), then one ghost-hand demo with one line. Nothing else | `SPACE_PODS` | ✅ |
| R6-10 | C8: wrong = error sound only; 3–4 wrongs or 10 s idle → brief ghost hint | no wrong VO (`vo_g_wrong_*` removed). Every 3rd wrong try, and every 10 s idle, a faint ghost of the next animal floats to its pod and back; the child still has to place it | `ghost()` | ✅ |
| R6-11 | C9: completion = chime + space SFX + immediate launch; drop «उड़ान…» VO | `vo_g_round_done` removed. A chime, a ripple of cheer along the row, engines rumble 0.5 s, all five lift off | `complete()` | ✅ |
| R6-12 | C10: later rounds don't repeat the intro | rounds 2–3 and later levels play with no VO but the numbers; only round 1 of each level carries a line, and only the first one played is spoken | build `game()` | ✅ |
| R6-13 | C11: space music, correct SFX, sputter + smoke for wrong | new synthesised `bgm_space` loop (soft pad + music box, steps back under speech; the lesson music fades out on the game page); `sfx_space_twinkle` + gold sparks on a right seat; `sfx_space_sputter` + flame cough, shake and grey smoke on a wrong seat; `sfx_space_chime` on completion. Made by `1_SPEC/make_game_audio.py` | `interaction_audio/` | ✅ |
| R6-14 | C12: animals should really move across the ground | every 2–3 s one animal hops to an empty place or two swap places (they face their direction of travel); measured an animal travelling 163→1020 px. Everything holds still while the child points, selects, drags or a hint plays | `planTrip()` | ✅ |
| R6-15 | "reduce unnecessary VO triggers at the backend" | found the engine's 7 s idle replay re-reading the game prompt (the old long menu line) during play; the game now owns its idle cues. Measured VO in a session: title → (10 s idle) choose → round-1 intro + guide → numbers only | `SPACE_PODS` | ✅ |

⚑ **VO:** Gemini TTS returned HTTP 402 (prepaid credits exhausted), so no new line could be generated. `vo_g_title` and `vo_g_choose` are cut from the recorded menu clip at its sentence pauses (2.5 s and 5.8 s), same voice. The SME's suggested wording «दो-दो, पाँच-पाँच या दस-दस की गिनती का कार्ड चुनिए।» can replace `vo_g_choose` once credits are topped up or a human records it (change the text in `game()` and drop a WAV in `1_SPEC/vo_src_wav/`).

Not changed: the guided pages (G1–G7) keep the engine's 7 s idle re-read of the question, which is a house rule there, not part of this feedback. Walk: **93 pass · 0 FAIL**, 0 console errors.

---

# ROUND 7: lily pads, leap, moving water, full pond (user, 2026-12-01)

| # | ask | what changed | status |
|---|---|---|---|
| R7-1 | use the new lily pad image for every leaf | `lily pad.png` moved from `3_BUILD/assets/Images/` to `1_SPEC/art_user_src/`, cropped to `art_keyed/prop_lily.png`; it replaces the drawn lotus on all three teaching screens and on the cover (shown at an angle, 0.46 height) | ✅ |
| R7-2 | the frog should spread his legs when he jumps | only a sitting pose exists, so `1_SPEC/make_leap_pose.py` derives a legs-out frame (everything below the hips stretched down and fanned wide; head and body untouched). During the airborne part of each hop टप्पू shows that frame, nose up on the rise and down on the fall; take-off and landing keep the squash. Applies wherever टप्पू hops (teaching screens, G1); G2/G3 use other frogs and keep their hop | ✅ |
| R7-3 | the river looks static | soft glints drift across the water all the time; a take-off stirs it, a landing makes it surge with a bigger splash (wide ring, droplet crown) and the neighbouring pads rock in a spreading wave | ✅ |
| R7-4 | the pond should fill the whole inner box | the reserved strip under the pond is gone; the pond runs to the frame's inner edges on all sides, with Swifty and → on the water. The picture is anchored to the bottom so the bank sits higher and the pad row stays clear of Swifty and the button | ✅ |
| R7-5 | at the meeting the frogs look like they're on two leaves | the last leaf opens out (×1.8) as the friend steps aside, drawn over its neighbour, and the frogs stand closer together on it, on all three teaching screens | ✅ |
| R7-6 | more white around the numbers | the number boxes get more padding (5 × 10 px), a minimum width and rounder corners, scaled with the camera so they stay the same on screen | ✅ |

Walk: **93 pass · 0 FAIL**.
- **R7-7:** टप्पू's legs no longer hang off his leaf: the leaves are wider (97% of a step) and टप्पू is sized to 93% of a leaf, toes inside (his sprite is 95% frog). Camera screens use a 118 px step so the leaves and frogs stay as large as the spacing allows.
- **R7-8:** the meeting is clean: the last leaf opens out wide but only a little taller, so its number stays fully visible below it (and is drawn in front of the leaf). The two frogs now stand side by side on it rather than overlapping, and the friend's extra bounce while stepping aside is gone. The teal friend (T2) is scaled up 1.22 to match टप्पू, since its picture has more empty margin.
- **R7-9:** when they meet, both frogs jump for joy together three times on the shared leaf (splash and leaf bob on each landing). Measured: 3 jump animations each. The later "happy" bounce is skipped so they don't jump again.
Walk: 93 pass · 0 FAIL.
- **R7-10:** higher jumps. The teaching-screen jump height was capped at 62 px whatever the distance, so the 5- and 10-step jumps looked flat. It now grows with the jump (30% of its length, at least 52 px), up to the sky's limit so टप्पू never reaches the heading: about 64 px for a 2-step jump on T1, about 126 px for the 5- and 10-step jumps on T2/T3. The arrow follows the same arc. G1–G3 arcs and hop raised from 34 to 46 px.
- **R7-11:** G1–G3 (pages 4–6): the numbers are only 20–37 px apart, so any visible frog standing on the line covered the ticks either side and looked like he sat on three numbers. टप्पू now stands just above the line (feet 38 px up), clear of the neighbouring ticks. A gold marker runs from his feet straight down to his number's tick, with a gold dot on the line, and that number's label turns gold. The marker moves with him when he lands on the answer. The teal frog on G3 is scaled 1.22 to match, since its picture has wider margins. Measured: frog centre = tick centre, feet = top of the marker.
- **R7-12:** G7 (page 10), the earthworm (put on G7 by another session at 16:06, `lesson_earthworm_cute`): it crawls instead of jumping. Each move is a run of inch-pulses (`mtgCrawl`): the body stretches long and low as it creeps forward, then bunches up, with a slight head rise and wriggle; about 0.36 s per pulse, one pulse per 40 px. While waiting it breathes and wriggles gently (`.sf-worm.idle`). G4's grasshopper flight and the other animals' hops are unchanged.
- **R7-13:** G4–G7: the animal floated about 12 px above the white number strip; it now stands on the strip's top edge (`.sf-animal` top 64 → 79 px). Measured on G7: the worm's bottom is 3 px into the strip edge.
- **R7-14:** G5 (page 8), the rabbit:
  - **Carrot:** it holds a carrot in its paws at all times: tip down by the front paws, leafy top up by the chest. The carrot is drawn as SVG in the rabbit sprite's own pixel space and laid over it every frame (box and computed transform copied), so it moves with every hop, chew and settle.
  - **Hop:** it now crouches to wind up, stretches and leans through the air, squashes on landing and settles, with a ground shadow and soft hop/land sounds (`mtgBunnyHop`). It used to slide along an arc.
  - **Eating:** when the last blank is filled, the carrot is lifted to the mouth and eaten in four crunchy bites (`sfx_munch`). Each bite cuts a scalloped bite edge and feeds the carrot further in, with chewing and orange crumbs. The leafy top then drops away, three hearts float up, and it does a happy hop before the page moves on (about 4 s).
  - `sfx_munch` is synthesised by `1_SPEC/make_game_audio.py munch`. numpy's random module is now blocked by this machine's application-control policy, so that sound uses Python's own `random`, and the other generators load `numpy.random` only when run.
- **R7-15 (replaces the drawn carrot of R7-14):** G5 now uses the user's own carrot-holding rabbit (`lesson_rabbit_carrot_hold`, added by the user). At the end the rabbit eats that carrot:
  - **Split art:** `1_SPEC/make_rabbit_eat.py` splits the picture into `lesson_rabbit_nocarrot` (same rabbit, carrot painted out: blur-matched belly fur, the right side closed with an outline, paws untouched) and `prop_carrot_piece` (the carrot alone, the paw gaps refilled with its own orange).
  - **Eating (`mtgRabbitEat`):** when the last blank is right, the rabbit steps up to the viewer (×1.9). The carrot becomes its own piece and rises to the mouth, then goes in four bites. Each bite is a crunch (`sfx_munch`) with crumbs, the mouth closing on it, and three chews with the mouth working, cheeks puffing and the head bobbing. The leafy top then drops, he gulps, hearts float up and he does a happy hop. Only then does the page move on (about 6 s).
  - The R7-14 drawn-carrot code (`mtgCarrot`) is gone; `mtgBunnyHop` stays.
- **R7-16:** G6 (page 9), the squirrel (the user's acorn-holding art and rig, added by the other session at 09:51):
  - **Tail:** the tail no longer swings on its own. It is a separate cut of the same picture, so swinging it opened a white gap. On each landing the whole squirrel gives a little happy shake instead (`mtgSquirrelShake`).
  - **Hop:** it hops with the rabbit's crouch-stretch-squash bound (`mtgBunnyHop`).
  - **Eating (`mtgSquirrelEat`):** it steps up to the viewer (×1.9) and tips the acorn (with its paws) toward its mouth. It takes five bites from the acorn's upper-left, each a lean-in crunch (`sfx_munch`) with crumbs, then three chews: a closed chewing mouth over the smile, cheeks puffing, head bobbing. It finishes with two more chews, the acorn settling back, hearts and a happy shake. Only then does the page move on (about 8 s).
  - The acorn only tips (about 10 px) rather than lifting high, because a big lift bared the rig's cut under the paws. The bites stay on the side facing the chest.
- **R7-17:** G5's rabbit now eats about half the carrot, as the squirrel does with its acorn. Eating the whole carrot uncovered the repainted belly behind it, which looked like a carrot-shaped shadow.
  - **Eating:** the carrot never leaves the paws. It tips up toward the mouth (about the grip point), the leafy top is nipped off and falls, then five round bites come out of the wide top by the chin. Each bite is a lean-in crunch with crumbs, then three chews (closed chewing mouth, puffing cheeks, head bob). The nibbled carrot then settles back in the paws, followed by a gulp, hearts and a happy hop.
  - **Carrot as SVG:** the carrot is now an SVG in sprite pixels, so the bites and the leaf cut are mask shapes.
  - **Neck edge:** `make_rabbit_eat.py` now runs the rabbit's right edge where the leaves used to cover it as a neck curve bowing in under the cheek, with an outline and soft shading. The straight pale column there is gone.

## ROUND 8 (user, 2026-12-02)
- **R8-1 (meeting leaf):** the meeting leaf no longer overlaps the leaf before it. It now opens out to the right only: its left edge stays where it was, so the gap to leaf 9 / 29 / 49 is the same as between any two leaves. The two frogs stand side by side on it with a small gap, no overlap. There is more room at the end of the pond (`END_SPACE` 142, or 178 on camera screens).
- **R8-2 (water splash):** the user's water splash (`universfield-water-splash-229315.mp3`) now plays each time टप्पू lands on a new lily pad on pages 1–3 (`sfx_water_splash`, trimmed to 1.05 s, replacing `sfx_water_land`).
  - The copy the user put in `3_BUILD/assets/Audio` was deleted by a rebuild, because the build removed files it didn't know. The original was recovered from Downloads and kept in `1_SPEC/audio_user_src/`.
  - **The build no longer deletes unknown audio.** It moves such files to `1_SPEC/audio_user_src/` and reports them.
- **R8-3 (rabbit ears):** the rabbit has both ears down everywhere it appears: G5 (waiting, hopping, eating, the hint popup) and the space game (menu card, pods, ground). `1_SPEC/make_rabbit_ears.py`:
  - removes the standing ear above the line of the head;
  - repaints the ear's base as head fur and draws the head outline;
  - for the helmet rabbit, rebuilds the glass and rim from the fitted helmet circle (centre 388.6, 356.3, r 301);
  - seats a mirror copy of the flopped ear on the left.
  Originals are kept as `1_SPEC/art_user_src/*_ears_up.webp`. `make_rabbit_eat.py` was re-run on the new picture.
- **R8-4 (frog jump):**
  - **What was wrong:** the tilt snapped to −12° the instant टप्पू left the pad and from +12° back to 0° the instant he landed. The legs-out frame swapped in at take-off and out at landing, so the long legs flashed down into the water and popped back. That frame also pivoted about a different point (90% of the height instead of the feet).
  - **Fix:** the tilt now eases (nose up rising, level at the top, nose down falling, level at both ends), with at most 2.2° change per frame. The legs-out frame cross-fades in only once he's high enough for the legs to clear the pad, and out before landing. Both frames pivot at his feet.
Walk: 93 pass · 0 FAIL.
- **R8-5:** pages 8 and 9: when the rabbit / squirrel steps up to eat, it no longer grows out of the frame. The fixed ×1.9 pushed its head and the hearts past the top of the activity area (`.slide-stage` hides overflow), which cut them off. `mtgZoomRoom` now measures, at that moment, how much room there is between the animal's feet and the top of the frame, keeps 70 px for the hearts and the happy hop, and grows only that far (about ×1.3 at the standard window, never more than ×1.9). The hearts start 12 px lower. Measured: the animal stays 21–24 screen px inside the frame at its biggest.
- **R8-6:** page 11, the space game:
  - **Menu cards:** no play button and no 2 / 5 / 10 corner number; the whole card is the button. Each card's rocket hovers gently on a flickering flame.
  - **Headings:** both ★ are gone from «अंतरिक्ष की सैर» and from every game heading.
  - **Skies:** each screen has its own sky and ground (`1_SPEC/make_space_themes.py` → `sc_space_{menu,l2,l5,l10}.svg`), cross-fading as you enter a game: the menu keeps the violet sky; 2s is a deep-blue sky over red Mars ground, 5s a plum sky over cream dunes, 10s a teal sky over golden hills.
  - **Planets:** the top-left planet is now its own animated element, one per screen: the menu's ringed pink planet, Mars (slowly turning), Jupiter (its bands drifting) and Saturn (ringed). Each floats and tilts gently and rises in when its screen opens.
  - **Stars:** thirty twinkling stars across the sky on every screen, plus a shooting star every few seconds. All of this is still under reduced motion.
Walk: 93 pass · 0 FAIL.
- **R8-7:** the game planets no longer show two colours.
  - **Jupiter:** its drifting band layer was only one planet-width wide, so as it drifted its end crossed the disc and half the planet showed the sky. The bands are now far wider than the planet, so the disc is always fully banded.
  - **Mars:** it turned as a whole, so its light side and ice cap went round the disc. Now the shading and cap stay fixed and only the craters drift across, as a seamless repeat.
  - **Saturn:** it doesn't drift or turn, so it was never affected.
  - Checked at five points through each animation cycle: every disc is one even colour throughout.

## ROUND 9: SME corrections from the beginning (2026-12-02)
- **R9-1 (title screen):** tapping the speaker greys the play button out (shown, disabled) until the greeting ends. The engine hid a waiting button entirely; the very first greeting still shows no button, as before. `mtg_cover.css`
- **R9-2 (louder SFX):**
  - **Volumes:** टप्पू's hop 0.2 → 0.7, croak 0.16 → 0.45, water splash 0.35 → 0.85; every animal's movement sound 0.16 → 0.65 (landing 0.35); the munches 0.6–0.7.
  - **New sounds:** the grasshopper's flight gets a wing-flutter (`sfx_wings`), the earthworm's crawl a squelch (`sfx_wriggle`), both from `make_game_audio.py foley`.
  - **Music:** the lesson music now dips under every one of these sounds, so they stay clear.
- **R9-3 (G1–G3 instruction):** the top line is «5 / 2 / 10 कदम आगे बढ़ने के लिए सही संख्या पर टैप कीजिए।» (also after the first wrong try).
- **R9-4 (hint steps):** during a hint, every step forward plays a pop, rising a little in pitch per step, and that step's tick / label / dot lights. This covers the G1–G3 walk («पचास से पाँच कदम आगे देखिए») and the G4–G7 popups, where the dots now count up one at a time before the arc draws.
- **R9-5 (G4–G7 hint popup):** «संकेत» and the caption below are removed; only the number line, the animal and the red jumps remain, with less white space.
- **R9-6 (page endings):**
  - **G4 grasshopper:** after the answer, a big leaf pops up past the strip; the grasshopper flies onto it and lands with a bounce that rocks the leaf.
  - **G5 rabbit:** hops (`mtgBunnyHop`) and eats its carrot (R7-17), unchanged.
  - **G6 squirrel:** hops and eats its acorn, unchanged.
  - **G7 earthworm:** now green (`make_worm_green.py`; the cap, brown eyes, cheeks and mouth are kept); it crawls as before, and at the end crawls to the big leaf, rears back and takes a big bite (scalloped bite, leaf crumbs), then chews.
Walk: 93 pass · 0 FAIL.
- **R9-7 (reverted):** a grassy ground strip for G5's rabbit was tried and removed at the user's request; G5 is as after R9-6.

## ROUND 10 (reverted at the user's request): plain backgrounds, branch, food on the last box, empty-paws rabbit/squirrel, the user's grasshopper sound and the fixed pages 7–10 instruction were tried and undone; pages 7–10 are as after R9-7.
- **R10-A (re-applied from Round 10):**
  - **Grasshopper sound:** the user's grasshopper sound (`1_SPEC/audio_user_src/grashopper sfx.mp3`, a 1.3 s loudness-normalised cut → `sfx_grasshopper`) replaces the synthesised wing flutter on every flight.
  - **Instruction:** pages 7–10 keep «अगली सही संख्या पर टैप कीजिए।» on top for the whole page; wrong tries, hints and right answers no longer rewrite it.
- **R10-B:** the user's eating sound (`1_SPEC/audio_user_src/eating sfx.mp3`; the chewing part, 0.55–2.1 s, loudness-normalised → `sfx_eating`) replaces the synthesised crunch on every bite: the rabbit's carrot (page 8), the squirrel's acorn (page 9) and the caterpillar's leaf (page 10).
- **R10-C:** page 7 (G4): a branch reaches in from the right edge, as in the user's reference.
  - **Branch:** a brown branch with small leaves; its big tip leaf sits just past the number strip and sways gently (`mtgBranch`). The far end runs off the frame.
  - **Ending:** after the last answer the grasshopper flies onto that leaf and lands with a bounce that rocks it (`mtgFlyToBranch`). This replaces the pop-up leaf, which used to appear in the same spot. Page 10's leaf bite is unchanged.
- **R10-D:** the page 7 branch is redrawn in the art style of the user's reference: a thick wooden branch that tapers toward the leaf, with shading and a highlight; a big rounded leaf with a dark outline, a midrib, side veins and a light sheen; and two twigs, up and down, each with a pair of small veined leaves. The grasshopper still lands on the big leaf.
- **R10-E:** pages 8–10: the food sits on the LAST number from the start, as in the user's reference.
  - **Food:** a carrot on 20 (page 8), an acorn on 75 (page 9) and a leaf on 100 (page 10), drawn as glossy SVGs that bob gently.
  - **Empty paws:** the rabbit and squirrel no longer hold their food (`lesson_rabbit_nocarrot` with ears down; `lesson_squirrel_cute`).
  - **Eating:** after the last answer the rabbit / squirrel lands beside the food and eats all of it (`mtgEatFood`). Each of 4 bites has a crunch from the user's eating sound, crumbs, a bite mask and three chews with a closed chewing mouth; then hearts and a happy hop.
  - **Page 10:** the worm crawls from 90 to the leaf on 100 and takes its big bite.
  - Backgrounds, page 7's branch and the start positions are unchanged.
- **R10-F (replaces R10-C/D's drawn branch):** page 7's branch is now page 8's own top-left branch art.
  - **The art:** `1_SPEC/make_g4_branch.py` cuts it from `prop_rabbit_garden_edges_v1` and mirrors it (`prop_branch_g4`), so it reaches in from the right with its thick end against the frame's right edge, as page 8's meets the left edge.
  - **The big leaf:** the tip leaf is replaced by a big leaf (`prop_branch_g4_leaf`). It is the same art's free-standing bottom leaf, enlarged 4.4× and slightly flattened, so its edge stays clean; it reaches toward the numbers and sways.
  - **Fit:** the branch is sized to the space between the numbers and the frame edge.
  - **Landing:** the grasshopper flies onto the big leaf at the end.
- **R10-G:** pages 8–9's food matches the pages' own art.
  - **Carrot:** cut from the right-hand carrot of page 8's bottom-left pair (traced outline, since the two carrots touch), `prop_food_carrot`.
  - **Acorn:** cut from the left acorn of page 9's corner, `prop_food_acorn`. Both by `1_SPEC/make_food_props.py`; they replace the drawn SVGs.
  - **Eating:** the bites, crumbs and eating sound work on the new pictures.
- **R10-H:** the animals on pages 7–10 (grasshopper, rabbit, squirrel, earthworm) are bigger: 114 → 146 px tall, still standing on the number strip.
- **R10-I:** page 8 fixes.
  - **Rabbit:** the rabbit was the carrot-painted-out picture, whose repainted chest and side looked blurred and partly missing. It is now the clean sitting rabbit `lesson_rabbit_cute`, the same character with empty paws, given both ears down by `make_rabbit_ears.py` (its original is kept as `art_user_src/lesson_rabbit_cute_ears_up.webp`). Its chewing mouth was re-placed.
  - **Carrot:** the cut along the neighbouring carrot left a ragged red seam on the left edge. `make_food_props.py` now gives the body a smooth, anti-aliased silhouette with one continuous outline; the leaves keep their own soft edges.
- **R10-J:** page 8 uses the user's own rabbit and carrot (pasted in chat; saved as `1_SPEC/art_user_src/rabbit_user.png` and `carrot_user.png`).
  - **Processing:** `make_user_g5_art.py` keeps each picture's main shape and crops it tight → `lesson_rabbit_user`, `prop_food_carrot`. The carrot cut from the decoration is retired.
  - **Eating:** the bites run up the carrot from its tip, and the chewing mouth is placed for the new rabbit.
  - **Ears:** the user's rabbit is used as given, with one ear up.
- **R10-K:** pages 8–10 endings.
  - **Landing:** the animal lands ON the last block (it used to stop short beside it).
  - **Food position:** the food sits further left, on the block's right corner. The carrot is 62 px wide, the acorn 50 px, the leaf 96 px.
  - **Grab:** on landing, the carrot / acorn arcs up into the animal's paws with a pop and a happy squeeze. The food is a rigid piece placed by measured paw and mouth points (rabbit paws .60/.66, squirrel .69/.71); the carrot is held tip-up.
  - **Bites:** for each bite it is lifted to the mouth, bitten (eating sound, crumbs from the mouth), lowered back to the paws, then chewed. The food then vanishes, hearts float up and the animal does a happy hop.
  - **Page 10:** the worm crawls until its head is over block 100, at the leaf's edge, and takes its big bite.
- **R10-L:** pages 8–9 hold the food as in the user's reference picture.
  - **Hold:** the carrot is held at its natural angle (leaves up by the mouth, tip down-left) at the chest between both paws (paw point .56/.63), scaled 0.78. The squirrel's acorn is held upright, scaled 0.85. The carrot is eaten from the top (leaves first, then three bites down the body).
  - **Resting:** the waiting carrot, acorn and leaf sit fully above the last block (bottom at the strip's top edge, no overlap into the box), on its right corner. The carrot is 54 px wide, the acorn 46 px.
  - **Landing:** the animal lands on the left part of the last block, clear of the food.
- **R10-M:** pages 8–9: the landing spot on the last block now depends on the animal's width: its right side stops just before the food (measured: picture edge = food edge, no overlap). The wide squirrel no longer covers its acorn.
- **R10-N (replaces R10-M):** pages 8–9: the animal lands with its BODY over the last block (squirrel body = 62% across its picture, so its tail hangs left), and the food waits just past its face (its right edge), set at layout time from the animal's width. Measured: rabbit 850–910 over box 857–940; squirrel's body over box 809–892. No overlap with the food.
- **Audio manifest (retired):** the old `MTG2A01_L02_S01_AUDIO_MANIFEST.xlsx` and `1_SPEC/make_audio_manifest.py` are removed at the user's request. The slide-wise manifest below (`MTG2A01_L02_S01_SLIDE_MANIFEST.xlsx`) replaces them; it lists every VO and SFX page by page.
- **R10-O (→ button):** the → button is hidden until it can be pressed. Once it has appeared, tapping the speaker greys it out and disables it (still shown) while the voice replays; it comes back live when the voice ends (`.vo-wait`, BRIDGE_TEACH replay). Verified on page 1: hidden during the lesson → live → grey and disabled on the speaker tap → live again.
- **R10-O:** pages 1–3 (T1–T3, BRIDGE_TEACH): (1) one meeting animation on all three screens, built into the module: when टप्पू lands on the last leaf both frogs glow, jump for joy ×3, then the friend waves (page 4's per-slide `wave_end` removed, so it no longer differs from pages 5–6). (2) Every jump clip, tapped or automatic, now lands first (and plays the meeting) and only then plays its VO, so «…पर पहुँच गया!» is never heard while टप्पू is still in the air.
- **R10-P:** आगे (next) button, all pages: it is hidden until the page first unlocks it, so it appears only when it is to be tapped. Once it has appeared, tapping the speaker greys it out (disabled but still on screen) for the whole replay, and it becomes live again when the VO ends (no clip and no sequence gap for 400 ms; if the page has nothing to replay, it comes back after 0.9 s). Engine: `4_ENGINE/lesson_template.html` (`setNavActive`, `replaySlideAudio`, `#navBtn` CSS).
- **R10-Q (replaces R10-F's branch):** page 7 (G4) now matches the user's reference screen (`1_SPEC/art_user_src/page7_reference.png`).
  - **Branch:** cut from that screen itself by `1_SPEC/make_g4_branch_ref.py` (page colour keyed out) → `prop_branch_g4_ref` (wood, two twigs with their leaf pairs) + `prop_branch_g4_ref_leaf` (the big outlined leaf, its own layer so it sways). It is placed as in the reference, measured against the number strip: just past the strip's right edge, 103 px (reference) above its top, reaching the frame's right edge.
  - **Background:** the meadow edges (`prop_meadow_edges.svg`) are removed from page 7: a plain page, as in the reference.
  - **Unchanged:** the grasshopper's starting box, the strip, the options and the ending (it flies onto the big leaf, which rocks).
- **R10-R:** page 7 (G4): all numbers and the «?» box are on the strip from the start, as on pages 8–10 (they used to appear one by one). The intro is otherwise unchanged: the grasshopper still starts on 30 and hops 32 → 34 → 36 with the counting VO, each number glowing as it is said.
- **R10-S:** pages 8–10 (G5–G7) now match the user's reference screens (`1_SPEC/art_user_src/page8_reference.png`, `page9_…`, `page10_…`).
  - **Background:** the garden / woodland / earthworm-garden edge art is removed: plain pages, as on page 7.
  - **Food, as in the references** (measured there and scaled by the last box's width, `MTG_FOOD_REST` / `mtgRestFood`): the carrot lies on its side (tilted 29°, leaves up-right) across the whole last «?» box, about one box wide; the acorn stands upright on the last box, about 3/4 of a box wide; the leaf sits on box 100, from its left edge to just past its right edge. All three are much bigger than before.
  - **Eating:** the rabbit / squirrel picks the food up from that resting pose (it turns and shrinks into the paws as it is lifted); the hold, bites and chews are unchanged. The worm crawls to the bigger leaf and bites it as before.
  - **Unchanged:** the animals' starting boxes, the strips and the options.
- **R10-T:** pages 8–10 follow-up.
  - **Pages 8–9 food smaller and moved right:** the carrot is now 128 px (reference) wide instead of 177, and the acorn 100 instead of 134. Each sits at the last box's right edge, ending just past it. It is also never left of where the landed animal's right side will be (`landingX` + 45% of the animal's width), so the rabbit / squirrel no longer lands on top of it.
  - **Page 10 leaf = the user's reference leaf:** cut from `page10_reference.png` by `1_SPEC/make_g10_leaf_ref.py` → `prop_leaf_g10_ref` (light green, brown stalk), placed as on that screen on box 100. It replaces the drawn SVG leaf; the worm's crawl and bite are unchanged.
- **R10-U (CSS errors, engine `lesson_template.html` + build):** fixed the errors VS Code flagged in the page's CSS, all of them in the engine since the first commit.
  - **MATRA_BUILD orphans removed:** bare declarations whose selectors had been lost. MATRA_BUILD is not used in this lesson.
  - **Stray `=======` removed:** it sat in the CSS and silently disabled the next rule, the BUG_04 one that greys the speaker (`body.spk-busy`) for a whole VO sequence. That rule now works, so the speaker shows grey whenever it will not take a tap.
  - **Two warnings fixed:** the non-standard `user-drag` property and an empty `.combine-plus{}` rule.
- **Slide-wise manifest:** `MTG2A01_L02_S01_SLIDE_MANIFEST.xlsx` (handoff root), made by `1_SPEC/make_slide_manifest.py` from the built card and assets. Sheets:
  - **Summary.**
  - **Slide-wise:** the cover, the three phase gates and pages 1–12 in play order. Each page has its own banner, then ALL its entries together: screen, top line, images, every VO in play order (Hindi line, trigger, length, file), SFX, interaction, the → button, and the latest changes that apply to it, up to R10-U.
  - **All pages:** behaviour shared across pages.

  Lengths are read straight from the audio files (no ffprobe needed). Re-run after any change.

## ROUND 11: the user's re-recorded VO (2026-12-04)
- **R11-1 (new VO applied):** the user generated every VO again from the updated slide-wise manifest (`3_BUILD/assets/Audio/voiceovers/*.wav`, 24 kHz mono WAV).
  - **Audio:** all 145 clips now play the new takes. Each is served under its usual name `assets/Audio/<id>.ogg` (WAV data, as the kit gate files already were), so every code path picks it up.
  - **Sources:** the takes are also saved as the build's sources (`1_SPEC/vo_src_wav/<id>.wav`; the four kit lines `vo_pt_*` and `vo_well_done` in `1_SPEC/kit_audio/`).
  - **Cache:** `__AUDIO_V` is bumped to `e06ce69f9071`, so browsers and Vercel fetch the new files.
- **R11-2 (lines):** 23 Hindi lines are updated in `card.json`, in the page's inline card and in the build script, to the text the user wrote in the manifest. Among them: `vo_landing`, `vo_t1_2a`, `vo_t1_2b`, `vo_t1_5`, `vo_q1_wa1`, the G1–G3 and G4–G7 «शाबाश/सही» lines, `vo_q5_q`, `vo_q6_q`, `vo_q7_q`, `vo_q7_wa3a/b` (caterpillar, not grasshopper), `vo_g_r_2_1` and `vo_g_all_done`.
- **Open:**
  - **Same id, two different lines:** the manifest gives some ids a different line in each place they play: `vo_met` (pages 2 / 3), `vo_q2_b` and `vo_q3_b` (question / 1st wrong try), and `vo_after_tap` (page 8, blank 1). One recording per id plays everywhere, and those card lines are unchanged.
  - **11 unnamed files:** `audio_3 … audio_143` are not used. Their names don't say which line they are.
- **R11-3:** cover greeting `vo_landing`: «…की कूद लगते हैं» → «…की कूद **लगाते** हैं» in the card, page and build script, and in the manifest. The new recording (user's `audio_1.wav`, 10.8 s) is installed as `vo_landing`, and `__AUDIO_V` is bumped.
- **R11-4:** page 9 (G6), blank 1, 3rd wrong try (`vo_q6_wa3a`): the new recording «पाँच कदम की छलांग लगाकर गिलहरी सत्तर पर पहुंचेगी |» (4.5 s) replaces the take with the doubled «सत्तर पर». The line is fixed to match in the card, page, build script and manifest, and `__AUDIO_V` is bumped.
- **R11-5:** pages 4–6 (G1–G3): the top line keeps the page's instruction («5 / 2 / 10 कदम आगे बढ़ने के लिए सही संख्या पर टैप कीजिए।») for the whole page. The right answer («सही! 40»), the hint and the wrong-try lines are now only heard in the VO, never written over it, as on pages 7–10 (R10-A).
- **R11-6:** page 2 (T2, the 5s teach), step 2 (`vo_t2_2a`): the user's new recording «टप्पू शून्य पर है। यहाँ से पाँच कदम आगे गिनते हैं—» replaces the take. The line text is unchanged, and `__AUDIO_V` is bumped.
- **R11-7 (bug):** pages 7–10 (G4–G7): after the last right answer and the ending, a glow ran across the number boxes one by one. The page moves on by itself about 0.5 s later, so that glow was cut off mid-way and showed as a brief flash on the numbers. It is removed. Each answer's own box glow, when it fills, is unchanged.
- **R11-8 (VO):** page 3 (T2, `vo_t2_2a`): replaced with the user's new recording of «टप्पू शून्य पर है। यहाँ से पाँच कदम आगे गिनते हैं—» (4.80 s). `__AUDIO_V` bumped.
- **R11-9 (VO):** page 3 (T2, `vo_t2_2a`): the user's new take still said «शून्य» the old way, so the page 1 «शून्य» (from `vo_t1_2a`, 1.05–1.58 s) replaces it (0.72–1.25 s of the new take), level-matched, 6 ms crossfades. The rest is the user's new take. 4.80 s. `__AUDIO_V` bumped.
- **R11-10 (VO):** page 4 counting the cover (T3, 10-step screen, `vo_t3_2a` «टप्पू शून्य पर है।»): its «शून्य» (0.695–1.235 s, a hissy सून्य-like श) replaced with the page 1 «शून्य» (from `vo_t1_2a`), level-matched, 6 ms crossfades. Now all three teach screens say शून्य the same way. `__AUDIO_V` bumped.
- **R11-11 (VO):** game (SPACE_PODS): `vo_g_n_31` «इकत्तीस» replaced with the user's new recording (1.36 s). It is the only clip that says 31. `1_SPEC/vo_src_wav` now also holds the R11-9/R11-10 page 2/3 clips, so a rebuild keeps them. `__AUDIO_V` bumped.
- **R11-12 (sound):** page 7 (G4, grasshopper): the flight sound `sfx_grasshopper` volume 0.8 → 0.15, so the VO is heard clearly over it.
- **R11-13 (animation):** pages 8–9 (rabbit, squirrel): when picking up the food, the paw shot far out of the body. Since R10-T the food rests at the last box's right edge, ~50 px from the paws, and a drawn foreleg is ~13 px long, so the reach stretched it about 4×. Now the animal first hops over to the food (paws land just above it), then crouches (extra squat 0.13) while the paws close on it and straightens as it lifts it. The forelegs only bend a little. Biting and chewing are unchanged.
- **R11-14 (size):** user: make the files smaller. (1) All lesson audio is now AAC `.m4a` (macOS `afconvert`: VO 48 kbps, sfx 64/96 kbps, music 64 kbps). 145 VOs were uncompressed WAV under an .ogg name. `3_BUILD/assets/Audio` 27 MB → 6.4 MB. The card's `audio_ext` and audio paths, `mtgSound` and the lesson music path now say .m4a. It also plays on Safari/iPhone, which Ogg did not. (2) 22 files nothing uses were removed (old character/prop pictures `chr_*`, `sp_grasshopper_v2/v3`, `*_edges_v1`, `prop_branch_g4(_leaf)`, `sc_landing`, `prop_reeds`, `prop_lotus.svg`, `prop_meadow_edges.svg`, `lesson_earthworm_cute`, and sfx `sfx_wings`, `sfx_munch`, `sfx_water_land`, `sfx_space_sputter`, `sfx_space_puff`), about 1.2 MB. (3) `.vercelignore` now leaves out `assets/Audio/voiceovers/` (the raw VO drop folder, 26 MB). The deploy goes from 71 MB to about 23 MB. Images were already WebP. The animated WebPs are left as they are, and the SVGs are tiny. Code was not stripped: no browser here to test every screen. NOTE: `_rebuild.sh` still writes Opus .ogg. Re-run this conversion after a rebuild. `make_slide_manifest.py` reads .m4a lengths with afinfo.
