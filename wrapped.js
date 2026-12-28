// Yearly Wrapped local PoC: opt-in, counters only, no contents/IDs/IPs.
const KEY='d5-wrapped-v1';
export function recordWrapped(app,type,category='general'){
  if(localStorage.getItem('d5-wrapped-optin')!=='1') return false;
  const events=JSON.parse(localStorage.getItem(KEY)||'[]');
  events.push({ts:new Date().toISOString(),app,type,category,count:1});
  localStorage.setItem(KEY,JSON.stringify(events));
  return true;
}
export function wrappedSummary(){
  const events=JSON.parse(localStorage.getItem(KEY)||'[]');
  const byApp={}; for(const e of events) byApp[e.app]=(byApp[e.app]||0)+1;
  return {total:events.length,byApp};
}
