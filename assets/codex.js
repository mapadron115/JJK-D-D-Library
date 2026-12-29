/* Ritual Archive — Technique Codex (FM-RA-01)
 * Reads window.CODEX from data/codex.js. No frameworks, no network calls.
 * Pure helpers (esc, md, matches, groupByLevel, renderers) are DOM-free so
 * they can be smoke-tested in node; the DOM wiring at the bottom only runs
 * when `document` exists. */
(function () {
'use strict';

var CODEX = (typeof window !== 'undefined' && window.CODEX) || { techniques: [] };
var TECHS = Array.isArray(CODEX.techniques) ? CODEX.techniques.filter(function (e) { return !e.canonical_id; }) : [];
const lists=typeof window!=='undefined' && window.RARuleLists;
function techniqueBody(text){
  const markup=md(text);
  return lists?lists.rich(markup):markup;
}
var rules21 = typeof window !== 'undefined' && window.RitualTechniques;
if (rules21) { rules21.registerFigures(); TECHS = rules21.figures(); }
function featChoices(id) {
  if (typeof window === 'undefined') return [];
  return (window.TECHNIQUE_FEATS || {})[id] || (window.CODEX_FEATS || {})[id] || [];
}
function fold(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[‘’'ʼ]/g,'').replace(/[-–—]/g,' ');
}
function featWords(id) {
  return featChoices(id).map(function (f) {return [f.name,f.prereq,f.text].join(' ');}).join(' ');
}
function inlineFeats(e) {
  if (e.revision !== 21) return '';
  var list = featChoices(e.id);
  if (!list.length) return '';
  return '<section class="lvl"><div class="lvl-head"><span class="lvl-chip">OPTIONAL FEATS</span></div>' +
    list.map(function (f) {
      return '<div class="feat"><h4>'+esc(f.name)+'</h4><div class="cost">'+
        esc(['Level '+(f.level || 1), f.prereq && !/^Prerequisite: level \d+$/i.test(f.prereq) ? f.prereq : ''].filter(Boolean).join(' · '))+
        '</div><div class="feat-text">'+((e.id!=='e562' && lists && lists.format(f.text)?.outerHTML)||esc(f.text))+'</div></div>';
    }).join('') + '</section>';
}
function revisionLinks(e,href) {
  var file=String(e.img || '');
  var art=/^source-[\w-]+\.(jpg|jpeg|png|webp)$/i.test(file) ?
    '<a class="clean-art" href="image-credits.html#art-'+esc(e.id)+'" aria-label="Artwork credit for '+esc(e.title || e.technique)+'">'+
    '<img loading="lazy" alt="" src="'+esc(IMG_BASE+file)+'"></a>' : '';
  if(e.revision!==21 && !art && !playerOption(e))return '';
  var tools = e.revision === 21 ? '<a href="'+esc(href)+'#play">Table tools</a>' : '';
  var moves = (typeof window !== 'undefined' && window.DOSSIER_LEVELS && window.DOSSIER_LEVELS[e.id]) || (e.domain ? [e.domain] : []);
  moves.filter(function(m){ return m.domain_anchor; }).forEach(function(m){
    tools+='<a href="'+esc(href)+'#'+esc(m.domain_anchor)+'">'+(m.domain_anchor==='domain-open'?'Open Domain':'Domain rules')+'</a>';
  });
  return '<div class="revised-links">' +art+'<div><a href="'+esc(href)+'">'+(e.revision === 21 ? 'Full rules &amp; examples' : 'Full rules')+'</a>'+
    tools+(playerOption(e)?'<a href="builder.html?technique='+encodeURIComponent(e.id)+'">Open in builder →</a>':'')+
    (e.id === 'e035' ? '<a href="dossiers/e290.html">Convert an older character</a>' : '') +
    '</div></div>';
}
function libraryBody(e) {
  var href=libDossierHref(e);
  return revisionLinks(e,href)+renderLibLevels(e.id)+inlineFeats(e)+
    '<a class="dossier-cta" href="'+esc(href)+'">Full dossier record →</a>';
}
function itemBody(item, render) {
  return typeof document === 'undefined' || openIds.has('entry-'+item.id) ? render(item) : '';
}


/* Original techniques: the library dossiers (window.LIBRARY_ENTRIES). */
var LIBS = (typeof window !== 'undefined' && Array.isArray(window.LIBRARY_ENTRIES))
  ? window.LIBRARY_ENTRIES : [];

/* Cursed tools are gear, not techniques — the arsenal, sacred treasures, Djinn metal
   vessels, and the Djinn system primer live on their own tab. */
function isToolEntry(e) {
  var k = (e && e.kind) || '';
  return k === 'Cursed Tool' || k === 'Djinn / Metal Vessel' || k === 'Sacred Treasure'
    || (e && (e.id === 'e062' || e.id === 'e091'));
}
var N_TECH_LIBS = LIBS.filter(function (e) { return !isToolEntry(e) && e.kind !== 'Cursed Spirit'; }).length;
var N_TOOLS = LIBS.filter(isToolEntry).length;

/* Cursed spirits of the bestiary — full monster stat blocks on bestiary/.
   They live on their own tab, like the tools. */
var BEASTS = (typeof window !== 'undefined' && Array.isArray(window.BESTIARY))
  ? window.BESTIARY.slice() : [];

var TIER_ORDER = { 'I': 0, 'II': 1, 'III': 2, 'IV': 3, 'V': 4, 'X': 5 };
var DETAIL_LABEL = { full: 'FULL PROGRESSION', summary: 'DOSSIER SUMMARY', bespoke: 'BESPOKE RECORD' };

/* Edition-aware dossier base: dossiers/ lives beside assets/ at the site root.
   Derived from this script's own URL so pages served from a subdirectory,
   illustrated/) resolve dossier links correctly. Root behavior unchanged. */
/* Edition-aware dossier base: dossiers/ lives beside assets/ at the site root.
   Derived from this script's own URL so pages served from a subdirectory,
   illustrated/) resolve dossier links correctly. Root behavior unchanged. */
var DOSSIER_BASE = (function () {
  try {
    var src = (document.currentScript && document.currentScript.src) || '';
    var m = src.match(/^(.*)\/assets\/codex\.js(\?.*)?$/);
    if (m) return m[1] + '/dossiers/';
  } catch (e) {}
  return 'dossiers/';
})();

/* Edition-aware image base: assets/img/ lives beside assets/ at the site root.
   Derived from this script's own URL so subdirectory editions resolve
   per-technique card art correctly. Root behavior unchanged. */
var IMG_BASE = (function () {
  try {
    var src = (document.currentScript && document.currentScript.src) || '';
    var m = src.match(/^(.*)\/assets\/codex\.js(\?.*)?$/);
    if (m) return m[1] + '/assets/img/';
  } catch (e) {}
  return 'assets/img/';
})();

/* Per-technique card art. Data entries may carry an "img" filename (imagery
   wiring only — never text). The filename is whitelisted to plain image names
   so data can never inject paths or markup. Cards without img fall back to the
   edition's nth-child cycling art via CSS. */
function cardImg(e) {
  var f = e && e.img;
  if (typeof f === 'string' && /^[A-Za-z0-9][\w\-.]*\.(jpg|jpeg|png|webp)$/i.test(f)) {
    return { attr: ' data-img="1"'+(/^source-/.test(f)?' data-source="1"':''), css: "--card-img:url('" + IMG_BASE + f + "')" };
  }
  return { attr: '', css: '' };
}

/* ── text helpers ─────────────────────────────── */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* Minimal markdown: **bold**, *italic*, "- " bullets, blank-line paragraphs.
 * HTML is escaped first so data can never inject markup. */
function md(src) {
  if (!src) return '';
  function inline(s) {
    s = esc(s);
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\n]+?)\*/g, '$1<em>$2</em>');
    return s;
  }
  var lines = String(src).split(/\r?\n/), html = '', inList = false, para = [];
  function flushPara() {
    if (para.length) { html += '<p>' + para.map(inline).join(' ') + '</p>'; para = []; }
  }
  for (var i = 0; i < lines.length; i++) {
    var ln = lines[i];
    if (/^\s*-\s+/.test(ln)) {
      flushPara();
      if (!inList) { html += '<ul>'; inList = true; }
      html += '<li>' + inline(ln.replace(/^\s*-\s+/, '')) + '</li>';
    } else if (/^\s*$/.test(ln)) {
      if (inList) { html += '</ul>'; inList = false; }
      flushPara();
    } else {
      para.push(ln.trim());
    }
  }
  if (inList) html += '</ul>';
  flushPara();
  return html;
}

