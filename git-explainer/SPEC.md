# SPEC — "git commit, explained" (sample short)

GOAL:    A first-time learner understands that `git add` stages a change and `git commit` saves a snapshot — by watching one file make the trip.
OUTPUT:  HyperFrames, 1920 x 1080, 30 fps
TIME:    42 s x 30 = 1260 frames. No music bed in this sample (silent proof-of-concept); VO + SFX drop onto the marked beats later.
LOOK:    Ground = cool engineering graph paper #E9EFF6 with a 40 px grid of #CBD8E6 lines (flat, no gradient).
         Ink = deep navy #16233A. Accent = git orange #F05033, rationed to ONE word per shot + the commit node.
         Functional teal #17A398 = "staged" state only. Terminal is a real object: slate panel #1B2430, text #E6EDF3, prompt green #7EE787.
         Display face = Outfit 800 (titles, 4-9% of frame height). Body = Inter. Mono = JetBrains Mono (paths, commands, terminal).
         Medium = flat vector cartoon on graph paper: thick 8 px navy outlines, hard 2.5D layer offsets (host 1.0x, objects 1.06x, grid 0.94x parallax), no soft 3D.
         Light/depth: one contact shadow ellipse (blur 18 px, 22% opacity) under the host; no vignette, no grain.
OBJECTS: the host "GitBot" — a rounded-rectangle robot, light shell #F7FAFC, navy outline, screen face with two eyes + smile, one antenna with an accent tip, two stubby arms, two feet. A file page (white, folded corner, a green "+ line"). A STAGING tray. A snapshot box. A history line with commit nodes. A terminal panel with three window dots.
MOTION:  arrivals expo.out / power4.out (0.3-0.5 s); exits power3.in (0.2 s); the file's travel power3.inOut 0.6 s; kinetic words blur(6px)->0 + opacity in 0.13 s, 0.06 s apart; terminal typing = clip-path inset reveal 0.08 s/char; commit node = back.out(1.7) pop. 2.5D parallax on the grid vs objects. One hero move per shot.
SHOTS:
  1 hook    0-6 s    file pops in, host waves/points; read "You changed a file."; whoosh on file, click on point. handoff: file scales up.
  2 working 6-12 s   file in working dir, "untracked" chip; host gestures; read "It lives here, untracked."; soft tick. handoff: host reaches for file.
  3 add     12-22 s  terminal types `git add index.html`; file flies to STAGING tray, turns teal, "staged"; read "git add = stage"; key ticks + pop. handoff: tray pulses.
  4 commit  22-34 s  terminal types `git commit -m "fix: header"`; file stamped into snapshot box; commit node pops onto history line; read "git commit = snapshot"; riser+impact on node. handoff: push to history line.
  5 outro   34-42 s  history line + node, host thumbs up; read "add stages. commit snapshots."; subscribe placeholder; last line holds 2 s.
BANNED:  dark void with floating UI; glow/neon/particles; purple-blue gradients; cream paper + serif + italic + mono-caps labels + pills; everything centred and fading up; three cards in a row; docked logo; titles that drift after landing; idle breathing loops standing in for acting.
QA:      snapshot 1,8,15,20,27,33,38,41 — each must show host on-model, one accent word, readable type, terminal text crisp, no morphing.