# ui.js: the film's 2-D graphic language

`import * as ui from '../engine/ui.js';`  Catalogue: `img/ui_1..4.jpg`. Gallery: `src/shots/gallery_ui.js`.

Frame is 1920×1080, positions in pixels, `t` = seconds since the shot started. Everything is a pure function of `t`.
Widgets are `name(S, t, opts)`, called every frame in `update`. Draw order = call order (transitions last).
`t0` = appears (pop with overshoot), `t1` = starts to leave (omit = stays). Where an `at` option exists it can be
`[px,py]`, `[x,y,z]` world or a `THREE.Vector3` (projected after your `S.stage.cam`).

```js
ui.bubble(S, t, { text: 'who approved that?', at: hero.headWorld(0, 0.42, 0), t0: 0.5, t1: 3 });
ui.tag(S, t, { text: 'real today', icon: 'check', x: 400, y: 200, t0: 1 });
ui.wipeIn(S, t);                       // last
```

## Bubbles
* `bubble({text, at, t0, t1, kind:'speech'|'thought'|'shout'|'ai', side:'up'|'left'|'right', maxWidth:620, size:52 (shout 64), dy:0, color, bg, type:0 (chars/s), tail:true, seed, draw, icon, w, h})`
  `at` = tail target (the mouth/head); body sits above/beside it, clamped to the 90 px safe area. `'ai'` = navy card with smiley.
* `iconBubble({... icon: name (default 'question') | draw(ctx,w,h), w, h})`: picture instead of text.
* `drawIcon(ctx, name, x, y, size, color, {k, t, ink})`, `ICON_NAMES`: check cross star sparkle warn heart bulb question exclaim zzz dots music coin sun cloud rain bolt atom dna pill rocket leaf moon magnifier clock lock mail play pin gear home chat cal cam cart face.

## Labels and numbers
* `tag({text, x, y (centre), t0, t1, icon:'check'|'star'|'cross'|'warn'|null, bg, color, rot, size:40})`: bg follows icon (green/purple/coral/sunny).
* `stamp({text, x, y, t0, t1, rot:-0.14, color, size:110})`: hits at t0+0.14 (put the sfx there).
* `counter({x, y (centre), value | from,to,t0,t1,ease | fn(t), size:120, prefix, suffix, decimals:0, color, mono:true, label, card:false, tIn, tOut})`
* `lowerThird({name, role, t0, t1, side:'left'|'right', y:860, color})`
* `bigTitle({lines:[..], t0:0, t1, x:960, y:540 (block centre), size:140, perWord:0.09, accent:{word:'takes over', color}})`: auto-shrinks to fit.

## Charts (each pops in at t0, leaves at t1)
* `progress({x:560, y:800 (bar top-left), w:800, h:56, value:0..1|fn(t), label, color})`
* `dial({x:960, y:620 (needle pivot), r:260, value:0..1|fn(t), label, zones:['people','machines'], colors, readout:true})`: 50% at 12 o'clock.
* `barChart({x:460, y:240 (top-left), w:1000, h:600, title, bars:[{label,value,color,text}], max, grow:0.7, stagger:0.15})`
* `lineChart({x, y, w:1000, h:600, title, pts:[[u,v]] (default exponential), xLabel, yLabel, color, dur:1.8})`
* `checklist({x:580, y:260, w:760, title, items:[{text, at (s)}]})`: height = 60 + 110 (title) + 100·rows.

## Reality check (fact vs fiction)
`realityCheck({t0:0, t1, title:'reality check', rows:[{text, kind:'real'|'made', at, tag}], note, x, y:96, w:1080})`
Drops and swings in (≈0.55 s), rows write at their `at` (default t0+0.7+0.9·i; tag lands at at+0.42), rolls up over 0.45 s from t1.
Max 4 rows, ≤34 chars. Default x = 1920−90−w, so the character stands in the left ~700 px.
`realityCheck.rect(opts)` → `{x,y,w,h,rows:[{x,y,w,h}]}` (settled) for pointers and arrows.

## Full-frame cards
* `sting({t0:0, dur:2.4, from:0, pct, line, part, title, head})`: opaque between its 0.25 s circle wipes in and out. Bar animates from `from` to `pct`.
* `endCard({t0:0, headline, sub, upNext, note})`: opaque, no wipe. Countdown 3 at t0+0.9, 2 at +2.6, 1 at +3.6 (wink); [cancel] dodges at +2.7. Needs ≥5 s.

