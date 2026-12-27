const $=s=>document.querySelector(s), all=(s,el=document)=>[...el.querySelectorAll(s)];
const {pages:P,formulas,macros}=DB;
const items=Object.values(P),ids=items.map(x=>x.id);
const codes={cards:['Concepts','知识卡片'],sprint:['Practice','半天刷题'],quick:['Recall','考前速查'],pitfalls:['Pitfalls','易错点'],examples:['Counterexamples','反例'],homework:['HW 5–9','作业 5–9'],guide:['Theory','专题复习'],bank:['Exercises','公开题库']};
const types=Object.keys(codes), tabs=Object.fromEntries(types.map(k=>[k,items.filter(x=>x.tab===k&&!x.index)]));
// Timing and order are independent of stable public IDs and saved progress.
tabs.sprint=Object.keys(DB.plan).map(id=>P[id]);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;').replaceAll('>','&gt;');
const key='advanced.probability.v1';
const initial=()=>({zh:true,size:1,saved:[],retry:[],done:[],paper:[],hours:4,recent:{},last:'a1'});
function clean(val){
 const a=initial(),ok=x=>Object.hasOwn(P,x);
 if(!val||typeof val!=='object')return a;
 for(const k of ['saved','retry','done','paper'])if(Array.isArray(val[k]))a[k]=[...new Set(val[k].filter(id=>typeof id==='string'&&ok(id)&&(k!=='paper'||['bank','sprint','homework'].includes(P[id].tab))))];
 a.retry=a.retry.filter(x=>!a.done.includes(x));
 if([2,3,4].includes(val.hours))a.hours=val.hours;
 if([0,1,2].includes(val.size))a.size=val.size;
 if(typeof val.zh==='boolean')a.zh=val.zh;
 if(ok(val.last))a.last=val.last;
 for(const k of types)if(ok(val.recent?.[k])&&P[val.recent[k]].tab===k)a.recent[k]=val.recent[k];
 return a;
}
let state=initial(),unavailable=false;
try{state=clean(JSON.parse(localStorage.getItem(key)))}catch{unavailable=true}
let zh=state.zh, here=route(), filter='all',dialogKind='',focusCard='',paperMode='problem';
const votes={},view={},testVotes={},eqCache=new Map(),memScroll=new Map();
let searchIndex,toastTime;
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{unavailable=true}}
const Z=(cn,en)=>zh?cn:en, loc=a=>a[zh?1:0], nn=i=>String(i).padStart(2,'0');
const record=()=>P[here],tab=()=>record().tab, isQ=p=>['sprint','bank','homework'].includes(p.tab);
function toast(s){const b=$('#toast');b.textContent=s;b.classList.add('show');clearTimeout(toastTime);toastTime=setTimeout(()=>b.classList.remove('show'),2100)}
function route(){const h=location.hash.slice(1);return Object.hasOwn(P,h)?h:state.last}
function math(s){
 return s.replace(/⟪(\d+)⟫/g,(_,i)=>{
   if(!eqCache.has(i)){
    const [tex,d]=formulas[i],opt={displayMode:!!d,trust:false,throwOnError:true,strict:'error',macros:{...macros}};
    let html=katex.renderToString(tex,opt);
    if(d){
     const m=tex.match(/^\\begin\{(aligned|gathered)\}([\s\S]*)\\end\{\1\}$/);
     // Nested rows (including a substack in a limit) cannot be split into
     // independent display expressions without losing their enclosing braces.
     if(m&&!/\\(?:begin|substack)\s*\{/.test(m[2])){
      const ls=m[2].split(/\\\\(?:\[[^\]]+\])?/).map(x=>x.replaceAll('&',' ').trim()).filter(Boolean);
      html+='<template>'+ls.map(x=>'<div class="row-math">'+katex.renderToString(x,{...opt,macros:{...macros}})+'</div>').join('')+'</template>';
     }
    }
    if(eqCache.size>600)eqCache.clear();
    eqCache.set(i,html);
   }
   return eqCache.get(i)
 })
}
const rawTitle=p=>loc(p.name), title=p=>math(rawTitle(p));
function plain(s){return s.replace(/⟪(\d+)⟫/g,(_,i)=>formulas[i][0].replace(/\\(?:mathbb|mathcal|mathrm|text)\s*/g,'').replace(/[\\{}]/g,'')).replace(/<[^>]*>/g,' ').replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>')}
function code(p){
 if(p.tab==='pitfalls')return p.index?'M':'M'+nn(tabs.pitfalls.indexOf(p)+1);
 if(p.index)return p.tab==='examples'?'E':'SK';
 if(p.series)return p.series+p.no;
 if(p.tab==='bank')return p.no;
 if(p.tab==='sprint')return p.id[0].toUpperCase()+nn(p.no);
 if(p.tab==='homework')return 'HW '+p.no;
 return ({cards:'K',guide:'S',quick:'R',examples:'E'})[p.tab]+nn(tabs[p.tab].indexOf(p)+1);
}
const paths={
 menu:'M3 6h18M3 12h18M3 18h18',search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
 bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z',saved:'M3 6V4h7l2 3h9v13H3V6Zm0 4h18',
 close:'M5 5l14 14M5 19 19 5',back:'M19 12H5m6-6-6 6 6 6',next:'M5 12h14m-6-6 6 6-6 6',
 right:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',yes:'M4 12l5 5L20 6',check:'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9M8 12l3 3 5-6',
 retry:'M4 9a8.5 8.5 0 1 1 0 7M4 4v6h6',paper:'M5 3h10l4 4v14H5zM14 3v6h5M8 12h8M8 16h6',
 plus:'M12 4v16M4 12h16',book:'M12 6C9 3 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 2v14',
 bulb:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9H9Zm1 3h4',
 compare:'M3 5h7v14H3zM14 5h7v14h-7z',clock:'M12 7v6l4 2M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
 export:'M12 3v12M7 10l5 5 5-5M4 14v6h16v-6',list:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
 chart:'M4 3v17h17M7 15l5-6 4 3 5-7',print:'M7 9V3h10v6M6 17H3V9h18v8h-3M6 14h12v7H6z',arrow:'M5 19 19 5M6 5h13v13'
};
const icon=k=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const btn=(a,label,cls='',more='')=>'<button type="button" data-act="'+a+'" class="'+cls+'" '+more+'>'+label+'</button>';
const pressed=b=>'aria-pressed="'+!!b+'"';
const ico=(a,k,label,cls='')=>btn(a,icon(k),'icon '+cls,'title="'+label+'" aria-label="'+label+'"');
const link=(id,name,cls='')=>'<a href="#'+id+'" class="'+cls+'">'+name+'</a>';
const abr=(id,label)=>'<button class="chip" data-card="'+id+'">'+(label||title(P[id]))+'</button>';
const label=(cn,en,k)=>'<div class="cap">'+(k?icon(k):'')+Z(cn,en)+'</div>';
const current=(id)=>id===here?' aria-current="page"':'';
function head(){
 document.documentElement.lang=zh?'zh-CN':'en';document.documentElement.dataset.size=state.size;
 document.title=plain(rawTitle(record()))+' · '+Z('高等概率论','Advanced Probability');
 $('#brandText').innerHTML=Z('高等概率论<small>期末复习手册</small>','Probability<small>Final review</small>');
 $('#menu').innerHTML=icon('menu');$('#menu').ariaLabel=Z('打开目录','Open contents');
 const short=Z(['知识卡','刷题','速查','易错点','反例','作业','专题','题库'],['Cards','Drill','Recall','Pitfalls','Cases','HW','Guide','Bank']);
 const starts={examples:'counterexamples',pitfalls:'pitfalls'};
 $('#sections').innerHTML=types.map((k,i)=>'<a href="#'+(starts[k]||state.recent[k]||tabs[k][0].id)+'"'+(tab()===k?' aria-current="page"':'')+' aria-label="'+loc(codes[k])+'"><span>'+loc(codes[k])+'</span><b>'+short[i]+'</b></a>').join('');
 $('#tools').innerHTML=ico('search','search',Z('搜索全部内容','Search all topics'))+ico('saved','saved',Z('收藏夹和错题','Bookmarks and retries'))+
 btn('paper',icon('paper')+'<span>'+Z('组卷','Paper')+'</span>','tool','aria-label="'+Z('我的试卷','Build a practice paper')+'"')+btn('type','Aa','sizeBtn','aria-label="'+Z('字号与学习记录','Text size and progress')+'"')+
 '<div class="seg">'+btn('zh','中<span>文</span>','',pressed(zh))+btn('en','EN','',pressed(!zh))+'</div>';
}
const minutes=p=>DB.plan[p.id][state.hours-2];
function visible(){
 const ls=tab()==='examples'?groupedExamples:tabs[tab()];
 if(filter==='retry')return ls.filter(x=>state.retry.includes(x.id));
 if(filter==='saved')return ls.filter(x=>state.saved.includes(x.id));
 if(tab()==='bank')return ls.filter(x=>filter==='all'||(filter==='core'?x.level==='P1':x.round===Number(filter)));
 if(tab()==='sprint'&&minutes(record()))return ls.filter(x=>minutes(x)>0);
 return ls;
}
function group(p){
 if(p.index)return '';
 if(p.series)return Z('Skorokhod 例题','Skorokhod examples');
 if(p.tab==='sprint'){
  if(!minutes(p))return Z('选练 · 综合与证明','Extra practice');
  if(['a1','a2','p3','p6'].includes(p.id))return Z('条件期望与预测','Conditioning and prediction');
  if(['a3','a4','a5','a6','a7'].includes(p.id))return Z('收敛与矩估计','Limits and moment bounds');
  return Z('回顾关键步骤','Review selected steps');
 }
 if(p.tab==='cards')return loc(DB.groups[p.group]);
 if(p.tab==='pitfalls')return loc(DB.pitfallGroups[p.group]);
 if(p.tab==='examples'&&!p.index)return loc(DB.exampleGroups[p.group]);
 if(p.tab==='homework')return 'HW '+p.no.split('.')[0]+' · '+loc([['Tails','尾概率'],['Convergence','收敛'],['CLT','中心极限定理'],['Moments','矩估计'],['Conditioning','条件期望']][p.no[0]-5]);
 if(p.tab==='guide')return Z('第 '+p.lecture+' 讲','Lecture '+p.lecture);
 if(p.tab==='bank')return loc(DB.names[p.topic]);
 return '';
}
function railItem(p){
 const done=state.done.includes(p.id),retry=state.retry.includes(p.id);
 return '<a href="#'+p.id+'" class="item"'+current(p.id)+'><span class="num">'+code(p)+'</span><span>'+title(p)+'</span>'+
 (done?icon('yes'):retry?'<i class="dot"></i>':p.tab==='sprint'&&minutes(p)?'<small>'+minutes(p)+'′</small>':state.saved.includes(p.id)?icon('bookmark'):'')+'</a>';
}
function rail(){
 const k=tab(),ls=k==='sprint'?tabs.sprint:visible(),nums=tabs[k],n=nums.filter(p=>state.done.includes(p.id)).length, prev=$('#list').scrollTop;
 let options='';
 if(k==='cards')options=btn('compare',icon('compare')+Z('易混条件辨析','Compare conditions')+icon('right'),'shortcut');
 if(k==='examples')options=link('counterexamples',icon('chart')+Z('收敛脑图与反例索引','Convergence map and index')+icon('right'),'shortcut');
 if(k==='pitfalls')options=link('pitfalls',icon('list')+Z('易错点目录','All pitfalls')+icon('right'),'shortcut');
 if(k==='sprint')options='<div class="seg wide">'+[2,3,4].map(h=>btn('time',h+Z(' 小时','h'),'','data-v="'+h+'" '+pressed(state.hours===h))).join('')+'</div>'+btn('strategy',icon('clock')+Z('时间分配与选题依据','Plan and rationale')+icon('right'),'shortcut');
 if(k==='quick')options=btn('diagnose',icon('clock')+Z('5 分钟应用诊断','5-minute diagnostic')+icon('right'),'shortcut');
 if(k==='quick'){
  const redo=tabs.quick.filter(x=>state.retry.some(k=>P[k].see.includes(x.id)||x.see.includes(k)||k===x.id)&&!state.done.includes(x.id));
  if(redo.length)options+='<div class="targeted">'+Z('优先复测','Recheck')+' '+redo.map(p=>link(p.id,code(p))).join(' ')+'</div>';
 }
 if(k==='guide')options=link('skorokhod',icon('list')+Z('Skorokhod 构造与证明','Skorokhod practice')+icon('right'),'shortcut')+btn('quiz',icon('check')+Z('11 道判断自测','11 true/false tests')+icon('right'),'shortcut');
 if(k==='bank')options='<div class="seg wide">'+['all','1','2','core'].map((x,i)=>btn('filter',loc([['All','全部'],['First','首轮'],['Next','次轮'],['Core','核心']][i]),'','data-v="'+x+'" '+pressed(filter===x))).join('')+'</div>';
 $('#railHead').innerHTML=btn('search',icon('search')+Z('搜索题号、概念或公式','Search topics or IDs')+'<kbd>/</kbd>','find')+'<div class="railTitle"><b>'+loc(codes[k])+'</b><span>'+ls.length+' '+Z(k==='cards'?'张':k==='guide'?'节':k==='examples'?'例':k==='pitfalls'?'条':'题','')+'</span>'+ico('menu','close',Z('关闭','Close'),'hideLeft')+'</div>'+options;
 const list=$('#list');let a='',last=null;
 for(const p of ls){
  const g=group(p);if(g!==last){if(last)a+='</details>';last=g;if(g)a+='<details class="navgroup" '+((k==='bank'&&filter==='all'||k==='sprint'&&!minutes(p))&&g!==group(record())?'':'open')+'><summary>'+icon('down')+'<span>'+g+'</span><small>'+ls.filter(x=>group(x)===g).length+'</small></summary>'}
  a+=railItem(p);
 }
 list.innerHTML=a+(last?'</details>':'');list.scrollTop=prev;
 $('#progress').innerHTML='<div>'+Z('本组已掌握','Mastered')+'<b>'+n+' / '+nums.length+'</b></div><progress max="'+nums.length+'" value="'+n+'"></progress>';
 const hit=list.querySelector('[aria-current]');
 if(hit){let r=hit.getBoundingClientRect(),l=list.getBoundingClientRect();if(r.top<l.top||r.bottom>l.bottom)list.scrollTop+=r.top-l.top-63}
}
function saveBtn(p){const yes=state.saved.includes(p.id);return btn('save',icon('bookmark')+'<span>'+Z(yes?'已收藏':'收藏',yes?'Saved':'Save')+'</span>','save','data-id="'+p.id+'" '+pressed(yes))}
function neighbors(){
 const list=readingOrder(),pos=list.findIndex(p=>p.id===here),k=tab(),p=record();
 $('#pager').hidden=!!p.index;
 if(p.index){$('#pager').replaceChildren();return}
 const index=k==='examples'?P.counterexamples:k==='pitfalls'?P.pitfalls:p.series?P.skorokhod:null;
 const prev=list[pos-1]||index,next=list[pos+1]||(k==='sprint'?P.r1:index);
 const l=prev?.index?Z('目录','Index'):Z(k==='cards'?'上一张':k==='guide'&&!p.series?'上一节':k==='examples'?'上一例':'上一题','Previous'),r=next?.index?Z('目录','Index'):Z(k==='cards'?'下一张':k==='guide'&&!p.series?'下一节':k==='examples'?'下一例':next?.tab==='quick'&&k==='sprint'?'速查':'下一题','Next');
 $('#pager').innerHTML=(prev?link(prev.id,icon('back')+'<span>'+l+'</span>','move'):'<span class="ghost"></span>')+'<div>'+
 btn('retry',icon('retry')+Z('再看','Retry'),'mark retry',pressed(state.retry.includes(here)))+btn('done',icon('check')+Z(state.done.includes(here)?'已掌握':'标记掌握',state.done.includes(here)?'Mastered':'Got it'),'mark done',pressed(state.done.includes(here)))+'</div>'+
 (next?link(next.id,'<span>'+r+'</span>'+icon('next'),'move next'):btn('saved',Z('回顾','Review')+icon('next'),'move next'));
}

function modeTable(){return '<div class="modes">'+DB.modeRows.map(([name,exp,def,note],i)=>'<div class="mode"><div><b>'+loc(name)+'</b><span>'+math(exp)+'</span></div><div>'+math(def)+'<small>'+loc(note)+'</small></div></div>').join('')+'</div>'}
const part=(p,i)=>math(loc(p.parts[i]));
const h=(text,cls='')=>'<h2 class="'+cls+'">'+text+'</h2>';
function ask(p){
 const choice=votes[p.id],ok=p.answer===choice;
 return '<div class="try"><div>'+label('应用判断','Apply it','check')+part(p,4)+'</div><div class="choices">'+['yes','no'].map((k,i)=>btn('vote',i?Z('否','No'):Z('是','Yes'),'pick '+(choice===k?(ok?'correct':'wrong'):''),'data-id="'+p.id+'" data-v="'+k+'" '+pressed(choice===k))).join('')+'</div>'+
 (choice?'<div class="feedback" role="status"><b>'+Z(ok?'判断正确。':'再看条件。',ok?'Correct. ':'Check the hypothesis. ' )+'</b>'+part(p,5)+'</div>':'')+'</div>';
}
function card(p){
 return '<p class="lead">'+part(p,0)+'</p>'+(p.id==='modes'?modeTable()+'<p class="subnote">'+part(p,1)+'</p>':'<div class="condition">'+(p.id==='ui'?label('课件定义','Lecture definition','book'):label('定义或判据','Definition or criterion','book'))+part(p,1)+'</div>')+
 h(Z('第一步怎么写','First step'))+part(p,2)+h(p.id==='ui'?Z('等价判据 · 两条同时满足','Equivalent test · both conditions are required'):Z('容易混淆的地方','Watch for this'),'trap')+part(p,3)+ask(p)
}
function uiGiven(){return '<div class="condition given"><div class="givenTitle">'+label('复习补充','Study note','book')+abr('ui',Z('一致可积','Uniform integrability'))+'</div>'+part(P.ui,1)+'</div>'}
function detail(a,b,open=false,cls=''){return '<details class="'+cls+'"'+(open?' open':'')+'><summary>'+a+icon('down')+'</summary><div class="detailBody">'+b+'</div></details>'}
function prov(p){return p.source?'<p class="source">'+(p.no.startsWith('T')?Z('依据 ','Adapted from '):'')+math(p.source)+'</p>':''}
function origin(p){
 const hw=p.tab==='homework',bank=p.tab==='bank';
 const kind=p.correction?Z('作业 · 已勘误','Homework · corrected'):hw?Z('作业整理版','Homework · restated'):bank?(p.no.startsWith('T')?Z('定理改编','Adapted from theory'):Z('公开习题转述','Exercise · restated')):p.printed?Z('小测拓展','Quiz extension'):p.tab==='sprint'&&p.id.startsWith('a')?Z('应用练习','Application'):p.tab==='quick'?Z('自测','Recall'):Z('综合练习','Practice');
 const source=p.source?' · '+math(p.source):'';
 const note='<div class="origin"><span>'+kind+source+'</span><span class="termTip">'+icon('book')+Z('点虚线处查卡片','Dotted terms open cards')+'</span></div>';
 const compareLabel=p.correction?Z('查看勘误与英文原题','See corrections and original wording'):hw?Z('对照英文原题','Compare original wording'):Z('对照小测题面（回忆版）','Compare recalled quiz');
 const correction=p.correction?'<p class="contrast">'+math(loc(p.correction))+'</p>':'';
 const printed=p.printed?detail(compareLabel,correction+'<div class="printed">'+math(loc(p.printed))+'</div>',false,'original'):'';
 return note+printed;
}
function distinction(p){
 if(p.id!=='hw6-2'&&p.id!=='q-A8.2')return '';
 return '<p class="contrast">'+link('hw6-2','HW 6.2')+Z(' 未假设独立。',' does not assume independence. ')+link('q-A8.2','A8.2(c)')+Z(' 另加了独立假设。两题的条件不同。',' adds independence. The two questions have different assumptions.')+'</p>';
}
// Label only paragraph-leading headings. The paper version uses the same
// steps with plain text, so there are no popup controls in an exported answer.
function solution(p,reader=true){
 const content=loc((reader&&p.worked)||p.parts[1]);
 let body=content.replace(/(^|<br><br>|<\/div>)\s*<strong>(.*?)<\/strong>/g,
  (_,before,s)=>(before==='</div>'?before:'')+'<h3 class="stepTitle">'+s+'</h3>');
 // Drill cross-references stay plain in exported solutions.
 if(reader&&p.tab==='sprint')body=body.replace(/\b[SP]\d{2}\b/g,ref=>{
  const dest=ref[0]==='S'?P['g-'+p.topic]:P['p'+Number(ref.slice(1))];
  if(!dest||dest===p||code(dest)!==ref)return ref;
  return link(dest.id,dest.tab==='guide'?ref+' · '+title(dest):ref);
 });
 return '<div class="derivation">'+math(body)+'</div>';
}
function tryApplication(p){
 // Link directly into a worked problem without exposing its answer.
 const id=p.id==='hw6-2'?'a4':p.see.find(id=>/^a[1-7]$/.test(id));
 if(!id)return '';
 const q=P[id];
 return link(id,'<span>'+Z('练应用','Apply it')+' · '+code(q)+'</span><b>'+title(q)+'</b>'+icon('right'),'applyLink');
}
function exercise(p){
 const quick=p.tab==='quick', timed=p.tab==='sprint', cards=p.see.filter(x=>P[x].tab==='cards');
 const given=['p2','p5','r6'].includes(p.id)?uiGiven():'';
 const help=timed?detail(icon('bulb')+Z('只看第一步','First step only'),part(p,2),false,'hint'):'';
 const more=timed?'<div class="goal">'+label('过关标准','Ready to move on','check')+part(p,4)+'</div>'+detail(Z(p.id.startsWith('a')?'练习目的':'考查依据','Why this question'),part(p,3)):'';
 const related=cards.length?'<div class="tags">'+icon('book')+cards.map(id=>p.id==='hw5-2'&&id!=='uniform-events'?abr(id,Z('辨析 · ','Compare · ')+title(P[id])):abr(id)).join('')+'</div>':'';
 return origin(p)+'<div class="statement">'+math(loc(p.prompt))+'</div>'+(p.id==='r6'?modeTable():'')+given+related+help+
 detail(icon('list')+Z(quick?'核对答案':'查看分步解析',quick?'Check answer':'Show worked solution'),distinction(p)+solution(p)+more+(p.tab==='homework'?tryApplication(p):''),view[p.id]??quick,'answer')+(quick?tryApplication(p):'');
}
const levelNames={P1:['Core','核心'],P2:['Standard','常规'],P3:['Optional','拓展'],Short:['Quick','快练'],Extra:['Reserve','备选'],Core:['Core','核心'],Standard:['Standard','常规'],Marked:['Marked','重点'],Bridge:['Bridge','衔接']};
function pageBody(p){
 if(p.tab==='pitfalls')return p.index?pitfallIndex():pitfallBody(p);
 if(p.id==='skorokhod')return skIndex();
 if(p.index)return exampleIndex();
 const quick=p.tab==='quick',sprint=p.tab==='sprint',guide=p.tab==='guide',cls=p.tab;
 const sub=group(p)||loc(codes[p.tab]);
 const meta='<div class="meta"><span>'+esc(sub)+'</span>'+(p.level?'<span class="badge">'+loc(levelNames[p.level])+'</span>':'')+(sprint&&minutes(p)?'<span class="time">'+icon('clock')+minutes(p)+Z(' 分钟',' min')+'</span>':'')+'</div>';
 const content=p.series?skBody(p):guide?'<p class="lead">'+math(loc(p.lead))+'</p>'+tryApplication(p)+'<div class="theory">'+math(loc(p.body))+'</div>':p.tab==='cards'?card(p):p.tab==='examples'?exampleBody(p):exercise(p);
 const shortcut=['g-skorokhod','weak','quantile','p5','r5','a7','hw6-3'].includes(p.id)?skLink():
  ['arrows','modes','g-modes','r6','vitali','a4','hw6-2'].includes(p.id)?mapLink():'';
 const recall=['extrema','q-T10','g-definition','hw9-1','r7','p6'].includes(p.id)?
  link('r11',icon('book')+Z('R11 · 最大值、最小值与常见条件期望公式','R11 · Conditional means for maxima, minima and more')+icon('right'),'pitHint'):'';
 return '<div class="topline">'+meta+saveBtn(p)+'</div><h1><span class="serial">'+code(p)+'</span>'+(p.heading?math(loc(p.heading)):title(p))+'</h1>'+shortcut+recall+pitfallShortcut(p)+content;
}
function mapPanel(){
 const nodes=[[11,13,112,Z('几乎处处','Almost surely')],[163,13,112,'Lᵖ '+Z('收敛','limit')],[87,92,112,Z('依概率','In probability')],[87,169,112,Z('依分布','In law')]];
 const svg='<svg role="img" aria-label="'+Z('几乎处处与 Lᵖ 收敛都推出依概率收敛，依概率收敛推出依分布收敛。','Almost sure or power mean convergence implies convergence in probability, which implies convergence in law.')+'" viewBox="0 0 286 223"><defs><marker id="arr" viewBox="0 0 7 7" markerWidth="6" markerHeight="6" refX="6" refY="3.5" orient="auto"><path d="M0 0 7 3.5 0 7Z" fill="#566dbe"/></marker></defs>'+
 '<g stroke="#566dbe" fill="none" stroke-width="1.7" marker-end="url(#arr)"><path d="M67 49V60Q67 68 75 68H111Q119 68 119 77V90"/><path d="M219 49V60Q219 68 211 68H175Q167 68 167 77V90"/><path d="M143 128V166"/></g>'+
 nodes.map(([x,y,w,s],i)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="36" rx="8" stroke="'+(i===2?'#354baf':'#bac9ec')+'" fill="'+(i===2?'#354baf':'white')+'"/><text font-size="13.25" font-weight="580" fill="'+(i===2?'white':'#233564')+'" x="'+(x+w/2)+'" y="'+(y+23)+'" text-anchor="middle">'+s+'</text>').join('')+'</svg>';
 return '<div class="diagram">'+label('收敛关系','Implications','chart')+svg+'<div class="caption">'+Z('箭头表示可以推出。若极限是常数，最后一条也能反推。','Each arrow is an implication. The last also reverses for a constant limit.')+'</div>'+link('counterexamples',Z('查看脑图与反例','Map and counterexamples')+icon('next'),'inline')+'</div>'
}
function spikePanel(){
 return '<div class="diagram">'+label('尖峰实验','A shrinking spike','chart')+'<svg id="spike" viewBox="0 0 270 148"></svg><div class="caption">'+Z('蓝色面积表示期望。调整 n 观察概率和高度。','The area is the mean. Change n to compare height and probability.')+'</div><label class="range">n <input aria-label="n" id="nSpike" type="range" min="1" max="20" value="5"><output id="nVal">5</output></label><div class="seg wide">'+btn('height','n','','data-v="1" '+pressed(true))+btn('height','√n','','data-v="0.5" '+pressed(false))+'</div><p id="spikeOut"></p></div>'
}
function drawSpike(){
 const s=$('#spike');if(!s)return;
 const n=+$('#nSpike').value,g=+$('.diagram [data-act=height][aria-pressed=true]').dataset.v,h=n**g;
 $('#nVal').textContent=n;
 s.innerHTML='<path d="M28 7V123H259" fill="none" stroke="#8292ae"/><path d="M28 70h232M28 17h232" fill="none" stroke="#dee5f7" stroke-dasharray="4 3"/><rect x="28" y="'+(123-h*5.3)+'" width="'+(223/n)+'" height="'+(h*5.3)+'" fill="#c8d6fb" stroke="#304eb4"/><g font-size="12" fill="#42597c"><text x="5" y="20">20</text><text x="5" y="74">10</text><text x="14" y="135">0</text><text x="250" y="138">1</text></g>';
 $('#spikeOut').textContent='P(Xₙ > 0) = 1/'+n+'　E[Xₙ] = '+Number((h/n).toFixed(3))
}
function related(p){
 const side=(arr,head,lim=5)=>arr.length?'<section class="links">'+head+arr.slice(0,lim).map(id=>link(id,'<small>'+code(P[id])+'</small><span>'+title(P[id])+'</span>'+icon('right'),'rel')).join('')+'</section>':'';
 let m=p.see.filter(id=>P[id].tab==='cards'),r=p.see.filter(id=>P[id].tab!=='cards');
 let top=['modes','arrows','weak','vitali'].includes(p.id)?mapPanel():['event','ui','dom','uniform-events','conditional-ui','ex-spike','ex-orders'].includes(p.id)?spikePanel():'';
 if(p.tab==='examples'&&!p.index)top+=link('counterexamples',icon('list')+Z('全部反例','All counterexamples')+icon('right'),'shortcut');
 if(p.tab==='cards'||p.tab==='quick'||p.tab==='guide')r=[...tabs.sprint.map(x=>x.id).filter(x=>r.includes(x)),...r.filter(x=>P[x].tab!=='sprint')];
 if(isQ(p))top+=btn('add',icon(state.paper.includes(p.id)?'check':'plus')+Z(state.paper.includes(p.id)?'已加入试卷':'加入试卷',state.paper.includes(p.id)?'Added to paper':'Add to paper'),'toPaper',pressed(state.paper.includes(p.id)));
 if(p.tab==='sprint')top+=btn('strategy',icon('clock')+Z('复习计划 · '+state.hours+' 小时',state.hours+'h practice plan')+icon('right'),'shortcut');
 if(p.tab==='quick'){const a=[30,20,15][4-state.hours];top+='<section class="quickPlan">'+label('查漏补缺','Last review','clock')+'<p>'+Z('先做 5 分钟诊断，再用 '+(a-10)+' 分钟复习标记题，最后 5 分钟复测。','Diagnose for 5 min. Review marked items for '+(a-10)+' min. Retest for 5 min.')+'</p>'+btn('diagnose',Z('开始诊断','Start')+icon('next'),'inline')+'</section>'}
 if(p.tab==='guide'&&!p.series&&!p.index){
  top+=btn('quiz',icon('check')+Z('判断自测','True or false')+icon('right'),'shortcut');
  top+=btn('proofs',icon('list')+Z('展开或收起全部证明','Toggle all proofs'),'shortcut');
 }
 if(p.series)top+=link('skorokhod',icon('list')+Z('全部 Skorokhod 例题','All Skorokhod examples')+icon('right'),'shortcut');
 if(p.id==='skorokhod')top+=link('counterexamples',icon('list')+Z('查找反例','Counterexamples')+icon('right'),'shortcut');
 top+=btn('notation',icon('book')+Z('常用记号','Notation')+icon('right'),'shortcut');
 top+=side(pitfallRefs(p).slice(1),link('pitfalls',label('其他易错点','More pitfalls','bulb')+icon('right'),'exampleMore'));
 if(p.tab==='cards'&&p.group==='A')top+=btn('compare',icon('compare')+Z('辨析相近概念','Compare concepts')+icon('right'),'shortcut');
 let priority=p.tab==='quick'?items.filter(x=>state.retry.includes(x.id)&&x.see.includes(p.id)).map(x=>x.id):[];
 const examples=p.tab==='examples'?[]:tabs.examples.filter(e=>e.see.includes(p.id)).map(e=>e.id);
 if(!p.index&&!p.series&&p.tab!=='examples'&&p.tab!=='pitfalls'){
  const practice=skPages.filter(e=>e.see.includes(p.id)).map(e=>e.id);
  if(practice.length)r.unshift(...practice.slice(0,2));
 }
 return top+side(priority,label('我的再看清单','My retries','retry'))+side(m,label('相关知识卡','Related cards','book'),4)+side(examples,link('counterexamples',label('相关反例','Counterexamples','list')+icon('right'),'exampleMore'),3)+side(r,label('关联内容','Continue studying','list'),8);
}
function fit(root=document){
 const blocks=all('.formula',root).filter(f=>f.clientWidth);
 for(const f of blocks){f.classList.remove('wrap','split');f.style.fontSize='';if(!f.dataset.card)f.removeAttribute('tabindex')}
 for(const f of blocks){
  const k=f.querySelector(':scope > .katex-display');
  if(!k)continue;
  const ratio=(f.clientWidth-6)/k.scrollWidth;
  if(ratio<1)f.style.fontSize=Math.max(.84,ratio-.01)+'em';
  if(f.scrollWidth>f.clientWidth+2){
    f.classList.add('wrap');const tmp=f.querySelector('template');
    if(tmp){if(!f.querySelector('.rows')){let d=document.createElement('div');d.className='rows';d.append(tmp.content.cloneNode(true));f.append(d)}f.classList.add('split')}
  }
  if(f.scrollWidth>f.clientWidth+2){f.tabIndex=0;if(!f.dataset.card)f.ariaLabel=Z('横向查看公式','Scrollable formula')}
 }
}
function render(reset=false){
 state.last=here;state.recent[tab()]=here;save();const p=record();
 if(!visible().some(x=>x.id===here))filter='all';
 head();rail();
 $('#reading').innerHTML=pageBody(p);$('#context').innerHTML=related(p);
 mountConvergenceMap();
 mountStudyFigures(p.id);
 neighbors();if(p.tab==='guide'||p.tab==='examples')figures();drawSpike();fit($('#reader'));
 const a=$('#reading .answer');if(a)a.addEventListener('toggle',()=>{view[p.id]=a.open});
 if(reset)window.scrollTo(0,0);
 const now=$('#sections [aria-current]'), bar=$('#sections');
 if(now&&bar.scrollWidth>bar.clientWidth){
  const a=now.getBoundingClientRect(),r=bar.getBoundingClientRect();
  if(a.left<r.left||a.right>r.right)bar.scrollLeft+=a.left-r.left-20;
 }
}
