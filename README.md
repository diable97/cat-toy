# My Cursor Is a Cat Toy

**Play:** https://diable97.github.io/cat-toy/ (needs a mouse, best in a desktop browser)

A 75-second mouse game for an event booth. You are uploading a report. Bugs crawl in to eat it.
Hold the mouse button and the bugs come to your cursor. Let go and Nara the cat lands on all of them.
Wait longer and the leap gets bigger, but the bugs get closer to your report, and she cannot wait forever.
Halfway through, a robot vacuum shows up. Hit it three times with a full leap and she rides it.
The bug queen comes last. Gather small bugs next to her and blow them into her before she reaches the report.

## Run

Open `docs/index.html` in any desktop browser. Nothing to install, no server, no account.

```
npm run build                                # writes dist/index.html, QR code off
npm run pages                                # writes docs/index.html, QR code on, served by GitHub Pages
npm test                                     # rule and QR tests
npm run sim                                  # bots play hundreds of games to tune the difficulty
```

## At the booth

- Second screen: open the same page with `?board` in another window of the same browser. It follows the current player live.
- Walk away: the game returns to the start screen after 15 s of no input, 30 s on the result screen.
- Nicknames are picked from a list, so nothing rude can reach the leaderboard.
- The QR code holds only numbers. The phone draws the scorecard by itself.
- Leaderboard screen: download the scores as CSV or clear them.

## Fonts

[Jua](https://github.com/google/fonts/tree/main/ofl/jua) and [Gowun Dodum](https://github.com/yangheeryu/Gowun-Dodum), SIL Open Font License 1.1,
cut down to the characters in the game. Licenses are in `assets/fonts`. After changing any text, run `tools/subset_fonts.py` again.

## Code

| File | Job |
|---|---|
| `src/core.js` | Rules only, no drawing, runs in Node |
| `src/scene.js`, `src/cat-art.js`, `src/draw.js` | Everything drawn on the canvas |
| `src/effects.js`, `src/audio.js` | Shake, text and synthesized sound |
| `src/booth.js`, `src/qr.js` | Leaderboard, second screen, scorecard |
| `src/main.js` | Frame loop and input |
| `tools/sim.js` | Bots for balancing |

## How it was made

The idea and the direction of every change came from a person playing the game. Claude Code wrote most of the code.
JetBrains WebStorm formatted and inspected the code base. The inspection profile is in `.idea`.
The cat in the photo is Nara. The code is under the MIT license.
