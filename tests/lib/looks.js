// Fetches every look before a test starts, so that it can put one on and find
// it there at once. In a game they come one at a time, when they're needed,
// and their first picture is painted in slices: see tests/pack.js.
// big: with the big screen's half of the game.
module.exports = (page, big) => page.evaluate(async big => { Living.atOnce = true; if (big) await Pack.host(); await Promise.all(THEMES.map(t => Pack.look(t))); }, big);
