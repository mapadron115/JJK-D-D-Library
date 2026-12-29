/* Local play tools. Only the current dossier mounts controls. */
'use strict';
(()=>{
const current=document.body.dataset.technique;
const $=id=>document.getElementById(id),all=(s,r=document)=>Array.from(r.querySelectorAll(s)),on=(id,f)=>$(id).addEventListener('click',f);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Math.trunc(+v||0))),num=id=>{let e=$(id);return clamp(e.value===''?e.defaultValue:e.value,+e.min,+e.max)};
const sign=n=>n<0?String(n):'+'+n,maxCE=(d,l,m,b=0)=>Math.max(1,d+(l-1)*(d/2+1)+m+b);
const metrics=(...v)=>'<div class="metrics">'+v.map(([k,x])=>'<div><small>'+k+'</small><strong>'+x+'</strong></div>').join('')+'</div>';
const box=(t,s='',bad=false)=>'<div class="'+(bad?'warn':'result')+'"><b>'+t+'</b>'+(s?'<p>'+s+'</p>':'')+'</div>';
const warn=(t,s)=>box(t,s,true),lock=(n,k)=>warn(k+' unlocks at level '+n,'Choose a higher level or an earlier feature.');
const table=(cols,rows)=>'<div class="scroller"><table><thead><tr>'+cols.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
let lv,pb,m,ce,dc,rf,cap,fee,dist,amp,ddc,dice;
const pay=n=>n<=ce?box(n+' CE spent · '+(ce-n)+' left'):warn('Short by '+(n-ce)+' CE','The entire sequence cannot be paid. No projected outcome applies.');
function globals(){
 lv=+$('level').value;pb=2+Math.floor((lv-1)/4);m=num('mod');rf=num('ref');dc=8+pb+m;
 cap=maxCE(+$('die').value,lv,m,num('bonus'));ce=$('cash').value===''?cap:num('cash');
 fee=Math.max(1,20-(rf>=700?Math.max(0,m):0)-(rf>=1000?pb:0));
 dist=rf>=900?120:rf>=600?90:rf>=300?60:30;ddc=dc+Math.floor(rf/500);dice=1+Math.floor(rf/250)+(rf>=300?Math.max(0,m):0);
 }
