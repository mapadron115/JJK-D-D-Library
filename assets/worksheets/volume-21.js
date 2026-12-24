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
 add('Save record',()=>download('Ritual-21-'+id+'.txt',$(id).querySelector('h2').textContent+' · '+$('statbrief').textContent+'\n'+defs.map(([k,n,t,v,a])=>n+' · '+(t==='s'?a[read()[k]]:read()[k])).join('\n')+'\n'+result.innerText+'\n\n'+history.map(e=>e.text).join('\n')));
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
if(current==='sun-tzu'){
const k="sun-tzu";
const price=p=>{let owe=p.debt||p.master,v=owe?1:Math.max(1,3-Number(p.open)-2*p.empty),hold=p.breach?Math.ceil(v/2):v,perfect=p.perfect&&p.choice&&!p.breach;return{hold,owe,perfect,cost:perfect?0:hold}},gate=p=>choose(p.master?20:p.breach?18:p.empty?11:p.open?6:1)||(p.breach&&!law()?'No live breach in the overlap.':'');
const choices=[C('debt','Responder accepts debt'),C('open','Knowingly triggered reveal'),C('empty','Empty City against Burnout'),C('breach','New War Room breach'),C('master','Master active'),C('choice','Genuine uncertain enemy choice'),C('perfect','Exactly resolved')];
calc(k,[...choices,C('written','Slip paid earlier')],p=>{
 let g=gate(p);if(g)return warn(g);let t=price(p),w=p.written&&!p.breach?0:1;
 if(t.hold+w>ce)return warn('Need '+(w+t.hold)+' CE before settlement.','Reserve the whole nonperfect price.');
 return view(w+t.cost,metrics(['Writing now',w],['Reserve',t.hold],['Actual fire',t.cost],['Waiver',t.perfect?'Yes':'No'],['Debt',t.owe?'Compulsory payment':'None'],['WIS DC for Maximum',dc])+facet('No save against a legal response. Underlying actions roll normally. The setup for Master or the Domain is separate.'))
},['a perfect crossing',6,{open:true,choice:true,perfect:true,debt:true},4]);
ledger(k,'Use Write before adding the corresponding slip to the list below. Record matching slips by serial. Fire in order, then retire the slip. A breach uses Write and Fire consecutively. An extra action does not clear debt. Use exact names.',[balance(12),who('Responder'),S('which','Response',['Action','Movement']),T('act','Owe actions','Separate by semicolons'),T('move','Owe movement','Separate by semicolons'),...choices,T('officers','Officer positions','Name / distance')],p=>row('Fire reserve',price(p).hold+' CE')+row('Owe action',p.act||'—')+row('Owe movement',p.move||'—')+row('Known officers',p.officers||'None'),{
 'Write':p=>!p.who||has19(p.act+';'+p.move,p.who)?'Need a named debt-free Responder.':post(p,1,{},'Written · '+p.who),
 'Fire':p=>{let a=price(p),t=p.which?'move':'act';return gate(p)||(!p.who||has19(p.act+';'+p.move,p.who)?'Check Responder and debt.':noPay(p.cash,a.hold)||post(p,a.cost,a.owe?{[t]:plus(p[t],p.who)}:{},p.who+' answered · '+(a.owe?'debt remains':'no debt')))},
 'Responder starts':p=>!has19(p.act+';'+p.move,p.who)?'No matching debt.':log({act:rm(p.act,p.who),move:rm(p.move,p.who)},p.who+' loses '+(has19(p.act,p.who)?'an action.':'movement.')),
 'Rewrite':p=>choose(18)||post(p,2,{},'Rewrite IF and response before discarding.'),
 'Begin Master':p=>choose(20)||(p.master?'Already active.':post(p,5,{master:true},'One minute. Debt enforced.'))
});
booklet(k,'The paper slips','Private list for the player and GM. Payment is recorded separately above. Entry numbers are stable until long rest. Mark fired or impossible slips as spent. A rewrite preserves its number. Keep pending responders and matching events distinct.',[T('who','Responder','Mei'),T('trigger','IF · exact event','He declares an attack on Mei'),T('then','THEN · action or route','Take the Dodge action'),C('uncertain','Waiver eligible'),N('slot','Serial to settle',1,1,999999)],a=>a.every(x=>x&&['who','trigger','then'].every(k=>typeof x[k]==='string'&&x[k].length<=280)&&typeof x.uncertain==='boolean'&&typeof x.done==='boolean'),(a,p)=>!p.who||!p.trigger||!p.then?'Complete IF, THEN and Responder.':[[...a,{who:p.who,trigger:p.trigger,then:p.then,uncertain:p.uncertain,done:false}],'Slip '+(a.length+1)+' recorded.'],a=>a.length?table(['#','Responder','IF','THEN','Waiver','State'],a.map((v,i)=>[i+1,safe(v.who),safe(v.trigger),safe(v.then),v.uncertain?'Eligible':'No',v.done?'Spent':'Pending'])):facet('No pending slips.'),{
 'Retire slip':(a,p)=>{let v=a[p.slot-1];if(!v||v.done)return 'Choose a pending serial.';v.done=true;return [a,'Slip retired.']},
 'Change text':(a,p)=>{let v=a[p.slot-1];if(!v||v.done||!p.trigger||!p.then||lv<18)return 'Requires a pending slip, new IF and THEN, and level 18.';Object.assign(v,{trigger:p.trigger,then:p.then,uncertain:p.uncertain});return [a,'Corrected under the same Responder.']},
 'Long rest · clear slips':()=>[[],'Slips expire. Repay outstanding debt on the matching turn.']
})
}
if(current==='zhuge-liang'){
const k="zhuge-liang";
const max=()=>pb*(lv>=11?2:1),rewards=p=>[1,1,lv>=11?2:1,2,2,2][p.mode],roll=p=>[0,0,lv>=11?3:0,4,2,0][p.mode],modes=['Ranged miss','Costly refusal','Invited miss','Maximum miss','Xicheng miss','Forced reposition'];
calc(k,[S('mode','Event',modes,2),N('held','Arrows before',0,0,12),N('use','Spend later on save DC',0,0,6),C('perm','Expedition permanent increase'),C('gate','First attack in Maximum'),C('ward','Protected / suppressed')],p=>{
 let g=choose([1,1,1,11,18,18][p.mode]);if(g)return warn(g);let dom=p.mode>3;
 if(dom&&(!law()||p.ward||p.mode===5&&rf<1000))return warn('Check the barrier, protection and points.');let add=rewards(p),v=Math.min(max(),p.held+add),n=roll(p),dc0=(dom?ddc:dc)+(lv>=18&&p.perm?2:0);
 if(p.held>max()||p.use>Math.min(pb,v))return warn('Check quiver and spend cap.');
 return metrics(['Award kept',v-p.held],['After spend',v-p.use],['Initial DC',dc0+p.use],['Repeat DC',dc0],['Miss damage',n?dmg(n+(dom?dice:0),8):'—'],['Mark',p.mode===2||p.mode===3&&p.gate?'Yes':'No'])+facet('One payout. Spend on a separate eligible activation. No CE for the miss itself.')
},['an invited miss',11,{mode:3,held:7,gate:true,use:4}],p=>({gate:p.mode===3,ward:p.mode>3}));
const parse=x=>heads(x).map(Number).filter(n=>Number.isInteger(n)&&n>=1&&n<=10).sort((x,y)=>x-y),give=(p,n)=>{let a=parse(p.q),b=Math.min(n,lower(max()-a.length));return log({q:a.concat(Array(b).fill(10)).join(',')},'Kept '+b+' · overflow '+(n-b))};
ledger(k,'Each Arrow holds its remaining rounds. Apply one highest payout per trigger. The refused approach has its own once-per-round flag. Enter Mark names and deadlines separately.',[balance(24),T('q','Rounds on each Arrow','2,5,10'),N('use','Spend',1,1,6),C('refused','Refusal used'),C('raised','Permanent +2'),T('marks','Marks and deadlines','Archer / end of next turn'),N('life','Last stand turns',0,0,10)],p=>meter('Arrows',parse(p.q).length,max())+row('One activation',Math.min(parse(p.q).length,pb))+row('Technique DC',dc+2*(p.raised&&lv>=18)),{
 'Gain one':p=>give(p,1),'Gain two':p=>choose(11)||give(p,2),'Refused':p=>{if(p.refused)return 'Once per round.';let a=give(p,1);a[0].refused=true;return a},
 'Spend':p=>{let a=parse(p.q);return p.use>pb||p.use>a.length?'Over capacity.':log({q:a.slice(p.use).join(',')},'Used '+p.use)},
 'Next round':p=>log({q:parse(p.q).filter(x=>x>1).map(x=>x-1).join(','),refused:false},'One round elapsed.'),
 'Expedition':p=>choose(18)||post(p,p.life&&lv===20?4:8,{raised:true},p.raised?'No further increase.':'Permanent +2 DC.'),
 'Last stand turn':p=>!p.life?'No deadline.':log({life:p.life-1},p.life===1?'Unhealed at zero means death.':'One turn passed.')
})
}
if(current==='medea'){
const k="medea";
const slots=()=>pb*(lv>=11?2:1),terms=['Cast','Move away','Attack another','Break promise','Receive help'],g=t=>choose([1,1,1,3,6][t]);
calc(k,[S('mode','Trigger source',['Private mark · already paid','New single mark','Corinth’s Invitation','Call the witness','Hall','Ledger']),S('t','Condition',terms),N('n','Targets chosen',3,1,6),C('sil','Silence reaction'),C('share','Comforter also pays'),C('paid','Existing personal Domain')],p=>{
 let a=p.mode,b=a<3,t=b?p.t:3,s=b&&p.sil,r=a===4||p.paid,l=choose([1,1,6,3,18,20][a])||(b?g(t):'')||(s?choose(11):'');if(l)return warn(l);if(a===2&&p.n>pb||p.paid&&!ordinary()||a===4&&!law())return warn('Check target count or Domain.');let n=(a>=4?6:lv>=6?4:t===3?3:2)+(r?dice:0),c=[0,2,5,0,0,0][a]+3*s;
 return view(c,metrics(['Capacity',slots()],['On one trigger',dmg(n,8)],['Recipients',t===4&&p.share?2:1],['WIS DC',r?ddc:dc])+facet(a===5?'WIS half. Reaction.':a===4?'One hall thread per subject at count.':s?'WIS negates silence only.':a===3?'No setup. Reaction used.':'Trigger once. Roll saves for new action marks.'))
},['the helper',11,{mode:2,t:4,n:3,share:true}],p=>({t:p.mode<3,n:p.mode===2,sil:p.mode<3,share:p.mode<3&&p.t===4,paid:p.mode!==4}));
ledger(k,'Name each private subject. Select the condition when sealing. For a group purchase, pay once and record failed saves individually. List hall names separately. The narrative record below can outlast the marks.',[balance(18),who(),S('term','Trigger',terms),T('live','Private marks','Name / number'),T('room','Remaining hall marks','One per occupant'),C('rx','Reaction spent')],p=>meter('Private',list19(p.live).length,slots())+list19(p.live).map(v=>{let [who,t]=v.split('/');return row(who,terms[+t]||'Check trigger')}).join(''),{
 'Pay single':p=>post(p,2,{},'Single mark attempt.'),'Pay group':p=>choose(6)||post(p,5,{},'Up to '+pb+' attempts.'),
 'Seal':p=>g(p.term)||(!p.who||/[;/]/.test(p.who)||list19(p.live).some(t=>keyOf(t.split('/')[0])===keyOf(p.who))||list19(p.live).length>=slots()?'Check capacity and unique name.':log({live:plus(p.live,p.who+'/'+p.term)},p.who+' · '+terms[p.term])),
 'Burn private':p=>{let a=list19(p.live).filter(t=>keyOf(t.split('/')[0])!==keyOf(p.who));return a.length===list19(p.live).length?'No such thread.':log({live:a.join('; ')},p.who+' · spent')},
 'Silence':p=>choose(11)||(p.rx?'Reaction used.':post(p,3,{rx:true},'Roll WIS.')),
 'New turn':p=>log({rx:false},'Reaction ready.'),
 'Count':p=>law()?log({room:''},'Enter fresh exposed names.'):log({room:''},'No live count.')
});
booklet(k,'Words on record','Write terms only for a real promise. Select its row number to close it. No mark is bought here.',[T('person','Speaker','Guard'),T('words','Exact terms','I will release her'),T('test','Breach and witness','Refusal at dawn / courier'),N('n','Row',1,1,99999)],a=>a.every(x=>Array.isArray(x)&&x.length===4&&x.every(t=>typeof t==='string'&&t.length<=280)),(a,p)=>p.person&&p.words&&p.test?[[...a,[p.person,p.words,p.test,'Open']],'Witnessed.']:'Enter speaker, words and test.',a=>table(['#','Speaker','Terms','Evidence','State'],a.map((x,i)=>[i+1,...x.map(safe)])),{'Close':(a,p)=>{if(!a[p.n-1])return 'Choose an existing row.';a[p.n-1][3]='Closed';return [a,'Obligation closed.']}})
}
if(current==='elizabeth-b-thory'){
const k="elizabeth-b-thory";
const room=()=>lv>=18?pb*2:pb;
calc(k,[S('kind','Method',['First Sip','Sip and Drink Deep','Bath Overflows','Eternal Vintage']),N('roll','Damage rolled',24,0,9999),N('hp','First HP',7,0,9999),C('s','First saves'),N('h2','Second HP · 0 absent',0,0,9999),C('s2','Second saves'),N('h3','Third HP · 0 absent',0,0,9999),C('s3','Third saves'),N('lost','Missing personal HP',60,0,9999)],p=>{
 let x=p.kind,g=choose([1,3,6,18][x]);if(g)return warn(g);let a=x>=2?[p.hp,p.h2,p.h3]:[p.hp],s=[p.s,p.s2,p.s3],v=a.map((hp,j)=>Math.min(hp,Math.floor(p.roll/(s[j]&&x>=2?2:1)))),sum=v.reduce((a,b)=>a+b),n=v.filter((h,j)=>h&&h===a[j]).length;
 return view([0,2,4,10][x],metrics(['Actual losses',v.join(' + ')],['Total injury',sum],['Healing',Math.min(p.lost,x===3?sum:Math.floor(sum/2))],['Temp HP offered',x===1?sum:0],['Eligible Years at most',n*(x===3?2:1)],['Capacity',room()])+facet('All targets living. Apply immunities and resistance before entering final values. At PB 3 a Yield can hold a fourth from level 6.'))
},['the late bath',18,{kind:3,hp:60,roll:31,h2:35,s2:true,h3:4}],p=>({s:p.kind>=2,h2:p.kind>=2,h3:p.kind>=2,s2:p.kind>=2,s3:p.kind>=2}));
const active=p=>list19(p.years),known=p=>list19(p.donors);
const gain=(p,n,y=false)=>{let max=y&&lv>=6?Math.max(room(),4):room(),d=name19(p.who);if(!p.who||has19(p.donors,d))return 'Enter a new, qualifying source.';let a=active(p),v=Math.min(lower(max-a.length),n);return log({donors:plus(p.donors,d),years:[...Array(v).fill(d),...a].join('; ')},'Kept '+v+' from '+d+' · '+p.time)};
ledger(k,'Use short unique names. Each Year repeats its source. Record time at harvest. Remove expired entries with the original name after 24 hours even if the Year was spent. Newest entries are spent first, or rearrange the list before spending.',[balance(),who(),T('time','Harvest time','Day 3, sunset'),T('years','Years held','Fox; Fox; Guard'),T('donors','Harvested within 24 hours','Fox; Guard'),C('used','Return spent')],p=>meter('Held',active(p).length,room()+(lv>=6&&lv<9&&active(p).length>pb?1:0))+row('DEX penalty',lv>=6&&active(p).length>=4?'Active':'Off'),{
 'Qualifying drop':p=>gain(p,1),'Yield completed':p=>gain(p,1,true),'Maximum drop':p=>choose(18)||gain(p,2),
 'Spend one':p=>active(p).length?log({years:active(p).slice(1).join('; ')},'Spent 1.'):'Empty.',
 'Cleanse':p=>active(p).length>=2?log({years:active(p).slice(2).join('; ')},'Spent 2.'):'Need two Years.',
 'Expire donor':p=>!has19(p.donors,p.who)?'Unknown source.':log({years:rm(p.years,p.who),donors:rm(p.donors,p.who)},p.who+' · 24 hours elapsed.'),
 'Due':p=>{if(lv<11||!p.who)return 'Name a real death at level 11 or above.';let a=has19(p.donors,p.who)?[{},'Donor already counted.']:gain(p,1);return post(p,5,a[0],a[1]+' Roll temp HP.')},
 'Return':p=>choose(20)||(p.used||!p.years?'Need unused return and a Year.':log({years:'',used:true},'Return at '+active(p).length+' HP.'))
})
}
if(current==='tamamo-no-mae'){
const k="tamamo-no-mae";
const lim=t=>9+Number(t&&lv>=20);
calc(k,[N('active','Total active after placement',3,0,10),N('new','New bodies in this turn',3,0,10),N('fire','Shadow shots',2,0,10),C('own','Also use your own attack'),S('reveal','Ninth Tail',['Off','Starting now','Already active']),C('ten','Century shadow'),N('hp','Your maximum HP',80,1,9999),N('sealed','Ordinary slots banished',0,0,9)],p=>{
 let r=p.reveal>0,g=choose(p.ten?20:r?18:1);if(g)return warn(g);
 if(p.sealed===9&&p.reveal===1&&!p.ten)return warn('You need a remaining persona.');if(p.own&&p.reveal===1)return warn('Activation already spends your action.');if(p.active>lim(p.ten)-p.sealed||p.new>p.active||p.fire>p.active)return warn('Check available bodies, payments and banished slots.');
 return view((p.reveal===1?10:0)+p.new*(r?1:2)+p.fire+Number(p.own),metrics(['Each HP',Math.max(10,5*m)],['Shots paid',p.fire],['Mean on all hits',fmt((r?14:6.75)*p.fire+(r?29:14.5)*p.own)],['All destroyed',p.active*5+' psychic'],['Rescue HP',lv>=11?lower(Math.floor(p.hp/2)-5*p.active):'Locked'],['Not shooting',p.active-p.fire])+facet('Half each damage type, round down. Rescue estimate before defenses.'))
},['a full court',18,{active:9,new:9,fire:9,reveal:1}]);
ledger(k,'Set current persona counts. Assign a nonattacking action or fire once for each eligible body. Resolve feedback on the player sheet. Keep names and court beliefs below. On a loss set Already acted to the number of surviving bodies that acted. A banished identity can be inactive. Record the actual lost name in the history before replacing a vacant office.',[balance(36),N('active','Ordinary bodies',0,0,9),N('amount','Bodies in this group',1,1,9),N('out','Slots banished until rest',0,0,9),C('r','Ninth Tail revealed'),N('spent','Already acted',0,0,10),C('born','Tenth active'),C('life','Rescue spent'),N('hp','Maximum HP',80,1,9999)],p=>meter('Ordinary roster',p.active,9-p.out)+row('Unspent actions',lower(p.active+Number(p.born)-p.spent))+row('Full feedback',5*(p.active+Number(p.born))),{
 'Reveal':p=>choose(18)||(p.r||p.out>=9?'No fresh reveal.':post(p,10,{r:true},'One minute.')),
 'Raise':p=>p.r&&lv<18?'Revelation requires level 18.':p.active+p.amount>9-p.out?'Not enough available identities.':post(p,(p.r?1:2)*p.amount,{active:p.active+p.amount},'Raised '+p.amount),
 'Raise tenth':p=>choose(20)||(p.born?'Tenth already active.':post(p,p.r?1:2,{born:true},'Confirm the century identity is available.')),
 'Own Lantern':p=>post(p,1,{},'Caster uses an action for one direct attack.'),
 'Fire':p=>p.active>9-p.out||p.born&&lv<20||p.spent+p.amount>p.active+Number(p.born)?'Insufficient actions.':post(p,p.amount,{spent:p.spent+p.amount},p.amount+' shots.'),
 'Uphold belief':p=>choose(3)||(p.spent>=p.active+Number(p.born)?'No action.':log({spent:p.spent+1},'One claim upheld.')),
 'Destroy':p=>p.amount>p.active?'Not enough active.':log({active:p.active-p.amount,spent:Math.min(p.spent,p.active+Number(p.born)-p.amount)},5*p.amount+' psychic.'),
 'Next volley':p=>log({spent:0},'New group turn.'),
 'Sever tail':p=>choose(11)||(p.life?'Already spent.':log({active:0,born:false,life:true,spent:0},'After feedback · '+lower(Math.floor(p.hp/2)-5*(p.active+Number(p.born)))+' HP before defenses.')),
 'Banish active face':p=>choose(18)||(!p.r||!p.active||p.active>9-p.out?'Need active revelation and persona.':log({r:false,out:p.out+1,active:p.active-1,spent:Math.min(p.spent,p.active+Number(p.born)-1)},'Retire the identity in the book.')),
 'Banish inactive face':p=>choose(18)||(!p.r||p.active>=9-p.out?'No inactive identity available.':log({r:false,out:p.out+1},'No active shadow removed. Retire this identity below.')),
 'Banish tenth':p=>choose(20)||(!p.r||!p.born?'Need the active tenth and a revelation.':log({r:false,born:false,spent:Math.min(p.spent,p.active)},'Record the loss in the history. The century slot cannot be replaced early.')),
 'Long rest':p=>p.r?'Resolve the banishment first.':log({active:0,out:0,spent:0,life:false,cash:cap,born:false},'Slots restored. Use fresh names for any lost faces.')
});
booklet(k,'Nine offices and their successors','This history keeps retired identities even when combat slots reopen. Give a new office a new name.',[T('title','Persona','Steward'),T('who','Courtier','Captain'),T('claim','Believes','The physician rules'),N('n','Row to change or retire',1,1,9999)],a=>a.every(x=>Array.isArray(x)&&x.length===4&&x.every(t=>typeof t==='string'&&t.length<=280)),(a,p)=>!p.title||a.some(x=>keyOf(x[0])===keyOf(p.title))?'Choose a new identity.':[[...a,[p.title,p.who,p.claim,'Known']],'Added.'],a=>table(['#','Identity','Courtier','Claim','State'],a.map((v,i)=>[i+1,...v.map(safe)])),{'Update courtier or belief':(a,p)=>{let v=a[p.n-1];if(!v||v[3]!=='Known')return 'Choose an available persona.';v[1]=p.who;v[2]=p.claim;return [a,'Updated without a new identity.']},'Retire name':(a,p)=>{let v=a[p.n-1];if(!v||v[3]!=='Known')return 'Choose an available persona.';v[1]='—';v[2]='—';v[3]='Lost · century';return [a,'Identity retired.']}})
}
if(current==='hypatia-of-alexandria'){
const k="hypatia-of-alexandria";
const spells=[[0, "Acid Splash", "SW", "Action", "60 ft", "", 114], [0, "Chill Touch", "SW", "Action", "120 ft", "", 124], [0, "Dancing Lights", "SW", "Action", "120 ft", "Focus", 133], [0, "Fire Bolt", "SW", "Action", "120 ft", "", 144], [0, "Light", "SW", "Action", "Touch", "", 159], [0, "Mage Hand", "SW", "Action", "30 ft", "", 160], [0, "Mending", "SW", "1 minute", "Touch", "", 164], [0, "Message", "SW", "Action", "120 ft", "", 164], [0, "Minor Illusion", "SW", "Action", "30 ft", "", 164], [0, "Poison Spray", "SW", "Action", "10 ft", "", 169], [0, "Prestidigitation", "SW", "Action", "10 ft", "", 170], [0, "Ray of Frost", "SW", "Action", "60 ft", "", 174], [0, "Shocking Grasp", "SW", "Action", "Touch", "", 179], [0, "True Strike", "SW", "Action", "30 ft", "Focus", 189], [1, "Alarm", "W", "1 minute", "30 ft", "", 114], [1, "Burning Hands", "SW", "Action", "Self", "", 123], [1, "Charm Person", "SW", "Action", "30 ft", "", 124], [1, "Color Spray", "SW", "Action", "Self", "", 125], [1, "Comprehend Languages", "SW", "Action", "Self", "", 126], [1, "Detect Magic", "SW", "Action", "Self", "Focus", 134], [1, "Disguise Self", "SW", "Action", "Self", "", 135], [1, "Expeditious Retreat", "SW", "Bonus action", "Self", "Focus", 141], [1, "False Life", "SW", "Action", "Self", "", 142], [1, "Feather Fall", "SW", "Reaction", "60 ft", "", 142], [1, "Find Familiar", "W", "1 hour", "10 ft", "", 143], [1, "Floating Disk", "W", "Action", "30 ft", "", 146], [1, "Fog Cloud", "SW", "Action", "120 ft", "Focus", 146], [1, "Grease", "W", "Action", "60 ft", "", 150], [1, "Hideous Laughter", "W", "Action", "30 ft", "Focus", 154], [1, "Identify", "W", "1 minute", "Touch", "", 155], [1, "Illusory Script", "W", "1 minute", "Touch", "", 156], [1, "Jump", "SW", "Action", "Touch", "", 158], [1, "Longstrider", "W", "Action", "Touch", "", 160], [1, "Mage Armor", "SW", "Action", "Touch", "", 160], [1, "Magic Missile", "SW", "Action", "120 ft", "", 161], [1, "Protection from Evil and Good", "W", "Action", "Touch", "Focus", 173], [1, "Shield", "SW", "Reaction", "Self", "", 179], [1, "Silent Image", "SW", "Action", "60 ft", "Focus", 179], [1, "Sleep", "SW", "Action", "90 ft", "", 180], [1, "Thunderwave", "SW", "Action", "Self", "", 187], [1, "Unseen Servant", "W", "Action", "60 ft", "", 189], [2, "Acid Arrow", "W", "Action", "90 ft", "", 114], [2, "Alter Self", "SW", "Action", "Self", "Focus", 114], [2, "Arcane Lock", "W", "Action", "Touch", "", 118], [2, "Arcanist’s Magic Aura", "W", "Action", "Touch", "", 119], [2, "Blindness/Deafness", "SW", "Action", "30 ft", "", 122], [2, "Blur", "SW", "Action", "Self", "Focus", 123], [2, "Continual Flame", "W", "Action", "Touch", "", 130], [2, "Darkness", "SW", "Action", "60 ft", "Focus", 133], [2, "Darkvision", "SW", "Action", "Touch", "", 133], [2, "Detect Thoughts", "SW", "Action", "Self", "Focus", 135], [2, "Enhance Ability", "S", "Action", "Touch", "Focus", 139], [2, "Enlarge/Reduce", "SW", "Action", "30 ft", "Focus", 140], [2, "Flaming Sphere", "W", "Action", "60 ft", "Focus", 145], [2, "Gentle Repose", "W", "Action", "Touch", "", 148], [2, "Gust of Wind", "SW", "Action", "Self", "Focus", 152], [2, "Hold Person", "SW", "Action", "60 ft", "Focus", 154], [2, "Invisibility", "SW", "Action", "Touch", "Focus", 157], [2, "Knock", "SW", "Action", "60 ft", "", 158], [2, "Levitate", "SW", "Action", "60 ft", "Focus", 158], [2, "Locate Object", "W", "Action", "Self", "Focus", 159], [2, "Magic Mouth", "W", "1 minute", "30 ft", "", 161], [2, "Magic Weapon", "W", "Bonus action", "Touch", "Focus", 161], [2, "Mirror Image", "SW", "Action", "Self", "", 165], [2, "Misty Step", "SW", "Bonus action", "Self", "", 165], [2, "Ray of Enfeeblement", "W", "Action", "60 ft", "Focus", 174], [2, "Rope Trick", "W", "Action", "Touch", "", 176], [2, "Scorching Ray", "SW", "Action", "120 ft", "", 176], [2, "See Invisibility", "SW", "Action", "Self", "", 177], [2, "Shatter", "SW", "Action", "60 ft", "", 178], [2, "Spider Climb", "SW", "Action", "Touch", "Focus", 182], [2, "Suggestion", "SW", "Action", "30 ft", "Focus", 183], [2, "Web", "SW", "Action", "60 ft", "Focus", 192], [3, "Animate Dead", "W", "1 minute", "10 ft", "", 115], [3, "Bestow Curse", "W", "Action", "Touch", "Focus", 121], [3, "Blink", "SW", "Action", "Self", "", 122], [3, "Clairvoyance", "SW", "10 minutes", "1 mile", "Focus", 124], [3, "Counterspell", "SW", "Reaction", "60 ft", "", 131], [3, "Daylight", "S", "Action", "60 ft", "", 133], [3, "Dispel Magic", "SW", "Action", "120 ft", "", 136], [3, "Fear", "SW", "Action", "Self", "Focus", 142], [3, "Fireball", "SW", "Action", "150 ft", "", 144], [3, "Fly", "SW", "Action", "Touch", "Focus", 146], [3, "Gaseous Form", "SW", "Action", "Touch", "Focus", 148], [3, "Glyph of Warding", "W", "1 hour", "Touch", "", 149], [3, "Haste", "SW", "Action", "30 ft", "Focus", 153], [3, "Hypnotic Pattern", "SW", "Action", "120 ft", "Focus", 155], [3, "Lightning Bolt", "SW", "Action", "Self", "", 159], [3, "Magic Circle", "W", "1 minute", "10 ft", "", 160], [3, "Major Image", "SW", "Action", "120 ft", "Focus", 162], [3, "Nondetection", "W", "Action", "Touch", "", 167], [3, "Phantom Steed", "W", "1 minute", "30 ft", "", 167], [3, "Protection from Energy", "SW", "Action", "Touch", "Focus", 173], [3, "Remove Curse", "W", "Action", "Touch", "", 174], [3, "Sending", "W", "Action", "Unlimited", "", 177], [3, "Sleet Storm", "SW", "Action", "150 ft", "Focus", 180], [3, "Slow", "SW", "Action", "120 ft", "Focus", 180], [3, "Stinking Cloud", "SW", "Action", "90 ft", "Focus", 182], [3, "Tiny Hut", "W", "1 minute", "Self", "", 187], [3, "Tongues", "SW", "Action", "Touch", "", 187], [3, "Vampiric Touch", "W", "Action", "Self", "Focus", 189], [3, "Water Breathing", "SW", "Action", "30 ft", "", 191], [3, "Water Walk", "S", "Action", "30 ft", "", 191], [4, "Arcane Eye", "W", "Action", "30 ft", "Focus", 118], [4, "Banishment", "SW", "Action", "60 ft", "Focus", 120], [4, "Black Tentacles", "W", "Action", "90 ft", "Focus", 121], [4, "Blight", "SW", "Action", "30 ft", "", 122], [4, "Confusion", "SW", "Action", "90 ft", "Focus", 127], [4, "Conjure Minor Elementals", "W", "1 minute", "90 ft", "Focus", 128], [4, "Control Water", "W", "Action", "300 ft", "Focus", 130], [4, "Dimension Door", "SW", "Action", "500 ft", "", 135], [4, "Dominate Beast", "S", "Action", "60 ft", "Focus", 137], [4, "Fabricate", "W", "10 minutes", "120 ft", "", 141], [4, "Faithful Hound", "W", "Action", "30 ft", "", 142], [4, "Fire Shield", "W", "Action", "Self", "", 144], [4, "Greater Invisibility", "SW", "Action", "Touch", "Focus", 150], [4, "Hallucinatory Terrain", "W", "10 minutes", "300 ft", "", 152], [4, "Ice Storm", "SW", "Action", "300 ft", "", 155], [4, "Locate Creature", "W", "Action", "Self", "Focus", 159], [4, "Phantasmal Killer", "W", "Action", "120 ft", "Focus", 167], [4, "Polymorph", "SW", "Action", "60 ft", "Focus", 169], [4, "Private Sanctum", "W", "10 minutes", "120 ft", "", 171], [4, "Resilient Sphere", "W", "Action", "30 ft", "Focus", 175], [4, "Secret Chest", "W", "Action", "Touch", "", 177], [4, "Stone Shape", "W", "Action", "Touch", "", 183], [4, "Stoneskin", "SW", "Action", "Touch", "Focus", 183], [4, "Wall of Fire", "SW", "Action", "120 ft", "Focus", 190], [5, "Animate Objects", "SW", "Action", "120 ft", "Focus", 116], [5, "Arcane Hand", "W", "Action", "120 ft", "Focus", 118], [5, "Cloudkill", "SW", "Action", "120 ft", "Focus", 125], [5, "Cone of Cold", "SW", "Action", "Self", "", 127], [5, "Conjure Elemental", "W", "1 minute", "90 ft", "Focus", 128], [5, "Contact Other Plane", "W", "1 minute", "Self", "", 129], [5, "Creation", "SW", "1 minute", "30 ft", "", 132], [5, "Dominate Person", "SW", "Action", "60 ft", "Focus", 138], [5, "Dream", "W", "1 minute", "Special", "", 138], [5, "Geas", "W", "1 minute", "60 ft", "", 148], [5, "Hold Monster", "SW", "Action", "90 ft", "Focus", 154], [5, "Insect Plague", "S", "Action", "300 ft", "Focus", 157], [5, "Legend Lore", "W", "10 minutes", "Self", "", 158], [5, "Mislead", "W", "Action", "Self", "Focus", 165], [5, "Modify Memory", "W", "Action", "30 ft", "Focus", 166], [5, "Passwall", "W", "Action", "30 ft", "", 167], [5, "Planar Binding", "W", "1 hour", "60 ft", "", 168], [5, "Scrying", "W", "10 minutes", "Self", "Focus", 176], [5, "Seeming", "SW", "Action", "30 ft", "", 177], [5, "Telekinesis", "SW", "Action", "60 ft", "Focus", 185], [5, "Telepathic Bond", "W", "Action", "30 ft", "", 185], [5, "Teleportation Circle", "SW", "1 minute", "10 ft", "", 186], [5, "Wall of Force", "W", "Action", "120 ft", "Focus", 190], [5, "Wall of Stone", "SW", "Action", "120 ft", "Focus", 190], [6, "Chain Lightning", "SW", "Action", "150 ft", "", 124], [6, "Circle of Death", "SW", "Action", "150 ft", "", 124], [6, "Contingency", "W", "10 minutes", "Self", "", 130], [6, "Create Undead", "W", "1 minute", "10 ft", "", 132], [6, "Disintegrate", "SW", "Action", "60 ft", "", 135], [6, "Eyebite", "SW", "Action", "Self", "Focus", 141], [6, "Flesh to Stone", "W", "Action", "60 ft", "Focus", 145], [6, "Freezing Sphere", "W", "Action", "300 ft", "", 147], [6, "Globe of Invulnerability", "SW", "Action", "Self", "Focus", 149], [6, "Guards and Wards", "W", "10 minutes", "Touch", "", 151], [6, "Instant Summons", "W", "1 minute", "Touch", "", 157], [6, "Irresistible Dance", "W", "Action", "30 ft", "Focus", 158], [6, "Magic Jar", "W", "1 minute", "Self", "", 160], [6, "Mass Suggestion", "SW", "Action", "60 ft", "", 163], [6, "Move Earth", "SW", "Action", "120 ft", "Focus", 166], [6, "Programmed Illusion", "W", "Action", "120 ft", "", 172], [6, "Sunbeam", "SW", "Action", "Self", "Focus", 184], [6, "True Seeing", "SW", "Action", "Touch", "", 189], [6, "Wall of Ice", "W", "Action", "120 ft", "Focus", 190], [7, "Arcane Sword", "W", "Action", "60 ft", "Focus", 119], [7, "Delayed Blast Fireball", "SW", "Action", "150 ft", "Focus", 133], [7, "Etherealness", "SW", "Action", "Self", "", 140], [7, "Finger of Death", "SW", "Action", "60 ft", "", 144], [7, "Fire Storm", "S", "Action", "150 ft", "", 145], [7, "Forcecage", "W", "Action", "100 ft", "", 147], [7, "Magnificent Mansion", "W", "1 minute", "300 ft", "", 162], [7, "Mirage Arcane", "W", "10 minutes", "Sight", "", 165], [7, "Plane Shift", "SW", "Action", "Touch", "", 168], [7, "Prismatic Spray", "SW", "Action", "Self", "", 170], [7, "Project Image", "W", "Action", "500 miles", "Focus", 172], [7, "Reverse Gravity", "SW", "Action", "100 ft", "Focus", 175], [7, "Sequester", "W", "Action", "Touch", "", 178], [7, "Simulacrum", "W", "12 hours", "Touch", "", 180], [7, "Symbol", "W", "1 minute", "Touch", "", 184], [7, "Teleport", "SW", "Action", "10 ft", "", 185], [8, "Antimagic Field", "W", "Action", "Self", "Focus", 117], [8, "Antipathy/Sympathy", "W", "1 hour", "60 ft", "", 117], [8, "Clone", "W", "1 hour", "Touch", "", 125], [8, "Control Weather", "W", "10 minutes", "Self", "Focus", 131], [8, "Demiplane", "W", "Action", "60 ft", "", 134], [8, "Dominate Monster", "SW", "Action", "60 ft", "Focus", 137], [8, "Earthquake", "S", "Action", "500 ft", "Focus", 139], [8, "Feeblemind", "W", "Action", "150 ft", "", 142], [8, "Incendiary Cloud", "SW", "Action", "150 ft", "Focus", 157], [8, "Maze", "W", "Action", "60 ft", "Focus", 163], [8, "Mind Blank", "W", "Action", "Touch", "", 164], [8, "Power Word Stun", "SW", "Action", "60 ft", "", 170], [8, "Sunburst", "SW", "Action", "150 ft", "", 184], [9, "Astral Projection", "W", "1 hour", "10 ft", "", 119], [9, "Foresight", "W", "1 minute", "Touch", "", 147], [9, "Gate", "SW", "Action", "60 ft", "Focus", 148], [9, "Imprisonment", "W", "1 minute", "30 ft", "", 156], [9, "Meteor Swarm", "SW", "Action", "1 mile", "", 164], [9, "Power Word Kill", "SW", "Action", "60 ft", "", 170], [9, "Prismatic Wall", "W", "Action", "60 ft", "", 171], [9, "Shapechange", "W", "Action", "Self", "Focus", 178], [9, "Time Stop", "SW", "Action", "Self", "", 187], [9, "True Polymorph", "W", "Action", "30 ft", "Focus", 188], [9, "Weird", "W", "Action", "120 ft", "Focus", 192], [9, "Wish", "SW", "Action", "Self", "", 193]],timings=['Action','Bonus action','Reaction','Longer cast'],tim=t=>t==='Action'?0:t==='Bonus action'?1:t==='Reaction'?2:3, ranks=[6,7,8,9],top=()=>Math.min(9,Math.ceil(lv/2)),space=()=>Math.max(1,lv+m),namekey=x=>keyOf(x).replace(/[’]/g,"'"),known=x=>spells.find(s=>namekey(s[1])===namekey(x)),check=(b,u,t,free)=>!b&&lv<20?'Only harmless ash until 20.':b>u?'Cast rank is below the printed rank.':!b&&u?'Cantrips use rank zero.':u>top()?'Rank '+u+' opens at level '+(u*2-1)+'.':free&&(lv<18||u>5||t>1)?'The burning form needs level 18, rank ≤5 and a printed action or bonus action.':'';
const titleFields=()=>[T('name','Spell, including custom titles','Fly'),N('base','Printed rank',3,0,9),S('time','Printed timing',timings),C('focus','Requires Focus')];
calc(k,[N('base','Printed rank',3,0,9),N('rank','Actual cast rank',3,0,9),S('time','Normal casting time',timings),C('free','Use active burning form'),C('spent','Already spent this high rank')],p=>{
 let err=check(p.base,p.rank,p.time,p.free)||(p.rank>5&&p.spent?'That rank is spent until a long rest.':'');
 return (err?warn(err):view(p.free?0:p.rank*2,metrics(['Timing',p.free?'Bonus action':timings[p.time]],['Daily use',p.rank>5?'Rank '+p.rank:'None'])+(p.base<p.rank?facet('Only gain an increased effect if the spell allows it.'):'')))+metrics(['Prepare',lv===20?'Full catalogue':space()],['Ceiling',top()],['High ranks',ranks.filter(r=>r<=top()).join(' · ')||'None'],['Attack',sign(pb+m)])+bar('CE by cast rank',arr19(top()).map(j=>'Rank '+(j+1)),arr19(top()).map(j=>2*j+2))
},['the bridge',11,{base:3,rank:6,time:0}],p=>({spent:p.rank>5}));
const mismatch=p=>{let s=known(p.name);return !p.name?'Name a title first.':s&&(s[0]!==p.base||tim(s[3])!==p.time||!!s[5]!==p.focus)?'Use the index for the printed rank, Focus and time of this title.':''};
ledger(k,'Load a title using the index or enter its printed information here. Below 20 put it on the shelf first. Track named techniques and reactions with their play cards. Check all materials, eligibility and timing before paying. At a long rest also refresh the shelf below.',[balance(87),...titleFields(),N('rank','Actual cast rank',3,0,9),...ranks.map(v=>C('r'+v,'Rank '+v+' spent')),N('burn','Burning turns left',0,0,10),C('free','Free casting used this turn'),C('restore','Unburn used this activation'),T('held','Current Focus','None'),T('notes','Index of Frailties and open reviews','Guard · fire immunity')],p=>row('CE remaining',p.cash)+row('Active Focus',p.held||'None')+ranks.map(r=>row('Rank '+r,top()<r?'Closed':p['r'+r]?'Spent':'Ready · '+2*r+' CE')).join('')+row('Burning form',p.burn?p.burn+' turns · '+(p.free?'free cast used':'free cast ready'):'Inactive'),{
 'Pay and cast':p=>cast(p,false),'Free bonus cast':p=>cast(p,true),
 'Start burning form':p=>choose(18)||(p.burn?'Already burning.':post(p,10,{burn:10,free:false,restore:false},'Burning for one minute.')),
 'Unburn':p=>choose(18)||(!p.burn||p.restore?'Need an active form with its restoration available.':log({restore:true},'One restoration.')),
 'Next own turn':p=>log({burn:lower(p.burn-1),free:false},'Advanced one turn.'),
 'End Focus':p=>log({held:''},'Focus ended.'),
 'Long rest':p=>log({cash:cap,r6:false,r7:false,r8:false,r9:false,burn:0,free:false,restore:false,notes:''},'Daily uses refreshed. Verify any long-duration Focus separately.')
});
const shelf=booklet(k,'Daily shelf and recovered pages','Use Add entry for daily preparation, or to bookmark a title at 20. To replace a page after a loss, select the new spell, specify the outgoing row and describe what happened. Short rest refreshes one exchange. At daybreak clear the list or keep your choices. Your CE and high ranks reset separately on the casting sheet.',[...titleFields(),N('n','Outgoing row',1,1,9999),T('loss','Loss and possible remedy','The bridge fell · fly survivors across')],
a=>a.every(x=>Array.isArray(x)&&x.length===6&&[0,4].every(i=>typeof x[i]==='string'&&x[i].length<=280)&&Number.isInteger(x[1])&&rr19(x[1],9)&&Number.isInteger(x[2])&&rr19(x[2],3)&&typeof x[3]==='boolean'&&typeof x[5]==='boolean')&&new Set(a.map(x=>namekey(x[0]))).size===a.length,
(a,p)=>mismatch(p)||check(p.base,p.base,p.time,false)||(a.some(x=>namekey(x[0])===namekey(p.name))?'Already listed.':lv<20&&a.length>=space()?'Shelf full.':[[...a,[p.name,p.base,p.time,p.focus,'',false]],'Added '+p.name+'.']),
a=>row(lv===20?'Catalogue open · bookmarks':'Prepared today',lv===20?a.length:a.length+' / '+space())+(lv<20&&a.some(x=>x[5])?row('Exchange','Used until rest'):'')+(lv<20&&a.some(x=>x[1]>top()||!x[1])?warn('Some titles exceed this profile. Change the list before casting.'):'')+table(['#','Title · load','Rank','Cast','Focus','Recovery'],a.map(([n,b,t,f,l],i)=>[i+1,'<button data-page="'+i+'">'+safe(n)+'</button>',b,timings[t],f?'Yes':'—',safe(l)])),
{'Replace after loss':(a,p)=>{let err=mismatch(p)||check(p.base,p.base,p.time,false);if(err)return err;if(lv===20||!a[p.n-1]||!p.loss||a.some(x=>x[5]||namekey(x[4])===namekey(p.loss)))return 'Check the loss, outgoing row and remaining exchange. At 20 the catalogue is open.';let prev=a[p.n-1][0];a[p.n-1]=[p.name,p.base,p.time,p.focus,p.loss,true];return [a,prev+' exchanged for '+p.name+'.']},
'Rest · refresh exchange':a=>[a.map(x=>[...x.slice(0,5),false]),'Ready after rest. Spent ranks unchanged.'],
'New day · clear shelf':a=>[[],'Prepare new titles.']});
function cast(p,free){
 let a=shelf(),err=mismatch(p)||check(p.base,p.rank,p.time,free);
 if(err)return err;
 if(lv<20&&(a.length>space()||a.some(x=>x[1]>top()||!x[1])||!a.some(x=>namekey(x[0])===namekey(p.name)&&x[1]===p.base&&x[2]===p.time&&x[3]===p.focus)))return 'Prepare this version of the title on a legal shelf first.';
 if(p.rank>5&&p['r'+p.rank])return 'Rank '+p.rank+' was already used.';
 if(free&&(!p.burn||p.free))return 'You need an unused bonus cast in this form.';
 let changes={};if(p.focus)changes.held=p.name;if(free)changes.free=true;if(p.rank>5)changes['r'+p.rank]=true;
 return post(p,free?0:2*p.rank,changes,p.name+' · rank '+p.rank+(free?' · free bonus action':'')+(p.held&&p.focus?' · replaces Focus on '+p.held:''))
}
let parent=$('desk-'+k),find=document.createElement('details');find.id='spellindex';find.className='stationbook';find.open=true;parent.querySelector('.manual17').before(find);
find.innerHTML='<summary>Spell index · '+spells.length+' titles</summary><div class="inside"><p>Choose a spell to fill the estimate, casting sheet and shelf. S marks Sorcerer, W marks Wizard. Page links open the SRD 5.1 online. The search works offline. Type other campaign titles directly on the shelf and sheet.</p><div class="subform"><label>Find a title<input type="search" id="spellquery" placeholder="Fly, shield, counter…"></label><label>Rank<select id="spellrank"><option value="">All ranks</option>'+arr19(10).map(i=>'<option>'+i+'</option>').join('')+'</select></label><label>Class<select id="spellclass"><option value="">Either</option><option value="W">Wizard</option><option value="S">Sorcerer</option></select></label><label>In reach at this level<input id="spellready" type="checkbox"></label></div><div id="spellcount" role="status"></div><div id="spelltable"></div><div class="buttons"><button id="spback">Previous</button><button id="spmore">Next</button><a href="#tool-'+k+'">Estimate ↑</a><a href="#dailyshelf">Shelf ↓</a></div><p id="spellmsg" role="status"></p></div>';
parent.querySelector('.stationbook:last-child').id='dailyshelf';
let page=0,prev='';
function showSpells(){
 let q=namekey(val('spellquery')),r=val('spellrank'),c=val('spellclass'),b=$('spellready').checked,key=JSON.stringify([q,r,c,b,lv]);if(key===prev)return;prev=key;page=0;drawSpells()
}
function drawSpells(){
 let q=namekey(val('spellquery')),r=val('spellrank'),c=val('spellclass'),b=$('spellready').checked,rows=spells.map((s,i)=>[...s,i]).filter(([z,n,y])=>namekey(n).includes(q)&&(r===''||+r===z)&&y.includes(c)&&(!b||(!z?lv===20:z<=top()))),first=page*8;
 say('spellcount',rows.length?(first+1)+'–'+Math.min(rows.length,first+8)+' of '+rows.length+' matches':'No matching titles.');
 $('spback').disabled=page===0;$('spmore').disabled=first+8>=rows.length;
 put('spelltable',table(['Title','Class','Rank','CE','Time','Range','Focus','Page'],rows.slice(first,first+8).map(([z,n,y,t,d,h,p,i])=>['<button data-spell="'+i+'">'+safe(n)+'</button>',y,z,z*2,t,d,h||'—','<a target="_blank" rel="noopener noreferrer" href="https://media.wizards.com/2023/downloads/dnd/SRD_CC_v5.1.pdf#page='+p+'">'+p+'</a>'])))
}
on('spback',()=>{page--;drawSpells()});on('spmore',()=>{page++;drawSpells()});find.addEventListener('input',showSpells);find.addEventListener('change',showSpells);configs.spell=showSpells;
parent.onclick=e=>{
 let b=e.target.closest('[data-spell],[data-page]');if(!b)return;
 let [n,r,t,h]=b.hasAttribute('data-spell')?((s)=>[s[1],s[0],tim(s[3]),!!s[5]])(spells[+b.dataset.spell]):shelf()[+b.dataset.page];
 for(let id of ['','w','b'])for(let [a,x] of Object.entries({name:n,base:r,rank:r,time:t,focus:h})){let key=k+id+'-'+a;if($(key))setVals({[key]:x})}
 setVals({[k+'-free']:false,[k+'-spent']:false});
 say('spellmsg','Loaded '+n+' · '+(r*2)+' CE. '+check(r,r,t,false));render()
};
}
if(current==='gilles-de-rais'){
const k="gilles-de-rais";
const limit=()=>10+pb*2;
calc(k,[S('mode','Settlement',['Blade','Spend the Page','Close the Books','Hanged, Then Burned','Contempt']),N('sin','Sin in book',3,0,22),N('n','Spend now',2,0,22),N('mod','Weapon modifier',3,-5,10),N('hit','Damage suffered',31,0,9999)],p=>{
 let v=p.mode,z=choose([1,3,18,11,18][v]);if(z)return warn(z);
 if(v===3)return view(4,metrics(['Fail',Math.floor(p.hit/2)],['Save',Math.floor(p.hit/4)]));
 if(v===4)return law()?metrics(['Once',dmg(3+dice,8)],['DC on fear',ddc]):lawNote19();
 let q=v===2?p.sin:p.n;if(p.sin>limit()||q>p.sin||(!v&&q>3)||(v===1&&(!q||q%2))||(v===2&&!q))return warn('Check Sin cap, balance and payment.');
 return view(v===2?10:0,metrics(['Payment',q],['Left',p.sin-q],['Before defense',v===0?dmg(1+q,8,p.mod):v===1?dmg(q/2,10):dmg(q,12)],['Check',v?'WIS '+dc:'Attack '+sign(pb+p.mod)]))
},['a full closing',18,{sin:22,mode:2}],p=>({sin:p.mode<3,n:p.mode<2,mod:p.mode===0,hit:p.mode===3}));
ledger(k,'Advance after each distinct creature turn. Mark a real death, first aura failure or witnessed event. Use the next scene control only between scenes. Copy a settled offense into the page register.',[balance(25),N('sin','Sin',0,0,22),C('d','Death taken this turn'),C('a','Aura gain this turn'),C('c','Cruelty this scene'),C('fear','Victim died in your fear'),N('n','Chosen spend',2,0,22),who('Magistrate'),T('settled','Settled this scene','Names separated by semicolons'),T('case','Trial open','One accused'),C('erased','Erased forever')],p=>meter('Sin',p.sin,limit())+row('Page dice',Math.floor(p.sin/2)+'d10')+row('Trial',p.case||'None'),{
'Death':p=>p.d?'Death already counted.':log({sin:Math.min(limit(),p.sin+1+Number(lv>=6&&p.fear)),d:true},'Death counted.'),
'Aura failure':p=>choose(3)||(p.a?'Already counted.':log({a:true,sin:Math.min(limit(),p.sin+1)},'First failure.')),
'Cruelty':p=>p.c?'Scene gain spent.':log({c:true,sin:Math.min(limit(),p.sin+1)},'Witnessed.'),
'Offer terms':p=>settle(p,1),'Confession feat':p=>settle(p,2),
'Blade':p=>p.n>Math.min(3,p.sin)?'Overspent.':log({sin:p.sin-p.n},p.n+' blade dice.'),
'Read':p=>choose(3)||(!p.n||p.n%2||p.n>p.sin?'Pay pairs.':log({sin:p.sin-p.n},p.n/2+'d10 psychic.')),
'Trial · failed save':p=>choose(6)||(!p.who||has19(p.settled,p.who)?'Supply an unprotected name. Clear expired protection separately.':post(p,5,{case:p.who},'Accused '+p.who)),
'Close':p=>choose(18)||(!p.sin||p.sin>limit()?'Need a legal balance.':post(p,10,{sin:0},p.sin+'d12 and mark.')),
'Next turn':p=>log({d:false,a:false,fear:false},'Turn markers cleared.'),
'Next scene':p=>log({d:false,a:false,fear:false,c:false,settled:'',case:''},'After effects expire. Sin carries over.'),
'Erase':p=>choose(20)||(p.erased?'Already erased.':log({erased:true},'Mark permanently on character.'))
});
function settle(p,g){return !p.who||has19(p.settled,p.who)?'Choose an eligible new debtor.':log({sin:Math.min(limit(),p.sin+g),settled:plus(p.settled,p.who),case:keyOf(p.case)===keyOf(p.who)?'':p.case},p.who+' · one minute protected.')}
booklet(k,'The docket','Enter the incident once. File a resolution after collecting or settling it.',[T('name','Debtor','Magistrate'),T('deed','Act','Forged order'),T('loss','Injured party','Prisoner'),T('terms','Resolution','Release'),N('n','Row',1,1,9999)],a=>a.every(x=>Array.isArray(x)&&x.length===4&&x.every(v=>typeof v==='string'&&v.length<=280)),(a,p)=>!p.name||!p.deed||!p.loss||a.some(x=>keyOf(x[0])===keyOf(p.name)&&(!x[3]||keyOf(x[1])===keyOf(p.deed)))?'Name a new incident, victim and debtor without an open case.':[[...a,[p.name,p.deed,p.loss,'']],'Filed.'],a=>table(['Row','Debtor','Act','Injured','Resolution'],a.map((x,j)=>[j+1,...x.map(safe)])),{'Cross out':(a,p)=>{let x=a[p.n-1];if(!p.terms||!x||x[3])return 'Choose an open row and enter its resolution.';x[3]=p.terms;return [a,'Crossed out.']}});
}
if(current==='taira-no-masakado'){
const k="taira-no-masakado";
const slots=()=>lv>=18?3:lv>=3?2:1,hp=()=>lv*5;
calc(k,[S('mode','Question',['Intercept','Build and link','Resist a rider']),N('hp','Current Seat HP',30,1,100),N('dmg','One share after object immunities',39,0,9999),N('n','Occupants hit',2,1,99),N('count','New standards',2,1,3),C('route','Also open one road across the pair'),C('max','Also start Maximum on one end'),N('dc','Enemy DC',15,1,99),N('mod','Occupant ability modifier',3,-5,20)],p=>{
 if(p.mode===2)return metrics(['Chance',fmt(d20(p.dc,p.mod)*100)+'%'],['Use','Reaction']);
 if(!p.mode)return lv<6?lock(6,'Interception'):p.hp>hp()?warn('Maximum Seat HP is '+hp()+'.'):metrics(['Seat left',lower(p.hp-p.dmg)],['Spill',lower(p.dmg-p.hp)],['Normal shares',p.n-1])+facet('One eligible count. For an immune object set the eligible loss to 0. Other targets still resolve the event.');
 let z=choose(p.max?11:p.route?3:1);if(z)return warn(z);if(p.count>slots()||p.route&&p.count<2)return warn('Check the number of new Seats for this plan.');
 return view(2*p.count+8*p.max+2*(p.route&&!p.max),metrics(['Actions',p.count+Number(p.max)],['Bonus actions',+p.route],['Per crossing',p.route?'10 ft':'—']))
},['a breached capital',6,{hp:30,dmg:39,n:2}],p=>({hp:!p.mode,dmg:!p.mode,n:!p.mode,count:p.mode===1,route:p.mode===1,max:p.mode===1,dc:p.mode===2,mod:p.mode===2}));
const letters=['East','North','South'],key=i=>'hp'+i;
ledger(k,'Choose a standard. A zero is empty. Note positions and call out each occupied Seat before the count. Mark eligible Counter-Capitals yourself. Check the distance again after a shift.',[balance(25),S('seat','Standard',letters),S('to','Other end',letters,1),...letters.flatMap((n,i)=>[N(key(i),n+' HP',0,0,100),C('spent'+i,n+' used this count'),C('on'+i,n+' is Counter-Capital')]),N('loss','One share / attack',39,0,9999),N('ft','Distance between centres',45,0,999),N('max','Maximum seat · 0 none, 1–3',0,0,3),T('map','Sites, defections and durations','Gate · 5 rounds')],p=>letters.slice(0,slots()).map((n,i)=>meter(n,p[key(i)],hp())).join('')+row('AC',dc),{
'Raise':p=>p.seat>=slots()?'Locked Seat.':p[key(p.seat)]?'Clear the old standard or use a free one.':post(p,2,{[key(p.seat)]:hp(),['on'+p.seat]:false},letters[p.seat]+' raised.'),
'Link':p=>choose(3)||(p.seat===p.to||p.to>=slots()||p.seat>=slots()||!p[key(p.to)]||!p[key(p.seat)]||p.ft>60?'Two different Seats within 60 ft required.':post(p,lv>=11&&[p.seat+1,p.to+1].includes(p.max)?0:2,{},letters[p.seat]+' to '+letters[p.to])),
'Maximum':p=>choose(11)||(!p[key(p.seat)]||p.seat>=slots()?'Raise it first.':post(p,8,{max:p.seat+1},'Capital on '+letters[p.seat])),
'Take hit':p=>take(p,false),'Intercept':p=>choose(6)||take(p,true),
'Next count':p=>log({spent0:false,spent1:false,spent2:false},'Interceptions refreshed.'),
'Lose Focus':p=>log({max:0},'Maximum ends.')
});
function take(p,divert){let i=p.seat,h=p[key(i)];if(!h||i>=slots()||h>hp()||divert&&(!p['on'+i]||p['spent'+i]))return 'Check Seat, HP and available interception.';let left=lower(h-p.loss);return log({[key(i)]:left,['spent'+i]:divert||p['spent'+i],max:!left&&p.max===i+1?0:p.max},letters[i]+' · '+left+' HP'+(divert?' · '+lower(p.loss-h)+' spill':''))}
}
if(current==='john-dee'){
const k="john-dee";
calc(k,[N('sits','Consult turns',2,1,12),N('cross','Paid follow-ups',2,0,12),C('solo','Emergency mirror'),N('prior','Other distinct paid facts',0,0,4),N('bad','Duplicate or unusable replies',0,0,24),C('max','Write the Axiom'),C('four','Set Four Castles')],p=>{
 let q=p.sits+p.cross,n=q-p.bad+p.prior,g=choose(p.max||p.four?11:p.cross?3:1);if(g)return warn(g);if(p.cross>p.sits||p.bad>q)return warn('One follow-up per sitting. Check replies.');
 if(p.max&&n<4)return warn('Only '+n+' usable facts.');
 return view(q*(1+Number(p.solo))+p.cross+4*p.four+8*p.max,metrics(['Usable facts',n],['Consult turns',p.sits],['Exploiting roll',sign(pb)],['Backlash',4*pb])+facet('All qualifying replies about the same subject. A separate action writes the Axiom.'))
},['the gate',11,{max:true}]);
ledger(k,'Every button charges for one reply, including an obscure one. Mark distinct usable facts in the register below. One subject per running count. A handoff clears private text after reading.',[balance(25),who('Gate'),T('witness','Skryer','Apprentice'),C('solo','Emergency mirror'),N('facts','Distinct paid premises',0,0,99),C('open','Consult made this turn'),C('cross','Follow-up spent'),C('axiom','Axiom live'),C('used','Reroll spent'),C('ever','Remote question spent'),T('sealed','Used private questions this scene','Witness names')],p=>meter('Toward Axiom',p.facts,4)+row('Backlash',4*pb)+row('Reroll',p.axiom&&!p.used?'Available':'—'),{
'Consult':p=>p.open?'One per turn.':post(p,1+Number(p.solo),{open:true},'Consult.'),
'Follow up':p=>choose(3)||(!p.open||p.cross?'Need an unused follow-up.':post(p,2+Number(p.solo),{cross:true},'Follow-up.')),
'Private question':p=>p.solo||!p.open||!p.witness||has19(p.sealed,p.witness)?'Check the independent witness and their use.':log({sealed:plus(p.sealed,p.witness)},'One private question. No premise.'),
'Add distinct paid fact':p=>log({facts:p.facts+1},'Distinct fact about '+(p.who||'subject')+'.'),
'Write Axiom':p=>choose(11)||(p.facts<4?'Four distinct premises required.':post(p,8,{facts:p.facts-4,axiom:true},'Axiom written.')),
'Reroll':p=>!p.axiom||p.used?'Unavailable.':log({used:true},'Take the new roll.'),
'Disprove':p=>!p.axiom?'No active Axiom.':log({axiom:false},4*pb+' psychic.'),
'Remote certainty':p=>choose(20)||(p.ever?'Already spent.':post(p,1+Number(p.solo),{ever:true},'Yes or No.')),
'Next round':p=>log({open:false,cross:false,used:false},'Next round.'),
'New scene':p=>log({open:false,cross:false,used:false,axiom:false,facts:0,sealed:''},'New encounter.')
});
booklet(k,'Shared premises','Only enter facts the partner has disclosed. This list is part of the session download.',[T('subject','Subject','Gate'),T('fact','Fact','Hinged east')],a=>a.every(x=>Array.isArray(x)&&x.length===2&&x.every(v=>typeof v==='string'&&v.length<=280)),(a,p)=>!p.subject||!p.fact||a.some(x=>keyOf(x[0])===keyOf(p.subject)&&keyOf(x[1])===keyOf(p.fact))?'Choose a distinct fact and subject.':[[...a,[p.subject,p.fact]],'Recorded.'],a=>table(['Subject','Premise'],a.map(x=>x.map(safe))),{'Clear facts':()=>[[],'List cleared.']});
let el=document.createElement('div'),secret='';el.className='stationbook';el.innerHTML='<div class="inside"><h4>Pass the mirror</h4><p>Type out of sight, cover, then pass the device. This is a screen cover only. Nothing here enters a downloaded record. Clear it after reading.</p><label>Private question or reply<input id="mirrorInput" type="text" maxlength="500" autocomplete="off"></label><div class="buttons"><button id="coverMirror">Cover</button><button id="showMirror">Reveal once</button><button id="clearMirror">Clear</button></div><p id="mirrorText" role="status"></p></div>';$('desk-'+k).append(el);
function clear(){secret='';$('mirrorInput').value='';say('mirrorText','Cleared.')}
on('coverMirror',()=>{secret=val('mirrorInput');$('mirrorInput').value='';say('mirrorText',secret?'Covered. Hand the device to the intended reader.':'Enter a message first.')});on('showMirror',()=>{say('mirrorText',secret||'No covered reply.');secret=''});on('clearMirror',clear);window.addEventListener('beforeprint',clear);window.addEventListener('pagehide',clear);
}
if(current==='khutulun'){
const k="khutulun";
const room=()=>lv>=20?2*pb:lv>=11?pb:1;
calc(k,[C('grand','Grand Challenge'),N('a','Your falls',0,0,2),N('b','Other falls',1,0,2),S('result','Next exchange',['You win','Tie','You lose','Loss · double accepted','Loss · double refused'],3),N('purse','Ordinary holdings',1,0,12)],p=>{
 let n=p.grand?3:2,g=choose(p.result>2?18:p.grand?11:1);if(g)return warn(g);if(Math.max(p.a,p.b)>=n||p.purse>room())return warn('Check score or purse capacity.');let a=p.a+Number(!p.result),b=p.b+Number([2,4].includes(p.result));
 return view(p.grand?10:1,metrics(['After roll',a+' – '+b],['Result',a===n?'Win':b===n?'Loss':p.result===3?'Doubled':'Continue'],['Capacity',room()],['Held at risk',p.grand?p.purse:lv>=11&&p.purse?1:0])+facet('Quote includes issuing the challenge. Rolls cost actions. A doubled pot needs matching stakes.'))
},['an accepted double',18,{a:0,b:1,result:3}]);
ledger(k,'Record free consent before an exchange. Use a doubling button instead of posting the fall. After the result, transfer holdings in the purse. Match point closes the contest.',[balance(25),who('Guard'),T('terms','Stakes and promised passage','AC against speed'),C('grand','Grand Challenge'),C('live','Accepted and active'),N('a','Your score',0,0,3),N('b','Opponent score',0,0,3),C('used','Double offered'),C('dbl','Doubled pot'),N('turns','Exchanges',0,0,10)],p=>row('Score',p.a+' – '+p.b)+row('Best to',p.grand?3:2)+row('Pot',p.dbl?'Doubled':'Regular')+row('Purse slots',room()),{
'Offer accepted':p=>offer(p,true),'Refused':p=>offer(p,false),'Win fall':p=>fall(p,0),'Tie':p=>fall(p,1),'Lose fall':p=>fall(p,2),'Accepted double':p=>fall(p,3),'Refused double':p=>fall(p,4),'Void':p=>log({live:false},'No transfer.')
});
function offer(p,v){return choose(p.grand?11:1)||(p.live?'A match is already active.':!p.who||!p.terms?'Name the opponent and terms.':post(p,p.grand?10:1,{live:v,a:0,b:0,turns:0,dbl:false,used:false},p.who+(v?' accepted.':' refused safely.')))}
function fall(p,r){let n=p.grand?3:2;if(!p.live||p.turns>=10||Math.max(p.a,p.b)>=n)return 'Start a legal contest.';if(r>2&&(lv<18||p.used))return 'No doubling offer available.';let a=p.a+Number(!r),b=p.b+Number(r===2||r===4),turns=p.turns+1,live=Math.max(a,b)<n&&turns<10;return log({a,b,turns,live,used:p.used||r>2,dbl:p.dbl||r===3},a+' – '+b+(live?' · continue':a===n?' · collect':b===n?' · pay':' · void'))}
booklet(k,'The purse','Keep one line per real transfer. Enter ordinary and grand awards separately. Record the original owner even on a re-wager. Remove a spent feature, returned prize or lost holding by row.',[T('stake','Won','Climb'),T('from','Original holder','Captain'),C('grand','Grand prize · 24 h'),T('date','Return date or note','Tomorrow at dawn'),N('n','Row',1,1,9999)],a=>a.every(x=>Array.isArray(x)&&x.length===4&&typeof x[2]==='boolean'&&[0,1,3].every(i=>typeof x[i]==='string'&&x[i].length<=280)),(a,p)=>!p.stake||!p.from||p.grand&&lv<11||!p.grand&&a.filter(x=>!x[2]).length>=room()?'Check prize, owner and capacity.':[[...a,[p.stake,p.from,p.grand,p.date]],'Transferred.'],a=>row('Ordinary',a.filter(x=>!x[2]).length+' / '+room())+table(['Row','Prize','From','Duration','Note'],a.map(([s,f,g,d],i)=>[i+1,safe(s),safe(f),g?'24 hours':lv>=20?'Until lost':'Long rest',safe(d)])),{'Remove':(a,p)=>!a[p.n-1]?'Choose a row.':[a.filter((x,i)=>i!==p.n-1),'Transfer recorded.'],'Long rest':a=>[a.filter(x=>lv>=20||x[2]),'Check grand expiry by hour.']});
}
if(current==='shaka-zulu'){
const k="shaka-zulu";
const cells=arr19(81).map(j=>'ABCDEFGHI'[j%9]+(1+Math.floor(j/9))),grid=['Vacant',...cells],roles=['Quarry','Chest','Left Horn','Right Horn','Reserve'],rolesK=['q','c','l','r','v'],pt=j=>[(j-1)%9,8-Math.floor((j-1)/9)],has=(p,i)=>p[rolesK[i]],dist2=(a,b)=>Math.max(...pt(a).map((x,i)=>Math.abs(x-pt(b)[i])));
const layoutGrid=(labels,selected)=>'<p class="mapkey">Place '+roles[selected]+' · select a square below</p><div class="bullboard" role="group" aria-label="Nine by nine, five feet per square"><span></span>'+'ABCDEFGHI'.split('').map(x=>'<span>'+x+'</span>').join('')+arr19(9).map(y=>'<span>'+(1+y)+'</span>'+arr19(9).map(x=>{let c=1+9*y+x,at=labels.flatMap((t,i)=>t===c?[i]:[]);return '<button type="button" tabindex="-1" data-cell="'+c+'" aria-label="'+cells[c-1]+' '+at.map(i=>roles[i]).join(', ')+'" class="'+(at.length>1?'collision':at.includes(0)?'quarry':at.length?'member':'tile')+'">'+(at.length>1?'!':at.length?['X','C','L','R','V'][at[0]]:'')+'</button>'}).join('')).join('')+'</div>';
calc(k,[S('q','Quarry',cells,40),...roles.slice(1).map((n,j)=>S(rolesK[j+1],n,grid,[32,40,42,0][j])),C('fixed','Chest held at both ends of its turn',true),C('max','Start Maximum'),S('place','Place on map',roles,3)],p=>{
 let q=p.q+1,a=[q,p.c,p.l,p.r,p.v],b=a.filter(Boolean),geo=layoutGrid(a,p.place);
 if(new Set(b).size<b.length||b.length<2)return geo+warn('Choose at least one member. Occupy distinct squares.');
 let ok=p.c&&p.fixed&&dist2(q,p.c)<=2,opp=p.l&&p.r&&dist2(p.l,q)===1&&dist2(p.r,q)===1&&pt(p.l).every((x,i)=>x+pt(p.r)[i]===2*pt(q)[i]),ring=ok&&lv>=3&&opp;
 if(p.max&&lv<11)return geo+lock(11,'Maximum');if(ce<1+8*p.max)return geo+pay(1+8*p.max);
 return view(1+8*p.max,geo+metrics(['Fixed',ok?'Yes':'No'],['Surrounded',ring?'Yes':'No'],['Reserve',p.v&&lv>=6&&dist2(p.v,q)>1?'Ready':'Dormant'],['First step',ring&&lv>=11?'10 ft':'5 ft'])+facet('X quarry · C chest · L and R horns · V reserve. Tap a member’s own square again to vacate that role. Assumes ordinary movement and 5-ft enemy reach.'))
},['the flank',11,{q:40,c:32,l:40,r:42,max:true}]);
$('tool-'+k).addEventListener('click',e=>{let b=e.target.closest('[data-cell]');if(!b)return;let i=+$(k+'-place').value,u=$(k+'-'+rolesK[i]),v=+b.dataset.cell;u.value=i&&+u.value===v?0:v-Number(!i);configs[k]()});
const parts=['Chest','Left','Right','Reserve'];
ledger(k,'Roles can be empty. Use each follow button for the mover who incurred the debt. Pay it on that member’s next turn. After inheriting or swapping, move any debt with its owner.',[balance(15),who('Quarry'),...parts.flatMap((s,i)=>[T('name'+i,s,'Open'),C('due'+i,'Owes 5 ft · '+s)]),S('role','Selected role',parts),C('max','Maximum active'),C('move','Correction used this round'),C('swap','Swap used this round'),S('other','Swap with',parts,1)],p=>parts.map((s,i)=>row(s,(p['name'+i]||'—')+(p['due'+i]?' · −5 ft':''))).join(''),{
'Assign':p=>{let a=parts.map((_,i)=>keyOf(p['name'+i])).filter(Boolean);return !p.who||!a.length||new Set(a).size<a.length?'Name a Quarry and distinct primary members. Note the level 20 exception separately.':post(p,1,{max:false},'Assigned against '+p.who)},
'Record follow':p=>!p['name'+p.role]||p['due'+p.role]?'Check vacancy or outstanding debt.':log({['due'+p.role]:true},'Deduct 5 ft next turn.'),
'Pay debt':p=>log({['due'+p.role]:false},'Movement debited.'),
'Reserve inherits':p=>choose(6)||(!p.name3||p.role===3?'Select the broken role.':log({['name'+p.role]:p.name3,['due'+p.role]:p.due3,name3:'',due3:false},p.name3+' takes '+parts[p.role]+'. Record any departing member’s debt.')),
'Start Maximum':p=>choose(11)||(p.max?'Already active.':post(p,8,{max:true},'Maintain Focus.')),
'Correct':p=>!p.max||p.move?'No correction.':log({move:true},'Spend the correcting member’s reaction.'),
'Swap roles':p=>{let a=p.role,b=p.other;return choose(18)||(p.swap||a===b||!p['name'+a]||!p['name'+b]?'Two willing members and unused swap needed.':log({swap:true,['name'+a]:p['name'+b],['name'+b]:p['name'+a],['due'+a]:p['due'+b],['due'+b]:p['due'+a]},'Positions unchanged.'))},
'Next round':p=>log({move:false,swap:false},'Debt remains until paid.')
});
}
if(current==='tecumseh'){
const k="tecumseh";
const share=(n,c)=>{if(!n||c*Math.floor(n/2)<n)return [];let a=Math.floor(n/c);return arr19(c).map(j=>a+Number(j<n%c))};
calc(k,[N('loss','Final damage',17,1,9999),N('people','Recipients',3,1,30),N('a','Assign to first',8,0,9999),N('b','Assign to second',8,0,9999),C('manual','Set first two shares'),C('domain','Resolve Crossing in own Domain')],p=>{
 let x=metrics(['Sky mark',dmg(3+(p.domain&&ordinary()?dice:0),8,m)],['Uses',pb],['Temporary HP',lv>=3?posHp():'Locked']);
 if(lv<18)return x+lock(18,'Redistribution');
 let n=p.loss,c=p.people,lim=Math.floor(n/2),a=share(n,c);
 if(p.manual){let left=n-p.a-p.b;if(c<2||Math.max(p.a,p.b)>lim||left<0||left>(c-2)*lim)return x+warn('Invalid split. Apply the original hit.');a=[p.a,p.b,...arr19(c-2).map(j=>Math.floor(left/(c-2))+Number(j<left%(c-2)))]}
 return x+(a.length?metrics(['Total',a.reduce((x,y)=>x+y,0)],['Ceiling',lim])+table(['Member','Damage'],a.map((n,i)=>[i+1,n])):warn('No legal split.','A whole odd hit needs three members and a hit of 1 cannot be split.'))
},['the odd point',18,{manual:true,loss:17,people:3,a:8,b:8}],p=>({a:p.manual,b:p.manual}));
function posHp(){return Math.max(1,pb+m)}
ledger(k,'Enter active names before an attack. The first caller is always the leader. Honor each person’s pledge. Clear reactions individually on their own turn starts. Mark all once-per-member rescues.',[balance(35),T('lead','Leader','Panther'),T('caller','Second caller','Rider'),T('answer','Steel answer','Guard'),T('hit','Who hit','Scout'),T('spent','Unavailable reactions','Names separated by semicolons'),T('who','Reset or rescue this person','Rider'),N('n','Calls this round',0,0,2),N('marks','Normal marks spent',0,0,6),C('site','Treaty site'),C('comet','Comet running'),C('domain','Inside uncontested Domain'),C('max','Land active'),T('saved','Land rescues used','Names')],p=>meter('Calls',p.n,p.comet&&lv>=11?2:1)+meter('Normal marks',p.marks,pb)+row('Reactions already paid',p.spent||'—'),{
'Mark':p=>p.marks>=pb?'No marks left.':post(p,2,{marks:p.marks+1},'Arrives next start.'),
'Answer':p=>{let x=p.n?p.caller:p.lead,y=p.answer,c=p.comet&&lv>=11;if(lv<3||p.n>=(c?2:1)||!x||!y||!p.hit||keyOf(x)===keyOf(y)||keyOf(y)===keyOf(p.hit)||p.n&&keyOf(x)===keyOf(p.lead)||[x,y].some(z=>has19(p.spent,z)))return 'Check level, different attacker, caller and two free reactions.';return post(p,!p.n&&law()&&p.domain?0:p.site||c?1:2,{n:p.n+1,spent:plus(plus(p.spent,x),y)},x+' calls '+y)},
'Turn start':p=>p.who?log({spent:rm(p.spent,p.who)},'Reaction refreshed for '+p.who):'Name the member.',
'Next round':p=>log({n:0},'Call count reset.'),
'Rescue':p=>choose(18)||(!p.max||!p.who||has19(p.saved,p.who)?'Need an eligible new member and active Maximum.':log({saved:plus(p.saved,p.who)},p.who+' returns next start if alive.'))
});
booklet(k,'The roll of volunteers','Each person chooses one service. Re-entering a name changes the pledge.',[who('Scout'),S('pledge','Service',['Watch','Footing','Steel','None'])],a=>a.every(x=>Array.isArray(x)&&x.length===2&&typeof x[0]==='string'&&x[0].length<=280&&Number.isInteger(x[1])&&rr19(x[1],3)),(a,p)=>!p.who||p.pledge===2&&lv<3?'Check name and level.':[[...a.filter(x=>keyOf(x[0])!==keyOf(p.who)),[p.who,p.pledge]],'Updated.'],a=>table(['Name','Service'],a.map(([n,v])=>[safe(n),['Watch','Footing','Steel','None'][v]])),{'Withdraw':(a,p)=>[a.filter(x=>keyOf(x[0])!==keyOf(p.who)),'Withdrawn.']});
}
if(current==='askia-muhammad'){
const k="askia-muhammad";
const packet=()=>Math.max(1,pb+m);
calc(k,[S('use','Delivery',['New road','Granaries','Requisition','Pilgrimage and Domain']),N('a','First d8',3,1,8),N('b','Second d8',6,1,8),N('n','Eligible members',4,1,6),N('dmg','Hit',20,0,9999),N('thp','Temporary HP',14,0,9999),N('ac','Base AC',16,1,99)],p=>{
 if(!p.use)return view(2,metrics(['Forward','10 ft'],['Or reserve',packet()+' temporary HP'],['Road','Up to 120 ft']));
 if(p.use===3)return law()?view(fee+10,metrics(['AC',p.ac+4],['Save bonus','+2'],['Opening cost',fee],['At your start',Math.max(1,p.a+m)+' temporary HP'])):lawNote19();
 if(lv<3)return lock(3,'Stores');
 if(p.use===1){let n=Math.max(1,p.a+(lv>=11?p.b:0)+m);return p.n>pb?warn('Choose at most '+pb+'.'):view(3,metrics(['Each',n],['Potential total',n*p.n],['Typical roll',4.5*(1+Number(lv>=11))+m]))}
 let def=Math.min(p.dmg,lower(p.a+m)),d=p.dmg-def;return view(2,metrics(['Prevented',def],['Reaches buffer',d],['Buffer left',lower(p.thp-d)],['HP lost',lower(d-p.thp)])+facet('Before any further resistance.'))
},['four rations',11,{use:1,n:4}],p=>({n:p.use===1,a:p.use!==0,b:p.use===1&&lv>=11,dmg:p.use===2,thp:p.use===2,ac:p.use===3}));
ledger(k,'Register a willing ally only after consent. Withdraw freely. Each ordered attack requires an available individual reaction. Army activation, distances and outside reaction uses are checked at the table.',[balance(30),who('Scout'),T('roll','Enrolled','Separate by semicolons'),C('road','Packet sealed'),T('used','Weapon responders','Names this round'),C('r','Requisition used'),C('army','Army active'),C('paid','Army spent today'),T('squares','Current districts','West · gate')],p=>row('Enrolled',list19(p.roll).length)+row('Packet',p.road?'Ready':'None')+row('Weapon replies',p.used||'None'),{
'Enroll':p=>!p.who?'Name the ally.':log({roll:plus(p.roll,p.who)},'Registered '+p.who),
'Withdraw':p=>log({roll:rm(p.roll,p.who)},'Removed '+p.who),
'Post road':p=>post(p,2,{road:true},'New route.'),
'Forward':p=>issue(p,'10 ft now.'),'Reserve':p=>issue(p,packet()+' temporary HP.'),
'Requisition':p=>choose(3)||(p.r||!has19(p.roll,p.who)?'Need an enrolled target and available reduction.':post(p,2,{r:true},'Reduction for '+p.who)),
'Muster':p=>choose(11)||(p.paid?'Already spent.':post(p,8,{paid:true,army:true},'Army for one minute.')),
'Answer attack':p=>choose(11)||(!p.army||!has19(p.roll,p.who)||has19(p.used,p.who)?'Check army, name and prior use.':log({used:plus(p.used,p.who)},p.who+' spends reaction.')),
'Next round':p=>log({used:'',r:false},'Check reactions and outstanding prepayments.'),
'Long rest':p=>log({roll:'',cash:cap,army:false,paid:false,road:false,used:'',r:false,squares:''},'Roster expired.')
});
function issue(p,z){return !p.road||!has19(p.roll,p.who)?'One sealed packet and an enrolled name required.':log({road:false},p.who+' · '+z)}
}
if(current==='kiviuq'){
const k="kiviuq";
calc(k,[S('mode','Decision',['Reaction comparison','Visible step','Unseen shortcut','Combat attack','Mile jump','Domain step']),N('chance','Usual hit chance %',65,0,100),N('dmg','Damage on hit',20,0,9999),N('distance','Destination distance in feet',15,0,9999),C('seen','Destination visible',true),C('clue','Earlier usable detail'),C('barrier','Crosses a closed barrier')],p=>{
 let j=p.mode;if(!j){let a=p.chance/100,b=a*a;if(lv<3)return lock(3,'Reactions');return metrics(['With disadvantage',fmt(100*b)+'%'],['Expected CE · wait',fmt(3*a)],['Pay before',2],['Halved on hit',Math.floor(p.dmg/2)])+bar('Expected incoming damage',['Normal','Footing','Tale'],[a*p.dmg,b*p.dmg,a*Math.floor(p.dmg/2)])+facet('Compare with at least 3 CE available. The reaction is shared.')}
 let z=choose([0,1,1,6,6,18][j]),far=[0,30,15,60,5280,15][j];if(z)return warn(z);if(p.barrier||p.distance>far||[1,5].includes(j)&&!p.seen||j===2&&!p.clue||j===3&&!p.seen&&!p.clue||j===5&&!ordinary())return warn('Check range, barrier, visibility and clue.');
 return view([0,2,2,4,4,0][j],metrics(['Route',j===4&&!p.clue?'Approach':j===2||j===3&&!p.seen||j===4&&p.clue?'Spend detail':'Visible'],['Limit',far+' ft'],['Attack',j===3?'One included':j<3?'Next with advantage':'None']))
},['a dangerous hit',3,{chance:65,dmg:20},3],p=>({chance:!p.mode,dmg:!p.mode,distance:!!p.mode,seen:[1,3,5].includes(p.mode),clue:[2,3,4].includes(p.mode),barrier:!!p.mode}));
ledger(k,'Use the clue register below before an unseen jump. Spend detail only on arrival. Log shared reaction use until your turn starts.',[balance(20),N('hit','Incoming hit',20,0,9999),C('r','Reaction paid'),C('wrong','Wrong Footing used this round'),C('tale','Tale Turns used this round'),C('focus','Flicker active'),C('boost','3d8 used this round'),C('step','Domain step used this round')],p=>row('Reaction',p.r?'Spent':'Check availability')+row('Waiting option',Math.floor(p.hit/2)+' damage'),{
'Story Provides':p=>post(p,2,{},'Advantage on next attack this turn.'),
'Wrong Footing':p=>choose(3)||(p.r||p.wrong?'Reaction or use unavailable.':post(p,2,{r:true,wrong:true},'Before roll.')),
'Tale Turns':p=>choose(3)||(p.r||p.tale?'Reaction or use unavailable.':post(p,3,{r:true,tale:true},Math.floor(p.hit/2)+' damage.')),
'Long route':p=>choose(6)||post(p,4,{},'Long or combat route.'),
'Flicker':p=>choose(18)||post(p,8,{focus:true},'Focus 1 minute.'),
'Force':p=>choose(18)||(!p.focus||p.boost?'Check active form and use.':log({boost:true},'3d8 on weapon hit.')),
'Domain step':p=>!ordinary()||p.step?'Step unavailable.':log({step:true,focus:false},'Domain in place of form.'),
'Start turn':p=>log({r:false},'Reaction available.'),
'Next round':p=>log({wrong:false,tale:false,boost:false,step:false},'Round uses refreshed.')
});
booklet(k,'Earlier testimony','Include the scene or turn with the source. Used facts remain visible and never count against PB.',[T('from','Source and when','Pilot · prior watch'),T('where','Subject','Dock'),T('how','Approach','Under the boards'),N('n','Row',1,1,9999)],a=>a.every(x=>Array.isArray(x)&&x.length===4&&[0,1,2].every(i=>typeof x[i]==='string'&&x[i].length<=280)&&typeof x[3]==='boolean'),(a,p)=>!p.from||!p.where||!p.how||a.filter(x=>!x[3]).length>=pb||a.some(x=>keyOf(x[1])===keyOf(p.where)&&keyOf(x[2])===keyOf(p.how))?'Check detail, duplication and capacity.':[[...a,[p.from,p.where,p.how,false]],'Established.'],a=>meter('Unspent',a.filter(x=>!x[3]).length,pb)+table(['#','Source','Subject','Approach','Use'],a.map(([s,t,d,u],i)=>[i+1,safe(s),safe(t),safe(d),u?'Closed':'Held'])),{'Spend or release':(a,p)=>{let x=a[p.n-1];if(!x||x[3])return 'Choose a held detail.';x[3]=true;return [a,'Closed.']}});
}
if(current==='gesar-of-ling'){
const k="gesar-of-ling";
calc(k,[S('mode','Measure',['Weapon hit','Two riders','The Host Musters','Incoming hit']),N('die','Weapon die',8,4,12),C('named','Named',true),C('obj','Valid objection'),C('bound','Use Maximum'),C('grip','Holding in grapple'),C('adv','Advantage'),C('domain','Inside own Domain'),N('cha','CHA modifier',1,-5,10),N('dmg','Damage before defenses',13,0,9999),N('temp','Temporary HP',7,0,999)],p=>{
 if(p.mode===3){let h=lower(p.dmg-(lv>=6?pb:0));return metrics(['After reduction',h],['HP lost',lower(h-p.temp)],['Temporary left',lower(p.temp-h)])}
 if(p.mode===2)return legal(6,5,metrics(['Allies',pb],['Each',Math.max(1,p.cha+pb)]));
 let x=p.domain&&law(),n=p.named||x,d=(x||p.named&&!p.obj)?2.5:0;
 if(p.mode===1)return metrics(['If both hit',fmt(2*(4.5+m+d))],['Command',p.domain&&ordinary()?'Free':'Bonus action']);
 if(p.bound&&lv<18)return lock(18,'The bound');
 let r=lv>=3&&p.grip&&n?.1:.05,roll=(p.die+1)/2+d+(p.bound?5.5*(10+(p.domain&&ordinary()?dice:0)):0);
 return view(p.bound?10:0,metrics(['Mean hit',fmt(roll+m)],['Critical',fmt(2*roll+m)],['Critical chance',fmt(100*(1-(1-r)**(p.adv||p.bound?2:1)))+'%'],['Stun save',p.bound&&n?'CON '+(p.domain&&ordinary()?ddc:dc):'—'])+facet('One weapon die with STR. No prior Naming fee or Flash tripling.'))
},['the decisive bound',18,{bound:true,named:true,grip:true}],p=>({die:!p.mode,named:p.mode<=1,obj:p.mode<=1,bound:!p.mode,grip:!p.mode,adv:!p.mode,domain:p.mode<=1,cha:p.mode===2,dmg:p.mode===3,temp:p.mode===3}));
ledger(k,'A singer spends a reaction at their own turn start. Remove a name when the tether breaks or a verse expires. Clear the bonus action only at a new turn.',[balance(35),who('Bard'),T('deed','Deed','Broke the gate'),T('sing','Active singers','Names'),C('bonus','Bonus action used'),N('straw','Straw uses',0,0,6),C('max','Bound spent'),C('save','Personal catch spent'),N('a','Warrior A HP',0,0,20),N('b','Warrior B HP',0,0,20)],p=>row('Floor',lv>=20&&p.sing?'1 HP while audible':'Off')+row('Straw remaining',lv>=11?lower(pb-p.straw):0)+row('Host HP',p.a+' / '+p.b),{
'Muster riders':p=>post(p,3,{a:20,b:20},'One pair.'),
'Name':p=>p.bonus||!p.deed||!p.who?'Need an unused bonus action, title subject and deed.':post(p,2,{bonus:true},p.who+' · '+p.deed),
'Correct or command':p=>p.bonus?'Bonus action used.':log({bonus:true},'One bonus action.'),
'Straw':p=>choose(11)||(p.straw>=pb?'No uses.':post(p,3,{straw:p.straw+1},'Hit turned to miss.')),
'Bound':p=>choose(18)||(p.max?'Already spent.':post(p,10,{max:true},'Leap used.')),
'Start verse':p=>choose(20)||(!p.who?'Name the singer.':log({sing:plus(p.sing,p.who)},p.who+' uses reaction.')),
'End verse':p=>log({sing:rm(p.sing,p.who)},'Removed '+p.who),
'Catch':p=>choose(20)||(p.sing||p.save?'Verse active or catch used.':log({save:true},'Remain at 1.')),
'Next turn':p=>log({bonus:false},'New turn.'),
'Long rest':p=>log({cash:cap,straw:0,max:false,save:false,sing:'',a:0,b:0,bonus:false},'Uses restored.')
});
}
if(current==='cobra-norato'){
const k="cobra-norato";
calc(k,[S('mode','Option',['Coil','Paid shades','Toll or hold','Bite','Domain shade']),S('place','Ground',['Dry','Near bank','In water','Active Domain']),N('n','Prepared vessels',2,0,6),N('ft','Attack distance in ft',10,0,500),N('hits','Shades hitting',3,0,3),C('wet','Target in water',true)],p=>{
 let d=p.place===3,a=p.mode,v=p.place===0,g=choose(a===1?3:a===2?6:a>=3||d?18:1);if(g)return warn(g);if(d&&!ordinary())return warn('No standing Domain.');
 if(!a||a===3){let dry=v&&!a,r=dry?10:15;if(dry&&(!p.n||p.n>pb)||p.ft>r)return warn('Check vessel supply and reach.');return view(a?0:2,calcHit((a?6:dry?2:3)+(d?dice:0),a?10:8,m)+facet(a?'Already transformed. Hold deals 4d10 at turn start.':dry?'Empty one vessel. Pull 5 ft.':'Pull 10 ft.'))}
 if(a===2)return metrics(['Toll',dmg(2,8)],['One start',dmg(3,8)])+facet('Requires a marked passage. No tick before a turn start.');
 if(a===4)return d&&law()?metrics(['One attack',dmg(2,6)],['Cost','0 CE']):warn('Need the active uncontested Domain.');
 return p.wet||d?view(3,metrics(['On these hits',dmg(2*p.hits,6)],['Attack',sign(pb+m)])+facet('Each shade must rise in water within 60 ft and attack from 5 ft.')):warn('No target in water.')
},['two dry measures',1,{place:0,n:2,ft:10},3],p=>({n:!p.mode&&!p.place,ft:!p.mode||p.mode===3,hits:p.mode===1,wet:p.mode===1}));
ledger(k,'Enter vessels after preparation. Check natural supply for a refill. Add successful savers to immunity and remove at their individual minute. Keep toll payers for the current passage.',[balance(15),N('n','Sealed measures',2,0,6),who('Guard'),T('safe','Immune to reaction','Names and expiries separately'),T('paid','Toll payers','Names'),T('hold','Bite hold','One subject'),C('big','Grande active'),C('spent','Form spent'),C('shed','Shed spent')],p=>meter('Vessels',p.n,pb)+row('Held',p.hold||'None'),{
'Short coil':p=>!p.n||p.n>pb?'Check remaining water.':post(p,2,{n:p.n-1},'One vessel spent before rolling.'),
'Refill one':p=>p.n>=pb?'At capacity.':log({n:p.n+1},'Action at a real source.'),
'Successful river save':p=>choose(3)||(!p.who||has19(p.safe,p.who)?'Check name and immunity.':post(p,2,{safe:plus(p.safe,p.who)},p.who+' protected for a minute.')),
'Failed river save':p=>choose(3)||(!p.who||has19(p.safe,p.who)?'Check name and immunity.':post(p,2,{},p.who+' is pulled.')),
'New crossing':p=>choose(6)||post(p,4,{paid:''},'New claim.'),
'Toll paid':p=>choose(6)||(!p.who?'Name the traveler.':log({paid:plus(p.paid,p.who)},p.who+' pays 2d8.')),
'Transform':p=>choose(18)||(p.spent?'Spent today.':post(p,10,{big:true,spent:true},'One minute.')),
'Bite hit':p=>!p.big||!p.who||lv<18?'Check form and target.':log({hold:p.who},'One grapple.'),
'Shed':p=>choose(20)||(p.shed?'Already shed.':post(p,5,{shed:true},'Escape if eligible.')),
'Long rest':p=>log({cash:cap,hold:'',big:false,spent:false,shed:false,paid:'',safe:''},'Record newly prepared water separately.')
});
}
if(current==='hotu-matu-a'){
const k="hotu-matu-a";
calc(k,[S('effect','Control',['The Word','Fleet','Anchorage','Shore Holds','Domain speed']),N('save','Pilot or target WIS bonus',4,-5,30),N('speed','Speed',30,0,999),C('boost','Start Witness too'),C('inside','Already inside own standing Domain')],p=>{
 let i=p.effect,z=choose(Math.max([1,3,11,18,18][i],p.boost&&i!==4?6:1,p.inside&&i!==4?18:1));if(z)return warn(z);if(i===4)return law()?metrics(['Speed',Math.floor(p.speed/2)+' ft'],['Dash','Denied']):lawNote19();
 if(p.inside&&!ordinary())return warn('Domain collapsed.');if(p.inside&&i===2)return warn('Anchorage and Domain both take Focus.');
 let v=p.inside?ddc:dc,u=d20(v,p.save),w=d20(v+2,p.save)**2;
 return view([2,4,8,10][i]+5*p.boost,metrics(['DC',v+2*p.boost],['Save succeeds',fmt(100*(p.boost?w:u))+'%'],['Speed on fail',i===1?Math.floor(p.speed/2):0])+bar('Chance to resist (%)',['Plain','L6 boost'],[u*100,w*100])+facet('Witness requires a separate action and no other advantage on the saving throw.'))
},['a good pilot',6,{effect:0,save:4,boost:true},4],p=>({boost:p.effect!==4,inside:p.effect!==4,save:p.effect!==4}));
ledger(k,'Mark a real stationary point and a traveler. Once a hull moves the bearing is lost. Guiding a crossing uses the same reaction as refusing a shove.',[balance(25),T('anchor','Fixed point','Cliff stone'),who('Runner'),N('ft','Distance to traveler',60,0,999),N('gap','Required landing distance',15,1,999),C('used','Star-Path spent'),C('watch','Witness active'),C('shore','Shore spent'),C('cap','Great mooring spent'),T('boats','Headings and expiry','Cutter · north')],p=>row('Star-Path',p.used?'Spent':lv<3?'Locked':'Available')+row('Word DC',dc+2*Number(p.watch&&lv>=6))+row('Bearing',p.anchor||'None'),{
'Guide across':p=>star(p,true),'Negate forced move':p=>star(p,false),
'Lose bearing':p=>log({anchor:''},'Anchor moved.'),
'Witness':p=>choose(6)||post(p,5,{watch:true},'One minute.'),
'Word':p=>post(p,2,{},'One WIS save.'),
'Shore':p=>choose(18)||(p.shore?'Already used.':post(p,10,{shore:true},'One minute.')),
'Great mooring':p=>choose(20)||(p.cap?'Spent.':log({cap:true},'Each pilot may turn away.')),
'Next round':p=>log({used:false},'Check reaction availability.'),
'Long rest':p=>log({cash:cap,watch:false,used:false,cap:false,anchor:'',shore:false},'Uses restored.')
});
function star(p,cross){return choose(3)||(p.used||!p.who||p.ft>120||cross&&(!p.anchor||p.gap>15)?'Check reaction, traveler, bearing and distance.':post(p,2,{used:true},p.who+(cross?' crosses.':' holds.')))}
}
if(current==='roy-mata'){
const k="roy-mata";
const size=()=>Math.min(6,pb),wall=(n,s,c)=>Math.min(s?8:6,(c?6:Math.min(6,n))*(s?2:1));
calc(k,[S('mode','Question',['Armor and Answers','Second Burial','Retoka count']),N('n','Standing including temporary',2,0,12),N('ac','Unmodified AC',15,1,50),C('s','Spoken interval'),C('max','Island active'),C('c','Three Hundred active'),C('wit','Witnessed',true),C('wound','Actual wound'),N('hit','Ally damage',27,0,9999),N('roll','Total on 3d10',17,3,30)],p=>{
 if(p.mode===2)return law()?metrics(['Per hostile',dmg(2+dice,8)],['Drum bill',dmg(2,8)]):lawNote19();
 let z=choose(p.c?20:p.max?18:p.mode===1?3:1);if(z)return warn(z);if(p.n>(p.max?12:size()))return warn('Too many guests for this profile.');
 if(p.mode===1)return !p.n?warn('Need a guest.'):view(3,metrics(['You',Math.min(p.hit,p.roll)],['Ally',lower(p.hit-p.roll)]));
 let a=p.c?4:Math.min(p.n,2),b=wall(p.n,p.s,p.c);
 return metrics(['AC',p.ac+b],['After dismissal',p.n?p.ac+wall(p.n-1,p.s,p.c):'—'],['Hits available',lv<3?0:a],['Personal rider',p.wit?pb*(p.c&&p.wound?2:1):0])+(lv>=3&&a?view(p.max?0:2,box('All hits · '+fmt((4.5+m+pb*p.wit)*a)+' mean','Price for Answers only. A spoken interval can carry over.')):'')
},['one missing chair',3,{s:true,n:2,ac:15},3],p=>({n:p.mode!==2,ac:!p.mode,s:!p.mode,max:p.mode!==2,c:!p.mode,wit:!p.mode,wound:!p.mode&&p.wit&&p.c,hit:p.mode===1,roll:p.mode===1}));
ledger(k,'Enter the current ordinary roster count or use Dawn. Keep one named duty beside the standing guest. Pay an account once. Mark a genuine wound separately from a gift or count.',[balance(30),N('n','Ordinary standing',2,0,6),N('extra','Temporary standing',0,0,12),T('guest','Guest and duty','Tavoa · door'),C('active','Island active'),C('used','Island used today'),who('Enemy'),T('marked','Witnessed','Names'),T('wound','Actual wound','Names')],p=>meter('Guests',p.n+p.extra,p.active?12:size())+row('Normal / spoken',wall(p.n+p.extra,false,false)+' / '+wall(p.n+p.extra,true,false))+row('Accounts',p.marked||'None'),{
'Speak':p=>!p.guest||!(p.n+p.extra)?'Seat one named guest.':post(p,1,{},p.guest+' · spoken.'),
'Dismiss ordinary':p=>!p.n?'None standing.':log({n:p.n-1},'Lose one standing name. Clear its duty if seated.'),
'Dismiss temporary':p=>!p.extra?'None temporary.':log({extra:p.extra-1},'Spend a temporary seat.'),
'Mark wound':p=>mark(p,true),'Mark gift or count':p=>choose(11)||mark(p,false),
'Settle':p=>!has19(p.marked,p.who)?'No open account.':log({marked:rm(p.marked,p.who),wound:rm(p.wound,p.who)},p.who+' pays 2d8.'),
'Island rises':p=>choose(18)||(p.used?'Already used.':post(p,10,{n:size(),extra:12-size(),active:true,used:true},'Twelve standing.')),
'Island ends':p=>log({active:false,extra:0},'Temporary seats leave.'),
'End encounter':p=>log({guest:'',marked:'',wound:''},'Keep dismissals.'),
'Dawn':p=>log({n:size(),extra:0,active:false,guest:''},'Roster restored.'),
'Long rest':p=>log({cash:cap,used:false,extra:0,active:false},'Check whether dawn also passed.')
});
function mark(p,h){return !p.who?'Name a creature.':log({marked:plus(p.marked,p.who),wound:h?plus(p.wound,p.who):p.wound},p.who+' is Witnessed.')}
}
if(current==='jiang-wei'){
const k="jiang-wei";
const max=()=>2*pb,force=n=>n*(lv>=18?2:1),inherit=(n,h,first=true)=>first&&h?force(n)+(h-1)*Math.min(pb,force(n)):h*Math.min(pb,force(n));
calc(k,[N('n','Expeditions before action',4,0,12),S('move','Action',['Attack','Tenth Expedition','An off-turn hit','Domain pulse']),N('a','Base attacks from class',3,1,10),N('hits','Polearm hits',3,0,11),N('die','Spear die',8,4,12),C('spent','Already used full hit this turn'),C('life','Last stand active'),N('age','Completed rounds',0,0,20)],p=>{
 if(p.move===3)return law()?metrics(['One start',dmg(2+Math.min(5,p.age)+dice,8)],['Next count gain',3]):lawNote19();
 let u=p.move===1,f=p.move===2,z=choose(p.life?20:u?11:1),n=u||p.life?max():p.n,h=p.hits,a=u?3:f?1:p.a+Number(lv>=3&&n>=5);if(z)return warn(z);if(n>max()||h>a)return warn('Check count, class attacks and hits.','Count cap '+max()+' · available attacks '+a+'.');
 let raw=force(n)*h,now=inherit(n,h,!p.spent&&!f),base=((p.die+1)/2+m+22.5*u+9*p.life)*h;
 return view(u&&!p.life?10:0,metrics(['Count',n],['Attacks',a],['Natural crit',n>=3&&lv>=3?'19–20':'20'],['Mean on hits',fmt(base+now)],['Temp on down',lv>=11?2*n:0])+bar('Inherited force alone',['Printed','Draft'],[raw,now]))
},['the last six',20,{a:5,n:12,hits:6,life:true}],p=>({n:p.move!==3&&!p.life&&!p.move||p.move===2&&!p.life,a:!p.move,hits:p.move!==3,die:p.move!==3,age:p.move===3,spent:p.move<2,life:p.move!==3}));
ledger(k,'Advance at the start of each real turn. Enter a failed route between attempts. Use the minute counter only when a full round passes. Keep the route across reset and do not erase the daily catch until a long rest.',[balance(51),N('n','Expeditions',0,0,12),C('domain','Standing expansion'),C('half','Half HP trigger spent'),C('max','Tenth used this combat'),T('route','Objective and prior route','Gate · gap by old pillar'),C('used','Route claimed this combat'),C('stand','Last stand used today'),N('left','Last stand rounds left',0,0,10),C('healed','Reached positive HP once')],p=>meter('Expeditions',p.n,max())+row('Opening / later',force(p.n)+' / '+Math.min(force(p.n),pb))+row('Critical',lv>=3&&p.n>=3?'19–20':'20')+row('Momentum attack',lv>=3&&p.n>=5?'Ready':'No')+row('Last stand',p.left?p.left+' rounds · '+(p.healed?'healing recorded':'needs healing'):'Inactive'),{
'Turn start':p=>log({n:p.left?max():Math.min(max(),p.n+(lv>=11?2:1)+Number(p.domain&&ordinary()))},'Start gain.'),
'Half HP':p=>choose(6)||(p.half?'Already used.':log({half:true,n:Math.min(max(),p.n+2)},'Defiance.')),
'March':p=>spend(p,1),'Loan':p=>choose(11)||spend(p,2),
'Use failed route':p=>!p.route||p.used?'No remaining route.':log({route:'',used:true},p.route+' · guide two.'),
'Raise standard':p=>post(p,p.left?0:2,{},'Raised.'),
'Ninth Camp':p=>choose(6)||(p.domain?'End expansion first.':post(p,p.left?0:5,{},'Focus on Camp.')),
'Tenth':p=>choose(11)||(p.max?'Already used this encounter.':post(p,p.left?0:10,{max:true,n:max()},'Three attacks.')),
'Last stand':p=>choose(20)||(p.stand?'Already spent.':log({n:max(),stand:true,left:10,healed:false},'At 0 HP.')),
'Record healing':p=>!p.left?'No active last stand.':log({healed:true},'Reached positive HP.'),
'Round passes':p=>!p.left?'No active minute.':log({left:p.left-1},p.left===1?p.healed?'Check current HP and resume ordinary rules.':'Death without healing.':'One round passed.'),
'New encounter':p=>p.left?'Resolve the remaining minute.':log({n:0,domain:false,half:false,max:false,used:false},'New engagement.'),
'Long rest':p=>p.left?'Resolve the remaining minute.':log({cash:cap,stand:false,healed:false,n:0,domain:false,half:false,max:false,used:false},'Rested.')
});
function spend(p,z){return p.n<z?'Insufficient Expeditions.':log({n:p.left?max():p.n-z},'Spent '+z+'.')}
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
