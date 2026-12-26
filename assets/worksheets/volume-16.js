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
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const val=k=>$(k).value.trim(), put=(k,s)=>$(k).innerHTML=s, say=(k,s)=>$(k).textContent=s, show=(k,b)=>$(k).hidden=!b;
const keyOf=v=>String(v).toLowerCase().trim().replace(/\s+/g,' ');
const setVals=o=>{for(let k in o){let e=$(k);if(e.type==='checkbox')e.checked=!!o[k];else e.value=o[k]}};
const profile=(l,mod,points=1,cash='')=>{setVals({level:l,die:6,mod,ref:points,rival:'',cash,bonus:0});globals()};
const currency=(n,mode='')=>n>ce?'Short '+(n-ce)+' CE':n+' CE · '+(ce-n)+' left'+mode;
const sample=(i,title,run)=>{if(!$('tool-'+i))return;let b=document.createElement('button');b.className='sample';b.textContent=title;b.onclick=()=>{run();render()};$('tool-'+i).querySelector('.mount').before(b)};
const tell=(pre,m,bad=false)=>{let e=$(pre+'Status');e.textContent=m;e.classList.toggle('invalid',bad)};
const copy=o=>JSON.parse(JSON.stringify(o));
function strip(title,labels,values,tail=''){
 const max=Math.max(1,...values);let height=labels.length*35+12;
 return '<div class="ballistic"><svg role="img" aria-label="'+safe(title+'. '+labels.map((t,j)=>t+' '+values[j].toFixed(2)).join(', '))+'" viewBox="0 0 292 '+height+'">'+labels.map((t,j)=>'<g transform="translate(0,'+(j*35+6)+')"><text x="1" y="17">'+safe(t)+'</text><rect x="72" y="6" rx="3" width="145" height="12" fill="var(--rule)"/><rect x="72" y="6" rx="3" width="'+(145*values[j]/max)+'" height="12" fill="'+(j?'var(--ink)':'var(--mint)')+'"/><text text-anchor="end" x="287" y="17">'+values[j].toFixed(2)+tail+'</text></g>').join('')+'</svg></div>'
}
function scenario(key,label,level,mod,values={},rp=1,cash=''){
 if(current!==key)return;
 sample(key,label,()=>{profile(level,mod,rp,cash);$('tool-'+key).querySelector('.reset').click();setVals(Object.fromEntries(Object.entries(values).map(([a,b])=>[key+'-'+a,b])))})
}
function panel(k,fn){
 const wrap=$('desk-'+k);
 wrap.addEventListener('input',fn);wrap.addEventListener('change',fn);configs['panel'+k]=fn;
}
const steps=(l,...thresholds)=>thresholds.filter(x=>l>=x).length,fmt=n=>Math.round(n*100)/100;
if(current==='e012'){
tool('e012',[S('mode','Deployment',['Open Horizon first','Already inside','Shoal feat outside','Tides shot only']),N('free','Free uses left',2,0,2),N('used','Already active',0,0,30),N('eel','Eels · 1',1,0,20),N('fish','Swarms · 2',1,0,20),N('snake','Serpents · 4',1,0,20),N('killer','Orcas · 6',0,0,20),N('whale','Sperm whales · 12',0,0,20),C('hit','Include a Tides shot on a separate turn')],p=>{
 const n=p.eel+p.fish+p.snake+p.killer+p.whale,slots=Math.max(0,m),price=p.eel+2*p.fish+4*p.snake+6*p.killer+12*p.whale,open=p.mode===0&&!p.free?fee:0;
 const shot=p.mode===3||p.hit,die=1+steps(lv,5,11,17)+(p.mode<2?dice:0);
 const text=box('Tides · '+die+'d8 cold',p.mode<2?'Inside the Domain the current is 22½ ft long. On a grid use 20 ft. Against it costs 40 ft, with it costs 15 ft.':'Hit to place a 15 × 5 ft arrow. A creature going against all three squares pays 30 ft. A creature riding all three can pay 10 ft.');
 if(p.mode===3)return pay(1)+text;
 if(lv<3)return lock(3,'Death Swarm')+box('Use Tides for 1 CE',(1+steps(lv,5,11,17))+'d8 cold on a hit.');
 let s=metrics(['Bodies',n+p.used+' / '+slots],['Opening',open+' CE'],['School',price+' CE'],['Tides',shot?'1 CE':'—']);
 if(n+p.used>slots)return s+warn('Over capacity by '+(n+p.used-slots),'Remove a call or dismiss an active body first.');
 let total=price+open+Number(shot);s+=pay(total);if(total>ce)return s;
 if(p.mode<2)s+=box('Frenzy · '+(8+dice)+'d10','Mean '+fmt((8+dice)*5.5)+' per target. Protected DEX vs '+ddc+' for half and no restraint on success.'+(p.mode===0?' Free uses after opening · '+Math.max(0,p.free-1)+'.':''));
 else s+=box('Shoal · One minute','No flight, pulse or Domain benefits. Swimming needs water or a current.');
 return s+(n?box('Action to call · Bonus action for one order','For different orders budget another action. The school shares a cap even when using Shoal.'):'' )+(shot?text:'');
});
scenario('e012','Load the free sea · L3',3,3);
panel('e012',()=>{
 const mode=$('ring').selectedIndex,hp=Math.max(0,15*m),held=mode===2?num('ringHP'):hp,t=$('ringT').checked&&mode!==2,cost=[8,6,0][mode]+4*t;
 $('ringHP').disabled=mode!==2;$('ringT').disabled=mode===2;
 let hit=($('ringBF').checked?num('ringP'):Math.floor(num('ringP')/2))+num('ringO');
 put('ringOut',lv<6?lock(6,'Water Defensive Ring'):held<=0||held>hp?warn('No valid live Ring','Use 1 to '+hp+' remaining HP.'):pay(cost)+(cost>ce?'':metrics(['Ring start',held],['Cold ignored',num('ringC')],['After defenses',hit],['Ring left',Math.max(0,held-hit)],['Real HP lost',Math.max(0,hit-held)])+box(held<=hit?'Ring breaks':'Ring survives',t?'Typhoon requires Focus. A broken Ring ends the storm.':'The breaking hit keeps its reduction.')));
});
}
if(current==='e014'){
tool('e014',[N('base','Strike total',19),N('extra','Extra crit dice',0),N('rider','Riders incl. crit',0),N('reduce','Flat reduction',0),S('def','Defense after reduction',['None','Resistance','Immunity','Vulnerability']),C('crit','Direct qualifying critical'),C('stance','Only attack in stance'),C('flash','Confirmed naturally before level 18'),C('manji','Failed Manji save on an unarmed hit'),C('try','Target commits a reaction'),N('con','CON total',13,-20,200),N('prior','Prior marks this turn',0,0,2)],p=>{
 if(p.manji&&lv<3)return lock(3,'Manji Kick');if(p.stance&&lv<11)return lock(11,'Stance');
 if(p.prior>=(lv<6?1:2)||p.stance&&p.prior>0)return warn('No Flow available on this turn','Check the stance limit and prior marks.');
 if(!ce)return pay(1);
 let ok=p.crit||p.stance,flash=ok&&(p.flash||lv>=18),raw=((p.base+(p.crit?p.extra:0))*(p.manji?2:1)+p.rider)*(flash?3:1),d=Math.max(0,raw-p.reduce);
 d=Math.floor(d*[1,flash?1:.5,0,2][p.def]);const echo=Math.floor(d/2);
 return metrics(['Before defense',raw],['Resolved',d],['Now',d-echo],['Echo',echo],['CE after Flow',ce-1],['After recovery',flash?Math.max(ce-1,Math.min(cap,ce-1+pb)):ce-1])+
 box(flash?(lv>=18?'Automatic Flash · No chain growth':'Natural Flash · Advance the chain'):ok?'Confirmation did not land':'No eligible Flash',p.crit?'Include only the additional critical dice in the extra field.':'Extra critical dice ignored.')+
 (echo?(p.try?box('Settle '+echo+' now',p.con>=dc?'CON succeeds. Reaction proceeds if able.':'CON fails. Lose the reaction without its CE cost.'):box('Settle '+echo+' at turn start','The mark has no second defenses. Temporary HP still applies.')):box('No mark remains'))+box('Assumes this is the oldest unsettled mark','Only the first reaction challenge between target turn starts applies.');
});
scenario('e014','Load one swing · L18',18,5,{stance:true,base:9},1,12);
}
if(current==='e023'){
const songCap=()=>lv>=11?10:5;
function song(n,protect=false){
 const long=lv>=11,boost=long?3:2;
 return ['AC and DEX saves +'+boost,n>=2&&!protect?'Partner AC −'+(n>=8?5:boost):'',n>=3?('Attack damage '+sign(m+(n>=5?pb:0))+(n===3&&long?' on unarmed and natural attacks only':'')):'',n>=4&&!long?'Partner attacks with disadvantage. You save with advantage':'',n>=6&&!protect?'Partner damage −'+pb+' per roll':'',n>=7?'One more Attack action strike':'',n>=8&&!protect?'Partner saves −5 against you':'',n>=9?'Natural critical range +1':'',n>=10&&!protect?'Start-turn WIS test':''].filter(Boolean).join(' · ');
}
tool('e023',[N('beat','Beat',1,1,10),N('wis','WIS before −5',23,-50,200),S('step','Footwork',['Neutral','Closed 10 ft this turn','Paused after a prior advance','Moved after a prior advance']),S('start','Payment now',['Already singing','Begin Prayer','Open Domain','Domain already active']),C('mark','Use Marcado on the partner'),C('rest','Use Caesura against the partner after turn'),C('protect','Partner protected against Domain')],p=>{
 if(danceOff&&p.start===0)return box('No partner','Start a new Prayer or use full-price Marcado and Caesura when available.');
 const domain=p.start>=2,n=domain?10:p.start===1?1:Math.min(songCap(),p.beat);
 if(domain&&lv<18)return lock(18,'Dance Dance Revolution');
 if(p.mark&&lv<3)return lock(3,'Marcado');if(p.rest&&lv<6)return lock(6,'Caesura');
 const a=p.step===1?1:2,b=p.step===2&&p.start!==1&&p.start!==2?1:2,cost=(p.start===1?1:p.start===2?fee:0)+p.mark*a+p.rest*b;
 let s=metrics(['Beat',n+' / '+songCap()],['Marcado',lv>=3?a+' CE':'L3'],['Caesura',lv>=6?b+' CE':'L6'],['Song',domain?'Domain':'Prayer'] )+pay(cost);
 if(p.start===2&&rf<200&&(p.mark||p.step===1))return warn('Opening takes the full turn','No advance or ordinary attack available.');
 if(cost>ce)return s;
 let guarded=domain&&p.protect;
 s+=box('Cumulative track',song(n,guarded)+(guarded?'. Ignore all partner penalties while protected.':''));
 if(n===10&&!guarded)s+=box('WIS '+(p.wis-5)+' vs '+(domain?ddc:dc),p.wis-5>=(domain?ddc:dc)?'No turn restriction this time.':'Choose one of movement, action or bonus action. No reactions this turn.');
 return s;
});
scenario('e023','Load the last measure · L18',18,5,{start:3,beat:10},500);
let danceOff=false;
function drawSong(){
 const n=+$('e023-start').value>=2&&lv>=18?10:+$('e023-start').value===1?1:Math.min(num('e023-beat'),songCap());
 say('danceStamp',danceOff?'No partner':'Beat '+n+' of '+songCap());
 put('beats',Array.from({length:songCap()},(_,i)=>'<button data-beat="'+(i+1)+'" class="'+(!danceOff&&i+1<n?'done':'')+'" aria-pressed="'+(!danceOff&&n===i+1)+'">'+(i+1)+'</button>').join(''));
 say('beatText',danceOff?'Begin again with a bonus action and 1 CE.':song(n,+$('e023-start').value>=2&&$('e023-protect').checked));
 $('advanceBeat').disabled=lv<3||danceOff||+$('e023-step').value!==0;
 $('holdBeat').disabled=$('moveBeat').disabled=danceOff;
}
function dance(n,step,msg,off=false){
 danceOff=off;setVals({'e023-beat':n,'e023-step':step,'e023-start':0,'e023-mark':false,'e023-rest':false});
 tell('dance',msg);configs.e023();drawSong()
}
on('newSong',()=>dance(1,0,'New clock. Pay 1 CE and replace the previous Focus.'));
on('lostBeat',()=>dance(1,0,'Step cleared. No remaining track benefits.',true));
$('beats').onclick=e=>{if(e.target.dataset.beat)dance(+e.target.dataset.beat,0,'Beat selected. Recheck Focus and range.')};
on('advanceBeat',()=>dance(Math.min(songCap(),num('e023-beat')),1,'One Marcado against your partner costs 1 CE this turn.'));
function nextBeat(still){let prev=+$('e023-step').value===1,step=prev?(still?2:3):0;
 dance(Math.min(songCap(),num('e023-beat')+1),step,step===2&&lv>=6?'After turn end one Caesura costs 1 CE.':step?'No further advance this turn.':'Advance available if you can close the distance.')}
on('holdBeat',()=>nextBeat(true));
on('moveBeat',()=>nextBeat(false));
configs.song=drawSong;
$('tool-e023').addEventListener('input',()=>{danceOff=false;configs.e023();drawSong()});
$('tool-e023').addEventListener('click',e=>{if(e.target.matches('button')){danceOff=false;configs.e023();drawSong()}});
}
if(current==='e025'){
const grades=['Basic','Lesser','Advanced','Absolute'],traits=[['Enhanced Defense','Basic Weapon Training','Faster Movement','Stronger Strikes','Heightened Senses'],['Improved Reach','Advanced Weapon Training','Hardened Shell','Deflect Missiles','Minor Magic'],['Colossus','Flying Behemoth','Major Magic','Armor Training','High Caliber Strikers'],['Mech','Energy Cannon','Energy Volley']];
put('traits',traits.map((names,i)=>'<fieldset><legend>'+['Minor','Lesser','Advanced','Absolute'][i]+'</legend>'+names.map((s,j)=>'<label><input type="checkbox" id="trait'+i+j+'">'+s+'</label>').join('')+'</fieldset>').join(''));
const gradeLv=[1,3,6,11],buildPrice=[1,3,6,10],puppetBonus=x=>Math.floor((x-10)/2);
let built='';
tool('e025',[S('grade','Chassis',grades),S('mat','Material',['Wood','Stone','Iron','Modern metal']),S('array','STR / DEX / CON',['15 / 14 / 13','15 / 13 / 14','14 / 15 / 13','14 / 13 / 15','13 / 15 / 14','13 / 14 / 15']),N('s','STR points',0,0,7),N('d','DEX points',0,0,7),N('c','CON points',0,0,7),N('active','Bodies out',1,0,20),S('mode','Plan',['Call this build','Transfer to new call','Transfer to active shell','Return to self at cap 1']),N('left','Old HP',8,0,9999),N('max','Old maximum',20,1,9999),C('remote','Currently seeing through remote shell',true)],p=>{
 const g=p.grade,as=[[15,14,13],[15,13,14],[14,15,13],[14,13,15],[13,15,14],[13,14,15]][p.array],stats=as.map((s,i)=>s+[p.s,p.d,p.c][i]),[str,dex,con]=stats.map(puppetBonus);
 const count=Math.max(1,m),unlocked=gradeLv[g]<=lv,selected=[];
 all('#traits fieldset').forEach((field,i)=>{field.disabled=i>g||!unlocked;const checked=all('input:checked',field);all('input',field).forEach(x=>x.disabled=!x.checked&&checked.length>=2);if(!field.disabled)checked.forEach(e=>selected.push(e.id.slice(-2)))});
 const has=v=>selected.includes(v),mech=has('30'),die=mech?12:4+p.mat*2,hp=lv*Math.max(1,die/2+1+con),ac=Math.min(22,10+pb+dex+2*has('00')),speed=30+10*has('02'),spent=p.s+p.d+p.c;
 const msg=metrics(['STR / DEX / CON',stats.join(' / ')],['Points',spent+' / '+Math.max(0,m)],['AC',ac],['HP',hp+' · d'+die],['Speed',speed+' ft'],['Capacity',count]);
 let err=!unlocked?'Requires level '+gradeLv[g]:spent>Math.max(0,m)||Math.max(...stats)>20?'Reallocate points. Each score caps at 20.':'';
 const useDex=has('03')||has('24'),mod=useDex?Math.max(str,dex):str;
 let text=grades[g]+' · '+(mech?'Gargantuan mech':has('20')?'Large':'Medium')+' · L'+lv+' · '+buildPrice[g]+' CE · '+$('e025-mat').selectedOptions[0].text+'. STR / DEX / CON '+stats.join(' / ')+'. AC '+ac+', HP '+hp+', speed '+speed+' ft'+(has('21')?', fly '+speed+' ft':'')+'. Strike '+sign(pb+mod)+' at '+(has('10')?10:5)+' ft for '+(has('24')?'2d8':has('03')?'1d8':'1d6')+sign(mod)+'. Saves '+stats.map(x=>sign(pb+puppetBonus(x))).join(' / ')+'. '+(selected.map(z=>traits[z[0]][z[1]]).join(' · ')||'No traits installed')+'.';
 built=err?'':text;$('savePuppet').disabled=!!err;
 put('traitsOut',err?warn('Check the build',err):box('Workshop record',text)+((has('31')||has('32'))?box('Distinct order · 2 CE per firing shell','Each weapon recharges on 5–6. A volley needs at least two targets and at most three orbs on one.'):'' ));
 if(err)return warn('Unavailable build',err);
 const cost=(p.mode<2?buildPrice[g]:0)+Number(p.mode>0),end=p.active+(p.mode<2?1:0);
 let bad=end>count?'Both chassis must fit.':p.mode&&(!p.remote||!p.left||2*p.left>p.max||p.active<1)?'Old shell must be remote, alive and at or below half.':(p.mode===1||p.mode===2)&&mech?'Mech requires a pilot.':p.mode===2&&p.active<2?'Two active remote shells required.':p.mode===3&&count!==1?'Return shortcut requires capacity one.':'';
 return msg+(bad?warn('Cannot execute',bad):pay(cost)+(ce>=cost?box(end+' active after the plan',p.mode?'Commit the previous recording before other orders. The old body acts once in normal order.':'An action to call. Budget a separate command.'):''))+box('Build detail','Use the workshop below to apply chassis traits.'+(spent<Math.max(m,0)?' Unassigned points remain.':''));
});
panel('e025',configs.e025);
function outfit(arr){all('#traits input').forEach(x=>x.checked=arr.includes(x.id.slice(-2)));configs.e025()}
on('scout',()=>outfit(['02','04','10','14','21','22','32']));
on('siege',()=>outfit(['00','03','12','13','20','24','30','31']));
on('blankBuild',()=>outfit([]));
on('savePuppet',()=>{if(built)download('Puppet-L'+lv+'.txt',built+'\nDamage taken ____  Recording ____  Spells spent ____  Recharge ____')});
sample('e025','Load the handoff · L6',()=>{profile(6,4);$('tool-e025').querySelector('.reset').click();setVals({'e025-grade':2,'e025-mode':1,'e025-left':16,'e025-max':36,'e025-mat':2,'e025-d':2,'e025-c':2});outfit(['00','04','10','14','21','22'])});
}
if(current==='e026'){
tool('e026',[S('way','How did this hit qualify?',['Paid Ratio','Already critical','Perfect cut','Expose for one ally','Measured Guard feat']),N('extra','Extra CE',0,0,20),S('base','Base damage die',['d4','d6','d8','d10','d12','No base die'],2),N('qty','Base dice',1,1,20),N('flat','Damage bonus',5,-20,100),T('roll','Optional d10 results','For example 4, 7'),C('used','Perfect cut used already or outside own turn'),C('prior','Already critical when exposing'),C('sparks','Also have Chosen by the Sparks')],p=>{
 let free=p.way===2||p.way===3,guard=p.way===4,measure=p.way===0||guard;
 if(p.way===0&&lv<3)return lock(3,'Ratio');
 if(free&&lv<18)return lock(18,'Golden Ratio');if(free&&p.used)return warn('Perfect cut unavailable','Switch to a paid measurement or a natural critical.');
 const extra=Math.max(0,m),base=lv>=11?2:1,n=base+(guard?0:p.extra),price=measure?1+(guard?0:p.extra):0,bonus=1+steps(lv,3,6,11,18);
 if(p.way===0&&p.extra>extra)return warn('Too many extra dice','Ordinary maximum is '+extra+' added d10s.');
 let numbers=p.roll.trim()?p.roll.trim().split(/[,\s]+/).map(Number):[];
 if(measure&&numbers.length&&(numbers.length!==n||numbers.some(x=>!Number.isInteger(x)||x<1||x>10)))return warn('Check the roll','Enter exactly '+n+' whole numbers from 1 to 10, or clear for the forecast.');
 const success=numbers.some(x=>x===3||x===7),crit=p.way===1||p.way===2||p.way===3&&p.prior||measure&&success;
 let s=pay(price);if(price>ce)return s;
 if(measure){
 const size=guard?1:1+extra,labels=Array.from({length:size},(_,i)=>(i+1)+' CE'),prob=labels.map((_,i)=>100*(1-.8**(base+i)));
 s+=metrics(['Roll',n+'d10'],['Chance',fmt(100*(1-.8**n))+'%'])+strip('Chance to find 3 or 7',labels,prob,'%');
 if(numbers.length)s+=box(success?(guard?'Halve the incoming hit':'Critical · Match found'):'No match · CE spent',guard?'This uses your reaction.':'No additional dice after the roll.');
 }
 if(guard)return s;
 const die=[4,6,8,10,12,0][p.base];
 if(die)s+=metrics(['Ordinary',p.qty+'d'+die+sign(p.flat)],['Critical',(2*p.qty+bonus)+'d'+die+sign(p.flat)]);
 else s+=box('No extra Focus dice','Double applicable attack dice normally.');
 if(p.way===3)s+=box('One ally receives the seam','The ally gets an ordinary critical on the next eligible hit. No inherited Focus dice or independent Flash from the seam.');
 if(crit)s+=box(p.sparks&&lv>=18?'Automatic Flash · Restore up to '+pb+' CE':'Critical · One confirmation if eligible','Apply defenses after totaling the hit. No second critical on a match.');
 return s;
});
scenario('e026','Load the second hit · L18',18,5,{roll:'4, 7',used:true});
}
if(current==='e029'){
tool('e029',[S('mode','Performance',['Zone · Reach','Zone · Accent','Bless','Moving Shrine · Reach','Moving Shrine · Accent','Hallowed · Accent']),N('feet','Ally distance (ft)',20,0,9999),N('cha','Hostile CHA total',15,-50,200),N('qty','Base dice',10,1,100),S('die','Die',['d4','d6','d8','d10','d12'],2),N('rolled','Actual base roll',44),N('other','Other damage',0,-100,9999),C('guest','Named guest or Bless target',true),C('first','First eligible hit and chosen guest',true),C('relay','Within 30 ft of paid relay'),C('it','Guest is the relay'),C('anti','Target protected from sure-hit')],p=>{
 const d=p.mode===5,b=p.mode===2,moving=p.mode===3||p.mode===4,accent=[1,4,5].includes(p.mode),rad=d?dist:30;
 if(d&&lv<18)return lock(18,'Hallowed Zone');if(b&&lv<3)return lock(3,'Bless');if(moving&&lv<6)return lock(6,'Shrine');
 if(!b&&lv<3&&(p.relay||p.it))return lock(3,'Relay');
 const inside=p.feet<=rad,eligible=p.guest&&(b||!p.it),full=inside&&eligible&&!b,adv=eligible&&(b||inside||!accent&&p.feet<=45||p.relay&&!d),max=full&&lv>=11&&p.first,arena=full&&lv>=6?Math.max(0,m):0,add=accent&&full&&p.first?pb:0;
 const sides=4+p.die*2,cost=(d?fee:b?3:moving?10:1)+(!b&&(p.relay||p.it)?3:0);
 if(d&&(p.it||p.relay))return warn('This preview keeps the relay separate','Clear both relay options to preview the enclosed Domain.');
 if(b&&p.feet>60)return warn('Outside initial Bless range','Begin within 60 ft. You can then separate on the same plane.');
 if(!max&&(p.rolled<p.qty||p.rolled>p.qty*sides))return warn('Check the base total','Enter a roll between '+p.qty+' and '+(p.qty*sides)+'.');
 const total=(max?p.qty*sides:p.rolled)+p.other+arena+add;
 return pay(cost)+(cost>ce?'':metrics(['Advantage',adv?'Yes':'No'],['Arena',sign(arena)],['Accent',sign(add)],['Maximized',max?'Base only':'No'],['Damage',Math.max(0,total)],['Radius',b?'Mobile':rad+' ft'])+box('Guest check',b?'One willing target. No Zone effects.':full?'Inside true area. Assumes a CE hit on the guest’s own turn.':'No damage benefits. Reach and Relay extend only advantage.'))+
 (!b&&lv>=6&&!d?box('Boundary · CHA '+p.cha+' vs '+dc,p.cha>=dc?'Cross freely this turn.':'Hold at edge. No retries this turn.'):d?box('Continuous law',full&&!p.anti?'One qualifying guarantee may be used on that ally’s turn. No automatic critical.':'No guarantee on this target. Roll normally.'):'');
});
scenario('e029','Load a perfect opening · L11',11,5,{mode:1});
}
if(current==='e030'){
const massDice=['1','1d4','1d6','1d8','1d10','1d12','2d8'];
tool('e030',[S('die','Starting strike',massDice,2),N('ability','Physical modifier',4,-10,50),N('buy','Initial mass',9,1,100),N('used','Spent before this',0,0,100),N('round','Round of purchase = 1',1,1,100),S('move','Extension',['Keep mass','Throw · 1','Intercept · 2','Garuda · 3'],3),N('hit','Incoming attack',22),N('roll','Intercept dice total',9,2,16)],p=>{
 const max=Math.max(0,m)*(lv>=11?4:lv>=6?2:1),dur=Math.max(1,m*(lv>=3?2:1)),start=p.buy-p.used,end=start-p.move,unlock=[1,3,6,11][p.move];
 const diceAt=x=>massDice[Math.min(6,p.die+Math.floor(x/2))],hit=x=>diceAt(x)+sign(x+p.ability);
 let s=metrics(['Cap',max],['Duration',dur+' rounds']);
 if(p.buy>max)return s+warn('Over the purchase cap','Buy up to '+max+' mass at this level.');
 if(unlock>lv)return s+lock(unlock,['','Throw','Intercept','Garuda'][p.move]);
 if(p.round>dur)return s+box('Purchase expired','You can buy again now.');if(end<0)return s+warn('Insufficient remaining mass','The timer stays locked. No early top-up.');
 s+=pay(p.buy);if(p.buy>ce)return s;
 s+=metrics(['Before',hit(start)],['After',hit(end)],['Mass left',end],['Locked incl. now',dur-p.round+1+' rounds']);
 if(p.move===1)s+=box('Replace one attack · STR vs '+dc,'Throw up to 15 ft on failure. Check any remaining grapple after payment.');
 if(p.move===2)s+=box('Reaction · Reduce by '+(p.roll+pb),Math.max(0,p.hit-p.roll-pb)+' damage remains before other defenses.');
 if(p.move===3){const a=diceAt(end),double=a==='1'?'2':String(Number(a[0])*2)+a.slice(1);s+=box('First leg · '+double+sign(p.ability+end),'40 ft. On hit, bank at another creature within 20 ft for '+a+sign(p.ability)+'. A miss ends the sequence.')}
 return s+box('Next unarmed critical',end===0?'No Impact.':(end>=2?'Cone even on success. ':'')+'CON failure knocks prone'+(end>=4?' and sets speed to zero.':end>=3?' and halves speed.':'.'));
});
scenario('e030','Load the ricochet · L11',11,4);
}
if(current==='e032'){
tool('e032',[S('mode','Application',['Extinguishment','Area Ladder','Object Ladder','Enhanced Ladder','Sword of Michael','Choir event']),N('save','CHA total',12,-50,150),N('second','Second total if disadvantaged',10,-50,150),C('curse','Initial Ladder disadvantage'),N('damage','Rolled radiant total',19,0,9999),N('end','End save total',18,-50,150),S('offer','Response on a failure',['Surrender a qualifying effect','Use an action to retry','Ordinary actions only']),N('retry','Action save total',12,-50,150),N('attack','CE attack total',21,-50,150),N('ac','Object DC or AC',15,0,150),C('protected','Protected from Choir guarantee'),C('out','Output unlocked and score 20')],p=>{
 const k=p.mode,l=[1,11,11,13,11,18][k],area=k===1||k===3,event=k===5,roll=area&&p.curse?Math.min(p.save,p.second):p.save,price=[1,10,6,20,15,fee][k];
 if(lv<l)return lock(l,'This application');if(k===3&&!p.out)return warn('Enhanced Ladder needs Maximum Output and CE score 20.');
 const n=k===0?(lv>=6?5:2):event?8+dice:10,die=event?10:12;
 let s=pay(price);if(price>ce)return s;
 if(k===2)return s+box(p.attack>=p.ac?'Object hit':'Miss · No refund',p.attack>=p.ac?'Ordinary destruction, special suppression or a 5-ft Domain patch only.':'No object effect.');
 if(k===4&&p.attack<p.ac)return s+box('Sword missed','No damage or suppression.');
 const success=k!==4&&(!event||p.protected)&&roll>=(event?ddc:dc);
 if(p.damage<n||p.damage>n*die)return s+warn('Check '+n+'d'+die,'Use an ordinary total between '+n+' and '+(n*die)+'.');
 s+=metrics(['Dice',n+'d'+die],['Radiant',success?Math.floor(p.damage/2):p.damage],['Radius',area?(k===3?30:10)+' ft':event?dist+' ft':'Single'],['Initial test',k===4?'Hit':event&&!p.protected?'Automatic':roll+' vs '+(event?ddc:dc)]);
 if(success)return s+box('Success · No suppression','Apply radiant defenses to the halved total.');
 if(event)return s+box('Choir · Until next count 20','No item suppression, surrender or action save. Price shown is for opening. The pulse itself costs no extra CE.');
 let active=p.offer===1&&p.retry>=dc;
 return s+box(lv>=6?'Technique and item suppression':'Technique suppression',p.offer===0?'End the investment before damage. Choose one basic application. Its own price remains due.':active?'Action save ends suppression immediately.':'No basic exception. A normal end save remains.')+(active?'':box(p.end>=dc?'End save succeeds':'End save fails',p.end>=dc?'Recovery now. No refund of lost effects.':'Continue until recovery or expiry after '+(k===0?'one minute.':'two minutes.')));
});
scenario('e032','Load enhanced Ladder · L13',13,5,{mode:3,curse:true,out:true,damage:64});
}
if(current==='e033'){
let seals=[null,null],sealHistory=[];
const nowWar=()=>num('sealDay')*1440+num('sealHour')*60+num('sealMinute'),blocked=i=>seals[i]!==null&&nowWar()>=seals[i]&&nowWar()<seals[i]+10080,forms=['Unblockable Blows','Energy Blast','Defensive Form'];
function stamp(t){return 'Day '+Math.floor(t/1440)+' · '+String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
tool('e033',[N('hp','HP before I',70,1,99999),S('a','Core II',forms,0),S('b','Core III',forms,1),S('move','Test',['Insurance','Energy Blast','Defensive Form','Unblockable Blows','Rule of Three']),N('pay','Variable X',3,1,30),N('amount','Damage before Blows',20),S('def','Enemy defense',['Ordinary','Resistance','Immunity','Already vulnerable']),C('react','Reaction available',true),C('dead','Killed outright'),C('domain','Already in Rule of Three'),S('lead','Lead core',['I · Keeper','II · Hunter','III · Lookout']),C('guard','Target has sure-hit protection')],p=>{
 for(const input of ['lead','guard'])$('e033-'+input).closest('label').hidden=p.move!==4;
 const hp=p.hp+lv,dupe=lv>=6&&p.a===p.b,ready=[lv>=3&&!blocked(0),lv>=6&&!blocked(1)],active=[p.a,p.b].filter((_,i)=>ready[i]);
 for(const [i,k]of ['e033-a','e033-b'].entries())$(k).disabled=lv<(i?6:3)||blocked(i);
 let s=metrics(['Max HP',hp],['First Core',sign(lv)],['Trained & ready',active.length],['At 0 HP',lv>=11&&p.react&&!p.dead&&active.length&&!dupe?Math.floor(hp/2)+' HP':'No rescue']);
 if(dupe)return s+warn('Choose two distinct forms');
 if(p.domain&&lv<18)return s+lock(18,'Rule of Three');
 if(!p.move)return s+(lv<11?lock(11,'Insurance'):active.length&&p.react&&!p.dead?box('Return to '+Math.floor(hp/2)+' HP','Spend the reaction and seal one of these in the calendar · '+active.map(i=>forms[i]).join(' or ')+'.'):warn('No Insurance','Check the reaction, lethal damage and seals.'));
 if(p.move===4){
  if(lv<18)return s+lock(18,'Domain');
  if(p.lead&&!ready[p.lead-1])return s+warn('That core is sealed. Choose another lead.');
  const price=p.domain?0:fee;
  if(price>ce)return s+pay(price);
  const rider=['Reduce the first damage dealt to your side by '+(2*pb)+'.','Pull up to 15 feet and halve speed.','Know the target’s position and deny reactions.'][p.lead];
  return s+pay(price)+box('Three voices · Count 20 · '+(2*(active.length+1)+dice)+'d8 force',
   (p.guard?'CON DC '+ddc+' for half damage and no rider. ':'One exposed enemy. No initial save. ')+rider+' Keep normal costs for forms.');
 }
 if(!active.includes([0,1,2,0][p.move]))return s+warn('Unavailable form','Choose a trained and unsealed option.');
 if(p.move!==3&&p.pay>pb)return s+warn('X is limited to '+pb);
 if(p.move===3)return s+pay(1)+(ce?box('Adjusted hit · '+Math.floor(p.amount*[2,1,.5,2][p.def]),'One defense step. No second vulnerability. Assume no Flash.'):'');
 return s+pay(p.pay)+(p.pay>ce?'':p.move===1?box('One attack · '+(p.pay+(p.domain?dice:0))+'d6 force',(p.domain?180:120)+' ft. A miss still spends the price.'):box(5*p.pay+' temporary HP','The ward never stacks. Fortress uses only what remains.'));
});
function drawSeals(){
 const n=nowWar();
 put('sealView',metrics(...seals.map((s,i)=>['Core '+(i?'III':'II'),s===null?'Unsealed':n<s?'Before seal':blocked(i)?'Returns '+stamp(s+10080):'Restored '+stamp(s+10080)])));
 $('sealUndo').disabled=!sealHistory.length;
 for(let i=0;i<2;i++)$('seal'+(i+2)).disabled=lv<11||blocked(i)||!$('e033-react').checked||$('e033-dead').checked||$('e033-a').value===$('e033-b').value;
 configs.e033()
}
for(let i=0;i<2;i++)on('seal'+(i+2),()=>{
 sealHistory.push(seals.slice());seals[i]=nowWar();$('e033-react').checked=false;drawSeals();tell('seal','Reaction spent. Restore the reaction in the calculator at the next turn start.');
});
on('sealNext',()=>{$('sealDay').value=Math.min(100000,num('sealDay')+1);$('e033-react').checked=true;drawSeals()});
on('sealUndo',()=>{if(sealHistory.length)seals=sealHistory.pop();$('e033-react').checked=true;drawSeals();tell('seal','Last seal undone.')});
on('sealClear',()=>{sealHistory.push(seals.slice());seals=[null,null];$('e033-react').checked=true;drawSeals();tell('seal','Calendar cleared.')});
panel('e033',drawSeals);
$('tool-e033').addEventListener('change',drawSeals);
$('tool-e033').querySelector('.reset').addEventListener('click',drawSeals);
scenario('e033','Load Keeper or Insurance · L11',11,4);
}
if(current==='e042'){
const prayerDie=()=>6+2*steps(lv,6,11,20),reach=()=>[60,120,300,600][steps(lv,6,11,20)];
tool('e042',[S('kind','Sequence',['Ordinary attack Palm','First Hand','Third Hand','Endless Litany','Lotus Prison feat','Guarding','Open Temple','Zero Hand']),C('inside','Temple active before this turn'),C('opening','Start of own turn · Prayer Outside Time'),C('temple','Extra ordinary Temple Palm'),C('fast','Follow Attack action with Faster Than Sound'),N('hits','Sequence hits',1,0,12)],p=>{
 const j=p.kind,l=[1,1,3,11,3,1,18,18][j],die=prayerDie(),d=p.inside?dice:0;
 if(lv<l)return lock(l,'Chosen sequence');if(p.inside&&lv<18)return lock(18,'Temple');
 if(p.opening&&lv<20)return lock(20,'Outside Time');
 if(p.temple&&!p.inside&&j!==6)return warn('Temple needed for the extra Palm');
 if(p.fast&&(lv<6||j>1))return warn('Requires level 6 and an Attack action containing a Palm');
 if(j===6&&p.opening&&rf<200)return warn('The opening consumes your full turn','Skip the start-of-turn Palm or use a faster expansion.');
 if(j===6&&p.inside)return warn('Temple already open');
 if(j===5&&(p.opening||p.temple))return warn('Price a reaction separately','Extra Palms belong to your own turn.');
 if(j===7&&(p.opening||p.temple))return warn('Reserve the full turn for Zero Hand','This worksheet uses a fresh turn with no other Palms for the Maximum.');
 let s=metrics(['Die','d'+die],['Reach',(p.inside?Math.floor(reach()*1.5):reach())+' ft'],['CE attack',sign(pb+m)],['Reactions',lv>=18?pb:1]);
 if(j===7){
  if(ce<15)return s+warn('Need at least 15 CE','Current reserve · '+ce);
  let n=ce+2*pb+d;
  return s+pay(ce)+box(n+'d12 '+sign(m)+' · DEX vs '+(p.inside?ddc:dc),'Mean '+fmt(6.5*n+m)+' before saves. Unattended structures and barriers take '+(12*n+m)+'. 0 CE and two exhaustion. No critical or Flash.');
 }
 const cost=[1,2,3,pb,4,1,fee][j]+Number(p.opening)+Number(p.temple)+Number(p.fast);s+=pay(cost);if(cost>ce)return s;
 if(j===6)s+=box('Next event · '+(2*pb+dice)+'d'+die+sign(m),'Restraining hands · AC '+ddc+' and '+5*pb+' HP each. Protected STR vs '+ddc+' for half and no grasp on success.');
 else if(j===5)s+=box('Reduce by 1d'+die+sign(m),lv>=18?'May move a willing beneficiary 10 ft.':'No extra movement yet.');
 else{
  const count=[1,1,2,2*pb,3][j],n=[1,2,1,2,2][j]+d,h=Math.min(count,p.hits),flat=h>0&&[0,1,4].includes(j)?m:0;
  s+=box(count+' attack'+(count===1?'':'s')+' · '+h+' hits priced',h+' × '+n+'d'+die+' '+sign(flat)+' in all. Mean '+fmt(h*n*(die+1)/2+flat)+' without criticals. '+(j===0?'Assumes Open. Use the grid for other intentions.':j===3?'Each hit moves 5 ft. Check a potential Flash on each qualifying roll.':j===2&&h===2||j===4&&h>=2?'Restrained.':''));
  if(count<p.hits)s+=warn('Hits capped at '+count);
 }
 const bonus=Number(p.opening)+Number(p.temple)+Number(p.fast);
 return s+(bonus?box(bonus+' extra Palm'+(bonus===1?'':'s')+' paid','Resolve separately using the matrix. Extras are excluded from the sequence mean.'):'');
});
scenario('e042','Load Final Gratitude · L20',20,5,{kind:7,inside:true},1,15);
const vectors=['Zenith','Nadir','Forward','Return','Left','Right','Forward-Left','Forward-Right','Return-Left','Return-Right'],ints=['Open','Focused','Driving','Guarding','Pressing','Grasping','Piercing','Sweeping','Crossing','Merciful'],codes=['OPN','FOC','DRV','GRD','PRS','GRP','PRC','SWP','CRS','MRC'];
let line=43,answers=[];
put('hands',table(['Vector',...codes],vectors.map((v,i)=>['<b>'+v+'</b>',...ints.map((name,j)=>{const k=10*i+j+1;return '<button data-hand="'+k+'" class="'+([43,73].includes(k)?'rehearsed':'')+'" aria-label="'+k+' '+v+' '+name+'" title="'+v+' · '+name+'">'+String(k).padStart(2,'0')+'</button>'})])));
say('keyHands',codes.map((c,i)=>c+' '+ints[i]).join(' · '));
ints.forEach((x,i)=>$('lineMix').add(new Option(x,String(i))));
function drawMatrix(){
 const v=Math.floor((line-1)/10),i=(line-1)%10,other=val('lineMix'),mixed=other!=='',arr=[i,...(mixed?[+other]:[])],uses=k=>arr.includes(k);
 all('[data-hand]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.hand===line)));
 const sanctuary=$('lineTemple').selectedIndex===1,protect=uses(3)||uses(9),die=prayerDie(),bonus=sanctuary?dice:0,dcNow=sanctuary?ddc:dc;
 say('handStamp',line+' · '+vectors[v]+' × '+arr.map(t=>ints[t]).join(' + '));
 const length=Math.max(uses(0)?10:0,uses(2)?30:0,uses(9)?20:0,uses(3)&&lv>=18?10:0),open=num('linePath'),move=Math.min(length,open),blocked=Math.min(pb,Math.floor((length-move)/10));
 const theta=[180,0,0,180,270,90,-45,45,-135,135][v],color='var(--ink)',end=100-move*2.5;
 put('lineMap','<svg role="img" aria-label="'+vectors[v]+' · '+move+' feet traveled" viewBox="0 0 210 220"><g fill="none" stroke="var(--rule)">'+[12.5,25,37.5,50,62.5,75,87.5].map(r=>'<circle cx="105" cy="100" r="'+r+'"/>').join('')+'<path d="M105 10V190M15 100H195"/></g><g stroke="'+color+'" transform="rotate('+theta+' 105 100)" stroke-width="3"><circle cx="105" cy="100" r="5" fill="'+color+'"/><path d="M105 100V'+(100-(length||26)*2.5)+'" stroke-dasharray="3 4" opacity=".38"/>'+(move?'<path d="M105 100V'+end+'m-5 6 5-6 5 6" fill="none"/>':'')+(length>open?'<path d="M84 '+(end-4)+'h42" stroke="var(--warm)" stroke-width="5"/>':'')+'</g><text x="105" y="211" text-anchor="middle" font-size="11" fill="currentColor">'+(v<2?'Side view':'Top view')+' · '+(length?move+' / '+length+' ft':vectors[v])+'</text></svg>');
 if(mixed&&(lv<11||i===+other))return put('lineOutput',lv<11?lock(11,'The Hundredth Name'):warn('Choose two distinct intentions.'));
 if(sanctuary&&lv<18)return put('lineOutput',lock(18,'Temple'));
 const price=mixed?2:1,attack=uses(7)?'DEX save vs '+dcNow:uses(8)?'Two separate attacks':'One ranged CE attack '+sign(pb+m),effect=protect?[]:[(1+Number(uses(1))+bonus)+'d'+die+sign(m)+' force or radiant'+(uses(8)?' • modifier once across both':'')];
 if(protect){
  if(uses(3))effect.push('Reaction to reduce by 1d'+die+sign(m)+'.');
  effect.push('No hostile damage. Move a willing creature only.');
  if(uses(5))effect.push('A willing creature may accept the grip until your next turn.');
 }else{
  if(uses(4))effect.push('Prone. Against a surface, speed 0 while pinned until your next turn starts.');
  if(uses(5))effect.push('Grapple until your next turn starts. Escape action vs '+dcNow+'.');
  if(uses(6))effect.push('Maximize Prayer Dice against objects and structures.');
  if(uses(7))effect.push('15-ft cone or 30 × 5 ft line before Domain scaling. Half on success. Apply riders only on failure.'+(uses(8)?' Select two targets in the shape.':''));
  if(uses(8)&&!uses(7))effect.push('Two creatures within 15 ft of each other. Resolve the path for each.');
 }
 const title=protect?(uses(3)?'Guard a willing creature':'Move a willing creature'):attack;
 put('lineOutput',pay(price)+box(title,effect.join(' '))+(length?box(vectors[v]+' · '+move+' ft',protect?'Stop safely.':blocked?'Blocked for '+(length-move)+' ft. Add '+blocked+'d6 bludgeoning. No Flash on this damage.':'No full 10 ft of blocked movement.'):box('No forced travel',uses(7)?'Orient the area along this vector.':'The approach determines the side of contact.'))+(mixed?box('Permanent choice · Preview','Choose one named pair when taking the feat. This selector tests alternatives.'):'' ));
}
$('hands').onclick=e=>{if(e.target.dataset.hand){line=+e.target.dataset.hand;drawMatrix()}};
for(let id of ['43','73','03'])on('line'+id,()=>{line=+id;$('lineMix').value='';$('linePath').value=line===43?10:line===73?30:0;drawMatrix()});
function drawReacts(){
 const spent=answers.reduce((n,r)=>n+r.cost,0),limit=lv>=18?pb:1;
 say('reactCount',answers.length+' / '+limit+' · '+spent+' CE spent');
 put('reactLog',answers.length?table(['Acting turn','Reaction','CE'],answers.map(a=>[a.turn,a.name,a.cost])):'');
 $('undoReact').disabled=!answers.length;
 if(answers.length>limit||spent>ce)tell('reaction','Profile changed. Reset this record or undo incompatible entries.',true);
}
on('takeReact',()=>{
 let k=$('reactType').selectedIndex,turn=num('turnHand'),cost=[1,2,3,0][k],spent=answers.reduce((n,a)=>n+a.cost,0);
 let bad=k!==3&&k!==0&&lv<3?'Interrupt requires level 3.':answers.length>=(lv>=18?pb:1)?'All reactions spent.':k===3&&answers.length?'Only the first reaction is unrestricted.':k!==3&&answers.some(a=>a.k!==3&&a.turn===turn)?'Already answered on this creature’s turn.':cost+spent>ce?'Insufficient CE.':'';
 if(bad)return tell('reaction',bad,true);
 answers.push({turn,cost,k,name:['Guarding','Interrupt','Interrupt with First','Other'][k]});drawReacts();tell('reaction','Recorded. '+(ce-spent-cost)+' CE left before unrelated costs.');
});
on('nextReact',()=>{$('turnHand').value=Math.min(9999,num('turnHand')+1);tell('reaction','New acting turn. Same reaction budget.')});
on('undoReact',()=>{answers.pop();drawReacts();tell('reaction','Last reaction removed.')});
on('clearReact',()=>{answers=[];$('turnHand').value=1;drawReacts();tell('reaction','New budget. Update the shared CE override for actual spending.')});
panel('e042',()=>{drawMatrix();drawReacts()});
}
function download(name,value){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function recalculate(){globals();Object.values(configs).forEach(fn=>fn())}
function render(){window.ritualRefresh()}
window.addEventListener('ritual-profile',recalculate);
recalculate();
})();
