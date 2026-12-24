/* Ritual Archive — Technique Codex (FM-RA-01)
 * Reads window.CODEX from data/codex.js. No frameworks, no network calls.
 * Pure helpers (esc, md, matches, groupByLevel, renderers) are DOM-free so
 * they can be smoke-tested in node; the DOM wiring at the bottom only runs
 * when `document` exists. */
(function () {
'use strict';

var CODEX = (typeof window !== 'undefined' && window.CODEX) || { techniques: [] };
var TECHS = Array.isArray(CODEX.techniques) ? CODEX.techniques.filter(function (e) { return !e.canonical_id; }) : [];
var rules21 = typeof window !== 'undefined' && window.RitualTechniques;
if (rules21) rules21.registerFigures();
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
        '</div><div class="feat-text">'+esc(f.text)+'</div></div>';
    }).join('') + '</section>';
}
function sourceThumb(e) {
  var file=String(e.img || '');
  return /^source-[\w-]+\.(?:jpe?g|png|webp)$/i.test(file) ?
    '<img class="source-thumb" alt="" loading="lazy" src="'+esc(IMG_BASE+file)+'">' : '';
}
function revisionLinks(e,href) {
  var file=String(e.img || '');
  var art=/^source-[\w-]+\.(jpg|jpeg|png|webp)$/i.test(file) ?
    '<a class="clean-art" href="image-credits.html#art-'+esc(e.id)+'" aria-label="Artwork credit for '+esc(e.title || e.technique)+'">'+
    '<img loading="lazy" alt="" src="'+esc(IMG_BASE+file)+'"></a>' : '';
  if (e.revision !== 21 && !art) return '';
  var tools = e.revision === 21 ? '<a href="'+esc(href)+'#play">Table tools</a>' : '';
  return '<div class="revised-links">' +art+'<div><a href="'+esc(href)+'">'+(e.revision === 21 ? 'Full rules &amp; examples' : 'Full rules')+'</a>'+
    tools+'<a href="builder.html?technique='+encodeURIComponent(e.id)+'">Open in builder →</a>'+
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
    var label = l.level > 0 ? 'LEVEL ' + l.level : 'FEATURE';
    return '<section class="lvl"><div class="lvl-head"><span class="lvl-chip">' + esc(label) + '</span>' +
      (l.title ? ' <span class="lvl-title">' + esc(l.title) + '</span>' : '') + '</div>' +
      (l.rules ? '<div class="feat"><div class="feat-text">' + esc(l.rules) + '</div></div>' : '') +
      '</section>';
  }).join('');
}
function libDossierHref(e) {
  var raw = e.href || ((e.id || '') + '.html');
  return (/^dossiers\//.test(raw) && typeof DOSSIER_BASE === 'string') ? DOSSIER_BASE + raw.slice(9) : raw;
}
function renderLibEntry(e) {
  e = e || {};
  var id = 'entry-' + (e.id || 'unknown');
  var open = openIds.has(id) ? ' open' : '';
  var ci = cardImg(e);
  var numeral = tierNumeral(e);
  var tierStamp = numeral ? '<span class="tier-stamp">' + esc(numeral) + '</span>' : '';
  var roleTag = e.role ? '<span class="role-tag">' + esc(e.role) + '</span>' : '';
  return '<article class="entry lib-entry' + open + '" id="' + esc(id) + '"' + ci.attr +
    ' style="--accent:' + esc(e.accent || '#b33a2b') + ';' + ci.css + '">' +
    '<button class="entry-head" type="button" data-toggle="' + esc(id) + '" aria-expanded="' + openIds.has(id) + '">' +
    '<span class="head-main">' +
    '<span class="entry-no">Original · ' + esc(e.collection || 'Library') + '</span>' +
    '<span class="lib-title">' + esc(e.title || 'Untitled technique') + '</span>' +
    (e.kind ? '<span class="meta-line">' + esc(e.kind) + '</span>' : '') +
    (e.summary ? '<span class="concept">' + esc(e.summary) + '</span>' : '') +
    '</span>' +
    '<span class="head-side">' + sourceThumb(e) + tierStamp + roleTag +
    '<span class="detail-tag">Full progression</span>' +
    '<span class="chev">' + (openIds.has(id) ? '−' : '＋') + '</span>' +
    '</span></button>' +
    '<div class="entry-body"' + (openIds.has(id) ? '' : ' hidden') + '>' +
    itemBody(e, libraryBody) +
    '</div></article>';
}
function renderLibCard(e) {
  e = e || {};
  var accent = e.accent || '#b33a2b';
  var href = libDossierHref(e);
  var ci = cardImg(e);
  var numeral = tierNumeral(e);
  var tierStamp = numeral ? '<span class="tier-stamp">' + esc(numeral) + '</span>' : '';
  var roleTag = e.role ? '<span class="role-tag">' + esc(e.role) + '</span>' : '';
  return '<article class="entry lib-card"' + ci.attr + ' style="--accent:' + esc(accent) + ';' + ci.css + '">' +
    '<a class="lib-link" href="' + esc(href) + '">' +
    '<span class="lib-headrow">' +
    '<span class="head-main">' +
    '<span class="entry-no">Original · ' + esc(e.collection || 'Library') + '</span>' +
    '<span class="lib-title">' + esc(e.title || 'Untitled technique') + '</span>' +
    '<span class="lib-chips">' +
    (e.kind ? '<span class="kind-chip">' + esc(e.kind) + '</span>' : '') +
    (!numeral && (e.grade || e.tier) ? '<span class="tier-chip">' + esc(e.grade || e.tier) + '</span>' : '') +
    '</span>' +
    '</span>' +
    '<span class="head-side">' + tierStamp + roleTag +
    '<span class="detail-tag">Full dossier</span>' +
    '</span></span>' +
    (e.summary ? '<span class="concept">' + esc(e.summary) + '</span>' : '') +
    '<span class="dossier-cta">Open full dossier →</span>' +
    '</a></article>';
}

/* ── bestiary spirit cards: link cards mirroring renderLibCard, pointing at
   the full monster stat block on the bestiary page. ── */
function renderBeastCard(b) {
  b = b || {};
  /* Data img paths are site-root-relative (assets/img/…) from codex.html;
     validated to plain image paths so data can never inject markup. */
  var imgOk = typeof b.img === 'string' &&
    /^[A-Za-z0-9][\w\-./]*\.(jpg|jpeg|png|webp)$/i.test(b.img);
  var ci = imgOk ? { attr: ' data-img="1"', css: "--card-img:url('" + b.img + "')" }
    : { attr: '', css: '' };
  return '<article class="entry lib-card"' + ci.attr + ' style="--accent:#8b1e2d;' + ci.css + '">' +
    '<a class="lib-link" href="' + esc(b.href || 'bestiary/index.html') + '">' +
    '<span class="lib-headrow">' +
    '<span class="head-main">' +
    '<span class="entry-no">Cursed Spirit · Bestiary № ' + esc(b.id || '') + '</span>' +
    '<span class="lib-title">' + esc(b.name || 'Unnamed spirit') + '</span>' +
    '<span class="lib-chips">' +
    (b.cr != null ? '<span class="kind-chip">CR ' + esc(b.cr) + '</span>' : '') +
    (b.grade ? '<span class="tier-chip">' + esc(b.grade) + '</span>' : '') +
    '</span></span>' +
    '<span class="head-side">' +
    '<span class="detail-tag">Full stat block</span>' +
    '</span></span>' +
    (b.type ? '<span class="meta-line">' + esc(b.type) + '</span>' : '') +
    (b.summary ? '<span class="concept">' + esc(b.summary) + '</span>' : '') +
    (b.traits ? '<span class="plays-line">' + esc(b.traits) + '</span>' : '') +
    '<span class="dossier-cta">Open full stat block →</span>' +
    '</a></article>';
}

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
    '<div class="feat-text">' + md(f.text) + '</div>' +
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
    '<div class="body">' + md(rec.text) + '</div>';
  return '<section class="callout callout-' + kind + '">' + head + body + '</section>';
}

