/* Campaign records live next to the character's other local sheet counters.
   One native/temporary CE payment per action. Render from state after success. */
(function (w) {
  'use strict';
  const handlers = Object.create(null);
  const safe = t => String(t??'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const key = t=>t.trim().normalize('NFKC').toLowerCase().replace(/\s+/g,' ');
  const button=(a,title,off=false,i='')=>'<button type="button" data-ledger="'+a+'" data-i="'+i+'"'+(off?' disabled':'')+'>'+safe(title)+'</button>';
  const row = html=>'<div class="path-actions ledger-row">'+html+'</div>';
  const field=(id,label,value='',attrs='')=>'<label>'+label+' <input data-field="'+id+'" value="'+safe(value)+'" '+attrs+'></label>';
  const num=(id,label,v=1,min=1)=>field(id,label,v,'type="number" min="'+min+'" step="1" inputmode="numeric" style="width:76px"');
  const para=t=>'<p class="small">'+safe(t)+'</p>';
  const tally=(n,cap,label)=>'<b>'+n+' / '+cap+'</b> '+safe(label);
  const help=(f,url)=>'<p class="ledger-status" role="status">'+safe(f.last||'')+'</p><a href="'+safe(url)+'#play" target="_blank" rel="noopener">Open rules and table tools ↗</a>';
  const d=sides=>Math.floor(Math.random()*sides)+1;
  function show(st,ctx) {
    let list='';
    st.ledgers=st.ledgers||{};
    for(const path of ctx.paths){
      const rule=handlers[path.id]; if(!rule||ctx.level<(rule.level||1)&&!rule.early?.(ctx))continue;
      const f=st.ledgers[path.id]||(st.ledgers[path.id]=rule.blank(ctx));
      list+='<div class="tracker-card"><div class="path21 campaign-ledger" data-book="'+safe(path.id)+'">'+
        '<h4>'+safe(rule.title)+'</h4>'+rule.html(f,ctx)+help(f,path.url)+'</div></div>';
    }
    return list;
  }
  function mount(root,st,ctx) {
    if(!root)return;
    root.innerHTML=show(st,ctx);
    root.onclick=function(e){
      const btn=e.target.closest('button[data-ledger]');if(!btn||btn.disabled)return;
      const section=btn.closest('[data-book]'), id=section.dataset.book;
      const data=st.ledgers[id], rule=handlers[id], action=btn.dataset.ledger;
      const get=name=>section.querySelector('[data-field="'+name+'"]');
      const value=name=>(get(name)?.value||'').trim();
      function finish(s){
        data.last=s;ctx.save();
        const path=ctx.paths.find(p=>p.id===id);
        section.innerHTML='<h4>'+safe(rule.title)+'</h4>'+rule.html(data,ctx)+help(data,path.url);
        ctx.toast(s);
      }
      const pay=amount=>{
        if(amount===0||ctx.spend(amount))return true;
        ctx.toast('Not enough CE. No resources spent.');return false;
      };
      rule.run(data,ctx,{action,i:Number(btn.dataset.i),value,get,finish,pay,fail:ctx.toast});
    };
  }
  function rest(st,ctx,long){
    for(const [id,f] of Object.entries(st.ledgers||{}))handlers[id]?.rest?.(f,ctx,long);
  }

  const organs=['Strength · Muscle Failure','Dexterity · Nerve Colapse','Constitution · Heart Failure','Intelligence · Brain Failure','Wisdom · Occular Failure','Charisma · Stomatic Failure'];
  const limbs=['Arm','Leg'];
  const vitalOptions=(level,limb)=>limb?['None','Decay 1','Decay 2','Enhancement 1','Enhancement 2']:['None','Failure',...(level>=3?['RCT']:[])];
  handlers.e562={
    title:'Vital Link · Targets',
    blank:()=>({targets:[],active:0}),
    html(f,c){
      let h=row(field('target','Target name','','maxlength="90" autocomplete="off"')+button('add','Add target'));
      if(!f.targets.length)return h;
      h+=row(f.targets.map((t,i)=>button('pick',t.name+' · '+(t.lumps+t.rct)+' lumps · '+t.organs.filter(Boolean).length+' stats · '+t.limbs.filter(Boolean).length+' augments',i===f.active,i)).join(''));
      const t=f.targets[f.active];
      h+=row('<strong>'+safe(t.name)+'</strong>'+button('remove','Remove target'));
      h+=row('<b>Lumps · '+t.lumps+'</b>'+button('minus','−1 lump',!t.lumps)+button('plus','+1 lump'));
      if(c.level>=3||t.rct)h+=row('<b>RCT lumps · '+t.rct+'</b>'+button('rminus','−1 RCT lump',!t.rct)+button('rplus','+1 RCT lump',c.level<3));
      h+=para('4th lump causes organ failure. Record the outcome manually. Counts stay as entered until you change them.');
      const choices=(label,i,limb)=>{
        const state=(limb?t.limbs:t.organs)[i];
        return '<div role="group" aria-label="'+label+'">'+row('<strong style="flex:1 0 100%">'+label+'</strong>'+vitalOptions(Math.max(c.level,state===2?3:1),limb).map((v,j)=>button((limb?'limb':'organ')+j,(state===j?'✓ ':'')+v,state===j,i)).join(''))+'</div>';
      };
      h+='<h4>Organ Failure</h4>'+organs.map((v,i)=>choices(v,i,false)).join('');
      if(c.level>=11)h+='<h4>Perfect Impurities · Limb Augments</h4>'+limbs.map((v,i)=>choices(v,i,true)).join('');
      return h;
    },
    run(f,c,{action:a,i,value,finish,fail}){
      if(a==='add'){
        const name=value('target');
        if(!name)return fail('Enter a target name.');
        if(f.targets.some(t=>key(t.name)===key(name)))return fail('Use distinct names to tell targets apart.');
        f.active=f.targets.length;
        f.targets.push({name,lumps:0,rct:0,organs:Array(6).fill(0),limbs:[0,0]});
        return finish(name+' added.');
      }
      if(a==='pick'&&f.targets[i]){f.active=i;return finish('Tracking '+f.targets[i].name+'.')}
      const t=f.targets[f.active];if(!t)return;
      if(a==='remove'){
        if(!w.confirm('Remove the Vital Link record for '+t.name+'?'))return;
        f.targets.splice(f.active,1);f.active=Math.max(0,f.active-1);
        return finish(t.name+' removed.');
      }
      if(['plus','minus','rplus','rminus'].includes(a)){
        const k=a.startsWith('r')?'rct':'lumps';
        if(a==='rplus'&&c.level<3)return;
        t[k]=Math.max(0,t[k]+(a.endsWith('plus')?1:-1));
        return finish(t.name+' · '+t[k]+(k==='rct'?' RCT':'')+' lumps'+(t[k]===4&&a.endsWith('plus')?' · 4th lump causes organ failure.':''));
      }
      const match=/^(organ|limb)([0-4])$/.exec(a);if(!match)return;
      const limb=match[1]==='limb',v=Number(match[2]),label=(limb?limbs:organs)[i],choice=vitalOptions(c.level,limb)[v];
      if(!label||!choice||(limb&&c.level<11))return;
      (limb?t.limbs:t.organs)[i]=v;
      return finish(t.name+' · '+label+' · '+choice);
    }
  };
  handlers.e198=w.FalseDawn;
  handlers.e004={
    title:'Skill Theft · Donor catalogue',level:3,
    blank:()=>({library:[],prepared:[],open:true}),
    html(f,c){
      let h=para('Catalogue one eligible feature per donor after a full qualifying rest. The library is unlimited. Choose up to your proficiency bonus, then lock the preparation until the next long rest.');
      h+=row(field('donor','Donor','','maxlength="100"')+field('ability','Feature or technique','','maxlength="130"')+
        field('source','Source, requirements and uses','','maxlength="460"')+button('record','Record feature'));
      h+='<p>'+tally(f.prepared.length,c.pb,'prepared')+' · '+f.library.length+' collected · '+(f.open?'Choosing':'Locked')+'</p>';
      f.library.forEach((x,i)=>{
        const active=f.prepared.includes(i);
        h+=row('<span><b>'+safe(x.ability)+'</b> · '+safe(x.donor)+'<br>'+safe(x.source)+'</span>'+
          (f.open?button('prepare',active?'Unprepare':'Prepare',!active&&f.prepared.length>=c.pb,i):active?'<b>Prepared</b>':'Dormant'));
      });
      if(f.open)h+=row(button('commit','Finish preparation',f.prepared.length>c.pb));
      return h;
    },
    run(f,c,{action,i,value,finish,fail}){
      if(action==='record'){
        const donor=value('donor'),ability=value('ability'),source=value('source');
        if(!donor||!ability||!source)return fail('Enter the donor, feature and source details.');
        if(f.library.some(x=>key(x.donor)===key(donor)))return fail('This donor has already supplied a feature.');
        f.library.push({donor,ability,source});finish(f.open?'Added to the catalogue. Choose your preparations.':'Recorded as dormant until the next long rest.');
      }
      if(action==='prepare'&&f.open&&f.library[i]){
        if(f.prepared.includes(i))f.prepared=f.prepared.filter(j=>j!==i);
        else if(f.prepared.length<c.pb)f.prepared.push(i);
        else return fail('Preparation limit reached.');
        finish('Choose any eligible entries up to PB. Finish preparation before play.');
      }
      if(action==='commit'&&f.open&&f.prepared.length<=c.pb){f.open=false;finish('Preparation locked until your next long rest.')}
    },
    rest(f,c,long){if(long){f.open=true;f.last='Long rest complete. Keep or change the prepared list.'}}
  };

  const cap=c=>Math.max(0,c.level+c.mod)*(c.level>=20?2:1);
  const moves=[
    [1,'Bolt',1,0],[1,'Boosted Bolt',1,1],[3,'Shock Grenade',1,1],[11,'Tether',1,0],
    [11,'Boosted Tether',1,1],[13,'Ionic Power',4,3],[15,'Lightning Storm',6,4],
    [18,'Ionic Storm',8,6],[18,'Empire Thunderhead',10,8]
  ];
  handlers.e113={
    title:'Prime Conduit · Charge and battery',
    blank:c=>({charge:cap(c),pack:0,grid:false,waived:false,passive:false}),
    html(f,c){
      const max=cap(c);f.charge=Math.max(0,Math.min(f.charge,max));f.pack=Math.max(0,Math.min(f.pack,c.pb));
      let h='<p>'+tally(f.charge,max,'Charge')+' · '+tally(f.pack,c.pb,'field pack')+'</p>';
      h+=row(button('power','Live supply · +'+c.pb+' · action',f.charge>=max)+button('grid',f.grid?'Grid refill used':'City grid · full · action',f.grid||f.charge>=max)+button('scene','New scene'));
      h+=para('A real external supply is required. One full grid refill per scene, even after changing outlets. Rest or spend ten minutes at an external source to fill the pack. Moving stock from the pack takes an action.');
      h+=row(num('quantity','Units')+button('fill','Fill pack from supply')+button('divert','Tank → pack')+button('transfer','Pack → tank')+button('spend','Other Charge cost'));
      h+=row(moves.map(([lv,name,ce,cost],i)=>lv>c.level?'':button('move',name+' · '+ce+' CE'+(cost?' + '+cost+' Charge':''),f.charge<cost,i)).join(''));
      if(c.level>=20)h+=row(button('passive','City turn start · +1',f.passive||f.charge>=max)+button('round','New round')+button('waive','Ionic Storm · 8 CE · waive Charge',f.waived));
      if(c.has('Karmic Overload'))h+=row(button('overload','Karmic Overload · 2 CE + all Charge · '+Math.floor(f.charge/2)+'d8',f.charge<6));
      return h;
    },
    run(f,c,{action,i,value,finish,pay,fail}){
      const max=cap(c),n=Number(value('quantity'));
      if(action==='scene'){f.grid=false;f.passive=false;return finish('New scene. City refill available.')}
      if(action==='round'){f.passive=false;return finish('Next round. Require an operating city network.')}
      if(action==='grid'&&!f.grid&&f.charge<max){f.grid=true;f.charge=max;return finish('Full city refill spent for this scene.')}
      if(action==='power'){f.charge=Math.min(max,f.charge+c.pb);return finish('Recharged from an external supply.')}
      if(action==='passive'&&!f.passive&&f.charge<max){f.charge++;f.passive=true;return finish('City benefit spent this round.')}
      if(action==='fill'){f.pack=c.pb;return finish('Pack prepared from an external source.')}
      if(['divert','transfer','spend'].includes(action)){
        if(!Number.isSafeInteger(n)||n<1)return fail('Enter a positive whole number of units.');
        if(action==='spend'&&f.charge>=n){f.charge-=n;return finish('Spent '+n+' Charge.')}
        if(action==='divert'&&f.charge>=n&&f.pack+n<=c.pb){f.charge-=n;f.pack+=n;return finish('Stock diverted without duplication.')}
        if(action==='transfer'&&f.pack>=n&&f.charge+n<=max){f.charge+=n;f.pack-=n;return finish('Pack supplied '+n+' Charge.')}
        return fail('Check available Charge and space before spending.');
      }
      if(action==='waive'&&!f.waived&&pay(8)){f.waived=true;return finish('Ionic Storm paid. Waiver used until a long rest.')}
      if(action==='overload'&&f.charge>=6&&pay(2)){
        const dice=Math.floor(f.charge/2);f.charge=0;return finish(dice+'d8 lightning within 20 ft. CON save halves. Pack unchanged.');
      }
      if(action==='move'){
        const [lv,name,ce,cost]=moves[i];
        if(lv>c.level||f.charge<cost||!pay(ce))return;
        f.charge-=cost;finish(name+' paid. Resolve the attack or save.');
      }
    },
    rest(f,c,long){if(long){f.charge=cap(c);f.waived=false;f.passive=false;f.last='Adventuring day begins at full Charge. Pack stock is unchanged. Use New scene when the scene changes.'}}
  };

  const pool=c=>c.pb+(c.level>=20?2:0);
  const chaosDie=c=>c.level>=20?12:c.level>=17?10:c.level>=9?8:6;
  const surges=['','Gravity hiccup · DEX or prone within 20 ft, including you.','Chromatic backlash · take 2d8 force.',
    'Stolen seconds · one extra bonus action this turn or next turn if off turn.',
    'Probability fog · attacks against you have disadvantage until your next turn starts.',
    'Echo cast · a random creature within 60 ft repeats its last d20 face on its next ordinary test.',
    'Matter itch · one unattended object within 30 ft animates harmlessly for 1 minute.',
    'Dividend · restore one spent die up to your cap.','Wild doubling · the next general adjustment rolls two dice and adds two Instability.'];
  const fixed=[[13,'Rewrite Wound',5,1],[15,'Localized Reality',6,2],[18,'No More',12,0],[20,'Scarlet Witch',10,5]];
  handlers.e121={
    title:'Scarlet Hex · Chaos Dice and Instability',
    blank:()=>({spent:0,pressure:0}),
    html(f,c){
      const left=Math.max(0,pool(c)-f.spent);
      let h='<p>'+tally(left,pool(c),'Chaos Dice · d'+chaosDie(c))+' · '+tally(f.pressure,10,'Instability')+'</p>';
      if(f.pending){
        h+=para('Finish resolving the feature. Then resolve the Surge before the scene event at 10.');
        return h+row(button('surge','Resolve Surge · d8')+(c.has('What Hex?')&&!f.grounded&&f.pending!=='Rewrite Wound'?button('divert','What Hex? · reaction'):''));
      }
      if(f.event)return h+para('At 10 the GM changes one local scene element involuntarily, even if the Surge was diverted. Resolve it now.')+row(button('settle','Event resolved · reset to 0'));
      h+=row(button('adjust',f.double?'Adjust · roll twice for one die':'Adjust a test · one die',!left)+button('die','Spend die for reroll or feat',!left));
      h+=row(fixed.map(([lv,name,ce,n],i)=>lv>c.level?'':button('fixed',name+' · '+ce+' CE · '+(n?'+'+n:'all dice'),(!n&&!left)||(lv===20&&f.once),i)).join(''));
      return h+para('Check the total before paying. Start at 5 or higher to trigger one Surge. Long rests replenish dice and leave Instability unchanged.');
    },
    run(f,c,{action,i,pay,finish,fail}){
      if(f.pending){
        if(action==='divert'&&c.has('What Hex?')&&!f.grounded&&f.pending!=='Rewrite Wound'){
          f.pending='';f.grounded=true;return finish('Surge diverted to an unattended object within 30 ft. Instability remains.');
        }
        if(action!=='surge')return;
        const roll=d(8);f.pending='';
        if(roll===7)f.spent=Math.max(0,f.spent-1);
        if(roll===8)f.double=true;
        return finish('Surge '+roll+' · '+surges[roll]);
      }
      if(f.event){
        if(action!=='settle')return;
        f.event=false;f.pressure=0;return finish('Scene changed. Instability resets without overflow.');
      }
      let gain=1, msg='', name='';
      const left=pool(c)-f.spent;
      if(action==='fixed'){
        const [lv,title,ce,add]=fixed[i];
        if(lv>c.level||(!add&&left<1)||(lv===20&&f.once)||!pay(ce))return;
        name=title;gain=add||left;
        if(!add)f.spent=pool(c);
        if(lv===20)f.once=true;
        msg=name+' paid.';
      }else if(action==='adjust'||action==='die'){
        if(left<1)return fail('No Chaos Dice left.');
        f.spent++;name='Chaos Die';
        if(action==='adjust'){
          let amount=d(chaosDie(c));
          if(f.double){f.double=false;gain=2;amount+=d(chaosDie(c))}
          msg='Add or subtract '+amount+'. Keep the natural face.';
        }else msg='Die spent on the reroll or feat.';
      }else return;
      f.pending=f.pressure>=5?name:'';
      f.pressure+=gain;f.event=f.pressure>=10;
      finish(msg+' Instability +'+gain+'.');
    },
    rest(f,c,long){if(long){f.spent=0;f.grounded=false;f.once=false;f.double=false;f.last='Dice restored. Carry the current Instability and resolve any outstanding event.'}}
  };
  handlers['hypatia-of-alexandria']={
    title:'Hypatia · Four high shelves',level:11,blank:()=>({used:[]}),
    html(f,c){
      const ranks=[6,7,8,9].filter(n=>2*n-1<=c.level);
      return para((c.level>=20?'The full wizard and sorcerer catalogue is open. ':'')+'Mark the rank actually cast, including upcasts. Each shelf has one use per long rest. Apply CE costs separately. An interruption still spends the rank.')+
        row(ranks.map(n=>button('rank','Rank '+n+(f.used.includes(n)?' · spent':' · mark cast'),f.used.includes(n),n)).join(''));
    },
    run(f,c,{i,finish}){if(i>=6&&i<=9&&2*i-1<=c.level&&!f.used.includes(i)){f.used.push(i);finish('Rank '+i+' spent until your next long rest.');}},
    rest(f,c,long){if(long){f.used=[];f.last='All available high ranks restored.'}}
  };

  handlers.e270={
    title:'Golden Hour · Stopped turns',
    blank:()=>({pause:false,turn:0,attacks:0}),
    html(f,c){
      if(!f.pause)return row(button('hour','Golden Hour · 1 CE')+button('begin','Track another paid time stop'))+para('The remainder of your current turn counts as the first. Pay for longer stops separately.');
      const max=Math.floor(c.pb/2);
      return '<p>Stopped turn '+f.turn+' · '+(f.turn===1?'normal attack allowance · '+f.attacks+' declared':tally(f.attacks,max,'attacks'))+'</p>'+
        row(button('shot','Declare attack',f.turn>1&&f.attacks>=max)+(f.hour?'':button('next','Next legal stopped turn'))+button('resume','Resume time'))+
        para('Record attempts, replacements and suspended shots when declared. A lower normal attack allowance still applies. The tracker grants no additional turns.');
    },
    run(f,c,{action,pay,finish}){
      if(action==='hour'||action==='begin'){
        if(f.pause||(action==='hour'&&!pay(1)))return;
        f.pause=true;f.hour=action==='hour';f.turn=1;f.attacks=0;finish('Keep only your unspent actions.');
      }else if(action==='resume'){
        f.pause=false;finish('Resolve queued attacks in firing order. Finish deferred recovery.');
      }else if(action==='next'&&!f.hour){f.turn++;f.attacks=0;finish('Half PB rounded down, or your normal allowance if smaller.')}
      else if(action==='shot'&&(f.turn===1||f.attacks<Math.floor(c.pb/2))){f.attacks++;finish('Attack counted.')}
    },
    rest(f){f.pause=false;f.last=''}
  };

  const costOf=x=>Math.max(1,Math.ceil(x.cr));
  const mode=x=>x.active?'Active':x.worn?'Worn':x.resting?'Resting':'Ready';
  function spiritCount(f){return f.roster.filter(x=>x.active).length}
  handlers.e009={
    title:'Cursed Spirit Manipulation · Collection',
    blank:()=>({roster:[{name:'Bell Mite',cr:.25}],high:1,extracted:null}),
    html(f,c){
      const max=Math.max(1,c.mod),active=spiritCount(f),worn=f.roster.some(x=>x.worn);
      let h='<p>'+f.roster.length+' owned · '+tally(active,max,'active')+' · lifetime high '+f.high+'</p>';
      h+=para('Begin with one Bell Mite or an agreed substitute. Track individual wounds and expended abilities in the notes. Enter fractional CR as a decimal, such as 0.25. Record captures after absorption and digestion.');
      h+=row(field('name','Spirit','','maxlength="90"')+field('cr','CR','1','min="0" type="number" step="any" style="width:76px"')+button('add','Record successful capture',worn));
      f.roster.forEach((x,i)=>{
        const price=costOf(x);
        const mark=c.level>=11&&!x.worn&&!x.resting&&!worn?'<label><input type="checkbox" data-sacrifice="'+i+'"> Commit</label>':'';
        h+=row('<b>'+safe(x.name)+'</b> · CR '+x.cr+' · '+mode(x)+' '+mark+
          (x.active||x.worn?button('recall',x.worn?'End wearing':'Recall',false,i):x.resting?'':button('call','Summon · '+price+' CE',worn||active>=max,i))+
          (x.active&&c.level>=3?button('defend','Sacrifice · '+price+' CE',worn,i):'')+
          (!x.active&&!x.resting&&!x.worn?((c.level>=11?button('coil','Loose Coil · 1 CE',worn,i):'')+(c.has('Cursed Spirit Embodiment')?button('wear','Wear · '+price+' CE',worn,i):'')):'')+
          field('memo'+i,'Wounds and uses',x.memo,'maxlength="320"')+button('save','Save notes',false,i)+button('lose','Remove lost spirit',false,i));
      });
      if(c.level>=11){
        h+='<h4>Maximum Uzumaki</h4>'+para('Commit at least two different ready or active spirits. Copy any desired extracted action before sacrifice. Leave the field empty to keep a previously stored action.');
        h+=row(field('extracted','Source, action, trigger, range and requirements','','maxlength="1000"')+
          '<label>Activation <select data-field="price"><option value="3">Bonus action · 3 CE</option><option value="4">Action · 4 CE</option><option value="5">Reaction · 5 CE</option><option value="10">Legendary as action · 10 CE</option></select></label>'+
          button('uzumaki','Consume committed spirits',worn));
        if(f.extracted)h+=row('<span>'+safe(f.extracted.text)+'</span>'+button('extract','Use held action · '+f.extracted.price+' CE',worn));
      }
      return h;
    },
    run(f,c,{action,i,value,get,pay,fail,finish}){
      const x=f.roster[i],step=c.level>=6?20:10;
      if(action==='add'){
        const name=value('name'),cr=Number(value('cr'));
        if(!name||!value('cr')||!Number.isFinite(cr)||cr<0)return fail('Enter a name and valid CR.');
        if(f.roster.some(r=>key(r.name)===key(name)))return fail('Use a distinct name for each individual spirit.');
        f.roster.push({name,cr,resting:cr>c.level});
        const check=f.roster.length>f.high&&f.roster.length%step===0;
        f.high=Math.max(f.high,f.roster.length);
        return finish((cr>c.level?'Resting until a short or long rest. ':'Ready. ')+(check?'New threshold. Make the DC 10 WIS strain save now.':''));
      }
      if(action==='extract'&&f.extracted&&pay(f.extracted.price)){
        const saved=f.extracted;f.extracted=null;return finish('Used once · '+saved.text);
      }
      if(action==='uzumaki'){
        const selected=f.roster.filter((r,j)=>!r.resting&&!r.worn&&get('extracted').closest('[data-book]').querySelector('[data-sacrifice="'+j+'"]')?.checked);
        const n=selected.length;
        if(n<2)return fail('Choose two or more available spirits.');
        if(!w.confirm('Spend permanently for Uzumaki?\n'+selected.map(r=>r.name).join(', ')))return;
        const text=value('extracted'),price=Number(value('price'));
        if(text)f.extracted={text,price};
        f.roster=f.roster.filter(r=>!selected.includes(r));
        return finish('Uzumaki · '+n+'d12 necrotic in a '+(30+5*(n-2))+'-ft cone. DEX halves. Removed '+selected.map(x=>x.name).join(', ')+'.');
      }
      if(!x)return;
      if(action==='save'){x.memo=value('memo'+i);return finish('Notes saved for '+x.name+'.')}
      if(action==='lose'||action==='defend'){
        const defend=action==='defend';
        if(!w.confirm('Remove '+x.name+' permanently'+(defend?' to reduce this damage?':'?')))return;
        if(defend&&(!x.active||!pay(costOf(x))))return;
        f.roster.splice(i,1);return finish(x.name+' removed.'+(defend?' Reduce this damage by '+costOf(x)+'d20.':''));
      }
      if(action==='recall'){x.active=x.worn=false;return finish('Returned to storage. Keep current wounds and spent uses.')}
      if(mode(x)!=='Ready')return;
      if(action==='coil'&&pay(1)){x.resting=true;return finish('Roll a ranged CE attack · '+(c.level>=18?3:2)+'d12. This spirit rests even on a miss.')}
      if(action==='wear'&&pay(costOf(x))){x.worn=true;return finish('Wearing '+x.name+'. No CSM activation while worn.')}
      if(action==='call'&&spiritCount(f)<Math.max(1,c.mod)&&pay(costOf(x))){x.active=true;return finish('Manifested '+x.name+' within 30 ft.')}
    },
    rest(f,c,long){
      f.roster.forEach(x=>{x.resting=false;if(long)x.active=x.worn=false});
      f.last=(long?'All spirits recalled. ':'')+'Resting spirits are ready. '+(c.level>=3?'Surviving spirits regain all HP. ':'')+'Review notes for block-specific recharges.';
    }
  };
  handlers['tamamo-no-mae']={
    title:'Tamamo · Court identities',
    blank:()=>({faces:[],lost:[],vacant:0}),
    html(f,c){
      const limit=9-f.vacant,extra=c.level>=20&&!f.extraSpent;
      const active=f.faces.filter(r=>r.active),price=f.tail?1:2;
      let h='<p>'+tally(active.length,9+(f.faces.some(x=>x.extra)?1:0),'active')+' · '+f.vacant+' ordinary slots unavailable until a long rest</p>';
      h+=row(field('identity','Name','','maxlength="96"')+button('add','Record identity',f.faces.filter(x=>!x.extra).length>=limit)+(extra?button('legacy','Century identity'):''));
      f.faces.forEach((r,i)=>{
        h+=row('<b>'+safe(r.name)+'</b>'+(r.extra?' · century':'')+
          (r.active?button('dismiss','Dismiss',false,i)+button('destroy','Destroyed · 5 psychic',false,i):button('summon','Manifest · '+price+' CE',false,i))+
          (r.active?button('fire',r.acted?'Acted':'Lantern · 1 CE',!!r.acted,i):'')+
          field('wounds'+i,'Wounds',r.note,'maxlength="60"')+button('note','Save',false,i)+
          (f.tail?button('banish','End Tail · banish',false,i):''));
      });
      const shots=active.filter(r=>!r.acted).length;
      h+=row(button('volley','Fire all available · '+shots+' CE',!shots)+button('next','Next shadow turns'));
      h+=para('One shot each. Roll attacks separately and halve each damage type after rolling. Dismissal retains wounds. A destroyed body deals feedback once and can be rebuilt.');
      if(c.level>=11)h+=row(button('lives','Tails as Lives · once per long rest',f.lives));
      if(c.level>=18)h+=f.tail?para('The Ninth Tail is active. Double Lantern dice before halving a shadow’s damage. At the end the GM chooses one existing identity to banish.'):row(button('tail','The Ninth Tail · 10 CE',!f.faces.length));
      if(f.lost.length)h+=para('Banished for a century · '+f.lost.join(' · '));
      return h;
    },
    run(f,c,{action,i,value,pay,fail,finish}){
      if(action==='add'||action==='legacy'){
        const name=value('identity'),extra=action==='legacy';
        if(!name||[...f.faces.map(x=>x.name),...f.lost].some(n=>key(n)===key(name)))return fail('Choose a genuinely new identity.');
        if(extra)f.extraSpent=true;
        f.faces.push({name,extra});return finish('Recorded '+name+'. Manifest separately.');
      }
      if(action==='tail'&&f.faces.length&&pay(10)){f.tail=true;return finish('One minute. Select the banished identity when the revelation ends.')}
      if(action==='lives'&&!f.lives){
        let count=0;
        f.faces.forEach(r=>{if(r.active){r.active=false;r.broken=true;count++}});
        f.lives=true;return finish('Restore half maximum HP rounded down. Teleport up to 120 ft, then take '+5*count+' psychic as a single event. Apply on your HP tracker.');
      }
      if(action==='next'){f.faces.forEach(r=>r.acted=false);return finish('One action per active shadow.')}
      if(action==='volley'||action==='fire'){
        const shooters=f.faces.filter((r,j)=>r.active&&!r.acted&&(action==='volley'||i===j));
        if(!shooters.length||!pay(shooters.length))return;
        shooters.forEach(r=>r.acted=true);return finish(shooters.length+' shots paid from your CE pool. Roll each attack separately.');
      }
      const r=f.faces[i];if(!r)return;
      if(action==='note'){r.note=value('wounds'+i);return finish('Wounds saved.')}
      if(action==='banish'&&f.tail){
        if(!w.confirm('Banish '+r.name+' and its memories, disguise and beliefs for a century?'))return;
        f.lost.push(r.name);f.faces.splice(i,1);f.tail=false;
        if(!r.extra)f.vacant++;return finish(r.name+' is unavailable for a century. '+(r.extra?'The century slot is spent.':'A new identity may take the slot after a long rest.'));
      }
      if(action==='summon'&&!r.active&&pay(f.tail?1:2)){
        r.active=true;if(r.broken)r.note='';r.broken=false;return finish(r.name+' manifested within 30 ft.');
      }
      if(action==='dismiss'){r.active=false;return finish('Dismissed. Keep the same wounds.')}
      if(action==='destroy'){r.active=false;r.broken=true;return finish('Destroyed. Mark 5 psychic damage on your HP tracker.')}
    },
    rest(f,c,long){
      if(!long)return;
      f.faces.forEach(r=>{r.active=false;r.acted=false;r.broken=false;r.note=''});
      f.vacant=0;f.lives=false;
      f.last='Unbanished identities restored. Retired names stay lost.'+(f.tail?' Settle the pending banishment immediately.':'');
    }
  };
  w.CampaignTrackers={show,mount,rest};
})(window);
