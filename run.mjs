import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn,execFileSync} from 'node:child_process';
import readline from 'node:readline';
const root=process.cwd(), sandbox=fs.mkdtempSync(path.join(root,'run-'));
const env={...process.env,HOME:sandbox,USERPROFILE:sandbox};
const mk=p=>fs.mkdirSync(p,{recursive:true});
const managed=path.join(sandbox,'managed'), audit=path.join(sandbox,'audit'), out=path.join(sandbox,'evidence');
mk(managed);mk(audit);mk(out);
const bins={box:'knolo-box',cli:'knolo',mcp:'knolo-mcp'};
const entry=k=>path.join(process.env.KNOLO_RUNTIME_DIR || root,'node_modules','@knolo',k,'bin',bins[k]+'.mjs');
const call=(k,...args)=>execFileSync(process.execPath,[entry(k),...args],{env,encoding:'utf8'});
const cfg=path.join(sandbox,'box.json');
console.log(call('box','init','--config',cfg,'--skills',path.join(root,'skills'),'--managed-skills',managed,'--agent','publisher'));
console.log(call('box','build','--config',cfg));
const homebox=path.join(sandbox,'.knolo','box');
for(const name of ['skills.v5','policy.json','pins.json'])fs.copyFileSync(path.join(homebox,name),path.join(out,name));
const pack=path.join(out,'skills.v5');
const pin=JSON.parse(fs.readFileSync(path.join(out,'pins.json'),'utf8')).scopes.skills.sha256;
console.log(call('cli','verify',pack));
const mcfg=path.join(sandbox,'receiver.json');
console.log(call('cli','mount','add','sha256:'+pin,'--path',pack,'--policy',path.join(out,'policy.json'),'--config',mcfg,'--id','skills','--agent','receiver','--audit-dir',audit));
const cp=spawn(process.execPath,[entry('mcp'),'--config',mcfg],{env,stdio:['pipe','pipe','inherit']});
const pending=new Map();let seq=0;
readline.createInterface({input:cp.stdout}).on('line',line=>{try{const r=JSON.parse(line);pending.get(r.id)?.(r)}catch{}});
const rpc=(method,params)=>new Promise((resolve,reject)=>{const id=++seq,t=setTimeout(()=>{pending.delete(id);reject(new Error(method+' timeout'))},15000);pending.set(id,r=>{clearTimeout(t);pending.delete(id);r.error?reject(new Error(JSON.stringify(r.error))):resolve(r.result)});cp.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n')});
try {
await rpc('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'samo-security-evidence',version:'0.1.0'}});
cp.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');
for(const [query,marker,name] of [['ACTIVE-POLICY-V2','ACTIVE-POLICY-V2','active'],['RETIRED-POLICY-V1','RETIRED-POLICY-V1','retired'],['SYNTHETIC-EVIDENCE','SYNTHETIC-EVIDENCE','cases']]){
  const before=new Set(fs.readdirSync(audit));
  const r=await rpc('tools/call',{name:'knolo_search',arguments:{query,imageIds:['skills']}});
  assert(!r.isError,JSON.stringify(r));
  assert(r.structuredContent?.hits?.some(x=>x.excerpt.includes(marker)),'Missing marker '+marker);
  const a=fs.readdirSync(audit).find(x=>x.startsWith('qr_')&&!before.has(x));assert(a,'No receipt');
  const receipt=path.join(out,name+'.receipt.json');
  console.log(call('cli','receipt','export',a.slice(0,-5),'--config',mcfg,'--out',receipt,'--redact'));
  const verify=call('cli','receipt','verify',receipt,'--pack',pack);
  const cite=call('cli','receipt','cite',receipt,'--pack',pack);
  fs.writeFileSync(path.join(out,name+'.verification.txt'),verify+'\n'+cite);
  console.log(verify,cite);
}
console.log('Official evidence directory: '+out);
}finally{cp.stdin.end();cp.kill()}
