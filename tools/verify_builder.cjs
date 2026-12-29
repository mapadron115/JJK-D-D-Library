/* Offline regression tests for the character sheet. Run with Node.js.
   Load the actual calculation functions with a small, deterministic character
   instead of needing a browser, network access or any saved character files. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.resolve(__dirname,'..',file),'utf8');
const html=read('builder.html');
let level=1,classes=[],techniques=[],refinement=300;
const context=vm.createContext({
  window:{},char:{get level(){return level}},
  classLevelCount:name=>classes.filter(v=>v===name).length,
  classesTaken:()=>[...new Set(classes)],getTechniques:()=>techniques.map(id=>({id})),
  pb:lv=>2+Math.floor((lv-1)/4),mod:v=>Math.floor((v-10)/2),
  abilitiesAt:()=>({STR:16,DEX:14}),ceManipTier:()=>0,ceModNow:()=>5,
  hasCEPool:()=>true,hasSiphon:()=>techniques.includes('e036'),martialDieFor:()=>null,
  refinementPts:()=>refinement
});
for(const f of ['data/class_features.js','data/dossier_levels.js','assets/technique-rules.js','assets/false-dawn.js']){
  vm.runInContext(read(f),context,{filename:f});
}
for(const name of ['qrBucket','qrInfer','qrFixedCE','qrOneLiner','qrAttackStats','collect21','domainAction','domainRadius','domainBaseCost','opening21']){
  const start=html.indexOf('function '+name+'(');
  assert(start>=0,'Missing '+name);
  const first=html.indexOf('\n',start);
  const end=html.slice(start,first).trim().endsWith('}')?first:html.indexOf('\n}',first)+2;
  vm.runInContext(html.slice(start,end),context,{filename:'builder.html#'+name});
}
context.rules21=context.window.RitualTechniques;
const thresholds={Warrior:[5,11,17,20],'Heavenly Restriction':[5,11,18,20],Scout:[5],Juggernaut:[5],Strategist:[],'Shikigami User':[],'Support Specialist':[]};
const extra=(name,n)=>thresholds[name].filter(x=>x<=n).length;
let checks=0;
function same(a,b,at){assert.equal(a,b,at);checks++}
context.window.CODEX=JSON.parse(read('data/codex.json'));
const copying=context.rules21.figures().find(t=>t.id==='alan-turing');
for (const name of ['Imitation','Rapid Execution']) {
  same(context.qrFixedCE(copying.features.find(f=>f.name===name).cost_line),null,name+' requires the model cost');
}
same(context.qrFixedCE('Bonus action · 1 CE'),1,'Terms fixed cost');
for(const [name,rows] of Object.entries(thresholds)){
  assert.ok(context.window.CLASS_FEATURES[name],name);
  for(level=1;level<=20;level++){
    classes=Array(level).fill(name);
    same(context.qrAttackStats().attacks,1+extra(name,level),name+' '+level);
  }
}
level=20;
for(const other of ['Scout','Juggernaut','Shikigami User']){
  for(let n=1;n<20;n++){
    classes=[...Array(n).fill('Warrior'),...Array(20-n).fill(other)];
    same(context.qrAttackStats().attacks,1+extra('Warrior',n)+extra(other,20-n),'Warrior '+n+' / '+other);
  }
}
for(level=1;level<=20;level++){
  classes=Array(level).fill('Warrior');
  techniques=['e024','e557'];
  const result=context.qrAttackStats();
  same(result.attacks,1+extra('Warrior',level),'conditional attacks are separate');
  const count=level>=11?3:level>=6?2:level>=3?1:0;
  same(result.conditional.length,count?2:1,'form availability');
  if(count)assert.ok(result.conditional.some(s=>s.includes('+'+count+' natural')));
}
for(level=1;level<=20;level++){
  const expected=level<6?0:level<11?1:2;
  const limits=context.rules21.tenShadowLimits(level);
  same(limits.freeCommands,expected,'Ten Shadows free commands at '+level);
  same(limits.slots,level<3?1:level<11?2:3,'Ten Shadows slots at '+level);
  const entries=[];
  for(const row of context.window.DOSSIER_LEVELS.e035.filter(r=>r.level<=level)){
    context.collect21((bucket,name,src,cost,one,meta)=>entries.push({bucket,name,meta}),{id:'e035'},row,'Ten Shadows');
  }
  const orders=entries.filter(e=>e.name==='Command a shadow');
  assert.deepEqual(orders.map(e=>e.bucket),['action','bonus','reaction']);
  const free=entries.filter(e=>/free command/i.test(e.name));
  same(free.length,expected?1:0,'One shared command allowance at '+level);
  if(expected)same(free[0].bucket,'free','Command timing at '+level);
  assert([...orders,...free].every(e=>e.meta==null),'Ordering a shadow must not spend CE');
}
level=20;
function quote(id,title){
  techniques=[id];
  const row=context.window.DOSSIER_LEVELS[id].find(x=>x.title===title);
  assert.ok(row,id+' '+title);
  let result;
  context.collect21((bucket,name,src,cost,one,meta)=>{result=[bucket,meta?.ce??null]}, {id},row,id);
  return result;
}
for(const [id,title,bucket,amount] of [
  ['e557','Webshot','action',1],['e042','Prayer Outside Time','free',1],
  ['e060','Battle Waltz','action',3],['e514','Double Feature','action',2],
  ['e263','Fangs of Orochi','action',null],['e026','Ratio','passive',null]
]){
  assert.deepEqual(quote(id,title),[bucket,amount],id+' '+title);checks++;
}
for(const title of ['Restocking Cycle','Infinite Floorplan'])same(quote('e162',title)[1],null,'CE ceiling');
for(refinement of [0,199,200,299,300,600,699,700,900,999,1000]){
  const title=context.window.DOSSIER_LEVELS.e046.find(t=>t.kind==='domain').title;
  assert.deepEqual(quote('e046',title),[refinement<200?'fullturn':refinement<1000?'action':'bonus',refinement<700?20:refinement<1000?15:9]);
  same(context.domainRadius(),refinement<300?30:refinement<600?60:refinement<900?90:120,'Domain radius');
}
// Exercise the same False Dawn decisions used in the sheet and in the dossier.
const trial=context.window.FalseDawn, caster={level:18,pb:6,mod:5,refinement:500};
const act=(f,action,inputs={},invalid=false)=>{
  let error='';
  trial.run(f,caster,{action,value:k=>String(inputs[k]??''),get:k=>({checked:!!inputs[k]}),
    finish:msg=>{f.last=msg},fail:msg=>{error=msg}});
  if(invalid)assert(error,'Expected input validation for '+action);
  else assert.equal(error,'');
};
const f=trial.blank(),other=trial.blank();
act(f,'roost');act(other,'flight');
same(trial.html(f,caster),trial.html(other,caster),'Private predictions share the same public view');
act(f,'reveal',{travel:-1},true);
act(f,'reveal',{travel:5});
same(f.watches.length,0,'Resolve attack before scoring');act(f,'resolve');
same(trial.score(f).night,1,'Five feet counts as Roost');
act(f,'flight');act(f,'guard');act(f,'signalRoost');
same(trial.score(f).dawn,1,'Lantern chooses movement');
act(f,'flight');act(f,'guard');same(f.guard,false,'Single use lantern');
act(f,'reveal',{travel:6});act(f,'resolve');
for(let i=0;i<4;i++){act(f,'flight');act(f,'reveal',{travel:10});act(f,'resolve')}
same(trial.score(f).stage,'apex','Six points close the Domain');
act(f,'missed');same(f.watches.length,7,'Scoring stops');
for(let i=0;i<9;i++)act(f,'round');
same(trial.score(f).stage,'apex','No premature Burnout');
act(f,'round');same(trial.score(f).stage,'complete','Burnout after ten rounds');
act(f,'undo');same(f.rounds,9,'Undo last round');
trial.rest(f,caster,true);
for(let i=0;i<6;i++)act(f,'missed');
same(trial.score(f).stage,'watcher','Six missed predictions end immediately');
act(f,'new');
act(f,'stop');act(f,'roost');
same(trial.score(f).stage,'interrupted','Early collapse stops the trial');
same(f.prediction,'','No prediction after collapse');
// Inactive selections remain stored so the player can switch back.
{
  const character={level:18,techniqueless:true,tlMode:{1:'feat',18:'feat'},tlFeat:{1:'Skilled',18:'Alert'}};
  let variant=null,pool=true;
  const grants=vm.createContext({char:character,hrV:()=>variant,hasCEPool:()=>pool});
  vm.runInContext(html.slice(html.indexOf('var TECHNIQUELESS_LEVELS='),html.indexOf('function applyTechniquelessASI(')),grants);
  for(const name of ['featSkillLiveName','featASILiveName']){
    const start=html.indexOf('function '+name+'(');
    vm.runInContext(html.slice(start,html.indexOf('\n}',start)+2),grants);
  }
  const count=()=>grants.techniquelessFeatEntries().length;
  same(count(),2,'Both unlocked grants apply');
  character.techniqueless=false;
  same(count(),0,'No grants with innate techniques');
  same(grants.featSkillLiveName('tl-1'),'','No inactive feat skills');
  same(grants.featASILiveName('tl-1'),'','No inactive feat ability increase');
  character.techniqueless=true;
  same(grants.featSkillLiveName('tl-1'),'Skilled','Stored feat returns');
  character.level=1;
  same(count(),1,'Level 18 grant is dormant');
  character.tlMode[1]='asi';
  same(count(),0,'ASI replaces a feat');
  character.tlMode[1]='feat';
  variant='rce';
  same(count(),0,'RCE Generation cannot use grants');
  variant=null;pool=false;
  same(count(),0,'No CE pool, no grants');
}
console.log(checks+' builder cases passed. Class attacks, timing, costs, Refinement, Ten Shadows and False Dawn verified.');
