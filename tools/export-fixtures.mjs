// Read-only exporter for trusted repository fixture syntax. No eval or browser execution.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const hash=s=>createHash('sha256').update(s).digest('hex');
export function exportFixtures(html,manifestSource){
 const extract=(re)=>{const m=html.match(re);assert(m,'Missing fixture declaration');return m[1]};
 const dialogues=JSON.parse(extract(/const dialogues=(\[\[\[.*?\]\]\]);/s));
 const explicit=JSON.parse(extract(/const demoGrammarBySentence=(\{.*?\});\nfunction grammarColour/s));
 const legacy=JSON.parse(extract(/const grammarSamples=(\[.*?\]);\s*const demoGrammarBySentence/s).replace(/([{,]\s*)(phrase|name|use|rule|why|examples|bad|good)\s*:/g,'$1"$2":'));
 const parts=JSON.parse(extract(/const grammarParts=(\{.*?\});/s));
 const marks=JSON.parse(extract(/const grammarExampleMarks=(\[.*?\]);/s));
 const manifest=JSON.parse(manifestSource.slice(manifestSource.indexOf('=')+1).trim().replace(/;$/,''));
 assert.equal(legacy.length,marks.length);
 const turns=dialogues.flatMap((block,i)=>block.map(([text,speaker],j)=>{
  const speech=manifest[i+'-'+j];assert(speech);assert.equal(speech.text,text);assert.equal(speech.speaker,speaker);assert(speech.marks.length);
  const occupied=new Set(), grammar=[];
  const words=[...text.matchAll(/\S+/g)];
  for(const g of explicit[text]||legacy){
   const start=text.toLowerCase().indexOf(g.phrase.toLowerCase());if(start<0)continue;
   const end=start+g.phrase.length;
   const hits=words.filter(w=>w.index<end&&w.index+w[0].length>start);
   if(!hits.length||hits.some(w=>occupied.has(w.index)))continue;
   hits.forEach(w=>occupied.add(w.index));
   grammar.push({...g,parts:g.parts||parts[g.phrase]||[[g.phrase,'plain']],exampleMarks:g.exampleMarks||marks[legacy.indexOf(g)]||[],start_utf16:start,end_utf16:end,exact_text:text.slice(start,end)});
  }
  return {id:'seed-'+i+'-'+j,block:i,ordinal:j,text,speaker,text_sha256:hash(text),grammar,speech};
 }));
 assert.equal(turns.length,Object.keys(manifest).length);
 return {schema_version:'fixture-0.1',source_sha256:hash(html),manifest_sha256:hash(manifestSource),turns,legacy_catalog:{samples:legacy,parts,marks},explicit_catalog:explicit};
}
if(process.argv[1]&&process.argv[1].endsWith('export-fixtures.mjs')){
 const result=exportFixtures(fs.readFileSync('index.html','utf8'),fs.readFileSync('elevenlabs-pilot.js','utf8'));
 assert.deepEqual(JSON.parse(JSON.stringify(result)),result);
 assert.equal(result.turns.length,84);
 for(const t of result.turns){assert(t.grammar.length,'Missing grammar '+t.id);for(const g of t.grammar){assert.equal(t.text.slice(g.start_utf16,g.end_utf16),g.exact_text);for(const k of ['phrase','name','rule','use','why','examples','bad','good','parts','exampleMarks'])assert(Object.hasOwn(g,k),k);}}
 if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2));
 console.log(JSON.stringify({turns:result.turns.length,grammar:result.turns.reduce((n,t)=>n+t.grammar.length,0),legacySamples:result.legacy_catalog.samples.length}));
}
