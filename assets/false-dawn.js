(function(w){
  'use strict';
  const blank=()=>({version:2,watches:[],prediction:'',guard:false,pending:'',rounds:0,stopped:false});
  const ending=c=>'Apply two exhaustion levels and '+(c.refinement>=1000?3:c.refinement>=500?5:10)+' rounds of Burnout.';
  function score(f){
    const night=f.watches.filter(t=>t.night).length,dawn=f.watches.length-night;
    const guard=f.guard||f.watches.some(t=>t.guard);
    const stage=f.version!==2?'legacy':f.stopped?'interrupted':dawn>=6?'watcher':night>=6?(f.rounds>=10?'complete':'apex'):'trial';
    return {night,dawn,guard,stage};
  }
  function run(f,c,{action,value,finish,fail}){
    const {stage,guard}=score(f);
    if(action==='new'&&!['trial','apex'].includes(stage)){
      Object.assign(f,blank());return finish('Scores reset. Resolve the expansion cost separately.');
    }
    if(action==='undo'&&!f.stopped&&stage!=='legacy'&&!f.prediction){
      if(f.rounds){f.rounds--;return finish('Restored one round.');}
      if(!f.watches.length)return;
      const t=f.watches.pop();f.prediction=t.prediction;f.guard=t.guard;
      return finish('Point removed. Correct the result.');
    }
    if(stage==='apex'&&action==='round'){
      f.rounds++;return finish(f.rounds===10?'Apex Predator ends. '+ending(c):'One round elapsed.');
    }
    if(stage!=='trial')return;
    if(action==='stop'&&!f.pending){
      f.stopped=true;f.prediction='';return finish('Domain collapsed. '+ending(c));
    }
    if(!f.prediction&&['roost','flight'].includes(action)){
      f.prediction=action==='roost'?'Roost':'Flight';return finish('Prediction recorded privately.');
    }
    if(action==='guard'&&f.prediction&&!guard){
      if(+value('travel')>0)return fail('Use the lantern before moving.');
      f.guard=true;return finish('Lantern used. The Watcher chooses the outcome.');
    }
    if(f.pending&&action!=='resolve')return;
    let result='';
    if(action==='resolve'&&f.pending){result=f.pending;f.pending='';}
    else
    if(action==='missed'&&!f.prediction)result='Missed deadline';
    else if(f.guard&&['signalFlight','signalRoost'].includes(action))result=action.slice(6);
    else if(action==='reveal'&&f.prediction&&!f.guard){
      const ft=value('travel');
      if(!ft||!Number.isFinite(+ft)||+ft<0)return fail('Enter voluntary movement in feet, including zero.');
      result=+ft>5?'Flight':'Roost';
    }else return;
    const night=result===f.prediction;
    if(night&&action!=='resolve'){
      f.pending=result;
      return finish('Correct prediction. Resolve the free attack before scoring.');
    }
    f.watches.push({prediction:f.prediction,result,guard:f.guard,night});
    f.prediction='';f.guard=false;
    const next=score(f).stage;
    return finish(next==='apex'?'Caster wins. Close the Domain and start Apex Predator.':next==='watcher'?'Watcher wins. '+ending(c):night?'Caster scores.':'Watcher scores.');
  }
  const button=(id,name)=>'<button type="button" data-ledger="'+id+'">'+name+'</button>';
  const row=body=>'<div class="ledger-row dawn-buttons">'+body+'</div>';
  function html(f,c){
    const {night,dawn,guard,stage}=score(f);
    if(stage==='legacy')return '<p>Prior two-point rules. Saved score '+night+'–'+dawn+'. Reset to use six-point rules.</p>'+button('new','Start six-point game');
    let h='<p><b>Caster '+night+' / 6 · Watcher '+dawn+' / 6</b> · Lantern '+(guard?'used':'available')+'</p>';
    if(stage==='trial'){
      h+='<p>Echo limit '+3*c.pb+'. One point per Watcher turn. Resolve a matching free Swoop before recording the point. A miss still scores.</p>';
      if(f.pending)h+='<p>Correct '+(f.pending==='Flight'?'Flight. Teleport beside the Watcher. On a hit reduce speed to 0 this turn.':'Roost. Follow a legal path to the Watcher.')+' Roll the free Enhanced Razor Swoop if eligible. A miss or suppressed attack still scores.</p>'+button('resolve','Attack resolved or skipped · award point');
      else if(!f.prediction)h+=row(button('roost','Roost · 0–5 ft')+button('flight','Flight · over 5 ft')+button('missed','Missed deadline'));
      else if(f.guard)h+='<p>Prediction revealed · '+f.prediction+'. Choose the declared result.</p>'+row(button('signalRoost','Declare Roost')+button('signalFlight','Declare Flight'));
      else h+='<p>Prediction hidden. Resolve immediately above 5 ft or at turn end.</p><label>Voluntary travel (ft) <input type="number" min="0" data-field="travel"></label>'+row(button('reveal','Resolve movement')+(guard?'':button('guard','Use lantern · action')));
      if(!f.pending)h+=button('stop','Early collapse');
    }else if(stage==='apex'){
      h+='<p><b>Apex Predator · '+(10-f.rounds)+' rounds left</b>. Domain closed. No Domain dice or temporary Echoes. Delay Burnout and exhaustion.</p><p>Free enhanced Swoop each turn against the Watcher. Interception uses your reaction. Exit at any HP. Test for a critical below half HP.</p>'+button('round','Advance one round');
    }else h+='<p>'+({complete:'Apex Predator ended.',watcher:'Watcher won.',interrupted:'Domain collapsed.'})[stage]+' '+ending(c)+'</p>'+button('new','New trial');
    if(f.watches.length&&!f.prediction&&!f.stopped)h+=button('undo',f.rounds?'Undo round':'Undo point');
    return h+'<ol>'+f.watches.map(t=>'<li>'+(['Roost','Flight'].includes(t.prediction)?t.prediction:'No prediction')+' → '+(['Roost','Flight'].includes(t.result)?t.result:'Missed deadline')+' · '+(t.night?'Caster':'Watcher')+(t.guard?' (lantern)':'')+'</li>').join('')+'</ol>';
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
      '<div class="dawn-blanks">Watcher <i></i> Save DC <i></i> Refinement <i></i> <span>□ Lantern used</span></div>'+
      '<div class="dawn-columns"><div></div><div></div></div>'+
      '<div class="dawn-kicker">False Dawn <span>Circle one winner per watch</span></div>'+
      '<table><thead><tr><th>Watch</th><th>Prediction</th><th>Travel</th><th>Lantern</th><th>Swoop</th><th>Point</th></tr></thead><tbody>'+
      Array.from({length:11},(_,i)=>i+1).map(n=>'<tr><th>'+n+'</th><td>Roost &nbsp; / &nbsp; Flight</td><td></td><td></td><td></td><td>Caster / Watcher</td></tr>').join('')+
      '</tbody></table><div class="dawn-footer"><b>Apex Predator · □ □ □ □ □ □ □ □ □ □</b><span>Record the prediction here only after revealing it.</span></div>'+
      '<div class="dawn-reminder"><b>Domain DC</b> &nbsp; 8 + PB + CE modifier. Add 1 at 500 refinement or 2 at 1,000.<br>'+
      '<b>On loss, early collapse or end of Apex Predator</b> &nbsp; Take two exhaustion levels. Burnout lasts 10 rounds, 5 at 500 refinement or 3 at 1,000.</div>';
    const [left,right]=sheet.querySelector('.dawn-columns').children;
    const rules=Array.from(doc.querySelectorAll('#l18-1 .rules-line'));
    sheet.querySelector('.dawn-motto').textContent=rules[0].textContent;
    for(const p of [...rules.slice(1),...doc.querySelectorAll('#cave .rules-line,#apex .rules-line')]){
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
