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
 add('Save record',()=>download('Ritual-19-'+id+'.txt',$(id).querySelector('h2').textContent+' · '+$('statbrief').textContent+'\n'+defs.map(([k,n,t,v,a])=>n+' · '+(t==='s'?a[read()[k]]:read()[k])).join('\n')+'\n'+result.innerText+'\n\n'+history.map(e=>e.text).join('\n')));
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
const visibility19={
 e164:p=>({speed:p.event!==3,mode:p.event!==3,fail:p.event<2||p.event===2&&p.guard,guard:p.event===2,dive:p.event===1&&lv>=6,brace:lv>=11&&p.event!==3}),
 e165:p=>({max:lv>=18,more:p.fin===2,down:p.fin===2,run:p.fin!==1,lane:p.fin!==1}),
 e182:p=>({method:p.aim===1,base:p.aim!==2&&(!(p.aim===4||p.aim===0)||p.kind!==4),goal:p.aim!==2&&(!(p.aim===4||p.aim===0)||p.kind<3),great:p.kind===0&&lv>=11&&p.aim===0,legal:p.aim===3||p.aim===2&&lv>=18}),
 e183:p=>({low:lv>=11,touch:p.old!==0&&p.old!==p.now+1}),
 e188:p=>({near:p.act===4,guard:p.act===4,tele:p.act===2,fail:p.act!==4||p.guard,open:p.act===3,actual:p.act===3,spent:p.act!==3,give:p.act!==3&&p.x===2&&!p.spent}),
 e189:p=>({catch:p.mask!==0,physical:p.next===1||p.form,first:p.next===1||p.form,run:p.next===0||p.form}),
 e191:p=>({other:p.form||p.mode===2,extra:p.third,wis:p.cry}),
 e196:p=>({again:p.house,see:!p.house||!liveLaw19(),family:!p.house||!liveLaw19(),range:!p.house||!liveLaw19(),fear:p.house&&p.hear}),
 e201:p=>({blood:p.face===6,before:lv>=18,near:lv>=18,after:lv>=18,done:lv>=18,guard:lv>=18,pass:lv>=18&&p.guard}),
 e246:p=>({used:p.which===0,free:p.which===0&&p.act===1,reply:p.which===0,hp:[1,3].includes(p.which),perf:p.which===2,waive:p.which===1&&p.act===1,extra:p.which===1&&p.act===1,quiet:p.which!==2,act:p.which!==2}),
 e248:p=>({hit:!p.art,x:!p.art,melee:!p.art,can:!!p.foe||p.palace,foe:!!p.foe||p.palace}),
 e250:p=>({orbs:p.art===5,edge:p.art===7,tier:p.art===7,out:p.out||p.art===0||p.art===5,free:p.out&&p.stage>0}),
 e251:p=>({in:!p.which,leg:!p.which,angle:!p.which,block:!p.which,arc:!p.which&&p.hit,hit:!p.which,storm:p.which<2,extra:p.which===2,attacks:p.which===3}),
 e255:p=>({x:!p.heart,hit:p.loan,roll:p.loan,miss:(p.heart||p.x>=2)&&lv>=6,nat:(p.heart||p.x>=2)&&lv>=6}),
 e257:p=>({what:p.step<2,you:!p.what&&p.step<2,they:!p.what&&p.step<2,cha:!p.what&&p.step<2,wis:!p.what&&p.step<2,dice:p.what===1&&p.step<2,one:p.what===1&&p.step<2,two:p.what===1&&p.step<2,able:p.step<2,benefit:p.step<2&&p.what===3,roll:p.step!==2,own:p.step===1,price:p.step===2,hp:p.step===3}),
 e259:p=>({amt:[4,7].includes(p.act),n:p.act===2,taken:[0,3].includes(p.act)}),
 e260:p=>({source:p.act<2,type:p.act<2,prior:p.act<2,old:p.act<2,amount:p.act<2,other:p.act<2,extra:p.act===2,coat:p.act===1||p.act===4,base:p.act===4}),
 e263:p=>({hp:!p.act,used:!p.act,bank:!p.act,veto:!p.act,n:p.act===1||p.act===2,split:p.act===1,coil:p.act===1,chance:p.act===1,pool:p.act===2,roll:p.act===3,foes:p.act===3}),
 e266:p=>({sub:p.act===0||p.sub>0,acc:p.act===0,miss:p.act===0,max:p.act===3||p.act===4,boost:p.act===3||p.act===4,real:p.hall&&p.act!==5}),
 e267:p=>({mad:p.act<2,cor:p.act===2,gain:p.act!==3&&!p.pass,pass:p.act!==3,nat:!p.act&&!p.pass,count:p.act===3,sick:p.act===3})
};
function labels19(key,p){
 for(let [field,visible] of Object.entries(visibility19[key]?.(p)||{})){
 let ctl=$(key+'-'+field);if(ctl)ctl.parentNode.hidden=!visible;
 }
}
if(current==='e164'){
 const key='e164',mode=['Sulfur','Crimson','Gravitic','Static'],limit=()=>lv>=11?5:4;
 const exp=(x,pulse=false,descent=false)=>x+(pulse&&((lv>=11&&x>=4)||(lv>=6&&descent))?2:1);
 const effects=(v,brace,spd)=>metrics(['Speed',v===5&&brace?0:Math.max(0,spd-(v?10:0))+' ft'],['Reaction',v>=3&&!(v===5&&brace)?'Barred':'Available if held'],['Perception / Focus',v>=2?'−1d4':'Normal'],['Poison step',v>=4?'Active':'Off']);
 calc19(key,[N('x','Exposure before',2,0,5),N('speed','Normal speed',30,0,300),S('mode','Sign',mode),S('event','Event',['Entry or turn start','Pulse','Domain count','Round outside']),C('fail','Failed save',true),C('guard','Protected at count'),C('dive','Red Star Descent feat and legal dive'),C('brace','Brace at next eligible start')],p=>{
 if(p.event===1&&lv<3)return lock(3,'Pulse');if(p.event===2&&lv<18)return lock(18,'Hill');if(p.x>limit())return warn('Exposure cap '+limit());
 if(p.event===2&&!liveLaw19())return lawNote19();
 let hit=p.event===2?(!p.guard||p.fail):p.fail,raw=p.event===3?Math.max(0,p.x-1):hit?exp(p.x,p.event===1,p.dive):p.x,x=Math.min(limit(),raw);
 return outcome19(p.event===1?3:0,gauge19('Exposure',x,limit())+(p.event===3?box('Outside the Veil','Mode and step penalties are inactive outside.'):effects(x,p.brace,p.speed)+box(mode[p.mode],[x>=2?'Half healing, round down.':'Healing unaffected.',x>=2?'Heavily obscured from beyond 10 ft.':'Light obscurement.','+5 ft cost per voluntary 5 ft closer.',x>=2?'CE sensing to 15 ft. Reaction attacks −1d4.':'Metal hums.'][p.mode]))+(p.event===1&&hit?box('Pulse poison through next end',raw>limit()&&lv>=11?'Overflow. Slide 5 ft on supported ground.':'Separate poison duration.'):p.event===2&&hit?box('Poison until next count'):''))
 },['overflow',11,{x:4,event:1,brace:true}]);
 sheet19(key,'Track one hostile. Record one ordinary failure per turn. A paid Pulse can still affect it on that turn. Use the next-turn control at each new turn.',[who(),balance(),N('x','Exposure',0,0,5),C('used','Entry checked this turn'),C('dive','Descent applies'),C('hold','Brace chosen at 5')],p=>gauge19(name19(p.who),p.x,limit())+effects(p.x,p.hold,30),{
 'Entry fails':p=>p.used?'Entry already checked this turn.':[{x:Math.min(p.x+1,limit()),used:true},'One entry failure.'],
 'Pulse fails':p=>expired(p,3)||noPay(p.cash,3)||[{cash:p.cash-3,x:Math.min(limit(),exp(p.x,true,p.dive))},'Pulse poison.'+(lv>=11&&exp(p.x,true,p.dive)>5?' Slide 5 ft.':'')],
 'Next turn':p=>[{used:false,hold:false},'Reset ordinary check. Select Brace again at the appropriate start.'],
 'Round outside':p=>[{x:Math.max(0,p.x-1),hold:false,used:false},'Full round outside.'],
 'Rest':p=>[{x:0,used:false,hold:false},'Exposure cleared.']
 })
}
if(current==='e165'){
 const k='e165',limit=p=>lv>=18&&p.max?12:lv>=11?2*pb:pb+(lv>=6?2:0),choices=['Hoofbeat','Horn Toss','Dive Rake'],isMax=C('max','Maximum is active'),x=N('x','Pursuit',0,0,12);
 const cost=p=>1+(p.fin===2?p.more:0);
 const check=p=>p.fin===2&&lv<6?'Dive Rake requires level 6.':p.fin===0&&p.run<20&&!(p.lane&&p.run>=10)?'Approach 20 ft or cross a legal lane for at least 10 ft.':p.fin===2&&p.down<20&&!(p.lane&&p.run>=10)?'Descend 20 ft or cross the legal lane.':'';
 const inputs=[S('fin','Finisher',choices),N('run','Approach in ft',20,0,500),N('down','Descent in ft',0,0,500),N('more','Extra Rake foes',0,0,2),C('lane','Live straight lane, same endpoint and target')];
 calc19(k,[x,isMax,...inputs,N('events','Distinct earned points',1,0,15),C('stop','Moved under 10 ft by turn end')],p=>{
 let cap=limit(p),bank=Math.min(cap,p.x+p.events),left=bank-cost(p),why=check(p);
 if(p.x>cap)return warn('Pursuit cap '+cap);if(why||left<0)return warn(why||'Short by '+(-left)+' Pursuit','Earn before spending. A lane grants no Pursuit.');
 return outcome19(1,metrics(['Before spend',bank],['Cost',cost(p)],['After hit',left],['End of turn',p.stop?0:left])+box(choices[p.fin],['Push 10 ft, STR or prone.','STR or launch 10 ft.','STR for '+(p.more+1)+' targets. One pass.'][p.fin]+(lv>=11?' A first spend this turn permits 10 ft of safe movement.':'')))
 },['a planted boss',6,{x:3,run:10,lane:true,fin:2,more:2,events:0}]);
 const triggers=['Move 20 ft and hit','Descend 10 ft','Leap a gap','Pass a hostile','Take Dash','Near Miss feat'];
 sheet19(k,'A path can pay for only one condition. Use New path after a stop or intervening action. Take Dash and the Near Miss feat have separate triggers. Declare a finisher after earnings.',[balance(),x,isMax,...inputs,S('trigger','Earned condition',triggers),T('earned','Conditions earned this turn','Separate with semicolons'),C('path','Path already paid'),C('near','Near Miss used this round'),C('left','Reach award used'),C('dis','Disengage award used'),C('quarry','Quarry award used'),N('moved','Own travel this turn',20,0,500)],p=>gauge19('Pursuit',p.x,limit(p))+box('At turn end',p.moved<10?'Clear all Pursuit.':'Keep unspent points.'),{
 'Earn one':p=>{let condition=triggers[p.trigger],move=p.trigger<4;if(move&&p.path)return 'That continuous movement already paid.';if(has19(p.earned,condition)||p.trigger===5&&p.near)return 'That condition has already paid.';return [{x:Math.min(limit(p),p.x+1),earned:set19(p.earned,condition),path:p.trigger===4?false:p.path||move,near:p.near||p.trigger===5},condition+(p.x>=limit(p)?' · at cap.':' · +1.')]},
 'New path':p=>[{path:false},'New movement after a stop or action.'],
 ...Object.fromEntries([['left','Leaves reach',1],['dis','Disengages',1],['quarry','Quarry flees',2]].map(([a,b,n])=>[b,p=>p[a]?'Already earned this round.':a==='quarry'&&lv<3?'Requires a marked target at level 3.':[{x:Math.min(limit(p),p.x+n),[a]:true},b+' · up to '+n+' earned.']])),
 'Spend on hit':p=>check(p)||noPay(p.cash,1)||(p.x<cost(p)?'Insufficient Pursuit.':[{x:p.x-cost(p),cash:p.cash-1,lane:false},choices[p.fin]+' · '+cost(p)+' Pursuit, 1 CE.']),
 'End turn':p=>[{x:p.moved<10?0:p.x,lane:false,moved:0,earned:'',path:false},'Turn ends. Record a newly established lane if still active.'],
 'New round':p=>[{left:false,quarry:false,dis:false,near:false},'Round awards ready.'],
 'Start turn':p=>[{x:lv>=18&&p.max?Math.max(p.x,3):p.x,moved:0,earned:'',path:false},'Set the Maximum floor only if active.']
 })
}
if(current==='e182'){
const k='e182',types=['Strike','Resolve','Skill','Mercy','Journey'],capF=()=>Math.max(1,pb+(lv>=11?m:0)),fl=types.map((t,i)=>N('f'+i,t,0,0,30)),count=p=>fl.reduce((s,f)=>s+p[f[0]],0);
const choose=S('kind','Feather',types),used=p=>p['f'+p.kind];
calc19(k,[choose,S('aim','Use',['Matching event','Repeat another method','Healing Plumage','Ancient Counsel','Nest count']),T('method','Reproducible action','Brace the wrist on the rail'),N('base','Roll total or healing',12,-30,999),N('goal','DC or AC',16,0,999),C('great','Great Strike recorded'),C('legal','Second type for Counsel or first free Plumage in Nest')],p=>{
 let d=metrics(['Ordinary cap',capF()],['Record','1 CE + reaction']);
 if(p.aim===2){if(lv<3)return lock(3,'Plumage');return d+outcome19(lv>=18&&liveLaw19()&&p.legal?0:2,box(Math.max(0,(lv>=6?12:8)+m)+' HP restored',p.kind===3?'Consume Mercy and end frightened or poisoned.':'Action and one Feather.'))}
 if(p.aim===1&&!p.method.trim())return d+warn('Name a method the new actor can reproduce before rolling.');
 if(p.aim===3&&(lv<11||!p.legal))return d+warn('Counsel needs level 11 and two different types. Enter the new roll.');
 if(p.aim===4&&(lv<18||!liveLaw19()))return d+warn('Requires a live Nest count at 18.');
 let cat=p.aim===0||p.aim===4,v=pb*(p.aim===0&&p.kind===0&&lv>=11&&p.great?2:1);
 if(cat&&p.kind===4)return d+box(p.aim===4?pb+' ft from the Nest':'10 ft without provoking');
 if(cat&&p.kind===3)return d+box((p.base+(p.aim===4?pb:2*pb))+' total healing','Clamp to missing HP. No temporary HP.');
 return d+box((p.base+v)+' against '+p.goal,(p.base+v>=p.goal?'Meets the number. '+(p.aim===4?'Nest bonus only.':'If successful gain '+pb+' temporary HP.'):'Below the number.')+' Natural face still applies.'+(p.aim===1?' Method · '+safe(p.method):''))
},['a rescued method',6,{aim:1,kind:4,method:'Plant a staff on the low side',base:13,goal:16},4]);
sheet19(k,'Enter a method and source for each record. The log keeps the words. Store stock by type. Add a Great marker only for a natural 20 Strike.',[balance(),...fl,choose,S('other','Second type for Counsel',types,1),T('method','Who and how','Scout · checked the reflection'),C('great','One stored Strike is Great'),C('reaction','Reaction spent'),C('counsel','Counsel spent')],p=>gauge19('Ordinary Feathers',count(p),capF())+box(types[p.kind]+' · '+used(p)+' available',safe(p.method)),{
 'Record':p=>p.reaction?'Reaction already spent.':count(p)>=capF()?'Discard a Feather first.':noPay(p.cash,1)||[{cash:p.cash-1,['f'+p.kind]:used(p)+1,reaction:true},types[p.kind]+' · '+p.method],
 'Lend':p=>p.reaction?'Reaction already spent.':!used(p)?'None of that type.':[{['f'+p.kind]:used(p)-1,reaction:true,great:p.great&&(p.kind!==0||p.f0>1)},'Lent '+types[p.kind]+' · '+p.method],
 'Plumage':p=>expired(p,3)||noPay(p.cash,2)||(!used(p)?'Spend one stored Feather.':[{cash:p.cash-2,['f'+p.kind]:used(p)-1,great:p.great&&(p.kind!==0||p.f0>1)},'Plumage · '+Math.max(0,(lv>=6?12:8)+m)+' HP.']),
 'Counsel':p=>expired(p,11)||(p.counsel||p.reaction||p.kind===p.other||!used(p)||!p['f'+p.other]?'Need readiness, reaction and two held types.':[{counsel:true,reaction:true,['f'+p.kind]:used(p)-1,['f'+p.other]:p['f'+p.other]-1,great:p.great&&(p.f0>1||p.kind*p.other!==0)},'Reroll +'+pb+'.']),
 'Discard':p=>!used(p)?'No matching Feather.':[{['f'+p.kind]:used(p)-1,great:p.great&&(p.kind!==0||p.f0>1)},'Discarded '+types[p.kind]+'.'],
 'Turn start':p=>[{reaction:false},'Reaction ready.'],
 'Short rest':p=>[{reaction:false,counsel:false},'Counsel ready.'],
 'Long rest':p=>[{reaction:false,counsel:false,great:false,...Object.fromEntries(fl.map(([i])=>[i,0]))},'Cleared ordinary stock.']
})
}
if(current==='e183'){
const k='e183',storm=['Fire','Lightning','Thunder','Poison'],rem=['Embers','Glass','Slab','Cloud'];
const defs=[N('x','Cataclysm',1,0,8),S('old','Previous primary',['First release',...storm]),S('now','Next storm',storm,1),C('layer','Buy a second type'),N('r','Different riders',0,0,3),C('hurt','Damaged a hostile',true),C('used','Income already earned this round'),C('low','Below half HP'),C('touch','Different Storm covers the unspent remnant beside a failed target')];
const run=(p,curr)=>{let c=pb+(lv>=11&&p.low?2:0),cost=p.r+Number(p.layer),diff=p.old&&p.old!==p.now+1,n=2+steps(lv,5,11,17)+Number(p.layer),gain=diff&&p.hurt&&!p.used&&p.x-cost<c?1:0,effect=p.touch&&diff?['Reveal until next start','No opportunity attacks','Slide 5 ft',p.now===1?'1d8 fire to one':'Obscure the next square'][p.old-1]:'No remnant spent';
return {c,cost,n,gain,after:p.x-cost+gain,effect,error:noPay(curr,1)||(p.x>c?'Lower stock to cap '+c+'.':p.r&&lv<6?'Tempest riders require level 6.':p.x<cost?'Pay '+cost+' before income.':'')}};
calc19(k,defs,p=>{let a=run(p,ce);return a.error?warn(a.error):pay(1)+metrics(['Failed save',dmg(a.n,8)],['Spent',a.cost],['Earned',a.gain],['After',a.after+' / '+a.c])+box(a.effect,'Leave '+rem[p.now]+'. '+(lv>=3?'With limbs flight needs '+Math.ceil(a.c/2)+' now.':''))},['the gas flash',6,{old:4,now:1,x:2,r:1,layer:true,touch:true}]);
sheet19(k,'Each release replaces the previous primary. Record real hostile damage. Spending checks the flight threshold before the new point is earned.',[balance(),...defs.map(f=>f[0]==='x'?N('x','Cataclysm',0,0,8):f),T('square','Remnant square','D4'),T('siege','Used Siege types','Fire; Poison')],p=>{let a=run(p,p.cash);return gauge19('Cataclysm',p.x,a.c)+(a.error?warn(a.error):box('After Storm · '+a.after,a.effect))},{
 'Release Storm':p=>{let a=run(p,p.cash);return a.error||[{x:a.after,cash:p.cash-1,old:p.now+1,used:p.used||!!a.gain,touch:false},storm[p.now]+' · '+a.effect+'. '+rem[p.now]+' at '+p.square+'.']},
 'Record Siege count':p=>{if(lv<18||has19(p.siege,storm[p.now])||list19(p.siege).length>=3)return 'At 18 use three different paid Siege events.';let a=run({...p,layer:false,r:0},1);return a.error||[{x:a.after,old:p.now+1,siege:set19(p.siege,storm[p.now]),used:p.used||!!a.gain,touch:false},'Siege · '+storm[p.now]+' 4d8. No riders.']},
 'Next round':p=>[{used:false},'Income window reopened.'],
 'End encounter':p=>[{x:0,old:0,used:false,siege:'',touch:false},'Sequence cleared.']
})
}
if(current==='e188'){
const k='e188',frost=N('x','Frost',2,0,3),mem=C('spent','Memory already traded'),choice=C('give','Accept if offered'),event=S('act','Cause',['Breath','Snowfield end','Rime Needle','Warmth','Village count']),hot=C('near','Within 5 ft of heat, shelter or another'),outline=[frost,mem,choice,event,hot,C('tele','Pay for a legal snow teleport first'),C('fail','Failed save or hit',true),C('guard','Protected from the count'),C('open','Natural reset opening still live'),C('immune','Cold immunity'),N('actual','HP actually removed',11,0,999)];
function run(p,curr){
 let lvl=[1,3,6,11,18][p.act],cost=[1,0,1,3,0][p.act]+(p.tele&&p.act===2?1:0),count=p.act===4,success=p.fail||(count&&!p.guard),damage=[2+steps(lv,5,11,17),0,3+steps(lv,11,17),4,0][p.act];
 let error=expired(p,lvl)||noPay(curr,cost)||(count&&!liveLaw19()?'Requires an uncontested count.':p.act===3&&p.x!==3&&!p.open?'Needs a bind or a natural reset opening.':'');
 let gain=!p.immune&&success&&p.x<3&&p.act!==3&&(p.act!==2||p.tele)&&!(count&&p.near),deal=gain&&p.x===2&&p.give&&!p.spent,x=deal?1:p.x+Number(gain);
 return {x,deal,cost,error,damage,gain,heal:p.act===3&&success&&!p.immune?Math.floor(p.actual/2):0};
}
function state(x,trade=false){return gauge19('Frost',x,3)+box(['Unmarked','Half speed','Half speed · no reactions','Frostbound · speed 0 · no reactions'][x],trade?'Move 10 ft now. No reaction or new temporary HP through next end.':x===3?'Reset to 1 at the natural end. No extension.':'')}
calc19(k,outline,p=>{let a=run(p,ce);return a.error?warn(a.error):pay(a.cost)+state(a.x,a.deal)+(a.damage?box('Cold · '+(p.immune||(!p.fail&&p.act!==0)?'0':dmg(a.damage,8)+(!p.fail?' before halving':'')),p.act===3?'Heal '+a.heal+' HP from actual loss.':p.act===2&&p.tele?'Roll with advantage.':''):'')+(p.act===4&&p.near?box('Sheltered · no count mark'):p.act===1?box('Requires an active 2 CE Snowfield.'): '')},['the bargain',3,{give:true}]);
sheet19(k,'Record a single host. Use Natural reset at the end of a full bind. Only a natural reset opens the short healing window. Close it when your next turn ends.',[who(),balance(),...outline,C('price','Bargain penalty running'),T('memory','Memory token','Blue mittens')],p=>state(p.x,p.price)+line19('Bargain',p.spent?'Spent':'Available'),{
 'Resolve event':p=>{let a=run(p,p.cash);return a.error||[{x:a.x,cash:p.cash-a.cost,price:p.price||a.deal,spent:p.spent||a.deal,open:p.act===3?false:p.open},name19(p.who)+' · '+event[4][p.act]+' → '+a.x+(a.deal?' · gave '+(p.memory||'token'):a.heal?' · heal '+a.heal:'')]},
 'Natural reset':p=>p.x!==3?'Only a completed bind resets this way.':[{x:1,open:true},'Frostbound ends. Healing window open.'],
 'Heat thaw':p=>p.x===3?'Resolve a natural bind first.':[{x:Math.max(0,p.x-1)},'Full turn beside heat without a new mark.'],
 'End price':p=>[{price:false},'Reactions and temporary HP available if otherwise allowed.'],
 'Close opening':p=>[{open:false},'Healing window closed.'],
 'Minute clear':p=>[{x:0,open:false},'Frost cleared. Encounter choice preserved.']
})
}
if(current==='e189'){
const k='e189',masks=['Bare','Red','Blue','Black'],mask=S('mask','Current face',masks,1),next=S('next','New face',masks.slice(1),1),form=C('form','Ō-Oni active'),fund=N('rev','Revel',0,0,6),choice=C('token','Use a Revel switch');
const act=(p,curr)=>{let cost=p.token?0:1;return {cost,error:(p.mask===p.next+1?'Choose a different face.':p.rev>pb?'Revel above PB cap.':p.form&&lv<18?'Ō-Oni requires level 18.':p.token&&(!p.mask||!p.rev||lv<6||p.free)?'Need a mask, level 6, one Revel and an unused switch.':noPay(curr,cost))}};
calc19(k,[mask,next,form,fund,choice,C('catch','Visible volunteer within 15 ft spends reaction',true),N('physical','Physical packet',16),C('first','First physical packet this round',true),C('run','Moved 10 ft toward foe before first hit',true)],p=>{
 let a=act(p,ce);if(a.error)return warn(a.error);let n=p.next+1,blue=p.first&&(p.form||n===2)?pb*(p.form&&n===2?2:1):0,red=p.run&&(p.form||n===1)?(p.form&&n===1?2:1):0;
 return pay(a.cost)+metrics(['Now',masks[n]],['Revel left',p.rev-Number(p.token)],['Physical left',Math.max(0,p.physical-blue)],['Red hit',red?'+'+red+'d8':'—'])+box('Outgoing '+masks[p.mask],!p.catch||!p.mask?'No catch.':['','STR or shove 5 ft.','Move 5 ft, shield a neighbor for '+pb+'.','WIS or deny opportunity attacks.'][p.mask])+box('Black save',p.form&&n===3?'Disadvantage':p.form||n===3?'Normal WIS':'No Black effect')
},['a tossed face',6,{mask:2,next:0,rev:1,token:true}]);
sheet19(k,'Use the New turn button for once-per-turn allowances. A restoration requires an actual gain and change in the same round. Mark the original anchors that are blocked before restoring.',[balance(),mask,next,fund,choice,C('free','Free switch used'),C('kill','Takedown used'),C('save','Save gain used'),C('gain','Gained this round'),C('sw','Changed this round'),C('rest','Restored this round'),C('up','Parade active'),N('live','Live shadows',0,0,3),N('busy','Blocked missing anchors',0,0,3)],p=>gauge19('Revel',p.rev,pb)+box(masks[p.mask]+' · '+p.live+' shadows',p.gain&&p.sw&&!p.rest&&p.up?'Restoration ready.':'Need fresh applause and a switch.'),{
 'Switch':p=>{let a=act(p,p.cash);return a.error||[{mask:p.next+1,sw:p.sw||!!p.mask,cash:p.cash-a.cost,free:p.free||p.token,rev:p.rev-Number(p.token)},masks[p.mask]+' → '+masks[p.next+1]+(p.mask?' · offer a catch.':' · first donning.')]},
 ...Object.fromEntries([['kill','Takedown'],['save','Hostile save']].map(([id,label])=>[label,p=>expired(p,6)||(p[id]?'Used this turn.':[{[id]:true,rev:Math.min(pb,p.rev+1),gain:p.gain||p.rev<pb},label+(p.rev===pb?' · at cap.':' · +1.')])])),
 'Parade':p=>expired(p,11)||noPay(p.cash,3)||[{up:true,live:3,busy:0,cash:p.cash-3},'Night Parade arrives.'],
 'Lose one':p=>!p.live?'No shadow.':[{live:p.live-1},'One silhouette lost.'],
 'Restore':p=>!p.up||!p.sw||!p.gain||p.rest||p.live+p.busy>=3?'Need a free missing anchor, change and gain this round.':[{live:3-p.busy,rest:true},'Open anchors restored.'],
 'New turn':p=>[{kill:false,save:false,free:false},'Turn allowances restored.'],
 'New round':p=>[{gain:false,sw:false,rest:false,kill:false,save:false,free:false},'New round and first turn.']
})
}
if(current==='e191'){
 const k='e191',names=['Monkey','Tiger','Serpent','Tanuki'],traits=['Manipulate one unattended object','Slide a hit victim 5 ft','Give one interaction +10 ft reach','Move 5 ft past one named threat'],old=S('old','Previous primary',['Opening',...names],3),next=S('next','New primary',names,1),mode=S('mode','Change at',['Turn start','Reaction','Maximum activation']),paid=C('paid','Keep full outgoing body for 1 CE'),form=C('form','Maximum already active'),third=C('third','Third body for 1 CE at start'),extra=S('other','Second in Maximum',names,0);
 let change=(p,curr)=>{
 const max=p.form||p.mode===2,diff=p.old>0&&p.old!==p.next+1,a=p.mode===1,now=p.mode===2;
 let error=(max&&lv<18?'Maximum requires level 18.':now&&p.form?'Already active.':max&&p.other===p.next?'Select distinct bodies.':a&&(lv<11||!diff||p.spent)?'Need an actual reaction change, ready at 11.':p.paid&&(!diff||max||lv<6)?'A paid overlap needs an ordinary change at 6.':p.third&&(!p.form||p.mode!==0)?'Buy a third body at a Maximum turn start only.':'');
 if(p.third&&[p.next,p.other].includes(p.extra))error='A paid third body must be different.';let cost=Number(a)+Number(p.paid)+Number(p.third)+(now?6:0);
 return {cost,diff:diff&&!now,error:error||noPay(curr,cost),trace:diff&&!a&&!now&&!p.paid&&(!max||p.old!==p.other+1&&(!p.third||p.old!==p.extra+1))?traits[p.old-1]:'None',max}
 };
 calc19(k,[old,next,mode,paid,form,extra,third,S('extra','Third active animal',names,2),C('cry','Follow with Cry on own turn',true),N('wis','Enemy WIS total',14,-10,60)],p=>{
 let a=change(p,ce);if(a.error)return warn(a.error);
 if(p.cry&&(lv<3||p.mode!==0))return warn('Cry needs level 3 and a separate action on your turn.');
 let n=2+Number(a.diff),gap=dc-p.wis;
 return outcome19(a.cost+2*Number(p.cry),metrics(['Primary',names[p.next]],['Full bodies',a.max?2+Number(p.third):1+Number(p.paid)],['Trace',a.trace])+box('Change bonus',a.diff?'Cry gains 1d8 once.':'No change bonus.')+(p.cry?box((a.max?60:30)+'-ft Cry · DC '+dc,gap>0?dmg(n,8)+' psychic, frightened'+(a.max&&gap>=5?' and stunned.':'.'):'Saved. No damage or fear.'):''))
 },['a five-point failure',18,{old:4,next:1,form:true,third:true,other:0,wis:14}]);
 sheet19(k,'Select an outgoing and incoming body. Confirm fit and declare the other bodies for a Maximum before resolving. Track the Cry bonus after a reaction through your next start.',[balance(),old,next,mode,paid,form,extra,third,C('spent','Reaction used this round'),C('bonus','Changed since previous end'),S('extra','Third animal if paid',names,2)],p=>box('Primary · '+(names[p.old-1]||'None'),p.bonus?'Enhanced Cry ready.':'No change bonus.'),{
 'Apply body':p=>{let a=change(p,p.cash),ix=p.extra;if(a.error)return a.error;if(p.third&&(ix<0||[p.next,p.other].includes(ix)))return 'Name a third distinct animal.';return [{cash:p.cash-a.cost,form:a.max,old:p.next+1,bonus:p.bonus||a.diff,spent:p.spent||p.mode===1},names[p.next]+'. Trace · '+(p.third&&ix!==p.old-1&&p.other!==p.old-1&&a.diff?traits[p.old-1]:a.trace)+'.']},
 'Night Cry':p=>expired(p,3)||noPay(p.cash,2)||[{cash:p.cash-2},(2+Number(p.bonus))+'d8, '+(p.form?60:30)+'-ft cone.'],
 'End own turn':p=>[{bonus:false,paid:false,third:false},'Overlap and trace expire.'],
 'Next round':p=>[{spent:false},'Reaction change ready.'],
 'End Maximum':p=>[{form:false,third:false},'Keep primary only.']
 })
}
if(current==='e196'){
 const k='e196',flags=[C('house','House active and law available'),C('ready','Keen ready',true),C('again','This ally already fell this round'),C('uncon','Witness unconscious'),C('see','Ally visible',true),C('family','Family Wail ally'),N('range','Ally distance in ft',30,0,999),C('dead','Outright death or no legal recovery'),C('hear','Hearing hostile in 30 ft',true),C('fear','Hostile already tested in House')];
 const test=p=>{
 let h=p.house&&lv>=18&&liveLaw19(),fired=!p.uncon&&(h||p.ready&&p.see&&p.range<=(p.family?90:60)),heal=fired&&!p.dead&&lv>=11&&!(h&&p.again);
 return {h,fired,heal,save:fired&&!p.dead&&!heal,fear:fired&&p.hear&&!(h&&p.fear)}
 };
 calc19(k,flags,p=>{
 let a=test(p);return (p.house&&!a.h?warn('House unavailable','Checking ordinary Keen only.'):'')+box(a.fired?'Keen fires automatically · 0 CE':'No trigger',a.heal?'Ally regains 1 HP now.':a.save?'Leave at 0. First death save succeeds when due.':p.dead?'No return from death.':'Check sight, range and readiness.')+metrics(['Readiness after',a.fired||!p.ready?'Spent':'Ready'],['Fear',a.fear?'WIS DC '+(a.h?ddc:dc):'No test'],['Reaction','Unspent by Keen'])
 },['a second fall',18,{house:true,ready:false,again:true,fear:true}]);
 sheet19(k,'Use one unique name per ally. The House keeps a separate list of allies who fell and enemies who tested fear this round. Enter one witness at a time. The ordinary trigger still needs sight and range.',[who('Scout'),C('house','House law running'),C('ready','Keen ready',true),C('see','Ally visible',true),C('family','Family Wail'),N('range','Distance in ft',25),C('dead','Death or impossible rescue'),T('down','Fallen this round','Scout; Guard'),T('foes','Fear tests this round','Captain; Tracker'),T('enemy','One hearing foe in 30 ft','Captain'),C('uncon','Witness unconscious')],p=>box('Fallen · '+(safe(p.down)||'none'),(p.ready?'Ordinary Keen ready. ':'Ordinary charge spent. ')+(has19(p.down,p.who)?'This ally has used the recovery window.':'Fresh ally window.'))+line19('Fear checks',p.foes||'None'),{
 'Record fall':p=>{if(!p.who||p.uncon)return 'Name the ally and confirm a conscious witness.';let ally=name19(p.who),a=test({...p,again:has19(p.down,ally),hear:!!p.enemy,fear:has19(p.foes,name19(p.enemy))});if(!a.fired)return 'No eligible Keen. Check readiness, sight, range or clash.';return [{ready:false,down:has19(p.down,ally)?p.down:set19(p.down,ally),foes:a.fear?set19(p.foes,name19(p.enemy)):p.foes},ally+' · '+(a.heal?'1 HP now':a.save?'first save when due':'no rescue')+(a.fear?' · '+p.enemy+' tests WIS.':' · no fear check.')]},
 'Add fear check':p=>!p.enemy||has19(p.foes,name19(p.enemy))?'Name a fresh hearing enemy from this cry.':[{foes:set19(p.foes,name19(p.enemy))},p.enemy+' · WIS check.'],
 'Next round':p=>[{down:'',foes:''},'All individual windows reopened. Readiness unchanged.'],
 'End House':p=>[{house:false},'Keen remains spent if used.'],
 'Rest':p=>[{house:false,ready:true,down:'',foes:''},'Ordinary Keen ready.']
 })
}
if(current==='e201'){
 const k='e201',faces=['Glare','Roar','Scent','Blaze','Maze','Majesty','Doom'],effects=['Bar approach','Reduce next attack by '+0,'Reveal unseen positions','Frighten','Difficult terrain, no Dash','Allies resist fear','Frighten if bloodied'],available=()=>lv>=11?7:lv>=6?5:3;
 const effect=(i,blood)=>i===1?'Reduce the next attack by '+pb:i===6&&!blood?'No effect above half HP.':effects[i];
 calc19(k,[S('face','Face',faces),N('before','Start distance',14,0,500),N('near','Nearest point',8,0,500),N('after','End distance',12,0,500),N('done','Other Faces this event',0,0,2),C('blood','At half HP or less'),C('guard','Protected'),C('pass','Made protected save')],p=>{
 if(p.face>=available())return lock(p.face<5?6:11,faces[p.face]);
 if(lv<18)return metrics(['Face',faces[p.face]],['Aura','15 ft'],['Trunk HP',lv>=3?lv*5:'At 3'])+box('Ordinary trigger only',effect(p.face,p.blood)+'. At 18 this tool can check the swept path.');
 if(p.near>Math.min(p.before,p.after)||Math.abs(p.after-p.before)>10||p.before+p.after-2*p.near>10)return warn('Impossible 10-ft path','Nearest distance cannot exceed either endpoint. Check travel to the nearest point and back.');
 if(!liveLaw19())return lawNote19();
 return box(p.before<=10?'Already inside. No fresh crossing.':p.near>10?'Outside the path.':p.done===2?'Two Faces already applied.':p.guard&&p.pass?'Protected WIS succeeds.':'Crossed · '+effect(p.face,p.blood),'Apply each different Face once. Positional effects need actual presence.');
 },['a passing circle',18,{face:6,blood:true,before:12,near:9,after:11}]);
 const travel=N('slide','Rim travel ±10 ft',8,-10,10);
 function sweep(p){
 const rad=p.start*Math.PI/180,delta=p.slide/20,at=(i,d)=>i?[20*Math.cos(rad+(i-1)*Math.PI/3+d),20*Math.sin(rad+(i-1)*Math.PI/3+d)]:[0,0];
 const point=(i,u)=>{let [x,y]=at(i,u);return [180+5*x,180-5*y]};
 let crossed=[],ends=[],sketch='<svg class="cedar19" viewBox="0 0 360 360" role="img" aria-label="Seven tangent clearings. Select a target position on the map."><rect width="360" height="360" rx="14" fill="var(--bg)"/><g stroke="var(--rule)" stroke-width=".7">'+arr19(13).map(i=>'<path d="M30 '+(30+i*25)+'h300 M'+(30+i*25)+' 30v300"/>').join('')+'</g><circle cx="180" cy="180" r="150" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-dasharray="3 3"/>';
 arr19(7).forEach(i=>{
 const [x,y]=point(i,0),[u,v]=point(i,delta),[a,b]=at(i,0),[c,d]=at(i,delta);
 const dist=(x,y)=>Math.hypot(p.x-x,p.y-y),ang=Math.atan2(p.y,p.x)-Math.atan2(b,a),wrap=Math.atan2(Math.sin(ang),Math.cos(ang)),theta=Math.min(Math.max(0,delta),Math.max(Math.min(0,delta),wrap)),inside=dist(a,b)<=10+1e-7,pass=!inside&&dist(...at(i,theta))<=10+1e-7;
 if(pass)crossed.push(i);if(dist(c,d)<=10+1e-7)ends.push(i);
 sketch+='<circle cx="'+x+'" cy="'+y+'" r="50" fill="none" stroke="var(--muted)" stroke-dasharray="4 5"/><path d="M'+x+' '+y+' A100 100 0 0 '+(delta>=0?0:1)+' '+u+' '+v+'" stroke="var(--ink)" stroke-width="2" fill="none"/><circle cx="'+u+'" cy="'+v+'" r="50" fill="var(--ink)" fill-opacity="'+(pass?'.28':'.05')+'" stroke="var(--ink)" stroke-width="'+(pass?'3':'1.3')+'"/><text x="'+u+'" y="'+(v+4)+'" text-anchor="middle">'+faces[i]+'</text>'
 });
 sketch+='<g transform="translate('+(180+p.x*5)+' '+(180-p.y*5)+')" stroke="var(--mint)" stroke-width="2"><circle r="7" fill="var(--bg)"/><path d="M-11 0h22M0 -11v22"/></g></svg>';
 return {sketch,crossed,ends}
 }
 sheet19(k,'Use the first controls for the ordinary grove. The map previews the 18th-level opening layout. Click or tap a creature’s position or enter feet east and north. Dashed circles show the start. Move the six outer circles together along an arc. Negative travel reverses direction. Each square is 5 ft.',[S('live','Current Face',faces),S('new','Switch to',faces,1),S('tree','Tree retaining old Face',['Gate','Well','Road']),T('memory','Retained Face at tree','None'),C('used','Heartwood used this round'),N('x','East ±30 ft',12,-30,30),N('y','North ±30 ft',11,-30,30),N('start','Start bearing °',0,0,359),travel,C('blood','Target is bloodied')],p=>{
 let a=sweep(p);
 return '<div class="cedarwrap">'+a.sketch+'<div>'+box('Grove · '+faces[p.live],(lv>=3?'AC 13 · '+5*lv+' HP per trunk. ':'Personal aura only. ')+safe(p.memory))+
 box((lv<18?'Preview · ':'')+'Seven clearings', 'Within a 30-ft radius. Outer arc '+p.slide+' ft. Final occupants · '+(a.ends.map(i=>faces[i]).join(' / ')||'none')+'.')+box('New crossings · '+a.crossed.length,a.crossed.map(i=>faces[i]+' — '+effect(i,p.blood)).join('. ')||'Standing still inside a circle creates no new event.')+((lv>=18)?lawNote19():'')+'</div></div>'
 },{
 'Retain old Face':p=>expired(p,3)||(p.used||p.live===p.new||Math.max(p.new,p.live)>=available()?'Choose two unlocked different Faces with a fresh Heartwood use.':[{live:p.new,memory:['Gate','Well','Road'][p.tree]+' · '+faces[p.live],used:true},'Heartwood keeps '+faces[p.live]+'.']),
 'Release memory':p=>[{memory:''},'Return to live Face.'],
 'Next round':p=>[{used:false},'Heartwood ready.'],
 'Record crossing':p=>lv<18||!liveLaw19()?'Requires a live 18th-level count.':[{start:(Math.round(p.start+p.slide*9/Math.PI)+360)%360,slide:0},'Paths crossed · '+(sweep(p).crossed.map(i=>faces[i]).join(', ')||'none')+'. Next bearing rounded to a degree.']
 });
 $('desk-'+k).addEventListener('click',e=>{let s=e.target.closest('.cedar19');if(!s)return;let a=new DOMPoint(e.clientX,e.clientY).matrixTransform(s.getScreenCTM().inverse());$('e201w-x').value=clamp(Math.round((a.x-180)/5),-30,30);$('e201w-y').value=clamp(Math.round((180-a.y)/5),-30,30);configs['e201w-']()});
}
if(current==='e246'){
 const k='e246',acts=['Comedy','Peak Comedy','Stand Up Comedy'],active=S('act','Act already running',acts),response=S('reply','Partner’s response',['Play along','Take prone','Lose reaction','No available setback','Nobody can fall']),free=N('free','Peak responses used',0,0,99),react=C('used','Reaction spent'),quiet=C('quiet','Confidence suppressed');
 const budget=p=>p.act===1?Math.max(1,m):0;
 const line=p=>['Partner may take a safe 10-ft step.','Partner falls prone.','Partner loses reactions until next start.','Performer falls prone.','No legal fallback. Damage stands.'][p.reply];
 const check=(p,c)=>p.quiet?'The act is suppressed.':p.act===1&&lv<11?'Peak requires level 11.':p.act===2&&lv<18?'Stage requires level 18.':p.act===2&&!liveLaw19()?'The stage guarantee is suppressed.':p.free<budget(p)?'':p.used?'No spare reaction.':noPay(c,1);
 calc19(k,[active,S('which','Play',['Your Line','Punchline','Challenge','Boos']),response,free,react,quiet,C('waive','Peak waiver available',true),C('extra','Buy +PB dice'),N('hp','Victim HP',20,0,9999),N('roll','Damage or critic total',17,0,9999),N('perf','Performance total',16,-20,999)],p=>{
 if(p.which===2)return box(p.roll>p.perf?'Critic wins · suppress':'Performer holds','Strict win needed. At each suppressed end WIS DC 15. Two failed ends close the act.');
 let n=check(p,ce);
 if(!p.which)return n?warn(n):pay(p.free<budget(p)?0:1)+box('Damage suffered · '+(p.reply===4?p.roll:0),line(p)+' Other independent consequences remain.');
 if(p.quiet||p.act===1&&lv<11||p.act===2&&lv<18)return warn('Check unlocking level and confidence.');
 if(p.which===3&&(p.act!==2||!liveLaw19()))return warn('Boos need an active, uncontested stage.');
 if(p.which===1&&lv<3)return lock(3,'Punchline');
 const peak=p.act===1,boo=p.which===3,cost=boo?0:(peak&&p.waive?0:3)+(peak&&p.extra?2:0),nDice=boo?8+dice:Math.max(1,pb+m)+(peak&&p.extra?pb:0)+(p.act===2?dice:0);
 return outcome19(cost,box(dmg(nDice,8),'After '+p.roll+' damage from a starting '+p.hp+' HP, end at '+(p.hp?Math.max(1,p.hp-p.roll):0)+' HP. Use post-save damage here.'))
 },['a full house',11,{which:1,act:1,extra:true,roll:33},4,1,8]);
 sheet19(k,'Set the premise and pay to open. A new reversal must fit the same act. Name a partner and the action they can take. Suppression keeps the timer running. Pay for Domain opening separately.',[balance(18),active,C('open','Act live'),T('cue','Premise and accessible cue','Repair shop · show a receipt'),T('actor','Current partner','Axeman'),T('reversal','New visual reversal','Axe stamps the invoice'),T('last','Last reversal','None'),response,free,react,quiet,N('fails','Failed confidence saves',0,0,2),N('save','WIS total',14,-10,60)],p=>box(p.open?acts[p.act]:'Offstage',safe(p.cue))+metrics(['Free packets',Math.max(0,budget(p)-p.free)],['Reaction',p.used?'Spent':'Ready'],['Confidence',p.quiet?'Suppressed':'Ready']),{
 'Open act':p=>{let c=[1,10,fee][p.act];return !p.cue?'Write a premise.':p.open?'Finish the previous act first.':expired(p,[1,11,18][p.act])||noPay(p.cash,c)||[{open:true,cash:p.cash-c,quiet:false,fails:0,last:''},acts[p.act]+' · '+p.cue]},
 'Answer hit':p=>{let why=check(p,p.cash),cost=p.free<budget(p)?0:1;return !p.open||!p.cue?'Open the act first.':why||(!p.reversal||keyOf(p.last)===keyOf(p.reversal)?'Enter a fresh reversal.':[{cash:p.cash-cost,last:p.reversal,reversal:'',free:p.free+Number(!cost),used:p.used||!!cost},name19(p.actor,'Source')+' · '+p.reversal+' · '+line(p)])},
 'Critic wins':p=>!p.open||p.quiet?'No live unsuppressed act.':[{quiet:true,fails:0},'Confidence lost.'],
 'WIS at turn end':p=>!p.quiet?'No confidence save needed.':p.save>=15?[{quiet:false,fails:0},'Confidence returns.']:p.fails>=1?[{open:false,quiet:false,fails:0},'Act ends. Apply Burnout for a Domain.']:[{fails:1},'First failure.'],
 'Next round':p=>[{free:0},'Peak responses reset.'],
 'Own start':p=>[{used:false},'Reaction ready.'],
 'Close':p=>[{open:false,quiet:false,fails:0},'Act ends.']
 })
}
if(current==='e248'){
 const k='e248',arts=[['Blood Shield',0,0],['Blood Spit',1,2],['Rotten Blood Beam',3,4],['Corrosive Wave',3,5],['Caustic Downpour',2,3],['Homing Blood Missile',4,5],['Crimson Spear',2,3],['Rot Burst',1,1],['Blood Soak',3,3]],rot=()=>1+steps(lv,3,6,11);
 const layers=n=>Math.ceil(n/10),hp=N('hp','Current HP',32,0,9999);
 const fields=[S('art','Rot art',arts.map(a=>a[0])),N('hit','After defenses',17,0,9999),N('x','Shield CE',2,0,999),C('melee','Melee hit',true),hp,N('bag','Bag units used',0,0,999),N('ichor','Black Ichor units used',0,0,999),C('palace','Palace law active'),N('foe','Assigned to occupants',0,0,999),N('can','Visible payer HP available',0,0,9999)];
 calc19(k,fields,p=>{
 let [name,base,life]=arts[p.art],n=layers(p.hit),bill=p.art?base:p.x,cost=p.art?life:2*bill,rem=cost-p.bag-p.ichor-p.foe;
 let title=!p.art?box('Shield ceiling · '+n+' CE','Incoming '+p.hit+' after defenses. At most '+(n*2)+' HP can change hands.'):'';
 if(!p.art&&(!p.x||p.x>n))return title+warn('Invalid spend','Choose a positive amount within the ceiling. No payment on zero damage.');
 if(p.foe&&(!p.palace||!liveLaw19()||p.foe>p.can))return title+warn('Requires visible payers with enough HP inside an unsuppressed Palace.');
 if(rem<0||rem>p.hp)return title+warn(rem<0?'More assigned than due.':'Short by '+(rem-p.hp)+' HP.');
 return title+outcome19(bill,metrics(['Total HP price',cost],['Own HP after price',p.hp-rem],['Other HP paid',p.foe],['Passive before price',diePool(rot(),8)])+(!p.art?box('Damage remaining · '+Math.max(0,p.hit-bill*10),p.melee&&bill*10>=p.hit?'Attacker saves CON or takes 2d8 acid.':'No Shield recoil.'):box(name,'Check wounded status before a post-hit price.'))+(p.palace&&liveLaw19()?box('One Palace tick · '+dmg(4+dice,8),'Two separate events. Check resistance, poison and maximum loss.'):''))
 },['the 1-point hit',18,{x:1,hit:1,palace:true,foe:2,can:40},5,300]);
 sheet19(k,'Track one infection. Use a separate name for the new host. On a failed jump save the remaining clock moves with it. A no-damage jump still costs this tick.',[balance(),who('Guard'),T('wound','Wound location','Left collar'),T('target','Next host within 5 ft','Scout'),N('ticks','Ticks left',0,0,10),N('dealt','Actual Decay damage',0,0,9999),N('lost','Max HP lost on this host',0,0,99999),C('failed','New host failed CON'),C('wing','Wing King active')],p=>gauge19('Decay turns',p.ticks,10)+box(dmg(rot(),8)+' per normal tick',safe(p.who)+' · '+safe(p.wound)),{
 'Infect or renew':p=>expired(p,3)||noPay(p.cash,3)||(p.wing||p.ticks||!p.who||!p.wound?'Identify a wound. Wait for expiration and end flight first.':[{cash:p.cash-3,ticks:10},p.who+' · '+p.wound+'. Ten turns.']),
 'Tick':p=>!p.ticks||p.wing?'No live infection.':[{ticks:p.ticks-1,lost:p.lost+(lv>=6?p.dealt:0)},p.who+' · '+p.dealt+' actual damage.'],
 'Attempt jump':p=>!p.ticks||p.wing||!p.target||keyOf(p.target)===keyOf(p.who)?'Needs a different, uninfected, adjacent host and a live tick.':[{ticks:p.ticks-1,...(p.failed?{who:p.target,target:'',wound:'Runner from '+name19(p.who).slice(0,220),lost:0}:{})},p.who+' · prior maximum loss '+p.lost+'. '+(p.failed?'Moved to '+p.target:'Stayed after save')+'. No damage.'],
 'Clear infection':p=>[{ticks:0,wound:''},'Infection ends. Maximum loss remains.'],
 'Take wing':p=>expired(p,11)||noPay(p.cash,8)||[{wing:true,cash:p.cash-8,ticks:0},'Decay ended. Wing King active.'],
 'Land':p=>[{wing:false},'Flight ended. No automatic restart.']
 })
}
if(current==='e250'){
 const k='e250',profiles=[['Piercing Blood',8,5,10,8,100,11],['Crimson Rain',3,2,3,10,60,1],['Slicing Exorcism',1,1,1,10,60,1],['Blood Meteorite',1,3,4,4,30,1],['Blood Geyser',3,3,5,10,10,1],['Bloodshot Constellation',5,5,8,8,30,11],['Crimson Binding',1,1,0,0,30,1],['Blood Edge',0,0,1,8,5,1],['Blood Burst',1,1,4,6,0,1]];
 const tiers=[[1,4],[1,6],[1,8],[1,10],[1,12],[2,6],[2,8],[3,8]],quote=[S('art','Blood art or feat',profiles.map(a=>a[0])),S('stage','Convergence',['Normal','One stage','Prior full turn + release']),N('orbs','Orbs',1,1,6),N('edge','Edge CE',2,1,20),S('tier','Native weapon',tiers.slice(0,7).map(([n,d])=>diePool(n,d)),2),C('out','Power Output unlocked, CE score 20'),C('free','Extra legal setup action available'),C('bath','Bloodbath active')];
 function resolve(p,curr){
 let [name,b,h,n,d,range,l]=profiles[p.art],num=p.art===5?p.orbs:1,blade=p.art===7,net=p.art===6,s=p.stage,base=blade?p.edge:b*num,power=p.out?Math.ceil(base/2):0;
 let why=expired(p,l)||(s&&p.art===8?'Blood Burst rides a weapon hit. Switch Convergence to Normal.':s&&lv<6?'Convergence starts at 6.':blade&&p.edge>m?'Edge CE cannot exceed your positive modifier.':p.art===5&&num>pb?'Orb limit '+pb+'.':p.bath&&!liveLaw19()?'Check Bloodbath level and clash.':p.out&&![0,5].includes(p.art)?'The special Output price applies only to orbs and the beam.':p.out&&s&&!p.free?'Output and Convergence compete for the same bonus action.':noPay(curr,base+power));
 let i=(blade?p.tier+Math.floor(p.edge/2):tiers.findIndex(t=>t[1]===d))+s, [mult,die]=tiers[i]||[Math.max(1,i-4),8],raw=mult*(n+(p.out?Math.ceil(n/2):0)),bonus=blade||net?0:s*pb+(p.bath?dice:0),flat=[2,3].includes(p.art)?m:0;
 return {why,price:base+power,h:h*num,n:raw+bonus,die,range:blade?range:(range+30*s)*(p.bath?1.5:1),total:dmg(raw*num+bonus,die,flat),two:avg(2*raw+bonus,die,flat),all:avg(raw*num+bonus,die,flat),avg:avg(raw+bonus,die,flat),result:net?'STR or restrained':dmg(raw+bonus,die,flat),others:num>1?dmg(raw,die):'',name}
 }
 calc19(k,quote,p=>{
 let a=resolve(p,ce);if(a.why)return warn(a.why);
 let compare=lv>=6&&p.art!==6&&p.art!==8&&!p.out?'<p>Mean on a hit or failed save by Convergence stage</p>'+strip('Mean on a hit or failed save',['Normal','One','Two'],[0,1,2].map(stage=>resolve({...p,stage},ce).avg)):'';
 return pay(a.price)+metrics(['Blood units',a.h],['Range',p.art===7?'Melee':p.art===8?'Weapon hit':a.range+' ft'],['First per target',a.result],['Extra orbs',a.others||'—'])+compare+(p.art===5&&p.orbs>1?box('If all '+p.orbs+' bursts overlap · '+a.total,'One target must be inside each burst from a different legal center. Roll a separate DEX save for each. This total assumes every save fails. Only the first burst gains extra dice. The others keep the new die size.'+(p.bath?' Bloodbath is already open. Exclude its separate count and opening cost.':''))+strip('Mean on failed saves by overlap limit',['First','Up to 2','All'],[a.avg,a.two,a.all]): '')+box(a.name,p.art===8?'Once per turn on a weapon hit. DEX failure only. A critical never doubles this separate roll.':p.stage===2?'Whole prior turn, then surrender movement, reaction and bonus action. First roll improved.':p.stage?'Commit movement, reaction and bonus action.':'No Convergence.')+(p.art===0&&p.stage?box('One sweep · '+(p.bath?45:30)+'-ft cone','Use the same damage once with the following action.'): '')
 },['the 160-ft line',11,{stage:2}]);
 scenario(k,'Compare six bursts · L18',18,5,{art:5,orbs:6,stage:2,bath:true},300,59);
 sheet19(k,'Choose one e250 art. Check your actual unlocks and time first. Cover the entire bill yourself before any Bloodbath settlement. Bags show usable units only. Use one record per bag or combine only bags expiring together.',[balance(30),N('hp','Current HP',45,0,9999),N('bag','Bag units',5,0,999),N('made','Production units',0,0,999),N('days','Unchilled days',0,0,5),N('buy','Production uses this cast',0,0,10),N('donor','Confirmed Bloodbath units',0,0,999),...quote],p=>{let a=resolve(p,p.cash);return a.why?warn(a.why):metrics(['Cost',a.price+p.buy+' CE'],['Units due',a.h],['Full backup',p.hp+(p.days<5?p.bag:0)+p.made+10*p.buy],['Damage',a.result])},{
 'Pay bill':p=>{let a=resolve(p,p.cash),c=a.price+p.buy,b=p.days<5?p.bag:0,t=p.made+10*p.buy;if(a.why)return a.why;
 if(p.buy>Math.ceil(a.h/10))return 'Use only Production purchases needed by this art.';
 if(p.donor>a.h||p.donor&&!p.bath)return 'Confirm a valid affected target and its real contribution.';
 if(t+b+p.hp<a.h)return 'You lack the full backup.';
 if(c>p.cash)return 'Cannot pay the CE including Production.';
 let n=a.h-p.donor,fromMade=Math.min(n,t),fromBag=Math.min(n-fromMade,b),own=n-fromMade-fromBag;
 return [{cash:p.cash-c,hp:p.hp-own,made:t-fromMade,bag:b-fromBag,buy:0,donor:0},a.name+' · '+c+' CE. Blood from production '+fromMade+', bag '+fromBag+', own '+own+', target '+p.donor+'.']},
 'Unchilled day':p=>[{days:Math.min(5,p.days+1),bag:p.days>=4?0:p.bag},p.days>=4?'Bag expires.':'One unrefrigerated day.'],
 'End encounter':p=>[{made:0,buy:0,donor:0,bath:false},'Production expires. Bags remain.']
 })
}
if(current==='e251'){
 const k='e251',wind=[N('in','Origin to mark',15,0,900),N('leg','Mark to target',25,0,900),N('angle','Angle from arrow °',90,0,180),C('block','Route blocked or sight missing')],arc=C('arc','Another target within 10 ft'),legal=(p,limit)=>p.block?'The route or sight requirement fails.':p.angle>90?'That target is behind the wind.':p.in+p.leg>limit?'Path exceeds '+limit+' ft.':'';
 const size=()=>[3,4,6,8][steps(lv,6,11,18)];
 calc19(k,[S('which','Activation',['Bent bolt','Cone','Storm Creation','Sovereign attacks','Throne count','Throne bolt']),...wind,arc,C('hit','Primary hit',true),C('storm','Target in personal storm'),N('extra','Storm extra CE',0,0,6),N('attacks','Attacks replaced',2,1,12)],p=>{
 let need=[3,1,6,11,18,18][p.which];if(lv<need)return lock(need,'Selected activation');
 if(p.which>=4&&!liveLaw19())return lawNote19();
 if(p.which===2)return p.extra>pb?warn('Extra CE cap '+pb):outcome19(3+p.extra,box((10+p.extra*5)+'-ft radius','Ranged attacks against every occupant have disadvantage.'));
 if(p.which===1)return outcome19(1,box('DEX half · 15 ft',dmg(2+steps(lv,5,11,17),8,p.storm&&lv>=6?m:0)+(p.storm?' with thunder only.':'')));
 if(p.which===3)return outcome19(2*p.attacks,box(p.attacks+' paid rolls · '+dmg(size(),6,m)+' each inside','Assumes an existing 10 CE Maximum and a legal Attack action. One optional half-strength arc on each hit.'));
 if(p.which===4)return box('All except caster · '+dmg(6+dice,12),'Protected DEX half. Separate from your bolts.');
 if(p.which===5)return outcome19(2,box('Each occupant including you · '+dmg(8+dice,6),'Roll separately. No free arc.'));
 let why=legal(p,60);return why?warn(why):outcome19(2,metrics(['Path',p.in+p.leg+' ft'],['On hit',dmg(size(),6,p.storm&&lv>=6?m:0)])+box(p.hit&&p.arc?'Roll once for the arc and halve its own result.':'No secondary attack.',p.storm&&lv>=6?'Disadvantage still applies.':'Check cover from the mark.'))
 },['a right angle',3,{hit:true,arc:true},3]);
 sheet19(k,'Label the square and direction when marking. Update the first distance if your origin moves. The shot below assumes a normal 60-ft limit. Your cone and Gust have different placement limits.',[balance(),T('sq','Square','G7'),S('bearing','Direction',['East','NE','North','NW','West','SW','South','SE']),C('up','Mark live'),N('place','Placement distance',15,0,30),...wind],p=>{let a=(p.angle-p.bearing*45)*Math.PI/180,b=-p.bearing*Math.PI/4;return '<div class="wind19"><svg viewBox="0 0 228 190" role="img" aria-label="The arrow, its forward cone and the final approach"><g transform="translate(114,95) rotate('+(-p.bearing*45)+')"><path d="M0 -77 A77 77 0 0 1 0 77Z" fill="var(--ink)" opacity=".12"/><path d="M-74 0H76l-11 -6m11 6 -11 6" stroke="var(--ink)" stroke-width="2" fill="none"/></g><path d="M114 95l'+(72*Math.cos(a))+' '+(72*Math.sin(a))+'" stroke="var(--mint)" stroke-width="3"/><circle cx="114" cy="95" r="4" fill="var(--ink)"/></svg><div>'+box(p.up?'Wind · '+safe(p.sq):'No mark', (p.in+p.leg)+' ft · '+(legal(p,60)||'Legal forward path.'))+'</div></div>'},{
 'Mark with cone':p=>!p.sq||p.place>15?'Name an open point within 15 ft.':noPay(p.cash,1)||[{cash:p.cash-1,in:p.place,up:true},'Cone at '+p.sq+'.'],
 'Mark with Gust':p=>!p.sq?'Name the open point.':[{up:true,in:p.place},'Gust at '+p.sq+'.'],
 'Bend bolt':p=>expired(p,3)||(!p.up?'Make a mark first.':legal(p,60)||noPay(p.cash,2)||[{cash:p.cash-2,up:false},'Bent bolt · '+(p.in+p.leg)+' ft. Mark spent even on miss.']),
 'Use draft':p=>!p.up?'No live mark.':[{up:false},'5-ft draft. Ordinary opportunity attacks.'],
 'Expire':p=>[{up:false},'Arrow fades.']
 })
}
if(current==='e255'){
 const k='e255',limit=()=>levelCap19(1,2,3,4),size=()=>levelCap19(6,8,10,12);
 const paid=N('x','Ignition dice',1,1,4),loan=C('loan','One die lent'),aura=C('aura','Buy Mantle'),incoming=N('hit','Hit after defenses',9,0,9999),die=N('roll','Protection roll',4,1,12);
 const status=(p,n=p.x)=>{let x=n-Number(p.loan);return metrics(['Attack fire',x?dmg(x,size()):'None'],['Full hearth',diePool(n,size())],['Hold Fast',p.loan?diePool(1,size(),pb):'No loan'],['Reach',n>=2&&lv>=6?'+10 ft':'Normal'])};
 const reduce=p=>Math.max(0,p.hit-p.roll-pb);
 calc19(k,[paid,loan,aura,incoming,die,N('miss','Miss by',2,1,50),C('heart','Active Fire of the Heart'),C('nat','Natural 1')],p=>{
 if(p.heart&&!liveLaw19())return warn('Requires the active 18th-level Domain.');
 let n=p.heart?4:p.x;if(n>limit())return warn('Maximum '+limit()+' dice at this level.');
 if(p.loan&&p.roll>size())return warn('Enter a d'+size()+' roll.');
 if(p.aura&&lv<3)return lock(3,'Mantle');
 let cost=(p.heart?0:n)+(p.aura?3:0);
 return outcome19(cost,status(p,n)+(p.loan?box('Borrower takes '+reduce(p)+' from '+p.hit,'One reaction. The loan remains.'): '')+box(n>=2&&lv>=6&&p.miss<=limit()&&!p.nat?'May graze · half attack fire':'No graze','A graze spends the shared hit benefit.')+(p.heart?box('Count · '+dmg(4+dice,12),'Opening cost separate. Chosen creatures only.'):''))
 },['the last die',1,{loan:true},3,1,9]);
 sheet19(k,'Track a paid flame. Record a borrower before lending. Change of borrower or recall after ignition costs a bonus action. Resolve a hit only after defenses.',[balance(),paid,C('up','Ignition active'),loan,T('target','Borrower','Scout'),S('role','Lent function',['Hand','Arm','Foot','Leg','Brace a grip','Brace footing']),C('spent','Hold Fast used this round'),C('used','Hit benefit used this turn'),C('mantle','Mantle active'),incoming,die],p=>p.up?status(p)+box(p.loan?safe(p.target)+' · '+['Hand','Arm','Foot','Leg','Grip','Footing'][p.role]:'All fire on weapon',p.mantle?'Aura uses the full paid pool.':'No active aura.'):box('Flame out','Set the pool and optional initial loan before igniting.'),{
 'Ignite':p=>p.x>limit()?'Reduce the number of dice.':p.loan&&!p.target?'Identify the borrower.':noPay(p.cash,p.x)||[{up:true,cash:p.cash-p.x,mantle:false},'Ignition · '+diePool(p.x,size())+(p.loan?' · lent to '+p.target:'')+'.'],
 'Lend':p=>!p.up||!p.target?'Need a flame and a recipient.':[{loan:true},'One die to '+p.target+'.'],
 'Protect':p=>!p.up||!p.loan||p.spent||p.roll>size()?'Need a live loan, available reaction and legal die.':[{spent:true},p.target+' · '+p.hit+' becomes '+reduce(p)+'.'],
 'Add fire':p=>!p.up||p.used||p.x<=Number(p.loan)?'No unused attack dice this turn.':[{used:true},'Attack · '+diePool(p.x-Number(p.loan),size())+'.'],
 'Mantle':p=>expired(p,3)||(!p.up?'Ignite first.':noPay(p.cash,3)||[{cash:p.cash-3,mantle:true},'Aura · '+diePool(p.x,size())+'.']),
 'Recall':p=>!p.loan?'No loan to recall.':[{loan:false},'Loan ends. Check grip and footing.'],
 'New turn':p=>[{used:false},'Hit benefit ready.'],
 'New round':p=>[{spent:false,used:false},'Fresh protection window. Check actual reaction availability.'],
 'Extinguish':p=>[{up:false,loan:false,mantle:false},'All borrowed functions end.']
 })
}
if(current==='e257'){
const k='e257',clauses=['Road','Fists','Passage','Odds'],clause=S('what','Offer',clauses),you=N('you','Your speed',30,0,999),they=N('they','Opponent speed',40,0,999),cha=N('cha','Your CHA modifier',1,-5,20),wis=N('wis','Your WIS modifier',2,-5,20),start=[clause,you,they,cha,wis,N('dice','Dice given up',1,1,30),N('one','Own base d6',1,0,30),N('two','Their base dice',1,0,30),C('able','Real sacrifice, informed and heard',true),C('benefit','Freely agreed counterbenefit for Odds')];
const legal=p=>!p.able?'Both real options and full understanding are required.':p.what===0&&(p.cha<=0||p.wis<=0||p.you<10*p.cha||p.they<10*p.wis)?'Road would sell speed someone lacks.':p.what===1&&p.dice>Math.min(p.one,p.two)?'Use only real base unarmed dice.':p.what===3&&!p.benefit?'No stated return for Odds.':'';
const text=p=>['Movement becomes '+(p.you-10*p.cha)+' ft for you and '+(p.they-10*p.wis)+' ft for them.',p.dice+' unarmed dice each.','Lose reactions. They lose opportunity attacks.','No advantage attacking them. They ignore disadvantage.'][p.what];
calc19(k,[...start,S('step','Resolve',['Hostile offer','Opposed amendment','Spell discount','Judicator']),N('roll','Opponent total',13,-50,99),N('own','Your CE check',16,-50,99),N('price','Spell CE',7,0,999),N('hp','Breaker HP',75,0,9999)],p=>{
 if(p.step&&lv<3)return lock(3,'Appeal or Judicator');
 if(p.step===2)return p.price>ce||!p.price?warn('Use a known, affordable, paid spell.'):pay(Math.max(1,Math.floor(p.price/2)))+box('Shared appeal expended','Active vow and casting eligibility still required.');
 if(p.step===3)return outcome19(5,box(p.roll>=dc?'Saved · no force':dmg(Math.min(10,Math.floor(p.hp/10)),4),'Actual breach only. Reaction replaces ordinary reward.'));
 if(legal(p))return warn('Invalid offer',legal(p));
 let ok=p.step?p.own>=p.roll:p.roll<dc;
 return box(ok?'Terms bind':p.step?'Old clause stays':'No contract',ok?text(p):p.step?'Appeal spent.':'No repeated offer before their long rest.')+warn('Knowing breach · 5 exhaustion for 10 days','Warn both parties before the roll.')
},['a contested retrial',6,{step:1,own:16,roll:17,what:1}]);
sheet19(k,'Record one counterparty. Check terms with the calculator before signing. A different proposed clause has to pass the price test too. Do not erase a failed appeal on ending a vow.',[who('Runner'),T('terms','Current clause, price and expiration','Road · 10 ft for 20 ft · dawn'),T('new','Proposed amendment','Fists · one d6 each'),C('live','Vow active'),C('appeal','Retrial used'),C('done','Reconsideration used'),N('my','Your total',16,-50,99),N('their','Other total',17,-50,99),S('paper','Receipt',['None','Object','Passage','Reservation','Structure']),T('result','Result in play','Wall at D6')],p=>box(p.live?'In force · '+safe(p.who):'No current signature',safe(p.terms))+line19('Retrial',p.appeal?'Spent':'Ready'),{
 'Bind':p=>p.live||!p.who||!p.terms||p.their>=dc?'Need fresh parties, priced terms and a failed CHA save.':[{live:true},p.who+' bound · '+p.terms],
 'Contest':p=>expired(p,3)||(!p.live||p.appeal||!p.new||keyOf(p.new)===keyOf(p.terms)?'Need fresh appeal, different terms and active vow.':[{appeal:true,terms:p.my>=p.their?p.new:p.terms},p.my+' vs '+p.their+' · '+(p.my>=p.their?'Replace terms only.':'Old terms remain.')]),
 'Spell appeal':p=>expired(p,3)||(!p.live||p.appeal?'No active vow or appeal.':[{appeal:true},'Spell discount used.']),
 'Reconsider':p=>expired(p,6)||(!p.live||p.done?'No vow or use left.':[{live:false,done:true},'No penalty.']),
 'Known breach':p=>!p.live?'No signature.':[{live:false},p.who+' · verify breaker. Five exhaustion for ten days plus one eligible reaction.'],
 'Long rest':p=>[{appeal:false,done:false},'Uses return. Check expiry separately.'],
 'Redeem':p=>!liveLaw19()||!p.paper||!p.result?'Need active Domain, receipt and named result.':[{paper:0},'Receipt '+p.paper+' redeemed · '+p.result]
})
}
if(current==='e259'){
 const k='e259',names=['Mattercraft','Fire','Water','Earth','Healing','Poison','Flesh','Line','Sphere','Miasma count'],form=S('act','Conversion',names),amt=N('amt','CE for line or heal',10,0,9999),caught=N('n','Creatures drenched',0,0,999),fixed=C('fixed','Real input and fixed point',true);
 const dims=()=>levelCap19(10,20,30,40);
 const calc=(p,cash)=>{
 let a=p.act,l=[1,3,3,3,6,6,6,11,11,18][a],price=[2,2,p.n||2,3,p.amt,3,5,p.amt,10,0][a];
 const s=[dims()+'-ft cube · 20 HP per section',dmg(3,6)+' fire',p.n?'Drench '+p.n:'One 10-ft cube','AC 15 · 30 HP · height ≤20 ft',dmg(Math.floor(p.amt/2),8)+' healing',dmg(4,6)+' poison',dmg(3,8)+' healing or a limb',dmg(Math.floor(p.amt/2),8)+' force',dmg(6,8)+' force plus stun',dmg(4+dice,6)+' poison per exposed creature'][a];
 return {price,s,err:expired(p,l)||(!p.fixed?'Identify the real input and unchanged point.':[0,3].includes(a)&&p.taken?'Occupied area fails. Pay the attempted cost.':[4,7].includes(a)&&p.amt<2?'Need at least 2 CE.':a===9&&!liveLaw19()?'Count suppressed.':noPay(cash,price))}
 };
 calc19(k,[form,amt,caught,fixed,C('taken','Output occupies a creature’s space')],p=>{
 let a=calc(p,ce);if(a.err)return warn(a.err);
 return pay(a.price)+box(a.s,[4,7].includes(p.act)&&p.amt%2?'One unmatched CE buys nothing.':'')+(p.act===0?box(Math.pow(dims()/10,3)+' sections in a filled cube','Only break the sections physically in your path.'):p.act===7||p.act===8?strip('Mean before saving',['Line','Sphere'],[avg(Math.floor(p.amt/2),8),27]):'')
 },['the stun trade',11,{act:7,amt:14}]);
 sheet19(k,'Name one section of material at a time. Reworking a shape carries its damage and the earlier expiry forward. Use a separate line for independent material.',[balance(),T('source','Original stock','Iron gate'),T('pivot','Fixed point','North hinge'),T('shape','Shape now','Gate'),T('new','Next shape','Ramp'),N('hp','Section HP',20,0,30),N('left','Remaining minutes',1440,0,1440),N('damage','Damage to section',8,0,999),N('time','Minutes elapsing',10,0,1440),C('tool','A weapon or tool'),C('held','Held or carried'),C('taken','Occupied output')],p=>box(safe(p.source||'Stock')+' → '+safe(p.shape||'Original'),safe(p.pivot||'Choose a point')+' · '+p.hp+' HP · '+p.left+' min.'),{
 'Reshape':p=>noPay(p.cash,2)||(!p.source||!p.pivot||!p.new||!p.hp||!p.left?'Need usable stock, a point and a legal new shape.':p.taken?[{cash:p.cash-2},'Occupied site. Lost 2 CE.']:[{cash:p.cash-2,shape:p.new,left:Math.min(p.left,p.tool||p.held?60:1440)},p.source+' → '+p.new+' at '+p.pivot+(p.held?' · Focus.':'')]),
 'Damage':p=>[{hp:Math.max(0,p.hp-p.damage)},p.damage+' incoming. Shape cannot repair this.'],
 'Advance clock':p=>[{left:Math.max(0,p.left-p.time),shape:p.left<=p.time?p.source:p.shape},p.time+' minutes pass.'],
 'Revert':p=>[{shape:p.source,left:0},'Original material returns with its damage.']
 })
}
if(current==='e260'){
const k='e260',types=['Fire','Cold','Lightning','Thunder','Acid','Poison','Necrotic','Radiant','Psychic','Force','Slashing','Bludgeoning','Piercing'],type=S('type','Type suffered',types),held=S('old','Visible answer',['None',...types]),parts=[T('source','Current source and move','Archer A · Fire arrow'),type,T('prior','Marked source and move','Archer A · Fire arrow'),held,N('amount','This type only',8),N('other','Other damage',5)];
const same=p=>lv>=3&&p.source.trim()&&keyOf(p.source)===keyOf(p.prior)&&p.old===p.type+1;
const damage=p=>p.other+(same(p)?lv>=11?0:Math.floor(p.amount/2):p.amount);
calc19(k,[...parts,S('act','Price',['Take the hit','New answer','Summon sword','Condition ward','Hall count']),N('extra','Extra sword targets',0,0,30),C('coat','Add paid coating'),N('base','Unarmed die size',6,2,20)],p=>{
 let need=[1,3,6,11,18][p.act];if(lv<need)return lock(need,'This option');
 if(p.act===4)return !liveLaw19()?lawNote19():box('Guaranteed count · '+diePool(2,p.base)+' + '+diePool((p.coat?6:2)+dice,8)+sign(m),'Mean '+fmt(avg(2,p.base,m)+avg((p.coat?6:2)+dice,8))+'. One target. No Flash.');
 if(p.act===2)return outcome19(10+2*p.extra,box(1+p.extra+' distinct targets',dmg(2,12,m)+' on each hit. Roll '+sign(pb+m+1)+'.'));
 if(p.act===3)return outcome19(8,box('One ward, 1 minute','Choose a condition while able to act.'));
 if(p.act===1&&(!p.source||!p.amount||same(p)&&damage(p)===p.other||p.coat&&lv<11))return warn('Need identified harmful damage. Coating starts at 11.');
 return outcome19(p.act?1+(p.coat?2:0):0,metrics(['Exact active pair',same(p)?'Yes':'No'],['This hit',damage(p)],['Next identical',p.act?p.other+(lv>=11?0:Math.floor(p.amount/2)):damage(p)])+box(p.act?'Turn the wheel after damage':'Only matching damage changes','Other components and conditions remain.'))
},['another archer',11,{source:'Archer B',prior:'Archer A',old:1,act:1,coat:true}]);
sheet19(k,'Mark one exact pair. Check the current roll before buying a fresh answer. Keep learned types and spent cone fuel separate. Use the log for exact pairs when rotating in the Hall.',[balance(18),...parts,C('react','Reaction used'),C('coat','Coating paid'),T('learned','Types learned','Fire; Poison'),T('burnt','Types discharged','Cold'),C('real','Hostile exposure confirmed',true)],p=>box((p.old?types[p.old-1]+' · '+safe(p.prior):'No answer')+' · '+damage(p)+' damage now','Cone · '+Math.min(5,list19(p.learned).length)+'d8. '+(p.coat?'Coating active.':'')),{
 'Take hit and turn':p=>expired(p,3)||noPay(p.cash,1)||(!p.source||p.react||!p.real||!p.amount||damage(p)<=p.other?'Need a named wound, positive suffered damage and reaction.':[{prior:p.source,old:p.type+1,react:true,coat:false,cash:p.cash-1,learned:set19(p.learned,types[p.type]),burnt:list19(p.burnt).filter(x=>keyOf(x)!==keyOf(types[p.type])).join('; ')},damage(p)+' damage first. Learned '+p.source+' · '+types[p.type]+'.']),
 'Coat':p=>expired(p,11)||noPay(p.cash,2)||(!p.old||p.coat?'Need an uncoated answer.':[{coat:true,cash:p.cash-2},'+2d8 '+types[p.old-1]+'.']),
 'Discharge':p=>expired(p,6)||noPay(p.cash,3)||(!has19(p.learned,types[p.type])||has19(p.burnt,types[p.type])?'Need undischarged fuel.':[{cash:p.cash-3,burnt:set19(p.burnt,types[p.type]),...(p.old===p.type+1?{old:0,prior:'',coat:false}:{})},types[p.type]+' cone · '+Math.min(5,list19(p.learned).length)+'d8.']),
 'Own start':p=>[{react:false},'Reaction ready.'],
 'Expire':p=>[{old:0,prior:'',coat:false},'Answer and coating expire.'],
 'End fight':p=>[{old:0,prior:'',coat:false,learned:'',burnt:'',react:false},'Combat list cleared.']
})
}
if(current==='e263'){
 const k='e263',heads=['Bloodhound','Tongue','Ear','Crown','Needle','Hook','Jaw','Root'],daily=()=>lv>=6?8:lv>=3?4:3,day=N('used','Returns spent today',0,0,8),mx=N('hp','HP maximum',17,0,99999),spend=S('pick','Head to spend or restore',heads),no=C('veto','Return expressly prevented or soul destroyed');
 const n=N('n','Live Fangs',8,0,8),groups=T('split','Attempts per different foe, separated by commas','4, 3, 1');
 const valid=(p,missing,curr)=>p.veto||p.hp<1?'Revival unavailable.':!missing?'No banked heads.':p.used>=daily()?'No daily returns.':noPay(curr,1);
 calc19(k,[S('act','Procedure',['Return','Fang order','Trigram Offering','Domain bite']),N('bank','Banked heads',8,0,8),day,mx,no,n,groups,N('coil','Hits traded to coil',0,0,8),N('chance','Hit chance %',65,0,100),T('pool','Current HP of embedded Fangs','20, 11, 2'),N('roll','Orochi d8',6,1,8),N('foes','Distinct eligible',2,0,999)],p=>{
 if(p.act===0){let v=valid(p,p.bank,ce);return v?warn(v):pay(1)+metrics(['Restored',Math.ceil(p.hp/2)+' HP'],['Bank left',p.bank-1],['Daily left',daily()-p.used-1])}
 if(p.act===3)return !liveLaw19()?warn('Uncontested level 18 Domain needed.'):box(Math.min(p.roll,p.foes)+' different targets · '+dmg(8+dice,10)+' each','One bite each. Protected DEX half. No ordinary attack or critical.');
 if(lv<(p.act===2?11:6))return lock(p.act===2?11:6,'Fang option');
 let raw=(p.act===1?p.split:p.pool).trim();if(!/^\d+(\s*,\s*\d+)*$/.test(raw))return warn('Use whole numbers separated by commas.');
 let a=raw.split(',').map(Number),total=a.reduce((x,y)=>x+y,0);
 if(p.act===2)return a.length<3||a.length>p.n||a.some(v=>v<1||v>20)?warn('Commit three to eight live Fangs with 1–20 HP each.'):outcome19(6,metrics(['Wall AC',20],['Wall HP',total],['Free Fangs',p.n-a.length],['Failed CE save',dmg(10,4)]));
 if(a.some(v=>v<1||v>4)||total>p.n||total>8||p.coil>total)return warn('Order rejected','Up to eight attempts across active Fangs. At most four per enemy including misses and coils.');
 let mean=Math.max(0,3.5+m);
 return metrics(['Attempts',total],['In reserve',p.n-total],['If all hit',fmt((total-p.coil)*mean)],['Before coils at '+p.chance+'%',fmt(total*mean*p.chance/100)])+table(['Enemy','Attempts','All damaging hits'],a.map((x,i)=>[i+1,x,fmt(mean*x)]))+box('One group bonus action','Initial summons cost '+p.n+' CE. The order itself is free of CE. Estimates exclude criticals.')
 },['four and four',6,{act:1,split:'4, 4'}]);
 const headFields=heads.map((h,i)=>C('h'+i,'Missing · '+h)),stock=p=>heads.reduce((a,h,i)=>a+Number(!p['h'+i]),0);
 sheet19(k,'Check a box for each missing head. A return crosses out the selected head. Choose a missing one before advancing through the eighth day. Record a qualifying weekly death separately. Long rest resets daily uses only. Track Fang loss if the fall caused unconsciousness.',[balance(12),mx,spend,day,N('days','Elapsed days toward 8',0,0,7),N('week','Days left on weekly gate',0,0,7),N('will','Collective Will used',0,0,8),N('n','Live Fangs',0,0,8),C('out','Fell unconscious',true),no,...headFields],p=>{
 let a=stock(p);
 return gauge19('Banked lives',a,8)+metrics(['Daily left',Math.max(0,daily()-p.used)],['On return',Math.ceil(p.hp/2)+' HP'],['Next recovery',a===8?'Full':(8-p.days)+' days'],['Offering',p.week?p.week+' days':'Ready'])+box('Tricks still available',heads.filter((h,i)=>!p['h'+i]).join(' · ')||'None')
 },{
 'Return':p=>valid(p,stock(p),p.cash)||(p['h'+p.pick]?'Choose a head still present.':[{['h'+p.pick]:true,cash:p.cash-1,used:p.used+1,n:p.out?0:p.n,days:stock(p)===8?0:p.days},'Lost '+heads[p.pick]+'. Return at '+Math.ceil(p.hp/2)+' HP.'+(p.out?' Fangs gone.':'')]),
 'Collective Will':p=>expired(p,3)||noPay(p.cash,1)||(p.will>=8?'All eight rolls spent.':[{cash:p.cash-1,will:p.will+1},'Reroll once, keep the new total.']),
 'Long rest':p=>[{used:0,will:0},'Daily uses reset. Record CE recovery separately. No calendar advance.'],
 'Pass one day':p=>{let a=stock(p),restore=a<8&&p.days===7;if(restore&&!p['h'+p.pick])return 'Select a missing head for today’s recovery.';return [{days:a===8||restore?0:p.days+1,week:Math.max(0,p.week-1),...(restore?{['h'+p.pick]:false}:{})},restore?'Day eight · restored '+heads[p.pick]+'.':'Advanced one calendar day.']},
 'Weekly recovery':p=>expired(p,11)||(p.week||!p['h'+p.pick]?'Choose a missing head and confirm the gate is ready.':[{['h'+p.pick]:false,days:stock(p)===7?0:p.days,week:7},'Qualifying Trigram death · restored '+heads[p.pick]+'. No new daily use.'])
 })
}
if(current==='e266'){
const k='e266',stock=N('x','Actual Jin',3,0,26),spend=N('spend','Jin committed',3,0,26),money=N('sub','Direct CE units',0,0,10),dom=C('hall','Inside own active Hall'),miss=C('miss','Missed a real melee attack'),choice=S('act','Purchase',['Attack','Stride','Reaction move','Cone','Line','Give to ally']),maximum=C('max','Destructive Release'),accuracy=N('acc','Units to accuracy',1,0,10),booster=C('boost','Extend and change to thunder',true),fields=[choice,stock,spend,money,accuracy,miss,maximum,booster,dom,C('real','Spend actual Jin inside Hall')];
const run=(p,curr)=>{
 let a=p.act,blast=a===3||a===4,power=blast&&p.max,units=p.spend+(!a?p.sub:0),cost=blast?(power?5:3):a===0?p.sub:0,cap=lv+pb,range=(a===3?15:30)+(lv>=11&&p.boost&&units>=3?30:0),virtual=p.hall&&!p.real&&a!==5;
 let err=expired(p,[1,3,3,6,6,11][a])||(p.hall&&lv<18?'Hall requires 18.':p.x>cap?'Actual bank exceeds '+cap+'.':power&&lv<18?'Destructive Release is indexed at 18.':a===5&&units>Math.max(0,m)?'Transfer exceeds positive modifier.':a!==5&&units>pb?'Combined limit '+pb+' per activation.':a&&p.sub?'Only an attack permits CE substitution.':!a&&p.acc>units?'Allocate no more than the committed units.':a&&!units?'Commit at least one Jin.':!virtual&&p.spend>p.x?'Insufficient actual Jin.':noPay(curr,cost));
 let keep=p.miss&&!a&&lv>=11&&!virtual?Math.min(Math.max(0,m),p.spend):0,after=Math.min(cap,p.x-(virtual?0:p.spend)+keep+Number(p.miss&&!a)),n=(power?3:2)*units+(p.hall?dice:0);
 let s=[p.miss?'Retain '+keep+' actual Jin, then earn 1.':'+'+2*p.acc+' to hit · +'+(units-p.acc)+' base dice.','+'+10*units+' ft speed · triple jump once.',10*units+' ft · clear path, no opportunity attacks.',range+'-ft cone · '+dmg(n,6),range+'-ft line · '+dmg(n,10),units+' real Jin leave your bank.'][a];
 return {err,cost,cap,after,s,virtual,power,blast}
};
calc19(k,fields,p=>{let a=run(p,ce);if(a.err)return warn(a.err);return pay(a.cost)+gauge19('Actual bank after',a.after,a.cap)+box(a.s,(a.power?'Save −3 once. Failed save pushes 10 ft. ':'')+(a.blast?'Save for half. '+(lv>=11&&p.boost&&p.spend>=3?'Thunder. ':''):'')+(a.virtual?'Virtual Jin are not transferable.':''))},['a six-charge line',18,{act:4,spend:6,x:6,max:true}]);
sheet19(k,'Set Actual Jin to the real carried amount. The two repetitions cost your interaction on consecutive turns. Declare a marked spend before the attack or blast. Use a separate negative count for each opponent.',[balance(18),...fields,T('motion','Current exercise','Turn a stiff knob'),T('old','Previous drill','Turn a stiff knob'),C('once','Start trade used'),C('ready','One actual marked Jin'),C('use','Release the marked motion'),C('drill','Interaction used this turn'),N('debt','One victim’s negative Jin',0,0,99),T('victim','Hall subject','Captain')],p=>{
 let a=run(p,p.cash);return gauge19('Actual Jin',p.x,lv+pb)+(a.err?warn(a.err):box(a.s,p.ready?'One mark ready.':'No marked Jin.'))+line19('Next damaging event',p.debt+'d6 reduction')
},{
 'Commit':p=>{let a=run(p,p.cash);if(a.err)return a.err;if(p.use&&(!p.ready||a.virtual||!p.spend||![0,3,4].includes(p.act)))return 'Release a real marked Jin on an attack or blast.';return [{x:a.after,cash:p.cash-a.cost,ready:p.ready&&!p.use&&(a.virtual||p.spend<p.x),use:false},a.s+(p.use?(a.blast?' Pivot.':' Step.'):'')]},
 'Repeat drill':p=>{if(!p.motion||p.drill)return 'Need a named exercise and the interaction.';let earned=p.x&&keyOf(p.motion)===keyOf(p.old);return [{old:p.motion,ready:!!(p.ready||earned),drill:true},p.motion+(earned?' · mark a real charge.':' · establish path.')]},
 'Next turn':p=>[{once:false,old:p.drill?p.old:'',drill:false},'Start trade ready.'],
 'Real melee miss':p=>p.x>=lv+pb?'At capacity.':[{x:p.x+1},'One ordinary miss. Do not count a committed miss again.'],
 ...Object.fromEntries(['Trade movement','Buy at start'].map((t,i)=>[t,p=>expired(p,3)||noPay(p.cash,i)||(p.once||p.x>=lv+pb?'Trade spent or full.':[{cash:p.cash-i,x:Math.min(lv+pb,p.x+(i&&lv>=11?2:1)),once:true},t+'.'])])),
 'Count 20':p=>!p.hall||!liveLaw19()?'Active Hall and an unprotected other creature required.':[{debt:p.debt+1},name19(p.victim)+' · negative Jin +1.'],
 'Deal damage':p=>[{debt:0},'Reduce one event by '+p.debt+'d6 to a minimum of 0.'],
 'Collapse':p=>[{debt:0,hall:false},'All debt and virtual Jin expire.'],
 'Long rest':p=>[{x:0,debt:0,hall:false,ready:false,old:'',once:false,drill:false},'Jin cleared.']
})
}
if(current==='e267'){
 const k='e267',mad=N('mad','Madness',8,0,99),cor=N('cor','Corruption',0,0,9999),floor=x=>25*Math.max(0,Math.floor((x-1)/25)),state=x=>x>=50?'Berserk':x>=40?'−5 checks':x>=25?'−2 INT and WIS checks':x>=10?'−2 INT checks':'No penalty',grow=()=>1+steps(lv,14,17),hostiles=N('count','All occupants',11,1,9999),sick=N('sick','Distinct affected',6,0,9999);
 const event=(p)=>{
 if(p.sick>p.count)return warn('Count each occupant once, including the caster.');
 let limit=Math.ceil(p.count*55/100);
 return metrics(['Share',fmt(p.sick*100/p.count)+'%'],['Required',limit+' of '+p.count])+(!liveLaw19()?warn('Check level or clash.'):p.sick<limit?box('No catastrophe','Need '+(limit-p.sick)+' more distinct occupants.'):box('Catastrophe · everyone saves WIS','DC '+ddc+' with −2 to saves. Failure '+dmg(20+dice,10)+'. Success '+dmg(10+dice,10)+'. Apply the protected fallback separately.'))
 };
 calc19(k,[S('act','Check',['Exposure','Start WIS','Rumination CHA','Catastrophe count']),mad,cor,N('gain','New points rolled',4,1,30),C('pass','Save succeeds'),C('nat','Natural 1 on exposure'),hostiles,sick],p=>{
 let a=p.act;if(a===3)return lv<18?lock(18,'Theia Mania'):event(p);
 if(a===2){if(lv<11)return lock(11,'Rumination');if(!p.cor)return box('No Corruption','Seed with the 5 CE bonus action if eligible.');if(p.pass)return box('Clear all · 24-hour immunity');if(p.gain>grow()*6||p.gain<grow())return warn('Roll '+grow()+'d6 for growth.');return box(dmg(Math.floor(p.cor/10),10)+' psychic','After gain '+(p.cor+p.gain)+' · floor '+floor(p.cor+p.gain)+'. Advance failed turns.')}
 if(!a&&m<=0)return warn('No positive targeting capacity.');
 if(!a&&p.pass)return outcome19(5,box('No new Madness · 24-hour Inducement immunity'));
 if(!a&&p.mad>=50)return warn('Berserk subjects cannot gain new Madness.');
 if(a===1&&!p.mad)return box('No WIS check at zero.');
 let n=a?1:p.nat?(lv>=3?5:3):(lv>=3?2:1),x=p.pass?Math.floor(p.mad/2):p.mad>=50?p.mad:p.mad+p.gain;
 if(!p.pass&&p.mad<50&&(p.gain<n||p.gain>n*6))return warn('Roll '+n+'d6 for this gain.');
 return outcome19(a?0:5,box(x+' Madness · '+state(x),a&&!p.pass?p.mad+' flat psychic before the increase.'+(lv>=6?' Spread 1d6 once from this host.':''):'No immediate psychic damage.'))
 },['six of eleven',18,{act:3},5,300]);
 const fields=[who('Guard'),balance(),S('rule','Shared obsession',['Red door','Nobody alone','Keep it in sight']),T('subject','Visible subject','Red door'),mad,N('self','Caster Madness',0,0,99),cor,N('base','Recorded floor',0,0,9975),N('fails','Failed CHA turns',0,0,3),N('gain','Rolled gain',4,1,30),C('pass','Current save succeeds'),C('linked','Obsession live'),C('immune','Corruption immunity'),C('safe','Inducement immunity'),S('price','Voluntary cost',['Blind','Deaf','Restrained']),hostiles,sick];
 const add=(p,w)=>{if(!p.linked||!p.subject)return 'Name a live shared obsession.';if(p[w]>=50||p.gain>6)return 'Need a non-berserk breaker and 1d6.';return [{[w]:p[w]+p.gain},(w==='mad'?name19(p.who):'Caster')+' breached '+p.subject+' · +'+p.gain+'.']};
 const unique=s=>[...new Map(list19(s).map(x=>[keyOf(x),x])).values()];
 function roster(p){
 const people=unique(p.people),affected=people.filter(x=>has19(p.raging,x)||has19(p.tainted,x));
 const other=unique(p.tainted+';'+p.raging).filter(x=>!has19(p.people,x));
 return {people,affected,other,display:people.length?table(['Occupant','Berserk','Corrupted','Counted'],people.map(x=>[safe(x),has19(p.raging,x)?'Yes':'—',has19(p.tainted,x)?'Yes':'—',affected.includes(x)?'Once':'—']))+(other.length?box('Outside · ignored',safe(other.join(', '))):'')+event({count:people.length,sick:affected.length}):warn('List everyone inside, including yourself.')}
 }
 const putSubject=(p,remove=false)=>{
 if(!p.who||p.who.includes(';'))return 'Enter a single unique name.';
 let key=keyOf(p.who),line=(s,yes)=>[...unique(s).filter(t=>keyOf(t)!==key),...(yes?[p.who]:[])].join('; ');
 return [{named:true,people:line(p.people,!remove),raging:line(p.raging,!remove&&p.mad>=50),tainted:line(p.tainted,!remove&&p.cor>0)},p.who+(remove?' left the room.':' · '+p.mad+' Madness, '+p.cor+' Corruption.')];
 };
 fields.push(C('named','Count the names below instead of numeric totals'),T('people','Occupants including caster','Caster; Scout; Guard'),T('raging','Berserk','Scout'),T('tainted','Positive Corruption','Scout; Guard'));
 sheet19(k,'Apply room gains, then CHA, then WIS. Record exhaustion separately. Use Update roster after a subject changes. For the count you can use totals or list everyone by unique name with semicolons. A creature in both lists counts once. Set the caster’s own totals in the subject fields to include them.',fields,p=>metrics(['Subject',p.mad+' · '+state(p.mad)],['Caster',p.self+' · '+state(p.self)],['Corruption floor',Math.max(floor(p.cor),p.base)],['Saves',p.cor?'Disadvantage':'Normal'])+(lv>=18?(p.named?roster(p).display:event(p)):''),{
 'Update roster':p=>expired(p,18)||putSubject(p),
 'Leave room':p=>expired(p,18)||putSubject(p,true),
 'Link obsession':p=>!p.subject||!p.mad?'Requires an affected subject and a meaningful rule.':[{linked:true},p.subject+' now binds both.'],
 'Subject breaks':p=>add(p,'mad'),'Caster breaks':p=>add(p,'self'),
 'Rumination':p=>expired(p,11)||noPay(p.cash,5)||(p.immune?'Subject immune.':[{cash:p.cash-5,cor:p.cor+1,base:Math.max(p.base,floor(p.cor+1))},'Seed 1. Apply also to caster and everyone within 30 ft.']),
 'CHA start':p=>{if(lv<11||!p.cor||p.immune)return 'No live Corruption.';if(p.pass)return [{cor:0,base:0,immune:true,fails:0},'Clean · 24-hour immunity.'];if(p.gain<grow()||p.gain>6*grow())return 'Roll '+grow()+'d6.';return [{cor:p.cor+p.gain,base:Math.max(p.base,floor(p.cor+p.gain)),fails:Math.min(3,p.fails+1)},Math.floor(p.cor/10)+'d10 psychic before gain.'+(p.fails===2?' Ask GM about transformation.':'')]},
 'WIS start':p=>{if(!p.mad)return 'No Madness.';if(!p.pass&&p.gain>6&&p.mad<50)return 'Use 1d6.';let next=p.pass?Math.floor(p.mad/2):p.mad>=50?p.mad:p.mad+p.gain;return [{mad:next,linked:p.linked&&!!next},(p.pass?'Half.':p.mad+' psychic.'+(lv>=6?' Spread.':''))+' Now '+state(next)+'.']},
 'Pay voluntary cost':p=>!p.mad?'No Madness to clear.':[{mad:0,linked:false,safe:true},['Blind','Deaf','Restrained'][p.price]+' through next end. Immune to Inducement for 24 hours.'],
 'Room gain':p=>!liveLaw19()||p.gain<2||p.gain>12||p.mad>=50?'Need an exposed, eligible subject and 2d6.':[{mad:p.mad+p.gain},'Room gain. No duplicate contagion.'],
 'Long rest WIS':p=>{let base=Math.max(p.base,floor(p.cor)),left=p.pass?Math.max(0,base-25):Math.max(base,Math.min(25,Math.floor(p.cor/2)));return [{cor:left,base:p.pass?left:base,fails:left?p.fails:0,mad:0,self:0,linked:false},'Madness cleared. '+left+' Corruption left. Track 24-hour timers independently.']}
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
