"""Shared label rules for the codex and library data (2026-12 label cleanup).

Roles are one of six, alone or as "Primary / Secondary":
Striker, Tank, Controller, Blaster, Support, Utility.
Dual CE abilities read "X or Y (player's choice, locked at creation)".
Series names use the full title (e.g. "The Seven Deadly Sins").

extract_codex.py runs new entries through these so a regen can't bring back
free-text labels. Import with: from labels import canon_role, canon_ce
"""
import html
import re

ROLES = ['Striker', 'Tank', 'Controller', 'Blaster', 'Support', 'Utility']

# Free-text keywords -> role, checked in this order for each "/"-separated part.
P=[('Striker',r'striker|duelist|berserker|skirmisher|assassin|executioner|slayer|hunter|sniper|brawler|katana|blade|cuts?\b|edge|finisher|pursu|ambusher|fighter|predator|dueling|cleaver|strike'),
   ('Tank',r'tank|brute|bruiser|grappl|defen[cs]e|defender|regenerat|indestructible|last-stand|extra lives|death negation|anchor|armou?r'),
   ('Controller',r'controll|control\b|debuff|denial|snare|edict|fear|geometry|encirclement|trickster|illusion|nullification|anti-technique|anti-control|betrayal|anti-leader|forced movement|reach|size control|counter|mark\b|disrupt|terrain|gravity|stasis|lock\b|restraint|binding|contracts|curse specialist|anti-regeneration|anti-heal|max-hp|soul|wound'),
   ('Blaster',r'\bblaster|\bcaster\b|artillery|lightning|plague|aura|area destroyer|line attack|disintegration|fire|frost|wind|throw|projectile|elemental'),
   ('Support',r'support|buffer|liberator|morale|healing|rescue|guardian|protection|leader|commander|pact|judge|amplifier|restoration|familiars|summoner'),
   ('Utility',r'utility|exploration|mobility|infiltrat|escape|divination|scout|storage|arsenal|artificer|analysis|preparation|surveillance|portal|positioning|evasion|morph|pairing|investigat|cavalry|mounted|logistic|route')]

