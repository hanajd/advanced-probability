// Each off-diagonal cell either holds for every sequence or points to a worked counterexample.
const implications=[
 [null,true,'spike',true],
 ['independent',null,'spike',true],
 ['moving',true,null,true],
 ['sign','sign','copy',null]
];
let exampleSearch='',exampleTopic='all';
const skPages=tabs.guide.filter(p=>p.series==='SK');
function readingOrder(){
 if(here==='skorokhod'||record().series)return skPages;
 return tab()==='guide'?visible().filter(p=>!p.series):visible();
}
function skLink(){
 return link('skorokhod',icon('book')+Z('Skorokhod 构造与证明 · '+skPages.length+' 题',skPages.length+' Skorokhod constructions and proofs')+icon('next'),'skLink');
}
function experiment(id){
 const guide={'ex-moving':'g-modes','ex-mean':'g-independence','sk-01':'g-skorokhod'}[id];
 return guide?loc(P[guide].body).match(/<figure [^>]*class="experiment"[^>]*>[\s\S]*?<\/figure>/)?.[0]||'':'';
}
function skIndex(){
 const sections=Object.entries(DB.skGroups).map(([id,name])=>{
  const ls=skPages.filter(p=>p.group===id);
  return '<section><h2>'+loc(name)+'<small>'+ls.length+'</small></h2>'+ls.map(p=>
   link(p.id,'<span class="exCode">'+code(p)+'</span><span>'+title(p)+'</span>'+icon(state.done.includes(p.id)?'check':'right'),'exRow')).join('')+'</section>';
 }).join('');
 return '<div class="exIndex skIndex"><h1>'+title(record())+'</h1>'+
  '<p class="exIntro">'+Z('已知分布，先写分位数。已知弱收敛，先取几乎处处收敛的副本。','Given a distribution, write down its quantile. Given weak convergence, take copies that converge almost surely.')+'</p>'+
  detail(icon('bulb')+Z('考场上第一步怎么写？','How to start the proof'),math(loc(DB.skIntro)),false,'hint')+
  '<div id="exampleRows">'+sections+'</div>'+
  '<div class="tags">'+abr('weak')+abr('quantile')+link('g-skorokhod',Z('回看表示定理的证明','Proof of the representation theorem'),'chip')+'</div></div>';
}
function skBody(p){
 const intro=link('skorokhod',icon('back')+Z('例题目录','All examples'),'inline')+'<span>'+loc(DB.skGroups[p.group])+'</span>';
 const tags=p.see.filter(id=>P[id].tab==='cards').map(id=>abr(id)).join('');
 const proof=solution(p)+'<section class="exRepair"><h2>'+icon('check')+Z('解题要点','Key point')+'</h2>'+math(loc(p.reminder))+'</section>'+experiment(p.id);
 return '<div class="skTrail">'+intro+'</div><div class="statement">'+math(loc(p.prompt))+'</div>'+
  '<div class="tags">'+icon('book')+tags+'</div>'+detail(icon('list')+Z('查看构造与分步证明','Show construction and proof'),proof,view[p.id]??false,'answer');
}
function implicationTable(){
 const names=DB.modeRows.map(row=>loc(row[0]));
 const short=Z(['a.s.','依概率','Lᵖ','依分布'],['a.s.','Prob.','Lᵖ','Law']);
 const cells=implications.map((row,i)=>'<tr><th scope="row" title="'+names[i]+'">'+short[i]+'</th>'+row.map((target,j)=>{
  if(i===j)return '<td class="self">—</td>';
  if(target===true)return '<td class="holds"><span aria-label="'+Z('成立','Holds')+'">✓</span></td>';
  const p=P['ex-'+target],hint=esc(names[i]+Z(' 不能推出 ',' does not imply ')+names[j]+' · '+code(p)+' '+rawTitle(p));
  return '<td><a href="#'+p.id+'" title="'+hint+'" aria-label="'+hint+'">'+code(p)+'</a></td>';
 }).join('')+'</tr>').join('');
 return '<table class="implications" aria-label="'+Z('同一概率空间上向同一目标的四种收敛','Four modes of convergence to the same target on one space')+'"><thead><tr><th scope="col">'+Z('已知 ↓','From ↓')+'</th>'+short.map((s,i)=>'<th scope="col" title="'+names[i]+'">'+s+'</th>').join('')+'</tr></thead><tbody>'+cells+'</tbody></table>';
}
function exampleRows(){
 const visible=tabs.examples.filter(p=>(exampleTopic==='all'||(exampleTopic==='core'?p.level==='Core':p.group===exampleTopic))&&
  (/^E\d\d$/i.test(exampleSearch.trim())?code(p)===exampleSearch.trim().toUpperCase():match(p,exampleSearch)));
 const sections=Object.keys(DB.exampleGroups).map(g=>{
  const cases=visible.filter(p=>p.group===g);
  if(!cases.length)return '';
  return '<section><h2>'+loc(DB.exampleGroups[g])+'<small>'+cases.length+'</small></h2>'+cases.map(p=>
   link(p.id,'<span class="exCode">'+code(p)+'</span><span>'+part(p,0)+'<small>'+title(p)+(p.level==='Core'?'<b>'+Z('核心','Core')+'</b>':'')+'</small></span>'+icon(state.done.includes(p.id)?'check':'right'),'exRow')).join('')+'</section>';
 }).join('');
 return '<div class="exCount" role="status">'+Z('共 '+visible.length+' 例',visible.length+' of '+tabs.examples.length+' examples')+'</div>'+ (sections||'<p class="muted">'+Z('没有匹配的反例，试试清除筛选。','No matches. Try clearing the filters.')+'</p>');
}
function exampleIndex(){
 const options={all:['All topics','全部主题'],core:['Core only','只看核心'],limits:['Modes & UI','收敛与 UI'],conditioning:['Conditioning','条件期望'],independence:['Independence','独立与预测'],weak:['Weak limits','弱收敛'],moments:['Moments','矩与积分']};
 return '<div class="exIndex"><h1>'+title(record())+'</h1>'+
  '<p class="exIntro">'+Z('行是已知条件，列是要证的结论。✓ 表示能推出，点编号看反例。','Read from row to column. A check means the implication holds. Select a number for a counterexample.')+'</p>'+
  implicationTable()+'<p class="exNote">'+Z('同一空间、同一目标，0 &lt; p &lt; ∞。若极限为常数，依分布收敛也推出依概率收敛。','Same space and target, 0 &lt; p &lt; ∞. Convergence in law to a constant also gives convergence in probability.')+'</p>'+
  skLink()+'<div class="exTools"><label>'+icon('search')+'<input type="search" id="exampleQuery" aria-label="'+Z('搜索反例','Search counterexamples')+'" placeholder="'+Z('搜反例、题号或概念','Search cases')+'" value="'+esc(exampleSearch)+'"></label>'+
  '<select id="exampleTopic" aria-label="'+Z('筛选反例','Filter examples')+'">'+Object.entries(options).map(([id,name])=>'<option value="'+id+'"'+(id===exampleTopic?' selected':'')+'>'+loc(name)+'</option>').join('')+'</select></div>'+
  '<div id="exampleRows">'+exampleRows()+'</div></div>';
}
function exampleBody(p){
 // Reuse the exact experiment and controls from the matching theory section.
 const cards=p.see.filter(id=>P[id].tab==='cards');
 const more=skPages.filter(s=>s.see.includes(p.id));
 return '<div class="exQuestion">'+link('counterexamples',icon('back')+Z('反例索引','Index'),'inline')+'<p>'+part(p,0)+'</p></div>'+
  solution(p)+experiment(p.id)+'<section class="exRepair"><h2>'+icon('check')+Z('正确结论与适用条件','What holds and when')+'</h2>'+math(loc(p.repair))+'</section>'+
  '<div class="tags">'+icon('book')+cards.map(id=>abr(id)).join('')+'</div>'+
  more.map(s=>link(s.id,code(s)+' · '+title(s)+icon('next'),'skLink')).join('');
}
