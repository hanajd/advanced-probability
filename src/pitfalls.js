// These notes keep their own stable routes. Practice links point to the original
// bilingual pages, so edits to a problem or its solution stay in a single place.
function pitfallIndex(){
 const grouped=Object.entries(DB.pitfallGroups).map(([key,name])=>{
  const rows=tabs.pitfalls.filter(p=>p.group===key).map(p=>
   '<a class="pitRow" href="#'+p.id+'"><span>'+code(p)+'</span><span>'+title(p)+'</span>'+
   icon(state.done.includes(p.id)?'check':'right')+'</a>').join('');
  return '<section class="pitGroup"><h2>'+loc(name)+'</h2>'+rows+'</section>';
 }).join('');
 const focus=(slug,name)=>link('pit-'+slug,name+icon('next'),'pitJump');
 return '<div class="pitIndex"><h1>'+title(record())+'</h1>'+
  '<div class="pitFocus">'+focus('sup',Z('比较 sup 与 max','Compare sup and max'))+
  focus('limsup',Z('区分 limsup 与 lim','Compare limsup and lim'))+
  focus('ui',Z('验证一致可积','Test for UI'))+focus('vitali',Z('应用 Vitali 定理','Apply Vitali’s theorem'))+'</div>'+
  grouped+'</div>';
}
function pitfallRefs(p){
 if(p.index||p.tab==='pitfalls')return [];
 const primary={vitali:'vitali',ui:'ui','g-vitali':'vitali','conditional-ui':'ui','uniform-events':'uniform',mct:'limits',fatou:'limits',
  'g-limits':'limits','g-conditional-moments':'jensen','g-projection':'projection','g-skorokhod':'quantile',cdf:'weak',bc:'events',
  'hw7-1':'lindeberg','hw6-2':'events','sk-01':'quantile','sk-02':'quantile','sk-06':'vitali','sk-07':'weak',a6:'vitali',
  'ex-conditional-spike':'vitali',jensen:'jensen',projection:'projection',quantile:'quantile',lindeberg:'lindeberg',dom:'essential'};
 const first=primary[p.id]?'pit-'+primary[p.id]:null;
 const refs=p.tab==='cards'?[]:tabs.pitfalls.filter(q=>q.see.includes(p.id)&&q.id!==first).map(q=>q.id);
 return first?[first,...refs]:refs;
}
function pitfallShortcut(p){
 const match=P[pitfallRefs(p)[0]];
 if(!match)return '';
 return link(match.id,icon('bulb')+Z('易错点 ','Pitfall ')+code(match)+' · '+title(match)+icon('right'),'pitHint');
}
function pitfallBody(p){
 const targets=p.see.filter(k=>P[k].tab!=='cards'),cards=p.see.filter(k=>P[k].tab==='cards');
 const top='<div class="topline"><div class="meta">'+link('pitfalls',icon('back')+Z('易错点','Pitfalls'),'inline')+
  '<span>'+group(p)+'</span><span class="badge">'+loc(levelNames[p.level])+'</span></div>'+saveBtn(p)+'</div>';
 const practice='<div class="pitPractice"><span>'+Z('配套题','Practice')+'</span>'+
  targets.map(k=>{
   const desc=esc(code(P[k])+' '+plain(rawTitle(P[k])));
   return '<a href="#'+k+'" title="'+desc+'" aria-label="'+desc+'">'+code(P[k])+icon('arrow')+'</a>';
  }).join('')+'</div>';
 const paired=p.id==='pit-ui'?'pit-vitali':p.id==='pit-vitali'?'pit-ui':null;
 const pair=paired?link(paired,icon('book')+title(P[paired])+icon('right'),'pitHint'):'';
 return top+'<h1><span class="serial">'+code(p)+'</span>'+title(p)+'</h1>'+practice+
  '<div class="pitRule">'+math(loc(p.intro))+'</div><figure class="studyFig" id="pit-lab"></figure>'+
  '<div class="tags">'+icon('book')+cards.map(k=>abr(k)).join('')+'</div>'+pair+solution(p)+
  '<div class="pitCheck">'+label('合上解析，自己判断','Check yourself','check')+math(loc(p.selfTest))+
  detail(Z('核对理由','Check the reasoning'),part(p,3),view[p.id]??false,'answer')+'</div>';
}
// Reuse the plotting primitives from the reader. Store UI state per route so
// changing language keeps the chosen index without affecting other examples.
const pitSelections=new Map();
function drawPitfall(id,fig,kit){
 const {setup,range,htmlTable,result,svg,box,dot,line,textAt,blue,green,red,pale,ink,mark}=kit;
 fig.id='fig-'+id;
 const rounded=x=>String(+x.toFixed(4));
 const names={
  'pit-events':kit.coupling,'pit-limits':kit.tailSpike,
  'pit-projection':kit.orthogonal,'pit-weak':kit.jump
 };
 if(names[id])return names[id](fig);
 // A local selection model for presets and checkboxes. Only the plot is
 // redrawn on a change, leaving the active control focused.
 const choices=(group,options,value)=>'<div class="pitChoices" role="group" aria-label="'+esc(group)+'">'+
  options.map(([key,label])=>'<button type="button" data-opt="'+key+'" '+pressed(key===value)+'>'+label+'</button>').join('')+'</div>';
 function choose(initial){
  let v=pitSelections.get(id)??initial;
  return {value:()=>v,listen:draw=>fig.addEventListener('click',e=>{
   const btn=e.target.closest('[data-opt]');if(!btn)return;
   v=btn.dataset.opt;pitSelections.set(id,v);
   all('[data-opt]',fig).forEach(b=>b.setAttribute('aria-pressed',String(v===b.dataset.opt)));
   draw();
  })};
 }
 if(id==='pit-sup'||id==='pit-limsup'){
  const title=Z('同一数列，前缀和尾部各保留哪些项？','A prefix and a tail of the same sequence');
  const opt=choose(id==='pit-sup'?'up':'pulse');
  const cases=[['up','1 − 1/k'],['down','1/k'],['pulse','3, 0, 1, 0, …']];
  const draw=setup(fig,title,range('pitN',Z('分界位置 n','Position n'),1,7,4),(show,n)=>{
   show(n);
   const v=opt.value(),up=v==='up',down=v==='down';
   const term=k=>up?k===1?'0':(k-1)+'/'+k:down?k===1?'1':'1/'+k:k===1?'3':String(k%2);
   const prefix=term(up?n:1),sup=up?'1':down?term(n):n===1?'3':'1',inf=up?term(n):'0';
   const strip=front=>'<div class="pitSeq '+(front?'front':'back')+'">'+Array.from({length:9},(_,z)=>{
    const k=z+1,value=k===9?'…':term(k),on=front?k<=n:k>=n;
    return '<span class="'+(on?'on':'')+(on&&value===(front?prefix:sup)?' peak':'')+'">'+value+'</span>';
   }).join('')+'</div>';
   const row=(l,r)=>'<div class="pitLabel"><b>'+l+'</b><span>'+r+'</span></div>';
   const plot=row(Z('前 '+n+' 项','First '+n+' terms'),'max = '+prefix)+strip(true)+
    row(Z('从第 '+n+' 项起','From term '+n),'inf = '+inf+'　sup = '+sup)+strip(false);
   const hi=down?'0':'1',lo=up?'1':'0';
   return [plot+result('\\liminf_k a_k='+lo+',\\qquad\\limsup_k a_k='+hi),
    up?Z('深色下划线表示取到最大值。每项都小于 1，尾部上确界为 1，取不到。','An underline marks an attained maximum. Every term is below 1. No term attains the tail supremum 1.'):
    down?Z('第一项一直是前缀最大值。尾部最大值为 1/n，向零下降。尾部下确界 0 取不到。','The first term stays in the prefix. The tail maximum 1/n falls to zero. Its infimum 0 is never attained.'):
    Z('首项 3 会留在每个前缀里。去掉首项后，每段无限尾部仍有 0 和 1，所以上下极限不同。','Every prefix keeps the first value 3. After dropping it, every infinite tail still contains 0 and 1. The limits of the two bounds differ.')];
  });
  fig.querySelector('.studyControls').insertAdjacentHTML('beforebegin',choices(Z('数列','Sequence'),cases,opt.value()));
  opt.listen(draw);
  return;
 }
 if(id==='pit-jensen'){
  const title=Z('先选变量，还是看到结果再选？','Choose a variable before or after seeing the outcome');
  return setup(fig,title,range('pitP','P(A)',0,100,50),(show,i)=>{
   const p=i/100;show(p.toFixed(2));
   const t=htmlTable([Z('事件','Event'),Z('概率','Mass'),'X₁','X₂','max'],[
    ['A',p,mark('1',true),'0','1'],['Aᶜ',rounded(1-p),'0',mark('1',true),'1'],[Z('均值','Mean'),'—',p,rounded(1-p),mark('1')]]);
   return [t+result('\\max\\{E X_1,E X_2\\}='+Math.max(i,100-i)/100,'E[\\max\\{X_1,X_2\\}]=1'),
    Z('横着取较大项，每行都是 1。按列取均值后选，只能选一列。','Across each row the maximum is 1. Averaging the columns first permits only one choice for both rows.')];
  });
 }
 if(id==='pit-ui'){
  const title=Z('同一门槛，一项的尾期望与全族的上确界','A single tail and the largest tail at the same cutoff');
  return setup(fig,title,range('pitA',Z('门槛 a','Cutoff a'),1,8,3)+range('pitSpike',Z('选定项 n','Term n'),1,72,5),(show,a,n)=>{
   show(a,n);
   const r=a*a+1,s=1/Math.sqrt(r);
   const pairs=[[n>a?1:0,1],[n>a*a?1/Math.sqrt(n):0,s]];
   const bar=(x,y,h,c)=>box(x,y,96,9,pale)+box(x,y,96*h,9,c)+textAt(x+48,y-7,rounded(h),c);
   let plot=textAt(121,16,Z('选定项','Term n'),blue)+textAt(258,16,Z('全部项 sup','All terms · sup'),green);
   pairs.forEach(([v,m],k)=>{
    const y=51+k*58;
    plot+=textAt(6,y+5,k?'√n':'n',ink,'start')+bar(73,y,v,blue)+bar(210,y,m,green);
   });
   return [svg(135,title,plot)+result('X_n=nI_{\\{U\\le1/n\\}}','Y_n=\\sqrt n I_{\\{U\\le1/n\\}}',
    '\\sup_k E[Y_kI_{\\{Y_k>'+a+'\\}}]=1/\\sqrt{'+r+'}'),
    Z('蓝条固定第 '+n+' 项，绿条遍历所有正整数。上排只要选 k > '+a+' 就贡献 1。下排首个越过门槛的是 k = '+r+'，此后尾期望递减。',
     'Blue fixes term '+n+'. Green ranges over all positive integers. Above, any k > '+a+' contributes 1. Below, k = '+r+' is the first crossing, and the tails decrease thereafter.')];
  });
 }
 if(id==='pit-vitali'){
  const title=Z('同一个尖峰，改变要控制的矩','Keep the spike and change the target moment');
  const opt=choose('1');
  const draw=setup(fig,title,range('powerSpike','r',1,4,2)+range('powerIndex','n',1,32,8),(show,i,n)=>{
   const p=Number(opt.value()),r=i/4,ex=r*p-1;
   show(i===4?'1':i===2?'1/2':i+'/4',n);
   // A fixed scale in the horizontal direction. Label the height explicitly
   // instead of comparing areas of rectangles drawn on different scales.
   const label=Z('尖峰概率','Probability'),h=rounded(n**r),moment=rounded(n**ex);
   let chart=box(15,36,290,17,pale)+box(15,36,290/n,17,blue)+textAt(15,22,label,ink,'start')+textAt(305,22,'1/'+n,blue,'end');
   const data=htmlTable([Z('高度','Height'),Z('高度的 p 次方','Height to power p'),Z('p 阶矩','Moment')],[[h,rounded(n**(r*p)),mark(moment,ex<0)]]);
   const expr='E|X_n|^{'+p+'}=n^{rp-1}=n^{'+ex+'}';
   return [svg(64,title,chart)+data+result(expr+'\\longrightarrow '+(ex===0?'1':ex<0?'0':'\\infty')),
    Z('这族变量总是几乎处处趋零。','The spikes always tend to zero almost surely. ')+
    (ex<0?Z('rp < 1，矩趋零，幂次族 UI，得到对应的均值收敛。','Since rp < 1, the moment tends to zero and the powers are UI.'):
     ex===0?Z('rp = 1，矩始终等于 1。幂次族不 UI，不能得到这一阶的收敛。','At rp = 1 the moment stays at 1. The powers fail UI, so convergence in this mean fails.'):
     Z('rp > 1，矩发散。幂次族连一阶矩的一致界都没有。','For rp > 1 the moment diverges. Even the first moments of the powers have no uniform bound.'))];
  });
  fig.querySelector('.studyControls').insertAdjacentHTML('beforebegin',choices(Z('目标矩','Target moment'),['1','2','4'].map(p=>[p,'p = '+p]),opt.value()));
  opt.listen(draw);
  return;
 }
 if(id==='pit-uniform'){
  const title=Z('点选等概率的样本点，组成事件 A','Select equally likely outcomes to form an event A');
  const z=[-3,-1,2,4];
  let mask=pitSelections.get(id)??15;
  const draw=setup(fig,title,'',()=>{
   const sum=z.reduce((s,x,i)=>s+((mask>>i)&1?x:0),0);
   return [result('E[Z_n I_A]=\\tfrac{'+sum+'}{4}='+sum/4,
    '\\left|E[Z_n I_A]\\right|='+Math.abs(sum/4)+(Math.abs(sum)===6?'=':'<')+'\\tfrac64=d_n'),
    Z('每个点的概率为 1/4。只选正值可得 6/4，只选负值得 −4/4。全选会发生抵消。',
      'Each outcome has probability 1/4. Selecting the positive values gives 6/4 and the negative values gives −4/4. Selecting all allows cancellation.')];
  });
  fig.querySelector('.studyPlot').insertAdjacentHTML('beforebegin','<div class="pitOutcomes" role="group" aria-label="'+esc(title)+'">'+
   z.map((x,i)=>'<button type="button" data-bit="'+i+'" '+pressed(!!(mask&(1<<i)))+'><span>ω'+['₁','₂','₃','₄'][i]+'</span>'+
    '<strong>'+(x>0?'+':'−')+Math.abs(x)+'</strong>'+icon('check')+'</button>').join('')+'</div>');
  fig.addEventListener('click',e=>{
   const b=e.target.closest('[data-bit]');if(!b)return;
   const bit=1<<Number(b.dataset.bit);
   mask^=bit;pitSelections.set(id,mask);
   b.setAttribute('aria-pressed',String(!!(mask&bit)));
   draw();
  });
  return;
 }
 if(id==='pit-essential'){
  const title=Z('逐点取前 N 项的最大值，图下的面积会增长','The area under the running maximum grows with N');
  return setup(fig,title,range('pitCap','N',1,12,5),(show,n)=>{
   show(n);
   const x=u=>32+265*u,base=146,h=10;
   let shape='',sum=0;
   for(let j=1;j<=n;j++){
    const left=x(j===n?0:1/(j+1)),right=x(1/j),top=base-j*h;
    sum+=1/j;
    shape+=box(left,top,right-left,j*h,'#dce6fc')+line(left,top,right,top,blue,2.2);
   }
   const plot=shape+line(32,base,305,base)+line(32,base,32,15)+
    textAt(20,base-n*h+4,n)+textAt(32,base+18,0)+textAt(297,base+18,1)+
    (n>1?textAt(x(1/n),base+18,'1/'+n,blue)+line(x(1/n),base-n*h,x(1/n),base,blue,1,'3 3'):'')+
    textAt(297,20,'M'+String(n).replace(/\d/g,c=>'₀₁₂₃₄₅₆₇₈₉'[c])+'(u)',blue,'end');
   return [svg(171,title,plot)+result('E X_k=1,\\quad E M_{'+n+'}=\\sum_{k=1}^{'+n+'}\\frac1k'+(n<3?'=':'\\approx')+rounded(sum)),
    Z('取同一 U ∼ U(0,1)，第 k 个尖峰在 (0, 1/k] 上高 k。每个尖峰的面积恰为 1，蓝色包络下的面积却按调和级数增长。',
      'Use one uniform U. Spike k has height k on (0, 1/k]. Each spike has area 1. The area below the blue envelope grows like the harmonic sum.')];
  });
 }
 if(id==='pit-lindeberg'){
  const title=Z('先固定 ε，再增大 n，观察尾项何时消失','Hold ε fixed and increase n until the tail vanishes');
  return setup(fig,title,range('pitTolerance','ε = 1/m',2,8,3)+range('pitSigns','n',1,100,10),(show,m,n)=>{
   show('1/'+m,n);
   const tail=Number(n<=m*m),bound=1/(m*m)+tail;
   const row=(y,label,val,c)=>textAt(7,y,label,ink,'start')+textAt(311,y,rounded(val),c,'end')+
    box(7,y+8,304,12,pale)+box(7,y+8,304*val/1.25,12,c);
   const plot=row(18,'bₙ = 1/n',1/n,green)+row(72,'ε² + Lₙ(ε)',bound,blue);
   return [svg(103,title,plot)+result('L_n(1/'+m+')= I_{\\{n\\le '+(m*m)+'\\}}='+tail,
    '\\tfrac1{'+n+'}\\le\\tfrac1{'+m*m+'}+'+tail),
    Z('每项取 ±1，门槛为 √n / '+m+'。在 n = '+m*m+' 时仍有等号。从 n = '+(m*m+1)+' 起尾项为零。再增大 m，上界可以任意小。',
      'Each sign is ±1. The threshold is √n / '+m+'. Equality at n = '+m*m+' still counts. The tail vanishes from n = '+(m*m+1)+' onward. Then increase m to make the limiting bound as small as desired.')];
  });
 }
 if(id==='pit-quantile'){
  const title=Z('固定同一输入 u，比较两条分位数函数','Compare two quantiles at the same input u');
  return setup(fig,title,range('pitU','u',1,99,42)+range('pitQuantile','n',1,40,5),(show,i,n)=>{
   const u=i/100,p=n/(2*(n+2)),a=+(2*i*(n+2)>100*n),b=+(i>50);
   show(u.toFixed(2),n);
   const x=s=>58+221*s;
   const row=(y,q,t,k)=>textAt(6,y+14,q,ink,'start')+box(58,y,221,20,blue)+box(58,y,221*t,20,'#cadaf8')+
    line(x(t),y-4,x(t),y+24,ink,1.8)+textAt(316,y+14,'= '+k,ink,'end');
   const plot=box(x(p),19,x(.5)-x(p),87,'#ffe2cb')+row(24,'Qₙ(u)',p,a)+row(79,'Q₀(u)',.5,b)+
    line(x(u),13,x(u),108,red,2.2)+dot(x(u),13,red,3)+
    textAt(58,124,0)+textAt(x(.5),124,'1/2')+textAt(279,124,1);
   return [svg(130,title,plot)+result('p_n=\\tfrac12-\\tfrac1{'+(n+2)+'}\\approx '+rounded(p),
    'P(Q_n(U)\\ne Q_0(U))=\\tfrac1{'+(n+2)+'}'),
    Z('浅蓝为 0，深蓝为 1，分界点归左侧。红线表示同一输入。橙色区间内两值相差 1。把 u 设为 0.50，增大 n 后仍会相差 1。',
      'Light blue gives 0 and dark blue gives 1. The cutoff belongs to the left. Red marks the shared input. The gap is 1 on the orange interval. Try u = 0.50 and increase n. The gap persists.')];
  });
 }
}
