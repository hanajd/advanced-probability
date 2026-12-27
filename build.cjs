'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {convert:fmt,theory,macros,formulas,bookMath}=require('./src/tex.cjs');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8'), content=name=>read('content/'+name), json=name=>JSON.parse(content(name+'.json'));
const draft=process.argv.includes('--preview');
const raw=(name,ext,zh=false)=>{const f=name+(zh?'.zh':'')+'.'+ext;return draft&&!fs.existsSync('content/'+f)?content(name+'.'+ext):content(f)};
const blocks=(name,zh=false)=>raw(name,'txt',zh).trim().split(/^@@/m).slice(1).map(s=>{const [h,...rest]=s.trim().split('\n');return [h.split('|'),rest.join('\n')]});
const pair=(en,zh)=>{const math=[...en.matchAll(/\\\[[\s\S]*?\\\]/g)].map(a=>a[0]);
 const cn=zh.replace(/@(\d+)@/g,(_,i)=>{assert(math[i-1],zh.slice(0,70));return math[i-1]});
 return [fmt(en),fmt(cn)]};
const pages={}, refs=json('links'),topics=json('topics'), quizzes=[];
const add=(id,tab,meta)=>{assert(!pages[id],id);pages[id]={id,tab,...meta}};
const byId=(a,b)=>{assert.deepEqual(a.map(x=>x[0][0]),b.map(x=>x[0][0]));return a.map(([h,s],i)=>[h,b[i][0],s,b[i][1]])};
const groups={A:['Continuity and measures','连续性与测度'],B:['Small events and tails','小事件与尾积分'],C:['Conditioning','条件期望与独立性'],D:['Convergence and limits','收敛与极限定理'],E:['Conditional expectation tools','条件期望的证明工具'],F:['Inequalities and limits','不等式、积分与极限']};
groups.G=['Conditional mean formulas','条件期望计算'];
const extra={products:['Tails and applications','尾积分与应用'],lln:['Laws of large numbers','大数定律'],clt:['CLT and delta method','中心极限定理与 Delta 方法']};
const names={...extra};
const prefix={applications:'a',sprint:'p',quick:'r',homework:'hw'};
const plan=json('plan');
const toHW=s=>'hw'+s.replace('.','-');
const order=['modes','arrows','weak','lindeberg','uc','ac','measure','density','cdf','event','ui','uniform-events','vitali','conditional-ui','ce','generator','independence','dom'];
const allCards=blocks('concept-cards');
order.push(...allCards.filter(([[id,a,b,g]])=>['E','F','G'].includes(g)).map(([[id]])=>id));
assert.deepEqual(allCards.map(x=>x[0][0]).sort(),[...order].sort());
for(const id of order){
 const [[,en,cn,g,answer,near,exercise],s]=allCards.find(x=>x[0][0]===id), a=s.split('\n');
 assert.equal(a.length,12,id);assert(['yes','no'].includes(answer));
 const parts=Array.from({length:6},(_,i)=>pair(a[2*i],a[2*i+1]));
 add(id,'cards',{name:[en,cn],answer,group:order.indexOf(id)<4?'D':g,parts,see:[...near.split(','),exercise.split('#')[1]]});
}
const modeRows=json('modes').map(([a,b,x,y,c,d])=>[[a,b],fmt('$'+x+'$'),fmt('$'+y+'$'),[c,d]]);
const notation=json('notation').map(([id,tex,a,b,c,d])=>{
 assert.equal(pages[id]?.tab,'cards',id);
 return [id,fmt('$'+tex+'$'),[a,b],[fmt(c),fmt(d)]];
});
const compare=json('compare').map(([id,tex,a,b,c,d])=>[id,fmt('$'+tex+'$'),[a,b],[c,d]]);
for(const key of Object.keys(prefix)){
 for(const [[n,en,topic,bank,level,special,hw],[,cn],a,b] of byId(blocks(key),blocks(key,true))){
  const A=a.split(/^%%$/m).map(x=>x.trim()),B=b.split(/^%%$/m).map(x=>x.trim()); assert.equal(A.length,B.length,n);
  const id=prefix[key]+n.replace('.','-'), cards=(refs[id]||'').split(' ').filter(Boolean);
  const see=[...cards,'g-'+topic,...bank.split(' ').map(k=>'q-'+k),...(hw?hw.split(' ').map(toHW):[])];
  if(key!=='homework')see.push((key==='quick'?'p':'r')+(special||n));
  const parts=A.map((t,i)=>pair(t,B[i]));
  if(key==='homework')assert([2,3].includes(parts.length),id);
  const correction=key==='homework'&&parts.length===3?parts.pop():undefined;
  add(id,key==='applications'?'sprint':key,{name:[en,cn],no:n,topic,level,correction,parts,see});
 }
}
for(const [[slug,lecture,pp,level,en,h],[,,,,cn,ch],a,b] of byId(blocks('review'),blocks('review',true))){
 names[slug]=[en,cn];
 const format=t=>theory(t.replace(/href="#([^"]+)"/g,'href="#g-$1"').replace(/<details class="proof" open>/g,'<details class="proof">'));
 const see=Object.values(pages).filter(x=>x.topic===slug).map(x=>x.id);
 add('g-'+slug,'guide',{name:names[slug],level,lecture,pp,topic:slug,lead:[h,ch],body:[format(a),format(b)],see:[...see,...topics[slug].slice(0,2).map(x=>'q-'+x)]});
}
const getTests=zh=>raw('recall','txt',zh).trim().split('\n').map(x=>x.split('\t'));
const qa=getTests(),qb=getTests(true);assert.equal(qa.length,qb.length);
qa.forEach(([topic,ans,a,b],i)=>{const [t,v,c,d]=qb[i];assert.equal(t,topic);assert.equal(v,ans);quizzes.push({topic,ans,q:[theory(a),theory(c)],why:[theory(b),theory(d)]})});
const bank=json('library'), zhBank=draft&&!fs.existsSync('content/library.zh.json')?[]:json('library.zh');
const zhMap=Object.fromEntries(zhBank.map(o=>[o.id,o]));
if(!draft)assert.deepEqual(zhBank.map(o=>o.id),bank.map(o=>o.id));
const bankIds=Object.values(topics).flat();assert.deepEqual([...bankIds].sort(),bank.map(o=>o.id).sort());
const cardOf={'A5.5':'stieltjes','A5.20':'stieltjes','A7.22':'stieltjes','A8.36':'stieltjes','A8.2':'marginals',T8:'projection',T3:'kernel',T4:'jensen',T5:'moment',T9:'tower',T10:'ce',T11:'quantile',T12:'weak',T15:'holder',D10:'kernel',D11:'generator',D3:'lln',D5:'mapping','A10.9':'weak-l1','A5.17':'density','A6.9':'holder','A8.23':'delta',T1:'independence',D1:'guac',D15:'conditional-ui',T13:'vitali',T14:'arrows','A8.33':'uc','A8.5':'cdf','A10.1':'measure',D6:'cdf','A6.10':'ui',T6:'dom',T7:'dom'};
const topicCards={independence:['independence','generator'],laws:['kernel','measure','ce'],'conditional-moments':['jensen','conditional-moment','conditional-ui'],limits:['mct','fatou','dom','conditional-ui'],projection:['projection','conditional-moment','ce'],properties:['tower','ce'],definition:['ce','measure'],integration:['integral','measure'],skorokhod:['weak','cdf','uc'],modes:['modes','arrows'],vitali:['ui','event','vitali'],moments:['moment','holder','markov'],products:['tails','integral'],lln:['lln','modes'],clt:['clt','lindeberg','delta']};
for(const [topic,ids] of Object.entries(topics)){
 assert(names[topic],topic);
 const guide=pages['g-'+topic];
 if(guide)guide.see.unshift(...topicCards[topic]);
 for(const [i,id] of ids.entries()){
  const r=bank.find(x=>x.id===id),z=zhMap[id]||{};
  if(!draft)assert(z.title&&z.problem&&z.answer,'Incomplete '+id);
  const see=[cardOf[id],id==='A5.17'?'stieltjes':null,...topicCards[topic],guide?.id,i<2?'q-'+ids[1-i]:null];
  const title=s=>fmt(bookMath(s)), Q=t=>fmt(bookMath(['D8','A5.19'].includes(id)?t.replace(/\\\[\s*(\\int[^\n]+)\n\s*\\qquad\s*\n\s*(\\int[^\n]+)\s*\\\]/,(_,a,b)=>'\\[\\begin{gathered}'+a+'\\\\'+b+'\\end{gathered}\\]'):t));
  add('q-'+id,'bank',{name:[title(r.title),title(z.title||r.title)],no:id,level:r.priority,topic,source:fmt(r.source),round:guide&&i<2?i+1:0,
    parts:[[Q(r.problem),Q(z.problem||r.problem)],[fmt(bookMath(r.answer)),fmt(bookMath(z.answer||r.answer))]],see:[...new Set(see.filter(Boolean))]});
 }
}
// Hand-picked routes from a concept or a review prompt to a calculation.
pages.r11.see.push('p3','a2','a1','r7');
pages['q-T10'].see.unshift('extrema','r11');
for(const [target,drill] of Object.entries({
 'g-definition':'a1','g-laws':'a2','g-projection':'a5','g-moments':'a6','g-integration':'a3',
 r3:'a5',r7:'a1',r8:'a5','hw9-2':'a4','hw5-1':'a5','hw6-1':'a4',
 'p3':'a5','p6':'a3','p1':'a2','p2':'a3','p4':'a6','p5':'a7'
})){
 const p=pages[target];if(!p.see.includes(drill))p.see.push(drill);
}
for(const p of Object.values(pages)){
 for(const id of p.see){const target=pages[id];assert(target,p.id+' → '+id);
  if(!target.see.includes(p.id)&&p.tab!=='bank'&&target.tab!=='bank'&&p.tab!==target.tab)target.see.push(p.id)}
}
const originals={};
for(const [[id],body] of blocks('printed')){
 const [en,zh]=body.split(/^%%$/m);
 originals[id]=zh?[fmt(en),fmt(zh)]:[fmt(en),fmt(en)];
 assert(pages[id],id);
}
const prepare=require('./src/terms.cjs')({pages,formulas});
for(const p of Object.values(pages)){
 if(!['bank','sprint','homework','quick'].includes(p.tab))continue;
 // Store annotations separately. The bilingual source and paper exports retain the plain problem.
 const annotate=(s,lang)=>prepare(p,s,lang);
 // Retain the archived problem in the source. Do not present a reviewer's reminder as part of the exercise.
 if(p.id==='q-A6.5')p.parts[0]=p.parts[0].map(s=>s.split(/<strong>Recall:|回顾定义/)[0].trim());
 p.prompt=p.parts[0].map(annotate);
 p.heading=p.name.map(annotate);
 // Link the first mention of each rule in a solution. Keep unmarked originals for export.
 if(['hw6-2','q-A8.2'].includes(p.id))p.worked=p.parts[1].map(annotate);
 else {
  const marked=p.parts[1].map((s,i)=>prepare(p,s,i,true));
  if(marked.some((s,i)=>s!==p.parts[1][i]))p.worked=marked;
 }
 if(originals[p.id])p.printed=originals[p.id].map(annotate);
 if(p.correction)assert(p.printed&&p.tab==='homework',p.id);
}
for(const q of quizzes)q.prompt=q.q.map((s,i)=>prepare({id:'test-'+q.topic},s,i));
const exampleGroups={
 limits:['Convergence and UI','收敛方式与一致可积'],
 conditioning:['Conditional expectation','条件期望与极限'],
 independence:['Independence and prediction','独立性与预测'],
 weak:['Weak convergence and coupling','弱收敛与 Skorokhod 表示'],
 moments:['Moments and integration','矩不等式与积分交换']
};
const data={pages,plan,names,groups,exampleGroups,quizzes,compare,notation,modeRows,formulas,macros,strategy:content('strategy.html'),diagnostic:[0,1].map(i=>prepare({id:'diagnose'},theory(content('diagnostic.html')),i))};
// The index is a route, not a study item. Keep the original exercises and cross-references intact.
add('counterexamples','examples',{index:true,name:['Counterexamples','反例速查'],see:['arrows','ui','ce','weak','r6','p5','a3','q-A5.19','q-A6.27','q-A8.12','q-A9.17','q-A9.34']});
// Pair translations by line. A display can be shared unless it contains translated prose.
function workedParts(id,body){
 return body.split(/^%%$/m).map(section=>{
  const rows=section.trim().split('\n').map(row=>{
   if(row.startsWith('\\[')&&row.endsWith('\\]')&&!row.includes(' || '))return [row,row];
   const fields=row.split(' || ');
   assert(fields.length===2&&fields.every(s=>s.trim()),id+' translation: '+row);
   return fields;
  });
  return [0,1].map(i=>rows.map(r=>fmt(r[i])).join('\n').replace(/(?<!<\/div>)\n(?!<div)/g,'<br><br>'));
 });
}
for(const [[slug,group,level,en,cn,refs],body] of blocks('counterexamples')){
 const id='ex-'+slug,see=refs.split(' '),parts=workedParts(id,body);
 assert(exampleGroups[group]&&['Core','Standard','Extra'].includes(level),id);
 assert.equal(parts.length,3,id);
 add(id,'examples',{name:[en,cn],group,level,see,parts});
 const p=pages[id];
 p.worked=parts[1].map((s,i)=>prepare(p,s,i,true));
 p.repair=parts[2].map((s,i)=>prepare(p,s,i,true));
}
data.skGroups={
 construct:['Build the copies','从分布写出副本'],
 proof:['Use almost sure convergence','用几乎处处收敛证明结论'],
 joint:['Preserve the right joint law','处理独立性与条件期望']
};
const skTitle=['Skorokhod constructions and proofs','Skorokhod 构造与证明'];
add('skorokhod','guide',{index:true,name:skTitle,see:['weak','quantile','mapping','ui','g-skorokhod','q-T11','p5','a7']});
data.skIntro=workedParts('skorokhod',content('sk-intro.txt').trim())[0];
for(const [[n,group,level,en,cn,refs],body] of blocks('skorokhod')){
 const id='sk-'+n,parts=workedParts(id,body),see=refs.split(' ');
 assert(data.skGroups[group]&&['Core','Standard'].includes(level),id);
 assert.equal(parts.length,3,id);
 add(id,'guide',{name:[en,cn],group,topic:'skorokhod',series:'SK',no:n,level,parts,see});
 const p=pages[id];
 p.prompt=parts[0].map((s,i)=>prepare(p,s,i));
 p.heading=p.name.map((s,i)=>prepare(p,s,i));
 p.worked=parts[1].map((s,i)=>prepare(p,s,i,true));
 p.reminder=parts[2].map((s,i)=>prepare(p,s,i,true));
}
data.pitfallGroups={
 bounds:['Bounds and paths','上下界与收敛路径'],
 conditioning:['Conditional expectation','条件期望与投影'],
 uniform:['Uniformity and moments','一致性与矩收敛'],
 applications:['Limit arguments','极限估计与弱收敛']
};
add('pitfalls','pitfalls',{index:true,name:['Common pitfalls','易错点'],see:['mct','fatou','ui','vitali','r2','hw7-1','a6','sk-07']});
for(const [[slug,group,level,en,cn,refs],body] of blocks('pitfalls')){
 const id='pit-'+slug,parts=workedParts(id,body),see=refs.split(' ');
 assert(data.pitfallGroups[group]&&['Core','Standard'].includes(level),id);
 assert.equal(parts.length,4,id);
 assert(see.every(key=>pages[key]),id+' references '+see.filter(key=>!pages[key]));
 add(id,'pitfalls',{name:[en,cn],group,level,parts,see});
 const p=pages[id];
 p.intro=parts[0].map((s,i)=>prepare(p,s,i,true));
 p.selfTest=parts[2].map((s,i)=>prepare(p,s,i,true));
 p.worked=parts[1].map((s,i)=>prepare(p,s,i,true));
}
for(const p of Object.values(pages))for(const id of p.see)assert(pages[id],p.id+' → '+id);
// The mind map, its explanations and the comparison table share one directed relation.
data.convergence=modeRows.map(()=>modeRows.map(()=>null));
for(const [[from,to,result],body] of blocks('convergence-map')){
 const id=result==='holds'?null:'ex-'+result;
 assert(from!==to&&!data.convergence[from][to]&&(!id||pages[id]?.tab==='examples'),from+' → '+to);
 const parts=workedParts(from+' → '+to,body);
 assert.equal(parts.length,1);
 const note=parts[0].map((s,i)=>prepare(pages.counterexamples,s,i,true));
 data.convergence[from][to]={example:id,note};
}
data.boundaries={};
for(const [[id,en,cn,refs],body] of blocks('boundary-checks')){
 const parts=workedParts(id,body),see=refs.split(' ');
 assert.equal(parts.length,2,id);
 assert(see.every(key=>pages[key]),id);
 data.boundaries[id]={name:[en,cn],see,parts:parts.map((a,j)=>a.map((s,i)=>prepare({id},s,i,j===1)))};
}
const katex='node_modules/katex/',dist=katex+'dist/';
const fonts=read(dist+'katex.min.css').replace(/src:url\(fonts\/([^)]+\.woff2)\)[^}]+/g,(_,file)=>'src:url(data:font/woff2;base64,'+fs.readFileSync(dist+'fonts/'+file).toString('base64')+') format("woff2")');
const app=['app','examples','convergence','figures','illustrations','pitfalls','paper','events'].map(n=>read('src/'+n+'.js')).join('\n');
new Function('DB',app);
const html=read('src/frame.html').replace('/*STYLE*/',()=>[fonts,read('src/style.css'),read('src/illustrations.css'),read('src/pitfalls.css')].join('\n')).replace('<!--LICENSE-->',()=>'<!--\n'+read(katex+'LICENSE')+'\n-->').replace('/*KATEX*/',()=>read(dist+'katex.min.js').replace(/\/\/# sourceMappingURL=.*/g,'')).replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c')).replace('/*SCRIPT*/',()=>app);
assert(!/\/Users\/|file:\/\/|localhost|\/private\/|\/var\/folders\/|url\(fonts\/|@\d+@|\.pdf["#]|<script src=/i.test(html),'Private path, unexpanded markup or external file');
fs.writeFileSync(draft?'preview.html':'index.html',html);
console.log(Object.keys(pages).length+' items, '+order.length+' cards, '+quizzes.length+' self-tests, '+formulas.length+' distinct expressions, '+(Buffer.byteLength(html)/1e6).toFixed(2)+' MB');
