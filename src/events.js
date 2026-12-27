const dialog=$('#dialog');
let searchTerm='',folder='saved',cardParent=null;
const toggle=(list,id)=>state[list]=state[list].includes(id)?state[list].filter(x=>x!==id):[...state[list],id];
const empty=()=>'<p class="muted">'+Z('暂无匹配内容。','No matches yet.')+'</p>';
function drawer(on){document.body.classList.toggle('open',on);$('#veil').hidden=!on;$('#menu').setAttribute('aria-expanded',String(on))}
function modal(kind,name,body,cls=''){
 drawer(false);dialogKind=kind;dialog.className=cls;
 dialog.innerHTML='<div class="dlgHead"><h2 id="dialogTitle">'+name+'</h2><div>'+btn('lang',Z('EN','中文'),'langBtn')+ico('close','close',Z('关闭','Close'))+'</div></div><div class="dlgBody">'+body+'</div>';
 dialog.setAttribute('aria-labelledby','dialogTitle');
 if(!dialog.open)dialog.showModal();
 dialog.querySelector('.dlgBody').scrollTop=0;fit(dialog)
}
function popCard(id){
 const p=P[id];focusCard=id;
 if(!dialog.open)cardParent=null;
 else if(['compare','notation','diagnose','quiz'].includes(dialogKind))cardParent={kind:dialogKind,y:$('.dlgBody').scrollTop,opened:all('details',dialog).map(d=>d.open)};
 const back=cardParent?btn('returnDialog',icon('back')+Z('返回上页','Go back'),'backToTest'):'';
 modal('card',Z('知识卡片','Concepts')+' · '+code(p),back+'<div class="readPop"><h1>'+title(p)+'</h1>'+card(p)+
 '<div class="tags">'+p.see.filter(k=>P[k].tab==='cards').map(k=>abr(k)).join('')+'</div>'+link(p.id,Z('打开完整卡片','Open in reader')+icon('next'),'inline')+'</div>')
}
function reference(kind){
 const isNotation=kind==='notation';
 const label=Z('常用记号','Notation'),other=Z('易混条件辨析','Compare conditions');
 const nav='<div class="seg wide">'+btn('compare',other,'',pressed(!isNotation))+btn('notation',label,'',pressed(isNotation))+'</div>';
 const entries=DB[kind].map(([id,tex,name,note])=>'<button class="compare" data-card="'+id+'"><span>'+math(tex)+'</span><span><b>'+loc(name)+'</b><small>'+math(loc(note))+'</small><em>'+title(P[id])+'</em></span>'+icon('right')+'</button>').join('');
 modal(kind,isNotation?label:Z('题目里，什么量要小？','What has to be small?'),nav+entries+
 '<div class="tags">'+['density','cdf','modes','arrows'].map(k=>abr(k)).join('')+'</div>')
}
function compare(){reference('compare')}
function notation(){reference('notation')}
function timing(){
 let min=0,html='';
 const slot=(title,d)=>{html+='<div class="slot"><span>'+Math.floor(min/60)+':'+nn(min%60)+'</span><div>'+title+'</div><b>'+d+Z(' 分',' min')+'</b></div>';min+=d};
 tabs.sprint.forEach(p=>{if(p.id==='a3')slot(Z('休息','Break'),state.hours===2?5:10);const time=minutes(p);if(time)slot(link(p.id,code(p)+' · '+title(p)),time)});
 slot(link('r1',Z('考前速查','Quick review')),[30,20,15][4-state.hours]);
 modal('strategy',Z('半天刷题','Practice plan'),'<div class="seg wide">'+[2,3,4].map(k=>btn('time',k+Z(' 小时','h'),'','data-v="'+k+'" '+pressed(state.hours===k))).join('')+'</div>'+html+DB.strategy);
}
function diagnostic(){modal('diagnose',Z('考前速查','Last review'),math(loc(DB.diagnostic)).replace('<!--UI-GIVEN-->',uiGiven()))}
function quiz(){
 const actual=Object.keys(testVotes),score=actual.filter(n=>DB.quizzes[n].ans===testVotes[n]).length;
 modal('quiz',Z('判断自测','True or false'),' <div class="quizTools">'+Z('已答 '+actual.length+' / 11，答对 '+score,actual.length+' of 11 answered · '+score+' correct')+btn('resetQuiz',Z('重新开始','Restart'),'secondary')+'</div>'+
 DB.quizzes.map(({prompt:q,ans,why,topic},i)=>'<div class="qtest"><b>'+nn(i+1)+'</b> '+math(loc(q))+'<div class="choices">'+['true','false'].map((v,j)=>btn('judge',j?Z('错误','False'):Z('正确','True'),'pick '+(testVotes[i]===v?(ans===v?'correct':'wrong'):''),'data-i="'+i+'" data-v="'+v+'"')).join('')+'</div>'+(testVotes[i]?'<div class="feedback">'+math(loc(why))+' '+link('g-'+topic,Z('回看专题','Theory'))+'</div>':'')+'</div>').join(''))
}
function refreshModal(){
 const f={card:()=>popCard(focusCard),compare,notation,strategy:timing,search:()=>search(false),saved:()=>search(true),diagnose:diagnostic,quiz,type:prefs,paper};
 if(dialog.open&&f[dialogKind])f[dialogKind]();
}
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s.‐–—\\_{}·\-^]/g,'');
function match(p,q){
 if(!searchIndex){
  searchIndex={};
  for(const o of items){
   const text=[code(o),o.id,...o.name,...(o.parts?.[0]||o.lead||[]),...(o.tab==='sprint'?o.parts[2]:[]),o.topic||'',...(o.topic?DB.names[o.topic]:[]),...(o.see.filter(x=>P[x].tab==='cards').flatMap(x=>P[x].name))].join(' ');
   const known={modes:'as Lp L1 L2 几乎处处 依概率 依分布 依律 弱收敛 in probability in distribution',arrows:'L1 L2 Lp 反例 implication',as:'零积分性质 非负随机变量 几乎处处相等 zero expectation equality',tower:'提出因子 塔式性质 conditional mean',uc:'uniform continuity',ui:'UI uniform integrability 一致可积',ce:'conditional expectation 条件期望',generator:'pi lambda π λ 派兰姆达',weak:'Skorohod Skorokhod 弱收敛',event:'UAC 绝对连续',vitali:'L1 L2 Lp'};
   const extra=o.tab==='examples'?[...codes.examples,...(DB.exampleGroups[o.group]||[]),...(o.parts||[]).flat().slice(2),...o.see.map(k=>code(P[k]))].join(' '):'';
   const sk=o.series?['Skorokhod Skorohod 构造 副本 耦合',...DB.skGroups[o.group],...o.parts[1],...o.see.map(id=>code(P[id]))].join(' '):'';
   const pit=o.tab==='pitfalls'?[...codes.pitfalls,...(o.parts||[]).flat(),...o.see.map(k=>code(P[k]))].join(' '):'';
   const observation=['r11','extrema'].includes(o.id)?'max min maximum minimum 给定最大值 给定最小值 条件期望公式 极值 '+o.parts[1].join(' '):'';
   searchIndex[o.id]=norm(plain([text,extra,sk,pit,observation,known[o.id]||''].join(' ')));
  }
 }
 return q.trim().split(/\s+/).every(x=>searchIndex[p.id].includes(norm(x)));
}
function resultList(){
 const isSaved=dialogKind==='saved',base=isSaved?[...state[folder]].reverse().map(id=>P[id]):items;
 const ls=base.filter(p=>match(p,searchTerm));
 if(searchTerm)ls.sort((a,b)=>Number(norm(code(b))===norm(searchTerm))-Number(norm(code(a))===norm(searchTerm)));
 $('#results').innerHTML=ls.length?ls.map(p=>'<div>'+link(p.id,'<span class="num">'+code(p)+'</span><span>'+title(p)+'</span><small>'+loc(codes[p.tab])+'</small>','result')+(isSaved?btn('unfile',icon('close'),'icon','data-id="'+p.id+'" aria-label="'+Z('移除','Remove')+'"'):'')+'</div>').join(''):empty();
}
function search(isSaved=false){
 const folders=isSaved?'<div class="seg wide">'+['saved','retry','done'].map((k,i)=>btn('folder',loc([['Saved','收藏夹'],['Retry','再看'],['Done','掌握']][i])+' '+state[k].length,'','data-v="'+k+'" '+pressed(k===folder))).join('')+'</div>':'';
 modal(isSaved?'saved':'search',isSaved?Z('我的复习','My review'):Z('搜索全部内容','Search all sections'),folders+'<input id="query" aria-label="'+Z('搜索','Search')+'" placeholder="'+Z('如 依概率、UI、HW6.3、T14','Try UI, HW6.3 or T14')+'" type="search" value="'+esc(searchTerm)+'"><div id="results"></div>');
 resultList();if(!isSaved)$('#query').focus()
}
function prefs(){
 modal('type',Z('阅读设置','Reader settings'),label('正文字号','Reading size')+'<div class="seg wide">'+[0,1,2].map(i=>btn('fontsize',loc([['Small','小'],['Default','标准'],['Large','大']][i]),'','data-v="'+i+'" '+pressed(i===state.size))).join('')+'</div>'+
 '<p class="muted">'+Z('收藏、进度和试卷只存在当前浏览器。换设备时可导出记录，再在新设备导入。导入会替换这台设备上的学习记录。','Bookmarks, progress and paper selections stay in this browser. Importing a file replaces this browser’s study record.')+'</p>'+
 (unavailable?'<p>'+Z('当前浏览器无法保存进度，请导出备份。','Local saving is unavailable. Export a backup.')+'</p>':'')+
 '<div class="choices">'+btn('export',icon('export')+Z('导出记录','Export progress'),'primary')+btn('import',Z('导入记录','Import progress'),'secondary')+'<input type="file" accept=".json" id="importFile" hidden></div>'+
 '<p class="muted">'+Z('按 / 搜索，左右方向键切换条目，Esc 关闭弹窗。','Use / to search, arrow keys to move, and Esc to close a dialog.')+'</p>'+btn('offline',icon('export')+Z('下载离线版 HTML','Download offline HTML'),'secondary')+
 '<a class="inline repo" href="https://github.com/hanajd/advanced-probability" target="_blank" rel="noopener noreferrer">'+Z('网站源码','Source on GitHub')+icon('arrow')+'</a>','settings')
}
function switchLang(cn){
 const el=$('#reading .answer'),opened=el?.open;
 const idx=all('#reading details').map(d=>d.open);
 const y=window.scrollY, old=dialog.open?$('.dlgBody').scrollTop:0;
 zh=state.zh=cn;if(el)view[here]=opened;render();
 all('#reading details').forEach((x,i)=>{if(idx[i]!=null)x.open=idx[i]});
 window.scrollTo(0,y);
 if(dialog.open){refreshModal();$('.dlgBody').scrollTop=old}
}
function mark(kind){
 toggle(kind,here);if(state[kind].includes(here)){const other=kind==='done'?'retry':'done';state[other]=state[other].filter(x=>x!==here)}
 save();rail();neighbors()
}
function selectionChanged(){
 save();if(dialogKind==='paper'&&dialog.open)chosenList();
 const add=$('[data-act=add]');if(add){const p=state.paper.includes(here);add.setAttribute('aria-pressed',String(p));add.innerHTML=icon(p?'check':'plus')+Z(p?'已加入试卷':'加入试卷',p?'Added to paper':'Add to paper')}
}
function refreshChoice(b){
 const wrap=b.closest('.try'),p=P[b.dataset.id];votes[p.id]=b.dataset.v;
 wrap.outerHTML=ask(p);const v=document.querySelector((dialog.open?'#dialog':'#reading')+' .try');fit(v);
 const end=v.getBoundingClientRect().bottom-(dialog.open?$('.dlgBody').getBoundingClientRect().bottom:innerHeight-80);
 if(end>0){if(dialog.open)$('.dlgBody').scrollTop+=end+14;else window.scrollBy(0,end+14)}
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a){
  drawer(false);if(dialog.open)dialog.close();
  if(a.matches('.mapLink')&&mapView==='map'&&mapSource!==null)memScroll.delete('counterexamples');
  if(a.hash==='#'+here){e.preventDefault();window.scrollTo(0,0)}
  return;
 }
 const b=e.target.closest('button,[data-card]');if(!b)return;
 if(b.dataset.card){popCard(b.dataset.card);return}
 const {act,v,id,i}=b.dataset;switch(act){
  case 'menu':drawer(!document.body.classList.contains('open'));break;
  case 'close':dialog.close();break;
  case 'returnDialog':{
   if(cardParent){
    const {kind,y,opened}=cardParent;cardParent=null;dialogKind=kind;refreshModal();
    all('details',dialog).forEach((d,i)=>{if(i<opened.length)d.open=opened[i]});
    $('.dlgBody').scrollTop=y;
   }
   break;
  }
  case 'zh':case 'en':case 'lang':switchLang(act==='lang'?!zh:act==='zh');break;
  case 'mapView':changeMapView(v);break;
  case 'mapNode':focusMode(+v);break;
  case 'mapProof':showMapProof(v);break;
  case 'compare':compare();break;
  case 'notation':notation();break;
  case 'search':searchTerm='';search();break;
  case 'saved':searchTerm='';folder=state.saved.length?'saved':state.retry.length?'retry':'saved';search(true);break;
  case 'folder':folder=v;search(true);break;
  case 'unfile':toggle(folder,id);save();render();search(true);break;
  case 'type':prefs();break;
  case 'fontsize':state.size=+v;render();prefs();break;
  case 'export':download('probability-progress.json',JSON.stringify({version:1,progress:state},null,2),'application/json');break;
  case 'import':$('#importFile').click();break;
  case 'offline':{const a=document.createElement('a');a.href=location.href.split('#')[0];a.download='Advanced-Probability.html';document.body.append(a);a.click();a.remove();break}
  case 'retry':case 'done':mark(act);break;
  case 'save':toggle('saved',id);save();b.outerHTML=saveBtn(P[id]);rail();toast(Z(state.saved.includes(id)?'已收藏，可在收藏夹查看':'已取消收藏',state.saved.includes(id)?'Bookmark saved':'Bookmark removed'));break;
  case 'vote':refreshChoice(b);break;
  case 'height':all('.diagram [data-act=height]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));drawSpike();break;
  case 'time':state.hours=+v;save();if(dialog.open)timing();render();break;
  case 'strategy':timing();break;
  case 'diagnose':diagnostic();break;
  case 'quiz':quiz();break;
  case 'judge':{const body=$('.dlgBody'),y=body.scrollTop;testVotes[i]=v;quiz();$('.dlgBody').scrollTop=y;break}
  case 'resetQuiz':for(const n in testVotes)delete testVotes[n];quiz();break;
  case 'proofs':{const x=all('.proof');const open=x.some(a=>!a.open);x.forEach(d=>d.open=open);fit();break}
  case 'filter':{filter=v;const p=visible()[0];if(p&&!visible().includes(record()))location.hash=p.id;else rail();break}
  case 'add':toggle('paper',here);selectionChanged();toast(Z(state.paper.includes(here)?'已加入试卷':'已移出试卷',state.paper.includes(here)?'Added to paper':'Removed'));break;
  case 'paper':paperView='edit';paper();break;
  case 'paperEdit':paperView='edit';paper();break;
  case 'paperPreview':paperView='preview';paper();break;
  case 'sample':sampleQuestions();selectionChanged();break;
  case 'remove':toggle('paper',id);selectionChanged();drawPickList();break;
  case 'paperSave':outputSheet(false);break;
  case 'paperPrint':outputSheet(true);break;
 }
});
dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()});
dialog.addEventListener('close',()=>{if(!dialog.open){dialogKind='';dialog.innerHTML=''}});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='query'){searchTerm=t.value;resultList()}
 if(t.id==='exampleQuery'){exampleSearch=t.value;$('#exampleRows').innerHTML=exampleRows()}
 if(t.id==='paperFind'){paperQuery=t.value;drawPickList()}
 if(t.id==='howMany')paperCount=Math.min(156,Math.max(1,Math.floor(+t.value||1)));
 if(t.id==='nSpike')drawSpike();
});
document.addEventListener('change',async e=>{
 const t=e.target;
 if(t.id==='exampleTopic'){exampleTopic=t.value;$('#exampleRows').innerHTML=exampleRows()}
 if(t.closest('#candidates')){toggle('paper',t.value);selectionChanged()}
 if(t.id==='paperScope'){scope=t.value;paperTopic='';paperQuery='';paper()}
 if(t.id==='paperTopic'){paperTopic=t.value;drawPickList()}
 if(t.id==='paperMode'){paperMode=t.value;paper()}
 if(t.id==='importFile'&&t.files.length){
  try{const file=t.files[0];if(file.size>200000)throw Error();
   const data=JSON.parse(await file.text());if(data.version!==1||!Array.isArray(data.progress.done))throw Error();
   if(!confirm(Z('用导入的进度替换这台设备上的记录？','Replace your local study record?')))return;
   state=clean(data.progress);zh=state.zh;save();dialog.close();here=state.last;history.replaceState(null,'','#'+here);render(true);toast(Z('已导入','Imported'))
  }catch{alert(Z('无法读取这份学习记录。','Invalid progress file.'))}
 }
});
document.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('.termDisplay')){e.preventDefault();e.target.click();return}
 if(e.key==='Escape'&&!dialog.open)drawer(false);
 if(dialog.open||e.target.closest('input,select,textarea,[contenteditable]')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Escape'&&e.target.closest('#convergencePanel')&&mapView==='map'&&mapSource!==null){focusMode(-1);return}
 if(e.target.closest('#convergencePanel')&&e.key.startsWith('Arrow')){
  const node=e.target.closest('.modeNode');
  if(node){
   const n=+node.dataset.v;
   const next={ArrowLeft:AS,ArrowRight:LP,ArrowUp:n===LAW?PROB:AS,ArrowDown:n===PROB||n===LAW?LAW:PROB};
   e.preventDefault();$('.modeNode.node'+next[e.key]).focus();
  }
  return;
 }
 if(e.key==='/'){e.preventDefault();searchTerm='';search()}
 if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&!e.target.closest('.formula')){
  const list=readingOrder(),i=list.indexOf(record())+(e.key==='ArrowLeft'?-1:1);if(list[i]){e.preventDefault();location.hash=list[i].id}
 }
});
let wait;
addEventListener('resize',()=>{clearTimeout(wait);wait=setTimeout(()=>{if(innerWidth>980)drawer(false);fit()},120)});
document.addEventListener('toggle',e=>{
 const d=e.target;
 if(d.dataset.fold)d.open?openChecks.add(d.dataset.fold):openChecks.delete(d.dataset.fold);
 if(d.matches('details[open]'))fit(d);
},true);
if(!location.hash||!Object.hasOwn(P,location.hash.slice(1)))history.replaceState(null,'','#'+here);
history.scrollRestoration='manual';
addEventListener('hashchange',()=>{
 if(dialog.open)dialog.close();drawer(false);memScroll.set(here,window.scrollY);
 const old=tab();here=route();if(old!==tab())filter='all';
 render(true);if(memScroll.has(here))window.scrollTo(0,memScroll.get(here))
});
render(true);document.fonts.ready.then(()=>fit());
