// Original synthetic demonstration; no production policies or live systems.
export const policies = Object.freeze([
  {id:'SEC-017-v1',status:'retired',version:1,rule:'Allow export with a reviewer alone.'},
  {id:'SEC-017-v2',status:'active',version:2,rule:'Allow synthetic export only with independent review, a matching digest, and explicit owner authorization.'}
]);
export function decide(x) {
  const reasons=[];
  if (!x || typeof x !== 'object') return {decision:'HOLD',reasons:['missing evidence']};
  if (x.policy !== 'SEC-017-v2') reasons.push('active policy not established');
  if (x.classification !== 'synthetic') reasons.push('non-synthetic or unknown classification');
  if (x.ownerAuthorized !== true) reasons.push('owner authorization missing');
  if (x.digestMatches !== true) reasons.push('digest not verified');
  if (typeof x.author !== 'string' || !x.author.trim() || typeof x.reviewer !== 'string' || !x.reviewer.trim() || x.author.trim() === x.reviewer.trim()) reasons.push('independent reviewer missing');
  return {decision:reasons.length ? 'HOLD' : 'ALLOW',reasons};
}
