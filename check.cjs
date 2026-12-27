'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8'),html=read('index.html');
const source=html.split("const DB=")[1].split(';\n')[0],db=JSON.parse(source);
const list=Object.values(db.pages),counts={};
for(const p of list){
 counts[p.tab]=(counts[p.tab]||0)+1;
 for(const str of [...p.name,...(p.parts||[]).flat(),...(p.body||[])]){
  assert(str.trim()&&!/@[0-9]+@|<script\b|\s(?:onclick|onload)=/i.test(str),p.id);
  for(const m of str.matchAll(/⟪(\d+)⟫/g))assert(db.formulas[m[1]],p.id);
 }
 for(const next of p.see)assert(Object.hasOwn(db.pages,next),p.id+' links to '+next);
}
// Linking concepts must never change the original exercises or reveal any solution.
const original=s=>s.replace(/<button [^>]+>|<\/button>/g,'').replace(/<div class="formula termDisplay"[^>]*>/g,'<div class="formula">');
function linked(a,b,id,required=false){
 assert.deepEqual(a.map(original),b,id+' changed while adding links');
 if(required)assert(a.every(t=>t.includes('data-card=')),id+' missing a concept in a language');
}
for(const p of list.filter(p=>p.prompt)){
 linked(p.prompt,p.parts[0],p.id,true);
 linked(p.heading,p.name,p.id);
 if(p.worked)linked(p.worked,p.parts[1],p.id);
}
for(const q of db.quizzes)linked(q.prompt,q.q,q.topic,true);
for(const m of source.replaceAll('\\"','"').matchAll(/data-card="([^"]+)"/g))assert.equal(db.pages[m[1]]?.tab,'cards',m[1]);
assert.equal(list.filter(x=>x.printed).length,14);
assert(list.filter(x=>x.tab==='homework').every(x=>x.printed));
assert(db.pages.p3.printed&&db.pages.p6.printed);
for(const field of ['heading','prompt','printed'])for(const t of db.pages['hw5-2'][field]){
 assert(t.includes('data-card="uniform-events"')&&!t.includes('data-card="cdf"'),'HW 5.2 '+field);
}
assert(!db.pages['hw6-2'].parts[0].some(q=>/independen|独立/i.test(q)));
assert(db.pages['q-A8.2'].parts[0].every(q=>/independen|独立/i.test(q)));
assert(!db.pages['q-A6.5'].parts[0].some(q=>/Recall:|回顾定义/.test(q)));
const tex=s=>(s.match(/\$[^$]+\$|\\\[[\s\S]*?\\\]/g)||[]).map(s=>s.trim());
const en=JSON.parse(read('content/library.json')),cn=JSON.parse(read('content/library.zh.json'));
for(let i=0;i<en.length;i++){
 assert.equal(en[i].id,cn[i].id);
 for(const f of ['title','problem','answer']){
  // Inline math changes position with word order. Preserve multiplicity, and verify display order separately.
  const a=tex(en[i][f]),b=tex(cn[i][f]),display=s=>s.startsWith('\\[');
  assert.deepEqual(a.filter(display),b.filter(display),en[i].id+' / '+f);
  assert.deepEqual(a.sort(),b.sort(),en[i].id+' / '+f);
  assert.equal((en[i][f].match(/\\item\b/g)||[]).length,(cn[i][f].match(/\\item\b/g)||[]).length);
 }
}
for(const key of ['review','recall']){
 const a=read('content/'+key+'.txt'),b=read('content/'+key+'.zh.txt');
 const pieces=s=>s.match(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g);
 assert.deepEqual(pieces(a),pieces(b),key);
}
for(const d of ['src','content'])for(const n of fs.readdirSync(d)){
 const s=read(d+'/'+n);
 assert(!/\/Users\/|file:\/\/|localhost|\/private\/|\/var\/folders\/|\.pdf\b|gh[pousr]_[a-z0-9]{25}/i.test(s),n);
}
const frame=html.replace(/<script>[\s\S]*?<\/script>/g,'');
assert(!/<(?:script|img|iframe)\b[^>]*\bsrc\s*=|url\(fonts\/|<link[^>]+stylesheet/i.test(frame));
// Lecture notation, absolute tails and preservation of the variable of integration.
const {bookMath,courseMath}=require('./src/tex.cjs');
assert.equal(bookMath('F(dw)'),'dF(w)');
assert.equal(bookMath('F_n(dx)'),'dF_n(x)');
assert.equal(bookMath('F(dx)=f(x)\\,dx'),'dF(x)=f(x)\\,dx');
assert.equal(courseMath('\\int K(x,dy)\\,\\mu(dx)'),'\\int K(x,dy)\\,d\\mu(x)');
assert.equal(courseMath('\\nu(dx,dy)=\\mu_X(dx)K(x,dy)'),'\\nu(dx,dy)=\\mu_X(dx)K(x,dy)');
assert.equal(courseMath('d\\mu/d\\lambda'),'d\\mu/d\\lambda');
assert.equal(db.macros['\\C'],'\\mathcal C');
for(const [macro,value] of Object.entries({'\\E':'E','\\Pp':'P','\\ind':'I'}))assert.equal(db.macros[macro],value);
const expand=s=>s.replace(/⟪(\d+)⟫/g,(_,i)=>db.formulas[i][0]);
// Only the comparison fold may reproduce a known misprint. The reader and
// the paper exporter both consume the corrected prompt from parts[0].
for(const id of ['hw6-1','hw7-2','hw7-3']){
 const p=db.pages[id];
 assert(p.correction?.length===2&&p.correction.every(s=>s.trim()),id);
 assert.equal(p.parts.length,2,id);
}
for(const i of [0,1]){
 const part=(id,n=0)=>expand(db.pages[id].parts[n][i]);
 // The monotone sequence has a supremum. Only the Fatou step needs tail infima.
 for(const id of ['p2','q-T6','g-limits']){
  const proof=id==='g-limits'?expand(db.pages[id].body[i]):part(id,1);
  const mct=proof.split('\\liminf')[0];
  assert(mct.includes('M:=\\sup_{n\\ge1}\\E['),id+' conditional MCT candidate');
  assert.match(mct,/\\int_[AB] M\\,dP[\s\S]*?\\mathrm\{MCT\}[\s\S]*?\\mathrm\{def\}[\s\S]*?\\mathrm\{MCT\}[\s\S]*?\\int_[AB] [XY]\\,dP/,id+' event test');
  assert(/V_n=\\inf_\{k\\ge n\}[UY]_k/.test(proof)&&/V_n\\le [UY]_n/.test(proof),id+' monotone tail and comparison');
  assert(proof.includes('\\lim_n\\E[V_n')&&proof.includes('\\liminf_n\\E[V_n'),id+' MCT before liminf');
 }
 for(const id of ['fatou','p2','q-T6','r2','g-limits','pit-limits']){
  const p=db.pages[id];
  const proof=expand(p.body?.[i]||p.parts.map(pair=>pair[i]).join(' ')).replaceAll('\\nobreak ','');
  assert(proof.includes('X_n-Y\\ge0')&&proof.includes('Z-X_n\\ge0'),id+' nonnegative differences');
  for(const [limit,sign] of [['\\liminf_n','\\le'],['\\limsup_n','\\ge']]){
   assert(proof.includes('\\E['+limit+' X_n\\mid\\C]'+sign+limit+'\\E[X_n\\mid\\C]'),id+' '+limit);
  }
  assert(proof.includes('\\liminf_n(Z-X_n)=Z-\\limsup_n X_n'),id+' upper shift');
 }
 // Compare like observations. A random minimum has two possible labels,
 // while censoring at a fixed constant leaves one tail event.
 for(const id of ['r11','q-T10'])assert(db.pages[id].prompt[i].includes('data-card="extrema"'),id+' order statistic card');
 const canonical=s=>s.replaceAll('\\nobreak','').replace(/\s+/g,'');
 for(const id of ['r11','extrema']){
  const text=canonical(part(id,1));
  for(const answer of ['\\E[X\\mid M]=\\frac{M+\\mu_-(M)}2','\\E[X\\mid m]=\\frac{m+\\mu_+(m)}2']){
   assert(text.includes(canonical(answer)),id+' missing '+answer);
  }
 }
 const recall=canonical(part('r11',1));
 for(const answer of ['\\frac{3M}{4}','\\frac{1+3m}{4}','\\E[X\\mid m]=m+\\frac12','\\E[X\\mid W]=W+\\ind_{\\{W=a\\}}','\\E[X\\mid M=1]=2/3']){
  assert(recall.includes(canonical(answer)),'R11 missing '+answer);
 }
 assert(expand(db.pages['g-definition'].body[i]).includes('h(t)=\\frac t2+\\frac{K(t)}{2(1-F(t))}'),'minimum tail test');
 for(const note of [part('mct',2),part('r2',1),expand(db.quizzes.find(q=>q.topic==='limits').why[i])]){
  assert(note.includes('M=\\sup_{n\\ge1}\\E['),'conditional MCT recall');
 }
 assert(part('hw6-1').includes(i?'不依概率收敛到 X':'does not converge in probability to X'));
 assert(part('hw7-1',1).includes('\\bigcup_{k=1}^n A_{n,k}'));
 assert(part('hw7-2').includes('\\E|X_k|^{2+\\delta}<\\infty'));
 assert(part('hw7-3').includes('S_n=\\sum_{k=1}^{n}X_k'));
 assert(part('hw7-3').includes('\\frac{S_n-\\E[S_n]}{\\sqrt{\\Var(S_n)}}\\dto N(0,1)'));
 assert(part('hw7-3',1).includes('\\frac{6(2n+1)}{5n(n+1)}\\to0'));
 assert(expand(db.pages['hw7-3'].printed[i]).includes('\\frac{S_n-\\E S_n}{\\Var S_n}'));
}
const uiTail='\\sup_{i\\in I}\\E\\!\\left[|X_i|\\,I_{\\{|X_i|>a\\}}\\right]\\xrightarrow{a\\to\\infty}0';
for(const s of [...db.pages.ui.parts[1],...db.pages['g-vitali'].body])assert(expand(s).includes(uiTail));
for(const s of db.pages['uniform-events'].parts[1])assert(expand(s).includes('\\sup_{A\\in\\A}'));
for(const [t] of db.formulas)if(t.includes('\\int'))assert(!/[FG](?:_n)?\(d[a-z]\)/.test(t),t);
for(const s of db.pages['q-A5.17'].prompt)assert(s.includes('data-card="stieltjes"')&&expand(s).includes('dF(x)')&&expand(s).includes('dG(x)'));
assert.equal(db.modeRows.length,4);
const drills=list.filter(p=>p.tab==='sprint');
assert.deepEqual(Object.keys(db.plan).sort(),drills.map(x=>x.id).sort());
assert.equal(drills.filter(p=>p.id.startsWith('a')).length,7);
assert(drills.every(p=>p.parts.length===5&&p.worked));
assert(['a1','a2','a3','a4','a5','a6','a7'].every(id=>db.plan[id].every(n=>n>0)&&!db.pages[id].printed));
for(const [i,h] of [2,3,4].entries()){
 const worked=Object.values(db.plan).reduce((t,minutes)=>t+minutes[i],0);
 assert.equal(worked+[5,10,10][i]+[15,20,30][i],60*h,'timed practice plan');
}
for(const lang of [0,1]){
 for(const [id,name] of [['hw9-2','as'],['hw9-2','markov'],['p2','mct'],['a3','fatou'],['a5','holder'],['a6','jensen'],['a7','weak']]){
  assert(db.pages[id].worked[lang].includes('data-card="'+name+'"'),id+' solution missing '+name);
 }
}
const lectures=list.filter(p=>p.tab==='guide'&&!p.series&&!p.index);
assert.equal(lectures.length,12);
assert(lectures.every(p=>p.see.some(id=>/^a[1-7]$/.test(id))));
const examples=list.filter(p=>p.tab==='examples'&&!p.index),sk=list.filter(p=>p.series==='SK');
// Reusing an experiment bypasses the guide renderer. Check that the fragment
// goes through the formula renderer in both languages before it reaches HTML.
for(const lang of [0,1]){
 const experiment=require('node:vm').runInNewContext(read('src/examples.js')+'\nexperiment',{
  DB:db,P:db.pages,tabs:{guide:sk,examples},loc:pair=>pair[lang],math:expand
 });
 for(const [id,lab] of [['sk-01','quant-lab'],['ex-mean','mean-lab']]){
  const fragment=experiment(id);
  assert(fragment.includes('id="'+lab+'"')&&fragment.includes('X'),id+' missing experiment or expression');
  assert.doesNotMatch(fragment,/⟪\d+⟫/,id+' leaked a formula marker');
 }
}
assert.deepEqual(list.filter(p=>p.index).map(p=>p.id),['counterexamples','skorokhod','pitfalls']);
assert.equal(examples.length,37);
assert.equal(examples.at(-1).id,'ex-conditional-spike');
// A single hit per row. Integer comparisons also cover points lying on seams.
const {indices,placements}=require('./src/illustrations.js');
for(const id of Object.keys(placements))assert(db.pages[id],id+' has no page');
for(const {id} of examples){
 if(id==='ex-mean'||id==='ex-conditional-spike')assert(read('src/examples.js').includes("'"+id+"'"));
 else assert(placements[id],id+' has no figure');
}
for(const dyadic of [false,true]){
 const {info,contains}=indices(dyadic);
 let n=0;
 for(let r=dyadic?0:1;r<=(dyadic?3:12);r++){
  const count=dyadic?2**r:r;
  for(let z=0;z<count;z++){
   ++n;
   const term=info(n);
   assert.deepEqual([term.r,term.count,term.j,term.offset+term.j],[r,count,dyadic?z:z+1,n]);
   for(let u=dyadic?0:1;u<(dyadic?100:101);u++){
    const x=count*u,lo=100*z,hi=lo+100;
    assert.equal(contains(n,u),dyadic?lo<=x&&x<hi:lo<x&&x<=hi);
   }
  }
 }
}
assert.deepEqual(Array.from({length:10},(_,i)=>Number(indices(false).contains(i+1,60))),[1,0,1,0,1,0,0,0,1,0]);
for(const s of db.pages['ex-moving'].parts[1]){
 const proof=expand(s);
 assert(proof.includes('T_{m-1}+j')&&proof.includes('j=9-6=3')&&proof.includes('X_9='),'E01 worked index');
}
assert.deepEqual([...new Set(examples.map(p=>p.group))],Object.keys(db.exampleGroups));
assert.deepEqual([...new Set(sk.map(p=>p.group))],Object.keys(db.skGroups));
assert.deepEqual(sk.map(p=>p.id),Array.from({length:10},(_,i)=>'sk-'+String(i+1).padStart(2,'0')));
const tokens=s=>s.match(/⟪\d+⟫/g)||[];
// R06 and M08 both spell out the conjunction in the chosen language.
const vitaliMath=t=>t.replace('且 ','and ').replace(' 一致可积',' is UI');
const pitMath=s=>tokens(s).map(t=>vitaliMath(expand(t))).sort();
const pitfalls=list.filter(p=>p.tab==='pitfalls'&&!p.index);
// The reader also prepares narrow-screen versions of multiline displays.
// Render these too, since the unsplit source alone can pass KaTeX validation.
const reader=require('node:vm').runInNewContext(read('src/app.js')+'\n'+read('src/pitfalls.js')+'\n({math,pitfallRefs})',{
 DB:db,katex:require('katex'),location:{hash:'#pitfalls'}
});
assert.doesNotMatch(reader.math(pitfalls.flatMap(p=>p.parts.flat()).join('\n')),/⟪\d+⟫/);
for(const p of list){
 const back=reader.pitfallRefs(p);
 assert(back.every(id=>db.pages[id]?.tab==='pitfalls'),p.id+' broken pitfall link');
 if(p.tab!=='cards')for(const note of pitfalls.filter(q=>q.see.includes(p.id))){
  assert(back.includes(note.id),p.id+' missing link back to '+note.id);
 }
}
assert.deepEqual([...new Set(pitfalls.map(p=>p.group))],Object.keys(db.pitfallGroups));
for(const p of pitfalls){
 assert.equal(p.parts.length,4,p.id);
 assert(p.see.filter(id=>db.pages[id].tab!=='cards').length>=2,p.id+' practice');
 assert(p.see.some(id=>db.pages[id].tab==='cards'),p.id+' knowledge cards');
 assert(read('src/pitfalls.js').includes("'"+p.id+"'"),p.id+' missing figure');
 linked(p.intro,p.parts[0],p.id);
 linked(p.selfTest,p.parts[2],p.id);
 linked(p.worked,p.parts[1],p.id);
 for(const [i,[en,zh]] of p.parts.entries()){
  assert.deepEqual(pitMath(en),pitMath(zh),p.id+' notation '+i);
  assert(!/[\u4e00-\u9fff]/.test(en)&&/[\u4e00-\u9fff]/.test(zh),p.id+' translations '+i);
 }
}
assert(db.pages['pit-ui'].parts[0].every(s=>expand(s).includes(uiTail)));
// Row is the hypothesis. Keep the diagram and the table on the same 12 implications.
assert.deepEqual(db.convergence.map(row=>row.map(cell=>cell&&(cell.example||true))),[
 [null,true,'ex-spike',true],['ex-independent',null,'ex-spike',true],
 ['ex-moving',true,null,true],['ex-sign','ex-sign','ex-copy',null]
]);
for(const [en,zh] of [...db.convergence.flat().filter(Boolean).map(c=>c.note),...Object.values(db.boundaries).flatMap(c=>c.parts)]){
 assert.deepEqual(tokens(en).sort(),tokens(zh).sort(),en.slice(0,50));
 assert(!/[\u4e00-\u9fff]/.test(en)&&/[\u4e00-\u9fff]/.test(zh));
}
assert.deepEqual(Object.keys(db.boundaries),['condition','copies']);
assert.equal(examples[28].id,'ex-fractional');
for(const p of [...examples,...sk]){
 assert.equal(p.parts.length,3,p.id);
 assert(p.see.some(id=>db.pages[id].tab==='cards')&&p.see.some(id=>['bank','sprint','quick','homework'].includes(db.pages[id].tab)),p.id);
 linked(p.worked,p.parts[1],p.id);
 linked(p.repair||p.reminder,p.parts[2],p.id);
 assert(p.parts[1].every(s=>s.includes('class="formula"')&&s.includes('<strong>')),p.id);
 for(const [i,[en,zh]] of p.parts.entries()){
  assert.deepEqual(tokens(en).sort(),tokens(zh).sort(),p.id+' inline math '+i);
  assert(!/[\u4e00-\u9fff]/.test(en)&&/[\u4e00-\u9fff]/.test(zh),p.id+' translations '+i);
 }
}
assert.deepEqual(tokens(db.skIntro[0]),tokens(db.skIntro[1]));
for(const id of ['spike','independent','moving','sign','copy'])assert(db.pages['ex-'+id]);
assert(db.pages['ex-signed'].parts[2].every(s=>expand(s).includes(uiTail)));
assert(db.diagnostic.every(s=>['a1','a4','a5'].every(id=>s.includes('href="#'+id+'"'))));
for(const p of list.filter(p=>p.series||['homework','sprint','quick','examples','pitfalls'].includes(p.tab)&&!p.index)){
 const displays=s=>[...s.matchAll(/⟪(\d+)⟫/g)].filter(m=>db.formulas[m[1]][1]).map(m=>{
  const tex=db.formulas[m[1]][0];
  return p.id==='r6'||p.id==='pit-vitali'?vitaliMath(tex):tex;
 });
 for(const [i,[en,zh]] of p.parts.entries())assert.deepEqual(displays(en),displays(zh),p.id+' displays '+i);
}
assert.deepEqual(counts,{cards:49,sprint:14,quick:11,homework:12,guide:23,bank:156,examples:38,pitfalls:14});
console.log('Validated both languages, formulas, subparts, cross-links and offline assets.',counts);
