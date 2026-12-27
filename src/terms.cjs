'use strict';
// Match the unrendered prose and TeX tokens, never the internals of a KaTeX expression.
const rules=[
 ['marginals',/边缘分布|联合分布|尖峰(?:事件)?|稀有尖峰|\b(?:marginal (?:distributions?|laws?)|joint (?:distribution|law)|rare spikes|event of a spike)\b/i],
 ['uniform',/一致等度连续|等度连续|一致成立|\bequicontinu(?:ous|ity)|uniformly on\b/i],
 ['product',/乘积测度|截面|\b(?:product measure|sections?)\b/i],
 ['indicator',/示性函数|指示函数|截断|\b(?:indicator(?:s| functions?)?|truncat(?:e|ed|ion))\b/i],
 ['lp',/绝对矩有界|可积随机变量|可积实随机变量|平方可积|(?<!一致)(?<!绝对)(?<!均匀)可积性?(?!控制|上界)|\bintegrable (?:real )?(?:random )?(?:variables?|r\.v\.s?)|\bsquare[- ]integrable\b/i],
 ['normal',/联合正态|联合高斯|标准正态|正态分布|高斯分布|\b(?:jointly (?:normal|Gaussian)|standard normals?|normal distribution|Gaussian distribution)\b/i],
 ['as',/几乎处处(?!收敛)|几乎必然(?!收敛)|\ba\.s\.|\balmost sure(?:ly)?(?! converg)\b/i],

 ['guac',/广义(?:的)?一致绝对连续性?|\bgeneralized uniform absolute continuity\b|\bGUAC\b/i],
 ['event',/积分的一致绝对连续性?|一致绝对连续性?|\buniform(?:ly)? absolut(?:e continuity|ely continuous)\b/i],
 ['ui',/一致可积性?|均匀可积性?|\b(?:uniform(?:ly)? integrab(?:le|ility)|u\.?i\.?)(?![a-z])/i],
 ['uniform-events',/对(?:所有)?事件的?一致收敛|对所有⟪\d+⟫一致成立|\buniform convergence over (?:all )?events\b|\buniform(?:ly)? (?:over all|for any|over) (?:events|⟪\d+⟫)/i],
 ['weak-l1',/⟪\d+⟫\s*中(?:的)?弱收敛|\bweak convergence in ⟪\d+⟫|weakly in ⟪\d+⟫/i],
 ['uc',/一致连续性?|\buniform(?:ly)? continu(?:ity|ous)\b/i],
 ['ac',/绝对连续性?|\babsolut(?:e continuity|ely continuous)\b/i],
 ['measure',/零测集|换测度|(?:关于|对)[^⟪< ，]{0,2}绝对连续|\b(?:null sets?|change of measure|Radon[–— -]Niko?dym)\b/i],
 ['density',/概率密度|密度函数|密度|原子|点质量|\b(?:densit(?:y|ies)|atoms?|point mass)\b/i],
 ['stieltjes',/勒贝格[–— -]斯蒂尔切斯积分|斯蒂尔切斯积分|\b(?:Lebesgue[–— -])?Stieltjes integrals?\b/i],
 ['cdf',/分布函数(?:列)?|一致收敛(?:性)?|\b(?:c\.?d\.?f\.?s?|distribution functions?|uniform convergence|converge[s]? uniformly)\b/i],
 ['independence',/条件独立性?|条件独立|\bconditional(?:ly)? independen(?:t|ce)\b/i],
 ['conditional-moment',/条件方差|零误差|零预测误差|\bconditional variance|zero (?:prediction )?error\b/i],
 ['kernel',/正则条件(?:概率|分布)|条件分布|概率核|转移核|\b(?:regular conditional (?:distribution|probabilit(?:y|ies)|law)|conditional (?:distributions?|laws?)|probability kernel|kernel)\b/i],
 ['ce',/条件期望(?:的定义)?|条件均值|条件概率|\bconditional (?:expectations?|means?|probabilit(?:y|ies))\b/i],
 ['as',/非负变量的零积分性质|零积分性质|零期望性质|\bzero[- ]integral property\b/i],
 ['generator',/⟪\d+⟫[–-]⟪\d+⟫\s*定理|生成族|生成类|π[–—-]λ|单调类|\b(?:generating class|generator|pi[-– ]lambda|monotone class)\b/i],
 ['sigma',/子?\s?⟪\d+⟫\s*[-–]?\s*(?:代数|域)|(?:子\s*)?σ\s*(?:代数|域)|可测性?|信息集|博雷尔集|\b(?:Borel(?![–— -]Cantelli)|measurable|measurability|subfield|information set|sigma[ -](?:field|algebra))\b|(?:sub[ -])?⟪\d+⟫[ -](?:field|algebra)s?/i],
 ['projection',/正交投影|投影|正交性?|最优(?:线性)?预测|均方(?:预测)?误差|平方损失|\b(?:orthogonal(?:ity)?|projection|best (?:linear )?predictor|mean[- ]square(?:d)? (?:prediction )?error|squared loss)\b/i],
 ['tower',/塔式性质|塔式法则|提出(?:已知|无界|可测)因子|可测因子|平滑公式|\b(?:tower property|taking out|pull[- ]out|smoothing)\b/i],
 ['exchange',/相互独立|彼此独立|两两独立|独立同分布|独立且同分布|可交换性?|同分布|独立性?|不相关|\b(?:i\.?i\.?d\.?|independent(?: and identically distributed)?|independence|exchangeab(?:le|ility)|identically distributed|uncorrelated)(?![a-z])/i],
 ['mct',/条件\s*MCT|(?:条件)?单调收敛(?:定理)?|\b(?:conditional )?(?:MCT|monotone convergence(?: theorem)?)\b/i],
 ['fatou',/(?:条件\s*|\bconditional )?Fatou(?:[–-]Lebesgue)?|法图(?:引理|不等式)?/i],
 ['dom',/条件\s*DCT|(?:条件)?(?:支配|控制)收敛(?:定理)?|可积(?:的)?(?:上界|控制(?:变量)?)|共同控制|\b(?:conditional )?(?:DCT|dominated convergence(?: theorem)?)\b|integrable (?:dominator|envelope|bound|majorant)/i],
 ['jensen',/条件\s*Jensen|詹森(?:不等式)?|琴生(?:不等式)?|收缩性|凸函数|\b(?:conditional )?(?:Jensen|convex function|contraction)\b/i],
 ['holder',/条件\s*(?:Cauchy[–— -]Schwarz|Hölder)|柯西[–—-]?施瓦茨|共轭指数|施瓦茨不等式|\b(?:H[oö]lder|Cauchy[–— -]Schwarz|Schwar[t]?z inequality)\b/i],
 ['markov',/条件\s*(?:Chebyshev|Markov)|马尔可夫(?:不等式)?|切比雪夫(?:不等式)?|尾概率|\b(?:Markov|Cheby(?:s|sh)hev|tail probabilit(?:y|ies))\b/i],
 ['moment',/幂和不等式|三角不等式|矩不等式|矩范数|明可夫斯基|\b(?:Minkowski|triangle inequality|moment inequalities)\b/i],
 ['integral',/绝对可积性?|累次积分|积分换序|交换积分|富比尼|\b(?:Fubini|Tonelli|iterated integrals?|absolute integrability|absolutely integrable)\b/i],
 ['tails',/尾积分(?:公式)?|尾部积分|尾分布|\b(?:tail integrals?|tail formula|layer[- ]cake)\b/i],
 ['bc',/无穷多次|无穷多项|波莱尔[–—-]?坎特利|\b(?:Borel[–— -]Cantelli|infinitely often|infinitely many times)\b/i],
 ['lln',/强大数定律|弱大数定律|大数定律|样本均值|样本平均(?:值)?|\b(?:(?:strong |weak )?laws? of large numbers|[sw]?LLN|sample (?:means?|averages?))\b/i],
 ['lindeberg',/林德伯格(?:条件)?|李雅普诺夫(?:条件)?|三角阵|\b(?:Linde[r]?berg|Lyapunov|triangular array)\b/i],
 ['clt',/中心极限定理|正态极限|标准化|标准正态|\b(?:CLT|central limit theorem|standard normal|normali[sz]ation|standardi[sz](?:ation|ed))\b/i],
 ['delta',/Delta\s*方法|德尔塔法|\bdelta method\b/i],
 ['mapping',/连续映射(?:定理)?|斯卢茨基|\b(?:Slutsky|continuous mapping(?: theorem)?)\b/i],
 ['quantile',/分位数|广义逆(?:函数)?|分位函数|\b(?:quantiles?|generali[sz]ed inverse)\b/i],
 ['weak',/弱收敛|弱极限|依(?:分布|律)收敛|分布收敛|斯科罗霍德|耦合|\b(?:Skorokhod|Skorohod|weak limit|weak convergence|converge(?:s|d)? weakly|(?:converge(?:s|d)?|convergence) in (?:law|distribution)|(?:in )?distributional convergence|coupl(?:e|ing))\b/i],
 ['vitali',/维塔利(?:定理)?|幂平均收敛|\b(?:Vitali|power mean convergence)\b/i],
 ['arrows',/反例|收敛关系|子列判据|子列判别法|打字机序列|\b(?:counterexamples?|subsequence criterion|typewriter sequence)\b/i],
 ['modes',/几乎处处(?:收敛)?|几乎必然(?:收敛)?|依概率(?:收敛)?|均方收敛|四种收敛|收敛方式|收敛模式|三种收敛|\b(?:almost surely|almost sure(?: convergence)?|(?:convergence |converge[s]? )?in probability|probability convergence|mean square convergence)\b|\ba\.s\./i]
];
const special={
 r11:['extrema',/最大值|最小值|\bmaximum\b|\bminimum\b/i],
 'q-T10':['extrema',/最大值|\bmaximum\b/i],
 r1:['generator',/矩形事件|rectangles/i],r5:['weak',/原空间|新空间|new space/i],
 r6:['arrows',/逆推的箭头|reverse implication/i],
 'q-D8':['integral',/计数测度|counting measure/i],
 'q-A7.27':['uniform',/一致成立|uniformly/i],
 'q-A5.18':['product',/Lebesgue 测度|Lebesgue measure/i],
 'q-A6.20':['holder',/两个矩|two moments/i]
};
const rule=new RegExp(rules.map(r=>'('+r[1].source+')').join('|'),'gi');
function fromTex(tex,id){
 if((id==='q-T10'||id==='r11')&&/\\(?:max|min)\s*[(\\{]/.test(tex))return 'extrema';
 if(/d[FG](?:_(?:[a-zA-Z]|\{[^}]+\}))?\([a-z]\)/.test(tex))return 'stieltjes';
 if(/F(?:_[a-z0-9])?\^\{\\leftarrow\}/.test(tex))return 'quantile';
 if(id==='test-moments'&&tex.includes('1/r'))return 'moment';
 if(id==='hw7-1'&&tex.includes('B_n')&&tex.includes('epsilon'))return 'lindeberg';
 if((id==='hw6-2'||id==='q-A8.2')&&/\\limsup_n A|\\sum_n P\(A/.test(tex))return 'bc';
 if(id==='hw6-2'&&tex.includes('A_')&&tex.includes('U'))return 'marginals';
 if(/\\text\{[^}]*(uniformly integrable| UI)/.test(tex)||/\\sup[\s\S]*(?:\\ind|I_)[\s\S]*(?:>|\\ge)/.test(tex))return 'ui';
 if(id==='q-A8.36'&&tex.includes('\\Rightarrow'))return 'weak';
 if((id==='hw6-2'||id==='q-A8.2')&&tex.includes('X_n=n'))return 'marginals';
 if(id==='hw7-3'&&tex.includes('Var'))return 'clt';
 if(id==='q-A6.3'&&tex.includes('2^'))return 'moment';
 if(id==='q-A6.20'&&tex.includes('\\E'))return 'lp';
 if(/\\otimes/.test(tex))return 'product';
 if(/\\(?:dto)(?![A-Za-z])|\\xrightarrow\{(?:d|\\mathrm[ {]d)/.test(tex))return 'weak';
 if(/\\(?:pto|asto)(?![a-zA-Z])|\\xrightarrow\{(?:P|p|\\Pp|L|\\mathrm\{a\.s\.)/.test(tex))return 'modes';
 if(/\\(?:ll)\b|\\frac\{d\\(?:mu|nu|P)/.test(tex))return 'measure';
 if(/\\mid\b|\\vert\s*\\C/.test(tex)){
   if(/\\Var\b/.test(tex))return 'conditional-moment';
   if(/\\perp/.test(tex))return 'independence';
   if(/\\E\[\\E\[/.test(tex))return 'tower';
   if(/\\E[\[(]/.test(tex)||/\\Pp|P[\[(]/.test(tex))return 'ce'
 }
 if(/\\sigma\(|^\\sigma$|^\\[CAG]$|^\\mathcal [CGH]$/.test(tex))return 'sigma';
 if(/\\perp/.test(tex))return 'exchange';
 if(/L\^?[_{]?(?:1|2|p|q|\\infty)/.test(tex))return id==='q-A10.9'?'weak-l1':id==='p3'&&tex.includes('L^2')?'projection':'lp';
 if(/\\operatorname\{Exp\}|\\min\(X,a\)/.test(tex))return 'density';
 if(/\\Nlaw\(0,1\)|\\sim\s*N\(0,1\)/.test(tex))return id==='p3'?'normal':'clt';
 if(/\\Var\s?[XS]|\\sigma(?:_n)?\^2/.test(tex)&&(/^hw7|^p7$/.test(id)))return 'clt';
 if(id==='r4'&&tex.includes('\\ge'))return 'holder';
 if(id==='q-A5.15'&&tex.includes('\\ind'))return 'indicator';
 if(id==='hw5-1'&&/\\le P\(/.test(tex))return 'markov';
 if(id==='hw5-2'&&/I_A/.test(tex))return 'uniform-events';
 if(/^hw8-1/.test(id)&&/\\int/.test(tex))return 'tails';
 if(id==='q-D1'&&/(E h|0\\le h)/.test(tex))return 'guac';
 if(id==='q-D1'&&/\\sup.*\\infty/.test(tex))return 'lp';
 if(/\\sum.*\\E.*2\+\\delta/.test(tex))return 'lindeberg';
 return '';
}
module.exports=({pages,formulas})=>(p,s,lang,solution=false)=>{
 const visited=new Set();
 const hint=id=>(lang?'查看卡片 · ':'View card · ')+pages[id].name[lang].replace(/"/g,'&quot;');
 const lex=(id,text)=>{
   if(!id)return text;
   if(solution){
    // Don't interrupt a derivation with links on every occurrence of a symbol.
    if(visited.has(id)||(/⟪/.test(text)&&id!=='generator')||/a\.s\.|几乎处处$|几乎必然$|^可测$|^独立$|^measurable$/i.test(text))return text;
    visited.add(id);
   }
   if(!pages[id]||pages[id].tab!=='cards')throw Error('Missing term '+id);
   return '<button type="button" class="term" title="'+hint(id)+'" data-card="'+id+'" aria-haspopup="dialog">'+text+'</button>';
 };
 const words=text=>text.replace(rule,(hit,...args)=>{
  const k=args.findIndex((v,i)=>i<rules.length&&v!==undefined);
  let id=rules[k][0];
  if(id==='exchange'&&['hw6-2','q-A8.2'].includes(p.id))id='marginals';
  if(id==='uniform'&&p.id==='hw5-2')id='uniform-events';
  if(id==='normal'&&p.id==='p7')id='clt';
  if(id==='as'&&/^(?:hw6-|q-A6.29|q-A8.2|p2|p5)/.test(p.id))id='modes';
  if(id==='cdf'&&p.id==='q-A7.27')id='uniform';
  if(id==='lp'&&/uniformly integrable/i.test(hit))id='ui';
  if(id==='weak'&&p.id==='q-A10.9')id='weak-l1';
  if(id==='sigma'&&hit[0]===' ')return ' '+lex(id,hit.slice(1));
  return lex(id,hit);
 });
 // A single placeholder stands for a complete expression, not an individual KaTeX glyph.
 return s.split(/(<[^>]+>)/g).map((piece,i)=>{
   if(i%2)return piece;
   const context=special[p.id];
   const marked=context&&context[1].test(piece)?piece.split(new RegExp('('+context[1].source+')','i')).map((v,j)=>j%2?lex(context[0],v):words(v)).join(''):words(piece);
   return marked.split(/(<button [^>]*>.*?<\/button>)/g).map((part,j)=>j%2?part:part.replace(/⟪(\d+)⟫/g,(m,n)=>{
    const [tex,d]=formulas[n],id=fromTex(tex,p.id);
    return d?m:lex(id,m)
   })).join('');
 }).join('').replace(/<div class="formula">⟪(\d+)⟫/g,(m,n)=>{
   const id=fromTex(formulas[n][0],p.id);
   return id&&!solution?'<div class="formula termDisplay" title="'+hint(id)+'" data-card="'+id+'" role="button" tabindex="0" aria-haspopup="dialog">⟪'+n+'⟫':m;
 });
};