# Hand-mapped strings that keywords alone get wrong (from the 2026-12 cleanup).
OVR={
 'redistribution / inversion':'Controller',
 'Counter / truth':'Controller',
 'Momentum / cavalry':'Striker / Utility',
 'Bruiser / momentum':'Tank / Striker',
 'Precision / inevitability':'Striker',
 'Risk / dueling':'Striker',
 'Armor / weapon morph':'Tank / Utility',
 'Arsenal / storage':'Utility',
 'Dual-stance spellblade':'Striker / Blaster',
 'Stance-switch bruiser':'Tank / Striker',
 'Stance fighter / attrition summoner':'Striker / Support',
 'Escalating Construct Bruiser':'Tank',
 'Greed engine / armored dragon bruiser':'Tank',
 'Stepping-stone armament':'Utility',
 'Stored time / acceleration / stasis / restoration':'Controller / Support',
 'Vectors / reflection / calculation / wings':'Controller / Tank',
 'Darkness / katana / ki / dimensional cuts':'Striker',
 'Disassembly / reconstruction / healing / fusion':'Support / Controller',
 'Contact disintegration / chain spread / awakening':'Blaster',
 'Chainsaws / regeneration / fear / conceptual erasure':'Striker / Tank',
 'Blood / absorbed souls / extra lives / familiars / Level Zero':'Tank / Support',
 'Death negation / regeneration / blood & bone weapons / interpretation':'Tank / Striker',
 'No CE / anti-technique swords / devil union':'Striker / Controller',
 'Control / contracts / borrowed powers / surveillance':'Controller / Utility',
 'Temptation Punisher / Executioner':'Striker / Controller',
 'Technique analysis / preparation':'Utility',
 'Technique nullification':'Controller',
 'Anti-technique defense':'Tank / Controller',
 'Bloodlust / cursed edge':'Striker',
 'Binding-Vow Berserker / Anti-Control':'Striker',
 'Modular chimera / adaptation skirmisher':'Striker / Tank',
 'mobile trickster / battlefield control':'Controller / Utility',
 'Plague aura / mounted horror':'Blaster / Controller',
 'Radiant leader / line attack':'Blaster / Support',
 'Ranged skirmisher / ammunition predator':'Striker',
 'Scout / returning weapon':'Utility / Striker',
 'Scout / Stealth Skirmisher':'Utility / Striker',
 'Serpent / colossal foe slayer':'Striker',
 'Soul-cutting / max-HP erosion':'Striker / Controller',
 'Terrain / anti-undead':'Controller / Striker',
 'Terrain cleaver / arc strike':'Striker / Controller',
 'Transformation bruiser / elemental artillery':'Tank / Blaster',
 'Wind / grass-cutting control':'Controller / Blaster',
 'Mark / long-range throw':'Striker',
 'Recall / frost setup':'Striker / Controller',
 'Reach / size control':'Controller',
 'Forced movement / impact':'Controller / Striker',
 'Dragon-slayer / curse hoard':'Striker / Utility',
 'Dual-wield curse / anti-heal':'Striker / Controller',
 'Anti-regeneration / monster hunter':'Striker / Controller',
 'Anti-barrier / lightning':'Blaster / Controller',
 'Area destroyer / mental attrition':'Blaster / Controller',
 'Betrayal / anti-leader':'Controller',
 'Skirmisher':'Striker',
 'Blaster / skirmisher':'Blaster / Striker',
 'Striker / summoner':'Striker / Support',
 'Debuffer / Caster':'Controller / Blaster',
 'Buffer (Parley-Controller)':'Support / Controller',
 'Ambusher / memory debuffer / scout':'Striker / Controller',
 'Utility Caster':'Utility / Blaster',
 'Social controller / body-hopper / infiltrator':'Controller / Utility',
 'Defender / Support Bruiser':'Tank / Support',
 'Death-warning support / sonic debuffer':'Support / Controller',
 'Mounted pursuit / doom controller':'Striker / Controller',
 'Wind-route support / aerial caster':'Support / Blaster',
 'Utility Artificer / Disarm Control':'Utility / Controller',
 'Support / Zone Control':'Support / Controller',
 'Action-economy bruiser / projectile controller':'Tank / Controller',
 'Hazard controller / rotating defender':'Controller / Tank',
 'Reflection / fear defense':'Tank / Controller',
 'fear externalization / identity defense':'Controller / Tank',
 'battlefield geometry / elastic defense / encirclement':'Controller / Tank',
 'movement-channel controller / chokepoint / last-line defender':'Controller / Tank',
 'Disaster artillery / transforming controller':'Blaster / Controller',
 'Gravity controller / martial siege unit':'Controller / Striker',
 'Aerial rescue / anti-binding support':'Support',
 'Guardian / anti-entry support':'Support / Tank',
 'Assassin / movement controller':'Striker / Controller',
 'Cold controller / concealment assassin':'Controller / Striker',
 'Darkness controller / cyclical boss':'Controller',
 'Aura boss / fear-state controller':'Controller',
 'Debuffer / executioner / corpse-summoner':'Controller / Striker',
 'Single-target berserker / pursuit striker':'Striker',
 'Escalating berserker / plague-fire striker':'Striker',
 'Sustain duelist / rot attrition':'Striker',
 'Executioner / anti-healing duelist':'Striker',
 'Darkness ambusher / execution-threat striker':'Striker',
 'Returning striker / lightning':'Striker',
 'Lock / heart-barrier utility':'Utility',
 'Protection / extraction':'Support / Utility',
 'Harassment / Siege Support':'Support',
 'Evasion / Positioning Controller':'Controller',
 'Trap engineer / vertical controller':'Controller',
 'Terrain controller / abducting duelist':'Controller / Striker',
 'Mythic striker':'Striker',
 'Ambusher / Hazard Controller':'Striker / Controller',
 'Infiltration / Coordination Disruption':'Utility / Controller',
 'Artificer / equipment support / gambler':'Utility / Support',
 'Support / Debuffer / Investigator':'Support / Controller',
 'Undead tank / territory anchor':'Tank',
 'Regenerating Bruiser / Tank':'Tank',
 'Adaptive tank / bruiser':'Tank',
 'Drain Striker / Sustain':'Striker',
 'Tank / Damage Distributor':'Tank / Support',
 'Barrier utility / infiltration':'Utility',
 'High-End Support / Rescue':'Support',
 'Rescue support / heroic finisher':'Support / Striker',
 'Rule-Domain controller / fortification support':'Controller / Support',
 'Parley / battlefield support':'Support',
 'edict controller / support':'Controller / Support',
 'Support / anti-summon':'Support / Controller',
 'Short portal mobility':'Utility',
 'Mobility / pairing':'Utility',
 'Territory Tank / Zone Controller':'Tank / Controller',
 'Sight Controller / Anti-Martial':'Controller',
 'Snare grapple-controller':'Controller / Tank',
 'Brute / Grappler':'Tank',
 'Tank / Controller (denial)':'Tank / Controller',
 'mobile striker / evasive duelist / rule-Domain controller':'Striker / Controller',
 'Mobility Controller / Skirmisher':'Controller / Striker',
 'Skirmisher / blaster (movement-puzzle striker)':'Striker / Blaster',
 'Infiltrator / Adaptive Utility':'Utility',
 'infiltrator / escape artist':'Utility',
 'exploration / mobility':'Utility',
 'Divination / Reaction Support':'Utility / Support',
 'divination / support':'Utility / Support',
 'Battlefield Controller / Tactician':'Controller',
 'Controller / Tactical Support':'Controller / Support',
 'Commander / Formation Controller':'Support / Controller',
 'War-Leader Buffer':'Support',
 'Face / Controller (Enchanter)':'Controller',
 'Utility / rogue':'Utility / Striker',
}
OVR.update({'Striker (Counter)':'Striker','Utility Controller / Repositioner':'Utility / Controller',
 'Support / Vow Amplifier / Morale Anchor':'Support'})