const N=(k,t,v,a=0,b=999)=>[k,t,'n',v,a,b],C=(k,t,v=false)=>[k,t,'c',v],S=(k,t,o,v=0)=>[k,t,'s',v,o],T=(k,t,ph)=>[k,t,'t','',ph];
const configs={};
function tool(key,defs,fn){
 if(!$('tool-'+key))return;
 const root=$('tool-'+key).querySelector('.mount'),id=k=>key+'-'+k;
 root.innerHTML='<div class="quote"><span class="quoteText"></span><button class="reset">Reset</button></div><div class="fields">'+defs.map(([k,txt,t,v,a,b])=>{
  let start='<label for="'+id(k)+'" class="'+(t==='c'?'check wide':t==='s'||t==='t'?'wide':'')+'">',name='<span>'+txt+'</span>';
  let ctl=t==='n'?'<input id="'+id(k)+'" type="number" value="'+v+'" min="'+a+'" max="'+b+'">':
  t==='c'?'<input type="checkbox" id="'+id(k)+'" '+(v?'checked':'')+'>':t==='t'?'<input id="'+id(k)+'" type="text" placeholder="'+a+'">':
  '<select id="'+id(k)+'">'+a.map((o,j)=>'<option value="'+j+'"'+(j===v?' selected':'')+'>'+o+'</option>').join('')+'</select>';
  return start+(t==='c'?ctl+name:name+ctl)+'</label>'
 }).join('')+'</div><div class="out" role="status" aria-live="polite"></div>';
 const update=()=>{
  let p={};for(const [k,txt,t] of defs){const e=$(id(k));p[k]=t==='c'?e.checked:t==='n'?num(id(k)):t==='t'?e.value:+e.value}
  root.querySelector('.quoteText').textContent='L'+lv+' · '+ce+' CE · PB '+pb+' · DC '+dc;
  root.querySelector('.out').innerHTML=fn(p);
 };
 root.querySelector('.reset').onclick=()=>{for(const [k,txt,t,v] of defs){const e=$(id(k));if(t==='c')e.checked=v;else e.value=v}update()};
 root.addEventListener('input',update);root.addEventListener('change',update);configs[key]=update;
}
tool('e200',[N('v','Vigilance before',0,0,6),N('n','Active lines',1,0,10),S('kind','Passage',['First hostile','Later hostile this turn','Welcome guest','Friendly visitor','Bypass']),C('fail','Failed WIS save',true),C('notice','Spend 1 to locate this hostile'),S('def','Later hit on ally',['Keep the point','Intercept within 10 ft of line','Intercept farther away'],1),N('hit','Incoming damage',19),C('flash','Black Flash'),S('list','Welcome list type',['Names','One category']),T('guest','Long-rest record · comma-separated','Mira, Haru, Ken')],p=>{
 if(p.n>pb+(lv>=18?4:0)||p.v>pb)return warn('Check caps','PB ordinary lines and PB Vigilance. Four additional lines only in the Domain.');
 let count=new Set(p.guest.toLowerCase().split(',').map(s=>s.trim()).filter(Boolean)).size;
 let s=lv>=11?box('Welcome · '+count+' / '+(p.list?1:pb),'Lock at the end of a long rest. Do not edit between crossings.',count>(p.list?1:pb)):'';
 if(!p.n)return s+warn('No Threshold','Clear Vigilance. No interception.');
 if(p.kind===2&&lv<11)return lock(11,'Welcome');
 let host=p.kind<2,v=Math.min(pb,p.v+Number(!p.kind));
 s+=box(['First hostile · '+(p.fail?'Speed 0':'Passed'),'No second save or income','Welcome · +10 ft','No hostile trigger','No crossing'][p.kind],!p.kind&&p.fail&&lv>=11?'2d8 force outside the Domain.':'');
 if(p.notice){if(!host||!v)s+=warn('Notice unavailable');else{v--;s+=box('Located through end of next turn')}}
 if(p.def){if(lv<3)s+=lock(3,'Intercession');else if(!v)s+=warn('Cannot interpose','No point left.');else{v--;s+=box('Reaction · take '+(p.def===1&&!p.flash?Math.floor(p.hit/2):p.hit)+' damage')}}
 if(lv>=18&&host)s+=box('Census · one mark at most','If chosen and inside at count 20. Protected WIS DC '+ddc+' avoids. Force option '+(1+dice)+'d8.');
 return s+metrics(['Vigilance left',v+' / '+pb],['Base cost','0 CE']);
});
tool('e195',[N('g','Gallop held',0,0,6),N('run','Straight feet',25),N('close','Feet closed',25),C('mark','Target is Road’s End',true),C('own','Own mounted movement',true),C('hit','Melee hit after run',true),C('spend','Spend on that hit',true),C('whip','Use Whip'),N('doom','Doom before count',2,0,2),S('law','Domain choice',['Hear the Hooves','Advance','Protected, decline Doom'])],p=>{
 if(p.g>pb||p.close>p.run)return warn('Check the route','Gallop cap '+pb+'. Cannot close more distance than ridden.');
 if(p.whip&&lv<11)return lock(11,'Whip');if(p.whip&&ce<2)return pay(2);
 let approach=p.own&&p.close>=20,early=approach&&p.mark&&lv>=6,now=Math.min(pb,p.g+Number(early)),spent=p.spend&&p.hit&&approach&&now>0;
 let last=Math.min(pb,now-Number(spent)+Number(p.own&&p.run>=20&&!early));
 let s=metrics(['At hit',now+' Gallop'],['End turn',last+' / '+pb])+box(early?'Paid early · no end gain':p.own&&p.run>=20?'Income at turn end':'No income',spent?'Add 1d8 necrotic.':'No point spent. No borrowing future income.');
 if(p.whip)s+=pay(2)+box(p.hit?'Whip · 3d8 necrotic':'Whip missed',p.hit?'CON DC '+dc+' for rider.':'No refund.');
 if(lv>=18)s+=box('Doom after count · '+((p.doom+Number(p.law===0))%3),p.doom===2&&!p.law?'New Road’s End until collapse.':'No new mark.');
 return s;
});
tool('e185',[N('g','Greed now',4,0,6),N('marks','Nearby marks',3,0,12),S('move','Choice',['No spend','Enter Shape','Breathe in Shape','Shape and breathe','Jealous Wings in Shape'],3),C('start','Add turn-start income first'),N('scale','Greed for Scale',0,0,6),N('life','Greed for survival',3,3,6),C('used','Immortality used')],p=>{
 if(p.g>pb||p.marks>(lv>=18?pb*2:pb))return warn('Check capacity','Greed cap '+pb+'. PB extra marks only in the Hall.');
 if(lv<6&&p.move)return lock(6,'Wyrm Shape');
 let cost=[0,3,1,4,0][p.move],left=Math.min(pb,p.g+Number(p.start&&p.marks>0))-[0,0,2,2,2][p.move]-p.scale;
 if(cost>ce)return pay(cost);if(left<0)return warn('Short by '+(-left)+' Greed');
 let s=metrics(['After choice',left+' Greed'],['CE left',ce-cost])+(p.scale?box('Scale · '+p.scale+'d8','Reaction spent. Test only if damage is still lethal.'): '');
 if(lv<11)return s+lock(11,'Immortality');
 let why=[p.used?'Daily use spent':'',p.marks<3?'Fewer than three exposed marks':'',left<p.life?'Need '+(p.life-left)+' more Greed':'',ce-cost<2?'Need 2 CE':''].filter(Boolean);
 return s+(why.length?warn('You fall at 0 HP',why.join('. ')):box('Stay at 1 HP · '+(5*p.life)+' temporary HP',(ce-cost-2)+' CE and '+(left-p.life)+' Greed remain.'));
});
tool('e198',[N('nodes','Nodes held',1,0,18),N('add','New nodes',1,0,18),S('mode','Turn',['Ordinary bonus action','Start Ceiling now','Ceiling running','Open cave','No placement','Inside cave · no placement','Correct prediction · free Swoop at Watcher','Apex Predator · free attack against Watcher','Apex Predator · paid Swoop']),C('bright','Bright ground',true),C('start','Start beside a node',true),C('unseen','Unseen by target'),C('swoop','Make Swoop',true),N('hp','Target HP',19,1,9999),N('max','Maximum HP',80,1,9999),N('gap','Exit distance',20),C('exit','Legal landing and take exit',true),C('fail','Failed CON save',true)],p=>{
 const opening=p.mode===3,reward=p.mode===6,apex=p.mode>=7,cave=opening||p.mode===5||reward,limit=cave?3*pb:pb;
 if((p.mode===1||p.mode===2)&&lv<6)return lock(6,'Ceiling');
 if((cave||apex)&&lv<18)return lock(18,'House Where Dawn Was Tested');
 if(p.swoop&&lv<3)return lock(3,'Swoop');
 let add=p.mode>=4?0:p.add;
 if(p.nodes>(opening?pb:limit)||add>limit||(!p.mode&&add>1)||p.hp>p.max)return warn('Check setup','Cap '+limit+' nodes. One ordinary placement. Current HP cannot exceed maximum.');
 if(opening&&p.swoop&&rf<1000)return warn('No action to Swoop','Clear Make Swoop to price the opening. Choose Inside cave for a later turn.');
 let cost=[add,2+add,add,fee,0,0,0,0,0][p.mode]+(p.swoop&&!reward&&p.mode!==7?2:0);if(ce<cost)return pay(cost);
 let n=Math.min(limit,p.nodes+add),exit=lv>=11&&p.swoop&&(apex||p.hp*2<=p.max)&&p.gap<=(cave?45:30)&&p.exit&&n>0,crit=exit&&p.hp*(apex?2:4)<p.max&&p.fail;
 let d=(lv>=11?3:2)+(cave?dice:0);
 let note=opening?box('False Dawn · Caster 0, Watcher 0','Choose the watcher. No opening attack from the Domain. <a href="#false-dawn">Run the trial ↑</a>'):
   reward?box('Correct prediction','Roll before awarding the point. Protection suppresses the attack only.'):apex?box('Apex Predator','Outside the Domain. Use ordinary dice. Burnout and exhaustion follow the minute.'):
   cave?box('Inside the cave','Opening already paid. During the trial, Swoop costs its normal 2 CE.'):
   box(p.bright?'Daylight placement is legal':'Placement needs sight');
 let attack=p.swoop?box('Melee CE attack · '+sign(pb+m),(p.unseen||p.start&&n)?'Advantage.':'No automatic advantage.')+
   box('On hit · '+d*(crit?2:1)+'d6 '+sign(m)+' slashing',(exit&&p.hp*(apex?2:4)<p.max?'CON DC '+(cave?ddc:dc)+'. ':'')+(crit?'Forced critical and exit. This alone cannot confirm Black Flash.':exit?'Exit available. No forced critical.':'Normal hit. No exit.')):'';
 return pay(cost)+metrics(['Nodes after',n+' / '+limit],['Oldest replaced',Math.max(0,p.nodes+add-limit)])+note+attack;
});
tool('e184',[
 N('held','Held grapples',1,0,2),N('reach','Hands on reach',0,0,30),C('jail','Jailor of Titans taken'),
 S('action','Action choice',['Ordinary attack','Stone Barrage','Briarean fist','Establish a grapple','Three Hundred Stones','Help with Ambidexterity'],1),
 N('spend','Hands in volley or Help',4,1,30),N('targets','Barrage targets',2,1,6),
 S('rider','On a confirmed hit',['No rider','Bury a Large+ target','Push smaller target'],1),C('impact','Commit 1 extra Hand for Impact'),C('guard','Reserve 1 for Guard')
],p=>{
 let pool=Math.max(1,pb+m),a=p.action,min=[1,3,11,6,18,1][a];
 if(lv<min)return lock(min,'Selected action');
 if(p.held>0&&lv<6)return lock(6,'Grapple');
 if(p.held+Number(a===3)>(p.jail?2:1))return warn('Too many holds','One hold, or two with Jailor. Establish each separately.');
 let free=pool-p.held-p.reach;
 if(a===4){
  if(free<1)return warn('No Hands left','The Maximum needs at least one free Hand.');
  if(ce<7)return pay(7);
  const dice=Math.max(1,Math.floor(free/2));
  return metrics(['Pool',pool],['Committed',free])+pay(7)+box(dice+'d8 · mean '+(dice*4.5),'DEX DC '+dc+' for half. Up to '+pb+' squares. Release all holds. Overlap hits once. No Guard remains. All '+pool+' refresh next start.')
 }
 let attacks=a===1||a===2;
 if(attacks&&p.spend>pb)return warn('Barrage limit','Choose 1–'+pb+' Hands.');
 if(a===1&&(p.targets>p.spend||p.spend>p.targets*2))return warn('Illegal distribution','Each target gets one or two attacks. Choose between '+Math.ceil(p.spend/2)+' and '+p.spend+' targets.');
 if(p.rider&&lv<11&&a<3)return lock(11,'Burial or push');
 let price=[0,2,2,1,0,0][a],count=(attacks||a===5?p.spend:a===3?1:0);
 if(a<3){count+=Number(p.impact)+[0,3,1][p.rider];price+=Number(!!p.rider)}
 let balance=free-count-Number(p.guard);
 let s=metrics(['Hand Pool',pool],['Unassigned',balance],['Reach bonus','+'+5*p.reach+' ft'],['CE required',price]);
 if(balance<0)return s+warn('Short by '+(-balance)+(balance===-1?' Hand':' Hands'),'Choose fewer attacks or release the plan for a rider or shield. Existing holds cannot refund mid-turn.');
 if(price>ce)return s+pay(price);
 let text=['Ordinary attack','Up to '+p.spend+' rolls. Modifier on the first hit against each of '+p.targets+' targets.',p.spend+'d8 '+sign(m)+' then STR save against prone.','One contested check. Failure still commits 1 Hand.','','Help '+p.spend+' different allies.'][a];
 return s+pay(price)+box(p.guard?'Guard ready · +2 AC for one attack':'No Guard reserved',text+' '+(pool-p.held-Number(a===3))+' Hands refresh next start if all holds persist. A reserved Guard still needs your reaction.');
});
tool('e202',[
 N('mag','Magazine',3,0,10),N('att','Attacks available',2,1,5),
 S('act','Routine',['Attack action','Sky Black With Quills']),
 N('one','Basic shots',0,0,5),N('two','2-Spine shots',1,0,5),N('maw','Maw attempts',1,0,5),N('hits','Bites recovering 1',1,0,5),
 N('back','Missed Spine retrieved',0,0,1),C('rattle','Rattle after the action',true),
 N('burst','Maximum spend',6,6,10),N('stuck','Quills already in target',1,0,3),C('barb','One embedded quill is Barbed',true)
],p=>{
 let n=p.act?p.burst:p.one+2*p.two,price=(p.act?6:p.one+p.two+p.maw)+Number(p.rattle);
 if(p.act&&lv<18)return lock(18,'Maximum');
 if(!p.act){
  if(p.two&&lv<6)return lock(6,'Advanced payloads');
  if(p.maw&&lv<3)return lock(3,'Lion’s Maw');
  if(p.back&&lv<11)return lock(11,'Ricochet');
  if(p.one+p.two+p.maw>p.att)return warn('Not enough attacks','Each shot or bite replaces one attack.');
  if(p.hits>p.maw||p.back>p.one+p.two)return warn('Too much recovery','Count only actual bites and one retrieved missed shot.');
 }
 if(n>p.mag)return warn('Short by '+(n-p.mag)+(n-p.mag===1?' Spine':' Spines'),'Quote assumes shots before bites. Recovery cannot fund an earlier shot.');
 if(price>ce)return pay(price);
 let left=Math.min(10,p.mag-n+(p.act?0:p.hits+p.back));
 return pay(price)+metrics(['Spines fired',n],['Magazine after',left+' / 10'])+(p.act?box('Spare '+(p.burst-6)+' allies · '+pb+' hazards','DEX DC '+dc+'. Failure embeds three and denies reactions. Success embeds one.'):box('Fire, then bite','All attempts cost CE. Only the listed bites and one retrieved ricochet refill you. Set attacks to the number actually granted by your class.'))+box('Existing target · −'+(p.stuck*5+(p.barb&&p.stuck?10:0))+' ft',p.rattle?'After the volley every quilled target in range makes one CON save against DC '+dc+' or speed becomes 0.':'Use the actual embedded count after resolving hits.');
});
tool('e192',[
 N('bank','Pinions held',1,0,6),N('flight','Feet flown',20,0,999),
 C('sky','Started airborne with 10 ft above',true),C('venom','Pay for an intervention before your turn'),C('passed','Assisted roll succeeded'),
 S('move','Your action',['Hold or attack','Wingbeat Deliverance','Sunward Ascent','Activate Maximum'],2),
 N('people','Wingbeat targets',2,1,6),C('double','Move one target 20 ft'),C('active','Maximum already active'),
 C('freed','Freed another with your action',true),N('strikes','Pinion hits if attacking',0,0,5)
],p=>{
 if(p.bank>pb)return warn('Above capacity','PB caps your bank at '+pb+'.');
 if(p.venom&&lv<3)return lock(3,'Enemy of Venom');
 let need=[1,6,11,18][p.move];if(lv<need)return lock(need,'This action');
 if(p.active&&lv<18)return lock(18,'Maximum');
 if(p.move===1&&p.people>pb)return warn('Too many targets','Wingbeat allows up to '+pb+'.');
 let e=Number(p.venom&&p.passed),air=Number(lv>=11&&p.sky),fly=Number(p.flight>=20);
 let before=Math.min(pb,p.bank+e+air+fly), cost=[p.strikes,p.people+Number(p.double)-Number(p.active),3,0][p.move], price=Number(p.venom)+[0,2,1,7][p.move];
 let s=box('Before the action · '+before+' / '+pb,'Intervention +'+e+', open sky +'+air+', flight +'+fly+'. Flight assumes an existing fly speed. Income above PB is lost.');
 if(ce<price)return s+pay(price);
 if(cost>before)return s+warn('Short by '+(cost-before)+(cost-before===1?' Pinion':' Pinions'),'A rescue pays only after you can afford the action.');
 let plus=Number(p.freed&&[1,2].includes(p.move)), after=Math.min(pb,before-cost+plus);
 return s+pay(price)+metrics(['Pinions spent',cost],['After rescue',after+' / '+pb])+box(plus?'One real rescue · +1':'No rescue credit',p.move===2?'Touch. Clear one condition unless a superior law forbids it. A self-cleanse never pays.':p.move===1?'Pay before saves. A failed extraction pays no Rescue.':'Only hits you actually make can spend a Pinion.');
});
tool('e524',[
 N('units','Material units',7,0,999),N('turns','Production steps',3,0,20),N('brutes','Merges next turn',1,0,1),
 C('assembly','Assembly Line every step after first'),C('demolition','Model overlapping Demolition Order'),
 N('ac','Enemy AC',18,1,50),N('close','Bodies with a line to attack',8,0,24)
],p=>{
 const limit=pb*(lv>=6?2:1);let n=1,u=p.units,rows=[],ready=1;
 if(ce<3)return pay(3);
 for(let j=1;j<=p.turns;j++){
  let old=n,born=Math.min(old,u,limit-old);n+=born;u-=born;ready=p.assembly&&j>1?n:old;rows.push([j,born,n,ready,u]);
  if(n===limit||u===0)break;
 }
 let s=metrics(['Body cap',limit],['Units left',u])+table(['Step','Born','Total','Act','Stock'],rows)+box('Before merge · '+n+' bodies','One original and '+(n-1)+' replicas. '+(p.assembly?'First step uses an order. Later bonus actions assemble under that existing order.':'Newborn replicas wait one round.')+' Stop showing steps at capacity or when stock runs out.');
 if(p.brutes&&lv<11)return s+lock(11,'Merging');
 if(p.brutes&&n<5)return s+warn('Need four replicas','The original is not eligible. You need five bodies before the merge.');
 if(ce<3+2*p.brutes)return s+pay(3+2*p.brutes);
 n-=3*p.brutes;let r=n-1-p.brutes;
 s+=pay(3+2*p.brutes)+box('Next turn · '+n+' bodies','1 original, '+r+' replicas, '+p.brutes+' Foreman. Before any further production. All healthy workers assumed. A merge replaces four replicas with one brute.');
 let t=Math.min(p.close,n);
 if(p.demolition)return s+(t?box('If all '+t+' overlap · '+Math.min(6,t+1)+'d6 fire','DEX DC '+dc+' halves. All builders break. Allies in the burst also save.'):box('No blast in reach','All bodies are still expended.'));
 const hit=b=>Math.max(.05,Math.min(.95,(21+b-p.ac)/20));
 const fi=Math.min(t,p.brutes),reps=Math.min(t-fi,r),og=t-fi-reps;
 const expect=fi*(hit(8)*13+.05*9)+reps*(hit(4)*(3.5+(lv>=3?pb:0))+.05*3.5)+og*(hit(4)*3.5+.05*3.5);
 return s+box('Expected damage · '+expect.toFixed(1),'Up to '+t+' legal slams, Foreman then replicas then original. Includes 5% natural criticals. Assumes no advantage, resistance or cover. No Black Flash. A bracing Foreman forgoes its slam.');
});
const roster=[
 ['dog','Divine Dog',1,13,l=>11+4*l],['gama','Gama',1,11,l=>22+4*l],['rabbit','Rabbit Escape',2,10,(l,p)=>Math.max(66+5*p,20+4*l)],['nue','Nue',3,13,l=>26+4*l],
 ['serpent','Great Serpent',6,12,(l,p)=>Math.max(92+2*p,45+6*l)],['deer','Round Deer',7,10,(l,p)=>Math.max(138+2*p,90+5*l)],['ox','Piercing Ox',8,12,(l,p)=>Math.max(85+2*p,45+6*l)],
 ['tiger','Mourn Tiger',9,12,(l,p)=>Math.max(60+2*p,35+6*l)],['elephant','Max Elephant',10,12,(l,p)=>Math.max(76+5*p,50+7*l)],['mahoraga','Mahoraga',20,20,(l,p)=>400+5*p],['totality','Divine Dog Totality',2,14,(l,p)=>Math.max(37+2*p,25+5*l)]
];
const rn=roster.map(r=>r[1]);
tool('e035',[
 S('who','Shadow',rn,1),S('action','Plan',['Solo trial','Manifest tamed','Wear tamed','Embody with feat']),
 N('qty','Dogs or Gama',1,1,4),N('occupied','Other slots used',0,0,3),
 C('lost','Source is dead or already committed'),C('outside','Outside help in trial'),C('garden','Garden already active'),C('wheel','Wheel Wearing already spent'),
 C('special','Shikigami Specialist'),C('class5','Coordinated Blow with this bond')
],p=>{
 const {slots,freeCommands}=window.RitualTechniques.tenShadowLimits(lv);
 let [id,title,price,ac,hp]=roster[p.who],q=p.qty;
 let info=metrics(['Armor Class',ac+pb],['Max HP each',hp(lv,pb)],['Normal slots',slots],['Listed CE',price])+'<p><a href="#stat-'+id+'" data-roster="'+id+'">Open '+title+' profile ↓</a></p>';
 if(p.lost)return info+warn('Source unavailable','Resolve the lock first. A dead original cannot be reclaimed.');
 if(p.occupied>slots)return info+warn('Excess slots','Your normal capacity is '+slots+'.');
 if(p.garden&&lv<18)return info+lock(18,'Garden');
 let cmd='Tamed shadows act independently after you. Set the initial objective at no extra cost. Within 120 ft, redirect one manifestation with an action, bonus action or triggered reaction. Orders never grant extra actions.';
 if(freeCommands)cmd+=' On your turn, the roster shares '+(freeCommands===1?'one free command.':'two free commands total.');
 if(p.special)cmd+=' Specialist has its own once-per-turn command on your turn.';
 if(lv>=5&&p.class5)cmd+=' Coordinated Blow lets you direct the bonded shadow as part of your Attack action.';
 if(p.action===0){
  if(!p.who||p.who===10)return info+box('No trial','The Dogs start tamed. Their inherited form needs the feat and a fallen partner.');
  if(ce<price)return info+pay(price);
  return info+pay(price)+box('Solo trial · action within 30 ft','Trial opponent uses no friendly slot. No free trial in the Garden. '+(p.who===9?'Full CR 25, regeneration 40 and legendary actions. ':'')+'Existing tamed allies may help.')+(p.outside?warn('Invalid taming','Helper joins the ritual. The fight continues. No refund.'):box('On unaided victory','Tame at 0 HP. Calling it later normally costs another '+price+' CE.'))+box('Independent turns',cmd);
 }
 if(p.action===1){
  if(q>(p.who===0?2:p.who===1?4:1))return info+warn('Too many bodies','Use 1–2 Dogs, 1–4 Gama or one other original.');
  let use=p.who===9?slots:1;
  if(use+p.occupied>slots)return info+warn('Capacity exceeded',p.who===9?'The General requires all normal slots.':'Dismiss a manifestation before summoning.');
  let n=p.garden?0:price*q;
  if(n>ce)return info+pay(n);
  return info+pay(n)+box((use+p.occupied)+' / '+slots+' slots used',q+' real bodies, one group action and reaction. '+cmd+(p.garden&&p.who!==9?' One eligible copy at creation if unused this round.':''));
 }
 if(p.action===3&&lv<18)return info+lock(18,'Embodiment feat');
 if(p.action===3&&p.who===10)return info+warn('Cannot embody a Totality');
 if(p.action===2&&lv<(p.who===9?17:8))return info+lock(p.who===9?17:8,'This Wearing');
 if(p.action===2&&p.who===9&&p.wheel)return info+warn('Wheel already spent','Regain after a long rest.');
 let n=Math.ceil(price/2);return info+pay(n)+(n>ce?'':box(p.action===2?'Bonus action · 1 minute':'Action · 1 hour · Focus','No normal slot. Source locked. '+(p.action===2&&p.who===9?'Once per long rest. '+pb+' quick uses at 3 CE each.':'Uses your own body and HP.')));
});
function extra(id,t,desc,defs,fn){
 if(current!=='e035')return;
 let b=document.createElement('div');b.id='tool-'+id;b.className='tool';
 b.innerHTML='<div class="label">Ten Shadows · Workshop</div><h4>'+t+'</h4><p class="soft">'+desc+'</p><div class="mount"></div>';
 $('tool-e035').parentNode.insertBefore(b,null);tool(id,defs,fn);
}
const hps=j=>roster[j][4](lv,pb),costs=j=>roster[j][2];
extra('estate','Totality ledger','Quote a future summon after the one-hour rite.',[S('donor','Fallen donor',rn,3),S('base','Living recipient',rn,4),C('cross','Donor used or recipient unavailable'),C('dogfeat','Divine Dog Totality feat')],p=>{
 let a=p.donor,b=p.base;
 if(p.cross||[2,9,10].includes(a)||[2,9,10].includes(b))return warn('Ineligible inheritance','No Rabbit Escape, General, spent donor or second Totality.');
 if(a===b&&a!==0&&a!==1)return warn('Same individual','Choose a different recipient.');
 if(!a&&!b)return p.dogfeat?box('Surviving Dog · 2 CE',hps(10)+' HP, AC '+(14+pb)+'. Bite '+(lv>=17?4:lv>=11?3:2)+'d6 '+sign(m)+'.'):warn('Named feat required');
 let price=Math.max(costs(a),costs(b))+Math.ceil(Math.min(costs(a),costs(b))/2);
 return metrics(['Later cost',price+' CE'],['Combined HP',hps(a)+hps(b)],['Base AC',roster[b][3]+pb],['Slots',1])+box(rn[b]+' inherits '+rn[a],'Pass once. One turn. '+(a===b?'Record distinct Gama.':'')+' Round half CE up.');
});
const recipes=all('#manual [data-cat="wells"], #manual [data-cat="chimera"]');
// Read the recipe name without the separate ordinal and CE price labels.
const wellNames=recipes.filter(el=>el.dataset.cat==='wells').map(el=>{
 const title=el.querySelector('summary .ra-title')||el.querySelector('summary');
 return Array.from(title.childNodes).filter(node=>node.nodeType===3).map(node=>node.textContent).join('').trim();
});
const combos=[[1,3],[0,3],[4,3],[2,1],[5,3],[8,6],[7,3],[4,7],[10,5],[1,8],[6,2],[4,5],[10,7],[8,2],[6,3],[10,6,7,4],[8,5,3,2],[3,4,7,5]];
extra('fuse','Fusion bench','Wells prices include both summons outside a Domain. The merge itself is free. Base and donor selectors apply only to a freeform chimera.',[
 S('recipe','Recipe or preset',wellNames.concat(['Zagroth','Hageshi','Agito','Build a freeform chimera'])),
 S('base','Freeform base',rn,8),S('one','First donor',rn,5),S('two','Second donor',['None',...rn],4),S('three','Third donor',['None',...rn],3),C('feat','Chimerafication and CE score 20'),C('ok','All forms alive and available',true)
],p=>{
 let j=p.recipe,c=combos[j]||[p.base,p.one,p.two-1,p.three-1].filter(x=>x>=0),w=j<15;
 if(new Set(c).size!==c.length||c.includes(0)&&c.includes(10))return warn('Conflicting contributors','Choose unique sources. Dogs and inherited Dogs cannot coexist.');
 let total=c.reduce((n,k)=>n+costs(k),0)+(j===1?1:0);
 let hp=j===17?370+13*pb:hps(c[0])+(w?(j===9?25:0):c.slice(1).reduce((n,k)=>n+Math.floor(hps(k)/4),0));
 let s=box(c.map(k=>rn[k]).join(' + '),w?'Two slots before merging. One afterward. '+(j===1?'Both Dogs, HP per Dog.':''):'One slot. One minute. All contributors die at 0 HP.')+metrics([w?'Setup cost':'Action cost',total+' CE'],['Healthy HP',hp]);
 if(j<18)s+='<p><a href="#'+recipes[j].id+'" data-fusion="'+j+'">Read this recipe ↓</a></p>';
 if(lv<11)return s+lock(11,'Fusion');
 if(!p.ok)return s+warn('Contributors unavailable');
 if(!w&&!p.feat)return s+warn('Feat and CE score 20 required');
 return s+(ce<total?pay(total):box('After setup · '+(ce-total)+' CE',w?'Two summons then an action to merge. If both are active, pay 0 CE to merge.':'One construction action.'));
});
function download(name,value){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function recalculate(){globals();Object.values(configs).forEach(fn=>fn())}
function render(){window.ritualRefresh()}
window.addEventListener('ritual-profile',recalculate);
recalculate();
})();
