/* Interactive screen layer. Preserve every ordinary sheet section in its original
   order for printing. Reuse the sheet's own spending and rest event handlers. */
(function(w){
  'use strict';
  const $=id=>document.getElementById(id);
  const sgn=n=>n>=0?'+'+n:String(n);
  const bound=(n,min,max)=>Math.max(min,Math.min(Number.isFinite(+n)?Math.floor(+n):min,max));
  const die=n=>1+Math.floor(Math.random()*n);
  const tabs=[['actions','Actions'],['checks','Checks'],['trackers','Trackers'],['paths','Techniques'],['features','Features'],['notes','Gear & notes'],['all','All']];
  const sessions=new Map();
  let cleanup;
  function unmount(){if(cleanup)cleanup();cleanup=null}
  function mount(sheet,d){
    unmount();
    const ra=w.RitualArchive;
    if(!ra||!sheet||sheet.classList.contains('rs-live'))return;
    const {esc,icon}=ra;
    const query=(sel,base=sheet)=>base.querySelector(sel);
    const els=(sel,base=sheet)=>Array.from(base.querySelectorAll(sel));
    const panel=(className,html='',tag='div')=>{const el=document.createElement(tag);el.className=className;el.innerHTML=html;return el};
    const controls=new AbortController(),opts={signal:controls.signal};
    const session=sessions.get(d.id)||{log:[],tab:'actions',adv:'normal',actionFilter:'all',find:'',skills:'',track:'all'};
    sessions.set(d.id,session);
    const mobile=matchMedia('(max-width:900px)');
    const sections=els(':scope>.sheet-sec'),quick=query('.qrsec'),trackers=$('trackerSec');
    const paths=d.paths;
    const portrait=({'e018':'plate-gojo.jpg','e014':'plate-itadori.jpg','e031':'plate-kugisaki.jpg'})[paths[0]?.id]||paths[0]?.img;
    const image=portrait&&/^[\w.-]+\.(?:jpg|jpeg|webp|png)$/i.test(portrait)?
      '<img class="rs-portrait" src="assets/img/'+esc(portrait)+'" width="123" height="81" alt="">':
      '<span class="rs-monogram" aria-hidden="true">'+esc(d.name.charAt(0).toUpperCase())+'</span>';
    const diceButton=(name,bonus,label,kind='test',title=name)=>
      '<button type="button" class="rs-roll" data-check="'+esc(name)+'" data-mod="'+esc(bonus)+'" data-type="'+kind+'" title="Roll '+esc(title)+'">'+label+'</button>';
    function scoreRows(){
      return '<div class="rs-ability">'+d.ability.map(a=>diceButton(a.name+' check',a.modifier,'<span>'+a.key+'</span><b>'+sgn(a.modifier)+'</b><small>'+a.value+'</small>')).join('')+'</div>';
    }
    const defense=(n,label,tip='')=>'<div class="rs-defense" title="'+esc(tip||label)+'"><b>'+esc(n)+'</b><span>'+esc(label)+'</span></div>';
    const defenses='<div class="rs-defenses">'+defense(d.ac,'AC','Armor Class')+
      diceButton('Initiative',d.initiative,'<b>'+sgn(d.initiative)+'</b><span>Initiative</span>')+
      defense(d.speed+' ft','Speed')+defense(sgn(d.proficiency),'Prof.','Proficiency bonus')+
      defense(d.passive,'Perception','Passive Perception')+(d.dc==null?'':defense(d.dc,d.ceLabel+' DC','Save DC for techniques'))+'</div>';
    const resource=(hp)=>{
      const max=hp?d.hp:d.ce,name=hp?'HP':d.ceLabel,code=hp?'hp':'ce';
      return `<div class="rs-pool rs-${code}">
        <div class="rs-pool-title"><strong>${hp?'Hit points':d.ceLabel==='RCE'?'Reverse energy':'Cursed energy'}</strong>
        <b><span id="rs-${code}-value">${max}</span> / ${max}</b>${hp?'<span id="rs-temp-value"></span>':''}</div>
        <div class="rs-meter" role="meter" aria-label="${name}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${max}"><i></i></div>
        <div class="rs-unit-row">
          <input type="number" min="1" step="1" max="99999" value="1" id="rs-${code}-amount" aria-label="${name} amount" inputmode="numeric">
          <button type="button" data-pool="${hp?'trkDmg':'trkCeSpend'}">${hp?'Damage':'Spend'}</button>
          <button type="button" data-pool="${hp?'trkHeal':'trkCeRecover'}">${hp?'Heal':'Recover'}</button>
          ${hp?'<button type="button" data-pool="trkTempSet" title="Set temporary hit points to the entered amount">Temp</button>':''}
        </div></div>`;
    };
    const hud=panel('rs-hud no-print',`
      <section class="rs-character" aria-label="Character">
        <div class="rs-identity">${image}<div><div class="rs-level">Level ${d.level} <span>·</span> ${esc(d.classes.replace(new RegExp(' '+d.level+'$'),''))}</div><h2>${esc(d.name)}</h2>
          <div class="rs-lineage">${esc([d.lineage,...paths.map(p=>p.title)].filter(Boolean).join(' · '))}</div></div></div>
        <div class="rs-sheet-actions">
          <button type="button" data-action="save">${icon('save',16)}Save</button>
          <select aria-label="Edit character step" id="rs-edit"><option value="">Edit</option>${d.steps.slice(0,8).map((s,i)=>'<option value="'+(i+1)+'">'+(i+1)+' · '+esc(s)+'</option>').join('')}</select>
          <button type="button" data-action="print" title="Print combat sheet or full reference">${icon('printer',16)}Print</button>
          <button type="button" data-action="back" title="Your sorcerers">${icon('users-round',17)}Characters</button>
        </div>
      </section>
      <div class="rs-strip">${scoreRows()}${defenses}</div>
      <div class="rs-pools">${resource(true)}${d.ce===null?'':resource(false)}
        <div class="rs-rest"><button type="button" data-action="short">Short rest</button><button type="button" data-action="long">Long rest</button></div>
      </div>
      <div class="rs-toolbar">
        <div class="rs-roll-modes" role="group" aria-label="D20 roll mode">
          <button type="button" data-mode="dis" title="Disadvantage">Disadvantage</button>
          <button type="button" data-mode="normal">Normal</button>
          <button type="button" data-mode="adv" title="Advantage">Advantage</button>
        </div>
        <button type="button" id="rs-last" data-action="history" aria-live="polite">Click a modifier to roll</button>
        <button type="button" data-action="history" class="rs-open-log">${icon('dices',18)} Dice &amp; history</button>
      </div>
    `);
    const layout=panel('rs-layout');
    const comp=panel('rs-comp');
    const nav=panel('rs-tabs no-print',tabs.map(([key,name])=>'<button type="button" data-rstab="'+key+'" aria-pressed="false">'+name+'</button>').join(''),'nav');
    nav.setAttribute('aria-label','Sheet sections');
    function checkRow(s,stat){
      const text=stat?s.name+' save':s.name,amount=stat?s.save:s.bonus;
      return '<button type="button" class="rs-skill" data-check="'+esc(text)+'" data-mod="'+amount+'" title="Roll '+esc(text)+(s.expert?' with expertise':s.trained?' with proficiency':'')+'">'+
        '<i class="'+(s.expert?'rs-double':s.trained?'rs-trained':'')+'" aria-hidden="true"></i><span>'+esc(s.name)+'</span>'+
        (stat?'':'<small>'+s.key+'</small>')+'<b>'+sgn(amount)+'</b></button>';
    }
    const checks=panel('rs-checks no-print',`<section><h3>Saving throws</h3>${d.ability.map(s=>checkRow(s,true)).join('')}</section>
      <section><h3>Skills</h3><input id="rs-skill-search" type="search" placeholder="Find a skill" aria-label="Find a skill">
        <div id="rs-skills">${d.skills.map(s=>checkRow(s,false)).join('')}</div><p id="rs-no-skill" hidden>No matches</p>
        <div class="rs-legend"><span><i class="rs-trained"></i> Proficient</span> <span><i class="rs-double"></i> Expertise</span></div>
        <p>Rolls include listed proficiency and expertise. Apply situational effects at the table.</p>
      </section>`,'aside');
    const log=panel('rs-dice no-print',`<header><h2>Dice &amp; history</h2><button type="button" data-action="close" aria-label="Close dice">${icon('x',20)}</button></header>
      <form id="rs-roll-form">
        <div class="rs-roller">
          <label>Count<input type="number" value="1" min="1" max="100" required id="rs-dice-count"></label>
          <label>Die<select id="rs-die">${[4,6,8,10,12,20,100].map(v=>'<option value="'+v+'"'+(v===20?' selected':'')+'>d'+v+'</option>').join('')}</select></label>
          <label>Modifier<input type="number" id="rs-bonus" min="-999" max="999" value="0" required></label>
          <button type="submit">Roll</button>
        </div>
      </form>
      <p class="rs-caption">Custom dice use straight rolls. Check and attack buttons use your selected d20 mode.</p>
      <div id="rs-history" role="log"></div><div class="rs-history-foot">Last 30 rolls in this tab <button type="button" data-action="clear">Clear</button></div>`,'dialog');
    log.setAttribute('aria-label','Dice and roll history');
    sheet.classList.add('rs-live');
    layout.append(checks,comp);comp.append(nav);
    for(const section of sections){
      const name=query(':scope>h3',section)?.textContent||'';
      const group=section===quick?'actions':section===trackers||section.id==='shikSec'?'trackers':
        section.id==='jrnlSec'||/Details|Equipment|Inventory/.test(name)?'notes':
        /Cursed Technique|Manuscripts|Technique[s]?\b/.test(name)?'paths':'features';
      section.dataset.rsSection=group;comp.append(section);
    }
    sheet.prepend(hud);sheet.append(layout,log);
    const controlsBar=panel('rs-view-options no-print',`<button type="button" data-action="export">${icon('download',16)} Export backup</button>
      <button type="button" data-action="new">New character</button><a href="rules.html#cheat" target="_blank" rel="noopener">Quick reference ↗</a>`);
    sheet.append(controlsBar);
    const pathLinks=new Map(paths.map(p=>[p.id,p.url]));
    const pathQuick=panel('rs-path-links no-print',paths.map(p=>'<a href="'+esc(p.url)+'" target="_blank" rel="noopener">'+esc(p.title)+' ↗</a>').join(''));
    if(paths.length){
      pathQuick.dataset.rsSection='paths';nav.after(pathQuick);
    }
    const hand=d.attack;
    const basicAttack=(name,bonus,hint)=>diceButton(name,bonus,'<span>'+esc(name)+'</span><b>'+sgn(bonus)+'</b><small>'+esc(hint)+'</small>','attack',name+' attack');
    const summary=panel('rs-attack-row no-print',
      basicAttack('Melee',hand.toHit,'Weapon die '+sgn(hand.strM))+
      basicAttack('Ranged',hand.toHitR,'Weapon die '+sgn(hand.dexM))+
      (d.ce===null?'':basicAttack(d.ceLabel+' attack',d.ceAttack,d.ceLabel+' save DC '+d.dc)));
    const foldAttack=panel('rs-attack-info no-print','<summary>'+hand.attacks+' attack'+(hand.attacks===1?'':'s')+' per Attack action on your turn'+(hand.conditional.length?' · See conditions':' · Details')+'</summary>','details');
    const originalAttack=query('.qr-attack',quick);
    foldAttack.append(originalAttack.cloneNode(true));
    const actionFilter=panel('rs-action-tools no-print',`<label class="rs-find">${icon('search',17)}<input type="search" placeholder="Find an action or feature" id="rs-find" aria-label="Find an action or feature" maxlength="130"></label><select id="rs-kind" aria-label="Action economy"><option value="all">All timings</option></select>`);
    const noResult=panel('rs-no-match no-print','No matching actions. Try a different timing or search term.');
    quick.prepend(summary,foldAttack,actionFilter,noResult);
    const bucketNames={action:'Action',bonus:'Bonus action',reaction:'Reaction',fullturn:'Full turn',movement:'Movement',free:'Free',other:'Limited / special',passive:'Passive & triggers'};
    const bucketKeys=Object.keys(bucketNames).filter(k=>d.actions[k]?.length);
    // Favorites live in this character's tracker record, so a backup carries them.
    const picks=Array.isArray(d.state()?.actionStars)?d.state().actionStars.filter(k=>typeof k==='string'):[];
    const stars=new Set(picks),library=new Map();
    const favorites=panel('rs-favorites no-print','<button type="button" id="rs-stars" aria-pressed="false"></button><span>Star actions to keep them on your one-page sheet.</span>');
    actionFilter.after(favorites);
    function refreshStars(){
      for(const row of els('[data-rs-item]',quick)){
        const pin=query('.rs-star',row);if(!pin)continue;
        const on=stars.has(row.dataset.rsItem);
        pin.setAttribute('aria-pressed',String(on));
        pin.title=on?'Remove from favorites':'Add to favorites';
        pin.textContent=on?'★':'☆';
      }
      const count=Array.from(library.keys()).filter(key=>stars.has(key)).length;
      if(!count)session.onlyStars=false;
      $('rs-stars').textContent='★ Favorites · '+count;
      $('rs-stars').setAttribute('aria-pressed',String(!!session.onlyStars));
      $('rs-stars').disabled=!count;
    }
    function makeFavorite(row,a,timing){
      const key=JSON.stringify([a.src,a.name]);
      row.dataset.rsItem=key;
      library.set(key,{...a,timing});
      const button=panel('rs-star no-print','','button');
      button.type='button';button.setAttribute('aria-label','Favorite '+a.name);
      const heading=query('.qr-name',row)||row;
      heading.prepend(button);
      button.onclick=()=>{
        const on=stars.has(key);
        if(on)stars.delete(key);else stars.add(key);
        if(!trackers.saveStars([...stars]))feedback('Unable to store favorites on this device.');
        refreshStars();filterActions();
      };
    }
    $('rs-stars').onclick=()=>{session.onlyStars=!session.onlyStars;refreshStars();filterActions()};
    const printOptions=panel('rs-format no-print',
      '<header><h2 id="rs-format-title">Print character</h2><button type="button" aria-label="Close print options">'+icon('x',18)+'</button></header>'+
      '<button type="button" data-print-type="combat"><b>One-page combat sheet</b><span>Current HP, energy, checks and up to eight favorite actions. Use portrait orientation.</span></button>'+
      '<button type="button" data-print-type="full"><b>Full character reference</b><span>All printable sections and rules, including actions outside the current filter.</span></button>','dialog');
    printOptions.setAttribute('aria-labelledby','rs-format-title');sheet.append(printOptions);
    const paper=document.createElement('article');paper.id='rs-paper';
    function combatPage(){
      const clip=(v,n)=>{const s=String(v??'').trim();return esc(s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'')+'…':s)};
      const header=(s,txt='')=>'<h3>'+s+(txt?'<small>'+esc(txt)+'</small>':'')+'</h3>';
      const item=(a,b,info='')=>'<div><span>'+esc(a)+'</span><b>'+esc(b)+'</b><small>'+esc(info)+'</small></div>';
      const line=(s,k,b,trained,expert)=>'<div class="rp-line"><i class="'+(expert?'expert':trained?'trained':'')+'"></i><span>'+esc(s)+'</span><small>'+esc(k)+'</small><b>'+esc(sgn(b))+'</b></div>';
      const mark=Array.from(stars).map(k=>library.get(k)).filter(Boolean).slice(0,8);
      const options=Array.from(library.values()).filter(a=>a.timing!=='passive'&&!a.name.startsWith('Roadmap'));
      const priority=a=>paths.some(p=>a.src===p.title)?0:a.ce!=null?1:2;
      const focus=mark.length?mark:options.sort((a,b)=>priority(a)-priority(b)).slice(0,8);
      const data=d.state();
      let actions='';
      for(const a of focus){
        const timing=bucketNames[a.timing],raw=String(a.cost||'').replace(/^Req: .*/,'');
        const cost=raw.replace(/^(?:bonus action|action|reaction|passive|free|movement|full[ -]turn)(?:\s*·\s*|$)/i,'');
        const short=String(a.one||'').replace(raw+' · ','');
        const detail=cost||(short&&short!==raw?short:a.src);
        actions+='<div class="rp-move"><div><b>'+clip(a.name,44)+'</b><strong>'+esc(timing)+'</strong></div><span>'+clip(detail,69)+'</span></div>';
      }
      paper.innerHTML=`<header><div><small>Ritual Archive &nbsp; / &nbsp; Character sheet</small><h1>${clip(d.name,35)}</h1></div>
      <div><b>Level ${d.level} &nbsp; · &nbsp; ${clip(d.classes.replace(new RegExp(' '+d.level+'$'),''),32)}</b><div>${clip(d.lineage,34)}</div></div></header>
      <div class="rp-path">${clip(paths.map(p=>p.title).join('  /  ')||'No innate technique',92)}</div>
      <div class="rp-six">${d.ability.map(a=>item(a.key,sgn(a.modifier),'('+a.value+')')).join('')}</div>
      <div class="rp-six rp-secondary">${item('AC',d.ac)}${item('Initiative',sgn(d.initiative))}${item('Speed',d.speed+' ft')}${item('Proficiency',sgn(d.proficiency))}${item('Passive Perception',d.passive)}${item('Technique DC',d.dc??'—')}</div>
      <div class="rp-pools">${item('Hit points',$('rs-hp-value').textContent+' / '+d.hp,'Temp '+(data.tempHp||0))}${d.ce==null?item('Exhaustion',data.exhaustion||0):item(d.ceLabel+' reserve',$('rs-ce-value').textContent+' / '+d.ce,'Attack '+sgn(d.ceAttack))}<div class="rp-death"><b>Death saves</b><div>Success <i></i><i></i><i></i></div><div>Failure <i></i><i></i><i></i></div></div></div>
      <div class="rp-cols"><section>${header('Saving throws')}
      ${d.ability.map(a=>line(a.name,'',a.save,a.trained)).join('')}
      ${header('Skills')}
      ${d.skills.map(s=>line(s.name,s.key,s.bonus,s.trained,s.expert)).join('')}
      <div class="rp-key"><i class="trained"></i> Proficient &nbsp; <i class="expert"></i> Expertise</div>
      </section><section>${header('Attack action',hand.attacks+' on your turn')}
      <div class="rp-attacks"><span>Melee <b>${sgn(hand.toHit)}</b></span><span>Ranged <b>${sgn(hand.toHitR)}</b></span><span>Unarmed <b>${esc(hand.martialDie||'1')} ${sgn(hand.strM)}</b></span></div>
      ${header(mark.length?'Favorite actions':'Actions',mark.length?'Up to eight starred':'Technique actions first')}
      <div class="rp-moves">${actions}</div>
      ${header('Conditions & notes')}
      <div class="rp-write">${clip((data.conditions||[]).join(', '),62)}</div><div class="rp-write"></div><div class="rp-write"></div>
      </section></div><footer>Use the full sheet for conditional attacks, discounts, triggers and restrictions. &nbsp; · &nbsp; JJK 5e</footer>`;
      document.body.append(paper);document.body.classList.add('rs-print-combat');
    }
    function clearPaper(){paper.remove();document.body.classList.remove('rs-print-combat')}
    printOptions.onclick=ev=>{
      const choice=ev.target.closest('button');
      if(!choice&&ev.target!==printOptions)return;
      printOptions.close();
      const mode=choice?.dataset.printType;
      if(!mode)return;
      if(mode==='combat')combatPage();
      $('btnPrint').click();
    };
    w.addEventListener('afterprint',clearPaper,opts);

    // A single rule can give several legal timings. Keep one spend button,
    // one favorite and one printed entry. Filter by all explicit alternatives.
    const timingSet=new Set(bucketKeys);
    function timings(primary,price,rules){
      const result=new Set([primary]);
      const plain=String(price||'').toLowerCase();
      const clauses=plain.replace(/\b(?:no|without (?:an?|using (?:an?|your))) (?:additional |extra )?(?:bonus action|action|reaction)\b/g,'');
      if(/\bbonus action\b/.test(clauses))result.add('bonus');
      if(/\b(?:triggered )?reaction\b/.test(clauses))result.add('reaction');
      if(/^(?:movement)\b/.test(clauses))result.add('movement');
      if(/\battack replacement\b|\breplaces? (?:one|an?) (?:\w+ )?attack\b/.test(clauses))result.add('action');
      const ordinary=clauses.replace(/\b(?:bonus|full[ -]turn|enemy|additional|extra|same|attack) action\b/g,'');
      if(/(?:^|[·:,]\s*|\bor |\bemp )action\b/.test(ordinary))result.add('action');
      // Named submoves in longer records sometimes carry their own price.
      for(const m of String(rules||'').matchAll(/(?:^|[.\n]\s*)(bonus action|action|reaction),\s*(?:\d+|PB|X)\s*CE\b/gi)){
        result.add(m[1].toLowerCase().split(' ')[0]);
      }
      for(const k of result)timingSet.add(k);
      return [...result].join(' ');
    }
    // Keep paying for activation separate from rolling on a hit. A multi-part
    // rule exposes its individual dice so optional riders are never automatic.
    // One healing attack per use. The ordinary Dosage die remains a damage roll.
    function openDosage(){
      const zone=trackers.dosageZone();
      const crit=20-(zone.active?Math.min(5,zone.chain):0);
      const mode=zone.active?(session.adv==='dis'?'normal':'adv'):session.adv;
      const dlg=panel('rs-dice rs-dosage no-print',
        '<header><h2>Dosage · Healing</h2><button type="button" aria-label="Close">×</button></header>'+
        '<div class="rs-dose-body"><div class="rs-dose-step"></div><div role="status"></div><div class="rs-dose-actions"></div></div>','dialog');
      dlg.setAttribute('aria-label','Dosage healing');
      sheet.append(dlg);
      const step=query('.rs-dose-step',dlg),out=query('[role=status]',dlg),buttons=query('.rs-dose-actions',dlg);
      query('header button',dlg).onclick=()=>dlg.close();
      dlg.onclose=()=>dlg.remove();
      function action(label,fn){
        const btn=panel('',label,'button');
        btn.type='button';
        btn.onclick=()=>{if(dlg.open && btn.isConnected)fn(btn)};
        buttons.append(btn);
      }
      let attack='',confirm='',resolved=false;
      function finish(kind,flash=false){
        if(resolved)return;
        resolved=true;
        const dice=kind==='miss'?[]:kind==='critical'?[die(10),die(10)]:[die(10)];
        const base=dice.reduce((n,v)=>n+v,0),total=base*(flash?3:1);
        const title=flash?'White Flash':kind==='critical'?'Dosage critical':kind==='miss'?'Dosage miss':'Dosage healing';
        const parts=[attack,confirm,dice.length?dice.length+'d10 ['+dice.join(', ')+']'+(flash?' × 3':''):''].filter(Boolean).join(' · ');
        step.textContent=parts;
        out.textContent=title+' · '+total+' temp HP';
        buttons.replaceChildren();
        if(flash){
          const gained=trackers.whiteFlash();
          out.textContent+=' · +1 breakthrough · Zone ×'+gained.chain+' · +'+gained.ce+' CE';
        }
        session.log.unshift({title,parts,total});
        session.log.length=Math.min(30,session.log.length);history();
        if(total)action('Add to my temp HP',b=>{
          b.disabled=true;
          $('trkTemp').value=Number($('trkTemp').value)+total;
          $('trkTempSet').click();
          b.textContent='Added to my sheet';
        });
        action('Done',()=>dlg.close());
      }
      const range=n=>n>=20?'20':n+'–20';
      step.innerHTML='<p>Ranged CE attack '+sgn(d.ceAttack)+' · '+({normal:'Normal',adv:'Advantage',dis:'Disadvantage'})[mode]+
        (zone.active?' · Zone +1d4':'')+' · Crit '+range(crit)+'</p>'+
        '<p>Hit 1d10 · Crit 2d10 · White Flash triples the critical total and grants one breakthrough.</p>'+
        (d.level>=6?'<label>Metastatic Flowstate <input type="number" required step="1" value="0" aria-label="Confirmation threshold adjustment"></label><small>Adjust the required roll by +1 or −1 per organ failure. Use 0 for no change.</small>':'');
      const adjust=query('input',step);
      function threshold(){
        const needed=crit+Number(adjust?.value||0);
        out.textContent='Confirmation · '+range(Math.max(1,needed))+(needed>20?' and DC '+(needed-10)+' concentration save':'');
        return needed;
      }
      if(adjust)adjust.oninput=threshold;
      threshold();
      action('Roll attack',()=>{
        if(adjust && !adjust.reportValidity())return;
        const needed=threshold();
        const dice=mode==='normal'?[die(20)]:[die(20),die(20)];
        const natural=mode==='dis'?Math.min(...dice):Math.max(...dice);
        const bonus=zone.active?die(4):0;
        attack='Attack ['+dice.join(', ')+'] '+sgn(d.ceAttack)+(bonus?' + '+bonus+' (Zone)':'')+' = '+(natural+d.ceAttack+bonus);
        buttons.replaceChildren();
        if(natural===1)return finish('miss');
        if(natural<crit){
          step.textContent=attack;
          out.textContent='Did the attack hit?';
          action('Hit',()=>finish('hit'));
          action('Miss',()=>finish('miss'));
          return;
        }
        const check=die(20);
        confirm='Confirmation '+check+' (needs '+Math.min(needed,20)+'+)';
        if(check<Math.min(needed,20))return finish('critical');
        if(needed<=20)return finish('critical',true);
        const dc=10+(needed-20);
        step.textContent=attack+' · '+confirm;
        out.innerHTML='<label>Concentration save total (DC '+dc+') <input type="number" required step="1"></label>';
        const save=query('input',out);
        action('Resolve save',()=>{
          if(!save.reportValidity())return;
          confirm+=' · Save '+save.value+' vs DC '+dc;
          finish('critical',save.valueAsNumber>=dc);
        });
        save.focus();
      });
      action('Heal 1d10 only',()=>finish('hit'));
      dlg.showModal();
    }

    function diceForRule(row,a,detail){
      const text=detail?.rules||a.one||'';
      const choices=new Set();
      const bar=panel('rs-rule-rolls no-print');
      const modifier=d.ceAttack==null?0:d.ceAttack-d.proficiency;
      const letters={};for(const stat of d.ability)letters[stat.key]=stat.modifier;
      const pattern=/\b(\d{1,2})?d(100|20|12|10|8|6|4)\b(?:\s*\+\s*(?:(CE|CHA|WIS|INT|DEX|STR|CON)\s+(?:modifier|mod)\b|(PB)\b|(\d{1,2})(?![\w])))?/gi;
      for(const m of text.matchAll(pattern)){
        const pre=text.slice(Math.max(0,m.index-65),m.index);
        const tail=text.slice(m.index+m[0].length,m.index+m[0].length+85);
        const kind=tail.match(/^\s*(?:points? of )?(acid|bludgeoning|cold|fire|force|lightning|necrotic|piercing|poison|psychic|radiant|slashing|thunder|damage|healing|HP)\b/i)?.[1]||'';
        if(!kind&&!/\b(?:deals?|takes?|taking|inflicts?|damage|hit for|heals?|restores?|absorbs?|add|extra|one more)\b[^.!?\n]{0,38}$/i.test(pre)&&!/\bdamage\b/i.test(tail.split(/[.;\n]/)[0]))continue;
        if(!kind&&m[2]==='20'||/\b(?:roll|check|on a|natural|table|save)\s*$/i.test(pre)&&!kind)continue;
        if(/(?:×|\*|per)\s*$/i.test(pre)&&!m[1])continue;
        const qty=Number(m[1]||1),sides=Number(m[2]),stat=m[3]?.toUpperCase();
        const bonus=stat==='CE'?modifier:stat?letters[stat]:m[4]?d.proficiency:Number(m[5]||0);
        if(!qty||!Number.isFinite(bonus))continue;
        const label=qty+'d'+sides+(bonus?' '+sgn(bonus):'')+(kind?' '+kind:/one more\s*$/i.test(pre)?' extra':'');
        if(choices.has(label))continue;
        choices.add(label);
        const button=panel('rs-rule-die',icon('dices',15)+' Roll '+esc(label),'button');
        button.type='button';button.title=pre.slice(-42)+m[0]+tail.slice(0,44)+' · Roll only, no CE spent';
        button.onclick=()=>roll(a.name+' · '+label,qty,sides,bonus);
        bar.append(button);
      }
      if(choices.size){
        if(choices.size>1)bar.append(panel('rs-parts','Separate rolls · use only the applicable dice','small'));
        row.append(bar);
      }
    }

    const buckets=els('.qr-bucket',quick);
    for(const [i,bucket] of buckets.entries()){
      const key=bucketKeys[i];if(!key)continue;
      bucket.dataset.timing=key;
      const also=panel('rs-alternate no-print','','span');
      also.hidden=true;query('h4',bucket)?.prepend(also);
      const entries=els('.qr-entry,.qr-plist > li',bucket);
      for(const [j,row] of entries.entries()){
        const a=d.actions[key][j];if(!a)continue;
        makeFavorite(row,a,key);
        const detail=a.detail;
        const price=a.cost&&!a.cost.startsWith('Req: ')?a.cost:'';
        row.dataset.rsTimings=timings(key,price,detail?.rules);
        if(price&&!detail?.rules&&!query('.qr-spend',row)&&!a.one?.startsWith(price)){
          const tag=panel('rs-cost no-print',esc(price));query('.qr-name',row)?.after(tag);
        }
        row.dataset.search=ra.norm([a.name,a.src,price,a.one,detail?.rules].join(' '));
        const dosage=detail?.pathId==='e562' && trackers?.whiteFlash && [1,3].includes(detail.level);
        if(dosage){
          const bar=panel('rs-rule-rolls no-print');
          const heal=panel('rs-rule-die','Heal · White Flash','button');
          heal.type='button';heal.onclick=openDosage;
          bar.append(heal);row.append(bar);
        }
        if(!dosage || detail.level!==3)diceForRule(row,a,detail);
        const layout = detail?.pathId==='e562' ? window.vitalLinkLayout?.(detail.level,detail.rules)
          : window.RARuleLists?.format(detail?.rules);
        if(detail?.rules){
          const heading=query('.qr-name',row);
          const more=panel('rs-ability-text no-print','<summary></summary><p></p>','details');
          const summary=query('summary',more);
          const p=query('p',more),s=detail.rules;
          // Keep the compact reference for print. Controls stay outside the toggle.
          for(const button of els('button',heading))row.insertBefore(button,heading);
          heading.classList.add('rs-print-reference');
          query('.qr-one',row)?.classList.add('rs-print-reference');
          summary.append(panel('rs-rule-name',esc(a.name),'span'));
          if(a.src)summary.append(' ',panel('qr-src',esc(a.src),'span'));
          const cost=String(a.cost||'');
          if(cost && (!query('.qr-spend',row)||!s.startsWith(cost)||a.domain))summary.append(panel('rs-rule-cost',esc(cost),'span'));
          const url=pathLinks.get(detail.pathId);
          if(url)more.append(panel('rs-rule-source','<a href="'+esc(url)+'" target="_blank" rel="noopener">Open dossier</a>'));
          const benefits=query('.domain-benefits',row);
          if(benefits){
            benefits.classList.add('rs-print-reference');
            const block=panel('domain-benefits','');
            block.append(panel('',esc(query('summary',benefits).textContent),'strong'),query('ul',benefits).cloneNode(true));
            p.after(block);
          }
          let offset=0;
          for(const m of s.matchAll(/\b(\d{1,2})d(4|6|8|10|12|20|100)\b/gi)){
            p.append(s.slice(offset,m.index));
            const b=document.createElement('button');b.type='button';b.dataset.die=m[2];b.dataset.qty=m[1];b.textContent=m[0];b.title='Roll '+m[0];p.append(b);
            offset=m.index+m[0].length;
          }
          p.append(s.slice(offset));
          if(layout){
            // Move the sheet’s original dice buttons into the corresponding bullets.
            const buttons=Array.from(p.querySelectorAll('button[data-die]'));
            const walker=document.createTreeWalker(layout,NodeFilter.SHOW_TEXT);
            const nodes=[];
            while(walker.nextNode())nodes.push(walker.currentNode);
            for(const text of nodes){
              const parts=text.data.split(/(\b\d{1,2}d(?:4|6|8|10|12|20|100)\b)/gi);
              if(parts.length>1)text.replaceWith(...parts.map((part,i)=>i%2 ? buttons.shift()||part : part));
            }
            p.replaceWith(layout);
          }
          if(dosage && detail.level===3){
            const healingDie=query('button[data-die]',more);
            if(healingDie){
              healingDie.title='Dosage healing · White Flash';
              healingDie.onclick=e=>{e.stopPropagation();openDosage()};
            }
          }
          heading.after(more);
        }
      }
    }
    for(const key of Object.keys(bucketNames))if(timingSet.has(key))$('rs-kind').add(new Option(bucketNames[key],key));
    const trackButtons=panel('rs-tracker-nav no-print');
    for(const card of els('.tracker-grid>.tracker-card',trackers)){
      const key=query('#trkHp,#trkCe,#trkUses',card)?'resources':query('#trkInjBody,#trkSusBody,#trkExhBody',card)?'conditions':
        query('#trkRctBody,#trkBtBody',card)?'development':query('.tracker-title',card)?.textContent.includes('Limited Uses')?'resources':'technique';
      card.dataset.track=key;
    }
    for(const [id,title] of [['all','All'],['technique','Technique'],['resources','Resources'],['development','RCT & growth'],['conditions','Conditions']]){
      if(id==='all'||query('[data-track="'+id+'"]',trackers))trackButtons.insertAdjacentHTML('beforeend','<button type="button" data-read="'+id+'">'+title+'</button>');
    }
    trackers.prepend(trackButtons);
    if(!query('[data-read="'+session.track+'"]',trackers))session.track='all';
    function filterTrack(){
      for(const btn of els('[data-read]',trackButtons))btn.setAttribute('aria-pressed',String(btn.dataset.read===session.track));
      for(const card of els('[data-track]',trackers))card.classList.toggle('rs-off',session.track!=='all'&&session.track!==card.dataset.track);
    }
    function filterActions(){
      const words=ra.norm(session.find).split(' ');let visible=0;
      for (const bucket of buckets){
        const ok=session.actionFilter==='all'||session.actionFilter===bucket.dataset.timing;
        let count=0;
        for(const row of els('.qr-entry,.qr-plist > li',bucket)){
          const matches=ok||(row.dataset.rsTimings||'').split(' ').includes(session.actionFilter);
          const show=matches&&(!session.onlyStars||stars.has(row.dataset.rsItem))&&words.every(word=>(row.dataset.search||ra.norm(row.textContent)).includes(word));
          row.classList.toggle('rs-off',!show);if(show)count++;
        }
        const also=query('.rs-alternate',bucket);
        if(also){also.hidden=ok;also.textContent=ok?'':bucketNames[session.actionFilter]+' option · also under ';}
        if(query('.qr-n',bucket))query('.qr-n',bucket).textContent=String(count);
        bucket.classList.toggle('rs-off',!count);visible+=count;
      }
      noResult.hidden=visible>0;
      summary.classList.toggle('rs-off',!!session.onlyStars||!!session.find||!['all','action'].includes(session.actionFilter));
      foldAttack.classList.toggle('rs-off',summary.classList.contains('rs-off'));
    }
    function filterSkills(){
      const q=ra.norm(session.skills);let n=0;
      for(const row of els('#rs-skills button')){
        const ok=ra.norm(row.innerText||row.textContent).includes(q);row.hidden=!ok;if(ok)n++;
      }
      $('rs-no-skill').hidden=!!n;
    }
    function switchTab(name){
      if(name==='checks'&&!mobile.matches)name='actions';
      session.tab=name;
      for(const b of els('[data-rstab]',nav)){
        b.hidden=b.dataset.rstab==='checks'&&!mobile.matches;
        b.setAttribute('aria-pressed',String(b.dataset.rstab===name));
      }
      for(const e of els(':scope>[data-rs-section]',comp))e.classList.toggle('rs-off',name!=='all'&&name!==e.dataset.rsSection);
      checks.classList.toggle('rs-off',mobile.matches&&name!=='checks');
      layout.classList.toggle('rs-check-mode',name==='checks');
      sheet.classList.toggle('rs-all',name==='all');
      const chosen=query('[aria-pressed="true"]',nav);
      if(chosen)nav.scrollLeft=chosen.offsetLeft-nav.clientWidth/2+chosen.offsetWidth/2;
    }
    function mode(){
      for(const b of els('[data-mode]',hud))b.setAttribute('aria-pressed',String(b.dataset.mode===session.adv));
    }
    function vitals(){
      if(!sheet.isConnected)return;
      for(const key of ['hp','ce']){
        const input=$(key==='hp'?'trkHp':'trkCe');if(!input)continue;
        const holder=$('rs-'+key+'-value');if(!holder)continue;
        const current=bound(input.value,0,d[key]);
        holder.textContent=String(current);
        const meter=query('.rs-'+key+' .rs-meter');
        meter.setAttribute('aria-valuenow',String(current));
        meter.firstChild.style.width=(d[key]>0?Math.min(100,100*current/d[key]):0)+'%';
      }
      const temp=Number($('trkTemp')?.value||0);
      $('rs-temp-value').textContent=temp?'+'+temp+' temp':'';
    }
    let hideResult;
    const result=panel('rs-feedback no-print','','output');result.hidden=true;sheet.append(result);
    function feedback(text,roll){
      result.textContent=text;result.classList.toggle('rs-rolled',!!roll);result.hidden=false;
      clearTimeout(hideResult);hideResult=setTimeout(()=>result.hidden=true,4600);
    }
    function history(){
      const h=$('rs-history');
      h.innerHTML=session.log.map(r=>'<div><div><b>'+esc(r.title)+'</b><small>'+esc(r.parts)+'</small></div><strong>'+r.total+'</strong></div>').join('')||'<p>No rolls yet. Roll a check, a save or an attack on your sheet.</p>';
      const latest=session.log[0];
      $('rs-last').textContent=latest?latest.title+' · '+latest.total:'Click a modifier to roll';
    }
    function roll(title,count,sides,bonus,style='normal'){
      const special=style!=='normal';
      const values=Array.from({length:special?2:count},()=>die(sides));
      const sum=special?(style==='adv'?Math.max(...values):Math.min(...values)):values.reduce((s,n)=>s+n,0);
      const total=sum+bonus;
      const parts=(special?(style==='adv'?'Advantage':'Disadvantage')+' ['+values.join(', ')+'] → '+sum:
        count+'d'+sides+' ['+values.join(', ')+']')+(bonus?' '+sgn(bonus):'');
      session.log.unshift({title,total,parts});session.log.length=Math.min(30,session.log.length);history();
      if(!log.open)feedback(title+' · '+total+'  ('+parts+')',true);
    }
    function trigger(button){
      const opt=button.dataset;
      if(opt.pool){
        const hp=opt.pool==='trkDmg'||opt.pool==='trkHeal'||opt.pool==='trkTempSet';
        const input=$(hp?'rs-hp-amount':'rs-ce-amount');
        if(!input.checkValidity()||!Number.isInteger(input.valueAsNumber)||input.valueAsNumber<=0){input.focus();input.reportValidity();return}
        $(opt.pool==='trkTempSet'?'trkTemp':hp?'trkHpAmt':'trkCeAmt').value=input.value;
        $(opt.pool).click();vitals();return;
      }
      if(opt.rstab){const y=comp.getBoundingClientRect().top;switchTab(opt.rstab);if(y<0)comp.scrollIntoView({block:'start'});return}
      if(opt.mode){session.adv=opt.mode;mode();return}
      if(opt.read){session.track=opt.read;filterTrack();return}
      if(opt.die){roll(opt.qty+'d'+opt.die,bound(opt.qty,1,100),+opt.die,0);return}
      if(opt.check){roll(opt.check,1,20,Number(opt.mod)||0,session.adv);return}
      switch(opt.action){
        case 'history':log.showModal();break;
        case 'close':log.close();break;
        case 'clear':session.log.length=0;history();break;
        case 'new':if(confirm('Keep a draft and start a new character?')){$('btnNew2').setAttribute('data-armed','1');$('btnNew2').click()}break;
        case 'export':d.export();break;
        case 'save':$('btnSave').click();break;
        case 'back':$('exitWizard').click();break;
        case 'print':printOptions.showModal();break;
        case 'short':$('trkShortRest').click();break;
        case 'long':$('trkLongRest').click();break;
      }
    }
    sheet.addEventListener('click',e=>{
      if(e.target===log){log.close();return}
      const b=e.target.closest('button');if(!b)return;
      if(b.closest('.rs-hud,.rs-checks,.rs-dice,.rs-tabs,.rs-view-options,.rs-attack-row,.rs-tracker-nav,.rs-ability-text'))trigger(b);
      queueMicrotask(vitals);
    },opts);
    $('rs-edit').onchange=e=>{if(+e.target.value>0)d.back(+e.target.value)};
    $('rs-roll-form').onsubmit=e=>{
      e.preventDefault();const count=bound($('rs-dice-count').value,1,100),sides=Number($('rs-die').value);
      roll('Custom roll',count,sides,bound($('rs-bonus').value,-999,999));
    };
    $('rs-find').value=session.find;$('rs-find').oninput=e=>{session.find=e.target.value;filterActions()};
    $('rs-kind').value=session.actionFilter;
    if(!$('rs-kind').value)session.actionFilter=$('rs-kind').value='all';
    $('rs-kind').onchange=e=>{session.actionFilter=e.target.value;filterActions()};
    $('rs-skill-search').value=session.skills;$('rs-skill-search').oninput=e=>{session.skills=e.target.value;filterSkills()};
    document.addEventListener('sheet-vitals',vitals,opts);
    document.addEventListener('sheet-toast',e=>{vitals();feedback(e.detail)},opts);
    mobile.addEventListener('change',()=>switchTab(session.tab),opts);
    const savedCounts=[];
    w.addEventListener('beforeprint',()=>{
      for(const b of buckets){
        const n=query('.qr-n',b);if(n){savedCounts.push([n,n.textContent]);n.textContent=String(els('.qr-entry,.qr-plist > li',b).length)}
      }
    },opts);
    w.addEventListener('afterprint',()=>{for(const [n,t] of savedCounts.splice(0))n.textContent=t},opts);
    cleanup=()=>{controls.abort();clearPaper();clearTimeout(hideResult);if(log.open)log.close()};
    vitals();history();mode();refreshStars();filterSkills();filterTrack();filterActions();switchTab(session.tab);
  }
  w.RAPlaySheet={mount,unmount};
})(window);
