// Shared ability controls. Keep the original anchors, dice rollers and character calculators.
(() => {
  'use strict';
  const reader = document.querySelector('.ra-reader');
  if (!reader) return;
  const root = document.querySelector('.dossier-content');
  const list = sel => Array.from(root.querySelectorAll(sel));
  const query = reader.querySelector('input'), cap = reader.querySelector('select');
  const toggle = reader.querySelector('.ra-toggle'), count = reader.querySelector('output');
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’‘]/g,"'");
  const cards = list('.ra-skill').map(card => {
    const outer = card.parentElement;
    const group = outer.closest('.alien,.rune-card,.block,.step,.level');
    const key = [group?.querySelector('summary')?.textContent,card.textContent,Array.from(card.querySelectorAll('dd')).map(d=>d.textContent).join(' ')].join(' ');
    return {card,level:Number(card.dataset.tierLevel),key:fold(key)};
  });
  const groups = list('.level,.step,.alien,.rune-card,.block,.checkpoint,.dsec').filter(g => g.querySelector('.ra-skill'));
  const expand = card => {
    for(let el=card;el && el!==root;el=el.parentElement)if(el.tagName==='DETAILS') el.open=true;
  };
  const visible = () => cards.filter(({card})=>!card.classList.contains('ra-away'));
  function label() {
    const show = visible();
    toggle.disabled = !show.length;
    toggle.textContent = show.some(({card})=>!card.open || card.parentElement.closest('details:not([open])'))?'Expand all':'Collapse all';
  }
  let restore;
  function apply() {
    const words=fold(query.value.trim()).split(/\s+/);
    const filtering=!!query.value.trim() || cap.value!=='20';
    if (filtering && !restore) restore=list('details').map(el=>[el,el.open]);
    for (const {card,key,level} of cards) {
      const hit=level<=Number(cap.value)&&words.every(w=>key.includes(w));
      card.classList.toggle('ra-away',!hit);
      const parent=card.parentElement;
      if(parent.matches('.card,.feat,.ability,.callout,.domain-guide,.mini-card,.build-card')) parent.classList.toggle('ra-away',!parent.querySelector(':scope>.ra-skill:not(.ra-away)'));
      if(hit && filtering)expand(card);
    }
    for(const g of groups)g.classList.toggle('ra-away',filtering&&!g.querySelector('.ra-skill:not(.ra-away)'));
    if(!filtering && restore){for(const [el,state] of restore)el.open=state;restore=null;}
    count.textContent=visible().length+' of '+cards.length+' entries';
    label();
  }
  function clear(){query.value='';cap.value='20';apply();}
  query.addEventListener('input',apply);
  cap.addEventListener('change',apply);
  reader.querySelector('.ra-reset').onclick=clear;
  toggle.onclick=()=>{
    const show=visible(),open=show.some(({card})=>!card.open||card.parentElement.closest('details:not([open])'));
    for(const {card} of show)if(open)expand(card);else card.open=false;
    label();
  };
  let raf;
  root.addEventListener('toggle',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(label)},true);
  function reveal(){
    const target=document.getElementById(location.hash.slice(1));
    if(!target||!root.contains(target))return;
    if(target.closest('.ra-away')||target.querySelector('.ra-away'))clear();
    expand(target.closest('.ra-skill')||target.querySelector('.ra-skill')||target);
    target.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',reveal);
  let closed;
  window.addEventListener('beforeprint',()=>{
    if(closed)return;
    closed=list('details:not([open])');
    for(const el of closed)el.open=true;
  });
  window.addEventListener('afterprint',()=>{for(const el of closed||[])el.open=false;closed=null;});
  apply();
  if(location.hash)requestAnimationFrame(reveal);
})();
