#!/usr/bin/env python3
"""Extract level progression from dossier HTML pages into data/dossier_levels.js.

Handles three dossier structures (all inside the dsec-1 'Full progression' section):
  1. <details class="level"> dropdowns with <p class="rules-line">
  2. <details class="level"> dropdowns with prose only (falls back to first paragraph)
  3. <article class="card"> grids with <span class="tag">L#</span> (skips untagged cards)

Output: window.DOSSIER_LEVELS = { "e024": [{level, title, rules}, ...], ... }

data/dossier_levels.js is hand-maintained now (2026-12): most entries carry
reviewed rules text, and Domain/Maximum pinnacle entries ({..., pinnacle:
'domain'|'maximum'}) that no dossier section produces. So this script never
overwrites what is already there:

  python3 tools/extract_dossier_levels.py            # add only techniques missing from the file
  python3 tools/extract_dossier_levels.py --dry-run  # report what would be added, write nothing
  python3 tools/extract_dossier_levels.py --refresh e024 e031
      # re-extract the named techniques from their dossiers; their pinnacle
      # entries are kept. Check the diff: this replaces reviewed rules text.

The file is edited in place (new ids appended, refreshed ids swapped), so the
existing formatting of every other entry is left alone.
"""
import re, glob, json, html as ihtml, sys

def clean_text(s):
    """Strip tags, unescape entities, collapse whitespace."""
    s = re.sub(r'<[^>]+>', '', s or '')
    s = ihtml.unescape(s)
    return re.sub(r'\s+', ' ', s).strip()

def clean_title(s):
    t = clean_text(s).rstrip('.:;').strip()
    return t

def parse_level(raw):
    m = re.search(r'(\d+)', raw or '')
    return int(m.group(1)) if m else None

def extract_one(path):
    h = open(path, encoding='utf-8').read()
    # find the progression section by kicker priority
    sec = None
    for kicker in ('Full progression', 'Complete technique', 'Core law'):
        m = re.search(r'<section[^>]*>.*?<div class="kicker">' + re.escape(kicker) + r'</div>(.*?)(?=<section[^>]*>|$)', h, re.S)
        if m:
            sec = m.group(1)
            break
    if sec is None:
        # fallback: any section whose stitle mentions progression / feature map
        m = re.search(r'<section[^>]*>.*?<h2 class="stitle">(?:Full progression|Feature map|Level progression)</h2>(.*?)(?=<section[^>]*>|$)', h, re.S)
        if m:
            sec = m.group(1)
    if sec is None:
        return None, 'no progression section'
    levels = []
    # structure 1+2: details.level dropdowns
    for b in re.findall(r'<details class="level"[^>]*>(.*?)</details>', sec, re.S):
        sm = re.search(r'<span class="lv">([^<]*)</span>', b)
        tm = re.search(r'<span class="lv-title">(.*?)</span>', b, re.S)
        # collect ALL rules-lines in the block (multi-feature L1 blocks like
        # e151/e152/e162 carry several cards); join with ' · '
        rls = [clean_text(x) for x in re.findall(r'<p class="rules-line">(.*?)</p>', b, re.S)]
        rls = [x for x in rls if x]
        if rls:
            rules = ' · '.join(rls)
        else:
            # no rules-lines: gather card h3 + first-p pairs (e151/e152/e162 style)
            cards = []
            for c in re.findall(r'<article class="card">(.*?)</article>', b, re.S):
                hm = re.search(r'<h3>(.*?)</h3>', c, re.S)
                pm = re.search(r'<p>(.*?)</p>', c, re.S)
                htxt = clean_text(hm.group(1)) if hm else ''
                ptxt = clean_text(pm.group(1)) if pm else ''
                if htxt or ptxt:
                    cards.append((htxt + ': ' + ptxt).strip(': '))
            if cards:
                rules = ' · '.join(cards)
            else:
                pm = re.search(r'<p>(.*?)</p>', b, re.S)
                rules = clean_text(pm.group(1)) if pm else ''
        lv = parse_level(sm.group(1)) if sm else None
        title = clean_title(tm.group(1)) if tm else ''
        if lv is None:
            return None, 'details without level'
        levels.append({'level': lv, 'title': title, 'rules': rules})
    if levels:
        return levels, None
    # structure 3: card grids (untagged cards with an <h3> become unleveled entries;
    # untagged cards without a title, like "Field notes" cards, are skipped)
    for c in re.findall(r'<article class="card">(.*?)</article>', sec, re.S):
        tagm = re.search(r'<span class="tag">([^<]*)</span>', c)
        tm = re.search(r'<h3>(.*?)</h3>', c, re.S)
        if not tagm and not tm:
            continue
        lv = parse_level(tagm.group(1)) if tagm else 0
        if lv is None:
            lv = 0  # "Base", "Form", "Activation" — unleveled features
        if lv == 0:
            # feat-style cards gated by level ("Prerequisite: level 6") get real levels
            pm2 = re.search(r'[Pp]rerequisite:\s*level\s*(\d+)', (tm.group(1) if tm else ''))
            if pm2:
                lv = int(pm2.group(1))
        rm = re.search(r'<p class="rules-line">(.*?)</p>', c, re.S)
        if not rm:
            pm = re.search(r'<p>(.*?)</p>', c, re.S)
            rules = clean_text(pm.group(1)) if pm else ''
        else:
            rules = clean_text(rm.group(1))
        title = clean_title(tm.group(1)) if tm else ''
        levels.append({'level': lv, 'title': title, 'rules': rules})
    if not levels:
        return None, 'no levels found'
    return levels, None

