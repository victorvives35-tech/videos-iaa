# v/mimica — running log (builder notes)

## State
- Voice: FINAL (do not regenerate). `words.json` = final timing (50 words, ends 29.13 s + VO). `voice_fx.mp3` = "thought" version used in `window.__audio`. `post.py` documents how it was made. `lines_out.json` has RAW (un-tightened) times: do not use.
- sfx/ (47.4 s generated before this session, budget 50): amb bed bite breath choir ding gulp hero pop riser shutter slap sting whoosh wrong. Nothing new generated in session 2.
- scene.html: written in session 2 (see below).

## Design decisions (session 2)
- Layout: Paco at PP (-1.25, 2.7, 0) facing +x; Toni at TP (1.25, 2.9, 0) facing -x; shark comes from +x (behind Toni). Cameras stay on the +z side (180° rule). Reef wall behind Paco (-x), reef slope at -z, anemone pinnacle AN next to Toni (+z side).
- Divers = char2 + kit built in scene.html (mask, regulator, tank, fins, floating hair, eyelids). char2 arms are hidden and replaced by same-look 2-bone IK arms (`armTo`) so the mime has elbows; arms stretch cartoon-style to reach the forehead.
- Shark = hand-built (lathe body with vertex-colour countershading, hinged jaws = two quarter-spheres cut at 0.62*PI, merged cone teeth, toon eyes with lids/brows, extruded fins). Origin = head centre at the hinge plane, forward = local +z, ~8.5 long.
- Captions = own thought clouds drawn in `fx` (`thoughts()`), colour per character. Translation cards in the top band (`card()`), movie card (`movieCard()`), guess clouds with pictograms in the montage.
- Loop: last shot (S21) replays `hookPose(t, t - END)` so the last frame == frame 0.
- death.js: `death.update(t, 1e9, ...)` at the top of draw() resets ring/soul/fov every frame; the real call happens in [IMPACT, S21). Soul gets an extra thumbs-up mesh (child of death.soul).

## Progress log
- Session 3: scene.html is COMPLETE as a runnable skeleton (all shots S1..S21, overlays, audio list, __ready). `node snap.js` runs clean, TOTAL 29.6.
  Structure of Part B (after the SHARK block): timing constants -> diver posing helpers (`diver`, `face`, `armTo` signals `sigShark/sigThroat/mimeJaws/wave`) -> camera helpers `onT/onP` (3/4 singles) and `sharkScr` (place the shark by screen coords behind Toni) -> `draw(t)` if-chain per shot -> overlays (`thoughts`, `card`, `movieCard`, `picto`, `bulb`, `boom`) -> audio.
- No sfx generated (0 s), no voice generated (0 chars) in sessions 2-3.
- Vertical-format lesson: over-the-shoulder 3-shots do not fit; the montage alternates "Toni 3/4 + shark behind (scr)" with "Paco single".

## Left / ideas
- Polish pass per shot with snapshots (framing, arms covering faces, shark size), check S17..S21 and loop frame.
