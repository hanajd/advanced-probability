// Reader-only figures sit next to the proof step that uses them. A redraw keeps
// the sliders in place, so keyboard focus and touch drags survive value changes.
const mountStudyFigures=(()=>{
 const memory=new Map();
 const eq=tex=>katex.renderToString(tex,{throwOnError:true,strict:'error',trust:false,macros:{...macros}});
 const number=x=>String(+x.toFixed(5));
 const frac=(a,b)=>'\\tfrac{'+a+'}{'+b+'}';
 const tag=(n)=>'<i>X</i><sub>'+n+'</sub>';
 const tri=m=>m*(m+1)/2;
 const range=(id,label,min,max,value,out='')=>'<label for="'+id+'"><span>'+label+
  ' <output for="'+id+'" id="'+(out||id+'-out')+'"></output></span>'+
  '<input type="range" min="'+min+'" max="'+max+'" value="'+value+'" id="'+id+'"></label>';
 const actions=xs=>'<div class="tiny-action">'+xs.map(([id,label])=>'<button type="button" id="'+id+'">'+label+'</button>').join('')+'</div>';
 function header(name){return '<strong class="studyTitle">'+name+'</strong>'}
 function htmlTable(labels,rows){
  return '<table class="studyTable"><thead><tr>'+labels.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(row=>'<tr>'+row.map((v,i)=>i?'<td>'+v+'</td>':'<th scope="row">'+v+'</th>').join('')+'</tr>').join('')+'</tbody></table>';
 }
 function setup(fig,title,controls,paint){
  fig.innerHTML=header(title)+(controls?'<div class="studyControls">'+controls+'</div>':'')+
   '<div class="studyPlot"></div><figcaption aria-live="polite"></figcaption>';
  const inputs=all('input',fig),prev=memory.get(fig.id);
  if(prev)inputs.forEach((el,i)=>el.value=prev[i]);
  function draw(){
   const values=inputs.map(el=>+el.value);
   const show=(...labels)=>inputs.forEach((el,i)=>{
    el.previousElementSibling.querySelector('output').value=labels[i];
    el.setAttribute('aria-valuetext',labels[i]);
   });
   const [visual,caption]=paint(show,...values);
   fig.querySelector('.studyPlot').innerHTML=visual;
   fig.querySelector('figcaption').innerHTML=caption;
   memory.set(fig.id,values);
  }
  fig.addEventListener('input',draw);
  draw();
  return draw;
 }
 // Work with integer hundredths. In E01 a point on a seam belongs to
 // the cell on its left. In E11 it belongs to the one on its right.
 function indices(dyadic){
  const info=n=>{
   const r=dyadic?Math.floor(Math.log2(n)):Math.ceil((Math.sqrt(8*n+1)-1)/2);
   const count=dyadic?2**r:r,offset=dyadic?count:tri(r-1);
   return {r,count,offset,j:n-offset};
  };
  const cell=(count,percent)=>dyadic?Math.floor(count*percent/100):Math.ceil(count*percent/100);
  const contains=(n,percent)=>{const {count,j}=info(n);return j===cell(count,percent)};
  return {info,cell,contains};
 }
 function partitions(fig,dyadic=false){
  const {info,cell,contains}=indices(dyadic);
  const last=dyadic?15:78,initial=dyadic?12:9;
  const field=dyadic?'k':'m',rowCount=dyadic?4:5;
  const more=document.createElement('details');
  more.className='indexLookup';
  more.open=fig.id==='fig-ex-moving';
  more.innerHTML='<summary>'+Z('逐项对照 '+field+'、j、n 与取值','Compare '+field+', j, n and values')+icon('down')+'</summary><div></div>';
  const title=dyadic?Z('第 k 组有 2ᵏ 格，j 从 0 开始','Block k has 2ᵏ cells. Start j at 0.'):
   Z('逐行读出 X₁，X₂，X₃，…','Read X₁, X₂, X₃, … across the rows');
  const readout=range('term',Z('总编号 n','Index n'),1,last,initial,'iout')+
   range('point',Z('固定点 u','Point u'),dyadic?0:1,dyadic?99:100,60,'uout');
  let start=dyadic?0:1;
  const draw=setup(fig,title,readout,(show,n,i)=>{
   const {r,count,offset,j}=info(n),u=(i/100).toFixed(2);
   show(n,u);
   if(!dyadic&&(r<start||r>=start+5||r<=5))start=r<=5?1:Math.min(r-3,8);
   let rows='',table=[];
   for(let row=start;row<start+rowCount;row++){
    const cells=dyadic?2**row:row,first=dyadic?cells:tri(row-1)+1;
    const hit=cell(cells,i);
    const indexes=[],terms=[],values=[];
    let buttons='';
    for(let z=0;z<cells;z++){
     const pos=dyadic?z:z+1,index=first+z,value=+(pos===hit);
     const selected=index===n;
     const mark=v=>selected?'<b>'+v+'</b>':String(v);
     indexes.push(mark(pos));terms.push(mark(index));values.push(mark(value));
     const name=field+' = '+row+', j = '+pos+', n = '+index+', X'+index+' = '+value;
     buttons+='<button type="button" class="cellPick'+(value?' takesOne':'')+'" data-index="'+index+'" data-pos="'+pos+'" '+
      pressed(selected)+' title="'+name+'" aria-label="'+name+'"><span>'+tag(index)+'</span><strong>'+value+'</strong></button>';
    }
    rows+='<div class="cellLine'+(r===row?' now':'')+(cells>6?' dense':'')+'"><span>'+field+' = '+row+'</span><div>'+buttons+'</div></div>';
    const span=xs=>xs.length>5?xs[0]+'–'+xs.at(-1):xs.join(' ');
    table.push([row,span(indexes),span(terms),values.join(cells>5?'':' ')]);
   }
   const axis='<div class="cellAxis"><span>0</span><span>1</span><i></i></div>';
   const board='<div id="moving" class="cellBoard" style="--u:'+i+'%">'+axis+rows+'</div>';
   const left=dyadic?j:j-1,right=left+1;
   const interval=(dyadic?'[':'(')+frac(left,count)+','+frac(right,count)+(dyadic?')':']');
   const first=dyadic?offset:offset+1,final=first+count-1,hit=contains(n,i);
   const meta=eq(field+'='+r+',\\;j='+j)+eq('n='+offset+'+'+j+'='+n);
   const bounds=dyadic?'2^{'+r+'}\\le '+n+'<2^{'+(r+1)+'}':
    'T_{'+(r-1)+'}='+offset+'<'+n+'\\le '+final+'=T_{'+r+'}';
   const numbers='<div class="cellCalc" id="moving-caption"><div>'+eq(bounds)+'</div><div>'+meta+'</div><div>'+
    eq(u+(hit?'\\in ':'\\notin ')+interval)+eq('X_{'+n+'}='+Number(hit))+'</div></div>';
   const hitIndex=offset+cell(count,i);
   const summary=(dyadic?Z('左闭右开，j 从 0 数。','Include the left endpoint. Start j at 0. '):
    Z('左开右闭，j 从 1 数。','Include the right endpoint. Start j at 1. '))+
    (first===final?Z('本行只有一项，','One term in this row. '):Z('本行第 '+first+' 至 '+final+' 项中，','Of terms '+first+'–'+final+', ')+Z('只有','only '))+
    tag(hitIndex)+Z(' 取 1。每格的长度给出',' equals 1. The cell length gives ')+
    eq('P(X_{'+n+'}=1)='+(count===1?'1':frac(1,count)))+Z('。','.');
   const key='<div class="cellKey">'+Z('点格子选 n。红线标 u，绿格取 1，蓝框标出当前项。','Pick a cell. Red marks u, green means 1, blue outlines the selected term.')+'</div>';
   more.querySelector('div').innerHTML=htmlTable([field,'j','n',Z('取值','Values')],table);
   return [key+board+numbers,summary];
  });
  const term=fig.querySelector('#term'),point=fig.querySelector('#point');
  fig.querySelector('figcaption').insertAdjacentHTML('afterend',actions([['step',Z('下一项','Next term')],['hit',Z('下一次取 1','Next hit')],['restart',Z('回到示例','Reset example')]]));
  // The term sequence is finite on screen only.
  fig.append(more);
  function refresh(){
   let next=+term.value+1;
   while(next<=last&&!contains(next,+point.value))next++;
   fig.querySelector('#step').disabled=+term.value>=last;
   fig.querySelector('#hit').disabled=next>last;
   fig.querySelector('#hit').dataset.next=next;
  }
  function set(n){term.value=n;draw();refresh()}
  fig.addEventListener('input',refresh);
  fig.addEventListener('click',e=>{
   const pick=e.target.closest('.cellPick');
   if(pick){
    const n=+pick.dataset.index;
    set(n);
    fig.querySelector('[data-index="'+n+'"]').focus({preventScroll:true});
   }else if(e.target.id==='step')set(+term.value+1);
   else if(e.target.id==='hit')set(+e.target.dataset.next);
   else if(e.target.id==='restart'){point.value=60;set(initial)}
  });
  refresh();
 }
 // Shared small plots use a common coordinate system, so the same distance
 // still means the same thing when the user moves a slider.
 const blue='#354fb2',green='#057665',red='#b4462a',pale='#dfe7fa',ink='#213766';
 const svg=(h,name,body)=>'<svg class="proofChart" role="img" aria-label="'+esc(name)+'" viewBox="0 0 320 '+h+'">'+body+'</svg>';
 const line=(x,y,a,b,color=ink,width=1.5,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>';
 const box=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
 const dot=(x,y,c,r=4,open=false)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(open?'white':c)+'" stroke="'+c+'" stroke-width="1.6"/>';
 const textAt=(x,y,s,c=ink,anchor='middle')=>'<text x="'+x+'" y="'+y+'" style="fill:'+c+'" text-anchor="'+anchor+'">'+esc(s)+'</text>';
 const result=(...formulae)=>'<div class="cellCalc">'+formulae.map(s=>'<div>'+eq(s)+'</div>').join('')+'</div>';
 const unit=val=>(val/100).toFixed(2);
 // Compare a random extremum with a fixed censoring threshold at the same t.
 // Use the truncated mean itself when the observed input is the constant.
 function extrema(fig){
  const title=Z('给定极值 t，谁取到了它？','Which variable supplied the observed extreme t?');
  let [law,kind]=memory.get('order-controls')||['exp','min'];
  const group=(label,options,value)=>'<div class="pitChoices" role="group" aria-label="'+label+'">'+
   options.map(([key,s])=>'<button type="button" data-branch="'+key+'" '+pressed(key===value)+'>'+s+'</button>').join('')+'</div>';
  const toggles=group(Z('分布','Law'),[['exp','Exp(1)'],['uni','U(0, 1)']],law)+
   group(Z('观测','Observation'),[['min','min(X, Y)'],['max','max(X, Y)']],kind);
  const draw=setup(fig,title,range('extremeT',Z('观测值 t','Observed t'),1,99,60),(show,i)=>{
   const t=i/100,lower=kind==='min',label=lower?'m':'M';
   const other=law==='uni'?(t+Number(lower))/2:lower?t+1:1-t/Math.expm1(t);
   const avg=(t+other)/2,decimal=x=>String(+x.toFixed(4));
   show(unit(i));
   const branch=(y,name,cond,v,c)=>line(68,55,129,y,c,1.7)+dot(129,y,c,3)+
    textAt(101,y+(y<55?-1:10),'½',c)+textAt(140,y+4,name+' = t',c,'start')+
    textAt(140,y+23,cond,ink,'start')+textAt(305,y+8,decimal(v),c,'end');
   const chart=textAt(309,14,Z('X 的分支均值','Mean of X'),ink,'end')+
    textAt(2,60,label+' = '+unit(i),ink,'start')+dot(68,55,blue,2.5)+
    branch(28,'X',lower?'Y > t':'Y < t',t,blue)+branch(83,'Y',lower?'X > t':'X < t',other,green);
   const calc='E[X\\mid '+label+'=t]=\\tfrac{'+decimal(t)+'+'+decimal(other)+'}{2}'+(law==='exp'&&!lower?'\\approx':'=')+decimal(avg);
   const fixed=kind+'(X, a)';
   return [svg(115,title,chart)+result(calc),
    Z('两项独立同分布，连续性排除了并列，所以两支各占一半。若把 Y 换成固定常数 a = '+unit(i)+'，并且观测到 '+fixed+' = a，就只剩绿色一支的均值 '+decimal(other)+'。',
      'The two i.i.d. variables have no ties, so the branches have equal weights. Replace Y by a constant a = '+unit(i)+' and observe '+fixed+' = a. Only the green branch mean '+decimal(other)+' remains.')];
  });
  fig.querySelector('.studyControls').insertAdjacentHTML('beforebegin','<div class="extremeChoice">'+toggles+'</div>');
  fig.addEventListener('click',e=>{
   const b=e.target.closest('[data-branch]');if(!b)return;
   const key=b.dataset.branch;
   if(key==='uni'||key==='exp')law=key;else kind=key;
   memory.set('order-controls',[law,kind]);
   for(const next of all('[data-branch]',fig))next.setAttribute('aria-pressed',String([law,kind].includes(next.dataset.branch)));
   draw();
  });
 }
 function spike(fig,orders=false){
  const title=orders?Z('同一个尖峰，比较一次方与平方','Compare the first and second moments'):
   Z('看 p 次幂的面积','Look at the area under the pth power');
  setup(fig,title,range('spikeN','n',1,10,4)+range('spikeU',Z('固定点 u','Point u'),1,99,28),(show,n,i)=>{
   show(n,unit(i));
   const w=252/n,h=n*12,x=37+252*i/100;
   const plot=box(37,150-h,w,h,'#a5baf1')+line(37,150-h,37+w,150-h,blue,2.5)+
    (orders?box(37,150-12*Math.sqrt(n),w,12*Math.sqrt(n),'#4cae98'):'')+
    line(37,14,37,150)+line(37,150,298,150)+textAt(28,155-h,n,ink,'end')+
    line(x,20,x,150,red,2,'4 3')+dot(x,150,red,3)+textAt(x,13,'u',red)+
    textAt(37,169,0)+textAt(37+w,169,'1/'+n,blue)+(n>1?textAt(289,169,1):'');
   const area=orders?result('E[X_n]=1/\\sqrt{'+n+'},\\quad E[X_n^2]=1'):
    result('E|X_n|^p='+n+'\\times '+frac(1,n)+'=1');
   const desc=orders?Z('取 p = 1，q = 2。绿色面积是均值，整个矩形的面积是二阶矩。','Use p = 1, q = 2. Green gives the mean. The entire rectangle gives the second moment.'):
    Z('蓝色画的是 |Xₙ|ᵖ，宽 1/n，高 n。','Blue shows |Xₙ|ᵖ, of width 1/n and height n.');
   return [svg(176,title,plot)+area,desc+' '+(i*n<=100?Z('红线还在尖峰内。','The red line still hits the spike.'):Z('红线已离开尖峰，此后这一点的取值始终为零。','The red line misses the spike and will miss it for all larger n.'))];
  });
 }
 function coupling(fig){
  const title=Z('同样宽的区间，两种取点方法','Same interval lengths, two ways to sample');
  // A finite example, not a simulation or evidence of infinitely many hits.
  const points=[73,82,21,53,11,62,45,9];
  const track=(n,x)=>'<div class="sampleTrack"><span><i style="width:'+100/n+'%"></i><b style="left:'+x+'%"></b></span><strong>'+Number(n*x<=100)+'</strong></div>';
  setup(fig,title,range('sharedPoint',Z('左边共用的 u','Shared u on the left'),1,99,36),(show,u)=>{
   show(unit(u));
   const rows=points.map((v,k)=>[k+1,track(k+1,u),track(k+1,v)]);
   const view=htmlTable(['n',Z('共用 U','One U'),Z('独立的 Uₙ','Fresh Uₙ')],rows);
   return [view,Z('蓝段长度为 1/n，红点落入蓝段记 1。左列从 n = '+(Math.floor(100/u)+1)+' 起永远为 0。右列只画一条路径的前八项。独立构造下，无穷多次命中由第二 Borel–Cantelli 引理保证。',
    'The blue segment has length 1/n. A red point inside counts as 1. The left column stays at 0 from n = '+(Math.floor(100/u)+1)+'. The right column shows just eight terms. For independent draws, Borel–Cantelli II proves infinitely many hits.')];
  });
 }
 function signs(fig,joint=false){
  const title=joint?Z('固定 z，比较相加前后的奇偶项','Hold z fixed and compare the sums'):
   Z('固定一个样本点，逐项看误差','Follow the errors on one path');
  setup(fig,title,range('normalPoint',joint?'z':'N(ω)',-20,20,15),(show,k)=>{
   const z=k/10;show(z);
   const rows=[1,2,3,4].map(n=>{
    const w=n%2?-z:z;
    return [n,z,w,'<span class="'+(n%2?'toneA':'toneB')+'">'+number(joint?z+w:Math.abs(w-z))+'</span>'];
   });
   return [htmlTable(joint?['n','Xₙ','Yₙ','Xₙ + Yₙ']:['n','X','Xₙ','|Xₙ − X|'],rows),
    joint?Z('每列的边缘分布保持不变。相加时，奇数项抵消，偶数项加倍。','The marginals stay fixed. Odd pairs cancel and even pairs double.'):
    Z('偶数项误差为 0，奇数项误差为 2|N|。只有 N = 0 时两者相同，而该事件的概率为零。','Even terms have error 0, odd terms have error 2|N|. These agree only on the null event N = 0.')];
  });
 }
 function gridCopy(fig){
  const title=Z('原分布给格点，副本用同一个 u 取整','From grid masses to a copy driven by u');
  setup(fig,title,range('gridCount','n',2,10,4)+range('gridInput',Z('共用 u','Shared u'),1,99,60),(show,n,i)=>{
   show(n,unit(i));
   const count=Math.ceil(i*n/100),x=s=>25+s*270,w=270/n;
   let marks=textAt(9,17,Z('原分布','Original law'),blue,'start')+textAt(310,17,Z('每个点的概率 1/'+n,'Mass 1/'+n+' at each point'),blue,'end')+line(25,73,295,73);
   let bins=textAt(9,116,Z('副本空间','Copies'),green,'start')+textAt(310,116,'k = ⌈nu⌉ = '+count,green,'end');
   for(let k=1;k<=n;k++){
    const end=x(k/n);
    marks+=line(end,73,end,73-84/n,blue,3)+dot(end,73-84/n,blue,3)+textAt(end,91,k+'/'+n);
    bins+=box(end-w,143,w-1,21,k===count?'#70c9b2':pale);
   }
   const u=x(i/100),right=x(count/n);
   bins+=line(u,130,u,167,red,2)+dot(u,132,red,3)+line(u,167,right,167,green,2)+dot(right,167,green,3)+
    textAt(25,185,'0')+textAt(295,185,'1');
   return [svg(190,title,marks+bins)+result('X_n^*='+frac(count,n)+',\\qquad 0\\le X_n^*-U<'+frac(1,n)),
    Z('红点落入第 '+count+' 格，取该格右端点。恰在分界点时取这个点本身。误差界只对副本成立。同分布保证期望可以传回原空间。',
     'The red point lands in cell '+count+'. Choose its right endpoint. A point on a grid line stays there. This bound holds on the copy space. Matching laws transfer the expectations.')];
  });
 }
 function threshold(fig){
  const title=Z('同一个 u，比较相邻的奇偶两项','One u across two consecutive thresholds');
  setup(fig,title,range('quantPair','k',1,25,2)+range('quantU','u',1,99,50),(show,k,i)=>{
   show(k,unit(i));
   const plot=[2*k-1,2*k,0].map((n,z)=>{
    const p=n ? .5+(n%2?-1:1)/(4*n) : .5;
    const value=n?Number((i-50)*4*n>(n%2?-100:100)):Number(i>50);
    const y=z*49+25;
    return textAt(8,y+4,n?'n = '+n:Z('极限','Limit'),ink,'start')+
     box(62,y-8,200*p,16,pale)+box(62+200*p,y-8,200*(1-p),16,blue)+
     line(62+2*i,y-13,62+2*i,y+11,red,2)+textAt(62+200*p,y+25,number(p))+textAt(306,y+4,'→ '+value,ink,'end');
   }).join('');
   return [svg(152,title,plot),Z('浅色含右端点，取 0。深色取 1。当 u = 0.5，奇数项取 1，偶数项取 0。这个例外点在均匀分布下的概率为零。',
    'Light blue includes its right endpoint and gives 0. Dark blue gives 1. At u = 0.5 the values alternate between 1 and 0. This single point has probability zero.')];
  });
 }
 function jump(fig){
  const title=Z('跳点向零靠近，高度差仍然是 1','A moving jump with a gap of 1');
  setup(fig,title,range('jumpN','n',1,15,4),(show,n)=>{
   show(n);
   const a=78,b=a+210/n;
   const plot=box(a,31,b-a,91,'#fae5db')+line(20,122,302,122)+line(a,141,a,15,ink,1)+
    line(20,122,a,122,green,3)+line(a,31,302,31,green,3)+
    line(20,122,b,122,blue,2,'6 3')+line(b,31,302,31,blue,2,'6 3')+
    dot(a,122,green,5,true)+dot(a,122,blue,2)+dot(a,31,green)+dot(b,122,blue,4,true)+dot(b,31,blue)+
    textAt(a-6,141,'0')+textAt(b+3,141,'1/'+n,blue)+textAt(50,36,'1')+textAt((a+b)/2,81,'1',red);
   return [svg(150,title,plot)+result('F_n(0)=0,\\qquad F(0)=1'),
    Z('绿色的 F 在 0 跳跃，蓝色的 Fₙ 在 1/n 跳跃。橙色带越来越窄，但其中任一点的函数值仍差 1。','Green F jumps at 0. Blue Fₙ jumps at 1/n. The shaded interval narrows, but the CDFs still differ by 1 throughout [0, 1/n).')];
  });
 }
 function slice(fig){
  const title=Z('给定 U = u，沿竖线对 V 积分','Fix U = u and integrate along the vertical slice');
  setup(fig,title,range('sliceU','u',1,99,60),(show,i)=>{
   const u=i/100,x=34+180*u,y=199-180*u;show(unit(i));
   const plot=box(34,19,180,180,'#f0f4fc')+'<path d="M34 199L214 19V199Z" fill="#caeee3"/>'+
    line(34,19,34,199)+line(34,199,214,199)+line(34,199,214,19,green,1.8)+
    line(x,19,x,y,blue,1.6,'4 3')+line(x,y,x,199,red,3)+dot(x,y,red,3)+
    textAt(21,203,'0')+textAt(21,23,'1')+textAt(x,217,'u',red)+textAt(16,112,'v')+
    textAt(229,27,'v = u',green,'start')+textAt(229,106,'v > u',blue,'start')+
    textAt(229,126,'Y = 0',blue,'start')+textAt(229,164,'v ≤ u',red,'start')+
    textAt(229,184,'Y = u + v',red,'start');
   return [svg(223,title,plot)+result('P(B\\mid U=u)=u='+unit(i),'\\int_0^u(u+v)\\,dv=\\tfrac32u^2='+number(1.5*u*u)),
    Z('绿色三角形是事件 B。给定 u 后，只沿竖线求平均。红色实段从 0 到 u，蓝色虚段上的示性函数为零。',
     'The green triangle is B. Given u, average along the vertical line. Only the red segment from 0 to u contributes. The indicator vanishes along the blue dashed segment.')];
  });
 }
 function branches(fig){
  const title=Z('知道 Y 后，两个分支各占多少？','How does observing Y change the weights?');
  setup(fig,title,range('observedY',Z('观察到 Y','Observed Y'),0,1,1),(show,y)=>{
   show(y);
   const a=y?1:3,b=4-a;
   const mix='<div class="mixBar"><span style="flex:'+a+'">Z = 0</span><span style="flex:'+b+'">Z = 1</span></div>';
   const table=htmlTable([Z('分支','Branch'),'Z = 0','Z = 1'],[
    ['P(Z = z)','1/2','1/2'],
    ['P(Y = '+y+' | Z = z)',a+'/4',b+'/4'],
    ['P(Z = z, Y = '+y+')',a+'/8',b+'/8'],
    ['P(Z = z | Y = '+y+')','<b>'+a+'/4</b>','<b>'+b+'/4</b>'],
    ['E[X | Z = z]','1/4','3/4']
   ]);
   const average='E[X\\mid Y='+y+']='+frac(1,4)+'\\cdot'+frac(a,4)+'+'+frac(3,4)+'\\cdot'+frac(b,4)+'='+frac(y?5:3,8);
   return [mix+table+result(average),Z('先把两支的联合概率相加，得到 P(Y = '+y+') = 1/2。各自除以 1/2 得到新权重，再对分支均值加权。条件独立保证分支均值不变。',
    'Add the joint probabilities to obtain P(Y = '+y+') = 1/2. Divide each by 1/2 for the new weights. Conditional independence leaves each branch mean unchanged.')];
  });
 }
 function censor(fig){
  const title=Z('超过 a 的所有值都记成 a','All values at or above a give the same observation');
  setup(fig,title,range('censorA','a',5,35,20)+range('censorX',Z('实际值 x','Actual x'),0,45,32),(show,i,j)=>{
   const a=i/10,x=j/10,w=Math.min(a,x),tail=j>=i;show(a,x);
   const X=t=>28+56*t,Y=t=>174-37*t,t=X(x);
   const plot=box(X(a),Y(a),X(5)-X(a),174-Y(a),'#f1f5ff')+
    line(28,12,28,174)+line(28,174,309,174)+textAt(16,16,'W')+textAt(306,193,'x')+
    line(28,174,X(a),Y(a),blue,3)+line(X(a),Y(a),X(5),Y(a),green,3)+
    line(X(a),Y(a),X(a),174,green,1.2,'4 3')+line(28,Y(a),X(a),Y(a),green,1.2,'4 3')+
    textAt(15,Y(a)+5,'a',green)+textAt(X(a),192,'a',green)+textAt((X(a)+X(5))/2,Y(a)-10,'W = a',green)+
    line(t,174,t,Y(w),red,1.8,'4 3')+dot(t,Y(w),red);
   return [svg(201,title,plot)+result('W='+w+',\\qquad E[X\\mid W='+w+']='+number(tail?a+1:x),
    'P(W=a)=e^{-'+a+'}\\approx '+number(Math.exp(-a))),
    tail?Z('红点落在水平段。观测 W = a 只说明 X ≥ a，预测值为 a + 1。指数尾概率是这个分支的权重。','The point lies on the plateau. Observing W = a tells us X ≥ a. The branch mean is a + 1 and its weight is the exponential tail probability.'):
    Z('红点落在斜线段。从 W < a 可以准确读回 X，因此预测值等于 W，误差为零。','On the sloping segment W < a reveals X exactly. The predictor equals W and the error is zero.')];
  });
 }
 function orthogonal(fig){
  const title=Z('把预测量沿着可观测方向移动','Move a predictor along the observable direction');
  setup(fig,title,range('coefficient','Z = cS',-5,15,0),(show,k)=>{
   const c=k/10,x=160+124*(c-.5),distance=Math.abs(x-160);
   show('c = '+c);
   const plot=line(14,107,306,107,'#dbe5fc',10)+line(160,45,160,107,green,3)+
    line(x,107,160,45,red,2.5,'5 3')+line(x,107,160,107,blue,3)+
    (distance>15?'<path d="M160 96h'+(x>160?11:-11)+'v11" stroke="#405584" fill="none" stroke-width="1.5"/>':'')+
    dot(160,45,green)+dot(160,107,green)+dot(x,107,blue,3)+textAt(160,31,'X',green)+
    textAt(160,130,'M = S/2',green)+textAt(x,153,'Z = '+(c===0?'0':c+'S'),blue);
   return [svg(158,title,plot)+result('E[(X-Z)^2]=\\tfrac12+2(c-\\tfrac12)^2='+number(.5+2*(c-.5)**2)),
    Z('图中长度表示 L² 距离。绿色残差垂直于可观测子空间，蓝色位移只会增加平方误差。拖到 c = 0.5 可见最小值。滑块只演示 Z = cS，证明覆盖全部平方可积的可观测预测量。',
     'Lengths are L² distances. The green residual is orthogonal to the observable subspace. The blue displacement adds squared error. Try c = 0.5. The slider illustrates Z = cS. The proof covers all square-integrable observable predictors.')];
  });
 }
 function tailSpike(fig){
  const title=Z('同一项，固定路径看取值，固定 U 看平均','One term on a path and its mean given U');
  setup(fig,title,range('tailIndex','n',1,16,4)+range('tailPoint',Z('取 T = t','Fix T = t'),1,32,14),(show,n,k)=>{
   const t=k/10,u=.5,b=Math.log(n),v=Math.exp(-t),active=t>b,x=24+267*v;
   show(n,t);
   const axis=box(24,50,267,23,pale)+box(24,50,267/n,23,'#54b49d')+textAt(24,92,0)+textAt(291,92,1)+
    line(x,36,x,79,red,2)+dot(x,36,red,3)+textAt(160,18,'e⁻ᵗ ≈ '+number(v),red);
   return [svg(97,title,axis)+result('t='+t+(active?'>':'\\le')+'\\log '+n+',\\qquad W_{'+n+'}='+number(active?n*u:0),
    'E[W_{'+n+'}\\mid U=0.5]='+number(n*u)+'\\cdot '+frac(1,n)+'=0.5'),
    Z('取 U = 0.5。因 T 服从单位指数分布，e⁻ᵀ 在 (0,1) 上均匀。绿色段是 e⁻ᵀ < 1/n。n 增大时，红点最终落在段外，但高度 nU 正好抵消概率 1/n。',
     'Set U = 0.5. Since T is unit exponential, exp(−T) is uniform on (0,1). Green means exp(−T) < 1/n. The red point eventually leaves it, while height nU cancels probability 1/n.')];
  });
 }
 function dyadicSlice(){
  const lab=$('#pathLab'),inputs=all('input',lab);
  const slot=document.createElement('div');
  slot.className='studyPlot slicePlot';
  lab.querySelector('.pathGrid').before(slot);
  const saved=memory.get(lab.id);
  if(saved)inputs.forEach((input,i)=>input.value=saved[i]);
  function draw(){
   const [i,h]=inputs.map(input=>+input.value);
   memory.set(lab.id,[i,h]);
   const j=Math.floor(i*8/100),n=8+j,left=26+j*20,x=26+i*1.6,y=178-h*1.6,active=h*8<=100;
   let plot=box(26,18,160,160,'#f1f5ff')+box(left,18,20,160,'#c9d9fa')+box(left,158,20,20,green);
   for(let k=0;k<=8;k++)plot+=line(26+20*k,18,26+20*k,178,'white',1.2);
   plot+=line(26,18,26,178)+line(26,178,186,178)+line(26,158,186,158,green,1,'3 2')+
    line(x,18,x,178,blue,1.8)+dot(x,y,red)+textAt(12,21,'v')+textAt(14,183,'0')+textAt(183,196,'u')+
    textAt(203,40,'k = 3',ink,'start')+textAt(203,65,'j = '+j,ink,'start')+
    textAt(203,89,'n = 8 + '+j,ink,'start')+textAt(203,119,'X = '+(active?8:0),red,'start')+
    textAt(203,157,'v ≤ 1/8',green,'start');
   const caption=Z('第 3 组有 8 格，左闭右开，j 从 0 起。取包含 u 的一格，固定 u 沿蓝线对 v 求平均。只有蓝线底部穿过绿色小格的那段取值 8，长度为 1/8。',
    'Block 3 has eight left-closed, right-open cells numbered from 0. In the cell containing u, average over v along the blue line. Only the green segment of length 1/8 gives 8.');
   slot.innerHTML=svg(205,caption,plot)+result('X_{'+n+'}(u,v)='+(active?8:0),'E[X_{'+n+'}\\mid U=u]=8\\cdot\\tfrac18=1')+'<p>'+caption+'</p>';
  }
  lab.addEventListener('input',draw);
  draw();
 }
 function copy(fig){
  const title=Z('用四格列出两次独立取值','Four possible pairs of independent draws');
  setup(fig,title,range('bernP','p',1,99,50),(show,k)=>{
   const p=k/100;show(unit(k));
   const wrong='<span class="toneA">'+number(p*(1-p))+'</span>';
   return [htmlTable(['X ↓　Y →','0','1'],[[0,number((1-p)**2),wrong],[1,wrong,number(p*p)]])+
    result('P(X\\ne Y)=2p(1-p)='+number(2*p*(1-p))),
    Z('每格是联合概率。两个红格的取值不相等，误差绝对值为 1。把同一个 Y 用在每一项，这两个格子的概率不会随 n 缩小。',
     'Each cell is a joint probability. Only the two red cells give absolute error 1. Repeating the same Y leaves their probabilities unchanged as n grows.')];
  });
 }
 function mixture(fig){
  const title=Z('这段小概率对均值贡献了多少？','How much of the mean comes from the rare branch?');
  setup(fig,title,range('mixIndex','n',2,20,5),(show,n)=>{
   show(n);
   const b=1-1/n;
   const bars=svg(145,title,
    textAt(14,22,Z('概率','Probability'),ink,'start')+textAt(306,22,'1/n ≈ '+number(1/n),red,'end')+
    box(14,34,292*b,19,blue)+box(14+292*b,34,292/n,19,red)+
    textAt(14,85,Z('对均值的贡献','Contributions to the mean'),ink,'start')+
    box(14,97,95*b,19,blue)+box(14+95*b,97,190,19,red)+
    textAt(14+47.5*b,137,number(b/2),blue)+textAt(109+95*b,137,'n × (1/n) = 1',red));
   return [bars+result('E[X_n]=\\tfrac12(1-1/n)+1\\longrightarrow\\tfrac32'),
    Z('蓝色表示均匀分支，红色表示取值 n 的分支。上图按概率分段，下图把各段概率乘以分支均值。稀有分支的概率在缩小，但它对均值的贡献一直是 1。',
     'Blue is the uniform branch. Red is the atom at n. The top bar shows probabilities. The bottom bar multiplies each by its branch mean. The atom keeps contributing 1 even as its probability vanishes.')];
  });
 }
 function compact(fig,title,visual,caption){
  fig.innerHTML=header(title)+'<div class="studyPlot">'+visual+'</div><figcaption>'+caption+'</figcaption>';
 }
 const mark=(s,alt=false)=>'<span class="'+(alt?'toneB':'toneA')+'">'+s+'</span>';
 function subsequence(fig,ratio=false){
  const n=[1,2,3,4,5,6],title=ratio?Z('两列都趋零，商却在变号','Both terms shrink while the ratio changes sign'):
   Z('沿着偶数项往下读，会漏掉什么？','What does the even subsequence skip?');
  const signs=n.map(k=>k%2?mark(ratio?'−1':1):mark(ratio?1:0,true));
  const rows=ratio?[['Xₙ',...n.map(k=>(k%2?'−':'')+(k===1?'1':'1/'+k))],['Yₙ',...n.map(k=>k===1?'1':'1/'+k)],['Xₙ/Yₙ',...signs]]:
   [['Xₙ',...signs],[Z('偶数','Even'),'·',0,'·',0,'·',0],[Z('奇数','Odd'),1,'·',1,'·',1,'·']];
  compact(fig,title,htmlTable(['n',...n],rows),ratio?Z('两行的绝对值都等于 1/n，相除后仅留下正负号。','Each magnitude equals 1/n. Division leaves just the alternating sign.'):
   Z('第二行只留下偶数项。要判断整列，还得检查第三行的奇数项。','The second row keeps only the even terms. The third row shows why these cannot describe the entire sequence.'));
 }
 function groups(fig){
  compact(fig,Z('总均值相同，分组平均值不同','Same overall mean, different group means'),
   htmlTable(['ω','1','2','3','4'],[
    [Z('分组','Group'),mark('A'),mark('A'),mark('Aᶜ',true),mark('Aᶜ',true)],
    ['X',-2,0,2,8],['Z',2,2,2,2],[eq('E[X\\mid\\C]'),mark('−1'),mark('−1'),mark('5',true),mark('5',true)]]),
   Z('前两点的均值为 (−2 + 0)/2 = −1，后两点的均值为 (2 + 8)/2 = 5。再各乘组概率 1/2，才得到各组对总期望的贡献。','The first pair averages to −1 and the second to 5. Multiply each mean by its group probability 1/2 to recover that group’s contribution to the overall mean.'));
 }
 function coinInfo(fig,mode){
  const data=[[0,0],[0,1],[1,0],[1,1]],tower=mode==='tower',both=mode==='larger';
  let title,body,caption;
  if(tower||both){
   title=tower?Z('先看 V，再看 U，能恢复原来的 U 吗？','Can observing U recover it after averaging over U?'):
    Z('从只看到 Y 到看到整对取值','From Y alone to the full pair');
   body=htmlTable(tower?['U','V',eq('E[U\\mid V]'),eq('E[U\\mid U]')]:['X','Y',eq('E[X\\mid Y]'),eq('E[X\\mid X,Y]')],
    data.map(([x,y])=>[x,y,mark('1/2',y===1),x]));
   caption=tower?Z('按 V 分组，同色两点的 U 均值都是 1/2。再按 U 分组，常数 1/2 仍然不变。最右列给出直接观察 U 的结果。',
    'Within either V group, U averages to 1/2. Averaging that constant again given U still gives 1/2. The last column conditions directly on U.'):
    Z('只看 Y，同色两行无法区分，X 的均值为 1/2。看到 (X,Y) 后能定位到单独一行，读出 X。',
     'Given Y, two rows of the same color remain and X averages to 1/2. The pair identifies a single row and reveals X.');
  }else{
   const sum=mode==='sum';
   title=sum?Z('给定 S = 1，保留哪两行？','Which two rows remain when S = 1?'):Z('先算和与差，再按和分组','Compute the sum and difference, then group by the sum');
   body=htmlTable(['X','Y','S = X + Y',sum?'P(· | S = 1)':'D = X − Y'],data.map(([x,y])=>[x,y,x+y,
    sum?(x+y===1?mark('1/2',true):'0'):(x===y?mark(0):x-y)]));
   caption=sum?Z('原来四行各占 1/4。给定和为 1 后，两行平分概率，无法同时出现两个 1。','Originally each row has probability 1/4. Given sum 1, the two surviving rows split the mass and simultaneous successes are impossible.'):
    Z('四行等概率。差为零占两行。若和为零，只剩第一行，差一定为零。','All four rows are equally likely. Two have zero difference. Given sum zero, only the first row survives, and the difference must be zero.');
  }
  compact(fig,title,body,caption);
 }
 function information(fig){
  const title=Z('两点距离越来越小，有限步仍可区分','Two points remain distinct at every finite step');
  setup(fig,title,range('scaleObs','n',1,12,3),(show,n)=>{
   show(n);
   const plot=line(26,45,294,45)+line(160,36,160,54)+dot(160-121/n,45,blue)+dot(160+121/n,45,red)+
    textAt(160-121/n,27,'−1/'+n,blue,'end')+textAt(160+121/n,27,'1/'+n,red,'start')+
    line(160-121/n,54,160,105,blue,1.5,'4 3')+line(160+121/n,54,160,105,red,1.5,'4 3')+
    dot(160,105,ink)+textAt(160,128,Z('极限观测为 0','Limiting observation 0'));
   return [svg(138,title,plot),Z('蓝点表示 X = −1，红点表示 X = 1。对任意有限 n，知道正负号就能恢复 X。只看到极限 0 时，两种情况都可能。','Blue means X = −1 and red means X = 1. At each finite n the sign reveals X. The limiting observation 0 is compatible with either sign.')];
  });
 }
 function kernel(fig){
  const labels=['1/4','1/2','3/4'];
  compact(fig,Z('每个事件的例外点可以不同','Each event can have a different exceptional point'),
   htmlTable(['B ↓　x →',...labels],labels.map((x,i)=>['{'+x+'}',...labels.map((_,j)=>i===j?mark(1):0)])),
   Z('这里只抽取三个单点事件示意。固定一行，例外只在对角线上的一点。固定任一 x，总能取 B = {x} 使该点成为例外。','Three singleton events illustrate the pattern. In each row just one point is exceptional. For every x, taking B = {x} makes that very point exceptional.'));
 }
 function flip(fig){
  const title=Z('给定 X，只能沿两条直线取值','Every pair lies on one of two lines');
  setup(fig,title,range('normalX','x',-20,20,12),(show,i)=>{
   const x=i/10,a=160+44*x;show(x);
   const plot=line(42,106,278,106)+line(160,6,160,206)+line(70,196,250,16,blue,2)+line(70,16,250,196,green,2)+
    textAt(65,17,'y = −x',green,'end')+textAt(255,17,'y = x',blue,'start')+
    line(a,12,a,200,red,1,'4 3')+dot(a,106-44*x,blue,4)+dot(a,106+44*x,green,4);
   return [svg(212,title,plot),Z('竖线表示 X = '+x+'。无论随机符号取哪一个，|Y| 都等于 '+Math.abs(x)+'。零协方差仍允许这种依赖。','On the vertical line X = '+x+', both signs give |Y| = '+Math.abs(x)+'. This dependence is compatible with zero covariance.')];
  });
 }
 function variance(fig){
  compact(fig,Z('按绝对值分组，看看每组的波动','Compare the spreads after grouping by absolute value'),
   htmlTable([Z('已知','Given'),Z('可取的 X','Possible X'),Z('方差','Variance')],[
    [Z('未分组','No grouping'),'−1, 0, 1','2/3'],['|X| = 0',0,0],['|X| = 1','−1, 1',mark(1)]]),
   Z('三个分支的均值均为 0。后一组的方差升到 1，但按两组概率加权仍得到 (1/3) × 0 + (2/3) × 1 = 2/3。',
    'All three means are zero. The last group has variance 1, but weighting the two groups gives (1/3) × 0 + (2/3) × 1 = 2/3.'));
 }
 function divergent(fig){
  const title=Z('区间不断减半，每段积分仍是 log 2','Halve the width, keep the same integral');
  const edges=[0,1,2,3].map(r=>32+256/2**r);
  const plot=svg(106,title,
   textAt(43,33,'…')+textAt(80,33,'③',green)+textAt(128,33,'②',blue)+textAt(224,33,'①',green)+
   box(32,44,32,24,pale)+edges.slice(1).map((x,r)=>box(x,44,edges[r]-x,24,r===1?blue:green)).join('')+
   [32,...edges].map(x=>line(x,68,x,74)).join('')+textAt(32,92,'0')+['1/n','1/(2n)','1/(4n)','1/(8n)'].map((s,r)=>textAt(edges[r],r===3?104:90,s)).join(''));
  compact(fig,title,plot+result('\\int_{b/2}^{b}\\frac{du}{u}=\\log 2'),
   Z('从右往左看，依次令 b = 1/n、1/(2n)、1/(4n)，再一直对半分。无论 n 多大，零附近都有无穷多段，每段贡献相同。','Read from right to left with b = 1/n, 1/(2n), 1/(4n), and keep halving. For every n infinitely many equal contributions remain near zero.'));
 }
 function spread(fig){
  const title=Z('固定窗口 [−1, 1]，拉宽均匀分布','Keep [−1, 1] fixed as the uniform law spreads');
  setup(fig,title,range('spreadN','n',1,10,4),(show,n)=>{
   show(n);
   const h=102/n,x=160-13*n;
   const plot=svg(160,title,box(x,130-h,26*n,h,pale)+box(147,130-h,26,h,green)+
    line(147,23,147,130,green,1,'3 3')+line(173,23,173,130,green,1,'3 3')+
    textAt(160,16,'[−1, 1]',green)+line(16,130,304,130)+textAt(x,149,'−'+n)+textAt(320-x,149,''+n));
   return [plot+result('P(|X_n|\\le1)=2\\cdot '+frac(1,2*n)+'='+frac(1,n)),
    Z('绿色面积是落在固定窗口内的概率。对任意固定 M > 0，当 n ≥ M 时，把窗口换成 [−M, M]，面积就是 M/n。','The green area is the probability inside the fixed window. For any fixed M > 0, the area inside [−M, M] is M/n once n ≥ M.')];
  });
 }
 function fractional(fig){
  const title=Z('取 p = 1/2，比较先开方与先取条件均值','Take p = 1/2 and change the order of averaging');
  setup(fig,title,range('fracIndex','n',1,36,9),(show,n)=>{
   show(n);
   const bars=svg(139,title,
    textAt(14,21,Z('先开方','Square root first'),blue,'start')+textAt(306,21,number(2/(3*Math.sqrt(n))),blue,'end')+box(14,32,288/Math.sqrt(n),20,blue)+
    textAt(14,88,Z('先取条件均值','Conditional mean first'),green,'start')+textAt(306,88,'2/3',green,'end')+box(14,99,288,20,green));
   return [bars+result('E[\\sqrt{X_n}] = \\frac{2}{3\\sqrt{n}}','E[\\sqrt{E[X_n\\mid\\C]}]=\\tfrac23'),
    Z('固定 U，对 V 取平均后得到 U。先开方时，尖峰的高度只剩原来系数的平方根，乘以概率 1/n 后就多出了因子 1/√n。','With U fixed, averaging over V leaves U. Taking the square root first scales the spike by √n. Multiplying by its probability 1/n leaves a factor 1/√n.')];
  });
 }
 function signed(fig){
  compact(fig,Z('取 n > a，看两种尾期望怎样相加','Take n > a and add the two tail contributions'),
   htmlTable(['Xₙ',Z('概率','Probability'),Z('带符号','Signed'),Z('绝对值','Absolute')],[
    ['+n','1/(2n)',mark('+1/2'),mark('1/2',true)],['−n','1/(2n)',mark('−1/2'),mark('1/2',true)],
    [Z('合计','Total'),'1/n',mark('0'),mark('1',true)]]),
   Z('只列 |Xₙ| > a 的两种情形。每一列的贡献都要乘对应概率。对任意 a 都能选到 n > a，所以绝对尾期望的上确界总是 1。','Only the two values with |Xₙ| > a are shown. Each contribution includes its probability. For every cutoff a there is an n > a, so the supremum of the absolute tail expectations stays at 1.'));
 }
 function logTail(fig){
  compact(fig,Z('尾概率在减小，累积面积还在增加','A smaller tail still adds area'),
   htmlTable(['R','R P(X > R)',eq('\\int_e^R P(X>t)\\,dt')],[
    ['e',1,0],['e²',mark('1/2'),'log 2'],['e⁴',mark('1/4'),'2 log 2'],['e⁸',mark('1/8'),'3 log 2']]),
   Z('把 R 换成 R²，中间一列减半，右列却增加 log 2。代入 s = log t 就能看出每一段的积分都等于 log 2。','Replace R by R². The middle column halves, while the last gains log 2. With s = log t each new interval contributes the same integral.'));
 }
 function matrix(fig){
  const rows=Array.from({length:5},(_,i)=>[i+1,...[0,1,2,3].map(j=>i===j?mark('+1',true):i===j+1?mark('−1'):'0'),i===4?'+1 …':'…',i===0?1:0]);
  rows.push(['⋮','⋮','⋮','⋮','⋮','⋱','⋮'],['Σ',0,0,0,0,'…','']);
  compact(fig,Z('沿行和沿列，分别找抵消项','Follow a row and then a column'),
   htmlTable(['i ∖ j',1,2,3,4,'…','Σ'],rows),
   Z('这是无穷矩阵的左上角。每列的 +1 都与下一行的 −1 抵消。按行看，第 1 行留下 +1，第 5 行的 −1 则与第 5 列的 +1 抵消。右列和底行分别记完整的行和与列和。',
    'This corner belongs to an infinite matrix. Each +1 cancels the −1 below it. Across rows, the first +1 survives. The −1 in row 5 pairs with +1 in column 5. The margins give full row and column sums.'));
 }
 function lognormal(fig){
  const rows=[0,2,4,8].map(g=>[g,mark(g-g*g/2,true),mark((Math.exp(g)-g*g/2).toFixed(2))]);
  compact(fig,Z('取 k = t = 1，比较积分中的指数','Compare the exponents at k = t = 1'),
   htmlTable(['g',eq('g-g^2/2'),eq('e^g-g^2/2')],rows),
   Z('右列保留两位小数。普通矩中，负的二次项最终压过一次项。指数矩中，任意固定 t > 0 都使 t eᵍ 最终压过二次项。','The last column is rounded to two decimals. The negative quadratic dominates a linear term in ordinary moments. In an exponential moment, t times exp(g) eventually dominates the quadratic for every fixed t > 0.'));
 }
 function lateHit(fig){
  const title=Z('取 m = 4，观察后四项','Take m = 4 and watch the last four terms');
  setup(fig,title,range('lateIndex',Z('一次命中的位置 k','One hit at k'),5,8,6),(show,k)=>{
   show(k);
   let plot=box(160,9,151,72,'#e7f4f1')+textAt(84,29,'1 ≤ k ≤ 4')+textAt(236,29,'5 ≤ k ≤ 8',green);
   for(let i=1;i<=8;i++){
    const x=27+38*(i-1);
    plot+=box(x-15,39,30,33,i===k?green:i>4?'#c5e7de':pale)+textAt(x,60,''+i,i===k?'#fff':ink);
   }
   return [svg(90,title,plot)+result('X_{'+k+'}='+k+'\\ \\Longrightarrow\\ \\frac{S_8}8\\ge\\frac{'+k+'}8>\\frac12'),
    Z('绿色区域任意一项命中就够了，其余项都非负。独立性给出这四项全不中的概率为 (4/5)(5/6)(6/7)(7/8) = 1/2。','Any one hit in the green region suffices since the other terms are nonnegative. Independence gives probability (4/5)(5/6)(6/7)(7/8) = 1/2 of missing all four.')];
  });
 }
 function standardize(fig){
  const title=Z('标准化后，分开看两条分支','Read the standardized value on each branch');
  setup(fig,title,range('stdRoot','n',2,20,5),(show,m)=>{
   const n=m*m;show(n);
   const table=htmlTable(['Bₙ',Z('概率','Probability'),eq('\\tfrac{X_n-1}{\\sqrt{n}}')],[
    [0,mark((n-1)+'/'+n,true),eq('\\frac{Z-1}{'+m+'}')],[1,mark('1/'+n),eq('\\frac{Z+'+(n-1)+'}{'+m+'}')]]);
   return [table,Z('滑块依次取平方数，方便读出标准差。第一行的概率趋于 1，取值趋于 0。第二行的取值虽然大，概率却趋于 0。','The slider uses perfect squares to simplify the standard deviation. The first row has probability tending to 1 and value tending to 0. The large shift in the second row has vanishing probability.')];
  });
 }
 function truncation(fig){
  const rows=[1,2,4,8].map(k=>{
   const n=10**k;
   return [eq('10^{'+k+'}'),mark((-Math.expm1(n*Math.log1p(-1/n))).toFixed(4)),mark((2/Math.sqrt(Math.log(n))).toFixed(4),true)];
  });
  compact(fig,Z('发生截断的概率与截断总量','Frequency and size of truncation'),
   htmlTable(['n',Z('至少改一项的概率','Chance of a change'),Z('归一化误差的期望','Mean scaled error')],rows),
   Z('中间列为 1 − (1 − 1/n)ⁿ，趋于约 0.6321。右列为 2/√(log n)，很慢地趋于 0。对右列用 Markov 不等式就能控制误差概率。',
    'The middle column is 1 − (1 − 1/n)ⁿ, which tends to about 0.6321. The last is 2/√(log n), which decreases slowly to 0. Use that last column in Markov’s inequality to bound the probability of a large error.'));
 }
 // Each position counts the explanatory headings preceding the diagram.
 const placements={
  'ex-lognormal':[2,lognormal],'ex-averages':[2,lateHit],
  'ex-standardize':[2,standardize],'ex-truncation':[3,truncation],
  'ex-reverse':[1,divergent],'ex-escape':[1,spread],'ex-fractional':[2,fractional],
  'ex-signed':[1,signed],'ex-tail':[1,logTail],'ex-fubini':[1,matrix],
  'ex-subsequence':[1,subsequence],'ex-ratio':[1,f=>subsequence(f,true)],
  'ex-definition':[1,groups],'ex-observation':[1,information],
  'ex-tower':[1,f=>coinInfo(f,'tower')],'ex-larger':[1,f=>coinInfo(f,'larger')],
  'ex-kernel':[1,kernel],'ex-sum':[1,f=>coinInfo(f,'sum')],
  'ex-normal':[1,flip],'ex-exchange':[1,f=>coinInfo(f,'exchange')],'ex-variance':[1,variance],
  'ex-moving':[1,partitions],
  'ex-conditional-l1':[1,f=>partitions(f,true)],
  'ex-spike':[1,spike],'ex-orders':[1,f=>spike(f,true)],
  'ex-sign':[1,signs],'ex-joint':[1,f=>signs(f,true)],'ex-copy':[1,copy],
  'ex-independent':[1,coupling],'ex-coupling':[3,coupling],
  'hw6-2':[5,coupling],a4:[3,coupling],p5:[6,coupling],r6:[3,coupling],
  'sk-02':[1,gridCopy],'ex-quantile':[1,threshold],'ex-boundary':[1,jump],
  a1:[1,slice],a2:[4,branches],'ex-latent':[2,branches],a3:[4,tailSpike],
  'ex-fatou':[2,tailSpike],p3:[2,orthogonal],p6:[3,censor],r11:[3,extrema],
  'ex-unbounded':[2,mixture],a7:[2,mixture]
 };
 // Also check the same index arithmetic and figure assignments in npm test.
 if(typeof module!=='undefined'&&module.exports)module.exports={indices,placements};
 return function mount(id){
  if(id==='pitfalls'||id.startsWith('pit-')){
   const fig=$('#pit-lab');
   if(fig)drawPitfall(id,fig,{setup,range,htmlTable,result,svg,box,dot,line,textAt,blue,green,red,pale,ink,mark,coupling,tailSpike,orthogonal,jump});
   return;
  }
  if(id==='g-modes')return partitions($('#moving-lab'));
  if(id==='ex-conditional-spike')return dyadicSlice();
  if(!placements[id])return;
  const [after,make]=placements[id],solution=$('#reading .derivation');
  const fig=document.createElement('figure');
  fig.id='fig-'+id;fig.className='studyFig';
  solution.insertBefore(fig,all('h3.stepTitle',solution)[after]||null);
  make(fig);
 };
})();
