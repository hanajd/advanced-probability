'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8'),html=read('index.html');
const source=html.split("const DB=")[1].split(';\n')[0],db=JSON.parse(source);
const list=Object.values(db.pages),counts={};
for(const p of list){
 counts[p.tab]=(counts[p.tab]||0)+1;
 for(const str of [...p.name,...(p.parts||[]).flat(),...(p.body||[])]){
  assert(str.trim()&&!/@[0-9]+@|<script\b|\s(?:onclick|onload)=/i.test(str),p.id);
  for(const m of str.matchAll(/⟪(\d+)⟫/g))assert(db.formulas[m[1]],p.id);
 }
 for(const next of p.see)assert(Object.hasOwn(db.pages,next),p.id+' links to '+next);
}
const tex=s=>(s.match(/\$[^$]+\$|\\\[[\s\S]*?\\\]/g)||[]).map(s=>s.trim());
const en=JSON.parse(read('content/library.json')),cn=JSON.parse(read('content/library.zh.json'));
for(let i=0;i<en.length;i++){
 assert.equal(en[i].id,cn[i].id);
 for(const f of ['title','problem','answer']){
  // Inline math changes position with word order. Preserve multiplicity, and verify display order separately.
  const a=tex(en[i][f]),b=tex(cn[i][f]),display=s=>s.startsWith('\\[');
  assert.deepEqual(a.filter(display),b.filter(display),en[i].id+' / '+f);
  assert.deepEqual(a.sort(),b.sort(),en[i].id+' / '+f);
  assert.equal((en[i][f].match(/\\item\b/g)||[]).length,(cn[i][f].match(/\\item\b/g)||[]).length);
 }
}
for(const key of ['review','recall']){
 const a=read('content/'+key+'.txt'),b=read('content/'+key+'.zh.txt');
 const pieces=s=>s.match(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g);
 assert.deepEqual(pieces(a),pieces(b),key);
}
for(const d of ['src','content'])for(const n of fs.readdirSync(d)){
 const s=read(d+'/'+n);
 assert(!/\/Users\/|file:\/\/|localhost|\/private\/|\/var\/folders\/|\.pdf\b|gh[pousr]_[a-z0-9]{25}/i.test(s),n);
}
const frame=html.replace(/<script>[\s\S]*?<\/script>/g,'');
assert(!/<(?:script|img|iframe)\b[^>]*\bsrc\s*=|url\(fonts\/|<link[^>]+stylesheet/i.test(frame));
assert.equal(db.modeRows.length,4);
assert.deepEqual(counts,{cards:18,sprint:7,quick:10,homework:12,guide:12,bank:156});
console.log('Validated both languages, formulas, subparts, cross-links and offline assets.',counts);