PATH = 'data/dossier_levels.js'
PREFIX = 'window.DOSSIER_LEVELS = '

def load_existing():
    """Return (source text, {id: (value_start, value_end, parsed list)})."""
    src = open(PATH, encoding='utf-8').read()
    i = src.index('{', src.index(PREFIX))
    dec = json.JSONDecoder()
    spans, pos = {}, i + 1
    while True:
        m = re.compile(r'\s*(,\s*)?"([^"]+)"\s*:\s*').match(src, pos)
        if not m:
            break
        key, vstart = m.group(2), m.end()
        val, vend = dec.raw_decode(src, vstart)
        spans[key] = (vstart, vend, val)
        pos = vend
    end = src.index('}', pos)
    return src, spans, end

def extract_ids(ids):
    out, problems = {}, []
    for did in ids:
        levels, err = extract_one('dossiers/%s.html' % did)
        if err:
            problems.append((did, err))
            continue
        seen, uniq = set(), []
        for l in sorted(levels, key=lambda x: x['level']):
            key = (l['level'], l['title'])
            if key not in seen:
                seen.add(key)
                uniq.append(l)
        out[did] = uniq
    return out, problems

def main():
    import os
    args = sys.argv[1:]
    dry = '--dry-run' in args
    refresh = []
    if '--refresh' in args:
        refresh = [a for a in args[args.index('--refresh') + 1:] if not a.startswith('--')]
    files = sorted(glob.glob('dossiers/e*.html'))
    # only actual techniques get progression data (tools/spirits/djinn/primers don't have it)
    tech_ids, reviewed = set(), set()
    try:
        lib_src = open('data/library.js', encoding='utf-8').read()
        # These dossiers carry separate timing, kind, and prerequisite fields.
        # The legacy HTML parser cannot round-trip them safely.
        library = json.JSONDecoder().raw_decode(lib_src.split('window.LIBRARY_ENTRIES = ', 1)[1].lstrip())[0]
        reviewed = {e['id'] for e in library if e.get('revision') == 21}
        for m in re.finditer(r'\{"id":\s*"(e\d+)"[^}]*?"kind":\s*"([^"]*)"', lib_src):
            if 'technique' in m.group(2).lower():
                tech_ids.add(m.group(1))
    except (OSError, ValueError, IndexError) as exc:
        raise SystemExit("Cannot identify reviewed records in library.js: " + str(exc))
    with open('tools/technique-review.json', encoding='utf-8') as manifest:
        excluded = {row['id'] for row in json.load(manifest)['excluded']}
    for did in sorted(excluded.intersection(refresh)):
        print('Skipping protected player original:', did)
    refresh = [did for did in refresh if did not in excluded]
    files = [f for f in files if os.path.basename(f)[:-5] not in excluded]
    src, spans, end = load_existing()
    for did in sorted(reviewed.intersection(refresh)):
        print('Keeping reviewed progression:', did)
    refresh = [d for d in refresh if d not in reviewed]
    all_ids = [os.path.basename(f)[:-5] for f in files]
    missing = [d for d in all_ids if d not in spans and (not tech_ids or d in tech_ids)]
    new, problems = extract_ids(missing)
    upd, p2 = extract_ids([d for d in refresh if d in spans])
    problems += p2
    for did, levels in upd.items():
        # keep the pinnacle entries this id already has
        have = {(l['level'], l['title']) for l in levels}
        keep = [l for l in spans[did][2] if l.get('pinnacle') and (l['level'], l['title']) not in have]
        upd[did] = sorted(levels + keep, key=lambda x: x['level'])
    if problems:
        print('PROBLEMS:', len(problems))
        for did, err in problems[:20]:
            print(' ', did, '-', err)
    print('add:', sorted(new) or 'nothing', '| refresh:', sorted(upd) or 'nothing')
    if dry or not (new or upd):
        return
    dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    # swap refreshed values from the end backwards so earlier offsets stay valid
    tail = ''.join(',%s:%s' % (json.dumps(k), dump(v)) for k, v in new.items())
    out = src[:end] + tail + src[end:]
    for did in sorted(upd, key=lambda d: spans[d][0], reverse=True):
        a, b, _ = spans[did]
        out = out[:a] + dump(upd[did]) + out[b:]
    open(PATH, 'w', encoding='utf-8').write(out)
    print('updated', PATH)

if __name__ == '__main__':
    main()
