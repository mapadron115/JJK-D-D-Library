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
  labels19(key,p);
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
 add('Save record',()=>download('Ritual-20-'+id+'.txt',$(id).querySelector('h2').textContent+' · '+$('statbrief').textContent+'\n'+defs.map(([k,n,t,v,a])=>n+' · '+(t==='s'?a[read()[k]]:read()[k])).join('\n')+'\n'+result.innerText+'\n\n'+history.map(e=>e.text).join('\n')));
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
const balance=(v=12)=>N('cash','CE on this sheet',v,0,9999),who=(hint='First opponent')=>T('who','Creature',hint);
const bankLine=(name,n,max)=>metrics([name,n+' / '+max],['Free spaces',Math.max(0,max-n)]);
const list19=x=>String(x||'').split(';').map(z=>z.trim()).filter(Boolean);
const name19=(name,fallback='Subject')=>String(name||fallback).replace(/[;\r\n]/g,' ').trim()||fallback;
const set19=(str,term)=>[...new Set([...list19(str),term])].join('; ');
const has19=(str,term)=>list19(str).some(t=>keyOf(t)===keyOf(term));
const arr19=n=>Array.from({length:n},(_,i)=>i);
const expired=(p,v)=>lv<v?'Requires level '+v+'.':'';
const rr19=(n,lim)=>n>=0&&n<=lim;
const noPay=(c,cost)=>c<cost?'Need '+cost+' CE. This record has '+c+'.':'';
function line19(a,b,suffix=''){return '<div class="line19"><b>'+safe(a)+'</b><span>'+safe(b)+'</span></div>'+suffix}
function gauge19(label,num,lim,detail=''){
 const scale=Math.min(lim,32);
 return '<div class="meter19">'+line19(label,num+' / '+lim)+'<div aria-hidden="true">'+arr19(scale).map(i=>'<i class="'+(i*lim/scale<num?'on':'')+'"></i>').join('')+'</div>'+(detail?'<small>'+safe(detail)+'</small>':'')+'</div>'
}
function calc19(i,defs,fn,sampleConfig){
 tool(i,defs,fn);
 const [label,l,v={},mod=5,r=1,c='']=sampleConfig;
 scenario(i,'Try '+label+' · L'+l,l,mod,v,r,c);
}
const outcome19=(n,roll)=>n>ce?pay(n):roll+pay(n);
const sheet19=(i,direction,defs,view,actions)=>{
 const valid=Object.fromEntries(Object.entries(actions).map(([name,f])=>[name,p=>{
  let r=f(p);if(typeof r==='string')return r;
  let [state,line]=r;
  for(let [k,txt,t,v,a,b] of defs){
   if(!(k in state))continue;let value=state[k];
   if(t==='t'&&value.length>280)return 'This line is full. Save your record and remove a finished entry.';
   if(t==='n'&&(!Number.isInteger(value)||value<a||value>b))return 'Check '+txt+' ('+a+' to '+b+').';
   if(t==='s'&&(!Number.isInteger(value)||value<0||value>=a.length))return 'Choose a valid '+txt+'.';
  }
  return [state,line]
 }]));
 sheet(i,direction,defs,view,valid)
};
const log19=(o,t)=>[o,t];
const levelCap19=(a,b,c,d)=>[a,b,c,d][steps(lv,6,11,18)];
const liveLaw19=()=>lv>=18&&($('rival').value===''||rf-num('rival')>=100);
const lawNote19=()=>liveLaw19()?'':warn('Check the clash','The law needs an uncontested event. Resume only at the next eligible count.');
const ico19=(a,b)=>'<span class="v19">'+safe(a)+' · '+safe(b)+'</span>';
const visible={}, labels19=(key,p)=>{if(visible[key])for(const [id,yes]of Object.entries(visible[key](p)))$(key+'-'+id).parentNode.hidden=!yes};
const calc=(k,defs,fn,ex,vis)=>{visible[k]=vis;calc19(k,defs,fn,ex)},ledger=sheet19,meter=gauge19,row=line19,names=x=>[...new Set(list19(x).map(keyOf))],tier=levelCap19,pos=()=>Math.max(1,m),ordinary=()=>lv>=18&&($('rival').value===''||rf-num('rival')>-100),law=liveLaw19,combo=(z,f)=>z?warn(z):f();
const choose=(l,t='')=>lv<l?'Level '+l+' required'+(t?' for '+t:'')+'.':'',post=(p,c,o,t)=>noPay(p.cash,c)||[{...o,cash:p.cash-c},(c?c+' CE · ':'')+t],log=(o,t)=>[o,t],lower=(n,max=0)=>Math.max(max,n),cut=(s,l=42)=>safe(s.slice(0,l)),capm=()=>Math.max(0,m),plus=(a,b)=>[...new Set([...list19(a),name19(b)])].join('; '),rm=(a,b)=>list19(a).filter(n=>keyOf(n)!==keyOf(b)).join('; '),heads=(s)=>String(s).split(/[,;]/).map(x=>x.trim()).filter(Boolean);
const view=(cost,content)=>outcome19(cost,content),legal=(min,cost,body)=>lv<min?lock(min,'This option'):view(cost,body),calcHit=(n,v,f=0)=>metrics(['On a hit',diePool(n,v,f)],['Mean',avg(n,v,f)]),bar=(title,labels,values)=>'<p>'+safe(title)+'</p>'+strip(title,labels,values),d20=(def,boost,attack=false)=>clamp(21+boost-def,attack?1:0,attack?19:20)/20,facet=(txt)=>'<p class="soft">'+safe(txt)+'</p>';
const booklet=(k,title,h,fields,validate,build,paint,actions)=>{
 let parent=$('desk-'+k),root=document.createElement('details');
 root.className='stationbook';root.open=true;
 root.innerHTML='<summary>'+safe(title)+'</summary><div class="inside"><p>'+safe(h)+'</p><div class="subform">'+fields.map(([id,desc,type,v,a,b])=>'<label>'+safe(desc)+(type==='s'?'<select id="'+k+'b-'+id+'">'+a.map((s,j)=>'<option value="'+j+'"'+(j===v?' selected':'')+'>'+safe(s)+'</option>').join('')+'</select>':type==='n'?'<input id="'+k+'b-'+id+'" type="number" min="'+a+'" max="'+b+'" value="'+v+'">':type==='c'?'<input id="'+k+'b-'+id+'" type="checkbox">':'<input id="'+k+'b-'+id+'" type="text" maxlength="280" placeholder="'+safe(a)+'">')+'</label>').join('')+'</div><div class="buttons"></div><div role="status" class="status"></div><div class="bookview"></div></div>';parent.append(root);
 let sheet=session17.get(k),arr=[],hist=[],info=root.querySelector('.status'),result=root.querySelector('.bookview'),buttons=root.querySelector('.buttons'),el=x=>$(k+'b-'+x),get=()=>Object.fromEntries(fields.map(([id,t,z])=>[id,z==='s'?+el(id).value:z==='n'?num(el(id).id):z==='c'?el(id).checked:el(id).value.trim()]));
 const renderList=()=>result.innerHTML=paint(arr,get()),msg=(v,err)=>{info.textContent=v;info.classList.toggle('invalid',!!err)};
 const make=(name,fn)=>{let b=document.createElement('button');b.textContent=name;b.onclick=fn;buttons.append(b)};
 const play=(name,fn)=>make(name,()=>{let x=fn(copy(arr),get());if(typeof x==='string')return msg(x,true);let [a,t]=x;if(!validate(a))return msg('Check each entry.',true);hist.push(arr);if(hist.length>40)hist.shift();arr=a;msg(t);renderList()});
 play('Add entry',build);
 for(let [v,f]of Object.entries(actions||{}))play(v,f);
 make('Undo entry',()=>{if(hist.length)arr=hist.pop();renderList();msg('List restored.')});
 make('Export list',()=>download('Ritual-'+k+'-list.txt',title+'\n'+JSON.stringify(arr,null,2)));
 session17.set(k,{save:()=>({...sheet.save(),entries:arr,edits:hist}),validate:z=>{let apply=sheet.validate(z);if(!Array.isArray(z.entries)||!validate(z.entries)||!Array.isArray(z.edits)||z.edits.length>40||!z.edits.every(v=>Array.isArray(v)&&validate(v)))throw Error();return ()=>{apply();arr=copy(z.entries);hist=copy(z.edits);renderList();msg('List restored.')}}});
 root.addEventListener('input',renderList);configs['book-'+k]=renderList;renderList();return ()=>copy(arr);
};
if(current==='e270'){
const k="e270";
const turns=(a,n)=>n?a+(n-1)*Math.min(a,Math.floor(pb/2)):0;
calc(k,[S('kind','Pause',['Majestic','Golden Hour','Reactive Quick Pose','Count 20 only']),N('x','Majestic input',3,1,12),N('att','Attacks per action',1,1,12),N('spd','Base speed',30,0,1000),C('prime','Prime Time upgrade'),C('carry','Prepaid passenger'),C('world','World already open'),C('count','Also include one count'),C('block','Target protected at count'),C('hand','Clock Hand previously paid'),N('weapon','Weapon ability modifier',5,-5,20)],p=>{
 let max=pb*2,dom=p.world||p.kind===3,buy=!p.kind,n=buy?Math.floor(p.x/3):0,c=([p.x+3*p.prime,1,5,0][p.kind])+(p.kind===3?0:p.carry*2),g=choose([3,1,3,18][p.kind])||((p.carry&&p.kind!==3||buy&&p.prime)?choose(6):'')||(p.hand?choose(11):'');
 if(g)return warn(g);if(dom&&!ordinary())return warn('Check World access or collapse.');if(buy&&(p.x<3||p.x>max))return warn('Choose 3–'+max+' CE','Efficient input '+(Math.floor(max/3)*3)+' · '+Math.floor(max/3)+' turns.');
 let event=dom&&(p.count||p.kind===3)&&law(),full=p.kind===3?0:n+Number(dom),main=p.kind===2?Math.min(Math.floor(pb/2),p.att)*full:turns(p.att,full+Number(p.kind===1)),later=event?turns(p.att,2):0,att=main+later,extra=dom&&p.hand?dice*4.5*((main>0?1:0)+(later&&!p.block?1:0)):0;
 return view(c,metrics(['Purchased',n],['Full internal turns',full+(event?2:0)],['Activation attacks',main],['Count attacks',later],['Total attempts',att],['Later cap',Math.floor(pb/2)],['Speed',p.spd?(buy&&p.prime?4*p.spd:p.spd+[0,10,15,20,25][steps(lv,3,6,11,18)]):0],['Input cap',max])+box(p.kind===2?'Immediate move and Dodge':p.kind===1?'Remainder of this turn':event?'Separate two-turn event':'No event included',dom&&!law()?'Count suppressed.':(buy&&p.prime||p.kind===2)?'Lethargy through next normal turn.':buy?'Speed 0 through next normal turn.':'No new turn refresh.')+(p.hand?box('All hits · '+fmt(att*(5.5+p.weapon)+(main+(p.block?0:later))*13.5+extra)+' mean','One target. First frozen hit per pause gains Domain dice. No criticals or new Clock Hand freezes.'): '')+(p.block&&event?facet('Protected target can react during the event.'): ''))
},['two clocks',20,{x:12,att:5,world:true,count:true,hand:true},5,300,62],p=>({x:!p.kind,prime:!p.kind,world:p.kind!==3,carry:p.kind!==3,count:p.world&&p.kind!==3,block:p.kind===3||p.world&&p.count,weapon:p.hand}));
ledger(k,'Begin at each normal start. Keep the current and previous starts together. Enter present values before restoring. Use the notes for positions, identities, timers, injuries, deaths, temporary HP and allies. Track all previous unrefundable CE since the chosen snapshot.',[balance(21),N('hp','HP',17,0,9999),N('heal','Healing reserve',44,0,9999),T('note','Other state','Bridge intact, archer at gate'),T('cur','Latest start','Recorded below'),T('prev','Previous start','Record two starts'),N('fee','Earlier rewind CE owed',0,0,999),C('frozen','In stopped time')],p=>row('Latest',p.cur||'—')+row('Rewind to',p.prev||'—')+row('Bill on restoration',8+p.fee),{
 'Normal start':p=>p.frozen?'No snapshot during a pause.':log({prev:p.cur,cur:[p.cash,p.hp,p.heal,p.note].join(' / '),fee:0},'Start · CE / HP / reserve / scene recorded.'),
 'Rewind':p=>{let a=p.prev.split(' / ');if(lv<11||p.frozen||p.cash<8)return 'Requires level 11, a normal full turn and 8 CE.';if(a.length<4||!a.slice(0,3).every(x=>/^\d{1,4}$/.test(x))||+a[0]<8+p.fee)return 'Need an eligible earlier start that covers all rewind prices.';return log({cash:+a[0]-8-p.fee,hp:+a[1],heal:+a[2],note:a.slice(3).join(' / '),cur:'',prev:'',fee:0},'Restored '+p.prev+' less '+(8+p.fee)+' CE. Check outside identities and rebuild the timeline.')}
})
}
if(current==='e273'){
const k="e273";
calc(k,[S('act','Decision',['Predicted Attack','Touch and substitute','Threshold pressure','Learn Hyper-Intellect']),C('ok','Forecast was correct',true),C('own','It is your turn'),N('att','Attacks on your own turn',3,1,12),C('bought','Use the predicted action'),N('react','Available unrestricted reactions',1,0,10),N('face','Stored face',4,1,20),N('save','Enemy INT save bonus',6,-10,60),N('count','Earlier applied counts',2,0,30),C('guard','Enemy protected this count'),N('int','INT before feat',16,1,24)],p=>{
 if(p.act===3)return legal(3,0,metrics(['INT',Math.min(24,p.int+3+steps(lv,6,11,18))],['Skills',1]));
 if(p.act===2){if(lv<18)return lock(18,'Threshold');if(!ordinary())return warn('Domain lost. Clear all marks.');let g=p.guard||!law(),n=p.count+(g?0:1);return metrics(['Marks kept',n],['Applies now',g?'Suppressed':'−'+2*n],['Save DC',ddc],['Failed touch',dmg(5+dice,10)])}
 if((!p.act||p.bought)&&!p.ok)return box('No matching line','Keep your reaction and CE.');
 if(p.act===1&&lv<6)return lock(6,'Overload');
 if(p.react<1+(p.act===1&&p.bought?1:0))return warn('Another unrestricted reaction required');
 return p.act===1?view(5+2*p.bought,metrics(['Save',p.face+p.save],['DC',dc])+box(p.face+p.save<dc?'Stunned · 5d10':'Half, no stun')):view(2,metrics(['Weapon attempts',p.own?p.att:1],['Turn gained',0])+facet('Overclock already active. Uses the Warrior timing.'))
},['the forced 10',6,{act:1},4],p=>({ok:!p.act||p.act===1&&p.bought,own:!p.act,att:!p.act&&p.own,bought:p.act===1,react:p.act<2,face:p.act===1,save:p.act===1,count:p.act===2,guard:p.act===2,int:p.act===3}));
ledger(k,'0 means an empty die. Enter actual faces after each rest. Keep the precise forecast here. Record one enemy’s unsuppressed count separately.',[balance(15),T('call','My call','Scout opens the west door'),C('hot','Overclock active'),C('iq','Combat IQ'),N('used','Reactions used',0,0,2),C('line','Line answered'),N('a','Dawn A',0,0,20),N('b','Dawn B',0,0,20),N('c','Short rest',0,0,20),N('roll','New short-rest face',12,1,20),S('use','Die to spend',['A','B','Short']),C('assist','Damage or assist used'),who(),N('n','Pressure marks',0,0,99),C('prot','Protected')],p=>meter('Reactions spent',p.used,1+(p.hot&&p.iq?1:0))+row('Forecast',p.line?'Settled':p.call||'None')+metrics(['Stored',[p.a,p.b,p.c].filter(Boolean).length],['Current pressure',p.prot||!law()?0:-2*p.n]),{
 'Overclock':p=>post(p,1,{hot:true},'Overclock, 1 minute.'),
 'Answer call':p=>!p.hot||p.line||!p.call?'Set a live, unspent prediction.':p.used>=1+Number(p.iq)?'Reaction spent.':post(p,2,{line:true,used:p.used+1},p.call+' · one action. Pay its cost too.'),
 'Substitute':p=>{let f='abc'[p.use];return choose(3)||(!p[f]?'No die in that slot.':p.used>=1+Number(p.iq&&p.hot)?'Reaction spent.':post(p,1,{[f]:0,used:p.used+1},'Substituted '+p[f]+'.'))},
 'Short rest':p=>choose(3)||(p.c?'Third slot full.':post(p,1,{c:p.roll,hot:false,call:'',n:0},'Stored '+p.roll)),
 'Feed ally':p=>!p.hot||!p.iq||p.assist?'Need unused Combat IQ damage benefit.':post(p,1,{assist:true},'Ally opening.'),
 'Normal start':p=>log({used:0,line:false,assist:false,call:''},'Choose a fresh line.'),
 'Count 20':p=>!ordinary()?'Need an active Threshold.':p.prot||!law()?'No increment.':log({n:p.n+1},(p.who||'Subject')+' · −'+(p.n+1)*2),
 'Collapse':p=>log({n:0},'Pressure cleared.'),
 'Long rest':p=>log({cash:cap,a:0,b:0,c:0,hot:false,line:false,used:0,assist:false,call:'',n:0},'Enter two fresh faces at level 3+.')
})
}
if(current==='e275'){
const k="e275";
const reach=()=>[20,30,50,70,90][steps(lv,3,6,11,18)],n=()=>tier(1,2,3,4);
calc(k,[S('a','Pattern',['Barrage','Cone','Maximum','Ring count']),N('b','Regular attacks',1,1,12),N('x','Extra',0,0,999),N('dist','Distance from center',40,0,500),C('bonus','Spend bonus action on cone',true),N('hold','Hits traded for holds',0,0,20),C('ring','Inside your Ring')],p=>{
 let u=choose([1,6,11,18][p.a]);if(u)return warn(u);if(p.a===3)return law()?box(dmg(8+dice,8),'Protected STR half, otherwise prone.'):lawNote19();
 if(p.ring&&!ordinary())return warn('Check Domain availability.');
 let add=p.ring?dice:0;
 if(!p.a){if(p.x>(lv<3?0:capm())||p.hold>p.b+1+p.x||lv<3&&p.hold)return warn('Check level, attacks and CE modifier.');let t=p.b+p.x+1-p.hold;return view(1+2*p.x,metrics(['Fists',p.b+1+p.x],['Reach',reach()*(p.ring?1.5:1)+' ft'],['Damaging',t],['All hit one',t?avg(t*n()+add,8,m*t):0])+facet('One target before criticals. Domain dice once.'))}
 if(p.a===1)return view(3+p.x,box(dmg(p.b*2+2*p.bonus+p.x+add,8),(p.ring?45:30)+'-ft cone. STR half.'));
 if(p.x>pb)return warn('Proposed Maximum limit '+pb, 'Uncapped wave would be '+(3*(1+p.x+p.b)+add)+'d8.');
 let f=1+p.b+p.x,d=f*3+add,r=5+5*f;
 return view(6+p.x,metrics(['Fists',f],['Splash',r+' ft'],['Primary mean',avg(d,8,22)],['Splash mean',avg(d,8)],['Structure',d*8],['At '+p.dist+' ft',p.dist<=r?'Caught':'Clear'] )+facet('Failed saves. Radius measured from target. Fixed Maximum footprint in this draft.'))
},['the 45-ft splash',11,{a:2,b:3,x:4}],p=>({b:p.a!==3,x:p.a!==3,dist:p.a===2,bonus:p.a===1,hold:!p.a,ring:p.a!==3}));
ledger(k,'Track one opponent. Resolve the attack roll at the table. A pin needs a legal miss and a solid surface. Tick each condition on its own deadline.',[balance(10),who(),T('place','Pin location','Door lintel'),C('pin','Live pin'),C('g','Grappled'),C('r','Restrained'),N('extra','Extra fists this turn',0,0,20),C('active','Impact used'),C('pinned','Miss pinned this turn')],p=>meter('Barrage extras',p.extra,lv>=3?capm():0)+row('Conditions',[p.g?'Grappled':'',p.r?'Restrained':''].filter(Boolean).join(', ')||'Free')+row('Pin',p.pin?p.place:'None'),{
 'Impact':p=>p.active?'Already used.':post(p,1,{active:true},'Bonus fist and replacements.'),
 'Buy fist':p=>choose(3)||(!p.active||p.extra>=capm()?'Check Impact and cap.':post(p,2,{extra:p.extra+1},'Additional attack.')),
 'Pin miss':p=>choose(3)||(p.pinned||!p.place?'Need a surface and unused pin.':log({pin:true,pinned:true},p.place+' · '+pb*2+' HP')),
 'Trade for grip':p=>choose(3)||(p.g?'Already held.':log({g:true},'Grappled.')),
 'Pull and grip':p=>choose(3)||(!p.pin||p.g?'Need pin and legal new grip.':log({pin:false,g:true},'Draw toward '+p.place+'.')),
 'Trade for restraint':p=>!p.g||p.r?'Needs grip only.':log({r:true},'Restrained.'),
 'Remove grip':p=>log({g:false},'Grip removed.'),
 'Remove restraint':p=>log({r:false},'Restraint removed.'),
 'New turn':p=>log({active:false,extra:0,pinned:false},'Check pin expiry at turn end.')
})
}
if(current==='e279'){
const k="e279";
const intercept=p=>{let hp=Math.min(p.hp,5*lv),shield=p.dom&&ordinary(),left=shield?hp:lower(hp-p.hit);return [hp,left,shield?0:lower(p.hit-hp)]};
const memory=h=>!h?'Broken':h*2<=lv*5?'Faded':'Clear';
calc(k,[N('hp','Current weapon HP',14,0,100),N('hit','Incoming damage',22,0,9999),C('dom','Inside Armory'),N('back','Prior returns',0,0,20)],p=>{
 if(lv<6)return box('Protection at 6','Hit rider now '+diePool(lv>=3?2:1,8)+'.');if(p.dom&&!ordinary())return warn('Armory unavailable.');
 let [h,l,d]=intercept(p);if(!p.hit||!h)return warn('Need a positive hit and an intact seal.');
 return view(1,metrics(['Pool left',l],['You take',d],['Memory',memory(l)],['Returns left',lower(m-p.back)])+meter('Remaining steel',l,5*lv)+(!l?box(p.back<capm()?'Next action · 2 CE':'Wait for long rest'):''))},['the broken seal',11,{},4]);
ledger(k,'Begin with an unmanifested seal. Record its memory before play. Set the level before restoring the pool. Ranged flight and suppression use the card’s timing.',[balance(24),T('memo','Remembered moment','Lanterns on the bridge'),N('hp','Pool',0,0,100),C('on','Manifested'),C('broke','Awaiting return'),N('back','Used returns',0,0,20),N('hit','Incoming packet',16,0,9999),C('dom','Armory'),C('used','Reaction spent'),C('fly','Hovering')],p=>row('Memory',lv<6?'Clear':memory(p.hp))+(lv>=6?meter('Pool',p.hp,lv*5):'')+row('Returns',lower(m-p.back))+(p.fly?row('Hover AC',dc+4):''),{
 'Manifest':p=>p.on?'Already manifested.':p.broke&&p.back>=capm()?'No returns.':post(p,2,{on:true,broke:false,back:p.back+Number(p.broke),hp:p.hp||5*lv},p.broke?'Paid return.':'Manifest seal.'),
 'Protect':p=>{if(lv<6||!p.hp||!p.on||p.used||!p.hit||p.dom&&!ordinary())return 'Check pool, level, reaction, Domain and hit.';let [h,l,d]=intercept(p);return post(p,1,{hp:l,on:!!l,broke:!l,used:true,fly:!!l&&p.fly},'Overflow '+d+' · '+memory(l))},
 'Hover':p=>choose(11)||(!p.on||p.dom&&!ordinary()?'Check manifestation and Armory.':post(p,p.dom?0:10,{fly:true},'Hover active.')),
 'Dismiss':p=>log({on:false,fly:false},'Keep pool.'),
 'Shatter on hit':p=>choose(11)||(!p.on?'Need a weapon.':post(p,2,{hp:0,on:false,broke:true,fly:false},'Seal broken by choice.')),
 'Normal start':p=>log({used:false},'Reaction ready.'),
 'Long rest':p=>log({on:false,hp:5*lv,broke:false,back:0,cash:cap,used:false,dom:false,fly:false},'Restored seal.')
})
}
if(current==='e281'){
const k="e281";
const numShots=()=>1+steps(lv,3,11),base=()=>tier(2,3,4,6);
calc(k,[S('a','Music',['Blast volley','Open Solo and fire','Wave','Climax volume + Wave','Hall count']),N('n','Shots',1,1,3),N('hit','Hits',1,0,3),N('x','Solo extra CE',0,0,3),N('r','Actions spent',1,1,20)],p=>{
 let q=choose([1,11,6,6,18][p.a]);if(q)return warn(q);
 if(p.a===4)return law()?box(dmg(6+dice,10),'CON if protected. No Solo.'):lawNote19();
 if(p.a>=2){if(p.a===3&&p.r>pos())return warn('Too many actions.');return view(5,box(dmg(base()+pb+(p.a===3?2*p.r:0),10),'Per failed save. Includes allies.'))}
 if(p.n>numShots()||p.hit>p.n)return warn('Check hits and the '+numShots()+'-shot ceiling.');
 if(p.a&&p.x>Math.floor(pb/2))return warn('Extra CE limit '+Math.floor(pb/2));
 let d=base()+(p.a?2+2*p.x:0);
 return view(p.n+(p.a?8+p.x:0),metrics(['Per hit',diePool(d,10)],['Hit mean total',avg(d*p.hit,10)],['Aura separately',p.a?lower(m+pb):0],['Wave dice',lv>=6?diePool(base()+pb,10):'At 6']))
},['three hits',11,{a:1,x:2,n:3,hit:3}],p=>({n:p.a<2,hit:p.a<2,x:p.a===1,r:p.a===3}));
ledger(k,'Track one performance. A cue requires a hearing ally with a reaction. Resolve hits and ordinary saves separately.',[balance(18),T('ally','Answering ally','Drummer'),S('cue','Echo',['None','Hold','Turn']),C('used','Ally answered this round'),N('n','Blasts',2,1,3),S('mode','Focus',['None','Solo','Charging','Vibe']),N('x','Solo extra',0,0,3),N('r','Charged actions',0,0,20)],p=>row('Cue',p.used?['Spent','Hold','Turn'][p.cue]:'Awaiting reply')+row('Focus',['None','Solo','Climax','Vibe'][p.mode])+meter('Charges',p.r,pos()),{
 'Fire':p=>p.n>numShots()?'Too many shots.':post(p,p.n,{},p.n+' shots.'),
 'Answer':p=>!p.ally||p.used||!p.cue?'Name an unused ally and choose a beat.':log({used:true},p.ally+' · '+(p.cue===1?'Hold':'Turn')),
 'Apply cue':p=>!p.used||!p.cue?'No answer.':log({cue:0},'One failed push save changed.'),
 'Reset cue':p=>log({cue:0,used:false},'Prior response expired.'),
 'Solo':p=>choose(11)||(p.x>Math.floor(pb/2)?'Over cap.':post(p,8+p.x,{mode:1,r:0},'Solo begins.')),
 'Charge':p=>choose(6)||(p.r>=pos()?'Release before charge expires.':log({mode:2,r:p.r+1},'Charge. Other Focus ends.')),
 'Release Wave':p=>p.mode!==2||!p.r?'Need Climax.':post(p,5,{mode:0,r:0},'Wave released at '+p.r+' charges.'),
 'Vibe':p=>choose(6)||post(p,5,{mode:3,r:0},'Vibe replaces Focus.'),
 'Lose Focus':p=>log({mode:0,r:0},'Performance ends.')
})
}
if(current==='e285'){
const k="e285";
calc(k,[S('a','Use',['Pack','Cursed Fog','Living Fog','Blue Breath','Maximum','Domain']),N('n','Regular foxes',1,0,6),C('ina','Include Inari'),N('x','Fog input',1,1,30),C('fire','Fox Fire'),C('extra','Invisible or empowered')],p=>{
 let g=choose([p.ina?11:3,1,6,11,11,18][p.a]);if(g)return warn(g);
 if(!p.a){if(p.n+p.ina>pb)return warn('Only '+pb+' active slots.');return view(2*p.n+8*p.ina,metrics(['Bite to hit',sign(3+pb)],['Fox HP',5+lv],['Fox AC',13+pb],['Pack hits mean',fmt(p.n*(5.5+pb)+(p.ina?51.5+2*pb:0))],['Inari HP',p.ina?100+4*pb:'—'],['Command',p.ina?'Action':'Bonus']))}
 if(p.a===1)return p.x>pos()||p.fire&&lv<6?warn('Check modifier and Fox Fire unlock.'):view(p.x+3*p.fire,box(p.x*10+' ft radius',p.fire?dmg(Math.max(1,2*m),8):'Focus'));
 if(p.a===2)return view(3+3*p.extra,box(dmg(pos(),8),'Once per occupied creature on this turn.'));
 if(p.a===3)return box('Inari · '+dmg(10,10),'DEX half. Recharge 6.');
 if(p.a===4)return p.extra&&m<5?warn('Output requires CE 20 and unlock.'):view(10+10*p.extra,box(dmg(Math.max(1,6+2*m),10),p.extra?'Spirit fails, immunity holds.':'CON half.'));
 return law()?box(dmg(5+dice,10),'Everyone except caster.'):lawNote19()
},['the complete pack',11,{n:3,ina:true}],p=>({n:!p.a,ina:!p.a,x:p.a===1,fire:p.a===1,extra:[2,4].includes(p.a)}));
ledger(k,'Ordinary fox counts and the single apex slot. Keep wounds and expiry times under individual names. A folded fox’s time keeps running.',[balance(18),N('n','Active ordinary',0,0,6),N('fold','Carried ordinary',0,0,999),S('ina','Inari',['Absent','Active','Carried']),C('spent','Breath spent'),N('roll','Recharge d6',1,1,6),T('patch','Mark a landing','Stair center'),C('wick','Patch active'),T('memo','Wounds and clocks','Fox 1 · 4 HP, until noon')],p=>meter('Active',p.n+(p.ina===1),pb)+row('Landing',p.wick?p.patch:'None')+row('Breath',p.ina===1?(p.spent?'Roll recharge':'Ready'):'Absent'),{
 'Summon fox':p=>choose(3)||(p.n+(p.ina===1)>=pb?'No free slot.':post(p,2,{n:p.n+1},'Fox summoned.')),
 'Summon Inari':p=>choose(11)||(p.ina||p.n>=pb?'Check apex and capacity.':post(p,8,{ina:1,spent:false},'Full turn.')),
 'Breath':p=>p.spent||p.ina!==1?'Check apex and recharge.':log({spent:true},'10d10, DEX half.'),
 'Recharge':p=>p.ina!==1||p.roll!==6?'No recharge.':log({spent:false},'Breath restored.'),
 'Fold fox':p=>!p.n?'No ordinary fox.':post(p,1,{n:p.n-1,fold:p.fold+1},'Folded.'),
 'Release fox':p=>!p.fold||p.n+(p.ina===1)>=pb?'Check slots and motes.':log({n:p.n+1,fold:p.fold-1},'Released.'),
 'Unravel':p=>!p.n||!p.patch?'Name a place and a live fox.':log({n:p.n-1,wick:true},'No burst at '+p.patch),
 'Become mist':p=>choose(6)||(!p.wick?'Need an active landing.':post(p,3,{wick:false},'Mist at '+p.patch)),
 'Fox dies':p=>p.n?log({n:p.n-1},'10 ft · '+pb+'d6.'): 'No fox.',
 'Inari dies':p=>p.ina===1?log({ina:0},'30 ft · '+pb+'d8.'): 'No Inari.'
})
}
if(current==='e286'){
const k="e286";
const grades=['Mundane','Grade 4','Grade 3','Grade 2','Grade 1','Special'],hp=g=>pb*5+10*lower(g-1),charge=x=>lv<6?0:x,add=()=>lv<6?2:1;
calc(k,[N('x','Base CE',1,1,20),S('d','Weapon die',['d4','d6','d8','d10','2d6 or d12','2d8']),S('g','Grade',grades),S('s','Size',['Tiny','Small','Medium','Large','Huge'],2),C('fly','Pay flight'),C('awake','Awaken it')],p=>{
 if(p.x>pos())return warn('Base limit '+pos());if(p.awake&&(!p.g||lv<11||p.fly))return warn('Awakening needs a cursed tool and level 11. Do not buy separate flight.');if(p.fly&&lv<3)return lock(3,'Flight');
 let bonus=charge(p.x),d=['1d4','1d6','1d8','1d10','2d6','2d8'][Math.min(5,p.d+1+steps(lv,6,11))],f=p.fly||p.awake;
 return view(p.x+p.fly*add()+p.awake*8,metrics(['Offensive bonus',sign(2+bonus)],['Weapon dice',d],['Float attack',f?sign(pb+m+2+bonus):'—'],['Float damage',f?d+sign(bonus+m):'—'],['Float HP',f?hp(p.g):'—'],['Float AC',f?dc:'—'])+(lv>=6?box('Guard · AC +'+(p.s+1+Number(lv>=11))+' or '+dmg((p.s?2:1)+Number(lv>=11)+p.awake*3,[4,4,6,8,10][p.s],bonus),'Offensive tool. Add native bonuses separately.'):''))},['a Grade 2 sword',6,{x:3,d:2,g:3,fly:true},4]);
ledger(k,'Record one implement. Other implements use the same command mode and reaction pool. Record the others in the notes.',[balance(15),T('tool','Tool','Needle'),T('task','Learned work','Stitch a sleeve'),S('g','Grade',grades),N('x','Base CE',1,1,20),N('hp','Flight HP',0,0,999),N('hit','Hit',7,0,999),N('ft','End distance',35,0,500),C('used','Command used'),C('down','Cursed flight lost'),C('guard','Guard reaction used')],p=>row('Assignment',p.task||'—')+meter('Flight HP',p.hp,hp(p.g))+row('Leash',p.ft>120?'Drops':'Inside'),{
 'Launch':p=>choose(3)||(p.x>pos()||p.hp||p.down?'Check base and current flight.':post(p,p.x+add(),{hp:hp(p.g)},'Launch '+(p.tool||'implement'))),
 'Command':p=>p.used||!p.hp?'Unavailable.':log({used:true,hp:p.ft>120?0:p.hp,down:p.ft>120&&p.g>0},p.ft>120?'Dropped past 120 ft.':'One attack or task.'),
 'Take damage':p=>!p.hp?'No flight.':log({hp:lower(p.hp-p.hit),down:p.hp<=p.hit&&!!p.g},p.hp>p.hit?'Flight damaged.':p.g?'Cursed tool grounded.':'Object destroyed.'),
 'Reactivate':p=>!p.down||!p.g||p.ft>5?'Touch a grounded cursed tool.':post(p,2,{hp:hp(p.g),down:false},'Flight restored.'),
 'Extra guard':p=>choose(11)||(p.guard?'Already used.':log({guard:true},'Reserved reaction spent.')),
 'New turn':p=>log({used:false,guard:false},'Reset command and guard.')
})
}
if(current==='e287'){
const k="e287";
const price=(a,n,r)=>a===0?3*n-steps(lv,6,11):a===1?n*(4-steps(lv,6,11)):Math.max(1,2*r);
calc(k,[S('a','Purchase',['Hunger','Recall','Body']),N('n','New abilities',1,1,20),N('used','Other active abilities',0,0,20),C('g','Gourmand ready'),N('r','CR or level (0 for CR below 1)',1,0,90),N('hp','Source HP',16,1,9999),N('hit','Incoming damage',21,0,9999)],p=>{
 if(p.a===2)return legal(11,price(2,1,p.r),metrics(['Minutes',lv+m],['Temp remaining',lower(p.hp-p.hit)],['Overflow',lower(p.hit-p.hp)],['Body',p.hit>=p.hp?'Ends':'Held']));
 if(p.a&&lv<3)return lock(3,'Recall');if(p.n+p.used>pos())return warn('Release enough traits to fit '+pos()+'.');if(p.a&&p.n>(p.g&&lv>=11?2:1))return warn('One recall, or two with Gourmand.');
 return view(price(p.a,p.n),meter('Active',p.n+p.used,pos())+row('Duration',!p.a&&lv>=6?'24 hours':'1 hour'))
},['the moth',11,{a:2},4],p=>({n:p.a!==2,used:p.a!==2,g:p.a===1,r:p.a===2,hp:p.a===2,hit:p.a===2}));
ledger(k,'Keep one signed record per source. Save the record before changing creatures. Use the history for paid recalls. Add elsewhere-active slots to the total.',[balance(18),T('who','Creature and type','Lantern moth · spirit'),T('move','Movement','Fly 30 ft'),T('act','Action / attack / DC / cost','Bite, CE attack, 1d8 + mod'),T('weak','Weakness','Rain, visible glow'),T('have','Acquired traits only','Flight'),C('ok','Approved and eligible'),N('n','Traits bought or called',1,1,20),N('slots','Active across all meals',0,0,20),C('used','Body used today'),N('r','CR or level',1,0,99),N('hp','Full HP',16,1,9999),N('thp','Body buffer',0,0,9999),N('hit','Incoming',21,0,9999),C('g','Gourmand ready')],p=>row('Record',p.who||'Unsigned')+row('Cost of power',p.weak||'Name a weakness')+meter('Slots',p.slots,pos())+row('Temp HP',p.thp),{
 ...Object.fromEntries(['Devour','Recall','Take body'].map((label,a)=>[label,p=>{if(!p.ok||!p.who||!p.have||!p.weak)return 'Complete a signed acquisition.';let cost=price(a,p.n,p.r);
 if(a===2)return choose(11)||(p.used||p.thp?'Check form availability.':post(p,cost,{used:true,thp:p.hp},p.who+' · Body.'));
 if(p.n+p.slots>pos()||a&&(lv<3||p.n>(p.g&&lv>=11?2:1)))return 'Check capacity, level and Gourmand.';
 return post(p,cost,{slots:p.slots+p.n,g:a&&p.n===2?false:p.g},label+' · '+p.who+' · '+p.have+' · '+(a||lv<6?1:24)+' hr.')
 }])),
 'Take hit':p=>p.thp?log({thp:lower(p.thp-p.hit)},'Overflow '+lower(p.hit-p.thp)):'No body buffer.',
 'Release one':p=>p.slots?log({slots:p.slots-1},'One slot free.'):'Empty.',
 'Long rest':p=>log({cash:cap,thp:0,used:false,g:lv>=11&&p.g},'Check traits with time remaining. Restore Gourmand if known.')
})
}
if(current==='e289'){
const k="e289";
const max=()=>Math.ceil(pb/2),hp=p=>Math.ceil(p.max/(lv>=6?2:4)),lim=(p,loss)=>p.hall&&ordinary()?999:lower(max()-loss);
calc(k,[N('max','Your maximum HP',41,1,9999),N('n','Bodies present',0,0,999),N('loss','Open death clocks',0,0,3),N('buy','Direct paid creations',1,0,999),C('hall','Inside Divide and Conquer'),C('conga','Also use Conga Line'),N('atk','Own attacks per action',1,1,15)],p=>{
 if(p.hall&&!ordinary())return warn('Domain unavailable.');if(p.conga&&lv<11)return lock(11,'Conga Line');
 let n=p.n+p.buy,a=Math.min(n,p.hall?pb:max())*(lv>=6?2:1);
 if((lv<3&&p.buy>1)||n>lim(p,p.loss))return warn('Capacity exceeded','Paid cap outside '+lower(max()-p.loss)+'.');
 return view(p.buy*3+8*p.conga,metrics(['Bodies',n],['HP each',hp(p)],['Clone attempts',a],['Conga adds',p.conga?p.atk:0])+facet(p.hall&&law()?'Guaranteed inside against unprotected targets.':'Roll ordinary attacks.'))
},['nine bodies',18,{n:9,buy:0,hall:true}]);
const keys=['t1','t2','t3'],limit=p=>lower(max()-keys.filter(i=>p[i]).length);
ledger(k,'Each clock costs one outside slot. Use the free-body count for all temporary Domain clones. Track named HP and shared uses in the notes.',[balance(18),N('n','Outside originals',0,0,3),N('x','Inside only',0,0,999),...keys.map((k,i)=>N(k,'Lock '+(i+1),0,0,10)),C('bonus','Free body used'),C('saved','Death transfer used'),C('r','Reaction used'),T('notes','HP / shared uses','A 12 · B 14 · clash spent')],p=>meter('Paid originals',p.n,limit(p))+row('Death clocks',keys.map(k=>p[k]).join(' / '))+row('Live bodies',p.n+p.x),{
 'Create paid':p=>p.n>=limit(p)?'No open slot.':post(p,3,{n:p.n+1},'Paid body.'),
 'Original dies':p=>{let f=keys.find(i=>!p[i]);if(!p.n||!f)return 'No paid original.';let u=lv>=6&&p.cash<cap?1:0;return log({cash:p.cash+u,n:p.n-1,[f]:10},'Ten-round lock. Recovered '+u+'.')},
 'Next round':p=>log({bonus:false,r:false,...Object.fromEntries(keys.map(k=>[k,lower(p[k]-1)]))},'Clocks advance.'),
 'Bonus creation':p=>!ordinary()||p.bonus?'Once while active.':log({x:p.x+1,bonus:true},'Free body.'),
 'Count 20':p=>law()?log({x:p.x+1},'Domain arrival.'):'Event unavailable.',
 'Domain death':p=>p.x?log({x:p.x-1},'No refund.'):'None inside.',
 'Death transfer':p=>choose(11)||(p.saved||!(p.x+p.n)?'Check survivor and long-rest use.':post(p,5,{saved:true,...(p.x?{x:p.x-1}:{n:p.n-1})},'Use surviving HP. Temporary body first.')),
 'Collapse':p=>log({x:0,bonus:false},'Only ordinary bodies remain.'),
 'Long rest':p=>log({cash:cap,x:0,n:0,t1:0,t2:0,t3:0,bonus:false,saved:false,r:false},'Eight hours elapsed.')
})
}
if(current==='e480'){
const k="e480";
const entries=["Roll on this table at the start of each of your turns for the next minute, ignoring this result on subsequent rolls.", "A pillar of flame erupts beneath a random creature within 60 ft., causing Xd12 fire damage.", "Lightning arcs to up to 3 creatures within 30 ft., dealing Xd8 lightning each.", "Thunder explodes in a 15-ft radius around you. Creatures within range take Xd6 thunder damage.", "Burning cracks appear in a random 10-ft radius within 30 ft. A creature that starts their turn standing on these cracks takes Xd4 fire damage. The cracks disappear after X rounds.", "A 5-ft sphere of supercooled air forms in a random area within 15 ft., causing Xd8 cold damage, and a creature is frozen by ice and restrained until the end of their next turn.", "An electrical aura surrounds you until the end of your next turn. A creature that hits you with a melee attack takes 1d8 lightning damage.", "A thunderwave knocks creatures prone in a 15-ft radius around you.", "Meteor sparks rain in a 10-ft radius around you, causing Xd6 fire damage.", "You cast Chaos Bolt at 2nd level at a random creature in range.", "Cold explosions burst forth, causing a 5-ft radius sphere in range to take Xd6 cold damage, and the area becomes difficult terrain for X rounds.", "A 20-ft diameter sphere of swirling fire vortex appears at a random point within 60 ft. causing Xd6 fire damage.", "Lightning strikes a random creature within 30 ft. that is under open sky, causing Xd6 lightning damage.", "A 10-ft diameter sphere of thunder explodes at a random point within 40 ft., causing Xd6 thunder and pushing creatures 20 ft. away.", "Burning chains restrain the closest creature for X rounds. The target takes 2d6 fire damage at the start of their turns. A creature can make a Strength (Athletics) check as an action to burst the chains.", "One random creature within 60 ft. is pulled 30 ft. toward you.", "One random creature within 60 ft. is launched 30 ft. away.", "All creatures within 15 ft. teleport 10 ft. in random directions.", "Gravity reverses until the end of your next turn. Creatures within 60 ft. float upward 10 ft. and cannot move unless they have a fly speed. Once this ends, affected creatures harmlessly float down.", "Gravity crushes a random creature within 30 ft. causing Xd8 force damage.", "A gravity singularity forms at a random point within 60 ft. and pulls creatures within 30 ft. up to 15 ft. toward its center.", "Gravity doubles in a 20-ft radius around you. Creatures must make a Strength saving throw or become prone.", "Zero gravity boosts you until the end of your turn. Your movement speed is doubled.", "Spatial distortion gives disadvantage on ranged attacks in a 20-ft radius around you until the end of your next turn.", "A rift teleports a random creature within 30 ft. up to 60 ft. away.", "A random creature within 30 ft. must make a Wisdom save or be under the effects of Confusion for 1 round.", "Cosmic whispers impose disadvantage on the next attack made by a creature within 10 ft.", "Illusory duplicates appear around up to 3 random creatures within 10 ft. for X rounds. All creatures are under the effect of the Mirror Image spell.", "A random creature within 30 ft. becomes frightened of you for X rounds.", "The minds of creatures within 60 ft. briefly link, allowing creatures to hear each other's thoughts.", "A random creature within 30 ft. takes Xd6 psychic damage.", "A random creature within 30 ft. is flooded with information from multiple timelines and is stunned until the end of their turn.", "Creatures within 15 ft. have a burning in their eyes and disadvantage on Perception checks for 1 minute.", "A random creature within 30 ft. becomes charmed by you for X rounds.", "Up to X random creatures within 30 ft. must succeed a Wisdom save or attack a random target next turn.", "The ground 20 ft. around you becomes slick ice, causing difficult terrain for X rounds.", "Blinding sparks heavily obscure a random 15-ft radius area within 60 ft. for X rounds.", "Random stone structures appear and create half cover in a 15-ft radius around you.", "A violent gust pushes creatures within 5 ft. of you up to 15 ft. away from you.", "A dark storm cloud forms overhead for 1 minute. A random creature within 30 ft. of you takes 2d6 lightning damage at the start of your turn.", "A random non-magical object or structure within 30 ft. explodes. Creatures within 5 ft. of the object take Xd6 fire damage.", "The ground trembles like a minor earthquake 60 ft. around you. All creatures must make a Dexterity save or fall prone.", "Shards of fragmented light rain down in a 15-ft radius around you, causing Xd6 radiant damage.", "The environment becomes warped and distorted until the start of your next turn. You have disadvantage on attacks.", "You cast Chaos Bolt. On a hit, the bolt automatically ricochets to a second target.", "You cast Chaos Bolt, instead creating two bolts. Each bolt must target a different creature.", "You cast Chaos Bolt, which deals maximum damage on a hit.", "You cast Chaos Bolt, which teleports the target 20 ft. in a random direction on hit.", "You cast Chaos Bolt, which explodes in a 10-ft radius on impact, dealing damage to all creatures.", "You cast Chaos Bolt. On a hit, the bolt automatically ricochets 3 times.", "You cast Chaos Bolt, which deals half damage but stuns the target for 1 round.", "You are targeted by your own Chaos Bolt.", "Time slows down in a 10-ft radius around you, causing creatures to lose reactions for X rounds.", "Time speeds creatures within 10 ft., causing them to gain +20 ft. movement for X rounds.", "A mirror duplicate of you appears in an unoccupied space within 5 ft. of you for X rounds. It has 1 hit point, acts at the end of your turn, and can spend your Cursed Energy.", "A random creature within 30 ft. becomes invisible for X rounds.", "A random creature within 30 ft. gains advantage on attacks for 1 round.", "You gain temporary HP equal to your level.", "A random weapon within 30 ft. becomes unstable, causing disadvantage on attacks for X rounds.", "A gravity well restrains a random creature within 30 ft. for X rounds.", "Cosmic light cracks across the sky momentarily. A random creature within 30 ft. is blinded for X rounds.", "The timeline splits. Reroll twice on this table.", "You release a psychic scream, causing Xd6 psychic damage to creatures within 20 ft.", "All creatures within 60 ft. teleport randomly 60 ft. in any direction.", "A 3rd-level fireball erupts centered on you, but you are immune to the damage.", "A random creature within 30 ft. is banished until the end of its next turn.", "A cosmic beam strikes down and causes 8d6 radiant or necrotic damage to a random creature within 60 ft.", "All creatures within 120 ft. with cursed energy are affected by the Levitate spell, automatically failing their save as zero-gravity affects everyone for X rounds.", "A random creature within 30 ft. gains the benefits of the Haste spell for 1 round.", "A random creature within 30 ft. is paralyzed for 1 round.", "A portal appears at a random point within 60 ft., releasing a 15-ft cone of negative energy in a random direction, causing Xd12 necrotic damage.", "You gain resistance to all damage for 1 round.", "You emit an aura of reversal within 30 ft. for X rounds. Damage types deal the opposite within this aura (fire damage becomes cold, necrotic becomes radiant, etc.).", "Silence fills the area within 30 ft. around you for X rounds. All creatures in this space are immune to thunder damage, and communicating verbally or chanting for techniques is impossible.", "You gain a 60-ft fly speed for 1 minute.", "You open a portal within 10 ft. of you that teleports any creature that enters it 500 ft. into the air above.", "A random creature within 30 ft. is spaghettified, causing Xd12 force damage and gaining a random damaged limb on the Limb Damage Table.", "You form an Event Horizon 80 ft. around you, creating difficult terrain. Creatures within range must make a Strength saving throw or be pulled 15 ft. closer, repeating this save at the start of their turn. A creature that starts its turn within 5 ft. of you takes Xd12 force damage.", "Luck inverts for X rounds. Natural 20s become natural 1s and vice versa.", "A random creature within 30 ft. must repeat the same action they took last turn.", "A random creature within 30 ft. regains 50 hit points.", "A random creature within 30 ft. regains 1d4 Cursed Energy.", "The next creature that takes damage before the start of your next turn reflects the damage onto the attacker.", "A burst of positive energy causes all creatures within 120 ft. to lose concentration on any effects or techniques they were concentrating on, and deactivates any active cursed tool effects for X rounds.", "A random elemental dragon (CR = PB) appears in an unoccupied space within 30 ft. for X rounds. The GM determines the elemental statblock and the dragon attacks the nearest creature until the dragon disappears.", "Reality is in shambles and all creatures within 30 ft. randomly swap places.", "Gravity changes in a random direction for X rounds. All creatures within 60 ft. (other than you) must make a Dexterity saving throw to grab onto a nearby object or structure to stabilize themselves. Otherwise, they fall according to the new gravity.", "Folded space lets you teleport 60 ft. as a bonus action for X rounds.", "Space bends for a random creature within 30 ft. For X rounds, they must spend twice as much movement when moving and the range of their attacks and techniques is treated as being halved. The target appears normal to other creatures, but strangely slow and inaccurate.", "Gravity changes in a random direction for X rounds, and changes again at every start of your turn. All creatures within 60 ft. (other than you) must make a Dexterity saving throw to grab onto a nearby object or structure to stabilize themselves. Otherwise, they fall according to the new gravity.", "A random 10-ft diameter cube within 60 ft. is completely frozen in time. It cannot be affected in any way.", "You form an orbital pull, causing all ranged attacks to automatically miss you and fall into your orbit.", "A critical flux causes the next saving throw made before the start of your next turn to be a natural 20, causing the target to be completely unaffected.", "All creatures within 10 ft. of you roll at advantage for X rounds (including hostile creatures).", "Roll 3 times on this table.", "You regain all Cursed Energy spent.", "You choose any effect on this table that is less than 95.", "You choose any 2 effects on this table that are less than 95.", "You choose any 3 effects on this table that are less than 95.", "An act of god occurs. The GM decides a cosmic and potentially unexplainable benefit that causes the situation to turn entirely in your favor."],r100=()=>1+Math.floor(Math.random()*100),show100=(x,child=false)=>!x?'':box('№ '+x+' · X = '+pos(),child&&[1,62,95,97,98,99].includes(x)?'Secondary branch stops in a harmless flash.':safe(entries[x-1].replace(/X(?=d\d|\b)/g,String(pos()))));
calc(k,[S('kind','Check',['Bolt','Table reference','Count selection','Genesis + Entropy']),N('r','Table number',71,1,100),N('up','Extra paid levels',0,0,8),C('free','Overcharge feat available'),C('add','Amplify first hit'),C('dom','Inside Mandala'),C('unlock','Reversal known'),N('wide','Expansion steps',0,0,9),N('minor','Minor rules',0,0,3),N('time','Rounds added',0,0,100)],p=>{
 if(p.kind===1)return show100(p.r)+facet('Reference only · '+(p.r<=90?'Selectable at count.':'Roll required.'));if(p.kind===2)return !law()?warn('No live count.'):p.r>90?warn('Maximum choice is 90.'):show100(p.r);
 if(p.kind===3){let n=p.time+p.wide+p.minor,b=Math.max(2,2*m);if(!p.unlock||n&&lv<6)return warn('Check Reversal and Entropy unlocks.');return view(4+n,metrics(['Radius',30+10*p.wide+' ft'],['Rounds',b+p.time],['Starts required',n])+facet('Pay 1 per start. Extend first. Other innate features offline.'))}
 const bl=tier(1,3,5,8),a=bl+p.up+Number(p.free),e=(p.dom?dice:0),t=p.add?pos():0;
 if(lv<3||lv<6&&(p.add||p.up||p.free)||p.dom&&!ordinary())return warn('Check level and Domain availability.');if(a>9)return warn('Exceeds level 9.','Room above the automatic level · '+(9-bl));
 return view(2+p.up+Number(p.add),metrics(['Bolt level',a],['Opening dice','2d8 + '+(a+e+t)+'d6'],['Mean on hit',9+(a+e+t)*3.5],['Reach',p.dom?180:120])+facet(p.dom&&law()?'One shared hit on eligible occupants. No ricochets or Flash.':'A matching pair occurs on 12.5% of hits. Next hit before criticals averages '+(9+(a+e)*3.5)+'.'))
},['the room-wide Bolt',18,{dom:true},5,300],p=>({up:!p.kind,free:!p.kind,dom:!p.kind,add:!p.kind,r:p.kind===1||p.kind===2,unlock:p.kind===3,wide:p.kind===3,minor:p.kind===3,time:p.kind===3}));
const roll=p=>({a:r100(),b:p.tides?r100():0}),pick=(p,x)=>{
 if(!x)return 'No pending roll.';let a={a:0,b:0},t='';
 if(p.left){a.left=p.left-1;a.list=[...list19(p.list),x].join('; ');if(!a.left)a.credit=0;if(x===96&&p.credit){a.cash=p.cash+p.credit;a.credit=0;t=' · refunded '+p.credit+' CE'}if([1,62,95,97,98,99].includes(x))t=' · harmless secondary flash'}
 else if(p.delayed){a.delayed=false;a.first=0;a.list=String(x);a.credit=0}
 else {a.first=x;a.left=x===62?2:x===95?3:0;a.need=x>=97&&x<=99?x-96:0;if(x===1)a.future=10;if(x===96){a.cash=p.cash+p.credit;t=' · refunded '+p.credit+' CE'}if(!a.left)a.credit=0}
 return log(a,'Settled '+x+t)
};
const guard=p=>p.a||p.left||p.need?'Settle the pending result first.':'';
ledger(k,'Buy a roll, then keep A or B. Roll each child separately. Replace a pending A with a physical roll if desired. Use the choice field to choose for 97–99 or set a count. Extras record actual payment for steering or amplification before settlement. Record Balance and targets below.',[balance(22),C('tides','Own Tides of Chaos'),N('extra','Extras paid',0,0,3),N('a','A · physical override',0,0,100),N('b','B',0,0,100),N('first','Parent result',0,0,100),N('left','Children due',0,0,3),N('need','Choices due',0,0,3),N('number','Choice or count',70,1,100),N('credit','Refundable CE',0,0,5),N('future','Starts left',0,0,10),C('delayed','Resolving a delayed roll'),T('list','Settled child numbers','Separated by semicolons'),N('spent','Balance spent',0,0,6),T('protected','Recovery turns due','Target and initiative')],p=>meter('Balance',p.spent,lv>=11?pb:0)+row('Pending',p.a?'Choose A or B':p.left?'Draw a child':p.need?'Name a choice':'Ready')+show100(p.a,!!p.left||p.delayed)+show100(p.b,!!p.left||p.delayed)+show100(p.first)+list19(p.list).filter(t=>/^\d+$/.test(t)&&+t>0&&+t<=100).map(x=>show100(+x,true)).join(''),{
 'Pay and draw':p=>guard(p)||choose(p.tides?6:3)||post(p,2+p.extra,{...roll(p),credit:2+p.extra,first:0,list:'',delayed:false,extra:0},'Chaos'),
 'Keep A':p=>pick(p,p.a),'Keep B':p=>!p.tides||lv<6?'Need Tides.':pick(p,p.b),
 'Roll child':p=>p.a||!p.left?'Need an unresolved child and no pending draw.':log(roll(p),'Child drawn'),
 'Name choice':p=>!p.need||p.number>=95||has19(p.list,p.number)?'Choose a distinct result from 1 to 94 when prompted.':log({list:plus(p.list,String(p.number)),need:p.need-1},'Chose '+p.number),
 'Next start':p=>guard(p)||(!p.future?'No delayed rolls owed.':log({...roll(p),future:p.future-1,delayed:true,first:0,list:'',credit:0},'Delayed draw')),
 'Count 20':p=>guard(p)||(!law()||p.number>90?'Live count and a result at most 90 required.':log({first:p.number,list:'',credit:0,left:p.number===62?2:0,future:p.number===1?10:p.future},'Count · '+p.number)),
 'Balance':p=>choose(11)||(p.spent>=pb?'No uses left.':log({spent:p.spent+1},'Used Balance'))
});
}
if(current==='e482'){
const k="e482";
calc(k,[N('str','STR modifier',3,-5,20),N('chance','Hit chance %',65,0,100),S('target','Target',['Creature','Structure','Construct','Earth elemental or petrified']),C('sense','Quarry Sense'),C('living','Living Quarry'),N('roll','Base d8 rolled',5,1,8),N('hp','Section HP',45,1,9999),C('paid','Prepay Strike',true),C('burst','Keystone on break')],p=>{
 const b=lv>=6?15:10,h=p.chance/100,q=lv>=6&&p.living&&p.target>=2,d=p.target===1||q||p.target===2&&p.sense?2:1,dam=d*Math.max(0,p.roll+p.str+p.paid*b),key=p.burst&&p.target===1&&dam>=p.hp;
 if(p.living&&p.target>=2&&lv<6)return lock(6,'Living Quarry');
 return view(p.paid*2+Number(key),metrics(['Single hit',dam],['Double applied',d===2?'Yes':'No'],['HP left',Math.max(0,p.hp-dam)],['Style DC',8+pb+p.str])+ (key?box('Keystone · DEX half',(pb+p.paid*b)+' / '+Math.floor((pb+p.paid*b)/2)+' damage, including you within 10 ft.'): '')+bar('Extra mean per 2 CE · before defenses',['Strike','Fury'],[h*b*d,h*2*(4.5+p.str+Math.max(0,-p.str-4.5))*d])+(lv>=3?facet('Fracture · Strike '+p.chance+'% · both Fury hits '+fmt(h*h*100)+'%.'):'')+facet('No criticals, material threshold, extra riders or resistance.'))
},['the sluice',6,{str:4,target:1,burst:true},4],p=>({sense:p.target===2,living:p.target>=2,burst:p.target===1}));
ledger(k,'Record eligible marks only. A mark placed this turn lasts through the next. Remove it if a creature braces or completes 10 ft of voluntary movement. The reaction spends it before movement.',[balance(),who(),T('now','Fresh','East post'),T('old','Expiring','West post'),C('used','Reaction spent'),T('result','Direction or outcome','5 ft east, cover')],p=>meter('Fractures',names(p.now+';'+p.old).length,lv>=20?2:1)+row('This turn',p.now||'—')+row('Through this turn',p.old||'—'),{
 'Mark':p=>{if(!p.who)return 'Name a subject.';let a=rm(p.old,p.who),b=plus(p.now,p.who);return choose(3)||(names(a+';'+b).length>(lv>=20?2:1)?'Remove a mark to replace it.':log({now:b,old:a},'Fracture · '+p.who))},
 'Spend or clear':p=>has19(p.now+';'+p.old,p.who)?log({now:rm(p.now,p.who),old:rm(p.old,p.who)},p.who+' · '+(p.result||'cleared')):'No matching mark.',
 'Catch':p=>choose(11)||(p.used||!has19(p.now+';'+p.old,p.who)?'Need reaction and mark.':post(p,2,{used:true,now:rm(p.now,p.who),old:rm(p.old,p.who)},'Catch · '+p.who+' '+p.result)),
 'New turn':p=>log({now:'',old:p.now,used:false},'Prior expiries removed.')
})
}
if(current==='e483'){
const k="e483";
calc(k,[S('use','Opening',['Automatic full flower','Offer a petal','Downwind at ally','Seed','The Last Pond']),N('cha','CHA modifier',3,-5,20),N('hit','Incoming damage',5,0,9999),N('uniq','Unique targets',2,0,100),N('save','Successful saves',1,0,100),N('roll','Damage roll · 0 for mean',0,0,999),C('fresh','Include initial planting',true),C('done','Full opening used this round')],p=>{
 const seed=p.use===3,pond=p.use===4,link=[1,2].includes(p.use),n=seed?2:pond?10:lv>=11?6:4,g=choose([1,1,3,6,18][p.use]);
 if(g)return warn(g);if(p.done&&!seed||!p.hit&&!pond)return warn('No eligible trigger.');if(p.save>p.uniq||p.roll&&(p.roll<n||p.roll>n*4))return warn('Check saves or dice total.');let hit=p.roll||n*2.5,half=p.roll?Math.floor(p.roll/2):hit/2-.25;
 return view(2*p.fresh+[0,0,1,0,5][p.use],metrics(['DEX DC',8+pb+p.cha],['Pool',n+'d4'],['Failure',hit],['Success',half],['Group total',(p.uniq-p.save)*hit+p.save*half],['After warning',pond?'—':Math.max(0,p.hit-(link?pb:0))])+facet((link?'Reaction spent. ':'')+(seed?'Separate seed.':pond?'Up to '+pb+' allies move.':'One full opening.')+' Use only the largest overlapping pool per incident.'))
},['the narrow room',1,{use:1,roll:11},3],p=>({hit:p.use!==4,done:p.use!==3}));
const types=['Full','Small seed'],find=(s,n)=>list19(s).findIndex(t=>keyOf(t.split(' / ')[0])===keyOf(n));
ledger(k,'Use a different name for each blossom, including a second one on you. Each record is a name / remaining rounds. Use the top-of-round button for openings. Tick durations at your turn start. An hour equals 600 rounds.',[balance(),S('type','Plant',types),who('Bearer or surface'),T('flowers','Full flowers','Self / 10'),T('seeds','Seeds','Guide / 9'),T('link','Current links','Self → guide'),C('two','Double Bloom'),C('surface','Seeded Ground'),C('open','Full opened this round'),C('rx','Reaction spent'),C('max','Maximum spent')],p=>meter('Full',list19(p.flowers).length,p.two?2:1)+meter('Seeds',list19(p.seeds).length,lv>=6?pb:0)+row('Reaction',p.rx?'Spent':'Ready')+row('Opening',p.open?'Seeds only':'Available'),{
 'Plant':p=>{let a=p.type?'seeds':'flowers',n=name19(p.who);if(!p.who||n.includes(' / ')||find(p[a],n)>=0)return 'Give a unique name without a slash.';if(p.type&&lv<6||list19(p[a]).length>=(p.type?pb:p.two?2:1))return 'Check level and free slots.';return post(p,2,{[a]:plus(p[a],n+' / '+(!p.type&&p.surface?600:10))},'Planted '+n)},
 ...Object.fromEntries(['Automatic','Offer','Downwind','Last Pond','Discard'].map((title,x)=>[title,p=>{let a=p.type?'seeds':'flowers',j=find(p[a],p.who),rx=x===1||x===2;if(j<0)return 'Plant not found.';if(x!==4&&(p.type&&x||!p.type&&p.open||rx&&p.rx||x===2&&lv<3||x===3&&(lv<18||p.max)))return 'Check opening, reaction, flower type or level.';return post(p,x===2?1:x===3?5:0,{[a]:list19(p[a]).filter((_,i)=>i!==j).join('; '),open:p.open||!p.type&&x!==4,rx:p.rx||rx,max:p.max||x===3},title+' · '+p.who+' · remove its link.')} ])),
 'New round':p=>log({open:false},'Full opening available.'),
 'Your start':p=>{let tick=s=>list19(s).map(t=>t.split(' / ')).filter(([n,r])=>+r>1).map(([n,r])=>n+' / '+(r-1)).join('; ');return log({rx:false,flowers:tick(p.flowers),seeds:tick(p.seeds)},'Reaction ready. Check expired links.')}
})
}
if(current==='e484'){
const k="e484";
const red=(kind,still)=>kind===0?(lv>=6?3:2)*pb:kind===1&&still?pb:0;
calc(k,[S('kind','Incoming',['Cursed hit','Mundane damage','Save-only curse','Set ward only']),N('hit','Incoming damage',8,0,9999),C('other','Ally or barrier'),C('still','Still Water'),S('route','Use',['My next damage','Routed damage or ward','Floodgate','Return channel','Watershed']),C('reply','Catch and Release')],p=>{
 if(p.kind===3)return view(1,metrics(['Through',Math.max(0,p.hit-pb)],['Packet','None']));let n=red(p.kind,p.still),d=Math.max(0,p.hit-n);
 if(!n||!p.hit)return warn('No qualifying Catch.');let g=choose(Math.max(p.other?6:1,[1,3,1,11,18][p.route]));if(g)return warn(g);
 return view(2+6*(p.route===4),metrics(['Prevented',p.hit-d],['Through',d],['Packet value',pb],['Price after Catch',p.route===4?6:0])+box(['Personal damage +'+pb,'Assign '+pb+' once',pb*2+' force','3d8 + '+pb+' · '+(13.5+pb)+' mean','6d8 · up to '+pb+' wards of '+3*pb][p.route],p.reply&&!d?'An attacker in range allows one immediate reply. '+(p.route===0?'Packet applies on hit.':p.route>=3?'A hit consumes the packet and cancels the later use.':'No bonus.'):'No immediate reply included.'))
},['the arch',6,{other:true,route:1,reply:true},4],p=>({still:p.kind===1,route:p.kind!==3,reply:p.kind!==3,other:p.kind!==3}));
ledger(k,'One packet. Enter the remaining starts or end turns manually for a held packet. A new catch replaces the previous record. Choose a recipient before a route. Confirm a positive reduction before recording a catch.',[balance(),N('packet','Points',0,0,6),S('owner','Use',['Personal','Ally attack','Ward','Floodgate']),T('ally','Routed to','Willing ally or barrier'),C('rx','Reaction spent'),C('store','Reservoir'),C('split','Ripples'),N('take','Points used',1,1,6),N('life','Turn ends left',0,0,11),C('on','Caught on your turn')],p=>meter('Packet',p.packet,pb)+row('Recipient',p.owner===0?'You':p.ally||'Unassigned')+row('Expiry',p.life+' end turns'),{
 'Catch':p=>p.rx?'Reaction unavailable.':p.owner>0&&!p.ally?'Name a recipient.':p.owner>0&&p.owner<3&&lv<3?'Level 3 needed.':post(p,2,{rx:true,packet:p.owner===3?0:pb,life:p.owner===3?0:(p.store&&!p.owner?10:1)+Number(p.on)},p.owner===3?'Discharged '+2*pb:'Caught '+pb+' · '+(p.owner?p.ally:'personal')),
 'Set and reclaim':p=>choose(20)||(p.packet?'Already carrying a packet.':post(p,1,{packet:pb,owner:0,life:2},'Set and reclaimed.')),
 'Spend':p=>{let v=p.split&&!p.owner&&lv>=6?p.take:p.packet;if(!v||v>p.packet)return 'Check remaining points.';return log({packet:p.packet-v,life:p.packet===v?0:p.life},'Applied '+v+' points')},
 'Return channel':p=>choose(11)||(p.owner||p.packet!==pb?'Need intact personal packet.':log({packet:0,life:0},'Channel · spend even on miss.')),
 'Watershed':p=>choose(18)||(p.owner||p.packet!==pb?'Need intact personal packet.':post(p,6,{packet:0,life:0},'Watershed · '+3*pb+' per ward')),
 'Turn start':p=>log({rx:false},'Reaction ready.'),
 'Turn end':p=>log({life:lower(p.life-1),packet:p.life>1?p.packet:0},p.life===1?'Expired.':'End of turn.')
})
}
if(current==='e515'){
const k="e515";
calc(k,[S('kind','Test',['Cursed Illusion','Phase Fist','Invisible object','Mirror’s Spite','Hidden mark']),N('targets','Subjects',1,1,20),N('cha','CHA save bonus',2,-10,40),N('intel','INT save bonus',2,-10,40),C('goofy','Funny Faces on each failure'),N('ac','Target AC',16,1,60),N('attack','Real attack bonus',8,-10,40),S('size','Object',['Tiny','Small','Medium','Large','Huge','Gargantuan'],2),N('alt','Other legal targets',3,0,200),C('ward','Attacker protected')],p=>{
 let g=choose([1,3,6,18,3][p.kind]);if(g)return warn(g);
 if(p.kind===0){if(p.targets>(lv>=6?pos():1))return warn('Too many targets.');let a=1-d20(dc,p.cha),b=d20(dc,p.intel),f=1-b**(lv>=6||p.goofy?2:1);
 return view(2*p.targets,metrics(['Entry failure',fmt(a*100)+'%'],['Both fail',fmt(100*a*f)+'%'],['Expected cursed',fmt(a*p.targets)],['Two named failures',p.targets>=2?fmt(100*a*a)+'%':'—'])+facet('Unmodified saves. '+(p.goofy?'Budget another 2 CE for each failed entry. Extra disadvantage cannot stack.':'')))}
 if(p.kind===1){let a=d20(p.ac,pb+m,true)**2,b=d20(p.ac,p.attack,true),c=1-(1-b)**2;return view(3,metrics(['Phase connects',fmt(a*100)+'%'],['Advantaged hit rate',fmt(100*c)+'%'],['Overall real hit',fmt(100*(a*c+(1-a)*b))+'%'],['Double dice hit',fmt(100*(1-a)*b)+'%']))}
 if(p.kind===2)return view([1,2,3,4,6,10][p.size]+3,box(p.size>=2?'Collision · 1d6 and reaction':'Below collision size'));
 if(p.kind===3)return !law()||p.ward?warn('No eligible redirection.'):metrics(['Still targets you',fmt(100/Math.max(2,p.alt+1))+'%'],['Other outcome',p.alt?'One of '+p.alt+' others':'Miss']);
 return view(5,box('Precise within '+(300+100*pb)+' ft','Total on a failed entry. Daily extension 5 CE in range.'))
},['the phase roll',6,{kind:1,ac:16,attack:8},5],p=>({targets:!p.kind,cha:!p.kind,intel:!p.kind,goofy:!p.kind,ac:p.kind===1,attack:p.kind===1,size:p.kind===2,ward:p.kind===3,alt:p.kind===3}));
ledger(k,'Record the two failed entry saves independently, including the cost of misses. Multiple subjects in one level 6 action still cost 2 each. Compare notes only with communication. Mark who passed the new CHA saves before resolving.',[balance(),T('one','First observer','Scout'),T('two','Second observer','Medic'),T('oneLie','First account','Red scarf'),T('twoLie','Second account','Captain’s face'),C('a','First cursed'),C('b','Second cursed'),C('link','Reports active'),C('s1','First passes repeat'),C('s2','Second passes repeat'),N('others','Spite alternatives',3,0,200),C('used','Spite spent')],p=>row(p.one||'First',p.a?p.oneLie||'Cursed':'Clear')+row(p.two||'Second',p.b?p.twoLie||'Cursed':'Clear')+row('Discrepancy',p.link&&p.a&&p.b?'Active':'None'),{
 'Failed first':p=>post(p,2,{a:true},'First cursed.'),'Failed second':p=>post(p,2,{b:true},'Second cursed.'),'Resisted':p=>post(p,2,{},'No curse.'),
 'Pair':p=>p.a&&p.b&&p.oneLie&&p.twoLie&&keyOf(p.oneLie)!==keyOf(p.twoLie)&&p.one&&p.two&&keyOf(p.one)!==keyOf(p.two)?log({link:true},p.one+' · '+p.oneLie+' / '+p.two+' · '+p.twoLie):'Enter two different witnesses, curses and different accounts.',
 'Compare':p=>p.link&&p.a&&p.b?log({link:false,a:!p.s1,b:!p.s2,s1:false,s2:false},'Accounts compared. Apply checked saves.'):'No active contradiction.',
 'Spite':p=>{if(p.used||!law())return 'No live Spite.';let n=1+Math.floor(Math.random()*Math.max(2,p.others+1));return log({used:true},n===1?'1 · You':p.others?n+' · alternative '+(n-1):'2 · miss')},
 'New round':p=>log({used:false},'Spite reset. Check deadlines.')
})
}
if(current==='e516'){
const k="e516";
const bonusHit=()=>lv>=11?2*pb:5;
calc(k,[S('kind','Source',['Synovia','Bone Broth','Paired','Mites']),N('hits','Later damaging hits',1,0,200),N('used','Already spent',0,0,6),C('none','Boneless subject'),N('con','Target CON modifier',5,-5,30),N('tl','Target level or rounded CR',20,1,100),C('double','Double injury requirement')],p=>{
 let g=choose([1,6,18,3][p.kind]);if(g)return warn(g);if(p.none)return warn('No eligible bones.');let n=Math.max(1,p.con*p.tl),x=bonusHit(),a=p.hits*x,b=Math.min(p.hits,lower(pb-p.used))*x;
 return view([4,10,6,3][p.kind],(p.kind===3?metrics(['Injury',n],['Requires',p.double?2*n:n],['HP surcharge',0],['Broken on failure',p.double?'No':'Yes']):box('First save · 4d12 · 26 mean','Per target. CON half on success, no new weakness.'))+(p.kind!==3||lv>=18?bar('Extra damage on one failed target',['Every hit','Proposed','One hit'],[a,b,p.used>=pb?0:x])+facet('New hit budget · '+pb+' regardless of the number of attackers.'):''))
},['thirteen hits',18,{hits:13}],p=>({con:p.kind===3,tl:p.kind===3,double:p.kind===3,hits:p.kind!==3||lv>=18,used:p.kind!==3||lv>=18}));
const parts=s=>list19(s).map(a=>a.split('/')),pack=a=>a.map(t=>t.join('/')).join('; '),find=p=>parts(p.entries).find(a=>keyOf(a[0])===keyOf(p.who));
ledger(k,'Each record shows name / hits spent / remaining ends of your own turns. Enter new failed targets one by one after paying once per cast. Reapplication preserves spent boxes. Use two ends on your turn, one if catching a foe off turn.',[balance(24),who(),T('entries','Active','Hunter/0/2'),N('hits','New hits',1,1,200),C('off','Off turn'),T('limbs','Injuries','Guard · left arm')],p=>parts(p.entries).map(([n,h,t])=>meter(n,clamp(h,0,pb),pb,'Expires in '+safe(t)+' turn ends')).join('')+row('Next bonus',bonusHit()),{
 'Pay single':p=>post(p,4,{},'Single save.'),'Pay Broth':p=>choose(6)||post(p,10,{},'All in radius.'),'Pay pair':p=>choose(18)||post(p,6,{},'Two saves.'),'Pay mites':p=>choose(3)||post(p,3,{},'Record injury on failure.'),
 'Weaken':p=>{let a=parts(p.entries),b=find(p);if(!p.who||/[;/]/.test(p.who))return 'Use a name without punctuation.';let t=p.off?1:2;if(!b)a.push([p.who,0,t]);else a=a.map(r=>keyOf(r[0])===keyOf(p.who)?[r[0],r[1],Math.max(clamp(r[2],0,2),t)]:r);return log({entries:pack(a)},p.who+' weakened.')},
 'Hits':p=>{let a=parts(p.entries),b=a.find(r=>keyOf(r[0])===keyOf(p.who));if(!b)return 'No matching target.';let h=clamp(b[1],0,pb),v=Math.min(p.hits,pb-h);b[1]=v+h;return log({entries:pack(a)},p.who+' · +'+v*bonusHit()+' total. Weakness remains.')},
 'Turn end':p=>log({entries:pack(parts(p.entries).filter(r=>+r[2]>1).map(([n,h])=>[n,h,1]))},'Expired subjects cleared.')
})
}
if(current==='e528'){
const k="e528";
calc(k,[C('mass','Total Euphoria'),N('n','Count · secondary or Total',2,0,60),N('wis','WIS save bonus',4,-10,50),C('adv','Advantage'),C('immune','Immune'),C('ouch','Hysterics'),N('turn','Turn number',1,1,10)],p=>{
 if(p.mass&&(lv<18||!p.n||p.n>pb))return warn('At 18 choose 1 to '+pb+' enemies.');if(p.immune)return warn('No effect or wave.');
 let a=1-d20(dc,p.wis),b=1-d20(dc-4,p.wis),f=p.adv?a*a:a,r=p.mass?p.n:1,wave=!p.mass&&lv>=6?p.n:0;
 return view(2,metrics(['Failure',fmt(f*100)+'%'],['Actions initially lost',fmt(f*r)],['Secondary giggles',fmt(wave*f)],['Locked at turn '+p.turn,lv<11&&p.turn>1?0:fmt(r*f**p.turn)],['Mean psychic',p.ouch?fmt(9*(r+wave)*(p.adv?b*b:b)):0],['Reach',p.mass||lv<3?30:60])+bar('First save · expected locks',['Ordinary','Advantage'],[a*r,a*a*r]))
},['six enemies',18,{mass:true,n:6},5]);
const states=['Clear','Brief smile','Incapacitated','Lingering','Total lock'],after=p=>p.stage===2?{stage:3,turns:10}:{stage:0,turns:0};
ledger(k,'Follow one subject. Use one sheet payment for a main cast. Set other subjects directly after exporting the first. For early Tickle use Turn end with no repeat. A one-round smile is recorded as one affected turn.',[balance(),who(),S('stage','Stage',states),N('turns','Turns left',0,0,10),C('used','Total spent'),C('passed','Save passed'),C('near','Secondary subject')],p=>row('Stage',states[p.stage])+meter('Affected turns',p.turns,10)+row('Can act',[2,4].includes(p.stage)?'Harmless task only':'Yes'),{
 'Tickle':p=>p.near&&lv<6?'Spread begins at 6.':post(p,p.near?0:2,p.near?(p.passed?{}:{stage:3,turns:10}):p.passed?(p.stage>1?{}:{stage:1,turns:1}):{stage:2,turns:lv>=11?10:1},p.who+' · '+(p.near?'separate subject':'primary')),
 'Total':p=>choose(18)||(p.used?'Already used.':post(p,2,p.passed?{used:true}:{stage:4,turns:10,used:true},'Total resolved.')),
 'Turn end':p=>log(p.turns<=1||p.passed&&[2,4].includes(p.stage)?after(p):{turns:p.turns-1},'Advance subject by one turn.'),
 'Damage save':p=>lv<11||![2,4].includes(p.stage)?'No longer lock.':log(p.passed?after(p):{},p.passed?'Released.':'Still laughing.'),
 'Receive help':p=>p.stage===3?log({stage:0,turns:0},'Giggles cleared.'):p.stage===2||p.stage===4?log({},'Advantage on next repeat before helper’s turn.'):'No lingering stage.'
})
}
if(current==='e530'){
const k="e530";
const menu=['Cup','Gallon','Standing order','Pharmacist','The Usual','The Grief'],unlock=[1,3,11,18,18,1],cups=[1,16,1,1,640,1],bulk=x=>[1,4].includes(x),pour=(x,t)=>Math.floor(cups[x]*(bulk(x)?t:10)*10)/100;
calc(k,[S('kind','Order',menu),N('turns','Actions completed',10,0,10),N('vessel','Capacity in cups',640,0,9999),C('far','Remote vessel'),C('potion','Prior potion today'),C('barrel','Prior barrel this rest'),C('friend','Closing shift')],p=>{
 let x=p.kind,g=choose(unlock[x])||(p.far&&x!==5?choose(6):'')||(p.friend&&[0,2].includes(x)?choose(20):'');
 if(g)return warn(g);if(x===3&&p.potion||x===4&&p.barrel)return warn('Use expended.');
 let n=x===5?1:Math.min(p.vessel,pour(x,p.turns)),extra=p.friend&&[0,2].includes(x)&&n?1:0;if(x===3&&n<1)return warn('Need space for a full dose.');
 return view(x===5?0:1,metrics(['Cups delivered',n],['Gallons',fmt(n/16)],['Second drinker',extra],['Duration',bulk(x)?p.turns+' turns':x===2?'Bonus action':x===5?'GM event':'Action'])+facet(x===3?'One dose. Mean 7 HP when administered.':x===5?'Never a combat benefit.':bulk(x)?'Partial retention is proportional to completed turns.':'Check recipient and attack economy.'))
},['the shelter',18,{kind:4,turns:3}],p=>({turns:bulk(p.kind),vessel:p.kind!==5,far:p.kind!==5,potion:p.kind===3,barrel:p.kind===4,friend:[0,2].includes(p.kind)}));
ledger(k,'The optional memories stay on this device unless you save and share them. Record orders as they begin. A day and a long rest can change at different times.',[balance(),T('one','First order','Green cup, lemon'),T('two','Second order','Available at 11'),T('memo','A detail they remember','Optional'),S('kind','Service',menu),C('dose','Potion used today'),C('usual','Barrel used this rest'),C('grief','Free scene cup given'),C('mem','Memory cup used'),N('time','Bulk turns left',0,0,10),C('big','Barrel pour')],p=>row('Available', [!p.dose&&lv>=18?'Potion':'',!p.usual&&lv>=18?'Barrel':'',!p.grief?'Scene cup':'',!p.mem?'Memory':''].filter(Boolean).join(' · ')||'Paid cups only')+(p.time?meter('Steady actions',10-p.time,10,pour(p.big?4:1,10-p.time)+' cups retained'):'')+row('Standing order',p.one||'—')+(lv>=11?row('Second',p.two||'—'):'')+row('Detail',p.memo||'—'),{
 'Serve':p=>{let x=p.kind;return choose(unlock[x])||(x===3&&p.dose||x===4&&p.usual||x===5&&p.grief?'Use expended.':p.time&&x!==5?'Finish or interrupt first.':post(p,x===5?0:1,{usual:p.usual||x===4,dose:p.dose||x===3,grief:p.grief||x===5,...(bulk(x)?{big:x===4,time:9}:{})},menu[x]+(bulk(x)?' · first turn complete':'')))},
 'Pour':p=>p.time?log({time:p.time-1},pour(p.big?4:1,11-p.time)+' cups retained.'):'No active pour.',
 'Interrupt':p=>p.time?log({time:0},'Stopped · '+pour(p.big?4:1,10-p.time)+' cups retained.'):'No active pour.',
 'Memory':p=>p.mem||p.time?'Unavailable.':post(p,1,{mem:true},'A memory served.'),
 'New scene':p=>log({grief:false},'New scene.'),'Dawn':p=>log({dose:false},'New day.'),'Long rest':p=>log({mem:false,usual:false,time:0},'Rest complete. Set CE to your actual pool.')
})
}
if(current==='e532'){
const k="e532";
calc(k,[S('kind','Phrase',['Sound the line','Broken cadence','The Final Note','After damage']),C('start','Include opening',true),N('damage','Damage taken',8,1,9999),N('con','CON save bonus',3,-10,40),N('wis','WIS save bonus',1,-10,40),C('pitch','Keep Your Own Tempo'),N('n','Other creatures in area',3,0,999),N('s','Successful saves',1,0,999)],p=>{
 const x=p.kind;if(x===3){let f=Math.max(10,Math.floor(p.damage/2)),c=d20(f,p.con),w=(1-d20(12,p.wis))**(p.pitch?2:1);return metrics(['Focus DC',f],['Silenced',fmt(100*(1-c))+'%'],['Still playing, compelled',fmt(100*c*w)+'%'],['Still playing, free',fmt(100*c*(1-w))+'%'])}
 let a=1+steps(lv,5,11,17),b=1+steps(lv,3,11),g=choose([1,3,18][x]);if(g)return warn(g);if(!x)return view(2*p.start,box(a+'d8'+sign(m)+' + '+b+'d6',fmt(a*4.5+m+b*3.5)+' mean · one actual hit.'));
 if(p.s>p.n)return warn('Check number of saves.');let hit=x===1?14:55;return view(2*p.start+(x===1?1:3),metrics(['Other damage',x===1?'4d6':'10d10'],['Group mean',(p.n-p.s)*hit+p.s*(hit/2-.25)],['Personal price',x===1?'1d6':'4d10'],['Self mean',x===1?3.5:22])+facet(x===1?'Voluntary, beat 3 or 4. A forced 4 is free. Setup and finish occur on different turns.':'All others within 60 ft. Cannot be forced.'))
},['the last note',18,{kind:2,n:2,s:1}],p=>({damage:p.kind===3,con:p.kind===3,wis:p.kind===3,pitch:p.kind===3,n:p.kind===1||p.kind===2,s:p.kind===1||p.kind===2,start:p.kind!==3}));
const rest={beat:0,turn:0,comp:false,hurry:false,step:false},bad=p=>!p.beat?'Start a performance.':'';
ledger(k,'Advance at each later start. At four decide before proceeding. Record WIS only when Focus holds. Resolve actual damage at the table. A cutoff is the ally’s reaction. Keep failed compulsion saves across performances.',[balance(),N('beat','Beat',0,0,4),N('turn','Turn',0,0,10),C('comp','Compelled'),C('hurry','Hurry spent'),C('step','The Conductor’s Cue move spent'),C('final','Final Note spent'),N('fail','Failed saves',0,0,999),T('aud','24-hour immunities','Name, mode, time')],p=>meter('Phrase',p.beat,4)+row('Cue',p.beat===4?p.comp?'Cut off or resolve at end':'Cut off, end or loop':p.beat?p.comp?'Compelled':'Free':'Quiet')+row('Story hook',p.fail>=3?'Available':'Waiting'),{
 'Begin':p=>p.beat?'Already playing.':post(p,2,{...rest,turn:1,beat:1},'Begin · record Audience or Draw.'),
 'Next start':p=>bad(p)||(p.beat===4?'Resolve the cue first.':p.turn===10?log(rest,'Minute ended.'):log({turn:p.turn+1,beat:p.beat+1},'Beat '+(p.beat+1))),
 'Hurry':p=>choose(3)||bad(p)||(p.hurry||p.beat===4?'Unavailable.':log({hurry:true,beat:p.beat+1},'Hurried.')),
 'Failed WIS':p=>bad(p)||log({comp:true,fail:p.fail+1},'Compelled.'),
 'Repeat passed':p=>!p.comp||p.beat===4?'No repeat before a forced release.':log({comp:false},'Free.'),
 'Loop':p=>p.comp||p.beat!==4?'Requires a free fourth beat.':log({beat:1},'Loop with no new audience.'),
 'Broken cadence':p=>choose(3)||(p.comp||p.beat<3?'Requires free beat 3 or 4.':post(p,1,rest,'4d6 area · 1d6 to self.')),
 'Forced end':p=>p.beat===4&&p.comp?log(rest,lv<3?'Quiet ending.':'Forced · 4d6 area and 1d6 self.'):'Requires compelled fourth beat.',
 'Final Note':p=>choose(18)||bad(p)||(p.comp||p.final?'Compelled or expended.':post(p,3,{...rest,final:true},'Final · 10d10 and 4d10 to self.')),
 'Cutoff or lost Focus':p=>bad(p)||log(rest,'Ended without a release.'),
 'Quiet stop':p=>bad(p)||(p.comp?'Cannot end voluntarily.':log(rest,'Stopped.'))
})
}
if(current==='e560'){
const k="e560";
const injury=(bank,interest)=>Math.floor(lower(bank-lv*(interest?15:10))/2);
calc(k,[S('mode','Trigger',['Attack','Save','Revenge release']),N('target','Incoming total or DC',17,1,200),N('score','Counter total',17,-50,200),N('dam','Incoming rolled damage',9,0,9999),N('boost','Extra CE',2,0,9999),N('roll','Amplification total',8,0,99999),N('ac','Source AC',18,0,80),C('saved','Originator saves'),C('max','Absolute running'),S('clone','Counter by',['Original','Clone','Thousand Reflections clone']),N('bank','Revenge total',169,0,9999999),C('interest','Interest on Pain'),C('miss','Release misses')],p=>{
 if(p.mode===2){if(lv<6||!p.bank)return warn('Need a positive bank at level 6 or later.');let n=lv*(p.interest?15:10),v=p.clone?0:injury(p.bank,p.interest);return view(p.interest?2:3,metrics(['Threshold',n],['Bank on hit',p.miss?0:p.clone?Math.min(p.bank,n):p.bank],['Backlash',v],['Arm',v>=30?'Breaks':'Safe'],['After release',0],['First break',p.clone?'—':n+60]))}
 let die=lv>=11?12:8,lim=pb*(p.max?2:1),b=lower(p.boost-lim),gap=p.score-p.target,x=gap>=10&&lv>=11?2:1,bill=p.boost+(p.max?1:2);
 if(p.max&&(p.clone||lv<18)||p.clone&&b)return warn('Check Maximum or clone threshold.');if(p.boost&&(p.roll<p.boost||p.roll>die*p.boost))return warn('Enter a legal roll for '+p.boost+'d'+die+'.');
 let z=gap<0?0:Math.floor((p.dam+(p.boost?p.roll:0))*x*(p.mode&&p.saved?.5:1)),a=Math.floor(z*[100,25,33][p.clone]/100);
 return view(bill,metrics(['Contest',gap<0?'Lost':x===2?'Doubled':'Answered'],['Returned',a],['Condition',gap>=0&&(p.mode?!p.saved:p.score>=p.ac)?'If present':'No'],['Safe input',lim],['Backlash dice',b?b+'d'+die:0],['Mean backlash',avg(b,die)])+facet((b*die>=30?'Arm can break. ':'')+(gap<0?'Original effect resolves normally.':'Apply ordinary defenses by type.')))
},['the last safe point',11,{mode:2,bank:169}],p=>({target:p.mode!==2,score:p.mode!==2,dam:p.mode!==2,boost:p.mode!==2,roll:p.mode!==2&&p.boost>0,saved:p.mode===1,ac:!p.mode,max:p.mode!==2,bank:p.mode===2,interest:p.mode===2,miss:p.mode===2}));
ledger(k,'Record actual damage from perceived hostile sources. Never bank backlash or later ticks. For a paid answer enter the actual backlash roll. Advance rounds separately from your own turn start. Mark the end of Absolute and its recovery turn on the timeline.',[balance(36),N('bank','Revenge',0,0,99999999),N('hit','Damage taken',0,0,99999),C('eligible','Eligible hostile application'),C('int','Interest on Pain'),N('extra','Extra CE',0,0,9999),N('back','Rolled backlash',0,0,99999),C('arm','Arm broken'),C('rx','Reaction spent'),C('window','Helping window'),N('used','Extras used this round',0,0,2),C('abs','Absolute active'),C('done','Maximum spent'),C('wait','Recovery turn')],p=>{let h=injury(p.bank,p.int);return row('Bank / threshold',p.bank+' / '+lv*(p.int?15:10))+row('Release backlash',h+(h>=30?' · arm breaks':''))+row('Speed',p.int&&p.bank>=50?'+10 ft':'Normal')+row('Answer',p.arm||p.wait?'Locked':p.abs?'Absolute':p.rx?p.window&&p.used<steps(lv,3,11)?'Second Helping':'Spent':'Reaction')},{
 'Bank damage':p=>choose(6)||(!p.eligible||!p.hit?'Confirm a valid hit.':log({bank:p.bank+p.hit,eligible:false,hit:0},'Banked '+p.hit)),
 'Release hit or miss':p=>{let h=injury(p.bank,p.int);return choose(6)||(!p.bank?'No bank.':post(p,p.int?2:3,{bank:0,arm:p.arm||h>=30},'Release '+p.bank+' · backlash '+h))},
 'Counter':p=>{if(p.arm||p.wait)return 'Unavailable.';let r=lower(p.extra-pb*(p.abs?2:1)),x=p.rx&&!p.abs;if(x&&(!p.window||p.used>=steps(lv,3,11)))return 'No extra answer.';if(p.back<r||p.back>r*(lv>=11?12:8))return 'Check backlash roll.';return post(p,(p.abs?1:2)+p.extra,{rx:p.rx||!p.abs,window:!p.abs,used:p.used+Number(x),arm:p.back>=30,extra:0,back:0},'Paid answer · backlash '+p.back)},
 'Absolute':p=>choose(18)||(p.done||p.abs?'Unavailable.':post(p,15,{abs:true,done:true,window:false},'Absolute · one minute.')),
 'End Maximum':p=>p.abs?log({abs:false,wait:true},'Wait through next turn.'):'No Maximum.',
 'New round':p=>log({used:0},'Round refreshed.'),'Your start':p=>log({window:false,rx:false},'Reaction ready.'),
 'Recovery finished':p=>log({wait:false},'Full Counter resumes after recovery.'),
 'Long rest':p=>log({bank:0,arm:false,rx:false,window:false,used:0,abs:false,done:false,wait:false,cash:cap},'Long rest · set any custom CE.')
})
}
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
