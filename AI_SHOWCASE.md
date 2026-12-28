# How AI and WebStorm built this game

Three roles, kept separate on purpose.

| Who | Job |
|---|---|
| Person | Chose the concept, played the builds, said what felt wrong |
| Claude Code | Wrote most of the code, the bots and the tests |
| JetBrains WebStorm 2026.3 | Formatted the code base and inspected it |

## 1. The person says what is wrong, not how to fix it

| Feedback | What changed |
|---|---|
| "On a phone there is no mouse" | A computer game built around the cursor |
| "When the cat jumps, the mouse stutters" | The cat no longer grabs the cursor, and drawing got lighter |
| "The game has no impact" | Bugs fly off and knock out other bugs |
| "Still not sure about it" | New core rule: hold to gather, let go to pounce |
| "Make it more tense" | Golden moment, counter hits, close calls, vacuum fuel |

## 2. WebStorm checks what the AI wrote

AI writes code fast, and it also leaves things behind. WebStorm's command line formatter and inspections were the second opinion.

- The first inspection reported **more than 100 findings**.
- Everything lived in one large file. It was split into modules by role: rules, drawing, sound, booth.
- Unused variables and functions were removed, and ignored promises were handled.
- **About 40 findings were left.** Each kind was reviewed and judged harmless.

The profile is committed in `.idea/inspectionProfiles`, so anyone can run the same check in WebStorm:
**Code > Inspect Code**, profile **Project Default**.

## 3. Bots check the difficulty

`npm run sim` plays hundreds of games with slow, shaky hands. The rules in `src/core.js` do no drawing, so a game takes milliseconds.

| Bot | Reports sent, out of 200 games |
|---|---|
| Does nothing | 0% |
| Only taps | 0% |
| First-time player | 72% |
| Practised player | 98% |

## 4. Tests guard small mistakes

A text key used twice made "Close call!" show up as "Close". It was fixed, and `npm test` now looks for duplicate keys. There are 13 tests for the rules, the text and the QR code.

## What did not work

The first version ran without errors and was still dull. Tuning did not save it, so the core rule was thrown away and replaced. Bots can measure difficulty, not fun.
