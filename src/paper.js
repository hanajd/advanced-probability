let paperTopic='',paperCount=5,scope='bank',paperQuery='',paperView='edit';
const chosen=()=>state.paper.map(id=>P[id]);
const select=(id,list,sel)=>'<select id="'+id+'" aria-label="'+id+'">'+list.map(([k,v])=>'<option value="'+esc(k)+'" '+(k===sel?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select>';
function bankForPaper(){
 return items.filter(p=>p.tab===scope&&(!paperTopic||p.topic===paperTopic)&&(!paperQuery||match(p,paperQuery)));
}
function drawPickList(){
 const arr=bankForPaper();
 $('#candidates').innerHTML=arr.map(p=>'<label class="candidate"><input type="checkbox" value="'+p.id+'" '+(state.paper.includes(p.id)?'checked':'')+'><span class="num">'+code(p)+'</span><span>'+title(p)+'</span></label>').join('')||empty();
}
function chosenList(){
 const n=state.paper.length;
 $('#selected').innerHTML=label('已选 '+n+' 题','Selected · '+n,'paper')+chosen().map((p,i)=>'<div class="selected"><b>'+nn(i+1)+'</b>'+link(p.id,code(p)+'　'+title(p))+
  '<button data-act="remove" data-id="'+p.id+'" aria-label="'+Z('移除','Remove')+'">'+icon('close')+'</button></div>').join('')+
  (n?'':'<p class="muted">'+Z('选一组题，也可以在每道题旁点「加入试卷」。','Pick a set or add questions from the reader.')+'</p>');
 all('[data-paper-output]').forEach(b=>b.disabled=!n)
}
function sampleQuestions(){
 const pool=bankForPaper().filter(p=>!state.paper.includes(p.id));
 if(!pool.length)return toast(Z('没有待加入的题目','No more matching questions'));
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 state.paper.push(...pool.slice(0,paperCount).map(p=>p.id));save();drawPickList();chosenList();
}
function paperContent(){
 const showProblem=paperMode!=='answer',showAnswer=paperMode!=='problem';
 return '<div class="sheet"><h1>'+Z('高等概率论','Advanced Probability')+' · '+loc({problem:['Problems','试题'],answer:['Solutions','答案与解析'],both:['Practice with solutions','试题与解析']}[paperMode])+'</h1>'+
 chosen().map((p,i)=>'<section class="paperQuestion"><h2>'+nn(i+1)+'　'+title(p)+' <small>'+code(p)+'</small></h2>'+
 (showProblem?'<div class="statement">'+part(p,0)+'</div>'+(['p2','p5','q-A6.10','q-D15','q-T13'].includes(p.id)?uiGiven():''):'')+
 (showAnswer?'<div class="answerText">'+label('解析','Solution','list')+part(p,1)+'</div>':'')+prov(p)+'</section>').join('')+'</div>'
}
function paper(){
 const choices=select('paperMode',[['problem',Z('仅试题','Problems')],['answer',Z('仅答案与解析','Solutions')],['both',Z('试题与解析','Both')]],paperMode);
 const controls='<div class="paperTools">'+btn('paperEdit',Z('选题','Select'),'secondary',pressed(paperView==='edit'))+btn('paperPreview',Z('预览','Preview'),'secondary','data-paper-output '+pressed(paperView==='preview'))+choices+
 btn('paperSave',icon('export')+Z('导出 HTML','HTML'),'secondary','data-paper-output')+
 btn('paperPrint',icon('print')+Z('打印','Print'),'primary','data-paper-output')+'</div>';
 if(paperView==='preview'&&state.paper.length){
  modal('paper',Z('我的试卷','My paper'),controls+paperContent(),'paperDlg');return;
 }
 paperView='edit';
 const groups=Object.keys(DB.names).filter(t=>items.some(p=>p.tab===scope&&p.topic===t));
 if(!groups.includes(paperTopic))paperTopic='';
 const tools='<div class="pickTools">'+select('paperScope',['bank','sprint','homework'].map(k=>[k,loc(codes[k])]),scope)+select('paperTopic',[['',Z('全部专题','All topics')],...groups.map(t=>[t,loc(DB.names[t])])],paperTopic)+
 '<input type="search" id="paperFind" value="'+esc(paperQuery)+'" placeholder="'+Z('筛选题号或关键词','Search questions')+'"><div class="take"><input aria-label="'+Z('题量','Quantity')+'" type="number" min="1" max="156" value="'+paperCount+'" id="howMany">'+btn('sample',Z('随机加入','Add random'),'primary')+'</div></div>';
 modal('paper',Z('我的试卷','My paper'),controls+'<div class="paperGrid"><div>'+tools+'<div id="candidates"></div></div><div id="selected"></div></div>','paperDlg');
 drawPickList();chosenList()
}
function download(name,data,mime){
 const url=URL.createObjectURL(new Blob([data],{type:mime})),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
function outputSheet(print){
 const page=paperContent(),elem=document.createElement('main');
 if(print){elem.id='printPaper';elem.innerHTML=page;document.body.append(elem);document.body.classList.add('printing');
  const end=()=>{document.body.classList.remove('printing');elem.remove()};
  window.addEventListener('afterprint',end,{once:true});fit(elem);window.print();return}
 const style=document.querySelector('style').textContent;
 const html='<!doctype html><html lang="'+(zh?'zh-CN':'en')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+Z('高等概率论','Advanced Probability')+'</title><style>'+style+'</style>'+
  '<!--'+document.head.childNodes[Array.from(document.head.childNodes).findIndex(n=>n.nodeType===8)].textContent+'--></head><body class="exported">'+page+'</body></html>';
 download('probability-'+paperMode+'-'+(zh?'zh':'en')+'.html',html,'text/html;charset=utf-8')
}

