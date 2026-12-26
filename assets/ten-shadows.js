/* Expanded Ten Shadows. A saved roster is a campaign record. The battlefield is a separate list. */
(function(w){
  'use strict';
  const forms=['dog','gama','rabbit','nue','serpent','deer','ox','tiger','elephant','mahoraga','totality'];
  const wells=[
    ['Wells Unknown Abyss',1,3],['Stormfang Hounds',0,3],['Coiling Thunderhead',4,3],
    ['Warren of Binding Tongues',2,1],['Sky-Hart Sanctuary',5,3],['Monsoon Juggernaut',8,6],
    ['Mourning Thunderbird',7,3],['Abyssal Constrictor',4,7],['White Antler Totality',10,5],
    ['Floodplain Toad',1,8],['Stampede Mirage',6,2],['Serpent of the Healing Coil',4,5],
    ['Savannah Execution Hound',10,7],['Elephant of the Last Refuge',8,2],['Thunderhorn Ox',6,3]
  ];
  const presets=[['Zagroth',10,6,7,4],['Hageshi',8,5,3,2],['Agito',3,4,7,5]];
  const dogs=['dogW','dogB'],toads=['gama','gama2','gama3','gama4'];
  const keys=[...dogs,...toads,'nue','rabbit','serpent','deer','ox','tiger','elephant','mahoraga'];
  const named='totality';
  const safe=x=>String(x??'').replace(/[&<>"']/g,s=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[s]));
  const int=(n,min=0,max=9999)=>Math.max(min,Math.min(max,Math.floor(+n||0)));
  function state(st){
    const f=st.ten=st.ten||{};
    f.roster=f.roster||{};
    for(const dog of dogs)f.roster[dog]=f.roster[dog]||{tamed:true};
    f.fusions=f.fusions||[];f.manifested=f.manifested||[];f.storage=f.storage||[];
    f.wheel=Object.assign({tracks:[],quickUsed:0},f.wheel);
    f.domain=Object.assign({clones:0},f.domain);
    f.orders=f.orders||{};
    if(f.rules!==21){
      if(f.manifested.length||f.fusions.length||Object.keys(f.roster).length>2){
        st.beforeTen21=st.beforeTen21||JSON.parse(JSON.stringify(f));
      }
      // The original tracker stored an entire Gama group in one row. Keep a recorded loss
      // and all surviving active toads individually. Retain the earlier record for reference.
      const old=f.roster.gama||{};
      if(old.tamed)for(const k of toads.slice(1))if(!f.roster[k])f.roster[k]={tamed:true};
      let ix=old.destroyed?1:0;
      const order=[];
      function individual(c){
        if(c.key==='gama'){
          if(c.copy)c.key=order[0]||'gama';
          else {c.key=toads[ix++]||'gama';order.push(c.key)}
        }
        return c;
      }
      f.manifested.forEach(individual);
      const spare=[];
      for(const u of f.fusions)if(!u.members){
        for(const c of [u.compA,u.compB].filter(Boolean)){
          individual(c);
          if(c===u.compA)c.hp=Math.max(1,Math.min(c.hp,u.hp??c.hp));
          spare.push(c);
        }
      }
      f.fusions=f.fusions.filter(t=>t.members);
      f.manifested.push(...spare);
      for(const [k,r]of Object.entries(f.roster)){
        if(!r.passedInto||!f.roster[r.passedInto])continue;
        const dest=f.roster[r.passedInto];
        dest.inherited=k;
        if(dogs.includes(k)&&dogs.includes(r.passedInto))dest.namedDog=true;
      }
      for(const c of f.manifested)if(!c.copy&&f.roster[c.key])f.roster[c.key].hp=c.hp;
      f.rules=21;
    }
    for(const k of keys) f.roster[k]=f.roster[k]||{};
    return f;
  }
  function model(st,ctx){
    const f=state(st), {lv,pb,mod,score,feat}=ctx,r=k=>f.roster[k],rows=f.manifested;
    const spec=k=>ctx.specs.find(x=>x.key===(toads.includes(k)?'gama':k));
    const label=k=>r(k)?.namedDog?'Divine Dog Totality':(toads.includes(k)?'Gama '+(toads.indexOf(k)+1):spec(k)?.name.split(' — ')[0]||k)+(r(k)?.totality?' · Totality':'');
    const baseHP=k=>spec(k)?.hp(lv,pb)||0;
    function max(k){
      const a=r(k);
      if(a.namedDog)return Math.max(37+2*pb,25+5*lv);
      if(a.inherited)return baseHP(k)+baseHP(a.inherited);
      return a.totalityMax||baseHP(k);
    }
    function cost(k){
      const a=r(k);
      if(a.namedDog)return 2;
      if(a.inherited){
        const first=spec(k).cost,second=spec(a.inherited).cost;
        return Math.max(first,second)+Math.ceil(Math.min(first,second)/2);
      }
      return a.totalityCost||spec(k).cost;
    }
    // Keep damage, not the old maximum, when a level or PB increase changes a profile.
    for(const k of keys){
      const row=r(k),prev=row.maximum,limit=max(k);
      if(prev && prev!==limit && row.tamed && !row.destroyed && !row.passedOn){
        if(row.hp!=null)row.hp=Math.min(limit,Math.max(1,row.hp+limit-prev));
        for(const a of rows.filter(a=>a.key===k)){
          a.hp=Math.min(limit,Math.max(1,a.hp+limit-(a.maxHp||prev)));
          a.maxHp=limit;
        }
      }
      row.maximum=limit;
    }
    const hp=k=>Math.min(max(k),r(k).hp??max(k));
    const group=k=>r(k)?.totality?k:dogs.includes(k)?'dogs':toads.includes(k)?'toads':k;
    const cat=k=>r(k).namedDog?named:r(k).totality?'inherited':dogs.includes(k)?'dog':toads.includes(k)?'gama':k;
    const {slots:capacity,freeCommands}=w.RitualTechniques.tenShadowLimits(lv);
    f.commandsUsed=int(f.commandsUsed,0,freeCommands);
    const alive=k=>!!r(k)?.tamed&&!r(k).destroyed&&!r(k).passedOn;
    const active=k=>rows.some(a=>!a.copy&&a.key===k);
    const fused=k=>f.fusions.some(u=>u.members.some(a=>a.key===k||(toads.includes(k)&&toads.includes(a.key)&&!r(k).totality)));
    const worn=k=>f.worn===k||(toads.includes(k)&&toads.includes(f.worn));
    const used=k=>active(k)||fused(k)||worn(k)||f.embodied===k||(k==='mahoraga'&&f.wheel.active);
    const available=k=>alive(k)&&!used(k)&&!(k==='mahoraga'&&f.wheelLockout);
    function slots(add=[]){
      const set=new Set(rows.filter(c=>!c.copy).map(c=>group(c.key)).concat(add.map(group)));
      return f.fusions.length+set.size+(set.has('mahoraga')?capacity-1:0);
    }
    function remove(k){
      for(let j=rows.length-1;j>=0;j--)if(rows[j].key===k)rows.splice(j,1);
      if(!rows.some(o=>group(o.key)===group(k)))delete f.orders[group(k)];
    }
    function lose(k){
      r(k).destroyed=true;r(k).hp=0;
      remove(k);
      if(f.bond===k)f.bond=null;
    }
    function body(k,free=false){
      return {key:k,hp:hp(k),maxHp:max(k),duringDomain:free};
    }
    function dismiss(k){
      const e=rows.find(o=>o.key===k&&!o.copy);
      if(e)r(k).hp=Math.min(e.hp,max(k));
      remove(k);
    }
    function unpack(ix,returnBodies=true){
      const u=f.fusions.splice(ix,1)[0];
      if(!u)return;
      const wiped=u.bases.every(o=>o.hp<=0);
      for(const c of u.members){
        const base=u.bases.find(o=>o.key===c.key);
        if(wiped||(base&&base.hp<=0)){lose(c.key);continue}
        r(c.key).hp=Math.min(c.hp,base?base.hp:c.hp,max(c.key));
        if(!u.chimera&&returnBodies&&slots([c.key])<=capacity)rows.push(body(c.key,c.duringDomain));
      }
    }
    function close(){
      for(let i=f.fusions.length-1;i>=0;i--)if(f.fusions[i].members.some(x=>x.duringDomain))unpack(i);
      rows.filter(x=>x.duringDomain&&!x.copy).forEach(x=>dismiss(x.key));
      for(let i=rows.length-1;i>=0;i--)if(rows[i].copy)rows.splice(i,1);
      f.domain={clones:0,active:false,copyUsed:false};
    }
    function rest(){
      close();
      for(let i=f.fusions.length-1;i>=0;i--)unpack(i);
      for(const k of keys)if(alive(k)&&!(k==='rabbit'&&active(k))){
        r(k).hp=max(k);delete r(k).daily;
      }
      for(const e of rows){e.hp=hp(e.key);e.maxHp=max(e.key)}
      Object.assign(f,{commandsUsed:0,worn:null,embodied:null,wheelLockout:false,mahoragaLR:0,rabbitFreeUsed:false,
        wheel:{tracks:[],quickUsed:0},deerSpent:0,agitoSpent:0,submerged:false,legendary:0,trial:null});
    }
    function canMerge(recipe){
      const members=recipe.slice(1).map(index=>rows.filter(c=>!c.copy&&cat(c.key)===forms[index]));
      if(members.some(m=>!m.length))return false;
      if(recipe[1]===0&&members[0].length!==2)return false;
      return true;
    }
    const canChimera=lv>=11&&score>=20&&feat('Chimerafication');
    const deerMax=lv*Math.max(0,10+mod),agitoMax=pb*score;
    return {f,r,label,max,hp,cost,alive,group,cat,active,fused,worn,used,available,slots,capacity,freeCommands,
      remove,lose,body,dismiss,unpack,close,rest,canMerge,canChimera,deerMax,agitoMax};
  }
  const button=(id,title,arg='',off=false)=>'<button type="button" data-ten="'+id+'" data-key="'+safe(arg)+'"'+(off?' disabled':'')+'>'+safe(title)+'</button>';
  const option=(k,n,off=false)=>'<option value="'+safe(k)+'"'+(off?' disabled':'')+'>'+safe(n)+'</option>';
  const field=(id,label,value='',limit=120)=>'<label>'+safe(label)+'<input type="text" maxlength="'+limit+'" id="ten-'+id+'" value="'+safe(value)+'"></label>';
  const val=(id,label,n,min,max)=>'<label>'+safe(label)+'<input id="ten-'+id+'" type="number" value="'+n+'" min="'+min+'" max="'+max+'"></label>';
  const choose=(id,label,options)=>'<label>'+safe(label)+'<select id="ten-'+id+'">'+options+'</select></label>';
  const panel=(title,body,open=false)=>'<details class="ten-section"'+(open?' open':'')+'><summary>'+safe(title)+'</summary><div class="ten-inner">'+body+'</div></details>';
  function html(st,ctx){
    const {f,r,label,max,hp,cost,alive,active,fused,worn,available,slots,capacity,freeCommands,canMerge,canChimera,deerMax,agitoMax,group,cat}=model(st,ctx);
    const {lv,pb,mod,feat}=ctx,G=f.domain,W=f.wheel,free=G.active;
    const availableText=k=>label(k)+' · '+cost(k)+' CE';
    let h='<div class="ten21"><h4>Ten Shadows · '+slots()+' / '+capacity+' slots</h4>'+
      '<p>Shadows act independently after you, even without orders. Set an initial objective at no extra cost. Within 120 ft, redirect one manifestation with your action, bonus action or triggered reaction. An order never grants extra actions. The Dogs share a turn, as do the Gama.</p>';
    if(freeCommands)h+='<div class="ten-bar"><strong aria-live="polite">Free commands left on your turn · '+(freeCommands-f.commandsUsed)+' / '+freeCommands+'</strong>'+
      button('command','Use free command','',!slots()||f.commandsUsed>=freeCommands)+button('undoCommand','Undo command','',!f.commandsUsed)+'</div>';
    if(freeCommands)h+='<p class="small">Use these only on your turn. Off your turn, redirect with a triggered reaction.</p>';
    if(feat('Shikigami Specialist'))h+='<p>Shikigami Specialist has its own once-per-turn command on your turn. Track it separately.</p>';
    h+='<div class="ten-bar"><a target="_blank" rel="noopener" href="'+safe(ctx.url)+'#l1-2">Command rules ↗</a><a target="_blank" rel="noopener" href="'+safe(ctx.url)+'#manual">All 40 profiles ↗</a>'+button('turn','Start my next turn')+button('round','New round')+'</div>';
    if(st.beforeTen21&&!f.checked)h+='<p>Earlier roster converted. Check individual Gama and ended fusions against your notes. The earlier record is retained.</p>'+button('checked','Roster checked');
    if(f.trial){
      const t=f.trial;
      h+='<div class="ten-trial"><b>Trial · '+safe(label(t.key))+' · '+t.fee+' CE paid</b><p>Level '+t.lv+' · '+t.max+' HP · AC '+t.ac+' · attack '+(t.attack>=0?'+':'')+t.attack+' · DC '+t.dc+' · Independent initiative. No refund.</p>';
      if(t.void)h+='<p>Outside aid recorded. The helper joins the fight and no victory can tame this shadow.</p>';
      else h+=button('victory','Defeated at 0 HP without aid')+button('interference','Outside aid');
      h+=button('failure','Trial ended without taming')+'</div>';
    }
    let activeList='';
    for(const [j,o] of f.manifested.entries()){
      const k=o.key,limit=max(k);
      activeList+='<div class="ten-row"><b>'+safe(label(k))+(o.copy?' · copy':o.duringDomain?' · Garden':'')+'</b>'+
        val('hp-'+j,'HP / '+limit,Math.min(o.hp,limit),0,limit)+button('hp','Set HP',j)+button('dismiss','Dismiss',j);
      if(!o.copy && f.manifested.findIndex(c=>!c.copy&&group(c.key)===group(k))===j)
        activeList+=field('order-'+k,'Objective',f.orders[group(k)])+button('order','Save objective',k);
      activeList+='</div>';
    }
    for(const [j,u] of f.fusions.entries()){
      activeList+='<div class="ten-row"><b>'+safe(u.name)+'</b> · '+u.members.map(x=>safe(label(x.key))).join(' + ');
      for(const [n,c]of u.bases.entries())if(c.hp>0)activeList+=val('fusion-'+j+'-'+n,label(c.key)+' / '+c.maxHp,c.hp,0,c.maxHp)+button('fusion-hp','Set HP',j+'-'+n);
      activeList+=button('split',u.chimera?'End chimera':'Separate',j)+button('drop','Dismiss whole form',j)+'</div>';
    }
    if(f.worn)activeList+='<p>Wearing '+safe(label(f.worn))+' · 1 minute '+button('takeoff','End Wearing')+'</p>';
    if(f.embodied)activeList+='<p>Embodied · '+safe(label(f.embodied))+' · 1 hour, Focus '+button('unbody','End Embodiment')+'</p>';
    if(activeList)h+=panel('On the field',activeList,true);
    let roster='<p>Trials · Action within 30 ft. Pay before initiative. Your own shadows may assist. Other aid voids taming. A Gama victory unlocks all four bodies.</p>';
    for(const k of keys){
      const a=r(k);
      if(toads.includes(k)&&k!=='gama'&&!a.tamed)continue;
      const name=label(k),profile=a.namedDog?'totality':dogs.includes(k)?'dog':toads.includes(k)?'gama':k;
      roster+='<div class="ten-row"><a href="'+safe(ctx.url)+'#stat-'+profile+'" target="_blank" rel="noopener">'+safe(name)+'</a> ';
      if(a.passedOn)roster+='Passed to '+safe(label(a.passedInto));
      else if(a.destroyed)roster+='<strong>Lost permanently</strong>';
      else if(!a.tamed)roster+=button('trial','Trial · '+cost(k)+' CE',k,!!f.trial);
      else{
        roster+='<span>'+hp(k)+' / '+max(k)+' HP'+(a.inherited?' · inherits '+safe(label(a.inherited)):'')+'</span>';
        if(active(k))roster+='Manifested';
        else if(fused(k))roster+='In fusion';
        else if(worn(k))roster+='Worn';
        else if(f.embodied===k)roster+='Embodied';
        else if(available(k)){
          roster+=button('summon','Call · '+(free?0:cost(k))+' CE',k,slots([k])>capacity);
          if(lv>=8&&k!=='mahoraga')roster+=button('wear','Wear · '+Math.ceil(cost(k)/2)+' CE',k,!!f.embodied||W.active||f.wheelLockout||toads.includes(k)&&toads.some(x=>active(x)||fused(x)));
          if(lv>=18&&feat('Maximum • Embodiment')&&!a.totality&&!free)
            roster+=button('embody','Embody · '+Math.ceil(cost(k)/2)+' CE',k,!!f.worn||W.active);
        }
      }
      roster+='</div>';
    }
    for(const [part,groupKeys] of [['Dogs',dogs],['Gama',toads]]){
      const can=groupKeys.filter(k=>available(k)&&!r(k).totality);
      if(can.length>1)roster+=button('callGroup','Call all available '+part+' · '+(free?0:can.length)+' CE',part,slots(can)>capacity);
    }
    if(free)roster+='<label><input type="checkbox" id="ten-copy"'+(G.copyUsed?' disabled':'')+'> Make one copy with the next call this round. Share its actions, objective, recharge and limited uses.</label>';
    h+=panel('Roster & paid trials',roster,true);

    const valid=k=>!['mahoraga','rabbit'].includes(k)&&!r(k).totality;
    const donors=keys.filter(k=>valid(k)&&r(k).tamed&&r(k).destroyed&&!r(k).passedOn);
    const hosts=keys.filter(k=>valid(k)&&available(k));
    if(donors.length&&hosts.length)h+=panel('Totality · one hour during a rest',
      choose('dead','Fallen donor',donors.map(k=>option(k,label(k))).join(''))+
      choose('host','Recipient',hosts.map(k=>option(k,label(k))).join(''))+
      button('inherit','Complete permanent rite')+'<p>Inheriting one Dog into the other requires Divine Dog Totality. All other rituals add maximum HP and charge the higher cost plus half the lower, rounded up.</p>');
    if(lv>=11){
      let fuse='<p>Use two complete manifested source groups. No extra CE. A separation never restores spent HP or actions. If slots run out, the base returns first. Dismiss another form before separating to make room.</p>'+
        choose('recipe','Wells recipe',wells.map((a,j)=>option(j,a[0]+(canMerge(a)?'':' · sources required'),!canMerge(a))).join(''))+
        button('merge','Merge · action',null,f.wheelLockout||!wells.some(canMerge));
      if(canChimera){
        let menu=keys.filter(k=>available(k)).map(k=>option(k,availableText(k))).join('');
        fuse+='<h5>Chimerafication · action, one minute</h5><p>Pay full prices even inside the Garden. One slot. Record each donor’s selected feature in your notes. At 0 HP the entire recipe is lost.</p>'+
          choose('preset','Preset',presets.map((a,j)=>option(j,a[0]+' · '+a.slice(1).map(k=>forms[k]).join(' + '))).join(''))+
          button('preset','Build preset','',f.wheelLockout||slots()>=capacity)+
          choose('base','Custom base',menu)+choose('one','First donor',menu)+
          ['two','three'].map(k=>choose(k,'Optional donor',option('','None')+menu)).join('')+
          button('chimera','Build custom chimera','',f.wheelLockout||slots()>=capacity);
      }else fuse+='<p>Named and custom chimeras require Chimerafication and CE score 20.</p>';
      h+=panel('Wells & chimeras',fuse);
    }
    if(lv>=6)h+=panel('Shadow Storage',field('object','Carried object')+button('store','Store')+
      '<p>No creatures. Weight still counts. Retrieval is an object interaction, or 1 CE for triggered or distant retrieval.</p>'+
      f.storage.map((s,j)=>'<p>'+safe(s)+' '+button('get','Retrieve',j)+button('reach','Special · 1 CE',j)+'</p>').join(''));
    if(lv>=17){
      let detail='';
      if(f.wheelLockout)detail+=button('unlock','End of next turn · clear lockout');
      if(!W.active) detail+=button('wheel','Wheel Wearing · 10 CE','',!!(W.used||f.wheelLockout||!available('mahoraga')||f.embodied))+'<p>Requires available, tamed Mahoraga. One minute, once per long rest.</p>';
      else {
        detail+='<p>Advance one freshly exposed track at turn end. A repeat exposure can trigger the 3 CE reaction. '+(pb-W.quickUsed)+' quick uses left today.</p>'+
          field('phenomenon','Damage or failed save')+button('expose','Record new exposure','',W.tracks.length>=pb);
        W.tracks.forEach((t,j)=>{
          detail+='<div class="ten-row"><b>'+safe(t.name)+'</b> · '+['Exposed','Advantage','Resistance','Immunity or counter'][t.turns];
          if(t.turns<3)detail+=button('repeat','Exposed again',j)+button('advance','Advance at turn end',j,!t.fresh||W.advanceUsed)+button('quick','Reaction · 3 CE',j,!t.repeat||W.quickUsed>=pb);
          detail+='</div>';
        });
        detail+=button('healing','Start of turn · heal '+Math.max(0,pb+mod)+' HP','',W.healed)+button('edge','Use 3d12 radiant rider','',W.edgeUsed)+button('wheelOff','End Wheel');
      }
      h+=panel('Wheel Wearing',detail,W.active||f.wheelLockout);
    }
    if(lv>=18||ctx.garden){
      let garden='<p>At initiative 20, chosen hostiles touching a surface are restrained until the next count. Protected targets save STR. Summon attacks still roll.</p>';
      garden+=free?'<p>Originals called here are free. Clones have 1 HP, movement only. '+G.clones+' active.</p>'+
        val('count','New clones',1,1,100)+button('clone','Create · 1 CE each')+button('swap','Reaction · swap',null,!G.clones)+button('dropClone','Remove one clone',null,!G.clones)+button('collapse','End Garden'):
        button('garden','Chimera Shadow Garden · '+ctx.action+' · '+ctx.price+' CE');
      h+=panel('Chimera Shadow Garden',garden,free);
    }
    let uses='';
    if(alive('rabbit'))uses+=button('rabbit','Single familiar · '+(f.rabbitFreeUsed?'1 CE':'free'))+'<p>Eight hours. No inheritance or permanent loss from a familiar.</p>';
    if(alive('deer')||keys.some(k=>alive(k)&&r(k).inherited==='deer'))
      uses+=val('deer','Round Deer · healing spent / '+deerMax,f.deerSpent||0,0,deerMax)+button('deer','Record healing');
    if(canChimera)uses+=val('agito','Agito · healing spent / '+agitoMax,f.agitoSpent||0,0,agitoMax)+button('agito','Record healing');
    if(alive('mahoraga'))uses+=val('lr','Legendary Resistances spent / 3',f.mahoragaLR||0,0,3)+button('lr','Record uses');
    if(ctx.shikigami)uses+=choose('bond','Bonded Shadow after a long rest',option('','Choose one…')+keys.filter(alive).map(k=>option(k,label(k))).join(''))+
      button('bond','Set bond')+(f.bond?' Current bond · '+safe(label(f.bond)):'');
    if(uses)h+=panel('Shared reserves & bond',uses);
    const history='<p>For characters transferring witnessed results only. A current trial must be paid above. A permanent loss cannot be imported twice or reversed here.</p>'+
      choose('legacy','Previously earned',keys.filter(k=>!r(k).tamed&&(!toads.includes(k)||k==='gama')).map(k=>option(k,label(k))).join(''))+
      button('old','Record prior solo victory','',!!f.trial)+choose('priorLoss','Earlier loss',keys.filter(available).map(k=>option(k,label(k))).join(''))+button('oldLoss','Record permanent loss')+
      '<label>Recharge, orders and permanent notes<textarea id="ten-record" rows="3" maxlength="5000">'+safe(f.record)+'</textarea></label>'+button('notes','Save notes');
    h+=panel('Earlier roster & notes',history);
    return h+'<p role="status" class="small">'+safe(f.last||'')+'</p></div>';
  }

  function bind(root,st,ctx,ui){
    const q=k=>root.querySelector('#ten-'+k),val=k=>q(k)?.value.trim()||'';
    root.onclick=function(event){
      const btn=event.target.closest('button[data-ten]');if(!btn||btn.disabled)return;
      const {f,r,label,max,hp,cost,alive,active,available,group,slots,capacity,freeCommands,body,dismiss,lose,unpack,close,canMerge,canChimera,cat,agitoMax,deerMax}=model(st,ctx);
      const {lv,pb,score,mod,feat}=ctx, W=f.wheel, G=f.domain, rows=f.manifested;
      const id=btn.dataset.ten, k=btn.dataset.key,j=+k,o=rows[j];
      const alert=ui.toast;
      let msg='';
      function pay(n){
        if(!ui.pay(n))return false;
        if(n)msg=n+' CE spent.';
        return true;
      }
      function victory(shadow){
        for(const a of toads.includes(shadow)?toads:[shadow]){
          if(!r(a).tamed && !r(a).destroyed){r(a).tamed=true;r(a).hp=max(a)}
        }
      }
      function fusion(name,base,members,bonus,chimera){
        const bases=base.map((c,x)=>{
          const extra=x===0?bonus:0;
          return {key:c.key,hp:Math.min(c.hp,c.maxHp)+extra,maxHp:c.maxHp+extra};
        });
        if(!chimera)members.forEach(c=>dismiss(c.key));
        f.fusions.push({name,bases,members,chimera});
      }
      function perish(n){return confirm('Mark '+n+' permanently lost at 0 HP? Resolve any ability that prevents 0 first.')}
      if(id==='trial'){
        if(f.trial||!r(k)||r(k).tamed||r(k).destroyed)return;
        const fee=cost(k);
        if(!pay(fee))return;
        const ac=parseInt(ctx.specs.find(x=>x.key===k).ac,10)+pb;
        f.trial={key:k,fee,lv,pb,mod,max:max(k),ac,attack:pb+mod,dc:8+pb+mod};
        msg+=' Roll initiative for '+label(k)+'. Use higher printed attacks and save DCs.';
      }else if(id==='interference'&&f.trial)f.trial.void=true;
      else if(id==='victory'&&f.trial&&!f.trial.void){
        victory(f.trial.key);msg=label(f.trial.key)+' tamed. Pay separately to call.';f.trial=null;
      }else if(id==='failure')f.trial=null;
      else if(id==='old'){
        const who=val('legacy');
        if(!who||f.trial||r(who).tamed||!confirm('Record an established solo victory from an earlier sheet? This is not a new trial.'))return;
        victory(who);msg='Earlier victory recorded for '+label(who)+'.';
      }else if(id==='oldLoss'){
        const who=val('priorLoss');
        if(!who||!available(who)||!perish(label(who)))return;
        lose(who);msg='Recorded prior loss.';
      }else if(id==='checked')f.checked=true;
      else if(id==='notes'){f.record=val('record');msg='Notes saved.'}
      else if(id==='summon'||id==='callGroup'){
        const list=id==='summon'?[k]:(k==='Dogs'?dogs:toads).filter(x=>available(x)&&!r(x).totality);
        if(!list.length||!list.every(available)||slots(list)>capacity)return alert('No open slot or source.');
        if(!pay(G.active?0:list.reduce((p,a)=>p+cost(a),0)))return;
        for(const a of list)rows.push(body(a,!!G.active));
        if(G.active&&!G.copyUsed&&q('copy')?.checked&&list[0]!=='mahoraga'){
          rows.push({...body(list[0],true),copy:true});G.copyUsed=true;
        }
        msg+=' Initial objective is free.';
      }else if(id==='command'){
        if(!slots()||f.commandsUsed>=freeCommands)return;
        f.commandsUsed++;
        msg='Free command used. The shadow acts at its next legal opportunity.';
      }else if(id==='undoCommand'){
        if(!f.commandsUsed)return;
        f.commandsUsed--;
        msg='Restored one free command.';
      }else if(id==='order'){
        f.orders[group(k)]=val('order-'+k);
        msg='Objective saved.'+(freeCommands?' Track free commands separately above.':' The first objective on manifestation is free.');
      }else if(id==='hp'&&o){
        const v=val('hp-'+j);if(!v)return;
        const now=int(v,0,max(o.key));
        if(o.key==='rabbit'&&now>o.hp)return alert('Active rabbits cannot heal.');
        if(!o.copy && now===0&&!perish(label(o.key)))return;
        o.hp=now;
        if(!o.copy)r(o.key).hp=now;
        if(now===0){if(o.copy)rows.splice(j,1);else lose(o.key)}
      }else if(id==='dismiss'&&o){if(o.copy)rows.splice(j,1);else dismiss(o.key)}
      else if(id==='wear'&&available(k)&&lv>=8&&k!=='mahoraga'&&!W.active&&!f.wheelLockout&&!f.embodied){
        if(!pay(Math.ceil(cost(k)/2)))return;
        f.worn=k;
      }else if(id==='takeoff')f.worn=null;
      else if(id==='embody'&&lv>=18&&feat('Maximum • Embodiment')&&available(k)&&!r(k).totality&&!f.worn&&!W.active&&!G.active){
        if(!pay(Math.ceil(cost(k)/2)))return;
        f.embodied=k;
      }else if(id==='unbody')f.embodied=null;
      else if(id==='inherit'){
        const donor=val('dead'), host=val('host');
        if(!donor||!host||!available(host)||!r(donor).destroyed||r(donor).passedOn||r(host).totality||r(donor).totality)return;
        const dog=dogs.includes(donor)&&dogs.includes(host);
        if(dog&&!feat('Divine Dog Totality'))return alert('Dog inheritance needs Divine Dog Totality.');
        if(!confirm('Permanently transfer '+label(donor)+' to '+label(host)+' after the one-hour rite?'))return;
        const current=hp(host);
        Object.assign(r(host),{totality:true,namedDog:dog,inherited:donor});
        Object.assign(r(donor),{passedOn:true,passedInto:host});
        r(host).hp=Math.min(max(host),current+max(donor));r(host).maximum=max(host);
        msg=label(host)+' now costs '+cost(host)+' CE.';
      }else if(id==='merge'&&lv>=11&&!f.wheelLockout){
        const recipe=wells[+val('recipe')];if(!recipe||!canMerge(recipe))return;
        const parts=index=>rows.filter(c=>!c.copy&&cat(c.key)===forms[index]).map(c=>({...c}));
        const base=parts(recipe[1]);
        fusion(recipe[0],base,base.concat(parts(recipe[2])),recipe[0]==='Floodplain Toad'?25:0,false);
        msg='One slot. Keep all spent actions.';
      }else if((id==='preset'||id==='chimera')&&canChimera&&!f.wheelLockout&&slots()<capacity){
        const recipe=id==='preset'?presets[+val('preset')]:null;
        const picked=recipe?recipe.slice(1).map(index=>keys.find(k=>available(k)&&cat(k)===forms[index])):
          ['base','one','two','three'].map(val).filter(Boolean);
        if(picked.length<2||!picked.every(k=>k&&available(k))||new Set(picked).size!==picked.length)return alert('Choose distinct available living contributors.');
        if(picked.some(x=>r(x).totality&&!r(x).namedDog))return alert('Use an original or the named Dog profile.');
        const contributors=picked.map(x=>body(x));
        const total=picked.reduce((p,x)=>p+cost(x),0);
        const bonus=recipe?.[0]==='Agito'?370+13*pb-max(picked[0]):picked.slice(1).reduce((p,x)=>p+Math.floor(max(x)/4),0);
        if(!confirm('Pay '+total+' CE and commit '+picked.map(label).join(', ')+'? All contributors are lost if the fusion falls.'))return;
        if(!pay(total))return;
        fusion(recipe?.[0]||'Chimera',[contributors[0]],contributors,bonus,true);
      }else if(id==='fusion-hp'){
        const [i,n]=k.split('-').map(Number), u=f.fusions[i],c=u.bases[n];
        const v=val('fusion-'+k);if(!v)return;
        const now=int(v,0,c.maxHp);
        if(c.key==='rabbit'&&now>c.hp)return alert('Active rabbits cannot heal.');
        const last=!u.bases.some((a,b)=>b!==n&&a.hp>0);
        if(now===0&&!perish(last?'all contributors':label(c.key)))return;
        c.hp=now;
        if(!now){lose(c.key);if(last)unpack(i,false)}
      }else if(id==='split'||id==='drop')unpack(j,id==='split');

      else if(id==='round'){G.copyUsed=false;W.advanceUsed=false;msg='Copy and advancement limits refreshed.'}
      else if(id==='turn'){f.commandsUsed=0;W.healed=false;W.edgeUsed=false;W.tracks.forEach(t=>{t.fresh=false;t.repeat=false});msg='Turn started.'+(freeCommands?' Free commands refreshed.':'')+(W.active?' Recheck exposed tracks before advancing.':'')}
      else if(id==='wheel'&&lv>=17&&available('mahoraga')&&!W.used&&!f.embodied){
        if(!pay(10))return;
        f.worn=null;Object.assign(W,{active:true,used:true,tracks:[],healed:false,edgeUsed:false,advanceUsed:false});
      }else if(id==='expose'&&W.active){
        const name=val('phenomenon');
        if(!name||W.tracks.length>=pb||W.tracks.some(t=>t.name.toLowerCase()===name.toLowerCase()))return alert('Choose a new phenomenon or mark an existing one exposed again.');
        W.tracks.push({name,turns:0,fresh:true});
      }else if(id==='repeat'&&W.active){W.tracks[j].fresh=true;W.tracks[j].repeat=true}
      else if(id==='advance'&&W.active&&W.tracks[j].fresh&&!W.advanceUsed){
        W.tracks[j].turns=Math.min(3,W.tracks[j].turns+1);W.advanceUsed=true;
        W.tracks.forEach(t=>{t.fresh=false;t.repeat=false});
      }else if(id==='quick'&&W.active&&W.tracks[j].repeat&&W.quickUsed<pb){
        if(!pay(3))return;
        W.tracks[j].turns=Math.min(3,W.tracks[j].turns+1);W.tracks[j].repeat=false;W.quickUsed++;
      }else if(id==='healing'&&W.active&&!W.healed){ui.heal(Math.max(0,pb+mod));W.healed=true}
      else if(id==='edge'&&W.active&&!W.edgeUsed)W.edgeUsed=true;
      else if(id==='wheelOff'&&W.active){
        if(W.tracks.filter(t=>t.turns>=3).length>=3)ui.exhaust(1);
        W.active=false;W.tracks=[];f.wheelLockout=true;
      }else if(id==='unlock')f.wheelLockout=false;
      else if(id==='garden'&&!G.active&&(lv>=18||ctx.garden)){
        if(!pay(ctx.price))return;
        G.active=true;G.clones=0;G.copyUsed=false;f.embodied=null;
        msg+=' Focus on the Garden. Mark any replaced Focus effect ended.';
      }else if(id==='clone'&&G.active){
        const amount=int(val('count'),1,100);if(!pay(amount))return;G.clones+=amount;
      }else if((id==='swap'||id==='dropClone')&&G.active&&G.clones)G.clones--;
      else if(id==='collapse'&&G.active){
        close();ui.exhaust(2);
        msg='Garden ended. Add Burnout for '+ctx.burnout+' rounds. Paid survivors remain.';
      }else if(id==='store'&&val('object'))f.storage.push(val('object'));
      else if(id==='get'||id==='reach'){
        if(id==='reach'&&!pay(1))return;
        msg+=' Retrieved '+f.storage.splice(j,1)[0]+'.';
      }else if(id==='deer')f.deerSpent=int(val('deer'),0,deerMax);
      else if(id==='agito')f.agitoSpent=int(val('agito'),0,agitoMax);
      else if(id==='lr')f.mahoragaLR=int(val('lr'),0,3);
      else if(id==='rabbit'){
        if(f.rabbitFreeUsed&&!pay(1))return;
        f.rabbitFreeUsed=true;msg+=' A singular familiar lasts eight hours.';
      }else if(id==='bond'&&alive(val('bond')))f.bond=val('bond');
      else return;
      f.last=msg.trim()||'Record updated.';
      if(q('record'))f.record=val('record');
      ui.save();ui.paint();ui.toast(f.last);
    };
  }
  w.TenShadows={state,model,html,bind};
})(window);