## The button
* `drawAIButton(ctx, cx, cy, w, {label:'let AI handle it?', pressed:0..1, glow:0.5, hover})`: height 0.26·w.
* `aiButton(S, t, {x:960, y:930 (centre; or at), w:720, t0, t1, press:[times], label, pulse:true})`: slides up from the bottom; ring on press.

## Transitions and effects
* `fadeIn(S,t,dur=0.35,color)`, `fadeOut(S,t,t0,dur,color)`, `flash(S,t,t0,dur,color)`, `tint(S,color,alpha)`
* `wipeOut(S,t,{t0,dur:0.25,dir:'right'|'left'|'up'|'down',color,soft:60})` at end of shot A, `wipeIn(S,t,{t0:0,...})` at start of B; `wipe` does both (dur 0.5).
* `iris(S,t,{t0,dur:0.6,cx,cy,close:true})`, `spotMask(S,{cx,cy,r:260,alpha:0.7})`, `letterbox(S,0..1)`, `scanlines(S,alpha)`, `glitch(S,t,{t0,dur})`
* `vhs(S,t,{amount:1, label:'◀◀ rew', timecode: seconds|string|fn(t)})`: default counts down from 20:00.

## Hand-drawn helpers (all take t0, t1, color)
* `arrow({from, to, bend:0.28, size:84})`, `circleMark({x,y|at, rx:160, ry:100, dur, width})`, `underline({x,y (left end), w, width})`
* `crossOut({x,y (centre), w, h, width})`, `handwrite({text, x, y, dur:0.8, size:72, rot, outline:true})`
* `keycap({x,y|at, text, size:110, press:[t]})`, `cursor({path:[[t,px,py]...], clicks:[t], size:1})`

## Screen painters `(ctx, canvasW, canvasH, opts)`
Paint the whole canvas, any aspect (virtual units: landscape 600 tall, portrait 400 wide). All have sample defaults.
```js
const scr = canvasTex(360, 640, null, { dynamic: true });     // then each frame:
scr.redraw((c, w, h) => ui.drawPhoneHome(c, w, h, { notify: 'stretch?', pressed: bump(t, 2, 0.3) }));
```
| painter | options |
|---|---|
| drawPhoneHome | time, notify, button (true), pressed |
| drawInbox | rows [{from,subject}], answered, unread |
| drawEmail | from, subject, age, body |
| drawPopup | title, body, buttons ['yes'], pressed |
| drawMoviePicker | scroll, title |
| drawBill | title, items [[name,price]], total, split |
| drawCalendar | month, days, start 0..6, events {day: label or #colour}, highlight, strike [days] |
| drawWeek | days, blocks [{day,start,len,label,color}], k (fly-in 0..1) |
| drawForm / drawTaxForm | title, fields [label or [label,value]], signature, signed, stamped / income, deductions, refund |
| drawDiagnosis | title, finding, detail |
| drawTicket | title, reason, amount, note |
| drawMap | route [[u,v]], k, label |
| drawGraph (= drawStock) | pts, k, title, value, color |
| drawCode / drawLoading | scroll, k, title / pct 0..100, text |
| drawNewsFront | paper, headline, sub |
| drawReportCard | title, rows [{subject,grade}], note |
| drawReview | stars, title, text, by |
| drawTerms | scroll, clause, at (0..1), title, agree |
| drawVideoPlayer | title, progress, recommended [..], glow, chosen (index), frame(ctx,x,y,w,h) |
| drawForecast | title, days [{label,icon,text}], k |
| drawScore | a/b {name, sets[], points}, note |
| drawSign | text, sub, bg, fg |
| drawPoster | title, sub, palette [top,bottom,accent], art(ctx,cx,cy,r) |

## 3-D cards
* `holo(S, {w:1.2, h:0.75 (m), res:640, draw(ctx,W,H,t), glow:true, parent, pos, rot, scale})` → `{root, tex, draw(fn,t), setPop(k)}`. Origin = centre, faces +Z. Call `draw` each frame if animated.
* `screenCard(S, {px:400, py:300 (centre), pw:560, ph:340 (px on screen), dist:3, bob:6, draw})` → holo + `update(t, k=1, fn)`; call after `S.stage.cam`.
* `UI`: CSS colours (mint, navy, panel, paper, ink, coral, sunny, green, purple…).

## Skipped (no shot brief asks)
`drawChat`, `drawToggleList`.
