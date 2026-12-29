// Run with node tools/verify_reader.cjs from the repository root.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const labels = ['Ability name','Required level','Activation','CE cost','Range','Duration','Target','Scaling','Restrictions'];
let pages = 0, cards = 0, groups = 0;
for (const file of fs.readdirSync('dossiers').filter(name => name.endsWith('.html'))) {
  const source = fs.readFileSync('dossiers/' + file,'utf8');
  if (!source.includes('class="ra-reader"')) {
    assert.match(source,/http-equiv=["']refresh/i,file);
    continue;
  }
  pages++;
  for (const asset of ['ability-reader.css','ability-reader.js']) assert(source.includes(asset),file);
  let depth = 0, active = 0, total = 0;
  for (const token of source.matchAll(/<details\b[^>]*>|<\/details>/gi)) {
    if (token[0].startsWith('</')) {
      if (depth === active) active = 0;
      depth--;
      continue;
    }
    depth++;
    assert.match(source.slice(token.index + token[0].length, token.index + token[0].length + 80),
      /^\s*<summary\b/,file+' disclosure needs a native summary');
    if (!token[0].includes('class="ra-skill"')) groups++;
    if (!token[0].includes('class="ra-skill"')) continue;
    assert.equal(active,0,file+' nested card');
    active = depth;
    const end = source.indexOf('<div class="ra-effect">Effect</div>',token.index);
    assert(end > token.index,file);
    const header = source.slice(token.index,end);
    assert.deepEqual([...header.matchAll(/<(?:dt|small)>([^<]*)/g)].map(m=>m[1]),labels,file);
    total++;
  }
  assert.equal(depth,0,file);
  assert(total>0,file);
  cards+=total;
}
console.log(pages+' interactive dossiers, '+cards+' cards, '+groups+' parent and utility disclosures');
