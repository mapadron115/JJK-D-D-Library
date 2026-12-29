/* Run from any directory with Node.js. No browser, dependency or network required. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const context = vm.createContext({window:{}});
const w = context.window;
for (const file of ['data/library.js','data/dossier_levels.js','data/codex.js','data/codex_inner_circle.js',
  'data/technique_feats.js','data/codex_feats.js','data/technique_migrations.js','assets/technique-rules.js']) {
  vm.runInContext(read(file),context,{filename:file});
}
const R = w.RitualTechniques;
R.registerFigures();
const map = new Map();
const original = w.LIBRARY_ENTRIES.filter(e=>e.revision===21);
const figures = R.figures().filter(e=>e.revision===21);
const revisions = read('revisions.html');
const linked = w.CODEX.techniques.filter(t=>t.canonical_id);
const normal = v=>JSON.parse(JSON.stringify(v));
assert.deepEqual(normal(w.TECHNIQUE_FEATS),JSON.parse(read('data/technique_feats.json')).feats,'Feat data drift');
const all = JSON.parse(read('data/codex.json')).techniques.concat(JSON.parse(read('data/codex_inner_circle.json')).techniques);
assert.deepEqual(normal(w.CODEX.techniques), all, 'Figure data drift');
for(const t of linked){
  assert.equal(R.resolve(t.id),t.canonical_id);
  assert.ok(original.some(e=>e.id===t.canonical_id),'Missing alias destination '+t.id);
}
let levels=0,feats=0;
for (const t of [...original,...figures]) {
  const id=t.id;
  assert(!map.has(id),'Duplicate study path '+id);
  map.set(id,t);
  const href=t.href||'dossiers/'+(t.dossier||'fig-'+id+'.html');
  const html=read(href);
  const rows=w.DOSSIER_LEVELS[id];
  const picks=w.TECHNIQUE_FEATS[id]||w.CODEX_FEATS[id]||[];
  assert(revisions.includes('id="'+id+'"'),id+' missing from index');
  assert(html.includes('data-technique="'+id+'"'),id+' dossier identity');
  assert(html.includes('builder.html?technique='+id),id+' builder link');
  for(const section of ['progression','examples','play'])assert(html.includes('id="'+section+'"'),id+' missing '+section);
  const ids=Array.from(html.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,id+' duplicate element ID');
  assert(rows?.length,id+' empty progression');
  let last=0;
  for(const row of rows){
    assert(Number.isInteger(row.level)&&row.level>=1&&row.level<=20&&row.level>=last,id+' bad level for '+row.title);
    assert(row.title&&row.rules,id+' empty ability');
    assert(html.includes('id="level-'+row.level+'"'),id+' missing level anchor '+row.level);
    last=row.level;levels++;
  }
  for(const pick of picks){
    assert(pick.name&&pick.text,id+' missing feat text');
    assert(pick.level>=1&&pick.level<=20,id+' bad feat level for '+pick.name);
    feats++;
  }
  for (const [,ref] of html.matchAll(/(?:src|href)="(\.\.\/(?:assets|data)\/[^"?#]+)(?:[?#][^"]*)?"/g))
    assert(fs.existsSync(path.resolve(root,path.dirname(href),ref)),id+' missing '+ref);
  if(t.img)assert(fs.existsSync(path.join(root,'assets/img',t.img)),id+' missing image');
}
assert.equal(map.size,188,'Playable revisions');
assert.equal(R.resolve('e290'),'e035');
assert(!w.LIBRARY_ENTRIES.some(t=>t.id==='e290'));
assert(!w.DOSSIER_LEVELS.e290);
assert(revisions.includes('id="e290"'));
assert(read('dossiers/e290.html').includes('e035.html'));
const converted={techniques:[{id:'e290',catalog:'originals'},{id:'e035',catalog:'originals'}],feats:['Shadow User']};
R.migrate(converted);
assert.equal(converted.techniques.length,1);
assert.equal(converted.techniques[0].id,'e035');
assert.equal(converted.feats[0],'Shadow Skulker');
assert.equal(converted.beforeRevision21.techniques.length,2);
const snapshot=JSON.stringify(converted);
R.migrate(converted);
assert.equal(JSON.stringify(converted),snapshot,'Migration must be idempotent');
for(const [id,pattern,level] of [['e035',/subjugation/i,1],['e009',/Maximum Uzumaki/,11],['e009',/Loose Coil/,11],
  ['e270',/Clock Hand/,18],['e042',/Prayer Outside Time/,20],['e560',/Revenge Counter/,6]]){
  assert.equal(w.DOSSIER_LEVELS[id].find(r=>pattern.test(r.title))?.level,level,id+' milestone '+pattern);
}
for(const [level,cost] of [[6,10],[11,8],[18,6]])assert.equal(R.opening('e036',level,20,30).price,cost);
const indexCount=(revisions.match(/<li class="record"/g)||[]).length;
assert.equal(indexCount,189);
console.log(indexCount+' indexed, '+map.size+' playable, '+levels+' progression rows, '+feats+' feats. Links, aliases and migration passed.');

// Dossiers, the builder and the Codex must agree on these rulings.
const figuresByID = new Map(R.figures().map(x=>[x.id,x]));
for (const [id,title,requirements] of [
  ['e508','Wounds That Do Not Close',[/until the end of your next turn/,/following turn/,/2 additional CE/,/restart both stages/]],
  ['alan-turing','Imitation',[/minimum of one/,/all eligible creatures/]],
  ['alan-turing','Rapid Execution',[/once per round/i,/2 CE in addition/]],
  ['e109','Perfect Sheathe',[/2 Concentration/,/Wisdom saving throw/,/frightened/]],
  ['bruce-lee','The Final Draft',[/10d10 force/,/two levels of exhaustion/,/one level of exhaustion gained from this feature per completed long rest/]],
  ['cleopatra','Terms',[/one creature that can hear and understand you/,/willingly violates/]],
  ['cleopatra','Opening Terms',[/Restoration/,/once per short or long rest/,/Protection/,/Opportunity/]],
  ['cleopatra','Court of Asps',[/same Terms/,/spending 1 CE/]],
  ['cleopatra','Terms of Surrender',[/5 CE/,/up to your proficiency bonus/,/charmed, frightened, or poisoned/]],
  ['e099','Atmospheric Weapon',[/60 feet long and 5 feet wide/,/half as much damage/,/Bioelectric Rewrite/]],
  ['e099','Plasma Geometry',[/120 feet long and 5 feet wide/,/15-foot radius/,/half as much damage and is not blinded/]]
]) {
  const figure=figuresByID.get(id);
  const record=figure ? [...figure.features,figure.l20].find(x=>x?.name===title) :
    w.DOSSIER_LEVELS[id].find(x=>x.title===title) || w.TECHNIQUE_FEATS[id]?.find(x=>x.name===title);
  const file=read('dossiers/'+(figure?'fig-':'')+id+'.html');
  const card=file.split('<details class="ra-skill"').find(x=>x.split('</summary>')[0].includes('</small>'+title));
  assert.ok(card && record, title);
  for(const pattern of requirements) {
    assert.match(record.rules||record.text,pattern,title+' on sheet');
    assert.match(card.split('</details>')[0].replace(/<[^>]+>/g,''),pattern,title+' in dossier');
  }
}
assert.equal(R.resolve('deaths-due'),'e508');
assert.deepEqual(normal(w.CODEX.techniques), all, 'Display rules must leave source records intact');

const shears = 'Maximum: Shears of Three Fates';
const fate = {techniques:[{id:'e268',catalog:'originals'}],feats:[shears]};
R.migrate(fate);
R.migrate(fate);
assert.deepEqual(normal(fate.retrainFeats),[shears],'Fate should offer one free replacement for a retired purchase');
assert(!w.TECHNIQUE_FEATS.e268.some(f=>f.name===shears));
assert.equal(w.DOSSIER_LEVELS.e268.find(f=>f.title===shears).level,18);
