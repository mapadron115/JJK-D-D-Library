/* Shared by dossiers, Codex and builder. A linked figure is a search alias of one study path. */
(function (w) {
  'use strict';
  const migrations = w.TECHNIQUE_MIGRATIONS || {};
  const own = (o, name) => o && Object.prototype.hasOwnProperty.call(o,name) ? o[name] : undefined;
  const resolve = id => own(migrations.redirects,id) || id;
  // Player-facing rules for standalone figures. Keep the imported catalog intact.
  // Match by ability name so reordering or adding features cannot shift rulings.
  const displayRules = {
    "cleopatra": {
      "Terms": {
        "text": "As a bonus action, spend 1 CE to offer a bargain to one creature that can hear and understand you. Magical translation can provide understanding. State one available benefit and one specific, observable condition that the creature can fulfill within 1 hour. The creature can freely accept or decline. Accepting the bargain immediately grants its benefit and binds the creature to its condition for 1 hour or until the condition is fulfilled. A creature that willingly violates an accepted condition triggers Poison Rider. Declining a bargain has no consequence. A creature that cannot hear you is immune to your bargain features. Your technique save DC equals 8 + proficiency bonus (PB) + Charisma modifier."
      },
      "Opening Terms": {
        "text": "Choose one benefit when offering Terms. Restoration. The creature regains 1d8 + your Charisma modifier hit points. A creature can benefit from Restoration only once per short or long rest. Protection. The creature gains 1d8 + your Charisma modifier temporary hit points. Opportunity. The creature gains advantage on its next attack roll, ability check, or saving throw made within 1 hour."
      },
      "Court of Asps": {
        "text": "30-foot aura. 1 minute. At level 20, the aura stays active while you have CE. Enemies in the aura have disadvantage on saves against being charmed or frightened. Allies have advantage on Charisma checks. While Court of Asps is active, you can offer the same Terms to any number of eligible creatures within its aura using a single bonus action and spending 1 CE. Each creature independently accepts or declines the offer."
      },
      "Terms of Surrender": {
        "text": "As an action, spend 5 CE to offer Terms to a number of creatures up to your proficiency bonus that can hear and understand you. In addition to the benefits available through Opening Terms, you can offer to end one of the following conditions on an accepting creature. Choose charmed, frightened, or poisoned. Each creature independently accepts or declines the offer."
      }
    },
    "bruce-lee": {
      "The Final Draft": {
        "text": "When an attack would reduce you to 0 hit points, you can use your reaction and spend 10 CE to negate all damage from that attack. You can immediately make one unarmed strike against the attacker with advantage, provided it is within your reach. On a hit, the target takes 10d10 force damage and must succeed on a Constitution saving throw against your technique save DC or be stunned until the end of your next turn. After resolving this feature, you gain two levels of exhaustion. You can remove only one level of exhaustion gained from this feature per completed long rest. No other effect can remove these levels. Once you use this feature, you cannot use it again until you finish a long rest."
      }
    },
    "alan-turing": {
      "Imitation": {
        "text": "As modeled. Half the original, minimum 1 round. Cross-Compilation improves damage and save DC at level 6. Activate one stored model. Reduce each damage die by one step along d12 → d10 → d8 → d6 → d4. Reduce the save DC by 2. If the original ability allows you to select multiple targets, reduce its maximum number of targets by one, to a minimum of one. An ability that originally targets one creature retains that target. Reduce each area dimension by 5 feet, to a minimum of 5 feet. The ability affects all eligible creatures within the reduced area. You cannot imitate an excluded ability or an uncomputable model."
      },
      "Rapid Execution": {
        "text": "Once per round, you can activate Imitation as a bonus action by spending 2 CE in addition to its normal activation cost. All other restrictions and penalties associated with Imitation apply.",
        "cost_line": "Bonus action · Normal Imitation cost + 2 CE"
      }
    }
  };
  function playerFigure(entry) {
    const rules=own(displayRules,entry.id);
    if (!rules) return entry;
    const show=feature=>{
      const rule=feature && own(rules,feature.name);
      return rule ? {...feature,...rule} : feature;
    };
    return {...entry,features:entry.features.map(show),l20:show(entry.l20)};
  }
  function figures() {
    return (w.CODEX?.techniques || []).filter(e => !e.canonical_id).map(playerFigure);
  }
  function progression(entry) {
    if (!entry) return [];
    if (entry.features && entry.revision === 21 && !entry.canonical_id) {
      return entry.features.concat([entry.maximum,entry.domain,entry.l20])
        .filter(Boolean).sort((x,y)=>x.level-y.level).map(f=>({
          level:f.level,title:f.name,cost_line:f.cost_line||'',kind:f.kind,
          ...(f.domain_anchor?{domain_anchor:f.domain_anchor}:{}),
          rules:(f.cost_line ? f.cost_line+' · ' : '')+f.text,
          pinnacle:['maximum','domain'].includes(f.kind) ? f.kind : ''
        }));
    }
    return own(w.DOSSIER_LEVELS,entry.canonical_id||entry.id) || [];
  }
  function registerFigures() {
    const rows=w.DOSSIER_LEVELS=w.DOSSIER_LEVELS||{};
    figures().filter(e=>e.revision===21).forEach(e=>{rows[e.id]=progression(e)});
  }
  function tenShadowLimits(level) {
    return {slots:level>=11?3:level>=3?2:1,freeCommands:level>=11?2:level>=6?1:0};
  }
  function opening(id,lv,ordinary,radius) {
    let cost=ordinary, note='',manual=false;
    if (['e146','e147','e151','e153'].includes(id)) cost-=10;
    if (id==='e036') {
      cost-=lv>=18?14:lv>=11?12:10;
      note='Requires '+(lv>=18?3:lv>=11?4:5)+' temporary CE. Use the arena tracker.';
      if(lv>=18)radius=Math.max(120,radius);
      manual=true;
    }
    if (id==='e162') {
      cost=Math.min(lv>=18?4:lv>=11?5:6,ordinary-14);
      radius=Math.max(radius,lv>=18?120:lv>=11?90:0);
    }
    if(id==='e100')cost-=12;
    if(id==='e274'){manual=true;note='Use the Stored Luck tracker to roll the variable cost and resolve calls.';}
    if(id==='e541'){manual=true;note='Open and deal in the deck tracker.';}
    if(id==='e182') radius=Math.max(90,radius);
    if(id==='e198') note='False Dawn is a rules Domain. Pick one eligible watcher. First to six closes the Domain. Caster victory grants Apex Predator for one minute before Burnout and exhaustion. Otherwise apply both immediately. No sure-hit.';
    if(id==='e012') {note='Two standard openings free per long rest. Pay the listed price after both.';manual=true}
    if(id==='e052') {note='Requires at least one lifetime Bloom.';manual=true}
    if(id==='e037') {note='Meet the open-barrier prerequisite. Follow First Ignition for the initial reaction.';manual=true}
    if(id==='e045') note='Open edges at any Refinement.';
    return {price:Math.max(1,cost),radius,note,manual};
  }
  function migrate(c) {
    if (!Array.isArray(c.techniques)) return c;
    const copied={};
    const backup = field => {
      if(c[field] !== undefined && !own(copied,field)) copied[field]=JSON.parse(JSON.stringify(c[field]));
    };
    const seen=new Set(),originals=new Set(),destinations=new Set(),pending=new Set(c.retrainFeats||[]);
    const before=c.techniques;
    const active=[];
    let converted=false;
    for(const t of before) {
      if (!t || typeof t.id!=='string') { active.push(t); continue }
      const from=t.id, id=resolve(from);
      originals.add(from);
      destinations.add(id);
      const linked=(w.CODEX?.techniques||[]).some(f=>f.id===from&&f.canonical_id===id);
      const to=from!==id||linked?'originals':t.catalog;
      if (id!==from || t.catalog!==to || seen.has(id)) {
        backup('techniques');
        converted=true;
      }
      if(!seen.has(id))active.push(Object.assign({},t,{id,catalog:to}));
      seen.add(id);
      for(const key of new Set([from,id])) {
        const record=own(c.grants,key);
        if(!record||typeof record!=='object')continue;
        const rename=own(migrations.grants,id)||{};
        const list=own(w.DOSSIER_LEVELS,id)||[];
        if (key!==id && !own(c.grants,id)) {backup('grants'); c.grants[id]={}}
        const dest=own(c.grants,id);
        for(const [prop,val] of Object.entries(record)) {
          if (!val || ['__proto__','constructor','prototype'].includes(prop))continue;
          let fixed=prop;
          if(prop.startsWith('early:'))fixed='early:'+(own(rename,prop.slice(6))||prop.slice(6));
          if(['domain','maximum'].includes(prop)){
            const first=list.find(row=>row.kind===prop);
            if(first)fixed='early:'+first.title;
          }
          if((key!==id || prop!==fixed) && !own(dest,fixed)){
            backup('grants');
            dest[fixed]=val;
          }
          // Converted grants have one switch. Clearing it must persist across reloads.
          if(prop!==fixed && key===id){backup('grants');delete dest[prop]}
        }
        if(key!==id){backup('grants');delete c.grants[key]}
      }
    }
    if(converted)c.techniques=active;
    const sourceIds=[...new Set([...originals,...destinations])];
    function name(n,field){
      if(typeof n!=='string'||!n)return n;
      const replacements=new Set();
      for(const key of sourceIds) {
        const f=own(own(migrations.feats,key),n);
        if(f)replacements.add(f);
        if(own(migrations.retrain,key)?.includes(n))pending.add(n);
      }
      if(replacements.size!==1){if(replacements.size>1)pending.add(n);return n}
      backup(field);
      return [...replacements][0];
    }
    if(Array.isArray(c.feats))c.feats=c.feats.map(n=>name(n,'feats'));
    if(c.backgroundFeat)c.backgroundFeat=name(c.backgroundFeat,'backgroundFeat');
    if(c.ancestryPicks?.sorcererFeat)c.ancestryPicks.sorcererFeat=name(c.ancestryPicks.sorcererFeat,'ancestryPicks');
    for(const k of ['asiFeat','tlFeat'])for(const [lv,n] of Object.entries(c[k]||{}))c[k][lv]=name(n,k);
    for(const v of Object.values(c.featSkills||{}))if(v?.feat)v.feat=name(v.feat,'featSkills');
    if (Object.keys(copied).length)c.beforeRevision21=Object.assign({},copied,c.beforeRevision21||{});
    if(pending.size)c.retrainFeats=[...pending];
    return c;
  }
  w.RitualTechniques={resolve,figures,progression,registerFigures,opening,migrate,tenShadowLimits};
})(window);
