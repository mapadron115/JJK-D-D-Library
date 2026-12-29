// Shared ability controls. Keep the original anchors, dice rollers and character calculators.
(() => {
  'use strict';
  const reader = document.querySelector('.ra-reader');
  if (!reader) return;
  const root = document.querySelector('.dossier-content');
  const list = sel => Array.from(root.querySelectorAll(sel));
  const query = reader.querySelector('input'), cap = reader.querySelector('select');
  const toggle = reader.querySelector('.ra-toggle'), count = reader.querySelector('output');
  // Keep the native disclosure and move the original nodes, including live costs,
  // form hooks and glyphs. Only the presentation of each summary changes.
  document.body.classList.add('ra-dossier');
  const sections = () => Array.from(document.querySelectorAll('details'));
  const part = (name,text='') => {
    const el=document.createElement('span');
    el.className='ra-'+name;
    el.textContent=text;
    return el;
  };
  function formatGroup(box) {
    if (box.matches('.ra-skill,.ra-group')) return;
    const summary=box.querySelector(':scope > summary');
    if (!summary) return;
    const left=part('heading'),right=part('meta'),title=part('title');
    const tag=document.createElement('small');
    const items=box.querySelectorAll('.ra-skill');
    let kind='Reference';
    if (box.matches('.step,.level')) {
      kind='Progression';
      const level=summary.querySelector('.lv');
      if (level) {
        title.append('Level '+level.textContent.trim());
        const desc=summary.querySelector('.lv-title');
        if(desc?.textContent.trim()) {
          desc.textContent=desc.textContent.trim().replace(/:$/,'');
          title.append(' · ',desc);
        }
      } else title.append(summary.querySelector('span'));
      const total=part('entries');
      total.textContent=items.length+' '+(items.length===1?'entry':'entries');
      right.append(total);
    } else if(box.matches('.alien,.rune-card')) {
      kind=box.matches('.alien')?'Transformation':'Rune';
      right.append(...summary.querySelectorAll(':scope > .pill,:scope > .tag'));
      title.append(...summary.childNodes);
    } else if(box.matches('.block')) {
      kind='Profile';
      const info=summary.querySelector('small:last-child');
      if(info)right.append(info);
      title.append(...summary.childNodes);
    } else {
      if(box.matches('.domain-guide')) {
        kind='Domain';
        const price=summary.querySelector('#domainPrice');
        if(price) {
          right.append(price);
          summary.textContent=summary.textContent.replace(/\s*·\s*$/,'');
        }
      } else if(box.matches('.checkpoint'))kind='Worksheet';
      else if(box.matches('.ten-section,.stationbook')||box.closest('.dg-track'))kind='Table tools';
      else if(box.matches('.historical,.renamed'))kind='Archive';
      title.append(...summary.childNodes);
    }
    tag.textContent=kind;
    left.append(tag,title);
    summary.replaceChildren(left,right);
    box.classList.add('ra-group');
  }
  sections().forEach(formatGroup);
  // Domain procedures and interactive sheets may recreate panels after loading.
  new MutationObserver(records=>{
    for(const record of records) for(const el of record.addedNodes) {
      if(el.nodeType!==1)continue;
      if(el.matches('details'))formatGroup(el);
      if(el.matches('summary') && el.parentElement?.matches('details'))formatGroup(el.parentElement);
      el.querySelectorAll('details').forEach(formatGroup);
    }
  }).observe(document.body,{childList:true,subtree:true});

  // Suppress only exact repeats of existing information. Leave extra costs,
  // prerequisites, controls and the full effect in the document.
  const plain=s=>s.toLowerCase().replace(/\s+/g,' ').trim().replace(/[.:]$/,'');
  function tidy(card) {
    const fields=Array.from(card.querySelectorAll(':scope > dl dd'));
    const values=fields.map(el=>plain(el.textContent));
    const text=Array.from(card.querySelectorAll(':scope > p.rules-line, :scope > p:not([class])')).map(el=>plain(el.textContent));
    const level=card.querySelector('summary > span:last-child')?.lastChild?.textContent.trim();
    const name=plain(card.querySelector('summary > span')?.lastChild?.textContent||'');
    for(const el of card.querySelectorAll(':scope > .price,:scope > .cost,:scope > .rules-line > .activation')) {
      if(el.querySelector('button,input,a,select,[id]'))continue;
      const s=plain(el.textContent);
      if(s==='this technique'||s===name||s==='level '+level||
          s.split(/\s*·\s*/).every(v=>values.includes(plain(v)))||
          (s.length>6 && values.some(v=>v.startsWith(s+' · '))))el.classList.add('ra-repeat');
    }
    if(values[6]?.length>16 && text.includes(values[6])&&!fields[6].children.length) {
      fields[6].textContent='See effect';
    }
  }
  list('.ra-skill').forEach(tidy);
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’‘]/g,"'");
  // The transformation index includes optional trials and the sealed profile.
  const forms=list('details.alien[data-name]');
  const jump=root.querySelector('#ra-form-jump');
  if(jump) {
    for(const form of forms) jump.add(new Option(form.dataset.name,form.id));
    jump.addEventListener('change',()=>{
      const form=forms.find(x=>x.id===jump.value);
      if(!form)return;
      clear();
      expand(form);
      form.querySelector('summary').focus({preventScroll:true});
      form.scrollIntoView({block:'start'});
      jump.value='';
    });
  }
  const runes=list('details.rune-card');
  const runefind=root.querySelector('#search'),family=root.querySelector('#aettFilter'),tier=root.querySelector('#tierFilter');
  function resetRunes(){
    if(!runes.length)return;
    runefind.value='';
    family.value=tier.value='all';
  }
  if(runes.length) {
    runefind.addEventListener('input',apply);
    family.addEventListener('change',apply);
    tier.addEventListener('change',apply);
    root.querySelector('#ra-rune-reset')?.addEventListener('click',()=>{resetRunes();apply()});
  }
  const cards = list('.ra-skill').map(card => {
    const outer = card.parentElement;
    const group = outer.closest('.alien,.rune-card,.block,.step,.level');
    const key = [group?.querySelector('summary')?.textContent,group?.dataset.role,group?.dataset.aett,card.textContent,Array.from(card.querySelectorAll('dd')).map(d=>d.textContent).join(' ')].join(' ');
    return {card,rune:card.closest('.rune-card'),level:Number(card.dataset.tierLevel),key:fold(key)};
  });
  const groups = list('details.ra-group,.dsec').filter(g => g.querySelector('.ra-skill'));
  const expand = card => {
    for(let el=card;el && el!==root;el=el.parentElement)if(el.tagName==='DETAILS') el.open=true;
  };
  const visible = () => cards.filter(({card})=>!card.classList.contains('ra-away'));
  const panels=()=>sections().filter(el=>!el.closest('.ra-away,[hidden]'));
  function label() {
    const show = visible();
    toggle.disabled = !show.length;
    toggle.textContent = panels().some(box=>!box.open)?'Expand all':'Collapse all';
  }
  let restore;
  function apply() {
    const words=fold(query.value.trim()).split(/\s+/);
    const runeWords=runes.length?fold(runefind.value.trim()).split(/\s+/):[];
    const filterRunes=runes.length && (runefind.value.trim() || family.value!=='all' || tier.value!=='all');
    const globalFilter=!!query.value.trim() || cap.value!=='20';
    const filtering=globalFilter || filterRunes;
    if (filtering && !restore) restore=sections().map(el=>[el,el.open]);
    for (const {card,key,level,rune} of cards) {
      const match=!rune || !filterRunes || (
        (family.value==='all'||family.value===rune.dataset.aett) &&
        (tier.value==='all'||tier.value===rune.dataset.tier) &&
        runeWords.every(w=>key.includes(w)||fold(rune.dataset.search).includes(w))
      );
      const hit=match&&level<=Number(cap.value)&&words.every(w=>key.includes(w));
      card.classList.toggle('ra-away',!hit);
      const parent=card.parentElement;
      if(parent.matches('.card,.feat,.ability,.callout,.domain-guide,.mini-card,.build-card')) parent.classList.toggle('ra-away',!parent.querySelector(':scope>.ra-skill:not(.ra-away)'));
      if(hit && (globalFilter || (filterRunes && rune)))expand(card);
    }
    for(const g of groups) {
      const n=g.querySelectorAll('.ra-skill:not(.ra-away)').length;
      g.classList.toggle('ra-away',filtering&&!n);
      const total=g.querySelector(':scope > summary .ra-entries');
      if(total)total.textContent=n+' '+(n===1?'entry':'entries');
    }
    if(runes.length||forms.length)root.querySelector('#noResults').hidden=(runes.length?runes:forms).some(el=>!el.closest('.ra-away'));
    if(!filtering && restore){for(const [el,state] of restore)el.open=state;restore=null;}
    count.textContent=visible().length+' of '+cards.length+' entries';
    label();
  }
  function clear(){resetRunes();query.value='';cap.value='20';apply();}
  query.addEventListener('input',apply);
  cap.addEventListener('change',apply);
  reader.querySelector('.ra-reset').onclick=clear;
  toggle.onclick=()=>{
    const boxes=panels(),open=boxes.some(box=>!box.open);
    for(const box of boxes)box.open=open;
    label();
  };
  let raf;
  document.addEventListener('toggle',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(label)},true);
  function reveal(){
    const target=document.getElementById(location.hash.slice(1));
    if(!target||!root.contains(target))return;
    if(target.closest('#manual')?.querySelector('.block[hidden]') && target.closest('.block[hidden]')) {
      document.getElementById('clearManual')?.click();
    }
    if(target.closest('.ra-away')||target.querySelector('.ra-away'))clear();
    expand(target.closest('.ra-skill')||target.querySelector('.ra-skill')||target);
    target.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',reveal);
  let closed;
  window.addEventListener('beforeprint',()=>{
    if(closed)return;
    closed=sections().filter(el=>!el.open);
    for(const el of closed)el.open=true;
  });
  window.addEventListener('afterprint',()=>{for(const el of closed||[])el.open=false;closed=null;});
  apply();
  if(location.hash)requestAnimationFrame(reveal);
})();
