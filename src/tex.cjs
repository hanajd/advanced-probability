'use strict';
const katex=require('katex');
// Keep the conditioning bar and the following field on the same line.
const keepCondition=tex=>tex.replace(/\\mid\b(?=\s*(?:\\(?:mathcal|C|A|G)\b|[A-Z]))/g,'\\mid\\nobreak ');

// Follow the lectures for E, P, I_A and N. Keep event families calligraphic.
const macros={
  '\\C':'\\mathcal C','\\A':'\\mathcal A','\\G':'\\mathcal G',
  '\\E':'E','\\Pp':'P','\\R':'\\mathbb R',
  '\\Var':'\\operatorname{Var}','\\Cov':'\\operatorname{Cov}','\\Law':'\\operatorname{Law}',
  '\\dto':'\\xrightarrow{d}','\\pto':'\\xrightarrow{\\Pp}',
  '\\asto':'\\xrightarrow{\\mathrm{a.s.}}','\\ind':'I','\\Nlaw':'N'
};
const tags={textbf:'strong',emph:'em',textit:'i',textnormal:'span',mbox:'span class="mbox"'};
const accents={"'":'\u0301','"':'\u0308','^':'\u0302','\x60':'\u0300'};
function escapeText(s){
  return s.replace(/\x60\x60/g,'“').replace(/''/g,'”').replace(/---/g,'—').replace(/--/g,'–')
    .replace(/~/g,'\u00a0').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function convert(source){
  const s=source.trim().replace(/\r\n?/g,'\n');
  let pos=0;
  function take(re){
    re.lastIndex=pos;
    const m=re.exec(s);
    if(m)pos=re.lastIndex;
    return m;
  }
  function fragment(group=false){
    let html='',list=false,item=false,next;
    while(pos<s.length){
      let m;
      if(group && take(/\}/y))return html;
      if((m=take(/\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$|\$([^$]+)\$|\\\(([\s\S]*?)\\\)/y))){
        const displayMode=m[1]!=null || m[2]!=null;
        const tex=(m[1]??m[2]??m[3]??m[4]).trim();
        const result=token(tex,displayMode);
        html+=displayMode?'<div class="formula">'+result+'</div>':result;
      }else if((m=take(/\\begin\{enumerate\}(?:\[label=\(\\(alph|roman)\*\)(?:,start=(\d+))?\])?\s*/y))){
        if(list||group)throw Error('Unexpected nested list');
        list=true;
        html+='<ol type="'+(m[1]==='roman'?'i':'a')+'"'+(m[2]?' start="'+m[2]+'"':'')+'>';
      }else if(list && (m=take(/\\setcounter\{enumi\}\{(\d+)\}\s*/y))){
        next=Number(m[1])+1;
      }else if(list && take(/\\item\b\s*/y)){
        html+=(item?'</li>':'')+'<li'+(next?' value="'+next+'"':'')+'>';
        item=true;
        next=undefined;
      }else if(item && take(/\\end\{enumerate\}/y)){
        html+='</li></ol>';
        list=item=false;
      }else if((m=take(/\\(emph|textit|textbf|textnormal|mbox)\{/y))){
        const tag=tags[m[1]];
        html+='<'+tag+'>'+fragment(true)+'</'+tag.split(' ')[0]+'>';
      }else if(take(/\\par\b\s*|\n[ \t]*\n\s*/y)){
        if(!/\/(?:ol|div)>$/.test(html))html+='<br><br>';
      }else if(take(/\\\\/y)){
        html+='<br>';
      }else if(take(/\\S\b|\\S(?=\d)/y)){
        html+='§';
      }else if((m=take(/\\(['"^\x60])([a-zA-Z])/y))){
        html+=(m[2]+accents[m[1]]).normalize('NFC');
      }else if((m=take(/\\([ &%#_$])/y))){
        html+=escapeText(m[1]);
      }else if((m=take(/[^\\${}\n]+|\n/y))){
        html+=escapeText(m[0]);
      }else throw Error('Unsupported markup at '+pos+': '+s.slice(pos,pos+60));
    }
    if(list||group)throw Error('Unclosed list or text group');
    return html;
  }
  return fragment();
}

const formulas=[],seen=new Map();
// Only change mathematical tokens. In particular, a two-argument kernel K(x,dy)
// cannot be treated as a marginal CDF. Keep the kernel factorization as written.
function courseMath(input){
 let s=input.replace(/\\mathbf\s*(?:\{1\}|1)(?!\d)/g,'\\ind');
 if(/\\int(?![a-zA-Z])/.test(s)){
  s=s.replace(/\\Law\(Y\)\(dy\)/g,'dP_Y(y)');
  s=s.replace(/(\\,)?(\\(?:mu|nu|lambda)(?:_[12nXY])?)\(d([a-z])\)/g,'\\,d$2($3)');
 }
 return s;
}
// The archive keeps the book's source syntax. Only distribution differentials
// are converted here, including stand-alone symbols in the exercise text.
function bookMath(s){
 return s.replace(/(\\,)?([FG](?:_n)?)\(d([a-z])\)/g,(m,space,F,x,i,t)=>{
  const left=t.slice(0,i);
  const gap=space||(/(?:[)\]}]|[a-z0-9])\s*$/.test(left)?'\\,':'');
  return gap+'d'+F+'('+x+')'
 });
}
function token(expr,display=false){
  const tex=keepCondition(courseMath(expr.trim())), key=(display?'d':'i')+tex;
  if(!seen.has(key)){
    katex.renderToString(tex,{displayMode:display,throwOnError:true,trust:false,strict:'error',macros:{...macros}});
    seen.set(key,formulas.length);formulas.push([tex,+display]);
  }
  return '⟪'+seen.get(key)+'⟫';
}
function theory(input){
 return input.replace(/\$\$([\s\S]*?)\$\$|\$([^$\n]+)\$/g,(_,a,b)=>a?'<div class="formula">'+token(a,true)+'</div>':token(b));
}
module.exports={convert,theory,formulas,macros,bookMath,courseMath};
