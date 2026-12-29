# ⚡ QuizDash

A serverless, Kahoot-style live quiz game: one page and a few plain files
beside it, no build step and no server of its own. Host on a big screen,
players join on their phones with a 4-letter room code.

**▶ Play it live: [https://chtown12-cloud.github.io/quizdash/](https://chtown12-cloud.github.io/quizdash/)**

## Quick start

- **Try it locally:** open `index.html` in a browser. In local demo mode, host and
  players are tabs of the same browser — perfect for testing the flow.
- **Real multiplayer:** the file is already pointed at the `quizdash-eba72` Firebase
  Realtime Database. Deploy the whole folder to any static host and players can
  join from any device.

## What's in the folder

| File | What it is | Who loads it |
| --- | --- | --- |
| `index.html` | every screen, and all a phone needs to play | everyone |
| `looks/<theme>.js` | a theme's world and its painted answers | everyone, but only the theme in use |
| `big.js`, `band.js` | hosting, the quiz builder, the last lap, the music | the big screen |
| `looks/<theme>.big.js` | what a theme adds there: its contest, its tune | the big screen |
| `looks/<theme>.webp` | the little posters for choosing a theme | the builder |

The game never waits for scenery: until a theme has arrived (or if it never
does) it is played in the theme's colours and type.

After changing `big.js`, `band.js` or anything in `looks/`, run
`node tests/lib/stamp.js`. It writes a fingerprint of each file into
`index.html`, and browsers take exactly those files: without it, the changed
one is refused. `tests/run.sh` checks everything, that included.

## Big rooms

- **Firebase's free Spark plan lets 100 devices in at once** (the big screen
  counts as one). For a bigger room, switch the Firebase project to the Blaze
  plan, which is paid by use and takes up to 200,000 per database.
- A phone downloads the page and one theme once, 140 to 200 KB together, and
  from then on about 2 KB per question.
- Tried out with 5,000 pretend players logging in within a minute: the big
  screen showed all of them 0.3 seconds after the last one, and every answer
  was counted.

## Hosting

Deployed on Github Pages at **[https://chtown12-cloud.github.io/quizdash/](https://chtown12-cloud.github.io/quizdash/)** — connected to
this repo's `main` branch, so every push redeploys automatically (free tier,
no build step: the repo root is served as-is).

Players rarely type the URL anyway — the host lobby shows a QR code that
opens the join page with the room code pre-filled.

## Firebase notes

The config lives in the `FIREBASE_CONFIG` block near the bottom of `index.html`.
The `databaseURL` is what the game actually needs; `apiKey` / `appId` are still
placeholders — paste the real ones from Firebase console → Project settings →
General → Your apps if you ever add Firebase Auth or Analytics.

**Set these database rules** (Firebase console → Realtime Database → Rules →
paste → Publish). Test mode expires after 30 days; these don't, and they limit
what can be written:

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "rooms": {
      "$room": {
        ".read": true,
        ".write": true,
        "players": {
          "$pid": {
            "name": { ".validate": "newData.isString() && newData.val().length <= 24" }
          }
        }
      }
    }
  }
}
```

## Security & privacy

- **What's collected:** a self-chosen nickname, a picked avatar emoji, answer
  taps, and anonymous emoji reactions (sent as numbers, never free text). No
  accounts, no email, no cookies, no analytics, no tracking.
- **Nothing is kept:** the room (nicknames, answers, scores) is erased from
  Firebase automatically when the host closes the tab after the podium, when
  the host clicks "Play again", or instantly via the "🧹 Erase game data"
  button. Players' browsers keep nothing either — the temporary player id
  lives in sessionStorage and is dropped at the podium.
- **Quizzes aren't stored online.** The host's own browser keeps the quiz
  being written (and any pasted screenshots) so a reload or a closed tab
  doesn't lose it — it never leaves that browser until a room is created.
  **💾 Download** saves it as a `.md` file (pictures included) and
  **📂 Open** loads it back, on any computer.
- **Optional results files:** at the podium the host can download two CSVs.
  Player results has each nickname, accuracy, and correct / incorrect /
  no answer per question. Question summary has % correct, average time
  and the most common wrong answer. They're built in the host's browser
  from the game just played, and nothing is uploaded. Nicknames that look
  like spreadsheet formulas are written as plain text.
- **Player devices:** the page ships a Content-Security-Policy that only
  permits its own folder, Google Fonts, the Firebase SDK, and this game's own
  database — any
  injected script or call to another server is blocked by the browser. All
  player-provided text (nicknames, etc.) is HTML-escaped before rendering,
  and values read back from the database are type-coerced.
- **Third parties that see players' IP addresses:** Google Fonts (font files)
  and Firebase (the game data itself) — standard for any website, no cookies
  involved. Your static host (Netlify/GitHub Pages) serves the page, as any
  web host does.
- **Honest limits:** rooms are open to anyone who knows the 4-letter code
  while a game is live (that's the design — no accounts), and scoring trusts
  each phone's reported speed. Fine for a party game; not built for money
  prizes.

## Writing a quiz

You write it on the stage everybody will see: type straight onto the question
and its answers, click the ring on the right one, drag the timer, drop in a
picture. The first card is the quiz's cover, with its name, timing and look.
The questions stand in a row along the bottom: drag them to change the order
(or Shift + arrow keys), **+** puts a new one after the one you're on, and
**All** lays them all out. Enter goes on to the next thing to fill in,
Ctrl/⌘ + Enter starts another question.

**Text** shows the same quiz as plain text, to type or to paste:

```
# Friday Team Quiz

## What is the capital of France?
- Paris *
- London
- Berlin
```

`#` is the title, `##` a question, `-` an answer, and `*` marks the right one.
The kind of question comes from its shape: no `*` is a poll, several `*` is
pick-all-that-apply, `= 206` is closest-number (`= 275-300` for a range,
where anything in between is spot on), `= Mars` is type-the-answer,
and no answers at all is a word cloud. A picture with `| vote` at the end of
its `##` line is a vote with no right answer: everyone taps their favourite
spot (or colour, when the question asks about colour). Timers go at the end of the title line
(`# Friday Team Quiz | 30s | read 5s`) or of one question (`## Tricky? 45s`),
and `x2` doubles a question's points.
Correct answers earn 500–1000 points scaled by speed; wrong answers earn 0.
