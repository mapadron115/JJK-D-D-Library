/* Local-only draft and character file support. Never write to the saved roster
   while editing a draft. Imports receive a fresh sheet and tracker identity. */
(function(w) {
  'use strict';
  const $=key=>document.getElementById(key);
  const prefix='ritual-archive-draft-1.';
  const isObject=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
  const validId=id=>typeof id==='string'&&/^[\w-]{1,90}$/.test(id);
  const tracker=id=>'ra_trackers_'+id;
  const read=key=>JSON.parse(localStorage.getItem(key)||'null');
  function forDrafts(){
    const items=[];
    try{
      for(let i=0;i<localStorage.length;i++){
        const k=localStorage.key(i);
        if(!k?.startsWith(prefix))continue;
        try{
          const f=read(k);
          if(isObject(f)&&k===prefix+f.key&&validId(f.key)&&validId(f.sheet?.id)&&Number.isInteger(f.step)&&f.step>0&&f.step<=9)
            items.push(f);
        }catch{}
      }
    }catch{}
    return items.sort((a,b)=>b.time-a.time);
  }
  function download(sheet){
    const bundle={format:'ritual-archive-character-1',sheet,trackers:read(tracker(sheet.id))};
    const blob=new Blob([JSON.stringify(bundle,null,2)],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);
    const name=String(sheet.name||'Sorcerer').replace(/[^\p{L}\p{N}_-]+/gu,'-').slice(0,50);
    a.download='Ritual-Archive-'+name+'.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  }
  function checkData(root){
    let visited=0;
    const visit=(v,depth=0)=>{
      if(++visited>60000||depth>25)throw Error('File is too complex.');
      if(v===null||typeof v==='boolean')return;
      if(typeof v==='string'){
        if(v.length>250000||/<(?:[a-z!/]|[?])|["']\s*(?:on[a-z]+|style|src|href|formaction)\s*=/i.test(v))throw Error('Unsupported markup in character file.');
        return;
      }
      if(typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<1e10)return;
      if(typeof v==='number'&&Number.isSafeInteger(v)&&v>=1e10&&v<=9999999999999)return; // timestamps
      if(!Array.isArray(v)&&!isObject(v))throw Error('Invalid value.');
      for(const k of Object.keys(v)){
        if(['__proto__','prototype','constructor'].includes(k)||k.length>500||/[<>"\x00]/.test(k))throw Error('Invalid field.');
        visit(v[k],depth+1);
      }
    };
    visit(root);
    const obj=root?.sheet;
    if(root?.format!=='ritual-archive-character-1'||!isObject(obj)||!validId(obj.id)||typeof obj.name!=='string'||
       !Number.isInteger(obj.level)||obj.level<1||obj.level>20||!isObject(obj.abilities)||
       !Array.isArray(obj.techniques)||obj.techniques.length>2||obj.techniques.some(t=>!validId(t?.id)||!['originals','figures'].includes(t.catalog))||
       !['','WIS','CHA','INT','CON','STR','DEX'].includes(obj.ceAbility||'')||
       (root.trackers!==null&&!isObject(root.trackers)))throw Error('Choose a Ritual Archive character backup.');
    for(const key of ['ancestry','heritage','cls','name','player','background','notes']){
      if(obj[key]!=null&&typeof obj[key]!=='string')throw Error('Unexpected character field.');
    }
    for(const key of ['feats','equipment','cursedTools','manuscripts','trackers']){
      if(obj[key]!=null&&!Array.isArray(obj[key]))throw Error('Unexpected character list.');
    }
    for(const key of ['abilityBase','abilities','classLevels','levelData','grants']){
      if(obj[key]!=null&&!isObject(obj[key]))throw Error('Unexpected character record.');
    }
    for(const n of Object.values({...obj.abilityBase,...obj.abilities})){
      if(n!=null&&(!Number.isInteger(n)||n<0||n>100))throw Error('Invalid ability score.');
    }
    return root;
  }
  w.RACharacterFiles=function(api){
    let session=null,timer=null,dirty=false,stored='';
    const status=(msg,failed=false)=>{
      $('draftState').textContent=msg;
      $('draftState').classList.toggle('file-warning',failed);
    };
    function message(text,bad=false){
      $('fileMessage').hidden=false;$('fileMessage').textContent=text;$('fileMessage').classList.toggle('file-warning',bad);
    }
    function pause(){clearTimeout(timer);dirty=false;session=null;stored=''}
    function begin(file=null){
      pause();session=file?.key||api.id();
      stored=file?JSON.stringify(api.snapshot()):'';
      status(file?'Draft restored':api.snapshot().step===9?'On this device':'Drafts save on this device');
    }
    function save(force=false){
      clearTimeout(timer);
      if(!session||(!force&&!dirty))return true;
      const snap=api.snapshot();
      if(!snap.sheet||!validId(snap.sheet.id))return false;
      const now=JSON.stringify(snap);
      if(now===stored){dirty=false;return true}
      try{
        localStorage.setItem(prefix+session, JSON.stringify({...snap,key:session,time:Date.now()}));
        stored=now;dirty=false;status('Draft saved on this device');return true;
      }catch{
        status('Draft unavailable. Check browser storage.',true);return false;
      }
    }
    function leave(){
      if(!save()&&!confirm('The draft could not be saved. Leave without saving the latest changes?'))return;
      pause();api.manager();
    }
    function finish(){
      const key=session;pause();if(!key)return;
      try{localStorage.removeItem(prefix+key)}catch{}
    }
    function touch(){
      if(!session)return;
      dirty=true;clearTimeout(timer);
      timer=setTimeout(()=>save(),320);
    }
    $('exitWizard').onclick=leave;
    $('keepDraft').onclick=()=>save(true);
    const recordChange=ev=>{
      if(!session||api.step()===9||ev.target.closest('#draftBar,#statsSide'))return;
      if(ev.type==='click'&&!ev.target.closest('button,[role=button],.opt-card'))return;
      if(ev.target.closest('[data-inspect],a,[data-ra-save],#techResultCount'))return;
      touch();
    };
    for(const type of ['input','change','click'])$('view-wizard').addEventListener(type,recordChange,true);
    w.addEventListener('pagehide',()=>save());
    document.addEventListener('visibilitychange',()=>{if(document.hidden)save()});
    function draftList(){
      pause();
      const list=$('draftCards');list.replaceChildren();
      const rows=forDrafts();
      $('draftPanel').hidden=!rows.length;
      for(const item of rows){
        const card=document.createElement('div');card.className='draft-row';
        const title=document.createElement('b'),meta=document.createElement('span');
        title.textContent=item.sheet.name||'Unnamed sorcerer';
        meta.textContent='Step '+item.step+' · '+api.names[item.step-1]+' · '+new Date(item.time).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
        const body=document.createElement('div');body.append(title,meta);
        const go=document.createElement('button'),drop=document.createElement('button');
        go.type=drop.type='button';go.className='btn btn-small';drop.className='btn btn-ghost btn-small';
        go.textContent='Resume';drop.textContent='Discard';
        go.onclick=()=>{try{api.resume(item)}catch{api.manager();message('This draft could not be opened. Your saved sheets are unchanged.',true)}};
        drop.onclick=()=>{
          if(!confirm('Discard this draft? Your saved character and trackers will stay in place.'))return;
          try{localStorage.removeItem(prefix+item.key);draftList()}catch{message('Unable to remove this draft.',true)}
        };
        card.append(body,go,drop);list.append(card);
      }
    }
    $('importSheet').onchange=async ev=>{
      const file=ev.target.files[0];ev.target.value='';if(!file)return;
      let imported;
      try{
        if(file.size>5000000)throw Error('Too large');
        imported=checkData(JSON.parse((await file.text()).replace(/^\ufeff/,'')));
        if(Number(imported.sheet.v)>api.version)throw Error('Newer version');
        imported.sheet=api.prepare(imported.sheet);
      }catch{message('Unable to read this backup. Choose a character JSON file exported here, up to 5 MB. Your saved sheets are unchanged.',true);return}
      const c=imported.sheet;
      if(!confirm('Add “'+(c.name||'Unnamed')+'” and its trackers as a new local character? Existing sheets will stay in place.'))return;
      try{
        const roster=api.roster();
        do{c.id=api.id()}while(roster.some(r=>r.id===c.id)||localStorage.getItem(tracker(c.id))!==null);
        if(roster.some(r=>r.name===c.name))c.name=(c.name||'Unnamed')+' (imported)';
        if(imported.trackers)localStorage.setItem(tracker(c.id),JSON.stringify(imported.trackers));
        if(!api.save(roster.concat(c))){localStorage.removeItem(tracker(c.id));throw Error('Unable to persist')}
      }catch{message('Unable to add this sheet. Check the available space in this browser.',true);return}
      api.manager();message('Imported '+c.name+' as a new local character.');
    };
    $('importButton').onclick=()=>$('importSheet').click();
    return {begin,touch,save,leave,finish,list:draftList,export(c){
      try{download(c);message('Backup prepared for '+c.name+'. Keep the file somewhere private.')}
      catch{message('Could not prepare this backup. Check access to browser storage.',true)}
    }};
  };
})(window);
