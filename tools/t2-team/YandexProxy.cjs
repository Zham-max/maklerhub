// Private Yandex Cloud Function. Grant invocation to one scoped service account.
// Never log requests or upstream responses; the caller stores T2 token state.
const API = 'https://ats2.t2.ru/crm/openapi';
const rules = {
  '/employees': {method:'GET', keys:[], fields:['fullNumber']},
  '/call-records/info': {method:'GET', keys:['start','end','is_recorded','sort','page','size'], fields:['callerNumber','destinationNumber','date','callType','callStatus']},
  '/statistics/missing': {method:'GET', keys:['start','end','mcn_numbers','sort','page','size'], fields:['callerNumber','destinationNumber','startDate']},
  '/authorization/refresh/token': {method:'PUT', keys:[], fields:['accessToken','refreshToken']}
};
const reply = (code, body) => ({statusCode:code,headers:{'Content-Type':'application/json','Cache-Control':'no-store'},body:JSON.stringify(body)});
function select(row, fields) {
  if (!row || typeof row !== 'object' || Array.isArray(row)) throw Error('invalid row');
  return Object.fromEntries(fields.filter(k=>Object.hasOwn(row,k)).map(k=>[k,row[k]]));
}
function sanitize(data, rule) {
  if (Array.isArray(data)) return data.map(r=>select(r,rule.fields));
  if (Array.isArray(data?.content)) return {content:data.content.map(r=>select(r,rule.fields)),last:data.last===true};
  if (rule.method==='PUT') return select(data,rule.fields);
  throw Error('invalid data');
}
module.exports.handler = async event => {
  try {
    if (event.httpMethod !== 'POST' || typeof event.body !== 'string' || event.body.length > 16384 || event.isBase64Encoded) return reply(400,{error:'invalid request'});
    const body=JSON.parse(event.body);
    const rule=Object.hasOwn(rules,body.path)?rules[body.path]:null;
    if (!rule || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(body.token||'') || body.token.length>4096) return reply(400,{error:'invalid request'});
    const args=body.args||{};
    if (Object.keys(args).some(k=>!rule.keys.includes(k)) || Object.values(args).some(v=>!['string','number','boolean'].includes(typeof v)||String(v).length>100)) return reply(400,{error:'invalid parameters'});
    const url=new URL(API+body.path);
    for(const [k,v] of Object.entries(args)) url.searchParams.set(k,String(v));
    const r=await fetch(url,{method:rule.method,headers:{Authorization:body.token,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(12000)});
    if(!r.ok){await r.body?.cancel();return reply(200,{upstream:r.status});}
    const data=sanitize(await r.json(),rule);
    return reply(200,{upstream:r.status,data});
  } catch (_) {return reply(502,{error:'upstream request failed'});}
};
