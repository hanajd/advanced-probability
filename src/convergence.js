// The order follows content/modes.json. AS and LP are incomparable.
const AS=0, PROB=1, LP=2, LAW=3;
let mapView='map',mapSource=null,mapObserver;
// Keep open explanations when following a reference and returning in this tab.
const openChecks=new Set();
function reviewFold(key,heading,body,cls){
 return detail(heading,body,openChecks.has(key),cls).replace('<details ','<details data-fold="'+key+'" ');
}
function boundaryCheck(id){
 const {name,parts,see}=DB.boundaries[id];
 const refs=see.map(key=>link(key,code(P[key])+' · '+title(P[key])+icon('right'),'reasonExample')).join('');
 const answer=math(loc(parts[1]).replace(/\bE\d{2}\b/g,n=>{
  const ref=see.find(key=>code(P[key])===n);
  return ref?link(ref,n,'inlineRef'):n;
 }));
 return reviewFold(id,'<b>'+Z('快检','Quick test')+'</b><span>'+loc(name)+'</span>',
  math(loc(parts[0]))+reviewFold(id+'-answer',Z('核对答案与理由','Check reasoning'),answer+refs,'checkResult'),'boundaryCheck');
}
function mapLink(){
 const focused=mapView==='map'&&mapSource!==null;
 const text=focused?Z('返回脑图 · ','Back to map · ')+modeName(mapSource):
  mapView==='table'?Z('收敛关系表与反例','Table and counterexamples'):Z('收敛脑图与反例','Convergence map and examples');
 return link('counterexamples',icon(focused?'back':'chart')+text,'inline mapLink');
}
function modeName(i){
 return Z(['几乎处处收敛','依概率收敛','Lᵖ 收敛','依分布收敛'],['Almost surely','In probability','In Lᵖ','In distribution'])[i];
}
function convergencePanel(){
 const toggle='<div class="seg" role="group" aria-label="'+Z('收敛关系视图','Convergence view')+'">'+
  btn('mapView',Z('脑图','Map'),'','data-v="map" '+pressed(mapView==='map'))+
  btn('mapView',Z('表格','Table'),'','data-v="table" '+pressed(mapView==='table'))+'</div>';
 return '<section id="convergencePanel"><div class="mapTitle"><h1>'+title(record())+'</h1>'+toggle+
  '</div><div id="convergenceView">'+convergenceView()+'</div></section>';
}
function convergenceView(){
 const note='<p class="exNote">'+Z('同一空间、同一目标，0 &lt; p &lt; ∞。若极限为常数，依分布收敛也推出依概率收敛。','Same space and target, 0 &lt; p &lt; ∞. Convergence in law to a constant also gives convergence in probability.')+'</p>';
 if(mapView==='table')return '<p class="exIntro">'+Z('从行读向列。✓ 表示可以推出，点编号查看反例。','Read from row to column. A check means the implication holds. Select a number for a counterexample.')+'</p>'+implicationTable()+note;
 const legend='<div class="mapKey"><span class="valid">'+Z('可以推出','Holds')+'</span><span class="invalid">'+Z('一般推不出','Fails in general')+'</span>'+
  '<small>'+Z('点节点看条件','Pick a node')+'<em>'+Z('，点编号看反例',' · Tap a code for an example')+'</em></small>'+btn('mapNode',icon('back')+Z('查看全图','Show all'),'mapBack','data-v="-1"')+'</div>';
 const nodes=[AS,LP,PROB,LAW].map(i=>btn('mapNode','<strong>'+modeName(i)+'</strong>'+math(DB.modeRows[i][1]),'modeNode node'+i,
  'data-v="'+i+'" '+pressed(mapSource===i)+' aria-controls="modeNotes" aria-label="'+Z('已知'+modeName(i),'Start here · '+modeName(i))+'"')).join('');
 return legend+'<div class="modeBoard" role="group" aria-label="'+Z('四种收敛关系脑图','Map of convergence implications')+'">'+
  '<svg aria-hidden="true" class="modeLines"></svg>'+nodes+'<div class="modeLabels"></div></div>'+
  '<div id="modeNotes" aria-live="polite"></div>'+note;
}
function changeMapView(v){
 if(v===mapView)return;
 mapView=v;
 all('[data-act="mapView"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
 $('#convergenceView').innerHTML=convergenceView();
 mountConvergenceMap();
}
function mountConvergenceMap(){
 mapObserver?.disconnect();
 const board=$('.modeBoard');
 if(!board)return;
 updateModeSelection();
 // The article changes width with the sidebars, available fonts and reader size.
 if(typeof ResizeObserver!=='undefined'){
  mapObserver=new ResizeObserver(drawModeEdges);
  mapObserver.observe(board);
 }
}
function focusMode(i){
 const old=mapSource;
 mapSource=i<0||i===old?null:i;
 updateModeSelection();
 if(i<0&&old!==null)$('.modeNode.node'+old).focus({preventScroll:true});
}
function showMapProof(pair){
 const [i,j]=[...pair].map(Number);
 if(i!==mapSource)focusMode(i);
 const proof=$('#modeNotes [data-fold="edge-'+i+j+'"]');
 proof.open=true;
 fit(proof);
 proof.querySelector('summary').focus({preventScroll:true});
 proof.scrollIntoView({block:'nearest'});
}
function updateModeSelection(){
 const selected=mapSource!==null;
 $('#convergencePanel').classList.toggle('focused',selected);
 for(const b of all('.modeNode'))b.setAttribute('aria-pressed',+b.dataset.v===mapSource);
 $('#modeNotes').innerHTML=selected?modeNotes(mapSource):'';
 drawModeEdges();
 fit($('#modeNotes'));
}
function modeNotes(i){
 const rows=DB.convergence[i].map((edge,j)=>({edge,j})).filter(t=>t.edge)
  .sort((a,b)=>Number(!!a.edge.example)-Number(!!b.edge.example));
 const notes=rows.map(({edge,j})=>{
  const p=P[edge.example];
  let ref=p?link(p.id,code(p)+' · '+title(p)+icon('right'),'reasonExample'):'';
  if(i===LAW&&j===AS){
   const constant=P['ex-independent'];
   ref+=link(constant.id,code(constant)+' · '+Z('极限为常数时的反例','Counterexample with a constant limit')+icon('right'),'reasonExample');
  }
  const summary='<span class="'+(p?'invalid':'valid')+'">'+(p?Z('一般推不出','Not guaranteed'):Z('可以推出','Follows'))+
   '</span><span>'+modeName(j)+'</span>';
  return reviewFold('edge-'+i+j,summary,math(loc(edge.note))+ref,'modeReason');
 }).join('');
 return '<div class="modeSource"><b>'+Z('已知','Given ')+math(DB.modeRows[i][1])+'</b>'+abr('modes',Z('查看定义','Definitions'))+'</div>'+notes;
}

// Route arrows between the measured buttons. Each edge ends just outside the target.
// For a selected source draw only its outgoing implications and counterexamples.
function drawModeEdges(){
 const board=$('.modeBoard');if(!board)return;
 const rect=board.getBoundingClientRect();
 if(!rect.width)return;
 const nodes=DB.modeRows.map((_,i)=>{
  const r=board.querySelector('.node'+i).getBoundingClientRect();
  const x=r.x-rect.x,y=r.y-rect.y,w=r.width,h=r.height;
  return {x,y,w,h,c:x+w/2,m:y+h/2,r:x+w,b:y+h};
 });
 const a=nodes[AS],l=nodes[LP],p=nodes[PROB],d=nodes[LAW],mid=p.c;
 const labels=[],paths=[];
 function edge(i,j,path,x,y,method=''){
  if(mapSource!==null&&mapSource!==i)return;
  const id=DB.convergence[i][j].example;
  const color=id?'invalid':'valid';
  paths.push('<path class="'+color+'" data-pair="'+i+j+'" d="'+path+'" marker-end="url(#end-'+color+')"/>');
  const style='style="left:'+x+'px;top:'+y+'px"';
  if(!id){
   if(method)labels.push(btn('mapProof',method,'modeMethod',style+' data-v="'+i+j+'" data-pair="'+i+j+'" aria-label="'+Z('查看证明 · ','Show proof · ')+method+'"'));
   return;
  }
  const txt=esc(modeName(i)+Z(' 一般推不出 ',' ⇏ ')+modeName(j)+' · '+code(P[id])+' '+rawTitle(P[id]));
  labels.push('<a class="mapCase" href="#'+id+'" '+style+' data-pair="'+i+j+'" aria-label="'+txt+'" title="'+txt+'">'+code(P[id])+'</a>');
 }
 const topY=a.y+a.h*.26,botY=a.b-a.h*.26;
 edge(AS,LP,'M'+(a.r+3)+' '+topY+'H'+(l.x-4),mid,topY);
 edge(LP,AS,'M'+(l.x-3)+' '+botY+'H'+(a.r+4),mid,botY);
 // Top branches meet in probability. Use distinct ports for the return directions.
 for(const i of [AS,LP]){
  const t=nodes[i],s=i===AS?1:-1,x=t.c-s*t.w*(mapSource===i ? .10 : .21);
  const end= s===1?p.x-4:p.r+4, bend=Math.min(20,Math.abs(end-x)/2);
  const level=p.m+3;
  edge(i,PROB,'M'+x+' '+(t.b+3)+'V'+(level-bend)+'Q'+x+' '+level+' '+(x+s*bend)+' '+level+'H'+end,
   x,t.b+(level-t.b)*.43,i===AS?'DCT':'Markov');
  const x1=mid-s*p.w*.28,x2=t.c+s*t.w*.23,turn=(p.y+t.b)/2;
  edge(PROB,i,'M'+x1+' '+(p.y-3)+' C'+x1+' '+turn+' '+x2+' '+turn+' '+x2+' '+(t.b+4),(x1+x2)/2,turn);
  // The direct outer arcs are transitive consequences (or their failed converses).
  if(mapSource===i||mapSource===LAW){
   const xx=t.c,y=d.m,endX=mid-s*(d.w/2+4),r=20;
   // When a top mode is selected, branch off at its outside edge to avoid the inner route.
   const out=t.c-s*t.w*.43;
   edge(i,LAW,'M'+out+' '+(t.b+3)+'V'+(y-r)+'Q'+out+' '+y+' '+(out+s*r)+' '+y+'H'+endX,out,p.b+16);
   edge(LAW,i,'M'+endX+' '+y+'H'+(xx+s*r)+'Q'+xx+' '+y+' '+xx+' '+(y-r)+'V'+(t.b+4),xx,p.m);
  }
 }
 const down=mid-p.w*.22,up=mid+p.w*.22,half=(p.b+d.y)/2;
 edge(PROB,LAW,'M'+down+' '+(p.b+3)+'V'+(d.y-4),down,half,Z('夹逼','CDF'));
 edge(LAW,PROB,'M'+up+' '+(d.y-3)+'V'+(p.b+4),up,half);
 const markers=['valid','invalid'].map(name=>'<marker id="end-'+name+'" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto" markerUnits="userSpaceOnUse"><path class="'+name+'" d="M0 0L10 5L0 10L2.3 5Z"/></marker>').join('');
 board.querySelector('.modeLines').innerHTML='<defs>'+markers+'</defs>'+paths.join('');
 const labelBox=board.querySelector('.modeLabels'),focused=document.activeElement;
 const restore=labelBox.contains(focused)&&focused.dataset.pair;
 labelBox.innerHTML=labels.join('');
 if(restore)labelBox.querySelector('[data-pair="'+restore+'"]')?.focus({preventScroll:true});
}