/* ── search / filter ──────────────────────────── */
/* DreamWorks figures have stable IDs but no named module, and some lack culture. */
function figureCollection(t) {
  if (/^dreamworks-/.test(t.id || '')) return 'DreamWorks';
  return t.module && isNaN(+t.module) ? t.module : '';
}

function haystack(t) {
  var bits = [t.id, t.aliases, featWords(t.id), t.figure, t.technique, t.title, t.role, t.region, t.era, t.culture, figureCollection(t),
    t.concept, t.ce_ability, t.primary_verb];
  (t.features || []).forEach(function (f) { bits.push(f.name, f.cost_line, f.text); });
  ['maximum', 'domain', 'l20'].forEach(function (k) {
    var r = t[k];
    if (r) bits.push(r.name, r.cost_line, r.text);
  });
  if (t.summary_text) bits.push(t.summary_text);
  return fold(bits.filter(Boolean).join(' '));
}

function matches(t, st) {
  if (st.tab !== 'tech') return false;
  if (st.origin === 'originals') return false;
  if (st.collection && figureCollection(t) !== st.collection) return false;
  if (st.tier && (t.tier || '') !== st.tier) return false;
  if (st.role && roleBuckets(t.role).indexOf(st.role) < 0) return false;
  if (st.region && (t.region || '') !== st.region) return false;
  if (st.culture && (t.culture || '') !== st.culture) return false;
  if (st.detail && (t.detail || '') !== st.detail) return false;
  if (st.q) {
    var q = fold(st.q);
    var searchable = haystack(t);
    var hit = q.split(/\s+/).every(function (w) { return searchable.indexOf(w) !== -1; });
    if (!hit) return false;
  }
  return true;
}

/* ── original techniques (library dossiers) ─── */
function libHaystack(e) {
  var bits = [e.id, featWords(e.id), e.title, e.collection, e.summary, e.kind, e.tier, e.grade, e.role, e.source, e.aliases];
  /* include extracted progression text so feature names/rules are searchable */
  var lv = (typeof window !== 'undefined' && window.DOSSIER_LEVELS && window.DOSSIER_LEVELS[e.id]) || [];
  lv.forEach(function (l) { bits.push(l.title, l.rules); });
  return fold(bits.filter(Boolean).join(' '));
}

