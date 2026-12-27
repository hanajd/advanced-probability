let quantilePoint=30,quantileIndex=5;
function figures(){
if($('#pathLab')){
 const [u,v]=all('#pathLab input'),grid=$('#pathLab .pathGrid'),header=grid.innerHTML;
 function comparePaths(){
  for(const input of [u,v]){
   const value=(input.value/100).toFixed(2);
   input.previousElementSibling.value=value;
   input.setAttribute('aria-valuetext',value);
  }
  let cells=header;
  for(let k=1;k<=4;k++){
   const count=2**k,j=Math.floor(count*u.value/100);
   cells+='<span>'+k+'<small>n = '+(count+j)+'</small></span>';
   for(const height of [count*v.value<=100?count:0,1]){
    const marks=Array.from({length:count},(_,i)=>i===j&&height?'<i class="hit"></i>':'<i></i>').join('');
    cells+='<div>'+marks+'<b>'+height+'</b></div>';
   }
  }
  grid.innerHTML=cells;
  let first=1;
  while(2**first*v.value<=100)first++;
  $('#pathLab figcaption span').textContent=Z('从 k = '+first+' 起，原序列每组全为零。改变 V，条件均值每组的那个 1 仍留在原位。改变 U，观察它的位置。',
   'From k = '+first+' on, the original blocks are all zero. Changing V leaves the single 1 in each conditional block in place. Move U to shift it.');
 }
 u.oninput=v.oninput=comparePaths;
 comparePaths();
}
function line(x,y,x2,y2,c='#9faeca',w=1){return '<line x1="'+x+'" y1="'+y+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'"/>'}
function txt(x,y,s,a='middle'){return '<text x="'+x+'" y="'+y+'" text-anchor="'+a+'">'+s+'</text>'}
function dot(x,y,c,r=5){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
const blue='#2956b6',red='#ad3056',faint='#d5dff0';
function means(y){
 all('[data-y]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.y===y)));
 let s=txt(25,21,'½')+txt(25,68,'¼')+txt(25,115,'0')+line(43,17,334,17,faint)+line(43,64,334,64,faint)+line(43,111,334,111);
 [-2,-1,1,2].forEach((v,j)=>{const x=76+74*j,h=y===0?64:Math.abs(v)===y?17:111;
 s+=line(x,111,x,h,blue,3.2)+dot(x,h,h===111?'#94a6c5':blue,h===111?3.7:6.2)+txt(x,134,v<0?'−'+Math.abs(v):v);});
 $('#mass').innerHTML=s;$('#m2').textContent=['5/2','1','4'][y];$('#prob').textContent=['1/2','1','0'][y];
 const msg=zh?["四个值都可能出现。正负相消，均值为零。","只剩 −1 和 1，概率各半。均值仍是零。","只剩 −2 和 2，概率各半。均值仍是零。"][y]:['All four values are possible. The signs cancel, giving mean zero.','Only −1 and 1 remain, each with probability 1/2. The mean is still zero.','Only −2 and 2 remain, each with probability 1/2. The mean is still zero.'][y];
 $('#mean-caption').textContent=msg;$('#mass').setAttribute('aria-label',msg);
}
if($('#mass')){ all('[data-y]').forEach(b=>b.onclick=()=>means(+b.dataset.y));means(0)}
if($('#quant-lab')){
 const input=$('#uniform'),index=$('#qindex');
 input.value=quantilePoint;index.value=quantileIndex;
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const tex=s=>katex.renderToString(s,{throwOnError:true,strict:'error',trust:false});
 function quant(){
  const i=quantilePoint=+input.value,n=quantileIndex=+index.value;
  const u=(i/100).toFixed(2),den=2*(n+2),p=n/den,d=gcd(n,den);
  // Compare integers so a point exactly on a cutoff stays in the left cell.
  const a=Number(i*den>100*n),b=Number(i>50);
  $('#tout').value=u;$('#nout').value=n;
  input.setAttribute('aria-valuetext',u);
  $('#qnext').disabled=n===+index.max;
  const X=x=>68+277*x;
  let s='';
  for(const [y,v,label,k] of [[34,p,'Qₙ(u)',a],[80,.5,'Q₀(u)',b]]){
   s+=txt(5,y+5,label,'start')+line(X(0),y,X(v),y,'#afc6f1',19)+
    line(X(v),y,X(1),y,blue,19)+line(X(v),y-13,X(v),y+13,'#0c306a',1.7)+txt(370,y+5,'= '+k);
  }
  s+=line(X(i/100),11,X(i/100),96,red,2.5)+dot(X(i/100),11,red,3.5)+
   txt(X(0),115,'0')+txt(X(.5),115,'0.50')+txt(X(1),115,'1');
  $('#quant').innerHTML=s;
  const decimal=1000*n%den===0?'=':'\\approx ';
  const cutoff='p_{'+n+'}=\\tfrac12-\\tfrac1{'+(n+2)+'}=\\tfrac{'+n/d+'}{'+den/d+'}'+decimal+p.toFixed(3);
  $('#quant-values').innerHTML='<div>'+tex(cutoff)+'</div><div>'+tex('Q_{'+n+'}('+u+')='+a)+tex('Q_0('+u+')='+b)+'</div>';
  let msg;
  if(i===50){
   msg=Z('每个有限 n 都有 pₙ < 0.50。上排始终取 1，下排恰好在分界点，取 0。只有这一个点无法收敛到目标值，它的概率为零。',
    'For every finite n, the upper cutoff is below 0.50, so the top gives 1. The bottom gives 0 at its cutoff. This is the only input missing the target, and it has probability zero.');
  }else if(i>50){
   msg=Z('红线在两条分界线右侧。无论 n 多大，两排始终取 1。','The red line is to the right of both cutoffs. Both rows give 1 for every n.');
  }else{
   // p_n >= i/100 iff n(50-i) >= 2i. The latest switch is n=98 at u=0.49.
   const first=Math.ceil(2*i/(50-i));
   msg=a?Z('红线夹在两条分界线之间，上排取 1，下排取 0。保持 u 不变，把 n 调到 '+first+'，从这一项起两排都取 0。',
    'The red line lies between the cutoffs. The top gives 1 and the bottom gives 0. Keep u fixed and increase n to '+first+'. Both rows give 0 from then on.'):
    Z('从 n = '+first+' 起，上排分界点就已到达或越过红线。往后两排始终取 0。',
     'At n = '+first+' the upper cutoff first reaches or passes the red line. Both rows give 0 from then on.');
  }
  $('#quant-caption').textContent=msg;
  $('#quant').setAttribute('aria-label','u = '+u+', n = '+n+', Qₙ(u) = '+a+', Q₀(u) = '+b+'. '+msg);
 }
 input.oninput=index.oninput=quant;
 for(const [selector,value] of [['#qstart',30],['#regular',42],['#boundary',50]]){
  $(selector).onclick=()=>{input.value=value;index.value=5;quant()};
 }
 $('#qnext').onclick=()=>{index.stepUp();quant()};
 quant();
}
}
