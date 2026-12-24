// Writes the fingerprint of every file that index.html fetches (big.js, band.js
// and the looks) into Pack.V: browsers take exactly these files and no other,
// so an old copy is never mixed with a new page. Run it after changing one of
// them, or adding a look (without it, the changed file is refused):
//   node tests/lib/stamp.js
const fs = require('fs'), path = require('path'), { createHash } = require('crypto'), root = path.join(__dirname, '../..');
const files = () => ['band.js', 'big.js', ...fs.readdirSync(path.join(root, 'looks')).filter(f => f.endsWith('.js')).map(f => 'looks/' + f)].sort();
const print = f => createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('base64');
module.exports = { root, files, print };
if (require.main === module){
  const page = path.join(root, 'index.html'), s = fs.readFileSync(page, 'utf8'), a = '/* ▼ PACK */\n', b = '/* ▲ PACK */', i = s.indexOf(a) + a.length, j = s.indexOf(b);
  if (i < a.length || j < i) throw new Error('index.html has no place for the fingerprints');
  const t = s.slice(0, i) + files().map(f => `    '${f}': '${print(f)}'`).join(',\n') + '\n' + s.slice(j);
  if (t !== s) fs.writeFileSync(page, t);
  console.log(t === s ? 'nothing has changed' : 'fingerprints written');
}