function matchesLib(e, st) {
  /* Techniques tab hides tools; Cursed Tools tab shows only tools; the
     Bestiary tab shows no library entries at all. */
  if (st.tab !== 'tech' && st.tab !== 'tools') return false;
  if (st.tab === 'tools' ? !isToolEntry(e) : isToolEntry(e)) return false;
  /* Cursed spirits live on the Bestiary tab, never the technique/tool tabs. */
  if ((e.kind || '') === 'Cursed Spirit') return false;
  if (st.origin === 'figures') return false;
  /* Figure-only filters (region, culture, record type): original techniques
     carry none of that data, so any active figure-only filter excludes them —
     the filter actually filters instead of dumping every original below the
     matching figures. Tier and role now exist on originals too, so those two
     filter them normally. */
  if (st.region || st.culture || st.detail) return false;
  if (st.tier && tierNumeral(e) !== st.tier) return false;
  if (st.role && roleBuckets(e.role || '').indexOf(st.role) < 0) return false;
  if (st.collection && (e.collection || '') !== st.collection) return false;
  if (st.q) {
    var q = fold(st.q);
    var searchable = libHaystack(e);
    var hit = q.split(/\s+/).every(function (w) { return searchable.indexOf(w) !== -1; });
    if (!hit) return false;
  }
  return true;
}

/* ── cursed spirits (bestiary) ────────────────── */
function beastHaystack(b) {
  var bits = [b.id, b.name, b.type, b.grade, b.summary, b.traits,
    (b.cr != null ? 'cr ' + b.cr : ''), 'cursed spirit'];
  return bits.filter(Boolean).join(' ').toLowerCase();
}
/* Only the search box applies on the Bestiary tab — the technique-only
   filters are hidden there (data-tabonly="tech"). */
function matchesBeast(b, st) {
  if (st.q) {
    var q = st.q.toLowerCase();
    var hit = q.split(/\s+/).every(function (w) { return beastHaystack(b).indexOf(w) !== -1; });
    if (!hit) return false;
  }
  return true;
}

/* Tier numeral for the stamp on original-library cards. Newer entries carry
   "Tier IV · Special Grade" style tiers; legacy entries fall back to a
   grade/rank mapping (Special Grade≈IV, Calamity≈V, Grade 1≈III, Grade 2≈II,
   Grade 3–4≈I). Entries with no mappable tier get no stamp. */
var GRADE_TIER_FALLBACK = {
  'Special Grade': 'IV', 'Calamity': 'V',
  'Grade 1': 'III', 'Grade 2': 'II', 'Grade 3': 'I', 'Grade 4': 'I',
  'Rank S': 'IV', 'Rank A': 'III', 'Rank B': 'II',
  /* Cursed tools carry tool-scale labels ("Tool Grade 1" ...): same numerals. */
  'Tool Special Grade': 'IV', 'Tool Grade 1': 'III', 'Tool Grade 2': 'II',
  'Tool Grade 3': 'I', 'Tool Grade 4': 'I'
};
function tierNumeral(e) {
  var m = /Tier ([IVX]+)/.exec((e && e.tier) || '');
  if (m) return m[1];
  var t = (e && e.tier) || '';
  if (GRADE_TIER_FALLBACK[t]) return GRADE_TIER_FALLBACK[t];
  return GRADE_TIER_FALLBACK[(e && e.grade) || ''] || '';
}

/* ── library technique entries: inline expandable progression (Ritual Archive
   aesthetic) instead of a bare dossier link. Non-technique library entries
   (tools, spirits, primers) keep the link card via renderLibCard. ── */
