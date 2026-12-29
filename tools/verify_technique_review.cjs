// Run after rebuilding the search index. The review covers technique dossiers only.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8').replace(/\r\n/g,'\n');
const {techniques,excluded} = JSON.parse(read('tools/technique-review.json'));
const index = read('data/archive-search.js');
const entries = JSON.parse(index.slice(index.indexOf('=')+1).trim().replace(/;$/,'')).filter(row => row[1]==='Technique');
const known = new Map(entries.map(([id,,,,file])=>[id,file]));
// Player originals stay outside the editorial queue. Check their preservation separately.
assert(excluded.some(t=>t.id==='e562'), 'Vital Link must stay excluded');
const progression=JSON.parse(read('data/dossier_levels.js').split(/^[^=]*=/)[1].trim().replace(/;$/,''));
const digest=value=>crypto.createHash('sha256').update(value).digest('hex');
for(const t of excluded){
  assert.equal(known.get(t.id),t.path);
  const cards=read(t.path).match(/<details class="ra-skill"[\s\S]*?<\/details>/g)||[];
  assert.equal(cards.length,t.cards);
  assert.equal(digest(cards.join('')),t.dossierSHA256,t.name+' protected cards changed');
  assert.equal(digest(JSON.stringify(progression[t.id])),t.progressionSHA256,t.name+' protected builder rules changed');
}
assert.deepEqual([...techniques,...excluded].map(row=>row.id).sort(), [...known.keys()].sort(), 'The catalog and review cover different techniques');
let total=0, edited=0, questions=0;
for (const t of techniques) {
  assert.equal(known.get(t.id), t.path, t.id+' dossier moved');
  const cards = read(t.path).match(/<details class="ra-skill"[\s\S]*?<\/details>/g)||[];
  assert(cards.length>0 && t.notes.trim(), t.id+' missing cards or review notes');
  assert.equal(cards.length,t.cards,t.id+' card count changed');
  assert.deepEqual([...t.reviewed].sort((a,b)=>a-b),cards.map((_,i)=>i),t.id+' incomplete review');
  assert(t.edited.every(i=>t.reviewed.includes(i)) && new Set(t.edited).size===t.edited.length,t.id+' invalid change log');
  const revision=crypto.createHash('sha256').update(cards.join('')).digest('hex').slice(0,16);
  assert.equal(revision,t.revision,t.id+' changed since review. Review the changes and update the record.');
  total+=cards.length;
  edited+=t.edited.length;
  questions+=t.issues.length;
}
console.log(techniques.length+' techniques, '+total+' reviewed cards, '+edited+' edited cards, '+questions+' open ruling notes.');

const approved = techniques.filter(t=>t.rulings?.length);
const decisions = approved.flatMap(t=>t.rulings);
assert.equal(approved.length,133);
assert.deepEqual(decisions.map(d=>d.number).sort((a,b)=>a-b),Array.from({length:150},(_,i)=>i+1));
assert(decisions.every(d=>d.question.trim() && d.ruling.trim()));
console.log('150 numbered decisions verified across 133 techniques.');
