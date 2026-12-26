/* Standalone table copies use no storage. The two card games also drive the
   character sheet, which owns CE, Miracle spending and persistence. */
(function(w) {
  'use strict';
  const games = Object.create(null);
  const die = sides => Math.floor(Math.random()*sides)+1;
  const safe = x => String(x).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
  function create(id, roll=die) {
    return {round:0, a:0, b:0, last:'', done:false, ...games[id].start?.(roll)};
  }
  function status(f, text, done=false) { f.last=text; f.done=done; }
  function view(id, f, options={}) {
    const picks=[];
    const offer=(key,label,resolve)=>picks.push({key,label,resolve});
    const [title,note]=games[id].board(f,offer,options);
    return {title,note,picks:f.done?[]:picks};
  }
  // Only accept a currently offered move. Never debit the same turn twice.
  function play(id,f,key,options={}) {
    const move=view(id,f,options).picks.find(m=>m.key===key);
    if(!move)return null;
    return move.resolve(options.roll||die)||{};
  }
  function panel(id,f,options={}) {
    const {title,note,picks}=view(id,f,options);
    return '<div class="dg-tally">'+safe(title)+'</div>'+
      (!f.done&&note?'<p class="dg-note">'+safe(note)+'</p>':'')+
      (picks.length?'<div class="dg-buttons">'+picks.map(m=>'<button type="button" data-dg="'+safe(m.key)+'">'+safe(m.label)+'</button>').join('')+'</div>':'')+
      '<p role="status" class="dg-status'+(f.done?' dg-done':'')+'">'+safe(f.last)+'</p>';
  }

  games.e274={
    start:roll=>({face:roll(20),buy:false}),
    board(f,offer,{pool=Infinity}){
      if(f.buy && pool>0)offer('buy','Spend 1 Miracle',()=>{
        f.buy=false;
        status(f,'Resolve one ordinary damaging hit. Keep other saves and costs. No critical or Black Flash.');
        return {miracles:-1};
      });
      if(f.b===2){
        offer('last','Next count · close table',()=>status(f,'The last opportunity expires. End the Domain.',true));
        return ['Two wins · Last purchase',f.buy?'One purchase left before the next count.':'Resolve the last hit, then end at the next count.'];
      }
      for(const [key,text] of [['higher','Higher'],['lower','Lower'],['pass','Pass · give up next action']]){
        offer(key,text,roll=>{
          const next=roll(20),old=f.face;
          const right=key==='pass'||next===old||(key==='higher'?next>old:next<old);
          f.face=next; f.round++; f.buy=!right;
          if(right)f.a++;else f.b++;
          status(f,old+' → '+next+'. '+(key==='pass'?'Pass. ':next===old?'Tie. ':'')+
            (right?'Escape. ':'Miss. ')+(f.a===2?'Two escapes close the table now.':f.b===2?'One final purchase before the next count.':'Gain 3 Miracles.'),f.a===2);
          return {miracles:3};
        });
      }
      return ['Showing '+f.face+' · '+f.a+'/2 escapes · '+f.b+'/2 wins',
        'At initiative 20 call against a new d20. A tie favors the caller. Each draw adds 3 Miracles.'+
        (f.buy?' Your purchase expires on the next draw.':'')];
    }
  };
  const player=()=>({hands:0,wins:0,away:false});
  const face=n=>({11:'Jack',12:'Queen',13:'King',14:'Ace'})[n]||n;
  games.e541={
    start:()=>({seats:[player()],who:0,card:0}),
    board(f,offer){
      const s=f.seats[f.who],n=f.who+1;
      function settle(mode,roll){
        const old=f.card,newCard=mode==='redraw'?roll(13)+1:old;
        const compared=['stand','redraw'].includes(mode), house=compared?roll(13)+1:0;
        const won=compared&&newCard>house;
        f.card=0;
        if(mode==='leave')s.away=true;else s.hands++;
        if(won)s.wins++;
        const result='Seat '+n+' · '+(!compared?
          (mode==='leave'?'Left the table.':mode==='fold'?'Fold. Lose the bonus action.':'Protected. Act normally.'):
          (mode==='redraw'?face(old)+' → ':'')+face(newCard)+' against '+face(house)+'. '+
          (won?'Player wins. Act normally. The House gains 3 CE.':'House wins. Half speed. Choose action or bonus action.'));
        const done=s.wins>=2||f.seats.every(p=>p.away);
        f.closing=!done&&f.seats.every(p=>p.hands>=3||p.away);
        status(f,result+(done?(s.wins>=2?' Bank broken.':' No players left.')+' End the Domain.':f.closing?' Last hand. Finish this turn.':''),done);
        return {ce:won?3:0};
      }
      if(f.closing){
        offer('end','Finish turn and close',()=>status(f,'Last hand settled. End the Domain.',true));
      }else if(f.card){
        offer('stand','Stand',roll=>settle('stand',roll));
        offer('redraw','Redraw · 10 feet',roll=>settle('redraw',roll));
        offer('fold','Fold',roll=>settle('fold',roll));
      }else{
        if(!s.away&&s.hands<3){
          offer('deal','Deal to seat '+n,roll=>{
            f.card=roll(13)+1;
            status(f,'Choose before revealing the House card.');
          });
          offer('protected','Sit out · protected',roll=>settle('protected',roll));
          offer('leave','Leave table',roll=>settle('leave',roll));
        }
        if(f.seats.length>1)offer('seat','Next seat',()=>{
          f.who=(f.who+1)%f.seats.length;
        });
        offer('add','Add opponent',()=>{
          f.who=f.seats.length; f.seats.push(player()); status(f,'New seat ready.');
        });
      }
      return ['Seat '+n+' of '+f.seats.length+' · '+s.hands+'/3 hands · '+s.wins+'/2 wins'+(f.card?' · '+face(f.card):''),
        f.closing?'Keep this result through the end of the turn.':f.card?'A tie favors the House. Redraw only with 10 feet available.':
        'Add one seat per opponent before play. Select the active seat at the start of its turn. '+(s.away?'This player left.':s.hands===3?'This player finished.':'')];
    }
  };

  // Per-creature tallies. Select the active token before resolving its test.
  function roster(title,who,terms,up,down,verdict,extra){
    return {
      start:()=>({slots:[0],who:0}),
      board(f,offer){
        const value=f.slots[f.who], cap=terms.length-1;
        const change=(key,label,v)=>offer(key,label,()=>{
          f.slots[f.who]=v;
          if(title==='Due'&&key==='down'&&!f.slots.some(Boolean)){
            status(f,'Last Due removed by a hit. Silence the road and collapse.',true);
          }else if(title==='Rank Below'&&f.who===0&&v===3){
            status(f,'Leader reaches three Ranks. Keep the seating order for one final round, then close.',true);
          }else status(f,who+' '+(f.who+1)+' · '+terms[v]);
        });
        if(value<cap)change('up',up,value+1);
        if(value>0&&down)change('down',down,value-1);
        if(value&&title!=='Inspections')change('clear',title==='Cold'?'Enter · clear Cold':'Leave · clear tally',0);
        if(f.slots.length>1)offer('next','Next '+who.toLowerCase(),()=>{f.who=(f.who+1)%f.slots.length});
        offer('add','Add '+who.toLowerCase(),()=>{f.who=f.slots.length;f.slots.push(0)});
        if(extra)extra(f,offer);
        return [title+' · '+who+' '+(f.who+1)+' of '+f.slots.length+' · '+value+'/'+cap,
          terms[value]+'. '+verdict+(f.round?' · Count '+f.round:'')];
      }
    };
  }
  function clock(cap,end,label='Advance after everyone resolves'){
    return (f,offer)=>offer('tick',label,()=>{
      f.round++;status(f,f.round>=cap?end:'Count '+f.round+' of '+cap+' complete.',f.round>=cap);
    });
  }
  games.e508=roster('Due','Target',['No Due','Frightened','Fear, half speed and no reactions','Also save CON at turn start or drop to 0 HP'],
    'Failed WIS · +1','Hit Death · −1','Track each named creature. Leave the road to clear its Due.',(f,offer)=>offer('end','No conscious targets',()=>status(f,'End the road. Clear all Due.',true)));
  games.e100=roster('Rank Below','Voter',['No Rank','One Rank','Charmed','Dominated within capacity'],
    'Failed CHA · +1','Objection, damage or recovery · −1','Track the leader in slot 1.',clock(3,'Adjourn. Check the leader for a final round.','Finish a vote with the leader'));
  games.e166=roster('Cold','Guest',['Warm','One Cold','Speed −10 feet','Also disadvantage on CON saves','Also no reactions'],
    'Failed CON · +1','','Clear Cold on entry. Record accepted Doors separately.',clock(4,'Last knock. Keep Cold through the next count, then clear it.','Finish a knock'));
  games['ranavalona-i']=roster('Inspections','Trespasser',['None gained','One exhaustion','Two exhaustion','Three exhaustion'],
    'Failed CON · +1','','Apply new exhaustion on the sheet. The counter shows this expedition only.',clock(3,'End the expedition. Exhaustion remains.','Finish inspection'));
  games.nzinga={
    board(f,offer){
      offer('sign','Sign',()=>{f.a++;status(f,'Heal the new signer once. Apply Consideration if known.')});
      if(f.a)offer('break','Breach resolved',()=>{f.a--;status(f,'Remove one signature. Resolve the Witnessed Word only once.')});
      offer('gate','One departure',()=>{f.b++;status(f,'Record who crossed. Remove their local protection.')});
      clock(3,'Adjourn. Clear all Domain Terms.','Finish session')(f,offer);
      offer('truce','Agreement reached',()=>status(f,'Offer final passage and end the Congress.',true));
      return [f.a+' signatures · '+f.b+' departures · '+f.round+'/3 sessions','A holdout can leave by the gate without signing.'];
    }
  };
  games.e121={
    start:()=>({law:'',struck:[]}),
    board(f,offer){
      if(f.round<3){
        for(const name of ['Grounding','Quiet Fire','Open Doors','Agreed substitute'])if(!f.struck.includes(name)){
          offer(name,name,()=>{f.law=name;f.round++;status(f,'Announce '+name+' and its subjects. Defiance uses CHA.')});
        }
      }else offer('end','Next count · adjourn',()=>status(f,'Third law expires. Collapse.',true));
      if(f.law)offer('amend','Amend at unused landmark',()=>{
        f.struck.push(f.law);f.law='';
        status(f,f.struck.length===2?'Both landmarks used. Collapse.':'Law canceled. Mark that landmark spent.',f.struck.length===2);
      });
      return [f.round+'/3 proposals · '+f.struck.length+'/2 amendments',(f.law?'Active now · '+f.law+'. ':'')+'Propose at count 20. An amendment costs an action.'];
    }
  };

  games.e182={
    start:()=>({subjects:[],lesson:''}),
    board(f,offer){
      if(!f.lesson){
        for(const name of ['Strike','Resolve','Skill','Mercy','Journey'])if(!f.subjects.includes(name)){
          offer(name,name,()=>{f.lesson=name;status(f,'Name a willing pupil. Mark the result at the next count.')});
        }
      }else{
        for(const [key,text] of [['pupil','Pupil alone succeeds'],['rival','Matched or not completed']]){
          offer(key,text,()=>{
            if(key==='pupil')f.a++;else f.b++;
            f.subjects.push(f.lesson);
            const end=f.a===2||f.b===2;
            status(f,f.lesson+' · '+(f.a===2?'Graduate. Grant one final use of the bonus and close.':
              f.b===2?'Opposition wins. Clear the Nest.':'Choose a different lesson.'),end);
            f.lesson='';
          });
        }
      }
      return [f.a+'/2 lessons · '+f.b+'/2 answers',f.lesson?
        'Teaching '+f.lesson+'. If suppressed, repeat when clear without scoring.':'Choose a lesson at initiative 20.'];
    }
  };
  games.e187={
    board(f,offer){
      for(const [key,label] of [['ally','Your side'],['opposition','Opposition'],['empty','Nobody']]){
        offer(key,label,()=>{
          f.round++;
          if(key==='ally')f.a++;
          if(key==='opposition')f.b++;
          const end=f.round===3||Math.max(f.a,f.b)===2;
          status(f,end?(f.a>f.b?'Last toast. Spend a remaining Deed to make a final call, then close.':
            'Opposition prevails. Each may step 10 feet without provoking. Close the hall.'):
            label+' takes the honor. Start the next contest.',end);
        });
      }
      return ['Honors · '+f.a+' to '+f.b+' · '+f.round+'/3 contests',
        'Who earns the honor? If both sides or neither proved worth, compare distance to the seat within 10 feet.'];
    }
  };
  const goods=['Tool or cover','Passage','Reservation','Wall'];
  const price=['Pass','10 feet','Bonus action','Action'];
  games.e257={
    start:()=>({tie:1,lot:0,bid:null,reveal:false,receipts:['','']}),
    board(f,offer){
      for(let i=0;i<2;i++)if(f.receipts[i]){
        offer('redeem'+i,(i?'Opponent':'Caster')+' · settle '+f.receipts[i],()=>{
          f.receipts[i]='';status(f,'Receipt used or returned. Track any remaining physical result on the map.');
        });
      }
      const title=f.round+'/3 auctions · '+(f.lot?goods[f.lot-1]:'Black Friday');
      if(f.round===3){
        offer('close','Next count after both turns',()=>status(f,'Close the sale. Clear all obligations, receipts and scenery.',true));
        return [title,'Give both buyers through their next turns to redeem. The action paid on a bid of 3 can redeem it.'];
      }
      if(!f.lot){
        offer('lot','Offer next lot',roll=>{
          f.lot=roll(4);status(f,'Lot '+f.lot+' · '+goods[f.lot-1]+'. Caster chooses in secret.');
        });
        return [title,'Tied bids favor the '+(f.tie?'opponent':'caster')+'.'];
      }
      if(f.bid!==null&&!f.reveal){
        offer('ready','Opponent ready',()=>{f.reveal=true;status(f,'Opponent chooses now. Reveal both together.')});
        return [title,'Caster’s bid hidden. Hand over the device.'];
      }
      price.forEach((p,bid)=>offer('bid'+bid,bid?bid+' · '+p:p,()=>{
        if(f.bid===null){
          f.bid=bid;
          status(f,'Bid recorded.');
          return;
        }
        const high=Math.max(f.bid,bid),tie=f.bid===bid, who=tie?f.tie:Number(f.bid<bid);
        if(tie&&high)f.tie=1-f.tie;
        const line='Caster '+f.bid+' · opponent '+bid+'. ';
        if(high)f.receipts[who]=goods[f.lot-1];
        f.round++;f.lot=0;f.bid=null;f.reveal=false;
        status(f,line+(high?(who?'Opponent':'Caster')+' wins. Pay '+price[high].toLowerCase()+' next turn.'+(high===3?' That action can redeem this lot.':''):'Both pass. Discard this lot.'));
      }));
      return [title,(f.bid===null?'Caster':'Opponent')+' · bid only what you can spend on your next turn.'];
    }
  };
  games.e515={
    start:()=>({falseFace:0,ready:false}),
    board(f,offer){
      if(!f.falseFace){
        for(const n of [1,2])offer('false'+n,'Forgery '+n,()=>{
          f.falseFace=n;
          status(f,'Choice hidden. State the penalty and pass the device to the witness.');
        });
        return [f.a+'/2 Truths · '+f.b+'/2 Lies','Caster secretly selects the forgery.'];
      }
      if(!f.ready)offer('ready','Witness ready',()=>{f.ready=true;status(f,'Investigate before answering if desired.')});
      else{
        offer('inspect','Investigation succeeded',()=>status(f,'The forgery is portrait '+f.falseFace+'.'));
        for(const n of [1,2,0])offer('pick'+n,n?'Name '+n:'Pass',()=>{
          const right=n===f.falseFace;
          if(right)f.a++;else f.b++;
          const end=f.a===2||f.b===2;
          status(f,'Forgery '+f.falseFace+'. '+(right?'Truth. ':'Lie. Save to avoid the penalty. ')+
            (f.a===2?'Close the gallery.':f.b===2?'Keep the gallery one more round, then end.':'Prepare the next portraits.'),end);
          f.falseFace=0;f.ready=false;
        });
      }
      offer('void','Suppressed · no score',()=>{f.falseFace=0;f.ready=false;status(f,'Hang a new pair when clear.')});
      return [f.a+'/2 Truths · '+f.b+'/2 Lies','The witness answers at the next count.'];
    }
  };
  games.e545={
    start:()=>({call:''}),
    board(f,offer){
      if(!f.call){
        for(const category of ['Motion','Strike','Casting']){
          offer(category,category,()=>{f.call=category;status(f,'The subject can act, avoid the frame or use the safelight.')});
        }
      }
      for(const [key,label] of [['print','Surviving frame'],['blank',f.call?'Spoiled or avoided':'Missed call']]){
        if(!f.call&&key==='print')continue;
        offer(key,label,()=>{
          if(key==='print')f.a++;else f.b++;
          status(f,(f.call||'No call')+'. '+(f.a===2?'Make the final print by the end of your next turn, then close.':
            f.b===2?'Film exposed. Collapse now.':'Resolve the next frame on the subject’s next turn.'),f.a===2||f.b===2);
          f.call='';
        });
      }
      return [f.a+'/2 Prints · '+f.b+'/2 Blanks',f.call?'Track the first matching act for '+f.call+'.':'Call before the subject acts.'];
    }
  };
  games['genghis-khan']={
    start:()=>({mid:false,sealed:false}),
    board(f,offer){
      if(!f.mid)offer('mid','Reach post two',()=>{f.mid=true;status(f,'Second post reached.')});
      if(!f.sealed){
        offer('pass','Hand off',()=>{f.sealed=true;status(f,'Dispatch transferred. Mark the new courier on the map.')});
        if(f.mid)offer('seal','Solo · spend action',()=>{f.sealed=true;status(f,'Lone rider’s seal placed.')});
      }
      if(f.mid&&f.sealed)offer('deliver','Deliver at third post',()=>status(f,'One final Tumen Phase at the next count. Then collapse.',true));
      if(f.round<3)offer('tick','Begin Tumen Phase',()=>{
        f.round++;status(f,'Phase '+f.round+'. Move only the turns still due. Keep each original action budget.');
      });
      else offer('expire','Next count · undelivered',()=>status(f,'Time is up. Close the route without a bonus phase.',true));
      offer('lost','Foe ends turn with dispatch',()=>status(f,'Dispatch burned. Collapse now.',true));
      return ['Post '+(f.mid?2:1)+' · '+f.round+'/3 phases · '+(f.sealed?'Handoff met':'Handoff needed'),
        'Track possession and interception on the map. Delivery needs both post two and a handoff or lone rider’s seal.'];
    }
  };
  games['roald-amundsen']={
    start:()=>({mid:false}),
    board(f,offer){
      if(f.mid)offer('log','Log destination',()=>status(f,'Passage complete. Allies may follow up to half speed, then close.',true));
      else offer('log','Log midpoint & finish turn',()=>{
        f.mid=true;f.round++;
        status(f,f.round===3?'Out of turns. Close the trail.':'Midpoint logged. Aim for the destination next turn.',f.round===3);
      });
      clock(3,'No crossing. Close the trail.','Finish turn without logging')(f,offer);
      offer('lost','Traveler fell or left',()=>status(f,'End the expedition without a final move.',true));
      return [(f.mid?'Midpoint reached':'Departure')+' · '+f.round+'/3 turns used',
        'Log one cairn per turn with an object interaction. Adjust moved signs on the map.'];
    }
  };

  w.RitualDomainGames={create,view,play,panel};
  if(typeof document==='undefined')return;
  for(const holder of document.querySelectorAll('[data-domain-track]')){
    const id=holder.dataset.domainTrack;
    if(!games[id])continue;
    let f=create(id),history=[],pool=0;
    holder.innerHTML='<details><summary>Run the procedure</summary><div class="dg-board"></div></details>';
    const board=holder.querySelector('.dg-board');
    function draw(key){
      const extras=id==='e274'?'<p class="dg-note">Practice Miracles · '+pool+'</p>':'';
      board.innerHTML=panel(id,f,{pool})+extras+
        '<div class="dg-tools dg-buttons"><button type="button" data-dg="undo"'+(history.length?'':' disabled')+
        '>Undo</button><button type="button" data-dg="reset">Reset</button></div>'+
        '<p class="dg-note">Local practice only. Reloading clears this table. Your character sheet is unchanged.</p>';
      if(key){
        const buttons=Array.from(board.querySelectorAll('button:enabled'));
        const focus=buttons.find(b=>b.dataset.dg===key)||buttons[0];
        if(focus)focus.focus({preventScroll:true});
      }
    }
    board.addEventListener('click',event=>{
      const button=event.target.closest('button[data-dg]');
      if(!button||button.disabled)return;
      const key=button.dataset.dg;
      if(key==='undo'){
        if(history.length)({f,pool}=JSON.parse(history.pop()));
      }else{
        const old=JSON.stringify({f,pool});
        if(key==='reset'){
          f=create(id);pool=0;
        }else{
          const delta=play(id,f,key,{pool});
          if(!delta)return;
          pool+=delta.miracles||0;
          if(f.done)pool=Math.min(6,pool);
        }
        history.push(old);
        if(history.length>50)history.shift();
      }
      draw(key);
    });
    draw();
    function reveal(){
      if(w.location.hash!=='#'+holder.id)return;
      for(let el=holder.querySelector('details');el;el=el.parentElement?.closest('details'))el.open=true;
      holder.scrollIntoView({block:'start'});
    }
    w.addEventListener('hashchange',reveal);
    reveal();
  }
})(window);
