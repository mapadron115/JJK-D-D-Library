/* In-page rules search. Read the actual headings, paragraphs and table rows
   so a rules change is searchable without a separate text index. */
document.addEventListener('DOMContentLoaded',function(){
  'use strict';
  const ra=window.RitualArchive;
  if(!ra)return;
  const {norm,esc,saveButton,icon}=ra;
  const $=s=>document.querySelector(s);
  const jump=$('#fg-jump'),tools=$('#fg-tools'),field=$('#fg-query'),find=$('#fg-find'),status=$('#fg-status'),list=$('#fg-list');
  const text=el=>el.textContent.trim().replace(/\s+/g,' ');
  const chapters=[...document.querySelectorAll('section.rule-sec,section.cheat')];
  const nav=$('.layout>.toc'),links=[...nav.querySelectorAll('a[href^="#"]')];
  const items=[];
  const narrow=matchMedia('(max-width:690px)');
  function compact(){field.placeholder=narrow.matches?'Find a rule':'Search rules, tables and feats';jump.value=narrow.matches?'':active?.id||''}
  jump.add(new Option('Chapters',''));
  for(const chapter of chapters){
    const title=text(chapter.querySelector('h2'));
    jump.add(new Option(title,chapter.id));
    let row;
    for(const el of chapter.querySelectorAll('h2,h3[id],h4[id],p,li,tr,dt,dd,blockquote')){
      if(el.matches('h2,h3,h4')){
        const id=el.id||chapter.id,label=text(el);
        row={id,title,label,el,segments:[],key:norm(label)};
        items.push(row);
      }else if(row){
        const content=el.matches('tr')?[...el.cells].map(text).join(' · '):text(el);
        if(content)row.segments.push({content,key:norm(content),el});
      }
    }
  }
  for(const row of items){
    row.full=row.key+' '+row.segments.map(s=>s.key).join(' ');
    row.el.tabIndex=-1;
    const chapter=row.el.tagName==='H2';
    const controls=document.createElement('span');
    controls.className='fg-actions';
    controls.innerHTML=saveButton('rule-'+row.id,!chapter)+'<button type="button" class="fg-copy" aria-label="Copy link to '+esc(row.label)+'" title="Copy link" data-ra-copy="rules.html#'+esc(row.id)+'">'+icon('link',16)+(chapter?' Copy link':'')+'</button>';
    const name=controls.querySelector('[data-ra-save]');name.setAttribute('aria-label','Save '+row.label);
    if(row.id==='combat-guide'){
      const print=document.createElement('button');
      print.type='button';
      print.innerHTML=icon('printer',16)+' Print chapter';
      print.addEventListener('click',()=>{
        document.body.classList.add('print-combat');
        window.addEventListener('afterprint',()=>document.body.classList.remove('print-combat'),{once:true});
        window.print();
      });
      controls.append(print);
    }
    if(chapter)row.el.after(controls);
    else row.el.append(controls);
  }

  // A practice budget, deliberately independent of saved characters.
  const planner=$('#combat-planner');
  if(planner){
    const fields=[...planner.querySelectorAll('input')],out=planner.querySelector('output');
    function budget(){
      const [have,spend,keep]=fields.map(field=>field.valueAsNumber);
      if(fields.some(field=>!Number.isFinite(field.valueAsNumber)||!field.validity.valid)){
        out.textContent='Enter a number of zero or more in each field.';
        return;
      }
      const left=+(have-spend).toFixed(6),margin=+(left-keep).toFixed(6);
      if(left<0)out.textContent='You need '+(-left)+' more CE to make this move.';
      else if(margin<0)out.textContent=left+' CE left. You’ll be '+(-margin)+' CE short of your plan.';
      else out.textContent=left+' CE left. '+(margin?'You have '+margin+' CE beyond your reserve.':'You kept exactly what you planned.');
    }
    planner.addEventListener('input',budget);
    planner.hidden=false;
    budget();
  }
  tools.hidden=false;document.body.classList.add('fg-active');
  const meter=$('.fg-meter');
  let active,waiting=false;
  function move(){
    waiting=false;
    const y=tools.getBoundingClientRect().bottom+28;
    let visible=chapters[0];
    for(const c of chapters){if(c.getBoundingClientRect().top<=y)visible=c;else break}
    const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    meter.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/max))+')';
    if(visible===active)return;
    active=visible;
    for(const a of links){
      if(a.hash==='#'+active.id){
        a.setAttribute('aria-current','location');
        const rect=a.getBoundingClientRect(),host=nav.getBoundingClientRect();
        if(rect.top<host.top||rect.bottom>host.bottom)nav.scrollTop+=rect.top-host.top-55;
      }else a.removeAttribute('aria-current');
    }
    jump.value=narrow.matches?'':active.id;
  }
  const onScroll=()=>{if(!waiting){waiting=true;requestAnimationFrame(move)}};
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
  let highlighted;
  function go(id,el){
    const target=document.getElementById(id);if(!target)return;
    close();
    if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
    const anchor=el||target;
    if(highlighted)highlighted.classList.remove('fg-match');
    if(el)el.classList.add('fg-match');
    highlighted=el;
    const heading=target.matches('section')?target.querySelector('h2'):target;
    heading.focus({preventScroll:true});
    anchor.scrollIntoView({block:'start',behavior:'instant'});move();
  }
  compact();narrow.addEventListener('change',compact);
  jump.addEventListener('change',()=>{if(jump.value)go(jump.value);compact()});
  let matches=[];
  function close(){find.hidden=true}
  function results(){
    const q=norm(field.value).trim();
    if(!q){close();return}
    const words=[...new Set(q.split(/\s+/g))];
    matches=[];
    for(const row of items){
      if(!words.every(t=>row.full.includes(t)))continue;
      const same=seg=>words.every(w=>seg.key.includes(w));
      const strong=row.segments.find(seg=>seg.key.includes(q))||row.segments.find(same);
      const snippet=strong||row.segments.find(seg=>words.some(w=>seg.key.includes(w)))||row.segments[0];
      const rating=row.key===q?8:row.key.startsWith(q)?7:row.key.includes(q)?6:same(row)?5:strong?.key.includes(q)?4:strong?3:1;
      let content=snippet?.content||'';
      const offset=Math.max(0,(snippet?.key.indexOf(q)??0)-48);
      if(offset>0)content='…'+content.slice(offset);
      matches.push({row,rating,preview:content.length>172?content.slice(0,170)+'…':content,segment:rating<5?snippet?.el:null});
    }
    matches.sort((a,b)=>b.rating-a.rating);
    status.textContent=matches.length?matches.length+' matching '+(matches.length===1?'section':'sections'):'No matches. Try a different term.';
    list.innerHTML=matches.map(({row,preview},i)=>'<a href="#'+esc(row.id)+'" data-hit="'+i+'"><strong>'+esc(row.label)+'</strong>'+(row.title!==row.label?' <small>'+esc(row.title)+'</small>':'')+'<span>'+esc(preview)+'</span></a>').join('');
    find.hidden=false;list.scrollTop=0;
  }
  function choose(i){
    const hit=matches[i];if(!hit)return;
    go(hit.row.id,hit.segment);
  }
  field.addEventListener('input',results);field.addEventListener('focus',results);
  field.addEventListener('click',results);
  list.addEventListener('click',e=>{
    const a=e.target.closest('[data-hit]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();choose(+a.dataset.hit);
  });
  $('#fg-close').onclick=()=>{field.focus();close()};
  tools.addEventListener('keydown',e=>{
    if(e.target===jump||e.isComposing)return;
    if(e.key==='Escape'){e.preventDefault();field.focus();close();return}
    if(find.hidden)return;
    if(e.key==='Enter'&&e.target===field){e.preventDefault();choose(0)}
    if(!['ArrowUp','ArrowDown'].includes(e.key)||!matches.length)return;
    e.preventDefault();
    const dir=e.key==='ArrowUp'?-1:1;
    const idx=e.target===field?-1:+e.target.dataset.hit;
    const next=Number.isFinite(idx)?idx+dir:0;
    if(next<0)field.focus();
    else list.children[Math.min(matches.length-1,next)].focus();
  });
  document.addEventListener('click',e=>{if(!tools.contains(e.target)||e.target===jump)close()});
  document.addEventListener('focusin',e=>{if(!tools.contains(e.target))close()});
  for(const a of [...links,...document.querySelectorAll('.fg-links a[href^="#"]')]){
    a.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();go(a.hash.slice(1));
    });
  }
  const hash=location.hash.slice(1);
  if(hash&&document.getElementById(hash)){
    document.fonts.ready.then(()=>{if(location.hash==='#'+hash)document.getElementById(hash).scrollIntoView({behavior:'instant'})});
  }
  move();
});
