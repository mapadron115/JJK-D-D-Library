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
 add('Save record',()=>download('Ritual-17-'+id+'.txt',$(id).querySelector('h2').textContent+' · '+$('statbrief').textContent+'\n'+defs.map(([k,n,t,v,a])=>n+' · '+(t==='s'?a[read()[k]]:read()[k])).join('\n')+'\n'+result.innerText+'\n\n'+history.map(e=>e.text).join('\n')));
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
const panelTypes=['Panel Strike · Ranged','Panel Step','Paper Defense','Fold the Panel','Prop Extraction','Matter Recast','Perfect Trajectory','Style Shift','Freeze Frame','Private Panel','Energy Recast','Continuity Edit','Cross-Scene Cut','Scene Replay','Redline Result','Cut Turn','Insert Panel','Reblock Scene','Scene Law','Final Draft','Open Domain','Canon Revision'];
const editCap=()=>pb*(1+steps(lv,11,18));
tool('e045',[S('kind','Move',panelTypes),N('add','Extra step CE',0,0,30),N('guests','Passengers',0,0,20),N('used','Current edits',0),N('rewrites','Rewrites this round',0,0,2),S('size','Object size',['Tiny','Small','Medium','Large','Huge','Gargantuan'],2),C('domain','Already inside your Domain'),C('step','Free Domain Step available',true),C('focus','Already maintaining Focus')],p=>{
 const j=p.kind,rank=[1,1,1,1,3,3,3,6,6,6,11,11,11,11,18,18,18,18,18,18,18,18][j],d=p.domain?dice:0,range=[60,120,300,600][steps(lv,6,11,18)],rd=6+2*steps(lv,6,11,18),rewrite=j>=14&&j<=18,active=[4,5,7,9,10].includes(j),limit=editCap();
 if(lv<rank)return lock(rank,panelTypes[j]);if(p.domain&&lv<18)return lock(18,'Domain');
 if(p.domain&&(j===19||j===9||j===20))return warn('Focus conflict','Ending your Domain causes Burnout. Recheck availability after recovery.');
 if(!p.domain&&j===21)return warn('Open the Domain first');
 if(rewrite&&p.rewrites>=(p.domain?2:1))return warn('Rewrite limit reached','An inserted turn cannot reset this limit.');
 if(j===1&&(p.guests>1||lv<18&&p.add>pb)||j===12&&p.guests>pb)return warn('Passenger or distance cap exceeded');
 if(j===4&&p.size===5)return warn('Prop Extraction stops at Huge');
 let price=[1,1+(lv>=18?0:p.add)+p.guests,2,2,p.size+1,Math.max(3,p.size),1,3,3,6,4,5,6+p.guests,5,5,8,8,5,6,15,fee,0][j];
 if(p.domain&&(rewrite&&!p.rewrites||j===1&&p.step))price=j===1?p.guests:0;
 const n=p.used+Number(active),travel=lv>=18?600:(30+10*p.add)*(lv>=6?2:1);
 let s=metrics(['Reality Die','d'+rd],['Snap',range+' ft'],['Edits after',n+' / '+(p.domain?'∞':limit)],['Rewrite uses',p.rewrites+Number(rewrite)+' / '+(lv<18?0:p.domain?2:1)])+pay(price);
 if(price>ce)return s;
 if(n>limit&&!p.domain)s+=warn('Retire '+(n-limit)+' active edit(s)','Choose which earlier effects end.');
 if(p.focus&&[9,19,20].includes(j))s+=warn('Replaces existing Focus');
 const t=['Ranged hit · '+dmg(2+d,rd,m),p.domain&&p.step?'Two interior points':'Step up to '+travel+' ft','Reduce by '+dmg(pb,rd,m),'STR half · '+dmg(pb+d,rd,m),'AC 15 · '+(p.size+1)*10+' HP','Recast weapon · '+dmg(3+d,rd,m),'Reroll or bend, once per turn','One form per event','INT save if unwilling','Up to '+pb+' creatures · Three rounds','CE check · Cap 10d'+rd+sign(m),'Change total by 1d'+rd,'Up to '+pb+' passengers','Ask up to '+pb+' questions','Face changes · no confirmation edit','Resolve start effects first','No second inserted turn until normal turn ends','Cite an earlier panel · Up to '+pb+' subjects','Cite an earlier panel · Until count 20','120-ft scene · Check sentence below','Open edge · AC '+dc+' · '+(lv*5)+' HP','Cut '+(10+d)+'d12 · Fold '+(12+d)+'d12 · Recast '+(6+d)+'d12'];
 return s+box(t[j],j===10?'Only a successful catch takes a slot.':p.domain?'For other eligible distances apply the general Domain increase.':'Use printed timing. Active slots shown assume success.');
});
scenario('e045','Load the second Rewrite · L18',18,5,{kind:14,domain:true,rewrites:1},1,11);
const wordCount=s=>s.trim().split(/\s+/).filter(x=>x.length).length;
sheet('e045','Record a cause, a change and one real consequence. The word limit applies to a freeform Published Sentence only. The GM checks meaning at the table.',[S('kind','Edit',['Freeform Draft','Preset Draft','Reblock Scene','Scene Law']),T('panel','Earlier panel','The bridge collapsed'),T('law','New rule or preset','Every broken span in this gorge joins its original banks.'),T('fact','What still happened','A witness saw the saboteur'),C('gm','GM checked the consequence')],p=>metrics(['Word count',wordCount(p.law)+(p.kind?'':' / 12')],['Ordinary price',[15,15,5,6][p.kind]+' CE'],['Check',p.gm?'Recorded':'Pending'] )+(!p.kind&&wordCount(p.law)>12?warn('Trim the sentence'):box('Continuity',safe(p.fact)||'Choose an established fact. No refunds or edits to another player’s agency.')),{
 'Record panel':p=>!p.panel||!p.law||!p.fact?'Fill all three fields.':!p.kind&&wordCount(p.law)>12?'Maximum twelve words.':!p.gm?'Record the GM check first.':[{panel:'',law:'',fact:'',gm:false},p.panel+' → '+p.law+' · Preserved · '+p.fact],
 'Bridge example':()=>[{kind:0,panel:'The bridge collapsed in sight of the medic.',law:'Every broken span in this gorge joins its original banks.',fact:'The medic knows who sabotaged it.',gm:false},'Loaded example. Confirm the consequence before publishing.']
});
const gravRange=()=>[30,60,90,150,300,'Sight'][steps(lv,3,6,11,18,20)],markCap=()=>lv===20?Infinity:lv>=18?Math.max(0,pb+m):lv>=11?pb+2:lv>=6?pb:lv>=3?3:2;
tool('e046',[S('kind','Plan',['Orbit one stone','Vector Command','Collapsing Stars','Meteor Sling','Festival · Start','Festival · Launch','Meteor Rain','Enhanced reentry','Heaven Falls']),N('self','Self-marks',1,0,50),N('ext','Other marks',1,0,50),N('num','Command / Sling',1,1,20),N('targets','Stars targets',1,1,6),N('turns','Festival starts',3,0,10),N('bank','Prior masses',0,0,9),N('fire','Launch now',9,0,9),C('merged','One merged burst',true),C('domain','Inside active Firmament')],p=>{
 let k=p.kind,gate=[1,1,3,6,11,11,18,20,18][k],used=p.ext+(lv>=18?0:p.self),marks=markCap(),speed=(lv>=11?30:10)+5*pb,mass=Math.min(9,p.bank+3*p.turns),ex=p.domain?dice:0;
 if(lv<gate)return lock(gate,'This plan');if(p.domain&&lv<18)return lock(18,'Firmament');
 let s=metrics(['Range',lv===20?'Sight':gravRange()+' ft'],['Marks',used+' / '+(marks===Infinity?'∞':marks)],['Command',speed+' ft'],['Limit per order',pb]);
 if(used>marks)return s+warn('Release '+(used-marks)+' marks first');
 if(!k&&(!p.self||!p.ext))return s+warn('The screen needs a self-mark and a marked object.');
 if(k===1&&(p.num>p.ext+p.self||p.num>pb)||k===3&&(p.num>p.ext||p.num>pb))return s+warn('Too few eligible marks or too many commands');
 if([4,5].includes(k)&&p.domain)return s+warn('Festival and Firmament compete for Focus');
 if(k===5&&(p.fire>mass||p.merged&&p.fire<2))return s+warn('Check available meteors and merger minimum');
 if(k===8&&!p.domain)return s+warn('Open Firmament to resolve the event');
 if(k===2&&p.targets>pb)return s+warn('More targets than orbs','Choose at most '+pb+' different targets.');
 let price=[1,0,2,4,10,0,8,18,0][k],n=[0,0,pb*2+p.targets*ex,p.num*(3+ex),0,p.fire*4,8+ex,12+ex,6+ex][k];
 return s+pay(price)+(ce<price?'':k===5?box('Masses · '+mass+' ready, '+(mass-p.fire)+' left',p.fire?dmg(n,8)+' if all bursts hit. '+(p.merged?'One 15-ft burst.':'Separate 10-ft bursts.'):'No launch.'):n?box('Total on full damage · '+dmg(n,8,k===6?m:0),k===2&&p.domain?'First hit on each of '+p.targets+' targets · '+(2+ex)+'d8. Later hits · 2d8. Assumes all '+pb+' orbs hit without criticals.':k===7?'Includes the 8 CE departure and 10 CE return. Take 4d8.':k===8?'Protected STR vs '+ddc+' avoids movement and halves.':'Assumes all rolled attacks hit and no critical.'):box(['Place one fresh Orbit object plus a free self-mark','Each hostile saves once per command','','','First three masses form next turn'][k]));
});
scenario('e046','Load nine meteors · L11',11,5,{kind:5},1,41);
const gridDirs=['East','North','West','South'],vec17=[[1,0],[0,1],[-1,0],[0,-1]],xy17=(a,b,n=1)=>[a[0]+n*b[0],a[1]+n*b[1]],eq17=(a,b)=>a[0]===b[0]&&a[1]===b[1],legal17=t=>t.every(x=>x>=0&&x<=8);
function orbit17(p){
 let start=[p.x,p.y],stone=xy17(start,vec17[p.side]),wall=[p.wx,p.wy],status='Attached',end=start,rock=stone;
 if(!legal17(stone)||eq17(wall,stone)||eq17(wall,start))return warn('Start in open squares. Move the wall or change sides.');
 for(let i=0;i<p.n;i++){
  let a=xy17(end,vec17[p.dir]),b=xy17(rock,vec17[p.dir]);
  if(!legal17(a)||eq17(a,wall)||status!=='Attached'&&eq17(a,rock)){status+=' · Travel blocked';break}
  if(status==='Attached'&&(!legal17(b)||eq17(b,wall)||p.force))status='Dropped';
  if(status==='Attached')rock=b;
  if(eq17(a,rock)){status+=' · Travel blocked';break}end=a;
 }
 let distance=(Math.abs(end[0]-start[0])+Math.abs(end[1]-start[1]))*5;
 return '<div class="measure">'+pathBoard([start,end],[[...wall,'X','warm'],[...rock,'O','ink'],[...end,'G','mint']],'Gravity screen map')+box(status+' · '+distance+' ft','G is the general. O is a Medium screen. X is a wall. A dropped screen can retain its mark but does not follow the next move.')+'</div>';
}
sheet('e046','Preview one straight move on a nine-square map. Each square is 5 ft. Coordinates start at zero in the lower left. The dashed line is the general’s route.',[N('x','Start X',3,0,8),N('y','Start Y',1,0,8),S('dir','Travel',gridDirs,1),S('side','Stone side',gridDirs),N('n','Travel squares',5,0,8),N('wx','Wall X',4,0,8),N('wy','Wall Y',4,0,8),C('force','Forced movement')],orbit17,{
 'Doorway':()=>[{x:3,y:1,dir:1,side:0,n:5,wx:4,wy:4,force:false},'East screen catches the door.'],
 'Turn screen west':()=>[{side:2},'Preview a Vector Command to the west. Check that the turning arc is free.']
});
const moonCap=()=>lv>=20?Math.max(0,pb+m):pb,moonRange=()=>[60,90,120,180,300,'Sight'][steps(lv,3,6,11,18,20)];
tool('e048',[S('kind','Application',['Bolt','Devour Memory','Sigil Shatter','Dark Moon','Passage','False Body','Cold Moon Guard']),N('marks','Marks here',2,0,20),N('held','Shards held',1,0,20),S('def','Cold defense',['Normal','Resistance','Immunity']),S('force','Force defense',['Normal','Resistance','Immunity']),C('alt','Choose force instead of cold'),C('spend','Spend one shard'),C('save','Target saved, protected if required'),C('trigger','Previously marked · use Rupture'),N('hit','Incoming damage',19),N('roll','Incoming attack total',17),N('ac','Target AC',16)],p=>{
 const j=p.kind,g=[1,3,1,11,18,6,1][j];
 if(lv<g)return lock(g,'This option');
 if(p.marks>pb||p.held>moonCap())return warn('Check sigil and shard limits');
 if([1,2].includes(j)&&!p.marks)return warn('Requires at least one mark');
 let base=[1,1,0,7,0,4,2][j],amount=base-Number(p.spend),def=x=>[1,.5,0][Math.max(0,x-Number(!!p.marks))];
 if(p.spend&&(!base||!p.held))return warn('Cannot substitute a shard');
 let s=pay(amount);if(amount>ce)return s;
 let after=p.held-Number(p.spend),r=moonRange();
 if(j===5)return s+box('Hit remaining · '+Math.max(0,p.hit-4*pb),'Reduce by '+4*pb+' and leave the shell for one turn.');
 if(j===6){let acquire=p.roll>=p.ac&&p.roll-pb<p.ac;return s+box('New total · '+(p.roll-pb)+' vs AC '+p.ac,(acquire?'Guard changed the result. ':'No shard from this roll. ')+Math.min(moonCap(),after+Number(acquire))+' held. Assumes ordinary attack faces.')}
 let gained=j===1?Math.max(1,Math.floor(p.marks/2)):0,fresh=[1,0,0,p.save?1:2,p.save?0:2][j],rupture=p.trigger&&p.marks&&!p.save&&(j===3&&!p.alt||j===4),left=([1,2].includes(j)?0:p.marks)-Number(!!rupture)+fresh;
 const dmgHere=j===0?diePool(2+steps(lv,11,18),8)+' × '+def(p.alt?p.force:p.def):j===4?Math.floor((p.save?25:50)*def(p.def))+Math.floor((p.save?25:50)*def(p.force)):Math.floor((j===3?p.save?15:30:p.marks*(j===1?4:5))*def(j===3&&p.alt?p.force:p.def));
 return s+metrics(['Damage',dmgHere],['Marks after',Math.min(pb,left)],['Shards after',Math.min(moonCap(),after+gained)],['Lunar range',lv===20?r:r+' ft'])+(left>pb?warn('Choose '+(left-pb)+' excess marks to drop'):'')+box('Check old marks first',rupture?'Consume one old mark after a failed cold save. Passage needs a protected failed save for this trigger.':'An unprotected passage never triggers Rupture. Apply the global cap across all other bearers and the doll.');
});
scenario('e048','Load the wolf’s choice · L6',6,4,{kind:5,marks:1});
const bellLegal=p=>p.a+p.b+p.doll<=pb&&p.shards<=moonCap()&&(!p.loaded||!!p.doll)&&(!p.doll||lv>=6&&p.timer>0);
sheet('e048','Two enemies, one doll and one shard pool. A stored sigil retains its original expiry. Track remaining rounds manually for the live marks. Transactions here are independent of the calculator.',[N('a','Enemy A',2,0,6),N('b','Enemy B',0,0,6),N('doll','Stored sigil',0,0,1),C('loaded','In False Body shell'),N('shards','Shards',0,0,26),N('cash','Available CE',15,0,999),N('timer','Stored rounds',1,0,10)],p=>!bellLegal(p)?warn('Check the shared cap, level and stored mark expiry'):metrics(['Places used',(p.a+p.b+p.doll)+' / '+pb],['Stored',p.doll?p.loaded?'Shell':'Doll':'Empty'],['Shards',p.shards+' / '+moonCap()],['Spendable CE',p.cash]),{
 'Salvage from A':p=>lv<6?'Requires level 6.':!bellLegal(p)||!p.a||p.doll||!p.timer?'Check capacity, time and the empty doll.':[{a:p.a-1,doll:1,loaded:false},'A familiar fell. One existing sigil moves from A to the doll.'],
 'False Body':p=>lv<6||!bellLegal(p)||!p.doll||p.loaded||p.cash<4||!p.timer?'Need 4 CE, level 6 and a stored mark in the doll.':[{cash:p.cash-4,loaded:true},'Reaction · 4 CE. Shell HP '+3*pb+'.'],
 'Shell bolt hits A':p=>!bellLegal(p)||!p.cash||!p.doll||!p.loaded||!p.timer?'Need an active loaded shell and 1 CE.':[{cash:p.cash-1,a:p.a+1,doll:0,loaded:false},'Shell shot hit A. Previous stored sigil consumed.'],
 'Shell bolt misses':p=>!bellLegal(p)||!p.cash||!p.loaded?'Need an active loaded shell and 1 CE.':[{cash:p.cash-1,doll:0,loaded:false},'Miss · paid 1 CE and consumed the stored sigil.'],
 'Paired Court order':p=>lv<11||!p.cash||!p.a||!p.b||!bellLegal(p)?'Need level 11, 1 CE, a legal pool and a familiar near each marked enemy.':[{cash:p.cash-1,a:0,b:0,shards:Math.min(moonCap(),p.shards+Math.max(1,Math.floor(p.a/2))+Math.max(1,Math.floor(p.b/2)))},'One order · A takes '+4*p.a+' cold, B takes '+4*p.b+' before defenses.'],
 'Reclaim shard':p=>!bellLegal(p)||!p.loaded||!p.doll||!p.timer||p.shards>=moonCap()?'Check the loaded shell and shard cap.':[{shards:p.shards+1,doll:0,loaded:false},'Spent the stored sigil on your own turn.'],
 'Devour A':p=>lv<3||!p.cash||!p.a||!bellLegal(p)?'Need a legal pool, level 3, an active mark, 1 CE and a nearby familiar.':[{cash:p.cash-1,a:0,shards:Math.min(moonCap(),p.shards+Math.max(1,Math.floor(p.a/2)))},'Paid 1 CE for '+p.a*4+' cold before defenses.'],
 'Shell or mark expired':()=>[{doll:0,loaded:false,timer:0},'Remove the stored sigil.']
});
const lineages=['Flame','Ancient Lightning','Glintstone Frost','Magma','Scarlet'],lineDmg=['Fire','Lightning','Cold or force','Fire or bludgeoning','Necrotic or poison'],riders=['Ignite · 1d8 fire next start','No reactions until next start','Speed −15 ft until next start','Difficult terrain for one round','Add one Rot Mark'];
tool('e054',[S('line','Primary lineage',lineages),S('extra','Secondary rider',['None',...lineages]),S('kind','Activation',['Dragonclaw','Surge after claw','Breath','Bite','Storm','Enter True Dragon','Ready breath','Primeval Breath'],2),N('mod','Claw modifier',4,-10,30),N('marks','Previous Rot Marks',0,0,2),C('dragon','True Dragon active'),C('recharge','Natural recharge this turn'),C('savant','Secondary is from Savant'),S('third','Additional Savant rider at 11+',['None',...lineages]),C('saved','Target saved')],p=>{
 let j=p.kind,gate=[1,1,3,3,11,18,18,20][j],breath=[2,6,7].includes(j);
 if(lv<gate)return lock(gate,'This move');
 if(p.dragon&&lv<18)return lock(18,'True Dragon');
 if(p.dragon&&[2,5].includes(j)||!p.dragon&&j>=6)return warn('Check the active form','Use the ready breath in True Dragon. No paid breath while waiting.');
 if(j===7&&!p.recharge)return warn('Natural recharge required','Initial readiness does not qualify.');
 if(breath&&p.extra&&(p.extra-1===p.line||lv<11&&!p.savant))return warn('Choose a different rider and verify its unlock');
 if(breath&&p.third&&(lv<11||!p.extra||p.savant||p.third===p.extra||p.third-1===p.line))return warn('Three distinct lineages required','At level 11, select a free second rider and a different paid Savant rider.');
 const price=[1,p.dragon?0:1,3,3,6,12,0,5][j]+Number(breath&&(!!p.extra&&p.savant||!!p.third)),q=[p.dragon?2:1,0,lv>=6?5:4,5,7,0,8,12][j];
 let s=pay(price);if(price>ce)return s;
 if(j===5)return s+box('Huge · Fly 80 ft · Focus','Start with a ready breath. The next three recharge rolls give an 87.5% chance of at least one success.');
 const keys=[p.line];if(breath&&p.extra)keys.push(p.extra-1);if(breath&&p.third)keys.push(p.third-1);
 let rider=keys.filter(i=>i===3||!p.saved).map(i=>i===4&&p.marks===2?'Scarlet Rot starts · clear three marks':riders[i]).join(' · ');
 return s+metrics(['Base',q?diePool(q,8,j===0?p.mod:0):'Rider only'],['Defense',j===0?'Attack':j===1?p.line===3?'None':'CON':j===3?'Attack + STR':j===4?'DEX':['DEX','DEX','CON','DEX','CON'][p.line]],['Damage type',j===0?'Slashing':j===3?'Bludgeoning or piercing':lineDmg[p.line]],['Scales AC',sign(1+steps(lv,11,18))])+
 (j===3||j===0?box(j===0?'One paid claw':'STR saves against prone','Only direct attacks can confirm Flash.'):box(rider||'No rider',j===1?'Surge assumes the claw already hit.':(p.saved?'Halve the rolled result. ':'Full damage. ')+(j===7?'120-ft cone. Take 2d8 and test Focus.':j===4?'30-ft radius.':lv>=6?'60-ft cone or 90-ft line.':'30-ft cone.')));
});
scenario('e054','Load two memories · L11',11,5,{extra:2});
const traits17=['No change','Hooked fingers','Heavy keel','Smoke vents'];
sheet('e054','Record only qualifying paid turns. CE here is the amount left after the move. At the second tick, take an adaptation or spend another CE to delay it.',[N('count','Ticks',0,0,2),N('round','Turn number',1,1,9999),N('last','Last tick turn',0,0,9999),N('ce','CE left',5,0,999),S('trait','Current adaptation',traits17)],p=>metrics(['Status',p.trait?traits17[p.trait]:p.count===2?'Choice due':p.count+' / 2'],['CE',p.ce])+box(['Two different paid turns','Climb at walking speed','Advantage against prone','Breathe ordinary smoke'][p.trait],['A turn with both a claw and Scales still counts once.','No fine tools, lockpicks or writing.','Cannot squeeze. Standing costs another 5 ft.','Audible breathing hinders quiet movement.'][p.trait]),{
 'Paid activation':p=>p.trait||p.count>=2?'Finish or clear the existing change.':p.round<=p.last?'Already counted this turn.':[{count:p.count+1,last:p.round},'Paid turn '+p.round+' counted.'],
 'Next turn':p=>[{round:p.round+1},'Advance the clock.'],
 'Delay for 1 CE':p=>p.trait||p.count!==2||!p.ce?'Need a pending choice and 1 CE.':[{count:1,ce:p.ce-1},'Delay paid. Next qualifying turn triggers again.'],
 'Choose fingers':p=>p.count===2&&!p.trait?[{trait:1},'Hooked fingers.']:'No pending choice.',
 'Choose keel':p=>p.count===2&&!p.trait?[{trait:2},'Heavy keel.']:'No pending choice.',
 'Choose vents':p=>p.count===2&&!p.trait?[{trait:3},'Smoke vents.']:'No pending choice.',
 'Long rest':()=>[{count:0,last:0,round:1,trait:0,ce:cap},'Restored the ordinary body.']
});
const topDie=()=>6+2*steps(lv,6,11,18),topRange=()=>[30,60,90,120,180,300][steps(lv,3,6,11,18,20)];
tool('e060',[S('move','Feature',['Shared strike','Battle Waltz','Tornado','Spinning Guard','Blues line','Blues target','Funeral']),N('bodies','Physical tops',4,0,999),N('chosen','Contributors',3,1,99),C('bank','One top is parked',true),C('blue','Sacrifice for Blue Shot'),N('overlap','Overlaps',3,1,5),N('new','New launches',0,0,99)],p=>{
 let k=p.move,gate=[1,3,6,6,11,11,18][k],sides=topDie(),available=p.bodies+p.new-Number(p.bank);
 if(lv<gate)return lock(gate,'This feature');
 if(available<0)return warn('No top to park');
 if([0,1,4,5].includes(k)&&p.chosen>Math.min(available,k===1?2*pb:pb))return warn('Too many contributors','Maximum '+Math.min(available,k===1?2*pb:pb)+' after reserving the bank.');
 let n=[p.chosen,0,lv>=18?2:1,pb,5,pb+2*p.blue,5][k],price=[0,3,3,2,5,5,10][k]+p.new;
 let s=metrics(['Top Die','d'+sides],['Range',topRange()+' ft'],['AC / HP',(12+pb)+' / '+5*pb],['Unparked',available])+pay(price);
 return s+(ce<price?'':box(['One CE attack','Difficult terrain','Entry once per turn','Reduction while spinning','DEX half','One attack with advantage','One DEX save across '+p.overlap+' squares'][k],n?dmg(n,sides,k===5?m:0):'One Stagger save per hostile per round.')+(p.new?box('Launch payments included','Budget a bonus action per ordinary launch on separate turns, or use the level 6 paid movement option.'):'' )+(k===5&&p.blue?box('One top shatters even on a miss'):''));
});
scenario('e060','Load three overlapping swarms · L18',18,5,{move:6});
sheet('e060','A is the bank. B moves first to A and then to the lead square L. The target T must be within 5 ft of L. Use 5-ft diagonals here. Verify obstacles, range and both tops on the table.',[N('bx','B · X',1,0,8),N('by','B · Y',1,0,8),N('ax','A · X',1,0,8),N('ay','A · Y',4,0,8),N('lx','Lead X',3,0,8),N('ly','Lead Y',4,0,8),N('tx','Target X',4,0,8),N('ty','Target Y',4,0,8),C('sight','Target visible',true),C('clear','Clear legal route',true),C('parked','Bank still present',true)],p=>{
 const a=[p.ax,p.ay],b=[p.bx,p.by],l=[p.lx,p.ly],t=[p.tx,p.ty],delta=(x,y)=>5*Math.max(Math.abs(x[0]-y[0]),Math.abs(x[1]-y[1])),len=delta(a,b)+delta(l,a),limit=lv>=20?120:lv>=3?60:30;
 const error=!p.parked?'Bank is gone':!p.clear?'Path blocked':!p.sight&&lv<20?'Sight required':eq17(a,b)||eq17(a,l)?'Use two travel legs':delta(l,t)>5?'Target beyond 5 ft':len>limit?'Travel exceeds the allowance':'';
 return '<div class="measure">'+pathBoard([b,a,l,t],[[...a,'A','ink'],[...b,'B','ink'],[...l,'L','mint'],[...t,'T','warm']],'Top path through bank')+'<div>'+metrics(['Travel',len+' / '+limit+' ft'],['Final gap',delta(l,t)+' ft'])+(error?warn(error):box('Bank available','Consume A’s marker, not the top. Exclude it from the attack. Ignore partial cover, keeping moving-cover penalties.'))+'</div></div>';
},{
 'Short bank':()=>[{bx:1,by:1,ax:1,ay:4,lx:3,ly:4,tx:4,ty:4,sight:true,clear:true,parked:true},'Short bank · 25 ft.'],
 'Long bank':()=>[{bx:1,by:1,ax:1,ay:7,lx:6,ly:7,tx:7,ty:7,sight:true,clear:true,parked:true},'Long bank · 55 ft.'],
 'Kick away':()=>[{parked:false},'The enemy took an action to remove the bank.']
});
const devDie=()=>6+2*steps(lv,5,11,17);
tool('e101',[S('mode','Move',['Swallow the name','Partial Devour','True Devour','Eat the Name','Saw hit','Blood-Fed Engine'],1),C('core','Eligible core in reach, attempt open',true),C('own','Personally defeated this bearer',true),C('ok','Unique core and agreement recorded'),N('cr','Target CR',12,0,40),N('prof','Known PB · 0 uses CR',0,0,20),N('roll','Check or save total',15,-50,120),C('lr','Spend Legendary Resistance if needed'),C('hero','Hero form active'),C('once','First extra die available',true),N('blood','Blood to spend',2,1,6)],p=>{
 let k=p.mode,min=[1,11,18,18,1,3][k],die=devDie();
 if(lv<min)return lock(min,'This option');
 if(k===4){
  if(p.hero&&lv<13)return lock(13,'Hero of Hell');
  let d=2*p.hero+Number(p.once);
  return box('Saws already running','1d8'+sign(m)+(d?' + '+diePool(d,die):'')+' · '+fmt(avg(1,8,m)+avg(d,die))+' mean on a normal hit. A critical doubles the dice alone.');
 }
 if(k===5)return p.blood>pb?warn('Over the Blood cap'):pay(1)+(ce>=1?box(dmg(p.blood,die),'Spend '+p.blood+' held Blood. Stop at maximum HP.'):'');
 if(!p.core||(!p.own&&k!==1))return warn('No eligible attempt','Confirm custody and any personal defeat requirement.');
 if(k>=2&&!p.ok)return warn('Agree on the scope and way back first');
 let cost=[1,4,10,Math.max(12,ce)][k],target=k===1?10+(p.prof||2+Math.floor(p.cr/4)):dc;
 if(ce<cost)return pay(cost);
 if(!k)return pay(cost)+box('One minute or end of scene','Speech within 30 ft only. Use before the end of your next turn.');
 let resist=k===1?p.roll<target:p.roll>=target;
 return pay(cost)+metrics([k===1?'Check DC':'CHA save DC',target],['Result',resist?'Resisted':p.lr?'Resistance used':'Devoured'])+(k===1?box(resist||p.lr?'No removal':'24 hours',resist||p.lr?'Mark this attempt spent.':'One active instance of this Name within 60 ft also loses it through your next turn.'):box(resist||p.lr?(k===2?'Partial · 7 days':'Partial · 24 hours'):'True · until restoration',k===2?'After 10 uninterrupted actions.':'Use the lower save with disadvantage. Lose all CE and gain two exhaustion.'));
});
scenario('e101','Load the shortcut · L18',18,5,{mode:3,ok:true,roll:19},1,31);
sheet('e101','Record a single bearer. Log the result after resolving the attempt above. Save the record to take the exact wording to your next session.',[T('name','Fear Name','Bearer and true name'),T('victor','Defeated by','Character'),T('scope','Affected feature or concept','Who changes and how'),T('keep','Preserved facts','What stays true'),T('stat','Opposition','PB or CHA and final total'),T('start','Started','Scene or time'),S('kind','Outcome',['Spoken name · 1 minute or scene','Partial · 24 hours','Partial · 7 days','True · until restored','No removal']),T('end','Expiry or restoration','Exact time or agreed remedy'),C('agree','Scope agreed where required'),C('spent','Major attempt spent')],p=>box(safe(p.name)||'Choose the bearer',p.spent?'Major attempt spent. No second bite.':'Minor speech loss leaves the substantial attempt open.'),{
 'Record outcome':p=>{
 if(!p.name||!p.victor||!p.start||!p.scope||!p.end)return 'Enter the Name, victor, change, start and end condition.';
 if(p.kind&&p.spent)return 'Major attempt already spent. Begin a new sheet for a new core.';
 if(p.kind===3&&(!p.agree||!p.keep))return 'Record the preserved facts and obtain agreement.';
 const label=['Spoken','24 hours','7 days','True','No removal'][p.kind];
 return [{spent:p.spent||!!p.kind},[p.name,p.victor,p.start,label,p.scope,p.keep,p.stat,p.end].filter(Boolean).join(' · ')]
 }
});
const tankMax=()=>Math.max(0,lv+m)*(lv>=20?2:1);
tool('e113',[S('use','Move',['Bolt','Grenade','EMP','Leech','Healing Pulse','Tether','Ionic Freeze','Ionic Drain','Lightning Storm','Ionic Storm','Empire Thunderhead','Karmic Overload']),N('tank','Current Charge',3,0,120),S('boost','Bolt or Tether',['No Charge','Extra die or 40-ft pull','Huge target · Tether only']),C('waive','Use daily Ionic Storm waiver'),C('sky','Open line to sky',true)],p=>{
 let k=p.use,t=tankMax(),gate=[1,3,6,9,9,11,13,13,15,18,18,1][k],b=Number(!!p.boost);
 if(lv<gate)return lock(gate,'This move');
 if(p.tank>t)return warn('Above maximum','Reduce current Charge to '+t+' or less.');
 if(!k&&p.boost===2)return warn('Choose the Bolt die or no Charge');
 if(k===9&&!p.sky)return warn('No open sky');
 if(k===9&&p.waive&&lv<20)return lock(20,'Charge waiver');
 if(k===11&&p.tank<6)return warn('Overload needs at least six Charge');
 let price=[1,1,2,1,1,1,4,4,6,8,10,2][k],spend=[b,1,0,0,2,b,3,3,4,p.waive?0:6,8,p.tank][k];
 if(p.tank<spend||ce<price)return warn('Cannot pay both costs',price+' CE and '+spend+' Charge needed. No resources spent.');
 return pay(price)+metrics(['Charge cost',spend],['Remaining',(p.tank-spend)+' / '+t])+box([dmg(2+b,8),dmg(3,8),'20 ft or 10 ft',dmg(3,8),dmg(3,8),['20 ft · Large','40 ft · Large','20 ft · Huge'][p.boost],dmg(6,8),dmg(5,8),dmg(5,10)+' per strike',dmg(12,10),dmg(8,10),dmg(Math.floor(p.tank/2),8)][k],['Attack replacement. Pay before rolling.','DEX half.','STR success still moves 10 ft.','Only on the Leech path. On actual HP loss restore up to two Charge.','Only if Heal was chosen today.','STR negates. A fixed anchor moves you 60 ft without Charge.','CON half, restrained on failure.','CON half. Heal from one enemy only.','Focus and one bonus action per strike, up to three.','Others within 5 ft take 4d10 once.','DEX half once per creature across up to '+pb+' points.','Feat required. CON half. Keep the pack.'][k]);
});
scenario('e113','Load an empty tank · L3',3,3,{tank:0},1,9);
sheet('e113','Record one action or attack at a time. Use Ordinary supply only at a substantial external source. Keep CE here separately from the calculator. Use the active grid only once per scene for a full refill. Set the transfer amount before drawing.',[N('tank','In body',0,0,120),N('stock','Pack stock',2,0,6),N('qty','Units to transfer',2,1,6),N('fuel','CE on sheet',11,0,999),C('grid','Full refill used this scene'),C('city','Operating city grid in reach')],p=>metrics(['Tank',p.tank+' / '+tankMax()],['Pack',p.stock+' / '+pb],['Base shots',p.fuel],['Boosts now',Math.min(p.fuel,p.tank)])+(p.tank>tankMax()||p.stock>pb?warn('Correct the starting inventory'):''),{
 'Transfer':p=>p.stock>pb||p.qty>p.stock||p.qty+p.tank>tankMax()?'Check stock and tank room.':[{stock:p.stock-p.qty,tank:p.tank+p.qty},'Action · moved '+p.qty+' into the tank.'],
 'Base Bolt':p=>p.fuel<1?'Need 1 CE.':[{fuel:p.fuel-1},'Attack · spent 1 CE, no Charge.'],
 'Boost Bolt':p=>!p.fuel||!p.tank?'Need 1 CE and 1 Charge.':[{fuel:p.fuel-1,tank:p.tank-1},'Attack · 3d8 Bolt paid.'],
 'Grenade':p=>lv<3||!p.fuel||!p.tank?'Needs level 3, 1 CE and 1 Charge.':[{fuel:p.fuel-1,tank:p.tank-1},'Action · Grenade paid.'],
 'Ordinary supply':p=>p.tank>=tankMax()?'No room in the tank.':[{tank:Math.min(p.tank+pb,tankMax())},'Action · external supply added '+Math.min(pb,tankMax()-p.tank)+' Charge.'],
 'City turn start':p=>lv<20||!p.city||p.tank>=tankMax()?'Need level 20, an operating grid and room.':[{tank:p.tank+1},'Start of turn · one grid point. Use once per round.'],
 'Grid refill':p=>!p.city||p.grid||p.tank>=tankMax()?'Needs a live grid, room and an unused refill.':[{tank:tankMax(),grid:true},'Action · city refill used for the scene.'],
 'Overload feat':p=>p.fuel<2||p.tank<6||p.tank>tankMax()?'Needs 2 CE and six or more legal Charge.':[{tank:0,fuel:p.fuel-2},'Action · '+Math.floor(p.tank/2)+'d8 Overload.'],
 'New scene':()=>[{grid:false,city:false},'New scene · verify a live city grid before drawing. Tank and pack unchanged.'],
 'Start new day':()=>[{tank:tankMax(),grid:false,fuel:cap},'New day and scene · tank and CE restored. Pack unchanged.']
});
const massMax=()=>(pb+(lv>=11?4:2))*(lv>=20?2:1),chainCap=()=>lv<3?0:lv>=15?12:10;
tool('e118',[N('chain','Pre-hit Chain',6,0,12),S('form','Weapon',['Reaper','Axe','Spear','Maw','Volley'],1),N('stat','STR or DEX modifier',5,-5,15),S('event','Resolve',['Hit','Critical','Miss','Sever · failed STR','Sever · passed STR','Hitless own turn ends','Carnage Storm']),C('quick','Target has yet to act'),C('finish','Spend Chain on Finale'),C('loose','Unleashed active'),C('used','Cascade already used'),N('failed','Storm enemy failures',2,0,40)],p=>{
 const limit=chainCap(),k=p.event,v=p.chain,w=p.form,sever=k===3||k===4,crit=k===1;
 if(v>limit)return warn('Pre-hit cap is '+limit);
 if(lv<18&&(k===6||p.loose))return lock(18,k===6?'Carnage Storm':'Unleashed');
 if(lv<3&&((w===4&&k<5)||sever))return lock(3,'Volley and Sever');
 if(k===6)return pay(10)+(ce>=10?box('12d10 · Chain '+Math.min(limit,v+p.failed*2),p.failed?'Keep Chain through this turn. No Cascade.':'No upkeep credit. Check at turn end.'):'');
 if(k===5||k===2)return box('Chain '+(k===2&&p.loose?v:0),k===2&&p.loose?'Protected from this miss. Still clear after your hitless turn.':'Chain reset.');
 if(sever&&(w===4||p.finish))return warn('Sever requires a melee hit and replaces Finale');
 if(p.finish&&(v<6||lv<13))return warn('Finale needs level 13 and six pre-hit Chain');
 let after=p.finish?0:Math.min(limit,v+(sever?(k===3?2:1):p.quick?2:1)),a=(crit?2:1)*(w===4?2:1),b=[8,12,10,8,8][w],c=p.finish?v*(crit?2:1):0;
 return metrics(['Crit faces before hit',v>=3?'19–20':'20'],['Chain after',after],['Cascade',after>=4&&lv>=6&&!p.used?'Available':'No'],['Speed after',after>=6?'+10 ft':'Normal'])+(sever?box('All damage forgone',k===3?'Disrupt the weapon. Record this wielder.':'Weapon stays. Record this wielder.'):box(diePool(a,b,p.stat)+(c?' + '+diePool(c,10):''),fmt(avg(a,b,p.stat)+avg(c,10))+' mean before defenses.'+(crit?' If Flash confirms, triple the actual critical damage.':'')+(p.finish?' No gain on this hit.':'')));
});
scenario('e118','Load a critical Finale · L15',15,5,{chain:9,event:1,finish:true});
const weapons=['Reaper','Axe','Spear','Maw','Volley'],prices=[1,2,2,2,2];
function loadout(p){
 let items=weapons.filter((s,j)=>p['w'+j]),boosts=weapons.filter((s,j)=>p['b'+j]),cost=prices.reduce((t,v,j)=>t+v*p['w'+j],0)+3*p.twin+2*boosts.length;
 let error=!items.length?'Prepare a weapon':p.w4&&lv<3?'Volley needs level 3':p.twin&&(lv<11||items.length<2)?'Twin Fangs needs level 11 and two paid weapons':boosts.length&&(lv<20||boosts.length>4||boosts.some(x=>!items.includes(x)))?'Prime up to four different prepared weapons at 20':cost>massMax()?'Over budget':'';
 return {items,boosts,cost,error};
}
sheet('e118','Build your daily loadout. On commitment, record which weapons are primed. Check the saved entry when you use one. Each prime remains paid for the day.',[...weapons.map((v,j)=>C('w'+j,v+' · '+prices[j],j===0)),C('twin','Twin Fangs · 3'),...weapons.map((v,j)=>C('b'+j,'Prime '+v+' · 2'))],p=>{
 let {items,boosts,cost,error}=loadout(p);
 return metrics(['Committed',cost+' / '+massMax()],['Unspent',massMax()-cost],['Primed',boosts.length+' / 4'])+(error?warn(error):box(items.join(' · '),p.twin?'Two simultaneous forms, no free attack.':'One ordinary form at a time.'));
},{
 'Spear and Maw':()=>lv<11?'Available at level 11.':[{w0:true,w1:false,w2:true,w3:true,w4:false,twin:true,b0:false,b1:false,b2:false,b3:false,b4:false},'Twin example · 8 Mass.'],
 'Prime four':()=>lv<20?'Priming requires level 20.':[{w0:true,w1:true,w2:true,w3:true,w4:true,twin:true,b0:true,b1:true,b2:true,b3:true,b4:false},'Fully allocated · 20 Mass.'],
 'Commit':p=>{let {items,boosts,cost,error}=loadout(p);return error||[{},cost+' Mass · '+items.join(', ')+(p.twin?' · Twin Fangs':'')+(boosts.length?' · Primed '+boosts.join(', '):'')]}
});
const heatFloor=()=>lv>=20?3:0;
const heatStatus=h=>metrics(['Heat',h],['Self vs fire',h>=5?'Immune':'Resistant'],['White Flame',lv>=11&&h>=8?'Active':'Off'],['Next bolt',diePool(2+Number(lv>=6&&h>=5)+2*(lv>=18&&h===10),8)+' base'])+(h===10&&lv>=18?warn('End-turn risk · '+pb+' damage','Vent or spend Heat before the end of your turn.'):'' );
tool('e120',[S('move','While aflame',['Dump Heat','Bolt','Sculpt','Plasma','Nova · fire','Nova · radiant','Catch','Corridor','Vent']),N('heat','Heat before',8,0,10),N('packet','Incoming damage',26,0,999),N('roll','Reduction dice sum',9,2,24),C('big','Cover the landing · 3 Heat'),C('pass','Thermal Updraft',true),C('fire','Incoming fire',true),C('star','First fire technique this round',true),S('res','Target fire defense',['Ordinary','Resistant','Immune'])],p=>{
 const k=p.move,min=[3,1,6,11,18,18,9,13,18][k],h=p.heat,f=heatFloor(),cost=[2+Number(p.big),0,0,0,0,0,1,1,2][k],price=[0,0,2,4,10,10,0,0,0][k],nova=k===4||k===5;
 if(lv<min)return lock(min,'This option');
 if(h<f)return warn('Aflame floor is '+f);
 if(k===0&&p.big&&lv<15)return lock(15,'Extra reduction');
 if((nova||k===8)&&h!==10)return warn('Requires Heat 10');
 if(h-cost<f)return warn('Cannot spend through the floor','Only '+(h-f)+' Heat available.');
 if(k===0){
 if(p.roll<cost||p.roll>8*cost)return warn('Enter a possible '+cost+'d8 result');
 let left=Math.max(0,p.packet-p.roll-pb),res=p.fire&&p.pass;
 return metrics(['Fly with passenger',(lv>=20?90:50)/(p.pass?1:2)+' ft'],['After shield',left],['Passenger takes',Math.floor(left/(res?2:1))])+box('Reaction · '+cost+' Heat','Reduce by '+(p.roll+pb)+(res?', then apply fire resistance.':'.')+(p.big?' Move up to 10 ft after damage.':''))+heatStatus(h-cost);
 }
 if(k>=6)return box(['Catch · Reaction','Corridor · Dash','Vent · Bonus action'][k-6],cost+' Heat paid.')+heatStatus(h-cost);
 if(ce<price)return pay(price);
 let fire=k!==5,s=k<=2?8:10,n=[0,2,4,6,12,12][k]+Number(k===1&&lv>=6&&h>=5)+(fire?2*(lv>=18&&h===10)+Number(lv>=20&&p.star):0),def=fire?Math.max(0,p.res-Number(lv>=11&&h>=8)):0;
 return pay(price)+box(dmg(n,s),['Normal','Resisted','Immune'][def]+' · before defenses. '+(nova?'CON half. Reset to '+f+' Heat. Gain one exhaustion unless waived.':k===1?'On hit.':'DEX success avoids damage.'))+heatStatus(nova?f:h);
});
scenario('e120','Load a passenger rescue · L11',11,5,{});
sheet('e120','Track while aflame. At each own turn start, use Start turn once. At the start of another creature’s turn clear only the individual turn tally. Enter actual fire damage after defenses. Start the first turn with cooling disabled.',[N('h','Heat',8,0,10),N('total','This turn’s damage',0,0,999),N('damage','Next fire packet',10,0,999),C('fire','In significant flame'),C('warm','First turn or dealt fire since own start',true),C('closed','Gain already used this turn')],p=>p.h<heatFloor()?warn('Ignite to the protected floor first'):heatStatus(p.h)+box('Spendable · '+(p.h-heatFloor()),p.closed?'No more damage-based Heat this turn.':'Need '+Math.max(0,10-p.total)+' more fire damage this turn.'),{
 'Ignite':p=>[{h:Math.max(heatFloor(),p.h)},'Ignition · pay 1 CE and your bonus action.'],
 'Start turn':p=>{let h=Math.min(10,Math.max(heatFloor(),p.h-Number(!p.warm))+Number(p.fire));return [{h,total:0,closed:false,warm:false},'Own start · cooling then flame · '+h+' Heat.']},
 'Other turn':()=>[{total:0,closed:false},'New individual turn. Round history retained.'],
 'Add packet':p=>{if(p.h<heatFloor())return 'Raise Heat to the floor first.';let total=Math.min(999,p.damage+p.total),gain=!p.closed&&total>=10;return [{total,warm:p.warm||!!p.damage,closed:p.closed||gain,h:Math.min(10,p.h+Number(gain))},p.damage+' actual fire · '+(gain?'threshold reached':'no new Heat')+'.']},
 'Dump 2':p=>lv<3||p.h-2<heatFloor()?'Need flight and two spendable Heat.':[{h:p.h-2},'Passenger shield · 2 Heat.'],
 'Dump 3':p=>lv<15||p.h-3<heatFloor()?'Need level 15 and three spendable Heat.':[{h:p.h-3},'Cover the landing · 3 Heat.'],
 'Catch or corridor':p=>lv<9||p.h<=heatFloor()?'Need level 9 and one spendable Heat.':[{h:p.h-1},lv>=13?'Catch or corridor · 1 Heat.':'Catch · 1 Heat.'],
 'Vent':p=>lv<18||p.h<10?'Vent at 10 from level 18.':[{h:8},'Vent · bonus action.'],
 'Nova':p=>lv<18||p.h<10||ce<10?'Need level 18, 10 Heat and 10 CE.':[{h:heatFloor(),closed:true},'Spend 10 CE. Mark fire dealt if applicable. Check exhaustion.']
});
const chaosMax=()=>pb+2*(lv>=20),chaosDie=()=>6+2*steps(lv,9,17,20);
tool('e121',[N('score','Current total',16,-60,100),N('dc','Target DC or AC',15,0,120),N('roll','Hex d6',1,1,6),N('prior','Prior reversals',1,0,99),C('same','Same cause and test, still active',true),C('auto','Natural face guarantees outcome'),C('red','Use Red Thread feat')],p=>{
 const floor=p.same?Math.min(4,p.prior+1):1,loss=Math.max(floor,p.roll),cost=1+Number(p.red),reverses=n=>!p.auto&&p.score>=p.dc&&p.score-Math.max(n,floor)<p.dc;
 if(cost>ce)return pay(cost);
 let odds=Array.from({length:6},(_,j)=>reverses(j+1)).filter(Boolean).length,changed=reverses(p.roll);
 return pay(cost)+metrics(['Floor',floor],['Subtract',loss],['New total',p.score-loss],['Flip odds',odds+' / 6'])+box(p.auto?'Natural outcome stands':changed?'Success becomes failure':p.score< p.dc?'Already failed':'Still succeeds',changed?'Record reversal '+(p.same?p.prior+1:1)+'. Keep the original expiry on repeats.':'Do not advance the accident.')+box('No Instability','Hex is a reaction and always uses d6. Current Chaos pool capacity is '+diePool(chaosMax(),chaosDie())+'.');
});
scenario('e121','Load the loose latch · L1',1,3,{});
const surgeText=['','Gravity hiccup · DEX or prone','Chromatic backlash · 2d8 force','Stolen seconds · bonus action','Probability fog · incoming disadvantage','Echo cast · reuse last face','Matter itch · animate object','Dividend · recover one die up to cap','Wild doubling · next general adjustment'];
function instability(p,k){
 let bill=[0,0,5,6,12,10,0][k],gate=[1,6,13,15,18,20,1][k],price=[1,1,0,0,p.pool,0,1][k],gain=[p.wild?2:1,1,1,2,p.pool,5,1][k];
 if(lv<gate)return 'Requires level '+gate+'.';
 if(p.pool>chaosMax())return 'Dice above cap. Update stock or take a long rest.';
 if(p.pool<price||!gain||p.cash<bill)return 'Insufficient dice or CE.';
 if(k===5&&p.done)return 'Scene change already used today.';
 const surge=p.i>=5,ground=surge&&p.ground,result=surge&&!ground?p.face:0;
 if(ground&&(p.used||k===2||k===6))return 'Grounding needs an unused reaction and daily feat. Uncheck diversion.';
 let pool=Math.min(chaosMax(),p.pool-price+Number(result===7)),next=p.i+gain,event=next>=10;
 let line=['Adjust','Collapse','Wound','Localized Reality','No More','Scene change','Reaction feat'][k]+' · '+price+' dice · '+bill+' CE · '+p.i+' → '+next+'. '+(surge?(ground?'Surge diverted.':surgeText[result]+'.'):'No Surge.')+(event?' Event at 10. Warp the scene, reset to 0.':'');
 return [{pool,i:event?0:next,wild:(p.wild&&k!==0)||result===8,ground:false,used:p.used||ground,done:p.done||k===5,cash:p.cash-bill},line];
}
sheet('e121','For a payment starting at 5 or more, enter the d8 rolled for its Surge. Read the result after resolving the move. Track remaining CE separately here. Manually check range, reactions and round limits.',[N('i','Instability',4,0,9),N('pool','Chaos Dice left',3,0,8),N('cash','CE on sheet',20,0,999),N('face','Surge d8',7,1,8),C('wild','Wild doubling pending'),C('ground','Divert this Surge with feat'),C('used','Diversion used today'),C('done','Scene change used today'),T('why','Accident and expiry','Latch · gate check · round 8')],p=>metrics(['Instability',p.i+' / 10'],['Dice',p.pool+' / '+chaosMax()],['Next adjustment',diePool(p.wild?2:1,chaosDie())],['Next payment',p.i>=5?'Surge owed':'No Surge'])+(p.pool>chaosMax()?warn('Above cap · set current dice or take a long rest'):box('Rest preserves '+p.i+' Instability','A Hex costs CE alone. A No More payment would add '+p.pool+' Instability.')),(Object.fromEntries([...['Adjust','Collapse','Wound','Localized Reality','No More','Scene change','Reaction feat'].map((label,k)=>[label,p=>instability(p,k)]),['Novice example',()=>[{pool:2,i:0,cash:cap,wild:false,used:false,ground:false,done:false,why:''},'Fresh novice · start at 0 Instability.']],
 ['Long rest',p=>[{pool:chaosMax(),cash:cap,wild:false,ground:false,used:false,done:false,why:''},'Rest · pool '+chaosMax()+', Instability stays '+p.i+'.']]])));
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
