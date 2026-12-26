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
const diePool=(n,s,flat=0)=>n+'d'+s+(flat?sign(flat):''), avg=(n,s,flat=0)=>fmt(n*(s+1)/2+flat),dmg=(n,s,flat=0)=>diePool(n,s,flat)+' · '+avg(n,s,flat)+' mean';
const session17=new Map();
function sheet(id,h,defs,view,actions){
 if(!$('desk-'+id))return;
 const root=$('desk-'+id).querySelector('.manual17'),prefix=id+'w-',ctl=k=>$(prefix+k);
 root.innerHTML='<p>'+h+'</p><div class="subform">'+defs.map(([k,name,t,v,a,b])=>'<label>'+name+(t==='s'?'<select id="'+prefix+k+'">'+a.map((s,j)=>'<option value="'+j+'">'+s+'</option>').join('')+'</select>':t==='n'?'<input type="number" id="'+prefix+k+'" min="'+a+'" max="'+b+'" value="'+v+'">':t==='c'?'<input type="checkbox" id="'+prefix+k+'">':'<input type="text" maxlength="280" placeholder="'+safe(a)+'" id="'+prefix+k+'">')+'</label>').join('')+'</div><div class="buttons"></div><div class="sheetresult" role="status"></div><div class="status" role="status"></div><div class="sheetlog"></div>';
 const result=root.querySelector('.sheetresult'),status=root.querySelector('.status'),log=root.querySelector('.sheetlog'),buttons=root.querySelector('.buttons');
 let history=[];
 function read(){return Object.fromEntries(defs.map(([k,name,t])=>[k,t==='n'?num(prefix+k):t==='c'?ctl(k).checked:t==='s'?+ctl(k).value:val(prefix+k)]))}
 function assign(o){for(let [k,v]of Object.entries(o)){if(ctl(k).type==='checkbox')ctl(k).checked=v;else ctl(k).value=v}}
 function draw(){result.innerHTML=view(read());log.innerHTML=history.length?'<ol>'+history.slice(-5).map(v=>'<li>'+safe(v.text)+'</li>').join('')+'</ol>':''}
 function msg(t,bad=false){status.textContent=t;status.classList.toggle('invalid',bad)}
 function add(t,fn){let b=document.createElement('button');b.textContent=t;b.onclick=fn;buttons.append(b)}
 for(const [t,fn] of Object.entries(actions))add(t,()=>{
  let before=read(),response=fn(copy(before));
  if(typeof response==='string')return msg(response,true);
  let [change,line]=response;history.push({before,text:line});assign(change);msg('Recorded · '+history.length);draw();
 });
 add('Undo',()=>{if(history.length)assign(history.pop().before);msg('Restored previous entry.');draw()});
 const reset=()=>assign(Object.fromEntries(defs.map(([k,n,t,v])=>[k,v])));
 add('Reset sheet',()=>{history.push({before:read(),text:'Reset sheet'});reset();msg('Starting values restored. Undo is available.');draw()});
 add('Save record',()=>download('Ritual-18-'+id+'.txt',$(id).querySelector('h2').textContent+' · '+$('statbrief').textContent+'\n'+defs.map(([k,n,t,v,a])=>n+' · '+(t==='s'?a[read()[k]]:read()[k])).join('\n')+'\n'+result.innerText+'\n\n'+history.map(e=>e.text).join('\n')));
 function clean(x){
  if(!x||typeof x!=='object')throw Error();
  return Object.fromEntries(defs.map(([k,name,t,v,a,b])=>{
   let u=x[k];
   if(!(t==='n'?Number.isInteger(u)&&u>=a&&u<=b:t==='s'?Number.isInteger(u)&&u>=0&&u<a.length:t==='c'?typeof u==='boolean':typeof u==='string'&&u.length<=280))throw Error();
   return [k,u]
  }));
 }
 session17.set(id,{
  save:()=>({state:read(),history}),
  validate:s=>{
   let state=clean(s.state),entries=s.history.map(e=>{if(typeof e.text!=='string'||e.text.length>5000)throw Error();return {before:clean(e.before),text:e.text}});
   return ()=>{history=entries;assign(state);msg('Session restored · '+history.length+' entries.');draw()}
  }
 });
 let link=document.createElement('a');link.href='#checkpoint17';link.textContent='Save or load session';buttons.append(link);
 reset();root.addEventListener('input',()=>{msg('');draw()});root.addEventListener('change',draw);configs[prefix]=draw;
}
const bars17=(labels,values)=>strip('Expected damage',labels,values);
function pathBoard(coords,pieces,description){
 const scale=24,map=([x,y])=>[26+x*scale,218-y*scale];
 let g='<svg viewBox="0 0 244 244" role="img" aria-label="'+safe(description)+'"><rect width="244" height="244" rx="8" fill="var(--bg)"/><g stroke="var(--rule)">'+Array.from({length:10},(_,i)=>'<path d="M14 '+(14+24*i)+'h216 M'+(14+24*i)+' 14v216"/>').join('')+'</g>';
 g+='<polyline fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="5 3" points="'+coords.map(pt=>map(pt).join(',')).join(' ')+'"/>';
 return g+pieces.map(([x,y,label,c])=>{let [a,b]=map([x,y]);return '<g transform="translate('+a+' '+b+')"><rect x="-10" y="-10" width="20" height="20" rx="'+(label==='X'?1:10)+'" fill="var(--paper)" stroke="var(--'+c+')" stroke-width="2"/><text text-anchor="middle" y="4">'+safe(label)+'</text></g>'}).join('')+'</svg>'
}
const sunLimit=()=>lv>=20?15:10;
const sunNames=['Solar Body','Catch','Heat Vision','Solar Flight','Super Breath','Man of Steel','Solar Flare','Shoulder the Sky','Sun-Dipped','Maximum · World of Cardboard','Last Son survival'];
function solar(p,k){
 let rank=[1,1,3,6,6,11,13,15,18,18,20][k],cost=[1,1,1,1,2,1,5,1,8,10,2][k],q=[1,1,1,1,0,1,p.stock,2,5,p.n,0][k],free=Number(lv>=20&&p.sun&&!p.used&&q>0&&k!==6);
 let error=lv<rank?'Requires level '+rank:p.stock>sunLimit()?'Stock exceeds capacity':p.off&&k!==10?'Dormant until real recovery':p.kr&&q?'Kryptonite blocks spending':k===6&&q<5?'Flare requires five stored':q>sunLimit()||p.stock<q-free?'Insufficient Charge':p.cash<cost?'Insufficient CE':'';
 return {cost,q,free,error,left:p.stock-q+free};
}
const sunFields=()=>[S('k','Move',sunNames,1),N('stock','Stored Charge',5,0,15),N('n','Maximum points',3,1,15),C('sun','Direct yellow sun'),C('used','Sun point used'),C('kr','Kryptonite'),C('off','Dormant')];
tool('e124',sunFields(),p=>{
 let {cost,q,free,error,left}=solar({...p,cash:ce},p.k);
 if(error)return warn(error);
 return pay(cost)+metrics(['From stock',q-free],['Sunlight',free],['Charge left',left],['Cap',sunLimit()])+box(['Unarmed d10','Both hands occupied','3d10 fire or radiant','60-ft flight','30-ft push or 3d8 cold','Halve one hit',dmg(q*2,10)+' radiant','+2d10 on unarmed hits','+3d10 on attack hits',dmg(q*2,12)+' force','Stay at 1 HP'][p.k],p.k===6?'End flight and enter dormancy.':p.k===1?'Secure the load before the end of your next turn.':p.k===9?'For the punch, add the unarmed hit separately.':'Check action and Focus on the card.');
});
scenario('e124','Load the last ray · L20',20,5,{k:8,stock:4,sun:true},1,11);
sheet('e124','Choose a move and debit its full price. Sun status refers to direct yellow light. Resolve movement, saves, action limits and the once-daily survival separately.',[...sunFields(),N('cash','CE on sheet',9,0,9999),C('hold','Holding a load')],p=>metrics(['Charge',p.stock+' / '+sunLimit()],['CE',p.cash],['Body',p.off?'Dormant':p.hold?'Braced':'Ready']),{
 'Pay move':p=>{let {cost,q,free,error,left}=solar(p,p.k);return error||(p.hold&&p.k===1?'Already holding a load.':[{cash:p.cash-cost,stock:left,used:p.used||!!free,off:p.off||p.k===6,hold:p.k!==6&&(p.hold||p.k===1)},sunNames[p.k]+' · '+cost+' CE and '+(q-free)+' stored.'])},
 'Secure load':p=>p.hold?[{hold:false},'One action or an allied support frees both hands.']:'No load.',
 'Recover one':p=>!p.sun||p.stock>=sunLimit()?'Check direct sun and available room.':[{stock:p.stock+1,off:false,used:false},'Complete one dedicated minute.'],
 'Red sun':p=>[{stock:Math.max(0,p.stock-1),sun:false,used:false},'One red-sun turn.'],
 'New round':()=>[{used:false},'Refresh the direct sunlight allowance.'],
 'Sunny dawn':()=>[{stock:lv>=20?10:5,off:false,used:false,cash:cap,hold:false},'Ordinary sunlight after a long rest.']
});
const domCap=()=>lv>=20?15:10;
tool('e128',[N('d','Dominion',3,0,15),S('out','Ending',['Ordinary hit','Final miss','Order accepted','Critical','Force normal hit at 20']),C('bend','Bend around cover'),C('adv','Buy advantage'),C('ret','Paid retarget'),C('drop','Beam drops target'),C('boss','Declared major foe'),C('old','Submission used'),C('witness','Witness and legal terms',true)],p=>{
 let accept=p.out===2,miss=p.out===1,k=Number(p.bend&&lv<6)+2*p.adv+Number(p.ret)+3*(p.out===4);
 if(p.d>domCap())return warn('Above Dominion cap');
 if(accept&&(k||p.ret||p.old||!p.witness||p.drop))return warn('Offer before any other spend','Requires a real witness, fresh submission and no later hit.');
 if(!accept&&p.bend&&p.ret&&lv<6)return warn('Only one paid beam trick');
 if(p.adv&&lv<6||p.out===4&&lv<20)return warn('Option locked');
 if(miss&&p.drop)return warn('A miss cannot defeat');
 if(k>p.d)return warn('Need '+k+' Dominion before rewards');
 if(ce<2)return pay(2);
 let gain=accept?2:Number(p.out===3||p.drop)+Number(p.drop&&p.boss);
 return pay(2)+metrics(['Spent',k],['Earned',gain],['After',Math.min(domCap(),p.d-k+gain)] )+box(accept?'Concession · extinguish the beam':miss?'No damage':dmg((lv===20?4:3)*(p.out===3?2:1),10),accept?'No redirect or bank. Mark this target.':miss?'A feat may bank the final miss.':'Before defenses or Flash. One Beam payout at most.');
});
scenario('e128','Load the retarget · L6',6,4,{out:3,adv:true,ret:true,drop:true,boss:true});
function credit(p,n,extra,title){return [{...extra,d:Math.min(domCap(),p.d+n)},title+' · '+(Math.min(domCap(),p.d+n)-p.d)+' gained.']}
function subject(p,n,tag){
 let key=keyOf(p.foe),names=p.names.split('/').map(keyOf).filter(Boolean);
 if(!key||key.includes('/')||names.includes(key))return 'Enter a fresh hostile name without a slash.';
 names.push(key);let next=names.join('/');
 if(next.length>275)return 'Roster full. Save the record before changing scenes.';
 return credit(p,n,{names:next,foe:''},p.foe+' · '+tag);
}
sheet('e128','Record submission once per named enemy. Use Defiance only on an actual failed save. Enter Victory and the Beam trigger once per eligible event. Debit Dominion before earnings.',[N('d','Dominion',0,0,15),T('foe','New hostile','Captain'),T('names','Already paid · separate with /','Captain / guard'),C('paid','Defiance this round'),S('order','Concession',['Kneel','Disarm','Yield ground']),N('bill','Spend',1,1,10)],p=>metrics(['Current',p.d+' / '+domCap()],['Defiance',p.paid?'Used':'Open'],['Erasure',lv>=18&&p.d>=10?'Check 12 CE':'Unavailable']),{
 'Accept terms':p=>subject(p,2,['Kneel','Disarm','Yield ground'][p.order]),
 'Other kneel':p=>subject(p,1,'Submission'),
 'Failed save':p=>p.paid?'Already paid this round.':credit(p,1,{paid:true},'Defiance'),
 'Beam trigger':p=>credit(p,1,{},'Critical or finish'),
 'Major victory':p=>credit(p,1,{},'Major foe'),
 'Spend':p=>p.bill>p.d?'Insufficient Dominion.':[{d:p.d-p.bill},'Spent '+p.bill+'.'],
 'Next round':()=>[{paid:false},'New round.'],
 'New encounter':()=>[{paid:false,names:'',foe:''},'Clear submissions, keep Dominion.'],
 'Long rest':()=>[{paid:false,names:'',foe:'',d:0},'Dominion reset.']
});
const waters=['Dry','Wading or heavy rain','Inside declared shore','Trench flood','Wake flood'];
tool('e537',[S('site','Starting ground',waters),S('k','Move',['Shape or Lash','Manifest','Plant shore','Marine call','Shore signal','Wave or Whirlpool','Trench','Leviathan’s Wake','Stormcaller’s Wake'],1),C('weapon','Trident wielded',true),N('distance','Beasts away · ft',600,0,5280),N('speed','Swim speed',40,1,200)],p=>{
 const k=p.k,g=[1,3,3,6,6,11,18,18,3][k],b=[1,2,2,2,2,4,6,10,2][k],cut=p.site===4?2:Number(!!p.site),price=Math.max(1,b-cut);
 if(lv<g)return lock(g,'This move');
 if(p.site===2&&(p.weapon||lv<3))return warn('A planted trident cannot also be wielded');
 if([2,8].includes(k)&&!p.weapon)return warn('Wield the weapon first');
 if(k===4&&p.site!==2)return warn('Stand inside the planted shore');
 return metrics(['Printed',b+' CE'],['Water saves',b-price+' CE'],['Cube',p.weapon&&lv>=3?'15 ft':'10 ft'])+pay(price)+(price>ce?'':box(['1d8 Lash or existing water','Hold the weapon','Put the weapon down','Up to '+pb+' beasts','Up to '+pb+' ally reactions','2d10 or control','4d10 + 4d10','8d10 and flood','2d10 lightning'][k],[3,7].includes(k)?'Arrival needs '+Math.ceil(p.distance/p.speed)+' ordinary moves without Dash. '+(p.distance>10*p.speed?'Beyond ten moves.':'Check the actual route.'):'Use the original square for this price.'));
});
scenario('e537','Load a rain opening · L18',18,5,{site:1,k:7},1,30);
sheet('e537','Mark the shortest route out through the chosen edge. Each ally spends their own reaction. Use speed after penalties. Change the name and route before the next response.',[C('fixed','Trident planted',true),N('push','Incoming push · ft',20,0,300),T('ally','Ally','Courier'),N('speed','Speed · ft',30,0,200),N('path','To clear edge · ft',15,5,200),C('ready','Reaction available',true),N('done','Signal responses',0,0,6),N('cash','Sheet CE',12,0,9999),C('active','Signal paid')],p=>metrics(['Push remaining',Math.max(0,p.push-(p.fixed&&lv>=3?10:0))+' ft'],['Half move',Math.floor(p.speed/2)+' ft'],['Trident HP',5*pb],['Responses',p.done+' / '+pb])+box(p.path<=Math.floor(p.speed/2)?'Route fits':'Cannot clear in one response','Check that the path is free.'),
{
 'Signal':p=>lv<6||!p.fixed||p.cash<1||p.active?'Requires a planted shore, level 6 and 1 CE. End the previous order first.':[{active:true,cash:p.cash-1,done:0},'Signal action · 1 CE.'],
 'Move ally':p=>!p.ally||!p.active||!p.fixed||p.done>=pb||!p.ready||p.path>Math.floor(p.speed/2)?'Check name, active signal, space, allowance and reaction.':[{done:p.done+1,ready:false,ally:''},p.ally+' spent a reaction to move '+p.path+' ft.'],
 'End order':()=>[{active:false,done:0},'Signal resolved.'],
 'Uproot':()=>[{fixed:false,active:false,done:0},'The protection ends.']
});
const empathPrice=(base,bargain=false)=>Math.max(1,base-Number(lv>=18)-2*bargain);
tool('e540',[S('k','Move',['Forecast','Bolt','Projected Strike','Shared Pain','White Raven','Daughter of Trigon','Hellfire'],3),N('packet','Raw packet',27,0,9999),N('tmp','Temporary HP',6,0,999),N('hp','Current HP',40,1,9999),C('res','Empath resists'),C('boost','Buy extra Bolt die'),C('earned','Answered forecast vs source'),C('raven','White Raven active'),C('bargain','Pay Bargain price')],p=>{
 let k=p.k,g=[1,3,6,11,18,18,18][k],base=[1,2,1,2,1,10,0][k];
 if(lv<g)return lock(g,'This option');if(p.raven&&lv<18)return lock(18,'White Raven');
 if(k>=5&&(p.raven||p.bargain))return warn('Maximum excludes Bargain and replaces White Raven');
 let price=k>=5?base:empathPrice(base,p.bargain)+2*(k===1&&p.boost&&!p.earned);
 let s=pay(price);
 if(ce<price)return s;
 if(p.bargain)s+=box('Pay 1d8 unavoidable HP first','Use the HP left after the bargain. If you fall, the activation fails.');
 if(k===3){let actual=Math.floor(p.packet/(p.res?2:1)),lost=Math.max(0,Math.min(p.hp,actual-p.tmp));return s+metrics(['After defenses',actual],['Temp used',Math.min(p.tmp,actual)],['Real HP lost',lost],['Psychic back',Math.floor(lost/2)])}
 let extra=Number(p.raven)+Number(k===1&&(p.boost||p.earned));
 return s+box(['One threat · prepare a reaction','2d10 psychic','2d10 force','','Focus · +1d8','Focus · WIS DC 18','6d10 fire + 6d10 psychic'][k]+([1,2].includes(k)&&extra?' + '+extra+'d8':''),k===6?'Only in the controlled form.':'Only the selected activation is priced.');
});
scenario('e540','Load the transfer · L11',11,5,{});
const fears=['Attack','Fear or charm save','Forced movement'];
sheet('e540','Record an ally’s confirmed concern and spend the CE now. You can answer once before the next turn. Use the actual expiry only after the follow-up opportunity ends.',[T('ally','Willing ally','Scout'),T('foe','Named source','Roof archer'),S('k','Event',fears),C('ok','Confirmed'),C('step','Ally took the step'),C('bird','Raven adjacent'),C('ready','Reaction free',true),N('cash','Sheet CE',9,0,9999),S('state','Status',['No forecast','Prepared','Answer spent'])],p=>box(['Set the forecast','Await '+safe(p.foe),'Answered'][p.state],p.state===2&&lv>=3?'Your first Bolt against that source gets the extra die.':['Disadvantage on attack','Advantage on save','Subtract 15 ft'][p.k]),{
 'Prepare':p=>!p.ally||!p.foe||!p.ok||!p.cash||p.state?'Need two names, consent, 1 CE and a clear forecast.':[{state:1,cash:p.cash-1},p.ally+' fears '+p.foe+' · '+fears[p.k]+'.'],
 'Answer':p=>p.state!==1||!p.ready||!(p.step||p.bird)?'Need the exact trigger, a step or adjacent raven, and a reaction.':[{state:2,ready:false},'Reacted to '+p.foe+'.'],
 'Follow-up Bolt':p=>lv<3||p.state!==2||p.cash<empathPrice(2)?'Requires an answered forecast, level 3 and CE.':[{state:0,cash:p.cash-empathPrice(2)},'Bolt against '+p.foe+' · 2d10 + 1d8.'],
 'Expire':()=>[{state:0,ok:false,step:false,bird:false},'Opportunity ends. No refund.']
});
const flashBands=(l,z,blessed)=>{let real=20-Math.min(5,z);return{real,invite:Math.min(real,l>=18?18:19),check:Math.min(real,blessed?18:20)}};
function sparkChance(l,z,blessed,automatic,adv){
 let {invite,check}=flashBands(l,z,blessed),chance=(21-invite)/20;
 return (adv?1-(1-chance)**2:chance)*(automatic?1:(21-check)/20);
}
tool('e544',[N('face','Attack face',19,1,20),C('land','Attack hits AC',true),N('roll','Confirmation',19,1,20),N('zone','Natural count',1,0,100),N('link','Prior links',1,0,999),N('damage','Critical total',14,0,9999),C('bless','Blessed by Black Sparks'),C('max','Crimson already active'),C('auto','Other automatic Flash'),C('adv','Advantage on attack'),C('heal','Reverse in the Red')],p=>{
 if(p.max&&lv<18)return lock(18,'Crimson');
 let {real,invite,check}=flashBands(lv,p.zone,p.bless),automatic=p.max||p.auto,land=p.face===20||p.land&&p.face>1,eligible=land&&p.face>=invite,flash=eligible&&(automatic||p.roll>=check),links=p.max?10:p.link;
 let s=metrics(['Real crit',real+'+'],['Invitation',invite+'+'],['Confirm',automatic?'Automatic':check+'+'],['Flash chance',fmt(100*sparkChance(lv,p.zone,p.bless,automatic,p.adv))+'%'])+box('Chance assumes every eligible face hits','Weapon or unarmed strike. No forced critical. Enter the final face selected after advantage.');
 if(!flash)return s+box(!land?'Miss':p.face>=real?'Ordinary critical':'Ordinary hit',!land?'Check miss protection before clearing links.':eligible?'Confirmation failed. No change to either count.':'No invitation.');
 return s+metrics(['Base resolved',p.damage*(p.heal?1:3)],['Force after',links?dmg(links,6):'None'],['Natural count',p.zone+Number(!automatic)],['Links after',p.max?'10 fixed':links+(lv>=18?2:1)])+box('Return '+Math.max(0,Math.min(pb,cap-ce))+' CE · PB '+pb+' before cap',p.heal?'Also restore 3d8 + WIS HP.':'Pay Arc separately. No additional confirmation.');
});
scenario('e544','Load two different chains · L6',6,4,{},1,6);
function flashEvent(p,natural){
 if(natural&&p.red)return 'Crimson is automatic. Do not roll confirmation.';
 if(p.red&&(lv<18||p.step))return 'Check level and Focus.';
 let links=p.red?10:p.links,addition=lv>=18?2:1,refund=Math.max(0,Math.min(pb,cap-p.cash));
 return [{links:p.red?p.links:Math.min(999,links+addition),zone:Math.min(100,p.zone+Number(natural)),active:true,cascade:lv>=6,cash:p.cash+refund,extra:p.step&&lv>=11&&!p.used?true:p.extra,used:p.used||p.step&&lv>=11},(natural?'Natural':'Automatic')+' · '+links+'d6 after damage · +'+refund+' CE.'];
}
sheet('e544','Use after resolving the hit. Pay for active forms separately. Keep actual links under Crimson. End Cascade at its deadline. Start a new round only when initiative wraps. Extra attacks must be taken immediately or declined.',[N('links','Actual links',0,0,999),N('zone','Natural count',0,0,100),N('cash','Current CE',4,0,9999),C('active','Zone active'),C('cascade','Cascade active'),C('step','Step Inside'),C('red','Crimson active'),C('used','Extra trigger used'),C('extra','Extra attack due')],p=>p.step&&p.red||p.red&&lv<18||p.step&&lv<11?warn('Invalid form or level'):metrics(['Aftereffect',(p.red?10:p.links)+'d6'],['Zone',p.active||p.zone?'On · '+p.zone:'Off'],['Protected',lv>=18||lv>=6&&p.cascade||lv>=11&&p.step?'Yes':'No'],['Bonus attack',p.extra?'Decide now':'None']),{
 'Natural Flash':p=>flashEvent(p,true),
 'Automatic Flash':p=>flashEvent(p,false),
 'Take or decline extra':p=>p.extra?[{extra:false},'Immediate attack window closed.']:'No extra attack due.',
 'Miss':p=>lv>=18||lv>=6&&p.cascade||lv>=11&&p.step?[{},'Links protected.']:[{links:0},'Miss · links cleared, Zone stays.'],
 'End Cascade':()=>[{cascade:false},'Cascade expires.'],
 'New round':()=>[{used:false,extra:false},'Extra attack trigger refreshed.'],
 'Zone expires':()=>[{zone:0,active:false},'Natural count reset. Technique links stay.'],
 'End combat':()=>[{links:0,cascade:false,extra:false,used:false},'Combat ended. Check ongoing clocks separately.']
});
function compound(p,l=lv){
 let rate=l<6?1:p.mat?4:2,unpaid=p.closed?0:p.round-1+(l>=18?3:0)-p.spent,part=Math.ceil(unpaid/2);
 return {rate,unpaid,part,value:unpaid*rate,err:p.mat&&(l<11||p.closed)?'Maturity unavailable':unpaid<0?'Too many rounds crossed off':''};
}
const debtInputs=()=>[N('round','Round since joining',4,1,999),N('spent','Rounds collected',0,0,999),C('mat','Maturity active'),C('closed','Closed ledger')];
tool('e548',[...debtInputs(),S('k','Attack',['Principal','Passing collection','Early Withdrawal + Principal','Total Liquidation','Living Off the Interest','Short Sell']),C('crit','Critical'),C('flash','Confirmed Flash'),C('miss','Miss')],p=>{
 let {rate,unpaid,part,value,err}=compound(p),k=p.k,g=[1,1,6,18,1,1][k],cost=[1,1,3,10,2,2][k];
 if(err)return warn(err);if(lv<g)return lock(g,'This purchase');
 if(k>=1&&k<=3&&!unpaid)return warn('Need unpaid rounds');
 let s=metrics(['Unpaid rounds',unpaid],['Rate',rate],['Accrual',value],['Actual elapsed',p.round-1])+pay(cost);
 if(ce<cost)return s;
 if(k>3)return s+box('Reduce by '+(k===4?Math.max(1,value):Math.min(pb,Math.floor((p.round-1)/2))));
 let n=(lv>=6?2:1)*(p.crit||p.flash?2:1),a=k===1?part*rate:value,extra=k>=2?k*value:0,damage=avg(n,8,a)*(p.flash?3:1)+extra,close=k===3||k===2&&lv<18;
 return s+box(p.miss?'Miss · 0 damage':diePool(n,8,a)+(p.flash?' then ×3':'')+(extra?' then +'+extra:'')+' · '+(p.miss?0:damage)+' mean',close?'Close on hit or miss.':k===1&&!p.miss?'Cross off '+part+' rounds. '+(unpaid-part)+' remain.':'Keep the ledger.');
});
scenario('e548','Load the disputed eight · L11',11,5,{round:8,mat:true});
function collect18(p,k,miss=false){
 let {rate,unpaid,part,value,err}=compound(p),price=[1,1,3,10][k];
 if(err)return err;
 if(lv<[1,1,6,18][k]||p.cash<price||k&&!unpaid)return 'Check level, CE and ledger.';
 let close=k===3||k===2&&lv<18,n=k===1&&!miss?part:0;
 return [{cash:p.cash-price,miss:false,spent:p.spent+n,closed:close||p.closed,mat:p.mat&&!close},['Principal','Reaction','Withdrawal','Liquidation'][k]+' · '+price+' CE · '+(miss?'miss':'flat +'+(k===1?part*rate:k?(k+1)*value:value))+(close?' · closed':'')];
}
sheet('e548','Tick once when initiative wraps. Only partial collection crosses off rounds. Paid Maturity ends on Focus loss or after ten rounds. When resuming, enter rounds left including this one. On the tenth wrap the sheet returns to normal rate. If needed, use the calculator for actions before the original activation count in the expiry round.',[...debtInputs(),N('ticks','Maturity rounds left',10,1,10),N('cash','Sheet CE',24,0,9999),C('used','Maturity used since rest'),C('miss','Next attack misses')],p=>{
 let {value,unpaid,part,rate,err}=compound(p);
 return err?warn(err):metrics(['Rounds left',unpaid],['Value',value],['Reaction flat',part*rate],['CE',p.cash])+strip('Current flat additions',['Strike','Collect','Withdraw','Liquidate'],[value,part*rate,lv>=6?value*3:0,lv>=18?value*4:0]);
},{
 'Next round':p=>p.round===999?'Round cap.':[{round:p.round+1,used:p.used||p.mat,ticks:p.mat&&p.ticks>1?p.ticks-1:10,mat:p.mat&&p.ticks>1},'Round '+(p.round+1)+(p.mat&&p.ticks===1?' · Maturity expires at its original count.':'.')],
 'Principal':p=>collect18(p,0,p.miss),
 'Collect in passing':p=>collect18(p,1,p.miss),
 'Withdrawal':p=>collect18(p,2,p.miss),
 'Liquidation':p=>collect18(p,3,p.miss),
 'Mature':p=>lv<11||p.used||p.mat||p.closed||p.cash<8?'Requires level 11, 8 CE, open ledger and unused Maturity.':[{mat:true,ticks:10,used:true,cash:p.cash-8},'Action · Maturity paid.'],
 'Lose Focus':p=>[{mat:false,ticks:10,used:p.used||p.mat},'Normal rate restored.'],
 'Next combat':p=>[{mat:false,ticks:10,round:1,spent:0,closed:false,miss:false,used:p.used||p.mat},'New ledger. CE and rest use retained.']
});
const menuPrices=['Flesh','Nerve','Sense','Blood'],menuBenefits=['Might','Mend','Flow','Surge','Restoration HP','Restoration CE'],cutValue=()=>lv>=18?3:2;
function receipt(p){
 if(lv<3||lv<6&&(p.price>=2||p.gift>=3))return {error:'Check level for both terms'};
 let both=p.share,k=p.price,loss=[p.a+p.b,0,0,p.die][k],priest=both?[p.b,0,0,Math.floor(p.die/2)][k]:0;
 return {priest,payer:loss-priest,other:['',both?'Both lose 1d4 on next save':'Payer has disadvantage on next save',both?'Both lose sense to collector’s next start':'Payer loses sense through collector’s next turn','Payer spends the Hit Die'][k]};
}
const terms18=()=>[S('price','Price',menuPrices),S('gift','Benefit',menuBenefits,1),N('a','Flesh die 1',3,1,6),N('b','Flesh die 2',5,1,6),N('die','Hit Die result',6,1,20),C('share','Return a share',true)];
tool('e552',[...terms18(),S('mode','Receipt',['Collection Plate','Grand Tithe · one accepter']),N('hp','Maximum HP',88,1,9999),N('blood','Votive Scar · 6d6',21,6,36),N('opening','Priest 4d6',14,4,24),S('grand','Grand price',['Votive Scar','Veiled Sense','Threefold Tribute']),C('cut','Use prior house cut')],p=>{
 if(p.mode){
 if(lv<18)return lock(18,'Grand Tithe');
 if(ce<10)return pay(10);
 return pay(10)+metrics(['Collector loses',p.opening+' HP'],['Recipient HP',p.grand?p.hp:Math.max(1,p.hp-p.blood)],['Radiant vote','2d10'],['Cut earned',3+' CE'] )+box('Restore ordinary CE and clear conditions',['Maximum reduced until rest','Loss of sense remains','Spend three available Hit Dice'][p.grand]);}
 let r=receipt(p);if(r.error)return warn(r.error);
 let cost=p.cut?1:2;
 if(ce<cost)return pay(cost);
 return pay(cost)+metrics(['Payer loses',r.payer+' HP'],['Collector loses',r.priest+' HP'],['New cut',cutValue()+' CE'] )+box(['Two d8s to spend','Heal 2d8','Restore 4 CE','Two flexible d8s','Heal 4d8','Restore 8 CE'][p.gift],r.other||'HP loss bypasses temporary HP. Check both receipt limits.');
});
scenario('e552','Load the returned die · L3',3,3,{});
const list18=t=>t.split('/').map(keyOf).filter(Boolean),join18=(s,v)=>[...list18(s),keyOf(v)].join('/');
function addPayer(p){
 let r=receipt(p),who=keyOf(p.who),forWho=keyOf(p.rec)||who,mana=[2,5].includes(p.gift);
 if(r.error)return r.error;
 if(!who||who.includes('/')||forWho.includes('/'))return 'Enter a name without a slash.';
 if(list18(p.paid).includes(who)||list18(p.got).includes(forWho))return 'One of these participants already used this short-rest allowance.';
 if(mana&&list18(p.flow).includes(forWho))return 'CE restoration already taken today.';
 if(p.share&&p.shared)return 'Share already returned this round. Uncheck the split.';
 let paid=join18(p.paid,who),got=join18(p.got,forWho),flow=mana?join18(p.flow,forWho):p.flow,all=list18(p.all).includes(who)?p.all:join18(p.all,who);
 if([paid,got,flow,all].some(x=>x.length>280))return 'Export the roster before continuing on a fresh sheet.';
 return [{who:'',rec:'',paid,got,flow,all,shared:p.shared||p.share,cuts:p.cuts+1},who+' → '+forWho+' · '+menuPrices[p.price]+' for '+menuBenefits[p.gift]+' · '+r.payer+' HP and collector '+r.priest+' HP. '+r.other];
}
sheet('e552','Record resolved ordinary bargains, one line per payer, including Revival. Use unique names separated by /. Check acceptance, prices and CE separately. A blank recipient means the payer. Apply house cuts in expiry order.',[T('who','Payer','Guard'),T('rec','Different recipient','Indulgences only'),...terms18(),C('shared','Returned this round'),N('cuts','Unspent cuts',0,0,999),N('base','Base CE to reduce',3,1,99),T('paid','Paid since rest','Names'),T('got','Benefited since rest','Names'),T('flow','CE restored today','Names'),T('all','Congregation','Permanent roster')],p=>metrics(['Cuts',p.cuts],['Next price',Math.max(1,p.base-(p.cuts?cutValue():0))+' CE'],['Congregation',list18(p.all).length],['Split',p.shared?'Used':'Open']),{
 'Sign and pay':addPayer,
 'Use cut':p=>!p.cuts?'No cuts held.':[{cuts:p.cuts-1},'Activation costs '+Math.max(1,p.base-cutValue())+' CE.'],
 'Expire one':p=>!p.cuts?'No cuts held.':[{cuts:p.cuts-1},'Oldest cut expired.'],
 'Next round':()=>[{shared:false},'New round. Check old cut deadlines.'],
 'Short rest':()=>[{paid:'',got:'',cuts:0,shared:false},'Keep daily CE names and membership.'],
 'Long rest':()=>[{paid:'',got:'',flow:'',cuts:0,shared:false},'Keep membership.']
});
const limbCount=l=>l<3?0:1+steps(l,6,11);
function biteMean(l,count,stat,ven,mand,raw=false){
 let attacks=count+(raw?3:limbCount(l)),base=(mand?3.5:4.5)+stat+7;
 return fmt(attacks*base+(ven?(raw?attacks:1)*7:0));
}
tool('e557',[S('k','Check',['Sense dodge','Emergence comparison','Webshot','Fate Vision','Sever Thread']),N('ac','Your AC',16,1,100),N('hit','Incoming total',23,1,200),C('nat','Natural 20'),C('form','Already Emerged'),N('att','Ordinary attacks',1,1,10),N('stat','Weapon modifier',4,-5,20),C('ven','Venom feat',true),C('jaw','Use mandibles',true),C('ready','Warning survived to next turn'),C('safe','Protected or contested')],p=>{
 let k=p.k,min=[3,3,1,18,18][k];
 if(lv<min)return lock(min,'This option');
 if(k===0){
  if(p.form)return warn('Dodge unavailable in form');
  if(p.nat)return warn('A natural 20 still hits');
  if(p.hit<p.ac)return box('Already missed · spend nothing');
  let x=[[1,5],[2,7],[3,10]].slice(0,1+steps(lv,6,11)).find(([,n])=>p.ac+n>p.hit);
  return x?pay(x[0])+(ce>=x[0]?box('AC '+(p.ac+x[1])+' · miss','No reaction spent. Ties hit.'): ''):warn('No unlocked tier avoids this hit');
 }
 if(k===1){
  if(!p.form&&ce<4)return pay(4);
  let before=biteMean(lv,p.att,p.stat,p.ven,p.jaw,true),after=biteMean(lv,p.att,p.stat,p.ven,p.jaw);
  return (p.form?box('Form already paid'):pay(4))+metrics(['Attacks',p.att+limbCount(lv)],['New mean',after],['Printed mean',before])+strip('All hit comparison',['Draft','Source'],[after,before])+box('No criticals','Assumes one Attack action, every attack hits, and no resistance. Feed 1d6 at each later start.');
 }
 if(k===2)return pay(1)+(ce>=1?box('Web AC 12 · HP '+(10+lv),'STR at turn end vs DC '+dc+'. Maximum '+pb+' physical webs.'): '');
 if(p.safe)return box('Suppressed','No new vision or legal execution.');
 if(k===3)return box('WIS DC '+(ddc+5),dmg(10+dice,8)+' psychic on failure. Assume Domain already open.');
 if(!p.ready)return warn('No mature tether');
 return ce>=10?pay(ce)+box('Sever · Domain ends','Three exhaustion total. '+(rf>=1000?3:rf>=500?5:10)+' rounds of Burnout.'):warn('Minimum 10 CE');
});
scenario('e557','Load the limb comparison · L3',3,4,{k:1});
sheet('e557','Start with CE before opening an ordinary Domain. Roll WIS against the displayed DC. Confirm all conditions at the start of your next ordinary turn. A broken line cancels the mark for good.',[T('target','Creature','Champion'),N('cash','Remaining CE',37,0,9999),N('save','WIS total',19,-20,99),C('safe','Protected or contested'),C('cut','Line broken or beyond 30 ft'),S('phase','Stage',['Before opening','Open','Warning','Next ordinary turn','Ended'])],p=>metrics(['Domain',fee+' CE'],['Vision DC',ddc+5],['Knot HP',10+lv],['Remaining',p.cash+' CE'])+(p.phase>=2&&p.phase<4?box('Check '+(safe(p.target)||'target'),p.safe||p.cut?'Warning lost. Clear it before proceeding.':'Stun released. The tether is visible.'):''),{
 'Expand':p=>lv<18||p.phase||p.cash<fee?'Need level 18, an unused opening and sufficient CE.':[{phase:1,cash:p.cash-fee},'Opened for '+fee+' CE.'],
 'Expose':p=>lv<18||p.phase!==1||!p.target||p.save>=ddc+5||p.safe||p.cut?'Need a named target, failed vision, clear line and open uncontested Domain.':[{phase:2},p.target+' · release stun and expose the knot.'],
 'Next own turn':p=>p.phase!==2?'No active warning.':p.safe||p.cut?[{phase:1},'Warning lost.']:[{phase:3},'Tether matured.'],
 'Interrupt or pass':p=>![2,3].includes(p.phase)?'No pending tether.':[{phase:1},'No execution CE spent. A fresh vision failure is needed.'],
 'Sever':p=>lv<18||p.phase!==3||p.cash<10||p.cut||p.safe||!p.target?'Need an intact mature warning and at least 10 CE.':[{phase:4,cash:0},'Cut '+p.target+' · spent '+p.cash+' CE. Apply three exhaustion and Burnout.'],
 'Collapse':p=>!p.phase||p.phase===4?'No active Domain.':[{phase:4},'Normal end · two exhaustion and Burnout.']
});
if (current==='e557') for(const id of ['e557w-safe','e557w-cut','e557w-target']){
 $(id).addEventListener('input',e=>{
  if([2,3].includes(+$('e557w-phase').value)&&(id==='e557w-target'||e.target.checked)){
   all('#desk-e557 .manual17 button').find(b=>b.textContent==='Interrupt or pass').click();
  }
 });
}
const phases=['New','Half','Gibbous','Full'],rites=['Calendar','Slow borrow','Quick advance','Phase Eclipse','Both Faces of the Moon'];
function moonBase(s,inside){return lv>=18&&inside?Math.max(1,s):s}
function moonMode(s,inside,k,want){
 const b=moonBase(s,inside),q=k===2,borrow=k===1||q,to=k===4?3:k===3?Math.max(b,Math.min(2,b+1)):q?b+1:borrow?want:b,rank=[1,3,3,11,18][k];
 let error=lv<rank?'Requires level '+rank:q&&b===3?'Full has no next step':borrow&&to===3&&lv<18?'Full requires level 18':k===1&&to===b?'Select another phase':'';
 return {b,to,price:borrow?(to===3?5:3):k>=3?10:0,exhaustion:Number(k===4||borrow&&to===3),error};
}
const skyFields=()=>[S('sky','Actual sky',phases),C('inside','Inside, underground or daytime'),S('k','Activation',rites),S('want','Slow choice',phases,1)];
tool('e551',[...skyFields(),N('owing','Unpaid circles',0,0,2),N('hits','Paid hits during',1,0,30)],p=>{
 let {b,to,price,error,exhaustion}=moonMode(p.sky,p.inside,p.k,p.want);
 if(error)return warn(error);
 if([1,2].includes(p.k)&&p.owing)return warn('Clear previous debt first');
 let bill=price+p.hits+Math.min(p.owing,p.hits);
 if(bill>ce)return pay(bill);
 return pay(bill)+metrics(['Effective',p.k===4?'Full + New':phases[to]],['On ending',exhaustion+' exhaustion'],['Debt after',p.k===2?2:Math.max(0,p.owing-p.hits)],['Activation',price+' CE'] )+box(['Silent and concealed','Step '+(lv>=6?15:10)+' ft','STR or shift '+(lv>=6?15:10)+' ft',dmg(p.k===4?3:lv>=6?2:1,8)+' per hit'][to],p.k===3?'Paid hits bypass resistance.'+(b>=2?' Opening step 15 ft.':''):'Preview assumes one phase override at a time.');
});
scenario('e551','Load a borrowed turn · L3',3,3,{k:2},1,17);
const calendar=d=>d<=3?0:d<=10?1:d<=15?2:d<=18?3:d<=23?2:1;
function sky18(p){return p.d8?[0,1,1,2,2,3,3,3][p.d8-1]:calendar(p.day)}
function borrow18(p,quick){
 let {to,price,error}=moonMode(sky18(p),p.inside,quick?2:1,p.want);
 if(error)return error;
 if(p.used||p.debt||p.active||p.cash<price)return 'Check unused rite, previous debt, CE and active borrowing.';
 return [{cash:p.cash-price,used:true,active:to+1,quick},phases[to]+' for one minute · '+price+' CE.'];
}
sheet('e551','Track Borrowed Light on the 28-night example or override it with the session d8. End the minute before resting. The date and a long rest advance separately. Record any exhaustion reduction manually.',[N('day','Calendar night',1,1,28),N('d8','Session d8 · 0 off',0,0,8),C('inside','Lunar Constant conditions'),S('want','Slow choice',phases,1),S('active','Borrowed phase',['None',...phases]),C('quick','Quick rite'),C('used','Daily use spent'),N('debt','Unpaid circles',0,0,2),N('cash','Sheet CE',17,0,9999),N('ex','Exhaustion gained',0,0,99)],p=>{
 let actual=sky18(p),remaining=[3,10,15,18,23,28].find(n=>n>=p.day)-p.day+1,active=p.active?p.active-1:moonBase(actual,p.inside);
 return '<div class="lunar18">'+Array.from({length:28},(_,j)=>'<span class="phase'+calendar(j+1)+(p.day===j+1&&!p.d8?' today':'')+'" title="'+phases[calendar(j+1)]+'">'+(j+1)+'</span>').join('')+'</div>'+metrics(['True sky',phases[actual]],['Current',phases[active]],['Changes in',p.d8?'GM sets':remaining+' nights'],['Next hit',(p.debt?2:1)+' CE'] )+box('Debt · '+['○ ○','● ○','● ●'][p.debt],p.active&&p.quick?'Two circles on ending.':'An unused hit never cancels debt.');
},{
 'Quick rite':p=>borrow18(p,true),
 'Slow rite':p=>borrow18(p,false),
 'Infuse hit':p=>p.cash<1+Number(!!p.debt)?'Cannot pay the full rider.':[{cash:p.cash-1-Number(!!p.debt),debt:Math.max(0,p.debt-1)},'Infused for '+(p.debt?2:1)+' CE.'],
 'End minute':p=>!p.active?'No borrowed phase.':[{active:0,quick:false,debt:p.quick?2:p.debt,ex:p.ex+Number(p.active===4)},'Borrow ended · '+(p.quick?'two circles':'no new debt')+(p.active===4?' and one exhaustion.':'.')],
 'Advance date':p=>p.active?'End the active minute first.':[{day:p.day%28+1,d8:0},'Advanced one calendar night.'],
 'Long rest':p=>p.active?'End the active minute first.':[{used:false,cash:cap},'Rest · '+p.debt+' circles remain.']
});
const mindCap=int=>lv>=20?12:Math.max(3,pb+int);
const mindMoves=['Read unwilling','Spend on check','Warn','Double','Replace detail','Unsummon','Memory Mill','Mind Palace','Thoughtseize','Perfect Illusion','Library Page','Mindbreak'];
function thoughtBill(p){
 let k=p.k,max=mindCap(p.int),price=[1,0,0,2,0,3,3,0,4,5,0,10][k],rank=[1,1,1,3,3,6,9,11,13,15,18,18][k],due=[0,1,1,0,1,0,1,2,0,0,0,6][k],free=Number(due>0&&lv>=20&&!p.used),owed=due-free;
 return {max,price,owed,free,error:lv<rank?'Requires level '+rank:p.stock>max?'Above the Thought cap':owed>max?'Thought cap too low':owed>p.stock?'Insufficient Thought':''};
}
tool('e129',[S('k','Move',mindMoves,6),N('int','INT modifier',2,-5,20),N('stock','Thought',1,0,26),C('used','Waiver used'),C('fail','Eligible enemy failed mental save'),C('paid','Already earned for a save this turn'),C('ward','Protected target or contested space')],p=>{
 $('e129-ward').closest('label').hidden=p.k!==10;
 for(const input of ['fail','paid'])$('e129-'+input).closest('label').hidden=p.k===10;
 let {max,price,owed,free,error}=thoughtBill(p);
 if(error)return warn(error,'Capacity '+max+'. No debit.');
 if(price>ce)return pay(price);
 if(p.k===10)return metrics(['Thought',p.stock],['CE spent',0])+box(p.ward?'Page blocked':'Automatic Page · Count 20',p.ward?'Protection or contested space prevents placement.':'Name Attack, Defense, Movement or Technique. No save or Thought gain. Spend the Page on the first match before the next count.');
 let add=Number(p.fail&&!p.paid&&[0,4,6,8,11].includes(p.k));
 return pay(price)+metrics(['Thought cap',max],['Waived',free],['Debit',owed],['After save',Math.min(max,p.stock-owed+add)])+box(['WIS','Before check','Reaction','Focus · '+pb+' copies','Bonus action','Reaction · opposed CE','INT · action','Up to '+pb+' allies','WIS · +2 CE tax','Focus','Library Page','INT · 10d10 psychic'][p.k],p.k===4?'If the illusion is tested later, record the gain on that later turn.':'Use actual save outcomes. No gain before payment.');
});
scenario('e129','Load the five-point Maximum · L20',20,5,{stock:5,k:11});
function thoughtGain(p,j){
 let flag=['mental','idn','read'][j];
 if(p[flag])return 'That trigger already paid this turn.';
 let patch={[flag]:true,stock:Math.min(mindCap(p.int),p.stock+1)},text=['Enemy failed save','Technique identified','Willing read'][j];
 if(j){
  let list=j===1?'moves':'people',key=keyOf(p.source);
  if(!key||key.includes('/')||list18(p[list]).includes(key))return 'Enter a distinct name unused since rest.';
  patch[list]=join18(p[list],key);if(patch[list].length>280)return 'Save the record and archive the name list.';
  patch.source='';text+=' · '+key;
 }
 return [patch,text+'.'];
}
function useCard(p,k){
 let {owed,free,error}=thoughtBill({...p,k});
 if(error)return error;
 if(!p.subject||!p.plan||!p.detail||p.altered)return 'Enter one genuine unaltered plan.';
 if(k===4&&(!p.fake||!p.image))return 'Supply a plausible change and an active illusion.';
 return [{stock:p.stock-owed,used:p.used||!!free,...(k===4?{altered:true}:{subject:'',plan:'',detail:'',fake:''})},p.subject+' · '+p.plan+' '+p.detail+(k===4?' → '+p.fake:' · warned')];
}
sheet('e129','Record the active plan. Earn Thought only once per distinct trigger each turn. A warning consumes the plan. After a replacement, resolve its save if the subject uses the cue, then clear the card. Undo can restore a discarded card.',[T('subject','Subject','Duelist'),T('plan','Action','Guard'),T('detail','Real cue','Left stair'),T('fake','Substitute','Blue crest'),C('image','Illusion active'),C('altered','Altered card'),N('int','INT modifier',2,-5,20),N('stock','Thought',1,0,26),C('used','Waiver spent'),C('mental','Mental failure paid'),C('idn','Identification paid'),C('read','Willing read paid'),T('source','Earn from','New mind or technique'),T('moves','Identified today','Names separated by /'),T('people','Read today','Names separated by /')],p=>metrics(['Thought',p.stock+' / '+mindCap(p.int)],['Waiver',lv<20?'Locked':p.used?'Used':'Ready'] )+box(safe(p.subject)||'No subject',safe(p.plan)+' '+safe(p.detail)+(p.altered?' → '+safe(p.fake):'')),{
 'Enemy failed':p=>thoughtGain(p,0),
 'Identify':p=>thoughtGain(p,1),
 'Willing read':p=>thoughtGain(p,2),
 'Warn':p=>useCard(p,2),
 'Substitute':p=>useCard(p,4),
 'Resolve or expire':p=>[{subject:'',plan:'',detail:'',fake:'',altered:false},p.subject+' · card ended.'],
 'New turn':()=>[{mental:false,idn:false,read:false},'Reset the three triggers only.'],
 'New round':()=>[{mental:false,idn:false,read:false,used:false},'Refresh waiver and triggers.'],
 'Long rest':()=>[{mental:false,idn:false,read:false,used:false,people:'',moves:'',stock:0,subject:'',plan:'',detail:'',fake:'',image:false,altered:false},'Cleared mind and daily lists.']
});
const d18=()=>6+2*steps(lv,6,11,18),limit18=()=>lv===20?15:10;
const purse18=(initial=20)=>N('cash','Sheet CE',initial,0,9999);
tool('e131',[S('move','Activation',['Pyrobolt','Ignition','Flame Dash','Combustion','Inferno','Cataclysm · fire','Cataclysm · radiant','Torch · maximized Inferno']),N('ember','Ember before payment',5,0,10),C('over','Overdraw before the roll'),C('spent','Threshold already used this turn'),C('second','Earlier activation used Emblem'),C('vent','Thresholds silenced')],p=>{
 const k=p.move,gate=[1,3,6,9,15,18,18,20][k],cost=[1,2,1,3,6,10,10,3][k],start=Math.max(p.ember,lv===20?3:0),e=Math.min(10,start+Number(p.over));
 if(lv<gate)return lock(gate,'Selected activation');
 if([5,6].includes(k)&&(p.vent||start<10))return warn('Need 10 before paying, outside vent.');
 let n=[2,3,2,5,8,12,12,8][k]+Number(lv>=18&&!p.second&&k!==6),d=[8,8,8,8,10,12,12,10][k],b=p.spent||p.vent||k===6?0:steps(e,3,5,10);
 return pay(cost)+(cost>ce?'':metrics(['Ember at roll',e],['Overdraw HP',p.over?lv:0],['Dice',diePool(n,d)+(b?' + '+b+'d8':'')],[k===7?'Maximum':'Mean if it lands',k===7?n*d+8*b:avg(n,d)+avg(b,8)])+box(e>=7&&!p.vent&&k!==6?'Bypasses fire resistance':'Resolve normal defenses',k===3?'Add 1d8 only if the burn persists.':k===2?'One trail crossing. Apply shared bonuses only on the first eligible connection.':k===5||k===6?'Start venting after the roll.':'Before criticals, saves and resistance.'));
});
scenario('e131','Load a last spark · L18',18,5,{ember:9,over:true});
const emberFloor=()=>lv===20?3:0;
function stoke18(p,tag,q){
 if(p[tag]||tag==='swap'&&p.reaction)return 'Already claimed. Check the turn and reaction.';
 if(tag==='swap'&&p.dex&&p.head||tag==='head'&&p.linked)return 'One reward for the same save.';
 return [{[tag]:true,gained:true,e:Math.min(10,Math.max(p.e,emberFloor())+q),...(tag==='swap'?{reaction:true,linked:p.dex}:{}),...(tag==='over'?{loss:Math.min(9999,p.loss+lv)}:{})},'Qualifying gain +'+q+(tag==='over'?' · take '+lv+' unavoidable damage.':'')];
}
sheet('e131','Use the conscious floor. Enter only qualifying events. Enter Overdraw after paying the feature. Start own turn announces the required eruption. For other turns clear the four sources without cooling. The rescue toggle denotes the same DEX save as Head-On.',[N('e','Current Ember',3,0,10),N('loss','Overdraw HP paid',0,0,9999),C('dex','Rescue takes the Head-On terms'),C('head','Head-On used'),C('swap','Rescue used this turn'),C('linked','Rescued on this save'),C('reaction','Reaction spent'),C('over','Overdraw used'),C('hurt','Own fire used'),C('gained','Gain on own turn'),N('vent','Own ends left silenced',0,0,2)],p=>{
 let e=Math.max(emberFloor(),p.e);
 return metrics(['Ember',e],['First connection',p.vent?0:steps(e,3,5,10)+'d8'],['Next eruption at 10',pb+'d8'],['Venting',p.vent+' ends'])+box(p.vent?'Thresholds silent':e===10?'Erupt at your start · DEX half, everyone within 15 ft':e>=7?'Ignore resistance':'Resistance applies');
},{
 'Start own turn':p=>[{e:Math.max(p.e,emberFloor()),head:false,swap:false,reaction:false,over:false,hurt:false,gained:false,linked:false},p.e===10&&!p.vent?'Erupt now · '+pb+'d8 fire.':'No eruption.'],
 'Rescue':p=>stoke18(p,'swap',lv>=11&&p.dex?2:1),
 'Head-On':p=>stoke18(p,'head',lv>=11?2:1),
 'Own fire':p=>stoke18(p,'hurt',1),
 'Overdraw':p=>stoke18(p,'over',1),
 'Cataclysm paid':p=>lv<18||p.e!==10||p.vent?'Needs 10 Ember and level 18.':[{vent:2},'Silence through next own turn.'],
 'End own turn':p=>[{e:Math.max(emberFloor(),p.e-Number(!p.gained)),vent:Math.max(0,p.vent-1),gained:false,head:false,swap:false,linked:false,over:false,hurt:false},p.gained?'Hold Ember.':'Cool one to floor.'],
 'Another turn':p=>[{head:false,swap:false,linked:false,over:false,hurt:false,gained:false},'New sources. Reaction unchanged.']
});
tool('e134',[S('op','Event',['Spellbreaker','Counter and steal','Owner challenge','Echo release','Destroy · Domain','Ascension']),N('mine','Dragon d20',14,1,20),N('theirs','Owner d20',11,1,20),N('bonus','Owner bonus',7,-5,40),N('sup','Supremacy',1,0,15),N('base','Original CE',2),N('roll','Final numeric effect',27),C('paid','Counter income already used'),C('boss','Antagonist profile')],p=>{
 let k=p.op,g=[6,11,11,11,18,18][k],a=p.mine+pb+m,b=p.theirs+p.bonus;
 if(lv<g)return lock(g,'This event');if(p.sup>limit18())return warn('Above Supremacy cap');
 if(k===3)return pay(p.base+2)+(ce<p.base+2?'':box('Eligible mature Echo · '+Math.floor(p.roll/2),'Normal action, range, roll and Focus. Miss still consumes it.'));
 if(k===4)return pay(fee)+box('Destroy · '+dmg(7+dice,10),'Protected DEX DC '+ddc+' for half.');
 if(k===5)return p.sup<10?warn('Need 10 Supremacy'):pay(12)+box('Three turns · '+(p.sup-10)+' Supremacy left',p.boss?'Resist eligible types.':'Choose two eligible resistances.');
 let s=metrics(['Dragon',a],['Owner',b],['Echo limit',p.boss?pb:1]);
 if(k===2)return s+box(b>a?'Reclaim · owner restores up to 1 CE':'Dragon retains the Echo','Ties favor the defender.');
 let next=Math.min(limit18(),p.sup+Number(a>b&&!p.paid));
 return s+pay(3)+(ce<3?'':a<=b?warn('Counter fails, CE spent'):box('Counter wins · halve damage or suppress one rider')+(k===1?next<2?warn('Short on Supremacy after income'):box('After theft · '+(next-2)+' Supremacy','Wait through the owner’s next turn.'):box(next+' Supremacy')));
});
scenario('e134','Load a theft paid by the counter · L11',11,4,{op:1});
sheet('e134','Track one named sigil. The boss may keep additional cards on paper. Enter the original cost and numeric component before stealing. A challenge may be made even after the first claim window. Enter contest results from the calculator.',[T('who','Source and effect','Kota · 4d8 force'),N('base','Original CE',2),purse18(),N('s','Supremacy',1,0,15),S('sigil','Echo',['None','Challenge window','Ready']),C('boss','Antagonist'),C('counted','Counter gain this turn'),C('claimed','Surrender paid for this owner'),C('saved','Retention purchased'),C('used','PC benefit spent this rest')],p=>metrics(['Echo',safe(p.who)||'Unnamed'],['Release',p.base+2+' CE'],['Slots',p.boss?pb:1],['Supremacy',p.s+' / '+limit18()]),{
 'Win and steal':p=>{let q=Math.min(limit18(),p.s+Number(!p.counted));return lv<11||!p.who||p.sigil||q<2||p.cash<3?'Need L11, named effect, empty card, 3 CE and 2 points after income.':[{sigil:1,s:q-2,cash:p.cash-3,counted:true},p.who+' · stolen.']},
 'New turn':p=>[{counted:false},'Counter income refreshed.'],
 'Window elapsed':p=>p.sigil!==1?'No open window.':[{sigil:2},'Mature, still contestable.'],
 'Owner wins':p=>!p.sigil?'No sigil.':[{sigil:0,saved:false},'Erased · owner recovers up to 1 CE.'],
 'Surrender':p=>!p.sigil||p.claimed?'No sigil or owner paid already.':[{sigil:0,saved:false,s:Math.min(limit18(),p.s+1),claimed:true},'Surrendered to '+p.who+'.'],
 'Owner loses · buy retention':p=>lv<20||p.boss||p.used||p.s<3||!p.sigil?'PC only · level 20, 3 points, once per rest.':[{s:p.s-3,saved:true,used:true},'Keep next ordinary release.'],
 'Ordinary release':p=>p.sigil!==2||p.cash<p.base+2?'Need a mature sigil and CE.':[{cash:p.cash-p.base-2,sigil:p.saved?2:0,saved:false},p.who+(p.saved?' · retained.':' · consumed.')]
});
tool('e136',[S('op','Payment',['Opening cut + Thirst','Blood Needle','Raise Spawn','Markov Immortality','Exsanguinate','Castle Markov']),N('blood','Blood held',5,0,15),N('use','Blood committed',0,0,10),N('taken','Actual hostile HP lost',15,0,9999),N('ceiling','Castle 6d10 roll',32,6,60),N('hp','Your missing HP',12,0,9999),N('rolled','Healing or drain roll',5,0,50),C('rad','Recent radiant damage'),C('inert','Target is not living'),C('pierce','Needle uses piercing')],p=>{
 let k=p.op,g=[1,3,9,13,18,18][k],cost=[1,1,4,1,10,fee][k],q=[1,p.use,3,3,p.use,0][k],b=Math.min(limit18(),p.blood+Number(!k&&!p.inert));
 if(lv<g)return lock(g,'Selected payment');if(p.blood>limit18()||q>b||k===1&&(q>pb||lv<11&&q))return warn('Check Blood cap and price','Set committed Blood to zero for an unmodified Needle. Blood Magic requires level 11 and is capped by PB.');
 if(!k&&(p.inert||p.rolled<1||p.rolled>8)||k===3&&p.rolled<5)return warn('Check living target and rolled range.');
 let hp=[Math.min(p.rolled,p.taken),0,0,Math.floor(p.rolled/(p.rad?2:1)),Math.floor(p.taken/2),Math.min(p.taken,p.ceiling)][k];
 return pay(cost)+metrics(['Blood after payment',b-q],[k===5?'Shared healing pool':'Heal up to',k===5?hp:Math.min(p.hp,hp)])+box(['Separate drain · 1d8','Needle · '+dmg(2+q,8),'Spawn · 30 HP · Bite 3d8','Immortality · 5d10','Area · '+dmg(8+Math.floor(q/2),10),'Each living target loses 2d10 HP'][k],['Assumes a qualifying opening slash. Actual hostile healing can earn one point.','Hit pays 1'+(!p.inert&&(!p.pierce||q)?' and a living wound can pay 1.':'.'),'Write the next guest.','No hostile healing income.',(q%2?'Odd final point wasted. ':'')+'Income checked after payment.','Divide among you and Spawn. No overkill or Domain dice.'][k]);
});
scenario('e136','Load the empty cellar · L1',1,3,{blood:0,taken:3,hp:2});
const guest18=['Empty','Waiting','Hungry','Loyal','Guard spent'];
function meal18(p,share){
 if(p.trigger===2&&lv<3)return 'Blood Needle requires level 3.';
 if(p.trigger===0&&p.wound||p.trigger===1&&p.heal)return 'That income already paid this turn.';
 let guest=p.which?'b':'a',choice=p[guest];
 if(share&&(p.other||!([1,2].includes(choice))||choice===2&&[p.a,p.b].includes(1)))return 'Select a qualifying waiting guest first, then a Hungry one. Living meals only.';
 let change={blood:Math.min(limit18(),p.blood+Number(!share))};
 if(p.trigger<2)change[p.trigger?'heal':'wound']=true;
 if(!p.other&&choice===1&&!share)change[guest]=2;
 if(share)change[guest]=3;
 return [change,share?'Guest '+guest.toUpperCase()+' heals 1d8 and becomes Loyal.':'Keep one point. Check the cap.'];
}
sheet('e136','Log one income at a time. Pick the oldest eligible waiting guest within 60 ft before taking or sharing a living meal. Use the bypass for Needle against a construct or when no guest is eligible. Reset a guest to Empty at zero HP or expiry.',[purse18(),N('blood','Blood',3,0,15),T('guests','Names in order','Mara, Ash'),S('a','Guest A',guest18),S('b','Guest B',guest18),S('which','Selected guest',['A','B']),S('trigger','Income',['Living wound','Actual hostile healing','Needle hit']),C('other','No eligible guest'),C('wound','Wound used'),C('heal','Healing used'),C('thirst','Thirst used')],p=>metrics(['Blood',p.blood+' / '+limit18()],['Guests',guest18[p.a]+' · '+guest18[p.b]],['Flight',lv===20&&p.blood>=10?'60 ft':'Off']),{
 'Raise guest':p=>lv<9||p.cash<4||p.blood<3||p[p.which?'b':'a']||lv<15&&p.which?'Check slot, level, 4 CE and 3 Blood.':[{[p.which?'b':'a']:1,cash:p.cash-4,blood:p.blood-3},'New invitation · one minute.'],
 'Keep point':p=>meal18(p,false),'Share point':p=>meal18(p,true),
 'Guard neighbor':p=>p[p.which?'b':'a']!==3?'Need Loyal guest.':[{[p.which?'b':'a']:4},'Reaction · disadvantage on one attack.'],
 'Pay Thirst':p=>!p.blood||!p.cash||p.thirst?'Need 1 Blood, 1 CE, unused Thirst.':[{blood:p.blood-1,cash:p.cash-1,thirst:true},'Apply separate drain.'],
 'Next turn':p=>[{wound:false,heal:false,thirst:false},'Income and Thirst available again.']
});
const rack18=()=>lv<3?0:lv===20?10:pb;
const device18=['Prism Lance','Aegis Plate','Survey Lens','Anchor Line','Scout Drone','Helping Hand','Thopter Foundry','Mightstone or Weakstone','Prototype Portal','Titan Engine','Golgothian Sylex','Workshop · Lance'];
function quote18(k,stock,stones){
 let gate=[1,1,1,1,1,1,6,9,13,15,18,18][k],need=k===9?2:k===10?1:0,price=[1,1,1,1,2,2,2,3,4,6,12,fee][k];
 if(lv<gate)return {err:'Requires level '+gate};
 if(stock>rack18())return {err:'Stock exceeds rack of '+rack18()};
 if(k===10)stones=stock;
 let max=k>=10?k===10?stock:0:need+Math.ceil(price/2);
 if(stones<need||stones>stock||stones>max)return {err:'Commit '+need+' to '+max+' stones within your stock.'};
 return {price:k>=10?price:Math.max(0,price-2*(stones-need)),stones};
}
tool('e139',[S('k','Design',device18,9),N('int','INT modifier',3,-5,20),N('s','Stock',5,0,10),N('use','Total stones',3,0,10),C('academy','Completed Academy')],p=>{
 let r=quote18(p.k,p.s,p.use),a=Math.max(2,pb+p.int)*(lv===20?2:1)+(p.academy&&lv>=11?2:0),top=metrics(['Plan capacity',a],['Rack',rack18()]);
 if(r.err)return top+warn(r.err);
 let list=Array.from({length:p.s+1},(_,n)=>quote18(p.k,p.s,n)).filter(o=>!o.err);
 return top+pay(r.price)+box(r.stones+' stones · '+(p.s-r.stones)+' left',p.k===10?'14d12 · mean 91. Structures as listed take 168. You take 6d12 · mean 39.':p.k===11?dmg(6+dice,10):p.k===9?'Two reserved first. Attack pair requires an order.':'Check preparation and action cost.')+(p.k<10?table(['Stone bill','CE bill'],list.map(o=>[o.stones,o.price])):'');
});
scenario('e139','Load a partly funded Titan · L15',15,4,{s:4,use:3});
sheet('e139','Start with Fill after long rest. Record prepared plans by name. The prices here assume no additional discounts. Log Focus separately for the one-round Sylex fuse.',[purse18(25),N('s','Stones',0,0,10),N('repair','Repairs used',0,0,2),T('plans','Plans and burned properties','Lens, Plate, Anchor…'),S('k','Design',device18),N('use','Stones offered',0,0,10),C('academy','Academy spent'),C('fuse','Sylex charging'),C('burn','Combat plans burned')],p=>{
 let r=quote18(p.k,p.s,p.use);
 return metrics(['Rack',p.s+' / '+rack18()],['Repairs remaining',2-p.repair],['CE',p.cash])+(!r.err?box('Quote · '+r.price+' CE + '+r.stones+' stones'):warn(r.err));
},{
 'Activate':p=>{let r=quote18(p.k,p.s,p.use);if(r.err)return r.err;
 if(p.cash<r.price||p.fuse||p.burn&&[0,1,3,8,11].includes(p.k))return 'Insufficient CE, pending fuse or burned plan.';
 return [{cash:p.cash-r.price,s:p.s-r.stones,fuse:p.k===10},device18[p.k]+' · '+r.price+' CE, '+r.stones+' stones.']},
 'Lose fuse':p=>!p.fuse?'No pending fuse.':[{fuse:false},'No blast or refund.'],
 'Detonate':p=>!p.fuse?'No pending fuse.':[{fuse:false,burn:true},'Resolve burst and backlash. Burn combat plans.'],
 'Repair 10 min':p=>p.s>=rack18()||p.repair===2?'Full or out of repairs.':[{s:p.s+1,repair:p.repair+1},'One stone restored.'],
 'Short rest':p=>[{repair:0},'Repair chances reset. Stock unchanged.'],
 'Academy rest':p=>lv<11||p.academy?'Once per long rest at 11+.':[{academy:true,s:rack18(),repair:0},'Full stock, +2 plans.'],
 'Fill after long rest':p=>[{s:rack18(),repair:0,academy:false,burn:false,fuse:false,cash:cap},'Full stock and CE. Rewrite plans.']
});
const oil18=p=>p.o>p.peak||p.peak>limit18()?'Current ≤ daily high ≤ '+limit18()+' required.':'';
const adapts18=p=>metrics(['Adapt choices',lv>=3&&p.peak>=3?1+steps(lv,11,20):0],['Modules',lv>=9&&p.peak>=5?'Ready':'Locked'],['Praetor',lv>=13&&p.peak>=7?'Ready':'Locked'],['Speed penalty',5*p.i+' ft']);
const oilFields18=()=>[N('o','Current Oil',3,0,15),N('peak','Daily high',7,0,15),N('i','Infection',1,0,3)];
tool('e140',[...oilFields18(),S('op','Activation',['Lend limb','Proliferate','Conversion','March','New Phyrexia'],4),C('protected','Target protected against Domain')],p=>{
 let k=p.op,g=[3,6,15,18,18][k],price=[1,2,5,10,fee][k],s=adapts18(p);
 if(oil18(p))return warn(oil18(p));if(lv<g)return s+lock(g,'This activation');
 if(!k&&!p.o||k===3&&p.o<10||k===2&&p.i!==3||k===1&&!p.o&&!p.i)return s+warn('Counter requirement unmet.');
 let i=k===2?0:p.i&&((k===4&&!p.protected)||k===1)?Math.min(3,p.i+1):p.i,o=!k?p.o-1:(k===1||k===4)&&p.o?Math.min(limit18(),p.o+1):p.o;
 return s+pay(price)+metrics(['Oil after',o],['Infection after',i],['New daily high',Math.max(o,p.peak)],['Focus penalty',lv>=11&&i===3?'Ordinary only':'None'])+box(['Wearer pays 1 CE per separated start','Include both shown bearers if eligible','Clear even on success','Require current 10 · do not spend it',i?dmg(5*Math.min(2,i)+dice,10):'No first mark'][k],k===4&&p.protected?'No forced growth on the protected target. CON DC '+ddc+' avoids damage.':'');
});
scenario('e140','Load protected Infection · L18',18,5,{protected:true},300);
function oilGain18(p,cost,tag){
 if(oil18(p)||p.cash<cost||p.o>=limit18())return 'Check Oil cap, daily high and CE.';
 let n=p.o+1;
 return [{cash:p.cash-cost,o:n,peak:Math.max(p.peak,n)},tag+' · +1 Oil.'];
}
sheet('e140','Keep a daily high separate from spendable Oil. Use a fresh typed name for each real damage type or ended condition in an encounter. Track one wearer and one infected target here.',[...oilFields18(),purse18(),T('tag','New event','damage fire, condition prone'),T('seen','Recorded events · split with /','damage cold / condition grappled'),T('choices','Installed choices','Climb, Shield…'),T('name','Wearer','Ally'),N('ally','Wearer CE',5),C('lent','Limb attached'),C('boost','Bonus gain used this turn')],p=>oil18(p)?warn(oil18(p)):adapts18(p)+box('Current '+p.o+' · high '+p.peak,p.lent?'Lent to '+safe(p.name):'No active loan.'),{
 'New exposure':p=>{let t=keyOf(p.tag);if(!t||t.includes('/')||p.seen.split('/').map(keyOf).includes(t))return 'Use a new event without a slash.';let s=[p.seen,t].filter(Boolean).join(' / ');if(s.length>280)return 'Shorten the event names.';let r=p.o===limit18()?[{},'At cap. Event recorded.']:oilGain18(p,0,t);if(typeof r!=='string')Object.assign(r[0],{seen:s,tag:''});return r},
 'Pay 2 CE':p=>p.boost?'Already purchased this turn.':(r=>typeof r==='string'?r:[{...r[0],boost:true},r[1]])(oilGain18(p,2,'Bonus action')),
 'New turn':p=>[{boost:false},'Bonus gain available.'],
 'Fit limb':p=>lv<3||p.o<1||p.cash<1||!p.name?'Need level 3, a wearer, 1 Oil and 1 CE.':[{lent:true,o:p.o-1,cash:p.cash-1},'Action · fitted '+p.name+'.'],
 'Remote upkeep':p=>!p.lent||!p.ally?'No limb or wearer cannot pay. Dormant while separated.':[{ally:p.ally-1},'Active until next wearer start.'],
 'Proliferate both':p=>lv<6||p.cash<2||!p.i&&!p.o?'Need a positive counter, level 6 and 2 CE.':(o=>[{o,peak:Math.max(o,p.peak),i:p.i?Math.min(3,p.i+1):0,cash:p.cash-2},'Eligible existing counters only.'])(p.o?Math.min(limit18(),p.o+1):0),
 'Scrape one':p=>!p.i?'No marks.':[{i:p.i-1},'Action · remove one.'],
 'End encounter':p=>[{i:0,seen:'',tag:'',boost:false},'Oil and peak carry over.'],
 'Long rest':p=>[{o:0,i:0,peak:0,seen:'',tag:'',lent:false,choices:'',boost:false,cash:cap},'Adaptations cleared.']
});
function anatomy18(n,virtual){
 let s=lv===20&&virtual?Math.max(10,n):n,huge=lv===20&&s>=10,large=lv>=13&&s>=6;
 return (huge?'Huge · 25':large?'Large · 20':'Normal · 15')+' ft';
}
const toll18=['Slip Between','Warp Space','Scions','Annihilator','Second Reach + toll','Reality Hunger','Exile','Annihilation Process','Distort','Consume'];
function voidPrice18(k,v,scion){
 let g=[1,3,6,9,9,11,15,18,18,18][k],q=[1,0,0,2,2,0,3,10,0,0][k],price=[1,2,3,1,2,4,6,12,fee,fee][k];
 if(lv<g||v>limit18()||v<q)return {err:'Need L'+g+', '+q+' real Void and stock within cap.'};
 if(scion&&![1,5,6].includes(k))return {err:'A Scion cannot reduce this bill.'};
 return {q,price:price-Number(scion)};
}
tool('e141',[S('k','Commitment',toll18,3),N('v','Real Void',7,0,15),C('virtual','Titan Manifest active'),C('scion','Sacrifice a live Scion')],p=>{
 let k=p.k,{q,err,price}=voidPrice18(k,p.v,p.scion);if(err)return warn(err);
 return pay(price)+metrics(['Before',anatomy18(p.v,p.virtual)],['After debit',anatomy18(p.v-q,p.virtual)],['Stock left',p.v-q],['Square changes',q>=2?1:0])+box(['Jump 10 ft','Jump 30 or STR shift 20','Two bodies · one attack order','Choice includes '+dmg(3,10),'If second hit lands · toll follows','6d10 or 8d10 vs summons and barriers','CHA protects the creature only',dmg(12,12),dmg(4+dice,10),dmg(7+dice,10)][k],k===4?'A miss costs 1 CE, no Void and no square. Use only without Extra Attack.':'Reach assumes room. Check defenses immediately, before income.');
});
scenario('e141','Load a shrinking Titan · L13',13,5,{v:7});
const voidTags18=['Destroyed summon or barrier','Actual CE drain','Spatial failure'];
sheet('e141','Name each square by a unique map coordinate. Record the toll only after the second hit. Manual edits cover reductions, out-of-turn gains and fit on the map. Real stock is the only spendable balance.',[purse18(),N('v','Real Void',6,0,15),S('k','Spend',toll18),T('spot','Square to change','B5'),T('marks','Altered squares','A4 / B3'),C('virt','Virtual floor active'),C('used','Virtual floor used this rest'),...voidTags18.map((n,j)=>C('f'+j,n+' used'))],p=>metrics(['Void',p.v],['If space permits',anatomy18(p.v,p.virt)],['Changes',safe(p.marks)||'None']),{
 ...Object.fromEntries(voidTags18.map((t,j)=>[t,p=>p['f'+j]?'Already paid this turn.':[{['f'+j]:true,v:Math.min(limit18(),p.v+1)},t+'.']])),
 'Pay and alter':p=>{let {q,price,err}=voidPrice18(p.k,p.v,false),u=p.marks;
 if(err||price>p.cash)return err||'Insufficient CE.';
 if(q>=2){if(!p.spot||p.spot.includes('/')||p.marks.split('/').map(keyOf).includes(keyOf(p.spot)))return 'Name an unused square.';u=[p.marks,p.spot].filter(Boolean).join(' / ');if(u.length>280)return 'Use shorter map coordinates.'}
 return [{v:p.v-q,cash:p.cash-price,marks:u,spot:''},toll18[p.k]+' · '+q+' Void'+(q>=2?' · '+p.spot:'')]},
 'Start virtual floor':p=>lv!==20||p.used?'Level 20, once per long rest.':[{virt:true,used:true},'One minute · anatomy only.'],
 'Next turn':p=>[{f0:false,f1:false,f2:false},'Income windows reopened.'],
 'End combat':p=>[{marks:'',spot:'',f0:false,f1:false,f2:false},'Restore terrain, check the remaining minute.']
});
const colors18=['White','Blue','Black','Red','Green'],abbr18='WUBRG',ranks18=()=>lv===20?15:lv>=18?10:pb+2;
const pairs18=['WU Azorius','UB Dimir','BR Rakdos','RG Gruul','GW Selesnya','WB Orzhov','UR Izzet','BG Golgari','RW Boros','GU Simic'];
const triples18=['WUG Bant','WUB Esper','UBR Grixis','BRG Jund','RGW Naya','WBG Abzan','URW Jeskai','BGU Sultai','RWB Mardu','GUR Temur'];
tool('e143',[...colors18.map((name,j)=>N('r'+j,name+' '+abbr18[j],3,0,3)),S('fix','Temporary rank',['None',...colors18]),S('a','Prepared pair 1',pairs18),S('b','Prepared pair 2',pairs18,1),S('c','Prepared triple',triples18)],p=>{
 let r=colors18.map((_,j)=>p['r'+j]),n=r.reduce((a,b)=>a+b,0),max=ranks18(),s=metrics(['Permanent ranks',n+' / '+max],['Balance',max-n]);
 if(n>max||lv===20&&n!==15||lv<3&&r.join('')!=='22000')return s+warn('Check level and budget','Levels 1–2 use 2, 2, 0, 0, 0. Level 20 uses all threes.');
 if(p.fix){if(lv<13||r[p.fix-1]===3||ce<2)return s+warn('Fixing needs level 13, room and 2 CE.');r[p.fix-1]++}
 let ready=label=>[...label.split(' ')[0]].every(c=>r[abbr18.indexOf(c)]>=2),names=n=>colors18.filter((_,j)=>r[j]>=n).join(', ')||'None';
 s+=box('Basics · '+names(1),lv>=9?'Signatures · '+names(3):'Signatures at level 9.');
 if(lv>=6){if(p.a===p.b)return s+warn('Prepare different pairs.');s+=table(['Prepared','Ranks'],[pairs18[p.a],pairs18[p.b],...(lv>=11?[triples18[p.c]]:[])].map(t=>[t,ready(t)?'Ready':'Dormant']))+box('Possible pairs · '+pairs18.filter(ready).length,pairs18.filter(ready).join(' · '))}
 if(lv>=15)s+=box(r.filter(v=>v>=2).length>=4?'Four-color switch available':'Need four colors at rank 2');
 if(lv>=18&&r.every(v=>v>=2))s+=box('Chromatic Convergence available','With Fixing if selected. Central radiant bonus mean 44 at three spheres.')+pay(12+(p.fix?2:0));
 else s+=box('Convergence needs L18 and all five colors at 2.',p.fix?'Pay 2 CE for this turn’s rank.':'');
 return s;
});
scenario('e143','Load five colors at rank 2 · L18',18,5,{r0:2,r1:2,r2:2,r3:2,r4:2});
sample('e143','Start with White and Blue · L1',()=>{profile(1,3);$('tool-e143').querySelector('.reset').click();setVals({'e143-r0':2,'e143-r1':2,'e143-r2':0,'e143-r3':0,'e143-r4':0})});
const spell18=p=>{
 let free=lv===20&&p.round>0&&!p['done'+p.lead],discount=!free&&lv>=15&&p.four&&p.last>0&&p.lead!==p.last-1&&!p.discount;
 return {free,discount,cost:free?0:Math.max(1,p.base-Number(discount))};
};
sheet('e143','Use the rank planner to check eligibility first. Enter the base bill for one ordinary color spell, including its normal action and HP requirements. One free lead per color over the whole minute. Tick each ordinary turn for the minute.',[purse18(),S('lead','Lead color',colors18),S('last','Previous lead',['None',...colors18]),N('base','Ordinary price',3,1,20),C('four','Four at rank 2'),C('discount','Switch used this turn'),C('used','WUBRG used this rest'),N('round','WUBRG turns left',0,0,10),...colors18.map((v,j)=>C('done'+j,v+' waiver used'))],p=>{
 let r=spell18(p);return metrics(['CE left',p.cash],['Quote',r.cost+' CE'],['Switch',r.discount?'Yes':'No'],['WUBRG',r.free?'Free + die if applicable':'No waiver'])+box('Unspent colors',colors18.filter((_,j)=>!p['done'+j]).join(', ')||'None');
},{
 'Cast spell':p=>{let r=spell18(p);if(r.cost>p.cash||lv<3&&p.lead>1)return 'Insufficient CE or color unavailable.';return [{cash:p.cash-r.cost,last:p.lead+1,discount:p.discount||r.discount,...(r.free?{['done'+p.lead]:true}:{})},colors18[p.lead]+' · '+r.cost+' CE'+(r.free?' · extra primary die if applicable.':'')]},
 'Begin WUBRG':p=>lv<20||p.used||p.round?'Level 20, once per rest.':[{round:10,used:true,done0:false,done1:false,done2:false,done3:false,done4:false},'Five first uses.'],
 'Next ordinary turn':p=>[{round:Math.max(0,p.round-1),discount:false},'Keep previous lead. Refresh switch.'],
 'Next encounter':p=>[{last:0,discount:false},'Clear previous lead. Check elapsed time.']
});
const maxMarks18=()=>pb+(lv>=11?2:0);
function cure18(p){
 let full=p.n===maxMarks18(),quarter=p.h*4<=p.max,pen=Math.floor(p.n/2),roll=p.n+2+(p.dom?dice:0),target=(p.dom?ddc:dc)+pen,low=Math.max(0,p.h-p.d);
 return {full,quarter,pen,roll,target,low,save:low>0&&full&&quarter};
}
tool('e156',[N('n','Symptoms',8,0,8),N('h','Current HP',50,1,9999),N('max','Maximum HP',200,1,9999),N('d','Actual Cure damage',39,0,9999),N('sv','CON total before penalty',20,-20,100),C('dom','Inside your active Ward'),C('miss','Miss')],p=>{
 if(lv<3)return lock(3,'The Cure');
 if(p.h>p.max||p.n>maxMarks18()||p.dom&&lv<18)return warn('Check HP, mark cap and Ward access.');
 let r=cure18(p);if(ce<2||p.miss)return pay(2)+box('No marks consumed.');
 return pay(2)+metrics(['On hit',dmg(r.roll,d18(),m)],['Full stack',r.full?'Yes':'No'],['Quarter before hit',r.quarter?'Yes':'No'],['Final HP',r.save&&p.sv<r.target?0:r.low])+box(r.save?'CON '+p.sv+' − '+r.pen+' vs DC '+(r.target-r.pen)+' · '+(p.sv<r.target?'drop to 0':'save'):'No threshold save',p.n>=3?'Healing blocked until your next turn starts. Zero HP uses ordinary survival rules.':'Existing marks consumed. Any new Touch follows resolution.');
});
scenario('e156','Load a full chart at one quarter · L11',11,4,{n:6,h:40,max:160,d:31,sv:18});
const marks18=(p,n)=>({n:clamp(p.n+n,0,maxMarks18()),ticks:n>0&&p.n<maxMarks18()?10:p.ticks});
sheet('e156','Use one named chart. Record a failed attack by subtracting 2 CE and keeping the Symptoms. Press Call to announce the selected behavior. At the end of the subject’s next ordinary turn resolve it. Tick the mark timer once per round at the award count. An order is still required to attack.',[purse18(),T('name','Subject and anchor','Guard · A3'),S('pick','Prediction',['Strike','Flee','Channel']),T('pending','Open prediction','None'),N('n','Symptoms',0,0,8),N('ticks','Rounds left',10,0,10),N('bodies','Patients',0,0,6),C('spent','Patient attack spent this round'),C('touch','Touch used on this subject this turn')],p=>metrics(['Symptoms',p.n+' / '+maxMarks18()],['Decline',Math.floor(p.n/2)+'d'+d18()],['Patient HP',lv<6?'—':Math.max(1,4*lv+5*m)],['Attacks left',lv>=6&&p.bodies&&!p.spent?1:0])+box('Chart',safe(p.pending)||'No pending call.'),{
 'Call':p=>!p.name||p.pending||p.name.length>245?'Name one subject and finish any open prediction.':[{pending:p.name+' · '+['Strike','Flee','Channel'][p.pick]},'Examined '+p.name+'.'],
 'Correct':p=>!p.pending?'No call.':[{...marks18(p,1),pending:''},p.pending+' correct.'],
 'Wrong':p=>!p.pending?'No call.':[{...marks18(p,-1),pending:''},p.pending+' wrong.'],
 'Void prediction':p=>!p.pending?'No call.':[{pending:''},'No change to marks.'],
 'Touch':p=>!p.cash||p.n>=maxMarks18()||p.touch?'Check CE, cap and once per subject.':[{...marks18(p,1),cash:p.cash-1,touch:true},'Mark added after hit.'],
 'Ward · add two':p=>lv<18?'Ward requires level 18.':[{...marks18(p,2)},'Unopposed or failed protection.'],
 'Cure hit':p=>lv<3||p.cash<2?'Needs L3 and 2 CE.':[{n:0,cash:p.cash-2,ticks:0},'Consume '+p.n+' before damage · CON penalty '+Math.floor(p.n/2)+'.'],
 'Patient attack':p=>lv<6||!p.bodies||p.bodies>(lv<11?1:pb)||p.spent?'Check bodies and shared allowance.':[{spent:true},'One attack. Remaining Patients use other actions.'],
 'New turn':p=>[{touch:false},'Touch available.'],
 'Tick round':p=>[{ticks:Math.max(0,p.ticks-1),n:p.ticks<=1?0:p.n,spent:false,touch:false},'Shared attack reopens.']
});
const slots18=()=>1+steps(lv,6,11,18);
tool('e159',[S('mode','Existing protection',['None','Basic','Hardened'],2),S('type','Packet',['Ordinary physical or elemental','Exceptional type','Domain damage']),N('hit','Incoming damage',36,0,9999),N('reduce','PB dice rolled',16),C('spent','Reduction used this round'),C('repeat','Matching scar from a prior round'),C('responded','Already mutated this round')],p=>{
 if(p.mode===2&&lv<11)return lock(11,'Hardening');
 let immune=p.mode===2&&!p.type,reduce=p.mode===2&&p.type&&!p.spent,real=immune?0:p.mode?Math.floor(Math.max(0,p.hit-(reduce?p.reduce:0))/2):p.hit;
 if(reduce&&(p.reduce<pb||p.reduce>pb*d18()))return warn('Enter a legal '+pb+'d'+d18()+' reduction.');
 return metrics(['Ordinary slots',slots18()],['Reduction',immune?'Immune':reduce?p.reduce:0],['Taken',real],['Data price',p.mode===2?2:p.mode])+box(!real?'No scar, mutation, Record, heal or retaliation':p.repeat&&!p.responded?'Compulsory choice · Pursuit or Carapace':'Record exposure or preserve the reaction',real&&p.mode&&lv>=3?'At next start, if above 0, heal '+diePool(1,d18(),m)+' once. '+(lv>=6?'Retaliation · '+dmg(2*steps(lv,6,11,18),d18(),m)+'.':''):'No scheduled healing.')+box('Carapace · '+diePool(1,d18(),pb)+' temporary HP','Half speed and no Dash. Pursuit instead gives 15 ft toward the cause and −2 AC against others.');
});
scenario('e159','Load a hardened fire Tag inside a Domain · L11',11,4,{type:2,repeat:true});
const tagFields18=['a','b','c','d'],scar18=['No scar','New scar','Prior scar','Pair spent'];
function tag18(p){
 let t=tagFields18[p.sel],name=keyOf(p[t]);
 if(!name||tagFields18.filter(z=>keyOf(p[z])===name).length!==1)return {err:'Use a different exact name on each active line.'};
 return {t,name,n:p[t+'d'],scar:p[t+'s'],installed:p[t+'i']};
}
function expose18(p,take){
 let {t,name,n,scar,err}=tag18(p);if(err)return err;
 if(take&&(p.block||p.react||p[t+'r']||!p.cash||n>=3))return 'Check reaction, lock, CE, Data cap and round.';
 let force=scar===2&&!p.changed,choice=p.body?'Carapace · half speed, no Dash':'Pursuit · −2 AC vs others';
 return [{[t+'s']:force?3:scar||1,[t+'d']:n+Number(take),[t+'r']:take||p[t+'r'],cash:p.cash-Number(take),react:p.react||take,changed:p.changed||force,...(force?{response:choice}:{})},name+(take?' · recorded':' · unrecorded')+(force?' · '+choice:'')];
}
function install18(p,h){
 let {t,name,n,installed,err}=tag18(p),used=tagFields18.filter(z=>p[z+'i']).length;
 if(err)return err;
 if((h===2&&lv<11)||n<h||installed===h||!p.cash||!installed&&used>=slots18()||p.bonus)return 'Check level, matching Data, available ordinary slot, bonus action and CE.';
 return [{[t+'i']:h,[t+'d']:n-h,cash:p.cash-1,bonus:true},name+(h===1?' · Basic':' · Hardened')];
}
sheet('e159','Choose a named Tag and one possible response before logging a harmful event. Use either exposure button exactly once for that event. A scar needs no purchase. Four active lines are provided. Keep additional names in the notes and swap lines when needed. End the response and the post-Maximum lock at the end of the designated next ordinary turn.',[purse18(),S('sel','Selected Tag',['A','B','C','D']),S('body','On a forced change',['Pursuit','Carapace']),T('response','Active response','None'),...tagFields18.flatMap(z=>[T(z,'Tag '+z.toUpperCase(),'One exact threat'),N(z+'d','Data '+z,0,0,3),S(z+'s','Scar '+z,scar18),S(z+'i','Install '+z,['None','Basic','Hardened']),C(z+'r','Recorded '+z+' this round')]),C('changed','Mutated this round'),C('react','Reaction used'),C('bonus','Bonus action used'),C('block','Record locked'),S('second','Second Maximum Tag',['A','B','C','D'],1),T('max','Maximum pair','Inactive'),T('more','Other Tags and morphology','Tag, Data, trait')],p=>metrics(['Slots used',tagFields18.filter(z=>p[z+'i']).length+' / '+slots18()],['Response',safe(p.response)||'None'],['Temporary pair',safe(p.max)||'None'])+table(['Tag','Data','Scar','Installation'],tagFields18.map(z=>[safe(p[z])||z.toUpperCase(),p[z+'d'],scar18[p[z+'s']],['—','Basic','Hardened'][p[z+'i']]])),{
 'Harmed · Record':p=>expose18(p,true),'Harmed · decline Record':p=>expose18(p,false),
 'Install Basic':p=>install18(p,1),'Install Hardened':p=>install18(p,2),
 'Next round':p=>[{...Object.fromEntries(tagFields18.flatMap(z=>[[z+'r',false],[z+'s',[0,2,2,0][p[z+'s']]]])),changed:false},'Scars advance. No lock removed.'],
 'Start own turn':p=>[{react:false,bonus:false},'Action budget reset. Check scheduled healing.'],
 'Invoke Maximum':p=>{let a=tag18(p),b=tag18({...p,sel:p.second});if(a.err||b.err||a.t===b.t||!a.n||!b.n||p.cash<10||lv<18||p.bonus||p.max||a.name.length+b.name.length>260)return 'Need two distinct funded names, L18, bonus action and 10 CE.';
 return [{[a.t+'d']:0,[b.t+'d']:0,max:a.name+' + '+b.name,bonus:true,cash:p.cash-10},'Two Basic slots · +3d12 on unarmed hits.']},
 'Maximum ends':p=>!p.max?'No Maximum.':[{max:'',block:true},'One exhaustion. Block new records through next ordinary turn.'],
 'Response expires':p=>[{response:''},'Remove the response and its drawback.'],
 'Lock expires':p=>[{block:false},'End of designated turn.'],
 'Clear encounter scars':p=>[{...Object.fromEntries(tagFields18.flatMap(z=>[[z+'s',0],[z+'r',false]])),changed:false},'Keep installations and Data.']
});
const store18=()=>({cost:Math.max(1,Math.min(lv>=18?4:lv>=11?5:6,fee-14)),radius:Math.max(dist,lv>=18?120:lv>=11?90:0),actions:1+steps(lv,11,18),slots:lv>=18?Math.max(1,pb+m):pb});
tool('e162',[N('staff','Staff still standing',2),N('bodies','Remains',2),N('roll','Search d20',11,1,20),N('bonus','Skill bonus',4,-5,50),N('fails','Prior failures',2,0,20),N('move','Movement left',15),N('door','Path to Exit in ft',10,0,999)],p=>{
 let t=store18(),n=Math.min(pb,Math.floor(p.bodies/2)),s=metrics(['Shelf HP',lv*5],['Cart hit',diePool(1,d18(),m)],['Item cap',t.slots]);
 if(lv<3)return s+lock(3,'Closing Shift');
 let r=p.roll+p.bonus+Math.min(p.fails*2,6),ok=r>=ddc;
 return s+pay(t.cost)+metrics(['Floor',t.radius+' ft'],['Next Closed',p.staff+n+' Staff'],['Shared actions',p.staff+n?t.actions:0],['Strike',dmg(2,d18(),m)])+box('Search '+r+' vs '+ddc+' · '+(ok?p.move>=p.door+5?'can exit':'door too far':'failed'),ok?'Pay path plus 5 ft. Clear failure bonus.':'Next bonus +'+Math.min(6,2*(p.fails+1))+'.')+box('Scavenge · choose one','Heal '+diePool(1,d18(),pb)+', erect '+(3*lv)+' HP barricade, repair '+diePool(2,d18(),m)+' or dispose at Warehouse.');
});
scenario('e162','Load the moving exit · L18',18,5,{door:25,roll:12},700);
const phases18=['Outside','Open','Warning','Closed'];
sheet('e162','Track the shared floor and one named scavenger or searcher. Select a new person by editing the name, personal failure count and Scavenged flag together. Use Advance once per count 20. Mark a single Restocking choice on Open. Check the Domain timer and Focus at the table.',[purse18(),S('phase','Phase',phases18),N('staff','Staff',0,0,9999),N('bodies','Remains',0,0,9999),N('budget','Shared actions left',0,0,3),N('cycles','Nights elapsed',0),T('who','Personal record','Search or scavenge'),N('fails','Failures on this searcher',0,0,3),C('spent','Scavenged this Open'),C('restocked','Dawn choice used'),T('map','Settlements and watcher','A4 · west shelf')],p=>metrics(['Phase',phases18[p.phase]],['Staff',p.staff],['Next reinforcements',Math.min(pb,Math.floor(p.bodies/2))],['Search bonus','+'+2*p.fails])+box(p.phase===3?p.budget+' shared actions left':p.phase===2?'Reactions toward shelter at L6+':p.phase===1?'Search, haul or scavenge':'Closing Shift · '+store18().cost+' CE','Staff AC '+(12+pb)+' · '+4*lv+' HP · speed 30 ft.'),
{
 'Open store':p=>lv<3||p.phase||p.cash<store18().cost?'Requires L3, no store and enough CE.':[{phase:1,staff:pb,bodies:0,budget:0,spent:false,restocked:false,cycles:0,fails:0,cash:p.cash-store18().cost},'All Stranded. Place three Nodes.'],
 'Advance':p=>{if(!p.phase||p.cycles>=999)return 'Open the store first or check duration.';
 if(p.phase===1)return [{phase:2},'Warning. Resolve willing reactions.'];
 if(p.phase===2){let n=Math.min(pb,Math.floor(p.bodies/2)),staff=p.staff+n;if(staff>9999)return 'Check Staff count.';return [{phase:3,staff,budget:staff?store18().actions:0,cycles:p.cycles+1},'Closed · '+n+' additional, priority to Remains.']}
 return [{phase:1,spent:false,restocked:false,budget:0},'Open. Release grapples and reset scavenging.']},
 'Staff action':p=>p.phase!==3||!p.staff||!p.budget?'No shared action available.':[{budget:p.budget-1},'Move, then Strike or Removal.'],
 'Staff falls':p=>!p.phase||!p.staff||p.bodies===9999?'No valid defeat.':[{staff:p.staff-1,bodies:p.bodies+1,budget:p.staff===1?0:p.budget},'Mark Remains. Damage cannot remove the marker.'],
 'Scavenge':p=>p.phase!==1||p.spent?'One Scavenge per person each Open.':[{spent:true},p.who+' scavenged.'],
 'Dispose at Warehouse':p=>p.phase!==1||p.spent||!p.bodies?'Need Open, Remains and unused Scavenge.':[{spent:true,bodies:p.bodies-1},'Spent local Scavenge to dispose.'],
 'Restock · remove marker':p=>p.phase!==1||!p.bodies||lv<11||p.restocked?'Need 11+, unused dawn choice and Remains.':[{bodies:p.bodies-1,restocked:true},'Removed one marker.'],
 'Failed search':p=>p.phase!==1?'Open Hours only.':[{fails:Math.min(3,p.fails+1)},'Personal bonus rises to cap.'],
 'Successful search':p=>p.phase!==1?'Open Hours only.':[{fails:0},'Personal door. Pay movement now.'],
 'End Domain':p=>!p.phase?'Store closed already.':[{phase:0,budget:0,bodies:0,staff:0,fails:0,spent:false},'Two exhaustion levels. Burnout '+(rf>=1000?3:rf>=500?5:10)+' rounds.']
});
function download(name,value){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}

