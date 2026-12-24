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
function registry(prefix,name,initial,validate,paint){
 let state=copy(initial),hist=[];
 function apply(next,msg){
  hist.push(state);if(hist.length>40)hist.shift();state=next;
  if(state.log)state.log=[msg,...state.log].slice(0,200);
  tell(prefix,msg);paint(state);$(prefix+'Undo').disabled=false;
 }
 function update(fn,msg){let next=copy(state);fn(next);apply(next,msg)}
 $(prefix+'Undo').disabled=true;
 on(prefix+'Undo',()=>{if(!hist.length)return;state=hist.pop();paint(state);tell(prefix,'Last edit undone. Check your sheet.');$(prefix+'Undo').disabled=!hist.length});
 on(prefix+'Save',()=>download('Ritual-15-'+name+'.json',JSON.stringify({archive:'ritual15-'+name,version:1,data:state},null,2)));
 on(prefix+'Load',()=>$(prefix+'File').click());
 $(prefix+'File').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{const d=JSON.parse(await file.text());if(d.version!==1||d.archive!=='ritual15-'+name||!validate(d.data))throw Error('Invalid');
  apply(d.data,'Opened '+file.name+'. Undo restores the previous register.')}
  catch{tell(prefix,'Could not read a valid Batch 15 '+name+' file. Your existing entries are unchanged.',true)}
  finally{e.target.value=''}
 };
 return {get:()=>state,edit:update,paint:()=>paint(state)}
}
const str=(s,n=500)=>typeof s==='string'&&s.length<=n,unique=v=>new Set(v.map(keyOf)).size===v.length;
function crValue(input){
 let t=String(input).trim().replace('¼','1/4').replace('½','1/2').replace('⅛','1/8');
 if(['1/4','1/2','1/8'].includes(t))return 1/Number(t.slice(2));
 if(!/^(?:\d+|\d*\.\d+)$/.test(t))return NaN;
 let n=+t;return n>=0&&((Number.isSafeInteger(n)&&n<=999)||[.125,.25,.5].includes(n))?n:NaN
}
const crTxt=n=>({0.125:'⅛',0.25:'¼',0.5:'½'}[n]??String(n)),price=n=>Math.max(1,Math.ceil(n)),signN=n=>Math.max(0,n);
const strain=w=>w>=10?'passed':(w<=0?3:w<=4?2:1)+' exhaustion',step=()=>lv>=6?20:10;
function strip(title,labels,values,tail=''){
 const max=Math.max(1,...values);let height=labels.length*35+12;
 return '<div class="ballistic"><svg role="img" aria-label="'+safe(title+'. '+labels.map((t,j)=>t+' '+values[j].toFixed(2)).join(', '))+'" viewBox="0 0 292 '+height+'">'+labels.map((t,j)=>'<g transform="translate(0,'+(j*35+6)+')"><text x="1" y="17">'+safe(t)+'</text><rect x="72" y="6" rx="3" width="145" height="12" fill="var(--rule)"/><rect x="72" y="6" rx="3" width="'+(145*values[j]/max)+'" height="12" fill="'+(j?'var(--ink)':'var(--mint)')+'"/><text text-anchor="end" x="287" y="17">'+values[j].toFixed(2)+tail+'</text></g>').join('')+'</svg></div>'
}
if(current==='e004'){
tool('e004',[N('base','Class HP · new CON',27,1,99999),N('body','Vessel maximum',18,1,99999),S('step','Transfer point',['Just finished transfer rest','Full rest in residence','Original body · no transfer','Transfer invalid or interrupted']),S('a','Native reflex',['Warden','Courier','Pursuer'],1),S('b','Rehearsal from 6',['Warden','Courier','Pursuer']),S('react','Response to visible hit',['Follow native','Suppress for PB','Follow rehearsal','Pair both · 1 CE','Quiet native at 18','Quiet rehearsal at 18','Keep reaction']),N('dmg','Damage before response',9,0,99999),N('roll','Warden d6',4,1,6),C('ally','An adjacent ally takes the hit'),C('pinned','Unable to walk away')],p=>{
 if(p.step===3)return warn('No transplant','Old body and records stay in place. No transfer CE. Apply only earned rest benefits.');
 let natural=p.step===2,hp=natural?p.base:Math.min(p.body,p.base),cost=p.step===0?1:0;
 let s=metrics(['HP ceiling',hp],['Stability trigger',Math.ceil(hp/5)+' HP'],['Prepared limit',lv>=3?pb:'—'],['After rest cost',currency(cost)]);
 if(cost>ce)return s+warn('Transfer cannot finish');
 s+=box(natural?'Original body':p.step===0?'Transfer complete · wait another rest':lv<3?'Theft not yet available':'One eligible theft if still unused',natural?'Your reflex is available. No donor.':'Mental scores, class Hit Dice and reserve stay yours.');
 if([2,3,5].includes(p.react)&&lv<6)return s+lock(6,'Rehearsal');
 if([2,3,5].includes(p.react)&&p.a===p.b)return s+warn('Choose two different reflexes');
 if(p.react===3&&lv<11)return s+lock(11,'Split instinct');
 if([4,5].includes(p.react)&&lv<18)return s+lock(18,'Composure');
 cost+=+(p.react===3);if(cost>ce)return s+pay(cost);
 let abilities=[[p.a],[],[p.b],[p.a,p.b],[p.a],[p.b],[]][p.react],reduce=p.react===1?pb:abilities.includes(0)?p.roll+pb:0;
 let hit=Math.max(0,p.dmg-reduce),left=p.ally?hp:Math.max(0,hp-hit),tellShown=!natural&&[0,2,3].includes(p.react);
 return s+metrics(['Damage taken',hit],['Your HP from full',left],['Total CE cost',cost],['CE left',ce-cost])+box(p.react===6?'Reaction available':tellShown?'Habit visible · Insight DC 30':'No special tell check',[
 p.ally?'Damage goes to the ally.':'Damage goes to you.',abilities.includes(1)?p.pinned||!left?'No step.':'Move up to 15 ft if able. Other enemies may react.':'',abilities.includes(2)&&left?'Next personal hit on the attacker gets +'+pb+' damage by the end of your next turn.':'',!p.ally&&hit>=Math.ceil(hp/5)?'If maintaining a Domain, check Stability or collapse on incapacitation.':''].join(' '));
});
sample('e004','Load the courier · Lv 3',()=>{profile(3,3);$('tool-e004').querySelector('.reset').click()});
sample('e004','Protect and leave · Lv 11',()=>{profile(11,5);$('tool-e004').querySelector('.reset').click();setVals({'e004-base':90,'e004-body':65,'e004-step':1,'e004-react':3,'e004-ally':true,'e004-dmg':17})});
function bodyOK(d){return d&&Array.isArray(d.rows)&&d.rows.every(x=>x&&str(x.name,100)&&str(x.donor,85)&&x.name.trim()&&x.donor.trim()&&str(x.note,240)&&['Trait','Technique','Action'].includes(x.kind)&&typeof x.ready==='boolean')&&unique(d.rows.map(x=>x.donor))&&unique(d.rows.filter(x=>x.ready).map(x=>x.name))}
const bStore=registry('b','library',{rows:[]},bodyOK,drawBody);
function drawBody(d){
 let n=d.rows.filter(r=>r.ready).length,max=lv>=3?pb:0;
 say('bCount',d.rows.length+' recorded · '+n+' / '+max+' prepared');
 put('bRows',(n>max?warn('Too many prepared for this level','Uncheck '+(n-max)+' before play. Your catalogue is preserved.'):lv<3?lock(3,'Skill Theft'):'')+(d.rows.length?d.rows.map((x,j)=>'<div class="learned"><label><input type="checkbox" data-prep="'+j+'" '+(x.ready?'checked':'')+' aria-label="Prepare '+safe(x.name)+'">'+(x.ready?'Prepared':'Dormant')+'</label><div><span class="paper">'+(x.ready?'Prepared':'Dormant')+'</span><b>'+safe(x.name)+'</b><div class="soft">'+safe(x.donor)+' · '+safe(x.kind)+'</div></div><div class="soft">'+safe(x.note)+'</div><button data-del="'+j+'" aria-label="Remove entry '+(j+1)+'">Remove</button></div>').join(''):'<p class="empty soft">No donors recorded. You still have the original reflex.</p>'));
}
function addDonors(rows){
 if(lv<3)return tell('b','Skill Theft begins at 3. Raise the preview level first.',true);
 let old=bStore.get().rows,good=rows.filter(x=>!old.some(v=>keyOf(v.donor)===keyOf(x.donor)));
 if(!good.length)return tell('b','Already recorded. One feature per donor.',true);
 bStore.edit(o=>o.rows.push(...good),'Recorded '+good.length+(good.length===1?' donor.':' donors.')+' Prepare eligible entries at the end of a long rest.')
}
$('bForm').onsubmit=e=>{e.preventDefault();if(!val('bDonor')||!val('bName'))return tell('b','Provide a donor and a feature.',true);let l=bStore.get().rows.length;addDonors([{name:val('bName'),donor:val('bDonor'),kind:val('bKind'),note:val('bNote'),ready:false}]);if(bStore.get().rows.length>l)e.target.reset()};
$('bRows').onchange=e=>{
 let j=e.target.dataset.prep;if(j==null)return;let rows=bStore.get().rows,check=e.target.checked;
 if(check&&(lv<3||rows.filter(x=>x.ready).length>=pb||rows.some(x=>x.ready&&keyOf(x.name)===keyOf(rows[j].name)))){
 e.target.checked=false;return tell('b','Preparation limit or duplicate feature. Unprepare one first.',true)}
 bStore.edit(o=>o.rows[j].ready=check,(check?'Prepared ':'Set aside ')+rows[j].name+'. No resource refresh.');
};
$('bRows').onclick=e=>{const j=e.target.dataset.del;if(j==null)return;bStore.edit(o=>o.rows.splice(+j,1),'Entry removed as a correction. Undo restores it.')};
on('bDemo',()=>addDonors([['Courier','Cursed Cannon','e007 · 1 CE · action'],['Caretaker','Cursed Spirit Manipulation','e009 · begin without the donor’s roster'],['Exile','Ten Shadows','e035 · earn your own victories'],['Cartographer','Zero Gravity','QC · 1 CE · touch']].map(([donor,name,note])=>({donor,name,note,kind:'Technique',ready:false}))));
on('bRest',()=>bStore.edit(o=>o.rows.forEach(x=>x.ready=false),'Catalogue retained. Prepare a new list at the end of a long rest.'));
configs.bodyRegister=bStore.paint;
}
if(current==='e007'){
const blast=()=>lv>=15?12:lv>=11?10:lv>=6?8:lv>=3?6:3,dieSide=()=>lv>=18?10:8;
const coverValues=[0,2,5,Infinity],covers=['Open','Half · +2','Three-quarters · +5','Total · blocked'];
function expected(ac,bonus,count,dis=false,bf=false){
 let n=Math.min(19,Math.max(1,21+bonus-ac)),p=n/20,crit=.05;
 if(dis){p*=p;crit*=crit}
 return {p,crit,avg:(p+crit*(bf?1.2:1))*count*(dieSide()+1)/2}
}
const percent=p=>String(+(100*p).toFixed(2))+'%';
tool('e007',[N('ac','Uncovered AC',15,1,100),N('dist','Distance · ft',65,1,9999),S('cover','Best cover',covers,2),C('moved','Already moved or speed below 10 ft'),C('close','Nearby enemy imposes disadvantage'),C('domain','Inside my active Domain'),C('bf','Include standard Black Flash chance'),N('roll','Natural d20 kept',6,1,20),N('guide','Guidance paid',0,0,100),C('over','Improved Output unlocked · CE 18+'),N('guests','Domain targets',3,0,3)],p=>{
 let size=dieSide(),mod=pb+m,dist=p.domain?225:150,range=dist*4,extra=p.domain?dice:0,base=blast()+extra,n=base-1;
 if(p.domain&&lv<18)return lock(18,'Il Gran Dolce');
 let s=metrics(['Dice',base+'d'+size],['Base cost','1 CE'],['Attack',sign(mod)],['Range',dist+'/'+range]);
 if(lv>=11){let u=base+signN(m);s+=box('Charged cone · '+u+'d'+size,(u*(size+1)/2).toFixed(1)+' mean on failure. DEX DC '+(p.domain?ddc:dc)+'. '+dist+' ft, one action now and release next turn.')}
 if(lv>=18){let d=12+dice;s+=box('Domain preview · '+p.guests+' servings',d+'d10 per creature, '+(p.guests*d*5.5).toFixed(1)+' total mean before protection. DEX DC '+ddc+' if protected. Opening cost '+fee+' CE separately.')}
 if(p.cover===3||p.dist>range)return s+warn('No legal shot',p.cover===3?'Total cover blocks mobile, braced and split fire.':'Beyond maximum range.');
 if(p.guide&&(lv<6||p.guide>5&&!p.over))return s+(lv<6?lock(6,'Guided Shell'):warn('Ordinary guidance is capped at 5 CE'));
 if(ce<1+p.guide)return s+pay(1+p.guide);
 let legal=!p.moved&&p.dist<=dist,dis=p.close||p.dist>dist,ac=p.ac+coverValues[p.cover],mobile=expected(ac,mod,base,dis,p.bf),braced=expected(p.ac,mod,n,p.close,p.bf);
 s+=strip('Average damage without Guidance',legal?['Mobile','Braced']:['Mobile'],legal?[mobile.avg,braced.avg]:[mobile.avg]);
 s+=box('Mobile · '+percent(mobile.p)+' to hit · AC '+ac,base+'d'+size+' before a critical. '+(dis?'Disadvantage. ':'')+'Forecast excludes Guidance.');
 if(legal)s+=box('Braced · '+percent(braced.p)+' to hit · AC '+p.ac,n+'d'+size+' before a critical. '+(braced.avg>mobile.avg?'Higher expected damage, if you can stay put.':'Keep the movement on this line.'));
 else s+=warn('Cannot brace',p.moved?'Keep at least 10 ft of movement and spend none before firing.':'Outside normal range.');
 let total=p.roll+mod+p.guide,result=v=>p.roll===1?'miss':p.roll===20?'critical':total>=v?'hit':'miss';
 return s+box('Test roll · '+p.roll+' '+sign(mod)+' + '+p.guide+' = '+total,'Mobile '+result(ac)+(legal?', braced '+result(p.ac):'')+'. '+currency(1+p.guide)+'. Commit CE before learning the result.');
});
sample('e007','Load the marble counter · Lv 6',()=>{profile(6,4);$('tool-e007').querySelector('.reset').click()});
sample('e007','Serve three targets · 300 points',()=>{profile(18,5,300);$('tool-e007').querySelector('.reset').click();$('e007-domain').checked=true});
const opt=(list)=>list.map((o,j)=>'<option value="'+j+'">'+o+'</option>').join(''),gRows=Array.from({length:6},(_,i)=>i);
put('gRows',gRows.map(j=>'<div class="fireline" id="lane'+j+'"><div class="tag">'+String.fromCharCode(65+j)+'</div><label>AC<input type="number" id="ac'+j+'" value="15" min="1" max="100" aria-label="Target '+(j+1)+' AC"></label><label>Cover<select id="cov'+j+'" aria-label="Target '+(j+1)+' cover">'+opt(covers)+'</select></label><label>Range<select id="ran'+j+'">'+opt(['Normal','Long','Out of reach'])+'</select></label><label>Dice<input id="dice'+j+'" type="number" value="'+(j===0?7:j===1?5:1)+'" min="1" max="200"></label><label>Guide CE<input id="gui'+j+'" type="number" min="0" max="5" value="0"></label><output id="rate'+j+'"></output></div>').join(''));
function layout(){
 let t=+val('gN'),inside=$('gDomain').selectedIndex>0,output=$('gPower').selectedIndex>0,bf=$('gBF').selectedIndex>0;
 return {t,inside,output,bf,d:blast()+(inside?dice:0)+(output?Math.ceil(blast()/2):0)}
}
function rangeForecast(){
 let {t,inside,output,bf,d}=layout(),sum=0,spent=output?4:2,total=0,valid=true,allMiss=1,errors=[];
 say('gCount','PB '+pb+' · '+d+'d'+dieSide()+' available');
 if(lv<3)errors.push('Grape Shot requires level 3.');
 if(t>Math.min(pb,d))errors.push('Target count exceeds the legal maximum of '+Math.min(pb,d)+'.');
 if(inside&&lv<18)errors.push('Domain unavailable before 18.');
 if(output&&(lv<11||m<5))errors.push('Power requires the unlock and CE score 20. Use level 11+ and modifier +5 or higher for this model.');
 for(let i of gRows){show('lane'+i,i<t);if(i>=t)continue;
  let a=num('ac'+i),c=+val('cov'+i),r=+val('ran'+i),n=num('dice'+i),g=num('gui'+i);sum+=n;spent+=g;
  if(c===3||r===2||lv<6&&g){valid=false;say('rate'+i,lv<6&&g?'Guide at 6':'No line');continue}
  let z=expected(a+coverValues[c],pb+m+g,n,r===1,bf);total+=z.avg;allMiss*=1-z.p;
  say('rate'+i,percent(z.p)+' · '+z.avg.toFixed(2)+' avg');
 }
 if(!valid)errors.push('Resolve blocked targets or unavailable guidance.');
 if(sum!==d)errors.push(sum>d?'Remove '+(sum-d)+' excess dice.':'Allocate '+(d-sum)+' remaining dice.');
 if(spent>ce)errors.push('Short by '+(spent-ce)+' CE for the plan.');
 put('gResult',metrics(['Dice assigned',sum+' / '+d],['CE planned',spent],['CE available',ce])+ (errors.length?warn('Adjust the split',errors.join(' ')):metrics(['Total mean',total.toFixed(2)],['At least one hit',percent(1-allMiss)],['Remaining CE',ce-spent])+box('One pool divided · '+sum+'d'+dieSide(),'Roll one attack per target in order. Apply criticals separately. No shot receives another share.')));
}
function even(){let {t,d}=layout();for(let i=0;i<t;i++)$('dice'+i).value=Math.max(1,Math.floor(d/t)+Number(i<d%t));rangeForecast()}
on('gEven',even);
function loadRange(high){
 profile(high?18:6,high?5:4,high?1000:1,high?'':5);
 $('gN').value=high?6:3;$('gDomain').selectedIndex=+high;$('gPower').selectedIndex=0;$('gBF').selectedIndex=0;
 for(let i of gRows){setVals({['ac'+i]:15,['cov'+i]:0,['ran'+i]:0,['gui'+i]:!high&&i===0?2:0})}
 even();if(!high)setVals({dice0:5,dice1:2,dice2:1});render()
}
on('gDemo',()=>loadRange(false));
on('gBig',()=>loadRange(true));
$('desk-e007').addEventListener('input',rangeForecast);
$('desk-e007').addEventListener('change',rangeForecast);
configs.range=rangeForecast;
}
if(current==='e009'){
tool('e009',[S('kind','Target',['Independent Cursed Spirit','Generic Undead','Undead tagged as Cursed Spirit','Ordinary non-Humanoid','PC, bound, conjured or claimed']),T('cr','CR · default 1','1/4, 1/2, 3, 15…'),S('mode','Attempt',['Falls to 0 · reaction','Remains in time · action','Living creature · action','Domain event · hostile inside']),N('range','Distance in feet',30,0,9999),C('path','Perceived with clear path',true),C('inside','Ordinary attempt inside my Domain'),C('protected','Protected during Domain event'),N('save','Target save total',12,-50,100),C('lr','Uses Legendary Resistance if eligible'),N('con','Your CON total',13,-50,100),N('owned','Total owned',19,0,999999),N('high','Lifetime high',19,0,999999),N('wis','Your WIS total',4,-50,100)],p=>{
 let cr=crValue(p.cr||'1'),event=p.mode===3,tag=p.kind===0||p.kind===2,undead=[1,2].includes(p.kind),inside=event||p.inside;
 if(!Number.isFinite(cr))return warn('A real CR is required','Use a whole CR, 1/8, 1/4 or 1/2.');
 if(inside&&lv<18)return lock(18,'Procession');
 if(p.high<p.owned)return warn('Lifetime high cannot be below the number owned.');
 let s='';
 if(event){
  let ok=p.protected&&(p.save>=ddc||p.lr);
  if(!undead||cr>=pb||ok)return box((ok?'Half of ':'')+(8+dice)+'d10 necrotic','No absorption. '+(p.protected?'CHA DC '+ddc+'. ':'')+'Assumes an active, unsuppressed event. No extra CE.');
  s=box('Domain absorbs · no added CE','Independent Undead below PB. Bypass ordinary acquisition and active capacity.');
 }else{
  if(!tag)return warn('Ineligible prey','Check the curse tag, original identity and first claimant. Do not spend CE.');
  if(!p.path||p.range>(inside?180:120))return warn('Out of reach','No payment.');
  if(p.mode===2&&cr>=pb)return warn('CR must be below '+pb,'Wait for a legal claim at 0 HP.');
  s=pay(1);if(ce<1)return s;
  if(p.mode===2&&(p.save>=(inside?ddc:dc)||p.lr))return s+warn('Target resists · no orb','The action and CE are spent.');
  s+=box(p.mode===2?'Failed WIS save · orb formed':'Automatic orb at 0 HP',p.mode===0?'Reaction used.':'Action used.');
  if(cr>lv&&p.con<5+cr)return s+warn('Failed CON DC '+(5+cr),'Lose the orb, gain 2 exhaustion and take '+cr+'d12 necrotic. Collection unchanged.');
 }
 let n=p.owned+1,h=Math.max(n,p.high),check=n>p.high&&n%step()===0,ready=event||cr<=lv;
 return s+box(ready?'Ready · add one':'CON DC '+(5+cr)+' met · resting',ready?'The new spirit is stored.':'Unavailable until a short or long rest.')+metrics(['Owned',n],['High',h],['Next threshold',(Math.floor(h/step())+1)*step()],['Summon price',price(cr)+' CE'])+box(check?'DC 10 Wisdom · '+strain(p.wis):'No new strain check',inside?'Summon for 0 while Procession holds.':'Check costs separately.',check&&p.wis<10);
});
sample('e009','Take the twentieth spirit · Lv 6',()=>{profile(6,4);$('tool-e009').querySelector('.reset').click();$('e009-cr').value='8'});
sample('e009','Risk Flame · Lv 11',()=>{profile(11,5);$('tool-e009').querySelector('.reset').click();setVals({'e009-cr':'15','e009-con':19,'e009-owned':3,'e009-high':4})});
sample('e009','Protected Undead · 500 points',()=>{profile(18,5,500);$('tool-e009').querySelector('.reset').click();setVals({'e009-mode':3,'e009-kind':1,'e009-cr':'5','e009-save':20,'e009-protected':true})});
const selected=new Set(),states=['Ready','Active','Resting','Worn'],extPrices=[4,3,5,10],validExt=x=>x===null||x&&str(x.who,70)&&str(x.text,260)&&Number.isInteger(x.type)&&x.type>=0&&x.type<=3;
function rosterOK(d){
 return d&&Number.isSafeInteger(d.high)&&d.high>=0&&Array.isArray(d.rows)&&d.high>=d.rows.length&&Array.isArray(d.spent)&&d.spent.every(x=>str(x,70))&&Array.isArray(d.log)&&d.log.every(x=>str(x,100000))
 &&d.rows.every(x=>x&&str(x.name,70)&&x.name.trim()&&str(x.block,240)&&x.block.trim()&&str(x.note,240)&&Number.isFinite(x.cr)&&x.cr===crValue(x.cr)&&Number.isInteger(x.hp)&&Number.isInteger(x.max)&&x.hp>=1&&x.hp<=x.max&&x.max<=99999&&states.includes(x.state))&&d.rows.filter(x=>x.state==='Worn').length<=1&&unique([...d.spent,...d.rows.map(x=>x.name)])&&validExt(d.held)&&(d.mini===null||d.mini&&validExt(d.mini.ext)&&[30,60].includes(d.mini.range)&&Number.isInteger(d.mini.d)&&d.mini.d>0&&d.mini.d<=1998);
}
const rStore=registry('r','roster',{rows:[],spent:[],log:[],high:0,held:null,mini:null},rosterOK,drawRoster);
const xName=x=>safe(x.who)+' · '+safe(x.text)+' · '+safe($('rType').options[x.type]?.textContent||'Choose action type'),rActive=o=>o.rows.filter(x=>x.state==='Active').length;
function drawRoster(o){
 const total=o.rows.length,active=rActive(o),lim=Math.max(1,m),locked=o.rows.filter(x=>x.state==='Resting').length;
 for(let k of selected)if(!o.rows.some(x=>x.name===k))selected.delete(k);
 say('rCount',total+' owned · '+active+' / '+lim+' active');
 $('rHigh').value=o.high;
 put('rStats',metrics(['Ready',o.rows.filter(x=>x.state==='Ready').length],['Resting',locked],['Highest count',o.high],['Next strain',(Math.floor(o.high/step())+1)*step()],['Permanent losses',o.spent.length])+(active>lim?warn('Over capacity · recall '+(active-lim),'A profile change preserves the register until you correct it.'): ''));
 put('rRows',o.rows.length?o.rows.map((x,j)=>'<div class="rosterline"><label class="pick"><input type="checkbox" data-choose="'+j+'" '+(selected.has(x.name)?'checked':'')+' aria-label="Select '+safe(x.name)+'">#'+(j+1)+'</label><div><b>'+safe(x.name)+'</b><div class="soft">'+safe(x.block)+' · CR '+crTxt(x.cr)+' · '+price(x.cr)+' CE</div><span class="paper">'+x.hp+' / '+x.max+' HP · '+safe(x.note)+'</span></div><span class="tag">'+x.state+'</span><label class="hpbox">Max HP<input type="number" data-maxhp="'+j+'" min="1" max="99999" value="'+x.max+'"></label><label class="hpbox">HP / '+x.max+'<input data-hp="'+j+'" type="number" min="1" max="'+x.max+'" value="'+x.hp+'"></label><label class="note">Charges, orders, uses<input data-note="'+j+'" maxlength="240" value="'+safe(x.note)+'" placeholder="Recharge, slot or turn"></label></div>').join(''):'<p class="empty soft">No spirits on file. Add a real capture or test the three examples.</p>');
 put('rHeld',(o.mini?box('Held miniature · '+o.mini.d+'d12 · '+o.mini.range+' ft','Fire for 5 CE within 1 minute. '+(o.mini.ext?'On firing replace the held action with '+xName(o.mini.ext)+'.':'No new extraction chosen.')):'')+(o.held?box('One extraction held',xName(o.held)):''));
 show('rFire',!!o.mini);show('rExpire',!!o.mini);show('rUse',!!o.held);
 put('rLog',o.log.length?o.log.map(line=>'<p>'+safe(line)+'</p>').join(''):'Nothing recorded yet.');
 previewRoster();
}
function addRows(rows,historical=false){
 let o=rStore.get(),allNames=[...o.rows.map(x=>x.name),...o.spent,...rows.map(x=>x.name)];
 if(!unique(allNames)){tell('r','Duplicate or already spent identity. Give each real individual a unique name.',true);return false}
 const hi=Math.max(o.high,o.rows.length+rows.length),k=step(),checks=Math.floor(hi/k)-Math.floor(o.high/k);
 let note='Added '+rows.map(x=>x.name).join(', ')+'. '+(checks&&!historical?'New threshold. Make '+checks+' DC 10 Wisdom save(s) now.':'No new strain check.')+(rows.some(x=>x.state==='Resting')?' High-CR capture starts resting.':'');
 rStore.edit(t=>{t.rows.push(...rows);t.high=hi},note);return true
}
$('rForm').onsubmit=e=>{
 e.preventDefault();let cr=crValue(val('rCR')),mode=$('rSource').selectedIndex;
 if(!val('rName')||!val('rBlock')||!Number.isFinite(cr))return tell('r','Use a distinct name, exact block and a legal CR such as 1/4 or 3.',true);
 if(mode===1&&(lv<18||cr>=pb||$('rScene').selectedIndex!==1))return tell('r','The Domain exception requires Procession, level 18 and CR below PB.',true);
 if(mode!==2&&rStore.get().rows.some(x=>x.state==='Worn'))return tell('r','End Embodiment before capturing.',true);
 if(mode===0&&$('rScene').selectedIndex===2)return tell('r','No new captures in Burnout.',true);
 let hp=num('rHP');
 if(addRows([{name:val('rName'),block:val('rBlock'),cr,hp,max:hp,note:'',state:cr>lv&&mode===0?'Resting':'Ready'}],mode===2))e.target.reset();
};
function commitRoster(){
 const {invalid,mode,rows,mini,md,mr,ext,cost}=previewRoster();if(invalid.length)return;
 const keys=rows.map(x=>x.name),what=$('rMove').selectedOptions[0].textContent;
 const next={coil:'Resting',rec:'Ready',return:'Ready',wear:'Worn',sum:'Active',def:'Active'}[mode];
 selected.clear();$('rAction').value='';
 rStore.edit(o=>{
  if(next)for(let x of o.rows){if(keys.includes(x.name))x.state=next}
  else{o.rows=o.rows.filter(x=>!keys.includes(x.name));o.spent.push(...keys)}
  if(mode==='max'&&ext)o.held=ext;
  if(mini)o.mini={d:md,range:mr,ext};
 },what+' · '+keys.join(', ')+' · '+cost+' CE. '+(next?'Now '+next+'.':'Permanent loss.'))
}
on('rCommit',commitRoster);
on('rClear',()=>{selected.clear();rStore.paint()});
function canSpend(cost){
 if(($('rScene').selectedIndex===1&&lv<18)||$('rScene').selectedIndex===2||rStore.get().rows.some(x=>x.state==='Worn')||lv<11||ce<cost){tell('r','Check level 11, Domain eligibility, Burnout, Embodiment and '+cost+' available CE.',true);return false}
 return true
}
on('rFire',()=>{
 let z=rStore.get().mini;if(!z||!canSpend(5))return;
 let amp=$('rScene').selectedIndex===1&&lv>=18;
 rStore.edit(o=>{if(z.ext)o.held=z.ext;o.mini=null},'Miniature fired for 5 CE · '+(z.d+(amp?dice:0))+'d12 at '+z.range*(amp?1.5:1)+' ft. Erase the charge even on a miss.')
});
on('rExpire',()=>{if(rStore.get().mini)rStore.edit(o=>o.mini=null,'Shot discarded. No extraction or replacement spirits.')});
on('rUse',()=>{let x=rStore.get().held;if(!x||!canSpend(extPrices[x.type]))return;rStore.edit(o=>o.held=null,'Used '+x.text+' · '+extPrices[x.type]+' CE plus any printed extras. No second use.')});
for(const k of ['rMove','rFeat','rScene','rType','rAction','rDonor']){
 $(k).addEventListener('input',previewRoster);$(k).addEventListener('change',previewRoster)
}
configs.roster=rStore.paint;
function previewRoster(){
 const o=rStore.get(),mode=val('rMove'),rows=o.rows.filter(x=>selected.has(x.name)),n=rows.length,x=rows[0],inside=$('rScene').selectedIndex===1,burn=$('rScene').selectedIndex===2,feat=$('rFeat').selectedIndex===1;
 const mini=['mini','vers'].includes(mode),harvest=mini||mode==='max',access=['max','coil','mini','vers'].includes(mode)?11:mode==='def'?6:mode==='sac'?3:1;
 let invalid=[],cost=0,s='',r=price(x?.cr||0),base=inside?0:r,add=inside?dice:0,range=y=>inside?Math.floor(y*1.5):y;
 const donor=$('rDonor'),old=donor.value,choice=rows.findIndex(x=>x.name===old);
 put('rDonor','<option value="">Keep existing / no extraction</option>'+rows.map(x=>'<option value="'+safe(x.name)+'">'+safe(x.name)+'</option>').join(''));
 donor.selectedIndex=choice+1;show('rExtract',harvest&&n>0);
 if(inside&&lv<18)invalid.push('Procession requires level 18.');
 if(lv<access)invalid.push('Requires level '+access+'.');
 if(rActive(o)>Math.max(1,m)&&!['dead','rec'].includes(mode))invalid.push('Recall excess active spirits first.');
 if(burn&&!['dead','rec','return'].includes(mode))invalid.push('Burnout blocks this activation.');
 if(!n)invalid.push('Check a spirit first.');
 if(mini&&n!==2)invalid.push('Exactly two ready stored spirits.');
 if(mode==='max'&&n<2)invalid.push('Two or more ready or active spirits.');
 if(!['dead','rec','mini','vers','max'].includes(mode)&&n>1)invalid.push('Select just one spirit.');
 if(['mini','vers','wear','def'].includes(mode)&&!feat)invalid.push('Confirm the feat and prerequisites.');
 const types={max:['Ready','Active'],rec:['Active'],sac:['Active'],return:['Worn'],dead:states};
 if(rows.some(y=>!(types[mode]||['Ready']).includes(y.state)))invalid.push('Required state · '+(types[mode]||['Ready']).join(' or ')+'.');
 if(rActive(o)>=Math.max(1,m)&&['sum','def'].includes(mode))invalid.push('No free active slot.');
 if(o.rows.some(y=>y.state==='Worn')&&!['return','dead'].includes(mode))invalid.push('End Embodiment first.');
 if(n&&mode==='max'&&n>=2)s=box('Action · '+(n+add)+'d12 · '+range(30+(n-2)*5)+' ft cone','Lose '+n+' spirits permanently. DEX DC '+(inside?ddc:dc)+' for half. Mean '+((n+add)*6.5).toFixed(1)+' on a failed save.');
 if(mode==='coil'&&n===1){cost=1;s=box('Action · '+((lv>=18?3:2)+add)+'d12 · '+range(60)+' ft','One ranged CE attack. STR DC '+(inside?ddc:dc)+' against a pull. Rest the spirit even on a miss.')}
 let md=price(rows.reduce((a,b)=>a+b.cr,0)),mr=mode==='vers'?60:30;
 if(mini){if(o.mini)invalid.push('An existing miniature must be fired or discarded.');if(n===2)s=box('Bonus action · '+md+'d12 base · '+mr+' ft','Permanently spend both now. Firing later requires 5 CE and an action or triggered reaction. '+(ce<5?'Insufficient CE to fire immediately.':''))}
 if(mode==='sum'){cost=base;s=box((lv>=6?'Action or bonus action':'Action')+' · place within '+range(30)+' ft',lv>=6?'Spend the action to summon and the bonus action for one order, or summon as a bonus action and use your action for distinct orders. If you do neither, the newcomer Dodges.':'Use your bonus action for a simple group order. Without it, the newcomer Dodges.')}
 if(mode==='rec')s=box('Once on your turn · no action','Recall selected active spirits with current wounds and remaining uses.');
 if(mode==='sac'){cost=r;s=box('Reaction · '+r+'d20 reduction','Mean '+(r*10.5)+'. Permanent loss. No extraction.')}
 if(mode==='def'){cost=5+base;s=box('Reaction · place adjacent','Compare the triggering roll to the defender’s AC. It takes a slot.')}
 if(mode==='wear'){cost=r;s=box('Action · '+lv/2+' hours','Use remaining spirit HP. Cannot activate CSM while wearing it.')}
 if(mode==='return')s=box('Revert with current wounds','Use permanent loss instead at 0 HP.');
 if(mode==='dead')s=warn('Permanent loss','Record only as a result of play. No extraction.');
 if(cost>ce)invalid.push('Short by '+(cost-ce)+' CE.');
 if(n&&mode==='max'&&n>=2){
  const left=rActive(o)-rows.filter(x=>x.state==='Active').length;
  s+=box('After the cone · '+(o.rows.length-n)+' owned · '+left+' active',left?'If your bonus action remains, order the survivors together.':'No active spirits remain to command.');
 }
 if(inside&&rf>=1000&&['sum','coil','max','mini','vers','wear'].includes(mode))s+=box('Total mastery · optional timing',['sum','mini','vers'].includes(mode)?'This bonus action can be free once on your turn. No additional turns.':'You can use a bonus action instead of the action.');
 let ext=null;
 if(harvest&&donor.value){
  ext={who:donor.value,text:val('rAction'),type:$('rType').selectedIndex};
  if(ext.type<0)invalid.push('Choose an extraction price.');if(ext.type<0)invalid.push('Choose an extraction price.');if(!ext.text)invalid.push('Record the selected action and trigger first.');
 }
 put('rPreview',(invalid.length?warn('Cannot record yet',invalid.join(' ')):(s+box('Base price · '+currency(cost),'Record this change only after confirming all timing and costs at the table.'))));
 $('rCommit').disabled=!!invalid.length;
 return {invalid,mode,rows,mini,md,mr,ext,cost}
}
on('rDemo',()=>{
 const o=rStore.get(),sample=[['Bell Mite','Starter · Bite',.25,7],['Threadjaw','Encounter · Hook',.5,16],['Lantern','CR 3 example · Cinder / Veil',3,36]];
 const rows=sample.map(([name,block,cr,hp],j)=>{
 const con=[10,14,10][j],boost=lv>=3?Math.max(0,Math.min(22,con+m)-con):0;
 hp+=[3,3,8][j]*(Math.floor((con+boost-10)/2)-Math.floor((con-10)/2));
 return {name,block,cr,hp,max:hp,note:'Example · L'+lv+' · '+sign(m)+' CE',state:j===2&&rActive(o)<Math.max(1,m)?'Active':'Ready'}
 });
 if(addRows(rows,true)){selected.clear();rows.forEach(x=>selected.add(x.name));$('rMove').value='max';drawRoster(rStore.get());tell('r','Example HP include infusion at this profile. All three selected. Undo removes the examples.')}
});
on('rRaise',()=>{let k=num('rHigh');if(k<=rStore.get().high)return tell('r','A previous high only moves upward. Undo an incorrect entry.',true);rStore.edit(o=>o.high=k,'Previously crossed thresholds recorded through '+k+'.')});
function rest(long){
 if(rStore.get().rows.some(x=>x.state==='Worn'))return tell('r','End Embodiment before counting a rest.',true);
 rStore.edit(o=>{for(let x of o.rows){if(x.state==='Resting'||long)x.state='Ready';if(long||lv>=3)x.hp=x.max}o.mini=null},(long?'Long rest. Recalled the roster.':'Short rest. Active spirits stay out.')+' Clear eligible locks and check each limited use separately.')
}
on('rShort',()=>rest(false));
on('rLong',()=>rest(true));
$('rRows').onchange=e=>{
 let t=e.target,d=t.dataset,o=rStore.get();
 if(d.choose!=null){let name=o.rows[d.choose].name;if(t.checked)selected.add(name);else selected.delete(name);previewRoster()}
 if(d.maxhp!=null){
  const i=+d.maxhp,x=o.rows[i],wounds=x.max-x.hp,cap=Math.trunc(+t.value);
  if(cap<=wounds||cap>99999){t.value=x.max;return tell('r','Keep a legal maximum above the recorded damage. If the change is lethal, record permanent loss.',true)}
  rStore.edit(v=>{v.rows[i].max=cap;v.rows[i].hp=cap-wounds},'New maximum for '+x.name+'. Retained '+wounds+' damage.')
 }
 if(d.hp!=null||d.note!=null){
  const i=Number(d.hp??d.note),changeHP=d.hp!=null;
  if(changeHP&&(+t.value<=0||+t.value>o.rows[i].max)){t.value=o.rows[i].hp;return tell('r','For 0 HP select the spirit and record permanent loss. HP cannot exceed the block maximum.',true)}
  rStore.edit(v=>{if(changeHP)v.rows[i].hp=Math.max(1,Math.trunc(+t.value));else v.rows[i].note=t.value},'Updated '+o.rows[i].name+'.')
 }
};
}
function download(name,value){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function recalculate(){globals();Object.values(configs).forEach(fn=>fn())}
function render(){window.ritualRefresh()}
window.addEventListener('ritual-profile',recalculate);
recalculate();
})();
