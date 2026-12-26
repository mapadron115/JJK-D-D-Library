/* Ritual Archive • reading controls and local table profile. No character data is written. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const list = s => Array.from(document.querySelectorAll(s));
  const fold = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘]/g,"'").toLowerCase().trim();
  const path = document.body.dataset.technique;
  let printing;
  function reveal() {
    const id = location.hash.slice(1);
    if (!id || !get(id)) return;
    const target = get(id);
    if (target.hidden && get('clearFilter')) get('clearFilter').click();
    if (target.closest('#manual') && target.hidden) get('clearManual').click();
    for (let el=target; el; el=el.parentElement) {
      if (el.tagName==='DETAILS') el.open=true;
      if (el.closest('.step') && el.hidden && get('clearFilter')) get('clearFilter').click();
    }
    target.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',reveal);
  if (location.hash) requestAnimationFrame(reveal);
  window.addEventListener('beforeprint',()=>{
    if (printing) return;
    const closed=list('.step:not([open]),.block:not([open]),.supplement:not([open]),.renamed:not([open])');
    const hidden=list('.step[hidden],.block[hidden],.move[hidden]');
    printing={closed,hidden};
    for(const a of closed) a.open=true;
    for(const a of hidden) a.hidden=false;
  });
  window.addEventListener('afterprint',()=>{
    if(!printing) return;
    for(const a of printing.closed) a.open=false;
    for(const a of printing.hidden) a.hidden=true;
    printing=null;
  });
  if (get('manual')) {
    const blocks=list('#manual .block');
    function manual() {
      const cat=get('manualCat').value,q=fold(get('manualQuery').value);
      let n=0;
      for(const b of blocks) {
        b.hidden=!!((cat && b.dataset.cat!==cat)||(q && !fold(b.textContent).includes(q)));
        if(!b.hidden) n++;
      }
      get('manualCount').textContent=n+' of '+blocks.length+' profiles';
    }
    get('manualCat').addEventListener('change',manual);
    get('manualQuery').addEventListener('input',manual);
    get('clearManual').onclick=()=>{get('manualQuery').value=get('manualCat').value='';manual()};
    if (['#wells','#wear','#chimera','#base'].includes(location.hash)) {
      get('manualCat').value=location.hash.slice(1);
      requestAnimationFrame(()=>get('manual').scrollIntoView());
    }
    manual();
  }
  if (!get('profile')) return;
  const moves=list('.step .move,#feats .move');
  const steps=list('.step');
  function filter() {
    const level=+get('level').value, limited=get('atLevel').checked, q=fold(get('ruleFind').value);
    get('readLevel').textContent=level;
    let n=0;
    for(const a of moves) {
      const at=Number(a.dataset.level||a.closest('.step')?.dataset.level||1);
      a.hidden=!!((limited && at>level) || (q && !fold(a.textContent).includes(q)));
      if(!a.hidden)n++;
    }
    for(const a of steps) {
      a.hidden=!a.querySelector('.move:not([hidden])');
      if (q && !a.hidden)a.open=true;
    }
    get('matchCount').textContent=n+' / '+moves.length+' features and feats';
    if (get('feats')) get('feats').classList.toggle('empty',!get('feats').querySelector('.move:not([hidden])'));
  }
  get('toggleSteps').onclick=()=>{
    const next=steps.some(x=>!x.open&&!x.hidden);
    for(const x of steps) x.open=next;
    get('toggleSteps').textContent=next?'Collapse all':'Expand all';
  };
  get('ruleFind').oninput=filter;
  get('atLevel').onchange=filter;
  get('clearFilter').onclick=()=>{get('ruleFind').value='';get('atLevel').checked=false;filter()};
  const value=k=>{
    const e=get(k);
    return Math.max(+e.min,Math.min(+e.max,Math.trunc(+(e.value===''?e.defaultValue:e.value)||0)));
  };
  const show = (id, pairs) => {get(id).replaceChildren(...pairs.map(([key,val])=>{
    const a=document.createElement('div'), b=document.createElement('small'), c=document.createElement('strong');
    b.textContent=key;c.textContent=val;a.append(b,c);return a;
  }))};
  const signed=n=>n<0?String(n):'+'+n;
  const update = () => {
    const lv=+get('level').value, pb=2+Math.floor((lv-1)/4), m=value('mod'), d=+get('die').value, r=value('ref');
    const siphon=path==='e036', temp=siphon?value('temp'):0, dc=8+pb+m;
    const pool=siphon?5:Math.max(1,d+(lv-1)*(d/2+1)+m+value('bonus'));
    const ce=(get('cash').value===''?pool:Math.min(value('cash'),siphon?5:9999))+temp;
    const gate=+document.querySelector('[data-domain]').dataset.domain;
    const standard=Math.max(1,20-(r>=700?Math.max(0,m):0)-(r>=1000?pb:0));
    const quote=window.RitualTechniques.opening(path,lv,standard,r>=900?120:r>=600?90:r>=300?60:30);
    const price=quote.price;
    const note=gate>20?'General reference. This path has no complete Domain in its level progression.':
      lv<gate?'The first Domain on this path appears at level '+gate+'. Preview only.':
      siphon && temp<(lv>=18?3:lv>=11?4:5)?'You need at least '+(lv>=18?3:lv>=11?4:5)+' temporary CE to open.':
      path==='e012'?'Two standard openings per long rest are free. The amount shown applies after those uses.':
      path==='e052'?'Requires at least one lifetime Bloom. Check the record before opening.':
      quote.note || 'Check the feature for additional prerequisites or specific changes to the standard opening.';
    get('statbrief').textContent='Level '+lv+'  ·  PB +'+pb+'  ·  '+r+' RP';
    show('basicOut',[[siphon?'Native limit':'Full reserve',pool+' CE'],['Available',ce+' CE'],['CE attack',signed(pb+m)],['Save DC',dc]]);
    get('domainPrice').textContent=price+' CE'+(gate>20?' · reference':lv<gate?' · preview':'');
    const out=get('domainOut');
    const msg=document.createElement('p');msg.textContent=note;
    const grid=document.createElement('div');grid.id='domainStats';grid.className='bench-stats';out.replaceChildren(msg,grid);
    show('domainStats',[
      ['Standard price',standard+' CE'],['Activation',r>=1000?'Bonus action':r>=200?'Action':'Full turn'],
      ['Radius',quote.radius+' ft'],['Duration',(r>=1000?3:r>=500?2:1)+' min'],
      ['Barrier AC',12+pb],['Barrier HP',10*Math.max(1,m)+r*(r>=800?2:1)],
      ['Inside DC',dc+Math.floor(r/500)],['Eligible dice','+'+(1+Math.floor(r/250)+(r>=300?Math.max(0,m):0))],
      ['Burnout',(r>=1000?3:r>=500?5:10)+' rounds'],['After payment',ce>=price?ce-price+' CE':'Short '+(price-ce)+' CE']
    ]);
    if (get('rival').value!=='') {
      const gap=r-value('rival'), p=document.createElement('p');
      const procedure=!!document.querySelector('[data-domain-kind="rules"]');
      const victory=procedure?'Rival collapses. Continue the disclosed procedure on its next trigger.':path==='e196'?'Rival collapses. Resume the house’s continuous effect.':path==='e198'?'Rival collapses. Continue the trial or hunt.':'Rival collapses. Resume the sure-hit at the next initiative 20.';
      const tie=procedure?'Follow the procedure’s clash rules. Suppress its contested effects in the overlap.':path==='e198'?'Continue the trial or hunt. Do not count travel in the overlap toward the darkness penalty.':'Suppress guarantees in the overlap until the clash resolves.';
      p.textContent='Clash gap '+Math.abs(gap)+' · '+(gap>=100?victory:gap<=-100?'Your Domain collapses. Pay the opening cost and apply Burnout.':tie);
      out.append(p);
    }
    filter();
    window.dispatchEvent(new CustomEvent('ritual-profile',{detail:{lv,pb,m,ce,r,dc}}));
  };
  const profile=get('profile');
  get('resetProfile').onclick=()=>{
    for(const e of profile.querySelectorAll('input,select')) {
      if(e.tagName==='INPUT')e.value=e.defaultValue;
      else e.selectedIndex=Math.max(0,Array.from(e.options).findIndex(x=>x.defaultSelected));
    }
    update();
  };
  for(const type of ['input','change'])profile.addEventListener(type,update);
  window.ritualRefresh=update;
  update();
})();