const localSheet = session17.get(current);
if (localSheet && $('saveWork')) {
  const keys=['level','mod','ref','cash','bonus','rival','die'];
  $('saveWork').onclick=()=>{
    const profile=Object.fromEntries(keys.map(k=>[k,$(k).value]));
    const data={format:'ritual-worksheet-1',id:current,profile,book:localSheet.save()};
    download(current+'-worksheet.json',JSON.stringify(data,null,2));
    $('workResult').textContent='Saved this profile and its log.';
  };
  $('loadWork').onchange=async e=>{
    const file=e.target.files[0]; if(!file)return;
    e.target.value='';
    try {
      if(file.size>3000000)throw Error();
      const data=JSON.parse(await file.text());
      if(data.format!=='ritual-worksheet-1' || data.id!==current)throw Error();
      const valid={};
      for (const key of keys) {
        const el=$(key), s=data.profile[key];
        if(typeof s!=='string'||s.length>8)throw Error();
        if (el.tagName==='SELECT') {
          if(!Array.from(el.options).some(o=>o.value===s))throw Error();
        } else if(s!==''&&(!Number.isInteger(+s)||+s<+el.min||+s>+el.max))throw Error();
        valid[key]=s;
      }
      const restore=localSheet.validate(data.book);
      setVals(valid);globals();restore();render();
      $('workResult').textContent='Restored the worksheet and profile.';
    } catch {
      $('workResult').textContent='Choose a valid worksheet saved from this technique.';
    }
  };
} else if ($('checkpoint17')) $('checkpoint17').hidden=true;

function recalculate(){globals();Object.values(configs).forEach(fn=>fn())}
function render(){window.ritualRefresh()}
window.addEventListener('ritual-profile',recalculate);
recalculate();
})();
