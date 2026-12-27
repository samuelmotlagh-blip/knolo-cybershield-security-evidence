import {test} from 'node:test';
import assert from 'node:assert/strict';
import {decide} from './policy.mjs';
const base={policy:'SEC-017-v2',classification:'synthetic',ownerAuthorized:true,digestMatches:true,author:'fixture-author',reviewer:'fixture-reviewer'};
for(const policy of ['SEC-017-v1','SEC-017-v2',undefined])
for(const classification of ['synthetic','private',undefined])
for(const ownerAuthorized of [true,false,undefined])
for(const digestMatches of [true,false,undefined])
for(const reviewer of ['fixture-reviewer','fixture-author',undefined]) {
  const x={...base,policy,classification,ownerAuthorized,digestMatches,reviewer};
  const expected=policy==='SEC-017-v2'&&classification==='synthetic'&&ownerAuthorized===true&&digestMatches===true&&reviewer==='fixture-reviewer'?'ALLOW':'HOLD';
  test(JSON.stringify(x),()=>assert.equal(decide(x).decision,expected));
}
for(const x of [null,undefined,{},[],false,42]) test('malformed '+String(x),()=>assert.equal(decide(x).decision,'HOLD'));
test('reason is explicit',()=>assert.ok(decide({...base,digestMatches:false}).reasons.includes('digest not verified')));
