/* Shared by dossiers, Codex and builder. A linked figure is a search alias of one study path. */
(function (w) {
  'use strict';
  const migrations = w.TECHNIQUE_MIGRATIONS || {};
  const own = (o, name) => o && Object.prototype.hasOwnProperty.call(o,name) ? o[name] : undefined;
  const resolve = id => own(migrations.redirects,id) || id;
  function figures() {
    return (w.CODEX?.techniques || []).filter(e => !e.canonical_id);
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