FULL = {'Strength': 'STR', 'Dexterity': 'DEX', 'Constitution': 'CON',
        'Intelligence': 'INT', 'Wisdom': 'WIS', 'Charisma': 'CHA'}
SERIES = {'Seven Deadly Sins': 'The Seven Deadly Sins'}


def canon_role(raw):
    """Map a free-text role to the six-role list; None stays None."""
    if raw is None:
        return None
    r = html.unescape(raw).strip()
    if r in OVR:
        return OVR[r]
    out = []
    for seg in re.split(r'\s*/\s*|\s*\(|\)', r):
        if not seg:
            continue
        for name, pat in P:
            if re.search(pat, seg, re.I):
                if name not in out:
                    out.append(name)
                break
    return ' / '.join(out[:2]) if out else None


def canon_ce(v):
    """One spelling for CE ability: STR..CHA, or "X or Y (player's choice, locked at creation)"."""
    if v is None:
        return v
    w = v
    for a, b in FULL.items():
        w = re.sub(r'\b' + a + r'\b', b, w)
    m = re.match(r"^(STR|DEX|CON|INT|WIS|CHA)\s*(?:or|/)\s*(STR|DEX|CON|INT|WIS|CHA)"
                 r"(?: \(player's choice(?:, locked at creation)?\))?$", w)
    if m:
        return "%s or %s (player's choice, locked at creation)" % (m.group(1), m.group(2))
    return w if re.match(r'^(STR|DEX|CON|INT|WIS|CHA)$', w) else v


def canon_series(v):
    return SERIES.get(v, v)