function renderDomain(d) {
  d = d || {};
  var prov = '<p class="prov-note">Canon: figure Domains are Specific Domains — their sure-hits and effects are their own, while activation, CE cost, size, clash points, duration and Burnout come from refinement (Field Guide §IV).</p>';
  var head = '<div class="callout-head"><span class="callout-kicker">Domain Expansion</span>' +
    '<h4>' + esc(d.name || 'Domain Expansion') + '</h4></div>';
  var body = (d.cost_line ? '<div class="cost">' + esc(d.cost_line) + '</div>' : '') +
    '<div class="body">' + md(d.text) + '</div>';
  return '<section class="callout callout-domain">' + head + prov + body + '</section>';
}

function renderBody(t) {
  var out = '';
  var stats = [];
  if (t.ce_ability) stats.push('CE ability <b>' + esc(t.ce_ability) + '</b>');
  if (t.primary_verb) stats.push('Primary verb <b>' + esc(t.primary_verb) + '</b>');
  if (t.tier) stats.push('Tier <b>' + esc(t.tier) + '</b>');
  if (stats.length) out += '<div class="entry-statline"><span>' + stats.join('</span><span>') + '</span></div>';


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

function renderEntry(t) {
  t = t || {};
  var id = 'entry-' + (t.id || 'unknown');
  var module = t.module ? String(t.module).padStart(2, '0') : '—';
  var tierBadge = t.tier ? '<span class="tier-stamp">' + esc(t.tier) + '</span>' : '';
  var roleTag = t.role ? '<span class="role-tag">' + esc(t.role) + '</span>' : '';
  var regionEra = [t.region, t.era].filter(Boolean).join(' · ');
  var open = openIds.has(id) ? ' open' : '';
  var ci = cardImg(t);
  return '<article class="entry' + open + '" id="' + esc(id) + '"' + ci.attr + ' style="' + ci.css + '">' +
    '<button class="entry-head" type="button" data-toggle="' + esc(id) + '" aria-expanded="' + openIds.has(id) + '">' +
    '<span class="head-main">' +
    '<span class="entry-no">Entry ' + esc(module) + '</span>' +
    '<span class="figure">' + esc(t.technique || t.figure || 'Unknown technique') + '</span>' + // headline = technique name
    (t.technique ? '<span class="techname">' + esc(t.figure || 'Unknown figure') + '</span>' : '') + // byline = figure name
    (regionEra ? '<span class="meta-line">' + esc(regionEra) + '</span>' : '') +
    (t.concept ? '<span class="concept">“' + esc(t.concept) + '”</span>' : '') +
    '</span>' +
    '<span class="head-side">' + sourceThumb(t) + tierBadge + roleTag +
    '<span class="detail-tag">' + esc(DETAIL_LABEL[t.detail] || t.detail || '') + '</span>' +
    '<span class="chev">' + (openIds.has(id) ? '−' : '＋') + '</span>' +
    '</span></button>' +
    '<div class="entry-body"' + (openIds.has(id) ? '' : ' hidden') + '>' + itemBody(t, renderBody) + '</div>' +
    '</article>';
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

/* ── DOM wiring (browser only) ────────────────── */
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', init);

  function init() {
    var grid = document.getElementById('entries');
    var emptyState = document.getElementById('emptyState');
    var resultCount = document.getElementById('resultCount');
    var q = document.getElementById('q');

    // stat strip — tools are gear, not techniques (see the page lede), so the
    // "original techniques" stat counts technique entries only, not tools.
    var collections = uniqSorted(LIBS.map(function (e) { return e.collection; }).concat(
      TECHS.map(figureCollection).filter(function (m) {
        /* figure modules: only named collections (e.g. DreamWorks), not lore-module numbers */
        return m && isNaN(+m);
      })
    ));
    document.getElementById('statTotal').textContent = TECHS.length + N_TECH_LIBS;
    document.getElementById('statFigures').textContent = TECHS.length;
    document.getElementById('statOriginals').textContent = N_TECH_LIBS;
    document.getElementById('statCollections').textContent = collections.length;
    document.getElementById('statSpirits').textContent = BEASTS.length;

    // filter dropdowns built from live data
    // Tier options: figure tiers plus any extra numerals the original library
    // uses (e.g. Tier X), so every stamped card is filterable.
    var tierOpts = TECHS.map(function (t) { return t.tier; });
    LIBS.forEach(function (e) {
      var n = tierNumeral(e);
      if (n && tierOpts.indexOf(n) < 0) tierOpts.push(n);
    });
    fillSelect(document.getElementById('fTier'),
      uniqSorted(tierOpts, function (a, b) {
        return (TIER_ORDER[a] == null ? 99 : TIER_ORDER[a]) - (TIER_ORDER[b] == null ? 99 : TIER_ORDER[b]);
      }), 'All tiers');
    fillSelect(document.getElementById('fRole'), ROLE_ORDER.slice(), 'All roles');
    fillSelect(document.getElementById('fRegion'),
      uniqSorted(TECHS.map(function (t) { return t.region; })), 'All regions');
    fillSelect(document.getElementById('fCulture'),
      uniqSorted(TECHS.map(function (t) { return t.culture; })), 'All cultures');
    fillSelect(document.getElementById('fCollection'), collections, 'All collections');

    // origin filter: historical figures vs. original techniques (one unified list)
    var originSel = document.getElementById('fOrigin');
    function syncFilterVisibility() {
      document.querySelectorAll('[data-for]').forEach(function (el) {
        var f = el.getAttribute('data-for');
        el.style.display = (state.origin === 'all' || state.origin === f) ? '' : 'none';
      });
      /* Techniques-only filters (Origin, figure fields) hide on the Cursed Tools tab. */
      document.querySelectorAll('[data-tabonly]').forEach(function (el) {
        el.style.display = (state.tab === el.getAttribute('data-tabonly')) ? '' : 'none';
      });
    }
    originSel.addEventListener('change', function (ev) {
      state.origin = ev.target.value;
      syncFilterVisibility();
      render();
    });
    syncFilterVisibility();

    /* Techniques / Cursed Tools / Bestiary tabs */
    var tabBtns = Array.prototype.slice.call(document.querySelectorAll('[data-tab]'));
    function setTab(t) {
      state.tab = t;
      /* Figure-only filters are meaningless on the tools tab and their
         controls are hidden there — a stale filter would dead-end the tab
         with no visible cause. Clear them (and origin) on every tab switch. */
      state.tier = ''; state.role = ''; state.region = ''; state.culture = ''; state.detail = '';
      state.origin = 'all';
      ['fTier', 'fRole', 'fRegion', 'fCulture', 'fDetail'].forEach(function (fid) {
        var el = document.getElementById(fid); if (el) el.value = '';
      });
      var oel = document.getElementById('fOrigin'); if (oel) oel.value = 'all';
      tabBtns.forEach(function (b) {
        var on = b.getAttribute('data-tab') === t;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', String(on));
      });
      syncFilterVisibility();
      render();
    }
    tabBtns.forEach(function (b) {
      b.addEventListener('click', function () { setTab(b.getAttribute('data-tab')); });
    });

    // deep link: #entry-<id>
    var m = (location.hash || '').match(/^#entry-([\w-]+)$/);
    if (m) {
      var originalId=m[1];
      if (rules21) m[1]=rules21.resolve(originalId);
      var want='entry-'+m[1];
      if(originalId!==m[1]) {try {history.replaceState(null,'','#'+want);} catch(e){}}

      if (TECHS.some(function (t) { return 'entry-' + t.id === want; })) openIds.add(want);
      else {
        var le = LIBS.filter(function (e) { return 'entry-' + e.id === want; })[0];
        if (le) { setTab(isToolEntry(le) ? 'tools' : 'tech'); openIds.add(want); }
        else if (BEASTS.some(function (b) { return b.id === m[1]; })) setTab('bestiary');
      }
    }

    function render() {
      var figs = TECHS.filter(function (t) { return matches(t, state); });
      var libs = LIBS.filter(function (e) { return matchesLib(e, state); });
      var beasts = BEASTS.filter(function (b) { return matchesBeast(b, state); });
      /* Bestiary tab: spirit cards only, search-filtered. */
      if (state.tab === 'bestiary') {
        grid.innerHTML = beasts.map(renderBeastCard).join('');
        emptyState.classList.toggle('show', !beasts.length);
        resultCount.textContent = 'Showing ' + beasts.length + ' of ' + BEASTS.length + ' cursed spirits';
        return;
      }
      /* one unified list: figures first, then originals — each card labels its own origin.
         Original techniques with extracted progression render as inline expandable
         entries (Ritual Archive aesthetic); other library entries keep link cards. */
      grid.innerHTML = figs.map(renderEntry).join('') + libs.map(function (e) {
        var lv = (typeof window !== 'undefined' && window.DOSSIER_LEVELS && window.DOSSIER_LEVELS[e.id]) || [];
        return lv.length ? renderLibEntry(e) : renderLibCard(e);
      }).join('');
      emptyState.classList.toggle('show', !figs.length && !libs.length);
      var total = state.tab === 'tools' ? N_TOOLS
        : state.origin === 'all' ? TECHS.length + N_TECH_LIBS
        : state.origin === 'figures' ? TECHS.length : N_TECH_LIBS;
      resultCount.textContent = 'Showing ' + (figs.length + libs.length) + ' of ' + total +
        (state.tab === 'tools' ? ' cursed tools' : ' entries');
    }

    grid.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-toggle]');
      if (!btn) return;
      var id = btn.getAttribute('data-toggle');
      var article = document.getElementById(id);
      if (!article) return;
      var body = article.querySelector('.entry-body');
      var isOpen = openIds.has(id);
      if (isOpen) { openIds.delete(id); } else { openIds.add(id); }
      if (!isOpen && !body.firstChild) {
        var key = id.slice(6);
        var entry = TECHS.find(function(t){return t.id===key;});
        if (entry) body.innerHTML = renderBody(entry);
        else {
          entry=LIBS.find(function(e){return e.id===key;});
          if(entry) body.innerHTML=libraryBody(entry);
        }
      }
      article.classList.toggle('open', !isOpen);
      body.hidden = isOpen;
      btn.setAttribute('aria-expanded', String(!isOpen));
      btn.querySelector('.chev').textContent = isOpen ? '＋' : '−';
      try {
        if (!isOpen) { history.replaceState(null, '', '#' + id); }
        else if (location.hash === '#' + id) { history.replaceState(null, '', location.pathname + location.search); }
      } catch (e) { /* file:// or sandboxed: ignore */ }
    });

    q.addEventListener('input', function () { state.q = q.value.trim(); render(); });
    ['fTier', 'fRole', 'fRegion', 'fCulture', 'fDetail', 'fCollection'].forEach(function (fid) {
      document.getElementById(fid).addEventListener('change', function (ev) {
        state[fid.slice(1).toLowerCase()] = ev.target.value;
        render();
      });
    });
    document.getElementById('clearAll').addEventListener('click', function () {
      state = { q: '', tier: '', role: '', region: '', culture: '', detail: '',
        origin: 'all', collection: '', tab: state.tab };
      q.value = '';
      ['fTier', 'fRole', 'fRegion', 'fCulture', 'fDetail', 'fCollection'].forEach(function (fid) {
        document.getElementById(fid).value = '';
      });
      document.getElementById('fOrigin').value = 'all';
      syncFilterVisibility();
      render();
    });

    render();

    window.addEventListener('hashchange',function(){
      var found=location.hash.match(/^#entry-([\w-]+)$/);
      if(!found)return;
      var key=rules21?rules21.resolve(found[1]):found[1];
      var item=LIBS.find(function(e){return e.id===key;});
      var id='entry-'+key;
      var beast=BEASTS.some(function(e){return e.id===key;});
      if(!item && !beast && !TECHS.some(function(e){return e.id===key;}))return;
      if(!beast)openIds.add(id);
      document.getElementById('clearAll').click();
      setTab(beast?'bestiary':isToolEntry(item)?'tools':'tech');
      if(found[1]!==key)try{history.replaceState(null,'','#'+id)}catch(e){}
      var target=document.getElementById(id);
      if(target)target.scrollIntoView({block:'start'});
    });
    if (m) {
      var target = document.getElementById('entry-' + m[1]);
      if (target) setTimeout(function () { target.scrollIntoView({ block: 'start', behavior: 'instant' }); }, 50);
    }
  }
}
})();
