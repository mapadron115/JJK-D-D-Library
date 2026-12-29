/* Rebuild the on-demand search data with Node. Run with --install to attach the
   common header to new archive pages and give Field Guide subsections stable links. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
// Windows checkouts can have CRLF even when the committed index uses LF.
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
const write=(f,s)=>{if(!fs.existsSync(path.join(root,f))||read(f)!==s)fs.writeFileSync(path.join(root,f),s)};
const install=process.argv.includes('--install'),verify=process.argv.includes('--check');
const rev='r22';
const refreshedHeaders=new Set(['builder.html','codex.html','domains.html','dossiers/e562.html']);
const w={},ctx=vm.createContext({window:w});
for (const name of ['codex','codex_role_fixups','codex_inner_circle','library','dossier_levels','technique_feats','codex_feats','technique_migrations','bestiary']){
  const f='data/'+name+'.js';vm.runInContext(read(f),ctx,{filename:f});
}
vm.runInContext(read('assets/technique-rules.js'),ctx);
const rules=w.RitualTechniques;rules.registerFigures();
const plain=s=>(s||'').replace(/<[^>]*>/g,' ').replace(/&(amp|quot|nbsp|lt|gt|#39|#x27);/gi,(_,n)=>({amp:'&',quot:'"',nbsp:' ',lt:'<',gt:'>','#39':"'",'#x27':"'"})[n.toLowerCase()]).replace(/\s+/g,' ').trim();
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,63).replace(/-$/,'');
const label=f=>plain(read(f).match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]);
const result=[],byPage=new Map(),keys=new Set(),anchors=new Map();
function add(id,kind,title,detail,url,terms='',jumps){
  assert(id && !keys.has(id),'Repeated key '+id);keys.add(id);
  const [file,anchor]=url.split('#');
  if(!byPage.has(file)&&!anchor)byPage.set(file,id);
  assert(fs.existsSync(path.join(root,file)),file);
  if(anchor){
    if(!anchors.has(file))anchors.set(file,new Set(Array.from(read(file).matchAll(/\bid="([^"]+)"/g),m=>m[1])));
    assert(anchors.get(file).has(anchor),url);
  }
  result.push([id,kind,title,detail,url,terms,...(jumps?.length?[jumps]:[])]);
}
const pages=[
 ['home','Ritual Archive','index.html','Home','Jujutsu Kaisen JJK 5e start'],
 ['builder','Character Builder','builder.html','Sorcerers and character sheets','characters player class sheet build saves rolls ancestry'],
 ['codex','Codex','codex.html','Techniques and figures','compare characters abilities powers'],
 ['guide','Field Guide','rules.html','Rules and reference','shared core rules quick'],
 ['domain-index','Domain index','domains.html','Sure-hits and rules Domains','expansion timing initiative count 20 rules procedures examples practice tables'],
 ['updates','Technique updates','revisions.html','21 batches · 189 reviewed records','changelog revisions latest updates changed renamed migration patches'],
 ['gear','Cursed Tools','codex.html?tab=tools','Equipment catalogue','items relics arsenal weapons'],
 ['spirits','Cursed Spirit Bestiary','bestiary/index.html','Monster stat blocks','monsters encounters cursed spirits'],
 ['manuscripts','Manuscripts','manuscripts.html','Learnable CE applications','cursed energy techniques lessons kings'],
 ['archive-scp','SCP Files','scp/index.html','Special Measures Office','anomalies containment'],
 ['tools','Field Tools','tools/index.html','Calculators and trackers','gm table utilities'],
 ['legacy','Legacy library','legacy-library.html','Original collection browser','older editions'],
 ['credits','Image credits','image-credits.html','Artwork and source links','art credit artists illustration'],
 ['migration','Ten Shadows conversion','dossiers/e290.html','Historical record · e290','old saves convert migrate history']
];
for (const [id,title,url,note,kw] of pages){
 if(url.includes('?')){result.push([id,'Page',title,note,url,kw]);keys.add(id);continue}
 add(id,'Page',title,note,url,kw);
}
const extra={
  'initiative':'combat tracker turns round initiative order roll',
  'maximum-output':'calculator CE energy damage overcharge',
  'missions':'mission grade progression reward',
  'clash':'domain expansion refinement initiative 20 conflict',
  'crafting':'cursed weapon items materials',
  'curse-builder':'spirit monster enemies GM enemy encounter',
  'chaos':'surge instability table dice scarlet hex',
  'vow-forge':'binding vows custom price',
  'vows':'binding vows cards contracts',
  'refinement':'domain expansion training ledger'}
for(const [name,terms]of Object.entries(extra)){
 const file='tools/'+name+'.html';
 add('tool-'+name,'Tool',label(file),'Field Tools',file,terms);
}
for(const dir of ['manuscripts','library'])for(const file of fs.readdirSync(path.join(root,dir)).sort()){
 if(!file.endsWith('.html'))continue;
 const f=dir+'/'+file,t=label(f);
 if(t)add('read-'+file.slice(0,-5),'Reference',t,dir==='library'?'Source guide':'Manuscript',f,file.slice(0,-5).replaceAll('-',' '));
}
const ignore=new Set(['e116']);
const figures=rules.figures();
const domainLinks=new Map();
for(const match of read('domains.html').matchAll(/<li class="domain(?: law)?" id="([^"]+)"[^>]*>[\s\S]*?<h2><a href="([^"]+)">([^<]+)<\/a>/g)){
 const id=match[1].split('~')[0],items=domainLinks.get(id)||[];
 items.push({url:match[2],title:plain(match[3])});
 domainLinks.set(id,items);
}
const aliases=new Map();
for(const f of w.CODEX.techniques.filter(f=>f.canonical_id)){
 const a=aliases.get(f.canonical_id)||[];a.push(f.id,f.figure,f.technique);aliases.set(f.canonical_id,a)
}
const special={e035:'e290 Megumi Fushiguro Mahoraga Nue Gama Toad Rabbit Escape Agito Great Serpent Max Elephant Round Deer Piercing Ox Mourning Tiger Divine Dogs Ten Shadows Technique',e018:'Gojo Satoru six eyes Infinity infinite void',e014:'Yuji Itadori',e031:'Nobara Kugisaki',e027:'Ryomen Sukuna',e026:'Kento Nanami',e009:'Suguru Geto',e004:'Kenjaku',e042:'Guanyin Netero'};
for(const e of [...w.LIBRARY_ENTRIES,...figures]){
 const id=e.id, fig=!!e.technique, tool=['Cursed Tool','Djinn / Metal Vessel','Sacred Treasure'].includes(e.kind)||['e062','e091'].includes(id);
 const kind=tool?'Gear':ignore.has(id)||e.visibility==='npc'?'Reference':'Technique';
 const title=e.technique||e.title,href=fig?'dossiers/'+(e.dossier||'fig-'+id+'.html'):e.href;
 const detail=[fig?e.figure:e.franchise||e.collection,e.role||e.grade].filter(Boolean).join(' · ');
 const features=(w.DOSSIER_LEVELS[id]||[]).map(z=>z.title);
 const feats=(w.TECHNIQUE_FEATS[id]||w.CODEX_FEATS[id]||[]).map(z=>z.name);
 const words=[e.aliases,e.collection,e.source,e.kind,e.tier,e.region,e.culture,e.grade,special[id],...(aliases.get(id)||[])].flat().filter(Boolean);
 const direct=[],seen=new Set();
 if(e.revision===21){
   for(const m of read(href).matchAll(/<div class="card move[^"]*" id="([\w-]+)"><h3>(.*?)<\/h3>/g)){
     const title=plain(m[2]);direct.push([title,m[1]]);seen.add(title)
   }
   for(const f of feats)if(f)direct.push([f,'feats']);
   if(id==='e198')direct.push(['House Where Dawn Was Tested','l18-1'],['False Dawn','l18-1'],
     ['Guard the Light','l18-1'],['False Dawn tracker','false-dawn'],['Run False Dawn','false-dawn']);
 }
 words.push(...features.filter(t=>!seen.has(t)),...(!direct.length?feats:[]));
 for(const item of domainLinks.get(id)||[]){
   const [page,target]=item.url.split('#');
   assert.equal(page,href);
   if(!target){words.push(item.title);continue}
   if(!direct.some(([label])=>label===item.title))direct.push([item.title,target]);
   if(target==='domain-play'||target==='domain-open'){
     const move=read(href).match(new RegExp('id="'+target+'" data-event="([^"]+)"'));
     if(move)direct.push([plain(move[1]),target]);
   }
 }
 add(id,kind,title,detail,href,Array.from(new Set(words.filter(Boolean))).join(' '),direct);
}
for(const b of w.BESTIARY)add(b.id,'Spirit',b.name,[b.grade,b.cr!=null?'CR '+b.cr:''].filter(Boolean).join(' · '),b.href,[b.type,b.traits].join(' '));
let guide=read('rules.html'),chapter='',chapterTitle='',seen=new Set();
const aliasesForRule={
 ce:'ce pool energy reserve dice modifier dc temporary cursed energy spells',
 domains:'domain expansion refinement sure hit clash anti domain barrier burnout',
 rct:'rct reverse cursed technique healing recovery',
 blackflash:'black flash output sparks damage',
 special:'shikigami ten shadows subjugation',
 cheat:'cheat sheet quick reference at a glance'
};
guide=guide.replace(/<section\b[^>]*class="(?:rule-sec|cheat)"[^>]*>|<h([234])([^>]*)>([\s\S]*?)<\/h\1>/g,(whole,h,props,inner)=>{
 if(whole.startsWith('<section')){chapter=whole.match(/\bid="([^"]+)"/)?.[1]||'';chapterTitle='';return whole}
 if(!chapter)return whole;
 const t=plain(inner);
 if(h==='2'&&!chapterTitle){chapterTitle=t;return whole}
 if(!chapterTitle)return whole;
 if(props.includes('id='))return whole;
 let base=chapter+'-'+slug(t),key=base,i=2;
 while(seen.has(key))key=base+'-'+i++;
 seen.add(key);return '<h'+h+props+' id="'+key+'">'+inner+'</h'+h+'>';
});
if(install)write('rules.html',guide);
else assert.equal(guide,read('rules.html'),'Run with --install to link new guide headings');
for(const m of guide.matchAll(/<section\b[^>]*class="(?:rule-sec|cheat)"[^>]*>[\s\S]*?<\/section>/g)){
 const sec=m[0],id=sec.match(/\bid="([^"]+)"/)[1],title=plain(sec.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1])||'Quick reference';
 const kw=aliasesForRule[id]||'';
 add('rule-'+id,'Rule',title,'Field Guide','rules.html#'+id,kw);
 for(const h of sec.matchAll(/<h[34][^>]* id="([^"]+)"[^>]*>([\s\S]*?)<\/h[34]>/g)){
  add('rule-'+h[1],'Rule',plain(h[2]),title,'rules.html#'+h[1],id);
 }
}
const script='/* Generated by tools/build_archive.cjs. Loaded only when needed. */\nwindow.RA_SEARCH_INDEX='+JSON.stringify(result)+';\n';
if(verify)assert.equal(read('data/archive-search.js'),script,'Stale archive index');
else write('data/archive-search.js',script);
let count=0;
for(const dir of ['','tools','library','bestiary','dossiers','manuscripts','scp']){
 for(const file of fs.readdirSync(path.join(root,dir)).sort()){
  if(!file.endsWith('.html'))continue;
  const f=(dir?dir+'/':'')+file,html=read(f),base=dir?'../':'';
  if(!/<header class="(?:bar|topbar)\b/.test(html))continue;
  const key=byPage.get(f)||'',code='<link rel="stylesheet" href="'+base+'assets/archive.css?v='+rev+'"><script defer src="'+base+'assets/archive.js?v='+(refreshedHeaders.has(f)?'r22vl2':rev)+'" data-key="'+key+'"></script>';
  assert(key||dir==='dossiers','Missing archive key for '+f);
  const clean=html.replace(/(assets\/(?:codex|technique|builder-techniques|app)\.(?:js|css))\?v=[^"]+"/g,(_,asset)=>asset+'?v='+(asset==='assets/codex.js'?'r22lists19':rev)+'"').replace(/<link rel="stylesheet" href="(?:\.\.\/)?assets\/archive\.css\?v=[^"]+"><script defer src="[^"]+assets\/archive\.js\?v=[^"]+" data-key="[^"]*"><\/script>/,'').replace(code,'');
  const built=clean.replace('</head>',code+'</head>');
  if(install)write(f,built);
  if(verify)assert(built===html && html.includes(code),'Missing header in '+f);
  count++;
 }
}
console.log(count+' pages, '+result.length+' search entries, '+Buffer.byteLength(script)+' bytes. '+JSON.stringify(result.reduce((n,v)=>{n[v[1]]=(n[v[1]]||0)+1;return n},{})));
