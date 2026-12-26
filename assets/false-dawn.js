/* The dossier uses a practice copy. The sheet stores the same trial in its campaign ledgers. */
(function(w){
  'use strict';
  const blank=()=>({watches:[],prediction:'',guard:false,hunt:[],stopped:false});
  const dc=c=>8+c.pb+c.mod+Math.floor(c.refinement/500);
  const ending=c=>'The cave ends. Remove temporary Echoes. Mark two exhaustion levels and '+
    (c.refinement>=1000?3:c.refinement>=500?5:10)+' rounds of Burnout.';
  function score(f){
    const night=f.watches.filter(t=>t.night).length,dawn=f.watches.length-night;
    const guard=f.guard||f.watches.some(t=>t.guard);
    const stage=f.stopped?'interrupted':dawn===2?'dawn':f.hunt.length===3?'complete':night===2?'hunt':'trial';
    return {night,dawn,guard,stage};
  }
  // The game grants opportunities, never automatic attacks, HP changes or a second CE charge.
  function run(f,c,{action,value,get,finish,fail}){
    const {stage,guard}=score(f);
    if(action==='new'&&!['trial','hunt'].includes(stage)){
      Object.assign(f,blank());
      return finish('Ready for a new trial. Resolve the opening separately.');
    }
    if(action==='stop'&&['trial','hunt'].includes(stage)){
      f.stopped=true;f.prediction='';f.guard=false;
      return finish('Early collapse recorded.');
    }
    if(action==='undo'&&!f.stopped&&!f.prediction){
      if(f.hunt.length){f.hunt.pop();return finish('Hunt turn restored.')}
      if(!f.watches.length)return;
      const t=f.watches.pop();
      f.prediction=t.prediction;f.guard=t.guard;
      return finish(t.prediction?'Correct the distance or save. The original prediction stands.':'Missed watch removed.');
    }
    if(stage==='hunt'&&(action==='swoop'||action==='skip')){
      f.hunt.push(action);
      return finish(f.hunt.length===3?'Final hunt turn marked.':(f.hunt.length===1?'Two hunt turns left.':'One hunt turn left.'));
    }
    if(stage!=='trial')return;
    if(!f.prediction&&(action==='roost'||action==='flight')){
      f.prediction=action==='roost'?'Roost':'Flight';
      return finish('Prediction sealed. The watcher can take their turn.');
    }
    if(action==='guard'&&f.prediction&&!guard){
      if(+value('travel')>0||+value('dark')>0)return fail('Guard the Light must come before movement.');
      f.guard=true;
      return finish('Guard the Light spent. The prediction is '+f.prediction+'.');
    }
    if(action==='missed'&&!f.prediction){
      f.watches.push({prediction:'',guard:false,night:false});
    }else if(action==='reveal'&&f.prediction){
      const travel=Number(value('travel')),dark=f.guard?0:Number(value('dark'));
      if(!value('travel')||!Number.isFinite(travel)||travel<0)return fail('Enter total voluntary travel, including 0 for staying still.');
      if(!Number.isFinite(dark)||dark<0||dark>travel)return fail('Unprotected dark travel must be between 0 and total travel.');
      const save=dark>5?Number(value('save')):null;
      if(dark>5&&(!value('save')||!Number.isInteger(save)))return fail('Enter the Dexterity save total against DC '+dc(c)+'.');
      const signal=f.guard&&get('signal').checked;
      const answer=travel>5||signal?'Flight':'Roost';
      const failed=dark>5&&save<dc(c);
      f.watches.push({prediction:f.prediction,guard:f.guard,travel,dark,save,dc:dc(c),signal,answer,failed,
        night:failed||answer===f.prediction});
      f.prediction='';f.guard=false;
    }else return;
    const result=score(f);
    const message='Night '+result.night+' · Dawn '+result.dawn+'. ';
    return finish(message+(result.stage==='dawn'?'The watcher wins.':result.stage==='hunt'?
      'The hunt begins on the caster’s next turn.':'Predict again at the start of the watcher’s next turn.'));
  }

  const button=(id,name)=>'<button type="button" data-ledger="'+id+'">'+name+'</button>';
  const row=body=>'<div class="ledger-row dawn-buttons">'+body+'</div>';
  const field=(id,label,options)=>'<label>'+label+'<input data-field="'+id+'" type="number" '+options+'></label>';
  function tally(title,points){
    return '<div><strong>'+title+'</strong><span aria-hidden="true">'+(points>=1?'●':'○')+' '+(points>=2?'●':'○')+'</span><b>'+points+' / 2</b></div>';
  }
  function log(t){
    if(!t.prediction)return '<li><b>Dawn</b> · No prediction in time.</li>';
    const save=t.dark>5?' · DEX '+Number(t.save)+' vs '+Number(t.dc)+(t.failed?' failed, location revealed':' passed'):'';
    return '<li><b>'+(t.night?'Night':'Dawn')+'</b> · Predicted '+(t.prediction==='Roost'?'Roost':'Flight')+
      ' · '+(t.answer==='Roost'?'Roost':'Flight')+' ('+Number(t.travel)+' ft'+(t.guard?', guarded':', '+Number(t.dark)+' ft in darkness')+
      (t.signal?', flame sent':'')+')'+save+'</li>';
  }
  function html(f,c){
    const {night,dawn,guard,stage}=score(f);
    const active=stage==='trial'||stage==='hunt';
    const n=f.watches.length+1;
    let h='<div class="dawn-board"><div class="dawn-points">'+tally('Night',night)+tally('Dawn',dawn)+'</div>';
    if(stage==='trial'){
      h+='<p><b>Watch '+n+' of 3</b> · DEX DC '+dc(c)+' · Guard the Light '+(guard?'spent':'available')+'</p>';
      if(!f.prediction){
        h+='<p>Before the watcher acts, ask them to look away. Predict their voluntary travel this turn. The choice stays hidden until Guard or scoring.</p>'+
          row(button('roost','Roost · 0–5 ft')+button('flight','Flight · over 5 ft')+button('missed','No prediction · Award Dawn'));
        if(n===1)h+='<p class="small">Choose one conscious enemy inside. Pay for the Domain separately. This scorecard never spends CE.</p>';
      }else{
        if(f.guard)h+='<p><b>Revealed · '+(f.prediction==='Roost'?'Roost':'Flight')+'</b> · The lantern lights 10 ft around the watcher. Stay still for Roost or signal Flight.</p>';
        else if(!guard)h+=row(button('guard','Guard the Light · action')+'<span>Once per trial, before moving. Reveal the prediction.</span>');
        h+='<p>Count only willing travel. Include backtracking. Ignore forced moves, being carried and teleportation.</p>'+
          '<div class="dawn-fields">'+field('travel','Total travel (ft)','min="0" step="any" placeholder="Enter 0 if still"')+
          (f.guard?'<label class="dawn-signal"><input type="checkbox" data-field="signal">Send the flame for Flight</label>':
            field('dark','Unprotected darkness (ft)','min="0" step="any" value="0"')+
            field('save','DEX save total','step="1" placeholder="If over 5 ft in dark"'))+'</div>';
        if(!f.guard)h+='<p class="small">Exclude lit and protected stretches from dark travel. More than 5 ft in unprotected darkness requires a save. Failure gives Night this watch.</p>';
        h+=row(button('reveal','Reveal and score'));
      }
    }else if(stage==='hunt'){
      h+='<p><b>Night wins · Hunt turn '+(f.hunt.length+1)+' of 3</b></p>'+
        '<p>On your turn you may Swoop at the watcher for 0 CE and no action. Roll the attack normally. If you do, it is your only Swoop this turn. Mark the turn even if you miss or skip it.</p>'+
        row(button('swoop','End turn · Swooped')+button('skip','End turn · Skipped'));
    }else{
      h+='<p><b>'+(stage==='dawn'?'Dawn wins. No parting strike.':stage==='complete'?'Three hunt turns complete.':'Trial interrupted.')+'</b> '+ending(c)+'</p>';
    }
    if(f.watches.length)h+='<ol class="dawn-log">'+f.watches.map(log).join('')+'</ol>';
    let actions='';
    if(f.watches.length&&!f.prediction&&!f.stopped)actions+=button('undo',f.hunt.length?'Undo last hunt turn':'Correct last watch');
    if(!active)actions+=button('new','Clear for next trial');
    else if(f.prediction||f.watches.length)actions+=button('stop','Cave collapsed early');
    return h+(actions?row(actions):'')+'</div>';
  }
  w.FalseDawn={title:'House of Bats · False Dawn',level:18,early:c=>c.grant?.('e198','early:House Where Dawn Was Tested'),
    blank,html,run,score,rest:f=>Object.assign(f,blank(),{last:''})};

  // Only the dossier has this practice mount. Its profile controls never modify a sheet.
  const doc=w.document,desk=doc?.getElementById('dawn-desk');
  if(!desk)return;
  const feedback=doc.getElementById('dawn-status'),trial=blank();
  // Print blank public fields, never a private prediction or a copy of the live score.
  doc.getElementById('print-dawn').addEventListener('click',()=>{
    if(doc.querySelector('.dawn-paper'))return;
    const sheet=doc.createElement('section');
    sheet.className='dawn-paper';
    sheet.innerHTML='<div class="dawn-kicker">Ritual Archive &nbsp; / &nbsp; House of Bats <span>Level 18 &nbsp; · &nbsp; Rules Domain</span></div>'+
      '<h1>House Where Dawn Was Tested</h1><div class="dawn-motto"></div>'+
      '<div class="dawn-blanks">Watcher <i></i> Save DC <i></i> Refinement <i></i> <span>□ Guard spent</span></div>'+
      '<div class="dawn-columns"><div></div><div></div></div>'+
      '<div class="dawn-kicker">False Dawn <span>Circle one winner per watch</span></div>'+
      '<table><thead><tr><th>Watch</th><th>Prediction</th><th>Travel</th><th>Dark travel</th><th>DEX total</th><th>Point</th></tr></thead><tbody>'+
      [1,2,3].map(n=>'<tr><th>'+n+'</th><td>Roost &nbsp; / &nbsp; Flight</td><td></td><td></td><td></td><td>Night &nbsp; / &nbsp; Dawn</td></tr>').join('')+
      '</tbody></table><div class="dawn-footer"><b>Hunt turns &nbsp; □ 1 &nbsp; □ 2 &nbsp; □ 3</b><span>Record the prediction here only after revealing it.</span></div>'+
      '<div class="dawn-reminder"><b>Domain DC</b> &nbsp; 8 + PB + CE modifier. Add 1 at 500 refinement or 2 at 1,000.<br>'+
      '<b>On collapse</b> &nbsp; Take two exhaustion levels. Burnout lasts 10 rounds, 5 at 500 refinement or 3 at 1,000.</div>';
    const [left,right]=sheet.querySelector('.dawn-columns').children;
    const rules=Array.from(doc.querySelectorAll('#l18-1 > .rules-line'));
    sheet.querySelector('.dawn-motto').textContent=rules[0].textContent;
    for(const p of [...rules.slice(1,-1),...doc.querySelectorAll('#cave > .rules-line')]){
      const copy=p.cloneNode(true);
      copy.querySelectorAll('a').forEach(link=>link.replaceWith(link.textContent));
      (rules.includes(p)&&rules.indexOf(p)<=5?left:right).append(copy);
    }
    doc.body.append(sheet);
    doc.body.classList.add('print-dawn');
    w.addEventListener('afterprint',()=>{sheet.remove();doc.body.classList.remove('print-dawn')},{once:true});
    w.print();
  });
  let profile;
  const paint=()=>{
    desk.innerHTML=profile.level<18?
      '<p>The trial unlocks at level 18.</p>'+button('preview','Preview at level 18'):html(trial,profile);
  };
  w.addEventListener('ritual-profile',event=>{
    const {lv,pb,m,r}=event.detail;
    if(profile&&profile.level===lv&&profile.pb===pb&&profile.mod===m&&profile.refinement===r)return;
    profile={level:lv,pb,mod:m,refinement:r};
    feedback.textContent='';paint();
  });
  desk.addEventListener('click',e=>{
    const action=e.target.closest('button[data-ledger]')?.dataset.ledger;
    if(!action)return;
    if(action==='preview'){
      const lv=doc.getElementById('level');lv.value='18';lv.dispatchEvent(new Event('change',{bubbles:true}));return;
    }
    const get=name=>desk.querySelector('[data-field="'+name+'"]');
    run(trial,profile,{action,get,value:name=>get(name)?.value.trim()||'',
      fail:s=>{feedback.textContent=s},finish:s=>{feedback.textContent=s;paint()}});
  });
})(window);
