'use strict';
(()=>{
function simulate(l,c,p,a,r){
 if(![l,c,p,a,r].every(Number.isSafeInteger)||l<1||l>20||c<0||p<1||a<1||r<0||r>c)return 'Enter whole numbers, level 1–20, positive troop counts and a reserve between zero and starting CE.'
 let pb=Math.ceil(l/4)+1, cap=l<6?pb:5*l,groups=Math.ceil(p/pb),prep=2*groups,fee=n=>Math.max(0,Math.ceil(n/pb)-1)
 if(p>cap||a>p)return 'At level '+l+' prepare at most '+cap+' and deploy no more than you prepared.'
 if(c-r<prep)return 'Preparation costs '+prep+' CE. Short by '+(prep-c+r)+' CE after protecting the reserve.'
 let left=c-prep, cost=fee(a), rounds=cost?Math.floor((left-r)/cost):null,rows=[],n=a
 for(let i=1;i<=6;i++){
  n=Math.min(n,(left-r+1)*pb)
  let paid=fee(n);left-=paid
  rows.push([i,n,paid,left])
 }
 return {pb,cap,groups,prep,seconds:groups*6,cost,rounds,rows}
}
const $=k=>document.getElementById(k), ids=['lv','ce','prep','active','reserve']
function update(){
 let v=simulate(...ids.map(id=>$(id).valueAsNumber))
 if(typeof v==='string'){$('cost').textContent=v;return}
 $('cost').innerHTML='<b>PB '+v.pb+' · capacity '+v.cap+' · '+v.groups+' groups · '+v.seconds+' seconds · '+v.prep+' CE to prepare</b><p>'+v.cost+' CE per round at requested strength. '+(v.rounds===null?'No recurring cost for this squad.':v.rounds+' full rounds before downsizing.')+'</p><div class="scroll"><table><thead><tr><th>Round</th><th>Soldiers</th><th>Upkeep</th><th>CE left</th></tr></thead><tbody>'+v.rows.map(row=>'<tr>'+row.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
for(let k of ids)$(k).addEventListener('input',update)
for(let [k,a,r] of [['full',55,0],['scouts',20,0],['save',55,10]])$(k).onclick=()=>{ids.forEach((x,i)=>$(x).value=[11,75,55,a,r][i]);update()}
update();
})();
