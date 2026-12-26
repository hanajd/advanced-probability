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
   cells+='<span>'+k+'</span>';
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
function quant(){
 const i=+$('#uniform').value,t=i/100,n=+$('#qindex').value,p=.5-1/(n+2),a=2*i*(n+2)>100*n?1:0,b=i>50?1:0;
 $('#tout').textContent=t.toFixed(2);$('#nout').textContent=n;
 const X=x=>82+375*x;
 let s='';
 [[p,'Qₙ(t)',a],[.5,'Q₀(t)',b]].forEach(([v,label,k],j)=>{
 const y=38+j*51; s+=txt(8,y+5,label,'start')+line(X(0),y,X(v),y,'#afc6f1',19)+line(X(v),y,X(1),y,blue,19)+line(X(v),y-13,X(v),y+13,'#0c306a',1.7)+txt(503,y+5,'= '+k);
 });
 s+=line(X(t),19,X(t),107,red,2.5)+dot(X(t),19,red,4)+txt(82,126,'0')+txt(X(.5),126,'0.50')+txt(X(1),126,'1');
 $('#quant').innerHTML=s;const msg=zh?'浅蓝取 0，深蓝取 1。红线是共用的均匀变量取值。'+(i===50?'这里正好位于极限分位数的跳点。':a===b?'两个分位数相同。':'增大 n，观察上方阈值从左侧趋近 0.50。')+' 上方阈值为 '+p.toFixed(3)+'。':'Light blue gives 0, dark blue gives 1. The red line is the shared input. '+(i===50?'At the limit jump, Qₙ stays at 1 while Q equals 0.':a===b?'Both values agree at this input.':'Increase n. The upper cutoff approaches 0.50 from below.')+' The upper cutoff is '+p.toFixed(3)+'.';
 $('#quant-caption').textContent=msg;$('#quant').setAttribute('aria-label','At input '+t+', nth quantile '+a+', limiting quantile '+b);
}
if($('#uniform')){ $('#uniform').oninput=$('#qindex').oninput=quant;
$('#boundary').onclick=()=>{$('#uniform').value=50;quant()};
$('#regular').onclick=()=>{$('#uniform').value=42;$('#qindex').value=5;quant()};quant()}
function termInfo(n,i){const m=Math.ceil((Math.sqrt(8*n+1)-1)/2),j=n-m*(m-1)/2;return {m,j,hit:Math.ceil(i*m/100)===j}}
function drawMoving(){
 const n=+$('#term').value,i=+$('#point').value,u=i/100,{m,j,hit}=termInfo(n,i);
 $('#uout').textContent=u.toFixed(2);$('#iout').textContent=n;
 const X=v=>99+418*v;
 let s=txt(8,28,(zh?'区间 ':'Cell ')+j+'/'+m,'start')+line(X(0),24,X(1),24,faint,17)+line(X((j-1)/m),24,X(j/m),24,blue,17);
 for(let a=0;a<=m;a++)s+=line(X(a/m),13,X(a/m),35,'#fff',1.6);
 s+=line(X(u),6,X(u),42,red,2.4)+dot(X(u),7,red,4)+txt(99,54,'0')+txt(517,54,'1');
 let start=Math.max(1,Math.min(m-1,9));
 for(let r=start;r<start+4;r++){
 const y=73+(r-start)*25;
 s+=txt(8,y+4,(zh?'行 ':'Row ')+r,'start');
 for(let z=1;z<=r;z++){
 const x=X((z-.5)/r),a=Math.ceil(i*r/100)===z;
 if(r===m&&z===j)s+='<circle cx="'+x+'" cy="'+y+'" r="9" fill="none" stroke="'+red+'" stroke-width="2"/>';
 s+=dot(x,y,a?blue:'#d6dfee',5.6);
 }}
 $('#moving').innerHTML=s;
 const msg=zh?'第 '+m+' 行共 '+m+' 项，恰有一次命中。固定 u = '+u.toFixed(2)+'，这一项为 '+(hit?'1':'0')+'。蓝点标出命中，红圈是第 '+n+' 项。':'Row '+m+' has one hit in '+m+' terms. At u = '+u.toFixed(2)+', the selected term equals '+(hit?'1':'0')+'. Each blue dot is a hit. The ring marks term '+n+'.';
 $('#moving-caption').textContent=msg;$('#moving').setAttribute('aria-label',msg);
 let next=n+1;while(next<=78&&!termInfo(next,i).hit)next++;
 $('#hit').disabled=next>78;$('#step').disabled=n===78;
 $('#hit').onclick=()=>{if(next<=78){$('#term').value=next;drawMoving()}};
}
if($('#restart')){ $('#restart').onclick=()=>{$('#term').value=1;drawMoving()};
$('#step').onclick=()=>{$('#term').stepUp();drawMoving()};
$('#term').oninput=$('#point').oninput=drawMoving;drawMoving()}

}
