/* Run with Node from a checkout. No browser, saved character or dependencies required. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const cache=new Map();
function read(file){
  if(!cache.has(file))cache.set(file,fs.readFileSync(path.join(__dirname,'..',file),'utf8').replace(/\r\n/g,'\n'));
  return cache.get(file);
}
const w={}, ctx=vm.createContext({window:w});
for(const name of ['data/library','data/dossier_levels','data/codex','data/codex_inner_circle','data/technique_migrations',
  'data/archive-search','assets/technique-rules','assets/domain-guide']){
  vm.runInContext(read(name+'.js'),ctx,{filename:name+'.js'});
}
const rules=w.RitualTechniques;
rules.registerFigures();
const {create,view,play,panel}=w.RitualDomainGames;
const index=read('domains.html');
const paths=new Map(w.RA_SEARCH_INDEX.filter(x=>x[1]==='Technique').map(x=>[x[0],x[4]]));
const figures=new Map(rules.figures().map(e=>[e.id,e]));
const listed=new Set(),keys=new Set(),updated=new Set(),boards=new Set();
const plain=s=>s.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
function checkLink(from,href){
  const [url,fragment]=href.split('#');
  const target=url?path.posix.join(path.posix.dirname(from),url.split('?')[0]):from;
  if(fragment)assert(read(target).includes('id="'+fragment+'"'),from+' → '+href);
  else read(target);
}
for(const match of index.matchAll(/href="([^"]+)"/g))checkLink('domains.html',match[1]);
for(const match of index.matchAll(/<li class="domain(?: law)?" id="([^"]+)" data-mode="([RECT])"([^>]*)>([\s\S]*?)<\/li>/g)){
  const [,key,type,attributes,row]=match;
  assert(!keys.has(key),'Duplicate '+key);
  keys.add(key);
  const id=key.split('~')[0], file=paths.get(id);
  listed.add(id);
  const [url,anchor]=row.match(/<h2><a href="([^"]+)"/)[1].split('#');
  assert.equal(url,file,key);
  const html=read(file);
  assert(!html.includes('http-equiv="refresh"'),'Alias '+id);
  if(!attributes.includes('data-revised'))continue;
  updated.add(key);
  const cards=[...html.matchAll(/<section class="domain-guide dg-(procedure|event)" data-domain-guide="([^"]+)" id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g)]
    .filter(m=>m[2]===key);
  assert.equal(cards.length,1,'Unique ruling '+key);
  const [,style,,target,content]=cards[0];
  assert.equal(target,anchor,key);
  assert.equal(style,type==='R'?'procedure':'event',key);
  assert(html.includes('assets/domain-guide.css'),key);
  assert(!content.includes('undefined')&&!/see pinnacle below/i.test(content),key);
  const texts=[...content.matchAll(/<p class="rules-line">(.+?)<\/p>/g)].map(m=>plain(m[1]));
  const example=content.match(/<p class="dg-scene"><b>At the table<\/b> (.+?)<\/p>/);
  assert(example&&texts.length>=2,key+' needs steps and an example');
  texts.push('Example. '+plain(example[1]));
  const rulesText=texts.join('\n\n');
  const fig=figures.get(id);
  const source=fig&&fig.revision!==21?[fig.domain]:w.DOSSIER_LEVELS[id];
  const feature=source.find(r=>r?.domain_anchor===target);
  assert(feature&&(feature.rules||feature.text).includes(rulesText),'Dossier / builder mismatch '+key);
  assert(w.RA_SEARCH_INDEX.find(x=>x[0]===id)[6].some(jump=>jump[1]===target),'Search target '+key);
  for(const link of content.matchAll(/href="([^"]+)"/g))checkLink(file,link[1]);
  if(type==='R'){
    assert(html.includes('assets/domain-guide.js')&&content.includes('data-domain-track="'+id+'"'),id);
    assert(row.includes('#domain-tracker"'),id);
    if(html.includes('id="profile"'))assert(html.includes('data-domain-kind="rules"'),id);
    boards.add(id);
  }else{
    assert(!content.includes('data-domain-track'),id);
    assert.match(rulesText,/protect/i,id);
    if(type==='E')assert.match(rulesText,/initiative count 20/i,id);
    if(type==='C')assert.match(rulesText,/continuous sure-hit/i,id);
  }
}
// Look also for mixed level rows, unlabelled unlocks and full-text-only Domains.
const other=new Set(['e020','e022','e047','e049','e100','e244','e268','e269','e271','e272','e274','e545']);
for(const id of paths.keys()){
  const found=figures.get(id)?.domain||(w.DOSSIER_LEVELS[id]||[]).some(l=>
    l.kind==='domain'||l.pinnacle==='domain'||l.domain_anchor||/\bDomain Expansion\b|^Domain\b/i.test(l.title)||
    /^(?:Domain Expansion|Enclosed Domain|Domain action|Domain ·|Open Domain)\b/i.test(l.rules));
  assert.equal(listed.has(id),!!found||other.has(id),'Index coverage '+id);
}
assert.equal(paths.size,358);
assert(keys.has('e562') && index.includes('dossiers/e562.html#l18-1'), 'Vital Link Domain link missing');
assert.equal(listed.size,222);
assert.equal(keys.size,224);
assert.equal(updated.size,59);
assert.equal(new Set([...updated].map(k=>k.split('~')[0])).size,58);
assert.equal(boards.size,15);
assert.equal(w.CODEX.techniques.find(t=>t.canonical_id==='e508').domain.text,
  w.DOSSIER_LEVELS.e508.find(r=>r.domain_anchor).rules.split(' · No Running · ').pop());
for(const [id,base,price]of [['e100',20,8],['e100',8,1],['e153',20,10],['e153',9,1]]){
  assert.equal(rules.opening(id,18,base,30).price,price);
}
assert.equal(rules.opening('e182',18,20,30).radius,90);
for(const id of ['e274','e541'])assert(rules.opening(id,18,20,30).manual);
for(const id of ['e541','e543']){
  const combined=w.DOSSIER_LEVELS[id].find(l=>l.domain_anchor);
  assert.match(combined.rules,/^Passive/);
  if(id==='e541')assert.match(combined.rules,/Pinnacle, Royal Flush/);
}
for(const id of boards){
  const f=create(id,()=>4);
  const before=JSON.stringify(f);
  assert.match(panel(id,f),/button type="button" data-dg=/);
  assert.equal(play(id,f,'invalid'),null);
  assert.equal(JSON.stringify(f),before);
}
function moves(id,f,...steps){
  let ce=0,miracles=0;
  for(let step of steps){
    const [key,...rolls]=step.split(':');
    const result=play(id,f,key,{pool:10,roll:n=>{
      const roll=Number(rolls.shift());
      assert(roll>=1&&roll<=n,id+' '+key+' d'+n);
      return roll;
    }});
    assert(result,id+' illegal move '+key+' after '+f.last);
    assert.equal(rolls.length,0,'Unused roll '+step);
    ce+=result.ce||0;miracles+=result.miracles||0;
  }
  return {ce,miracles};
}
function finish(id,...steps){
  const f=create(id,()=>4);
  moves(id,f,...steps);
  assert(f.done,id+' failed to finish');
  assert.equal(view(id,f).picks.length,0);
  return f;
}
let f=create('e274',()=>10);
assert.equal(play('e274',f,'buy'),null);
assert.equal(moves('e274',f,'lower:10','pass:9').miracles,6);
assert(f.done&&f.a===2);
f=create('e274',()=>10);
assert.equal(moves('e274',f,'lower:17').miracles,3);
assert.equal(play('e274',f,'buy',{pool:0}),null);
assert.equal(moves('e274',f,'buy').miracles,-1);
assert.equal(play('e274',f,'buy'),null);
moves('e274',f,'higher:2');
assert(!f.done&&f.b===2);
assert.equal(play('e274',f,'lower'),null);
moves('e274',f,'buy','last');
assert(f.done);
f=create('e541');
assert.equal(moves('e541',f,'deal:10','redraw:12:12').ce,0);
assert.equal(play('e541',f,'stand'),null);
assert.equal(moves('e541',f,'deal:13','stand:1','deal:10','stand:9').ce,6);
assert(f.done&&f.seats[0].wins===2);
assert.equal(play('e541',f,'stand'),null);
f=finish('e541','add','protected','deal:8','fold','protected','seat','leave','end');
assert.equal(f.seats[1].hands,3);
f=finish('e257','lot:4','bid2','ready','bid2','lot:2','bid1','ready','bid1','lot:3','bid0','ready','bid0','close');
assert.equal(f.receipts[1],'Wall');assert.equal(f.receipts[0],'Passage');
assert.equal(f.tie,1);
finish('e515','false1','ready','inspect','pick1','false2','ready','pick2');
finish('e515','false1','ready','pick0','false1','ready','pick2');
finish('e545','Motion','print','Strike','blank','Casting','print');
finish('e545','blank','Strike','blank');
finish('e121','Grounding','amend','Open Doors','amend');
finish('e121','Grounding','Open Doors','Quiet Fire','end');
finish('e508','up','up','up','add','up','next','down','down','down','next','down');
finish('e100','up','up','up');
finish('e166','up','up','tick','clear','tick','tick','tick');
finish('e182','Resolve','pupil','Mercy','rival','Skill','pupil');
finish('e187','empty','ally','opposition');
finish('ranavalona-i','up','tick','tick','tick');
finish('nzinga','sign','break','gate','tick','truce');
finish('genghis-khan','tick','mid','seal','deliver');
finish('genghis-khan','pass','tick','tick','tick','mid','deliver');
finish('genghis-khan','lost');
finish('roald-amundsen','log','log');
finish('roald-amundsen','tick','tick','tick');
console.log(listed.size+' paths, '+keys.size+' forms, '+updated.size+' revised rules and '+boards.size+' procedure tables verified.');
