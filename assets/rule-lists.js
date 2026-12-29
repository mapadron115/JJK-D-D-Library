// Presentation only. Never edit the progression, price, dice or search source.
(() => {
  'use strict';
  const clean = s => s.replace(/\s+/g,' ').trim();
  function boundaries(s) {
    if (s.length < 120) return [];
    const cuts = [];
    let start = 0, depth = 0;
    for (const m of s.matchAll(/[()[\]]|[.!?;]["”’]?\s+(?=[A-Z0-9“"‘+−])|\n\s*\n/g)) {
      if (/^[([]/.test(m[0])) { depth++; continue; }
      if (/^[)\]]/.test(m[0])) { depth = Math.max(0,depth-1); continue; }
      if (depth) continue;
      const end = m.index + m[0].length;
      const prev = s.slice(start,end).trim(), next = s.slice(end);
      if (/\b(?:vs|e\.g|i\.e|Mr|Dr|No|[A-Z]|\d{1,2})\.$/.test(prev) ||
          /\bft\.$/i.test(prev) && /^(?:[A-Z][A-Z]+\b|\d)/.test(next)) continue;
      // Keep a short heading or price with the instruction it introduces.
      if (prev.length < 30 || next.trim().length < 20 && !/^(?:Success|Failure|Hit|Miss|On a )/.test(next)) continue;
      if (m[0][0]===';' && prev.length<75) continue;
      cuts.push(end);
      start=end;
    }
    return cuts.length===1 && s.length<165 && !/\b(?:success|failure|failed save|hit:|miss:)/i.test(s) ? [] : cuts;
  }

  function listFor(p) {
    if (p.textContent.length<120 || p.matches('[id],[hidden],.ra-repeat') ||
        p.querySelector('[id],[hidden],.ra-repeat,button,a,input,select,textarea,svg,img,[data-action]')) return null;
    const copy=p.cloneNode(true);
    copy.querySelectorAll('br').forEach(br=>br.replaceWith('\n\n'));
    const s=copy.textContent, cuts=boundaries(s);
    if (!cuts.length) return null;
    const ul=document.createElement('ul');
    ul.className='ra-rule-list';
    if(p.classList.contains('rules-line'))ul.classList.add('rules-line');
    // Clone ranges so inline emphasis survives even across a sentence boundary.
    const walker=document.createTreeWalker(copy,NodeFilter.SHOW_TEXT);
    let node=walker.nextNode(), pos=0;
    const range=document.createRange();
    range.setStart(copy,0);
    for (const end of [...cuts,s.length]) {
      while(node && pos+node.length<end){pos+=node.length;node=walker.nextNode();}
      if(!node)return null;
      range.setEnd(node,end-pos);
      const li=document.createElement('li');
      li.append(range.cloneContents());
      const first=li.firstChild;
      if(first?.nodeType===3){
        const label=first.data.match(/^\s*(?:(?:On (?:a |an )?(?:failed save|successful save|success|failure|hit|miss)|Once per (?:round|turn)|At level \d+|As (?:a bonus action|an action|a reaction))[,.:]|(?:Success|Failure|Hit|Miss|Cost|Duration|Range|Limit|Trigger|Effect):)/i);
        if(label){
          const b=document.createElement('strong');
          b.textContent=label[0];
          first.deleteData(0,label[0].length);
          first.before(b);
        }
      }
      ul.append(li);
      range.collapse(false);
    }
    return clean(ul.textContent)===clean(s) ? ul : null;
  }
  function format(text) {
    if(!text || text.length<120)return null;
    const p=document.createElement('p');
    p.textContent=text;
    return listFor(p);
  }
  function decorate(root) {
    for(const p of root.querySelectorAll('p.rules-line,p:not([class])')){
      if(p.closest('li,table,summary,dl,.dg-scene,.dg-focus,.dg-links,[hidden],.ra-repeat'))continue;
      const list=listFor(p);
      if(list)p.replaceWith(list);
    }
  }
  function rich(markup) {
    const el=document.createElement('div');
    el.innerHTML=markup;
    decorate(el);
    return el.innerHTML;
  }
  window.RARuleLists={format,rich};
  document.querySelectorAll('.dossier-content .ra-skill').forEach(decorate);
})();
