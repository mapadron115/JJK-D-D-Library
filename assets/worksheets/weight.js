(() => {
  'use strict';
  const q=id=>document.getElementById(id);
  q('weightBench').querySelector('.mount').innerHTML=
    '<div class="fields"><label>Creatures, including you<input id="liftPeople" type="number" min="0" max="20" value="1"></label>'+
    '<label>Objects held<input id="liftObjects" type="number" min="0" max="20" value="2"></label>'+
    '<label>Objects for Meteor Shower<input id="liftRelease" type="number" min="0" max="20" value="0"></label>'+
    '<label class="check"><input id="liftIron" type="checkbox"> Iron Stomach</label></div>'+
    '<div class="out" id="liftOut" role="status"></div><div class="buttons"><button id="meteor">Resolve Meteor Shower</button><button id="endLift">Release everything</button></div>';
  const n=id=>Math.min(20,Math.max(0,Math.trunc(+q(id).value||0)));
  function draw(){
    const lv=+q('level').value, pb=2+Math.floor((lv-1)/4), iron=q('liftIron').checked;
    const safe=(pb+2)*(lv>=18?2:1)+(iron?2:0), max=safe+2;
    const objs=n('liftObjects'), count=n('liftPeople')+objs, remove=n('liftRelease');
    const ce=parseInt(q('basicOut').children[1].querySelector('strong').textContent,10);
    const error=count>max?'Over the absolute limit by '+(count-max)+'. Reduce the load before continuing.':
      remove>objs?'Select only objects you already hold.':
      remove>0&&lv<11?'Meteor Shower unlocks at level 11.':
      remove>0&&ce<3?'Meteor Shower costs 3 CE.':'';
    const strain=count>safe?'At turn start make a DC 13 Constitution save'+(iron?' with advantage':'')+'. Failure poisons you until your load returns to safe capacity.':'Within safe capacity. Strain poison ends.';
    q('liftOut').innerHTML='<div class="metrics"><div><small>Held</small><strong>'+count+'</strong></div><div><small>Safe</small><strong>'+safe+'</strong></div><div><small>Absolute</small><strong>'+max+'</strong></div><div><small>Free slots</small><strong>'+Math.max(0,max-count)+'</strong></div></div>'+
      (error?'<p class="warn">'+error+'</p>':'<p class="result">'+strain+'</p>'+
      (lv>=6?'<p>Debris Lift can add up to '+Math.min(pb,max-count)+' eligible objects for 1 CE.</p>':'')+
      (remove?'<p>Spend 3 CE and release '+remove+' for '+Math.min(10,remove)+'d6 bludgeoning, Dexterity save for half. '+(count-remove)+' remain aloft.</p>':''));
    q('meteor').disabled=!!error||!remove;
    q('meteor').onclick=()=>{
      q('liftObjects').value=objs-remove;
      q('liftRelease').value=0;
      q('cash').value=ce-3;
      window.ritualRefresh();
    };
  }
  q('endLift').onclick=()=>{
    for(const id of ['liftPeople','liftObjects','liftRelease'])q(id).value=0;
    draw();
  };
  q('weightBench').addEventListener('input',draw);
  window.addEventListener('ritual-profile',draw);
  draw();
})();