function renderLibLevels(id) {
  var levels = (typeof window !== 'undefined' && window.DOSSIER_LEVELS && window.DOSSIER_LEVELS[id]) || [];
  if (!levels.length) return '';
  return levels.map(function (l) {
    var vital = id==='e562' && typeof window!=='undefined' && window.vitalLinkLayout?.(l.level,l.rules);
    var grouped=id!=='e562' && lists && lists.format(l.rules);
    var label = l.level > 0 ? 'LEVEL ' + l.level : 'FEATURE';
    return '<section class="lvl"><div class="lvl-head"><span class="lvl-chip">' + esc(label) + '</span>' +
      (l.title ? ' <span class="lvl-title">' + esc(l.title) + '</span>' : '') + '</div>' +
      (l.rules ? '<div class="feat"><div class="feat-text">' + (vital?vital.outerHTML:grouped?grouped.outerHTML:l.domain_anchor?'<p>'+esc(l.rules).replace(/\n\n/g,'</p><p>')+'</p>':esc(l.rules)) + '</div></div>' : '') +
      '</section>';
  }).join('');
}
function libDossierHref(e) {
  var raw = e.href || ((e.id || '') + '.html');
  return (/^dossiers\//.test(raw) && typeof DOSSIER_BASE === 'string') ? DOSSIER_BASE + raw.slice(9) : raw;
}
/* A consistent closed row for every kind of record. The full rules are built
   only for open rows. Existing dossier and #entry- links remain valid. */
const keyOf=e=>e.technique||e.title||e.name||e.id;
const playerOption=e=>e.visibility!=='npc' && e.id!=='e116' && !isToolEntry(e) && !e.name;
const destination=e=>e.technique?DOSSIER_BASE+(e.dossier||'fig-'+e.id+'.html'):e.name?e.href:libDossierHref(e);
function thumb(e){
  const name=(e.img||'').replace(/^assets\/img\//,'');
  return /^[\w-]+\.(?:jpe?g|png|webp)$/i.test(name)?'<img loading="lazy" class="cx-thumb" width="132" height="96" decoding="async" alt="" src="'+esc(IMG_BASE+name)+'">':'';
}
function renderItem(e,kind,expandable) {
  const ra=typeof window!=='undefined'?window.RitualArchive:null;
  const id='entry-'+e.id,open=openIds.has(id),title=keyOf(e);
  const badge=kind==='spirit'?[e.grade,e.cr!=null?'CR '+e.cr:'']:[tierNumeral(e)?'Tier '+tierNumeral(e):e.grade,e.role];
  if(e.visibility==='npc')badge.push('NPC only');
  if(e.id==='e116')badge.push('Primer');
  const byline=kind==='figure'?[e.figure,e.region]:kind==='spirit'?['Cursed spirit',e.type]:[e.franchise||e.collection,e.franchise&&e.franchise!==e.collection?e.collection:''];
  const url=esc(destination(e));
  const sub=kind==='figure'?e.concept:e.summary;
  const key=esc(e.id);
  const art=thumb(e);
  const start=expandable?'<button class="cx-head" type="button" data-toggle="'+esc(id)+'" aria-expanded="'+open+'" aria-controls="body-'+key+'">':'<a class="cx-head" href="'+url+'">';
  const end=expandable?'<span class="chev" aria-hidden="true">'+(open?'−':'＋')+'</span></button>':'<span class="chev" aria-hidden="true">↗</span></a>';
  const inside=expandable?'<div id="body-'+key+'" class="entry-body"'+(open?'':' hidden')+'>'+itemBody(e,kind==='figure'?renderBody:libraryBody)+'</div>':'';
  return '<article class="entry cx-entry'+(open?' open':'')+(art?' has-thumb':'')+'" id="'+esc(id)+'">'+start+art+
    '<span class="cx-summary"><span class="cx-by">'+esc(byline.filter(Boolean).join(' · '))+'</span>'+
    '<span class="cx-name">'+esc(title)+'</span>'+
    '<span class="cx-chips">'+badge.filter(Boolean).map(b=>'<span>'+esc(b)+'</span>').join('')+
    (e.revision===21?'<span class="cx-current">Updated</span>':'')+'</span></span>'+end+
    (sub?'<p class="cx-text">'+esc(sub)+'</p>':'')+
    '<div class="cx-actions">'+(ra?ra.saveButton(e.id):'')+
    (kind!=='spirit'&&playerOption(e)?'<button type="button" data-cmp="'+key+'" aria-pressed="false">'+(ra?ra.icon('columns-2',16):'')+'Compare</button>':'')+
    '<a href="'+url+'">'+(kind==='spirit'?'Stat block':'Dossier')+' ↗</a></div>'+inside+'</article>';
}
function renderLibEntry(e){return renderItem(e,'library',true)}
function renderLibCard(e){return renderItem(e,'library',false)}
function renderEntry(t){return renderItem(t,'figure',true)}
function renderBeastCard(b){return renderItem(b,'spirit',false)}


/* ── progression grouping ────────────────────── */
function groupByLevel(features) {
  var groups = [], seen = {};
  (features || []).forEach(function (f) {
    var lv = (f && typeof f.level === 'number') ? f.level : null;
    var key = lv === null ? 'u' : 'l' + lv;
    if (!seen[key]) { seen[key] = { level: lv, feats: [] }; groups.push(seen[key]); }
    seen[key].feats.push(f);
  });
  groups.sort(function (a, b) {
    if (a.level === null) return 1;
    if (b.level === null) return -1;
    return a.level - b.level;
  });
  return groups;
}

/* ── renderers (return HTML strings) ──────────── */
function renderFeature(f) {
  f = f || {};
  var kind = f.kind === 'simple_domain'
    ? '<span class="kind-tag">Simple Domain</span>' : '';
  return '<div class="feat">' +
    '<div class="feat-head"><h5>' + esc(f.name || 'Unnamed feature') + '</h5>' + kind + '</div>' +
    (f.cost_line ? '<div class="cost">' + esc(f.cost_line) + '</div>' : '') +
    '<div class="feat-text">' + techniqueBody(f.text) + '</div>' +
    '</div>';
}

function renderLevelGroups(features) {
  var groups = groupByLevel(features);
  if (!groups.length) return '';
  return groups.map(function (g) {
    var label = g.level === null ? 'UNLEVELED' : 'LEVEL ' + g.level;
    return '<section class="lvl"><div class="lvl-head"><span class="lvl-chip">' + label + '</span></div>' +
      g.feats.map(renderFeature).join('') + '</section>';
  }).join('');
}

function renderCallout(kind, kicker, rec) {
  rec = rec || {};
  var head = '<div class="callout-head"><span class="callout-kicker">' + esc(kicker) + '</span>' +
    '<h4>' + esc(rec.name || kicker) + '</h4></div>';
  var body = (rec.cost_line ? '<div class="cost">' + esc(rec.cost_line) + '</div>' : '') +
    '<div class="body">' + techniqueBody(rec.text) + '</div>';
  return '<section class="callout callout-' + kind + '">' + head + body + '</section>';
}

function renderDomain(d) {
  d = d || {};
  var prov = '<p class="prov-note">Canon: figure Domains are Specific Domains — their sure-hits and effects are their own, while activation, CE cost, size, clash points, duration and Burnout come from refinement (Field Guide §IV).</p>';
  var head = '<div class="callout-head"><span class="callout-kicker">Domain Expansion</span>' +
    '<h4>' + esc(d.name || 'Domain Expansion') + '</h4></div>';
  var body = (d.cost_line ? '<div class="cost">' + esc(d.cost_line) + '</div>' : '') +
    '<div class="body">' + techniqueBody(d.text) + '</div>';
  return '<section class="callout callout-domain">' + head + prov + body + '</section>';
}

function renderBody(t) {
  var out = '';
  var stats = [];
  if (t.ce_ability) stats.push('CE ability <b>' + esc(t.ce_ability) + '</b>');
  if (t.primary_verb) stats.push('Primary verb <b>' + esc(t.primary_verb) + '</b>');
  if (t.tier) stats.push('Tier <b>' + esc(t.tier) + '</b>');
  if (stats.length) out += '<div class="entry-statline"><span>' + stats.join('</span><span>') + '</span></div>';


  if (t.revision !== 21 && playerOption(t)) out+=revisionLinks(t,destination(t));
  if (t.revision === 21) {
    out += revisionLinks(t, DOSSIER_BASE+(t.dossier || 'fig-'+t.id+'.html'));
    out += renderLibLevels(t.id)+inlineFeats(t);
  } else {
  if (t.detail === 'summary') {
    out += '<div class="summary-body">' + md(t.summary_text) + '</div>';
  } else {
    var feats = t.features || [];
    if (!feats.length && !t.maximum && !t.domain && !t.l20) {
      out += '<div class="summary-body"><p><em>Bespoke record — no leveled features extracted. Consult the lore bible module for the full text.</em></p></div>';
    } else {
      out += renderLevelGroups(feats);
    }
  }
  if (t.maximum) out += renderCallout('maximum', 'Maximum Technique', t.maximum);
  if (t.domain) out += renderDomain(t.domain);
  if (t.l20) out += renderCallout('l20', 'Level 20 · Capstone', t.l20);
  }
  /* Full dossier record sits after the inline progression — the dropdown is the
     primary presentation, the standalone page is the complete record. */
  if (t.id) {
    var dossierFile = t.dossier ? t.dossier : 'fig-' + esc(t.id) + '.html';
    out += '<a class="dossier-cta fig-dossier-link" href="' + DOSSIER_BASE +
      dossierFile + '">Full dossier record →</a>';
  }
  return out;
}

/* ── state + filter dropdowns ─────────────────── */
var openIds = new Set();
var state = { q: '', tier: '', role: '', region: '', culture: '', detail: '',
  origin: 'all', collection: '', tab: 'tech' };

/* Canonical six combat roles — the same buckets the builder's technique picker uses.
 * Free-text figure roles (60+ distinct strings) map into these; the dropdown
 * offers only the six, and filtering matches by bucket. */
var ROLE_ORDER=['Striker','Tank','Controller','Blaster','Support','Utility'];
var ROLE_PATTERNS=[
  ['Striker',/striker|duelist/i],
  ['Tank',/tank|brute|grappl|defen[cs]e|defender/i],
  ['Controller',/controll|debuff|denial|snare|edict|fear|geometry|encirclement/i],
  ['Blaster',/\bblaster\b|\bcaster\b/i],
  ['Support',/support|buffer|liberator|morale/i],
  ['Utility',/utility|exploration|mobility|infiltrat|escape|divination/i]
];
var ROLE_OVERRIDES={'redistribution / inversion':['Controller']};
function roleBuckets(role){
  if(!role) return [];
  if(ROLE_OVERRIDES[role]) return ROLE_OVERRIDES[role];
  var out=[];
  ROLE_PATTERNS.forEach(function(p){ if(p[1].test(role)) out.push(p[0]); });
  return out;
}
function uniqSorted(vals, cmp) {
  var seen = {}, out = [];
  vals.forEach(function (v) { if (v && !seen[v]) { seen[v] = 1; out.push(v); } });
  out.sort(cmp || function (a, b) { return a.localeCompare(b); });
  return out;
}

function fillSelect(el, options, allLabel) {
  el.innerHTML = '<option value="">' + esc(allLabel) + '</option>' +
    options.map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join('');
}

/* expose for node smoke tests */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { esc: esc, md: md, haystack: haystack, matches: matches,
    libHaystack: libHaystack, matchesLib: matchesLib,
    beastHaystack: beastHaystack, matchesBeast: matchesBeast,
    groupByLevel: groupByLevel, renderEntry: renderEntry, renderBody: renderBody,
    renderDomain: renderDomain, renderLibCard: renderLibCard, renderLibEntry: renderLibEntry,
    renderBeastCard: renderBeastCard,
    TECHS: TECHS, LIBS: LIBS, BEASTS: BEASTS };
}

/* Catalogue navigation keeps the filter state in a shareable URL. */
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded',init);
function init(){
  const ra=window.RitualArchive;
  const $=id=>document.getElementById(id);
  const grid=$('entries'),q=$('q'),filters=$('filterBox');
  const defaults={q:'',tier:'',role:'',region:'',culture:'',detail:'',origin:'all',collection:'',tab:'tech',view:'',sort:'',saved:'',grade:'',cr:''};
  const fields={origin:'fOrigin',tier:'fTier',role:'fRole',region:'fRegion',culture:'fCulture',detail:'fDetail',collection:'fCollection',view:'fView',grade:'fGrade',cr:'fCr'};
  const names={origin:'Origin',tier:'Tier',role:'Role',region:'Region',culture:'Culture',detail:'Record',collection:'Collection',view:'View',grade:'Grade',cr:'CR',saved:'Saved'};
  const all=[...TECHS,...LIBS,...BEASTS],byId=new Map(all.map(e=>[e.id,e]));
  const beasts=new Set(BEASTS),figures=new Set(TECHS);
  const tabs=Array.from(document.querySelectorAll('.cx-tabs [data-tab]'));
  const startingTab=e=>beasts.has(e)?'bestiary':isToolEntry(e)?'tools':'tech';
  const media=window.matchMedia('(max-width: 820px)');

  const order=(a,b)=>(TIER_ORDER[a]??99)-(TIER_ORDER[b]??99);
  let picked=[],knownTab='',filterOpen=false;
  const extraNames={e018:'Satoru Gojo',e014:'Yuji Itadori',e031:'Nobara Kugisaki',e027:'Ryomen Sukuna',e035:'Megumi Fushiguro e290',e026:'Kento Nanami'};
  // Full text is folded once per record, then reused on each keypress.
  const words=new Map();
  function textOf(e){
    if(!words.has(e)){
      const raw=figures.has(e)?haystack(e):beasts.has(e)?beastHaystack(e):libHaystack(e);
      words.set(e,fold([raw,e.franchise,extraNames[e.id]].join(' ')));
    }
    return words.get(e);
  }
  const ids=(items,field)=>uniqSorted(items.map(e=>e[field]));
  $('statTotal').textContent=TECHS.length+N_TECH_LIBS;
  $('statTools').textContent=N_TOOLS;
  $('statSpirits').textContent=BEASTS.length;
  fillSelect($('fRole'),ROLE_ORDER.slice(),'All roles');
  fillSelect($('fRegion'),ids(TECHS,'region'),'All regions');
  fillSelect($('fCulture'),ids(TECHS,'culture'),'All cultures');
  fillSelect($('fGrade'),ids(BEASTS,'grade'),'All grades');
  fillSelect($('fCr'),[...new Set(BEASTS.map(e=>e.cr).filter(v=>v!=null))].sort((a,b)=>a-b),'Any CR');
  $('fCr').add(new Option('Unlisted','none'));
  function setOptions(){
    if(knownTab!==state.tab){
      const entries=all.filter(e=>startingTab(e)===state.tab);
      fillSelect($('fTier'),uniqSorted(entries.map(tierNumeral),order),'All tiers');
      fillSelect($('fCollection'),uniqSorted(entries.map(e=>figures.has(e)?figureCollection(e):e.collection)),'All collections');
      $('sortOrder').options[2].textContent=state.tab==='bestiary'?'CR ↓':'Tier ↓';
      $('sortOrder').options[3].textContent=state.tab==='bestiary'?'CR ↑':'Tier ↑';
      knownTab=state.tab;
    }
    tabs.forEach(t=>{
      const on=t.dataset.tab===state.tab;
      t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1;
    });
    grid.setAttribute('aria-labelledby','tab-'+state.tab);
    filters.querySelectorAll('[data-tabs]').forEach(el=>{
      el.hidden=!el.dataset.tabs.split(' ').includes(state.tab);
    });
    const fig=$('figureMore');
    if(state.origin==='originals')fig.hidden=true;
    if(state.region||state.detail||state.culture)fig.open=true;
    for(const [k,id]of Object.entries(fields)){
      const el=$(id);
      if(el.closest('[hidden][data-tabs]')||!Array.from(el.options).some(o=>o.value===state[k]))state[k]=defaults[k];
      el.value=state[k];
    }
    $('sortOrder').value=state.sort;
    $('savedOnly').setAttribute('aria-pressed',String(!!state.saved));
    q.placeholder=state.tab==='bestiary'?'Search spirits and traits…':state.tab==='tools'?'Search cursed tools and gear…':'Search by name, feature, feat or rule…';
    visibility();
  }
  function visibility(){
    filters.hidden=media.matches&&!filterOpen;
    $('showFilters').setAttribute('aria-expanded',String(!filters.hidden));
  }
  media.addEventListener('change',visibility);
  function urlFor(hash=''){
    const url=new URL(location.href);
    url.hash=hash;
    for(const [key,def]of Object.entries(defaults)){
      if(state[key]===def)url.searchParams.delete(key);
      else url.searchParams.set(key,state[key]);
    }
    return url;
  }
  function write(hash=''){
    try{history.replaceState(history.state,'',urlFor(hash))}catch{}
  }
  function tags(){
    const active=Object.keys(names).filter(k=>state[k]!==defaults[k]);
    $('filterCount').textContent=active.filter(k=>k!=='saved').length||'';
    $('cx-tags').innerHTML=active.map(k=>{
      const value=k==='saved'?'Saved':$(fields[k]).selectedOptions[0]?.textContent||state[k];
      const word=['cr','tier'].includes(k)?names[k]+' '+value:value;
      return '<button type="button" data-clear="'+k+'" aria-label="Remove '+esc(word)+'">'+esc(word)+' <span aria-hidden="true">×</span></button>';
    }).join('');
  }
  function compareBar(){
    const el=$('compareBar');el.hidden=!picked.length;
    document.body.classList.toggle('cx-picking',!!picked.length);
    for(const btn of grid.querySelectorAll('[data-cmp]')){
      const on=picked.includes(btn.dataset.cmp);
      btn.setAttribute('aria-pressed',String(on));
      btn.title=on?'Remove from comparison':'Compare up to three techniques';
    }
    el.querySelector('.cx-compare-names').textContent=picked.map(id=>keyOf(byId.get(id))).join('  ·  ');
    el.querySelector('.cx-compare-count').textContent=picked.length+' / 3';
    $('compareNow').disabled=picked.length<2;
    $('compareNow').textContent=picked.length<2?'Pick one more':'Compare';
  }
  function score(e,term){
    const title=fold(keyOf(e)),source=fold(e.figure||'');
    return e.id===term||source===term||title===term?0:title.startsWith(term)||source.startsWith(term)?1:title.includes(term)||source.includes(term)?2:3;
  }
  function render(hash='',persist=true){
    const text=fold(state.q),terms=text?text.split(/\s+/):[];
    const filtered={...state,q:''};
    let found=all.filter(e=>{
      if(startingTab(e)!==state.tab)return false;
      if(state.saved&&!ra?.pinned(e.id))return false;
      if(state.view==='playable'&&!playerOption(e))return false;
      if(state.view==='revised'&&e.revision!==21)return false;
      if(beasts.has(e)){
        if(state.grade&&state.grade!==e.grade)return false;
        if(state.cr&&(state.cr==='none'?e.cr!=null:String(e.cr)!==state.cr))return false;
      }else if(!(figures.has(e)?matches(e,filtered):matchesLib(e,filtered)))return false;
      return !terms.length||terms.every(token=>textOf(e).includes(token));
    });
    if(state.sort==='az')found.sort((a,b)=>keyOf(a).localeCompare(keyOf(b)));
    else if(state.sort){
      const val=e=>state.tab==='bestiary'?e.cr:TIER_ORDER[tierNumeral(e)];
      found.sort((a,b)=>{
        const va=val(a),vb=val(b);
        if(va==null||vb==null)return Number(va==null)-Number(vb==null);
        return (va-vb)*(state.sort==='high'?-1:1)||keyOf(a).localeCompare(keyOf(b));
      });
    }else if(text)found.sort((a,b)=>score(a,text)-score(b,text));
    const total=state.tab==='bestiary'?BEASTS.length:state.tab==='tools'?N_TOOLS:TECHS.length+N_TECH_LIBS;
    const type=state.tab==='bestiary'?'cursed spirits':state.tab==='tools'?'cursed tools':'entries';
    grid.innerHTML=found.map(e=>beasts.has(e)?renderBeastCard(e):figures.has(e)?renderEntry(e):window.DOSSIER_LEVELS?.[e.id]?.length?renderLibEntry(e):renderLibCard(e)).join('');
    $('emptyState').hidden=!!found.length;
    $('resultCount').textContent='Showing '+found.length+' of '+total+' '+type;
    $('applyFilters').textContent='Show '+found.length+(found.length===1?' result':' results');
    tags();compareBar();if(persist)write(hash);
  }
  function change(){
    openIds.clear();setOptions();render();
    const y=document.querySelector('.cx-bar').getBoundingClientRect().top;
    if(y<0)document.querySelector('.cx-bar').scrollIntoView({block:'start'});
  }
  function readLocation(){
    const url=new URL(location.href);state={...defaults};
    for(const name of Object.keys(defaults)){
      const v=url.searchParams.get(name);if(v)state[name]=v.slice(0,160);
    }
    if(!tabs.some(t=>t.dataset.tab===state.tab))state.tab='tech';
    if(!['az','high','low'].includes(state.sort))state.sort='';
    state.saved=state.saved==='1'?'1':'';
    const m=url.hash.match(/^#entry-([\w-]+)$/);
    const key=m?(rules21?.resolve(m[1])||m[1]):'';
    const item=byId.get(key);
    openIds.clear();
    if(item){
      state.tab=startingTab(item);openIds.add('entry-'+key);
    }
    q.value=state.q;setOptions();render('',false);
    if(item){
      const id='entry-'+key;
      if(!$(id)){state={...defaults,tab:startingTab(item)};q.value='';setOptions();render('',false)}
      write(id);
      requestAnimationFrame(()=>$(id)?.scrollIntoView({block:'start',behavior:'instant'}));
    }
  }
  function tab(t){
    if(t===state.tab)return;
    state={...defaults,tab:t,q:state.q,sort:state.sort,saved:state.saved};
    filterOpen=false;change();
  }
  tabs.forEach((btn,i)=>{
    btn.onclick=()=>tab(btn.dataset.tab);
    btn.onkeydown=e=>{
      const j=['ArrowRight','ArrowLeft','Home','End'].indexOf(e.key);if(j<0)return;
      e.preventDefault();const to=tabs[[(i+1)%tabs.length,(i+tabs.length-1)%tabs.length,0,tabs.length-1][j]];
      to.focus();tab(to.dataset.tab);
    };
  });
  $('showFilters').onclick=()=>{filterOpen=!filterOpen;visibility();if(filterOpen)filters.querySelector('label:not([hidden]) select')?.focus({preventScroll:true})};
  $('applyFilters').onclick=()=>{filterOpen=false;visibility();$('showFilters').focus()};
  filters.onkeydown=e=>{if(e.key==='Escape'&&media.matches)$('applyFilters').click()};
  $('savedOnly').onclick=()=>{state.saved=state.saved?'':'1';change()};
  $('copyFilters').onclick=()=>ra.copy(urlFor(location.hash).href);
  $('sortOrder').onchange=e=>{state.sort=e.target.value;change()};
  $('cx-tags').onclick=ev=>{const b=ev.target.closest('[data-clear]');if(!b)return;state[b.dataset.clear]=defaults[b.dataset.clear];change()};
  q.addEventListener('input',()=>{state.q=q.value.trim();change()});
  for(const [key,id]of Object.entries(fields))$(id).onchange=ev=>{
    state[key]=ev.target.value;
    if(key==='origin'){
      state.region=state.culture=state.detail=state.collection='';
    }
    if(['region','culture','detail'].includes(key)&&state[key]&&state.origin!=='figures'){
      state.origin='figures';state.collection='';
    }
    change();
  };
  $('clearAll').onclick=$('resetResult').onclick=()=>{
    state={...defaults,tab:state.tab};q.value='';change();
  };
  document.addEventListener('ra-pins',()=>{if(state.saved)render(location.hash)});
  grid.addEventListener('click',ev=>{
    const cb=ev.target.closest('[data-cmp]');
    if(cb){
      const id=cb.dataset.cmp;
      if(picked.includes(id))picked=picked.filter(k=>k!==id);
      else if(picked.length<3)picked.push(id);
      else{ra.notify('Remove one of the three techniques to add a different one.');return}
      compareBar();return;
    }
    const btn=ev.target.closest('[data-toggle]');if(!btn)return;
    const id=btn.dataset.toggle,article=$(id),body=article.querySelector('.entry-body'),was=openIds.has(id);
    if(was)openIds.delete(id);else openIds.add(id);
    if(!was&&!body.firstChild){
      const e=byId.get(id.slice(6));body.innerHTML=figures.has(e)?renderBody(e):libraryBody(e);
    }
    article.classList.toggle('open',!was);body.hidden=was;
    btn.setAttribute('aria-expanded',String(!was));btn.querySelector('.chev').textContent=was?'＋':'−';
    write(was?'':id);
  });
  const dialog=$('compareDialog');
  function compare(){
    const level=Number($('compareLevel').value);$('compareLv').textContent=String(level);
    const columns=picked.map(id=>{
      const item=byId.get(id);
      const rows=figures.has(item)&&item.revision!==21?
        [...(item.features||[]),item.maximum,item.domain,item.l20].filter(Boolean).map(r=>({...r,title:r.name})):
        window.DOSSIER_LEVELS?.[id]||[];
      const sorted=rows.slice().sort((a,b)=>a.level-b.level);
      return {item,ready:sorted.filter(r=>r.level>0&&r.level<=level),next:sorted.find(r=>r.level>level),special:sorted.filter(r=>!r.level),feats:featChoices(id)};
    });
    function row(title,fn){return '<div class="cx-line" role="row"><b role="rowheader">'+title+'</b>'+columns.map(c=>'<div role="cell">'+fn(c)+'</div>').join('')+'</div>'}
    const cost=r=>r.cost_line||((r.rules||'').match(/^.{1,60}?(?:\d+|X|PB) CE\b/i)?.[0])||'';
    const list=rows=>rows.map(r=>'<li><b>L'+esc(r.level)+' · '+esc(r.title||r.name)+'</b>'+(cost(r)?'<small>'+esc(cost(r))+'</small>':'')+'</li>').join('');
    const panel=$('comparison');panel.style.setProperty('--cols',String(columns.length));panel.setAttribute('role','table');
    panel.innerHTML=row('Technique',c=>'<a href="'+esc(destination(c.item))+'">'+esc(keyOf(c.item))+' ↗</a>')+
      row('Role',c=>esc(c.item.role||'See dossier'))+
      row('Power',c=>esc([tierNumeral(c.item)&&'Tier '+tierNumeral(c.item),c.item.grade].filter(Boolean).join(' · ')||'See dossier'))+
      row('CE ability',c=>esc(c.item.ce_ability||'Character choice'))+
      row('Next level feature',c=>c.next?'L'+esc(c.next.level)+' · '+esc(c.next.title):'No later milestone listed')+
      row('Features through '+level,c=>c.ready.length?'<ol>'+list(c.ready)+'</ol>':'See dossier')+
      row('Optional feats',c=>c.feats.length?esc(c.feats.length)+' listed · '+esc(c.feats.filter(f=>Number(f.level||1)<=level).length)+' at or below this level':'See dossier')+
      row('Character',c=>'<a href="builder.html?technique='+encodeURIComponent(c.item.id)+'">Open in builder ↗</a>');
  }
  $('compareLevel').oninput=compare;
  document.querySelectorAll('[data-to-level]').forEach(b=>b.onclick=()=>{$('compareLevel').value=b.dataset.toLevel;compare()});
  $('compareNow').onclick=()=>{compare();dialog.showModal();document.documentElement.classList.add('ra-locked')};
  $('closeCompare').onclick=()=>dialog.close();
  dialog.onclick=ev=>{if(ev.target===dialog)dialog.close()};
  dialog.onclose=()=>document.documentElement.classList.remove('ra-locked');
  $('unpickAll').onclick=()=>{picked=[];compareBar()};
  window.addEventListener('hashchange',readLocation);
  window.addEventListener('popstate',readLocation);
  readLocation();
}
})();
