// Server-side integration for a standalone Google Apps Script project (V8).
// No tokens, client numbers, or call records belong in GitHub.
const T2Team = (() => {
  const HANDLER = 't2TeamSync';
  const PAGE = 100, MAX_PAGES = 50, OVERLAP = 15 * 60000, HOUR = 3600000;
  const normalize = value => {
    const n = String(value ?? '').replace(/[+\s()-]/g, '');
    return /^8\d{10}$/.test(n) ? '7' + n.slice(1) : /^7\d{10}$/.test(n) ? n : '';
  };
  const idFor = number => 200000000000000 + Number(number);
  const iso = n => new Date(n).toISOString();
  const irkutsk = n => iso(n + 8 * HOUR).slice(0,16);

  function records(rows, target, from, to, kind, mode="mcn", employees=new Set()) {
    if (!Array.isArray(rows)) throw Error('Unexpected T2 call response');
    return rows.flatMap(row => {
      const phone = normalize(row.callerNumber);
      const at = Date.parse(kind === 'missing' ? row.startDate : row.date);
      if (!phone || phone === target || employees.has(phone) || normalize(row.destinationNumber) !== target ||
          !Number.isFinite(at) || at < from || at > to) return [];
      // A direct mobile call is SINGLE_CHANNEL, not a forwarded MCN call.
      if (kind === "missing" && mode !== "mcn") return [];
      if (kind !== "missing" && row.callType !== (mode === "mobile" ? "SINGLE_CHANNEL" : "MULTI_CHANNEL")) return [];
      if (kind !== 'missing' && typeof row.callStatus !== 'string') return [];
      const status = kind === 'missing' ? 'Пропущен' :
        /^(ANSWERED_|CANCELLED_BY_PICKUP$)/.test(row.callStatus) ? 'Принят' :
        /^(NOT_ANSWERED_|CANCELLED_BY_CALLER$|DENIED_|DESTINATION_BUSY$|CANCELLED_BY_MCN$)/.test(row.callStatus) ? 'Пропущен' : '';
      if (!status) return [];
      return [{phone, at, status, mode}];
    });
  }

  function selectCalls(calls) {
    // Combine duplicate call legs and missed/record-list overlap. Prefer a real answer
    // over an unanswered leg for the same caller; one new lead per phone.
    const byPhone = new Map();
    for (const call of calls) {
      const old = byPhone.get(call.phone);
      if (!old || (call.mode !== old.mode ? call.at < old.at :
          (call.status === 'Принят' && old.status !== 'Принят') ||
          (call.status === old.status && call.at < old.at))) byPhone.set(call.phone, call);
    }
    return [...byPhone.values()];
  }

  function existing(batch) {
    if (!batch || batch.v !== 56 || batch.scope !== 'leads60' ||
        !batch.items || Array.isArray(batch.items) || typeof batch.items !== 'object' ||
        !Array.isArray(batch.live?.leads)) throw Error('TEAM full lead snapshot not confirmed');
    const phones = new Set(), keys = new Set();
    function add(row) {
      const n = normalize(row?.contact);
      if (n) phones.add(n);
    }
    for (const [key, row] of Object.entries(batch.items)) {
      if (!key.startsWith('lead:')) continue;
      keys.add(key); // Tombstones reserve the ID too: never recreate a deleted lead.
      if (row?.value) add(row.value);
    }
    for (const row of batch.live.leads) add(row?.fields);
    return {phones, keys};
  }

  function plan(calls, batch, config, now) {
    const {phones,keys} = existing(batch);
    return selectCalls(calls).flatMap(call => {
      const id = idFor(call.phone), key = 'lead:' + id;
      if (phones.has(call.phone) || keys.has(key)) return [];
      const action = call.status === 'Пропущен' ? 'Перезвонить клиенту' : 'Уточнить потребность клиента';
      const value = {
        id, name:'Входящий звонок', contact:'+'+call.phone, city:'Уточнить',
        project:'', kind:'Клиент', owner:call.mode==='mobile'?config.mobileOwner:config.owner,
        source:call.mode==='mobile'?'Телефон · мобильный Аюны':'Телефон · 650099',
        stage:'Новый', action, deadline:irkutsk(now+15*60000), created:iso(call.at),
        history:[{at:iso(call.at),text:'АТС T2 · МаклерХАБ · '+(call.mode==='mobile'?'Прямой мобильный':'650099')+' · '+call.status}]
      };
      return [{key,base:0,value}];
    });
  }

  function requestJson(url, options, label) {
    let r;
    try { r = UrlFetchApp.fetch(url,{...options,muteHttpExceptions:true}); }
    catch (_) { throw Error(label+' connection failed'); }
    const code = r.getResponseCode();
    if (code < 200 || code >= 300) return {code};
    try { return {code,data:JSON.parse(r.getContentText())}; }
    catch (_) { throw Error(label+' returned invalid JSON'); }
  }

  function props() { return PropertiesService.getScriptProperties(); }
  function config(p) {
    const v = p.getProperties();
    const target = normalize(v.T2_MCN);
    if (!target || !target.endsWith('650099')) throw Error('Set T2_MCN to the full confirmed 650099 number');
    if (!v.T2_ACCESS_TOKEN || !v.T2_REFRESH_TOKEN) throw Error('Set both T2 tokens in Script Properties');
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec(?:\?[^#\s]*)?$/.test(v.TEAM_SYNC_URL||'') ||
        !/[?&]k=[^&]+/.test(v.TEAM_SYNC_URL||'')) throw Error('Set TEAM_SYNC_URL to the existing authorized TEAM endpoint');
    if (!/^[a-z0-9_-]{1,30}$/i.test(v.TEAM_OWNER||'')) throw Error('Set TEAM_OWNER to the responsible employee ID');
    const mobile=normalize(v.T2_MOBILE);
    if (v.T2_MOBILE && (!mobile || mobile===target)) throw Error('Set T2_MOBILE to a distinct confirmed number');
    if (mobile && !/^[a-z0-9_-]{1,30}$/i.test(v.T2_MOBILE_OWNER||'')) throw Error('Set T2_MOBILE_OWNER to the responsible employee ID');
    return {target,mobile,owner:v.TEAM_OWNER,mobileOwner:v.T2_MOBILE_OWNER,teamUrl:v.TEAM_SYNC_URL};
  }
  function t2Request(p,path,args,token) {
    const url=p.getProperty('T2_YANDEX_URL'), key=p.getProperty('T2_YANDEX_KEY');
    if (!/^https:\/\/functions\.yandexcloud\.net\/[a-z0-9]+$/.test(url||'') || !key)
      throw Error('Set T2_YANDEX_URL and T2_YANDEX_KEY');
    const r=requestJson(url,{method:'post',contentType:'application/json',
      headers:{Authorization:'Api-Key '+key},payload:JSON.stringify({path,args,token}),
      followRedirects:false},'Yandex T2');
    if(r.code!==200||!Number.isInteger(r.data?.upstream)) throw Error('Yandex T2 failed (HTTP '+r.code+')');
    return {code:r.data.upstream,data:r.data.data};
  }
  function t2Client(p) {
    let refreshed=false;
    function get(path,args) {
      const call=()=>t2Request(p,path,args,p.getProperty('T2_ACCESS_TOKEN'));
      let r=call();
      if (r.code===403 && !refreshed) {
        refreshed=true;
        const token=t2Request(p,'/authorization/refresh/token',{},p.getProperty('T2_REFRESH_TOKEN'));
        if (token.code!==200 || !token.data?.accessToken || !token.data?.refreshToken)
          throw Error('T2 token refresh failed (HTTP '+token.code+')');
        p.setProperties({T2_ACCESS_TOKEN:token.data.accessToken,T2_REFRESH_TOKEN:token.data.refreshToken});
        r=call();
      }
      if (r.code!==200) throw Error('T2 API failed (HTTP '+r.code+')');
      return r.data;
    }
    return get;
  }
  function pages(get,path,args) {
    const out=[];
    for (let page=0;page<MAX_PAGES;page++) {
      const response=get(path,{...args,page,size:PAGE});
      const rows=Array.isArray(response)?response:response?.content;
      if (!Array.isArray(rows)) throw Error('Unexpected T2 page format');
      out.push(...rows);
      if (rows.length<PAGE || (!Array.isArray(response)&&response.last===true)) return out;
    }
    throw Error('T2 page limit reached; no cursor advanced');
  }
  function teamClient(cfg) {
    return body => {
      const endpoint=cfg.teamUrl+(cfg.teamUrl.includes('?')?'&':'?')+'mh56=sync';
      const r=requestJson(endpoint,{method:'post',contentType:'text/plain',payload:JSON.stringify({...body,scope:'leads60'})},'TEAM');
      if (r.code!==200 || r.data?.v!==56 || r.data.error || r.data.err || r.data.ok===false)
        throw Error('TEAM sync not confirmed (HTTP '+r.code+')');
      return r.data;
    };
  }
  function sync(dryRun) {
    const lock=LockService.getScriptLock();
    if (!lock.tryLock(1000)) return {busy:true};
    try {
      const p=props(), cfg=config(p), now=Date.now();
      const cursor=Number(p.getProperty('T2_CURSOR')||now);
      if (!Number.isFinite(cursor)||cursor>now||cursor<=0) throw Error('Invalid cursor');
      const from=cursor-OVERLAP, to=Math.min(now,cursor+HOUR);
      const get=t2Client(p), team=teamClient(cfg);
      const args={start:iso(from),end:iso(to)};
      // call-records/info with is_recorded=false requests all call records, not audio.
      const completed=pages(get,'/call-records/info',{...args,is_recorded:false,sort:'date,ASC'});
      const missing=pages(get,'/statistics/missing',{...args,mcn_numbers:cfg.target,sort:'startDate'});
      const employeeRows=get('/employees',{});
      if (!Array.isArray(employeeRows)) throw Error('Unexpected T2 employee response');
      const employees=new Set(employeeRows.map(row=>normalize(row.fullNumber)).filter(Boolean));
      employees.add(cfg.target);if(cfg.mobile)employees.add(cfg.mobile);
      const calls=[...records(completed,cfg.target,from,to,'records','mcn',employees),
        ...records(missing,cfg.target,from,to,'missing','mcn',employees),
        ...(cfg.mobile?records(completed,cfg.mobile,from,to,'records','mobile',employees):[])];
      const batch=team({op:'list',since:0,withLeads:true,known:null});
      const writes=plan(calls,batch,cfg,now);
      if (!dryRun) {
        for (const change of writes) {
          // Re-read before creation to reduce races with a manager creating a lead.
          const snapshot=team({op:'list',since:0,withLeads:true,known:null});
          const state=existing(snapshot);
          if (state.keys.has(change.key)||state.phones.has(normalize(change.value.contact))) continue;
          const result=team({op:'put',...change});
          if (!Number.isSafeInteger(result.rev)||result.rev<=0||result.conflict)
            throw Error('TEAM write not confirmed');
          const confirmed=team({op:'list',since:0,withLeads:true,known:null});
          if (!existing(confirmed).keys.has(change.key)) throw Error('TEAM read-back not confirmed');
        }
        p.setProperty('T2_CURSOR',String(to));
      }
      // Never log numbers, names, tokens, call contents, or API payloads.
      const summary={dryRun,matchedCalls:calls.length,mcnCalls:calls.filter(x=>x.mode==='mcn').length,
        mobileCalls:calls.filter(x=>x.mode==='mobile').length,newLeadCandidates:writes.length,through:iso(to)};
      console.log(JSON.stringify(summary));return summary;
    } finally { lock.releaseLock(); }
  }
  function start() {
    const p=props();config(p);
    // Validate both endpoints before enabling the timer; no CRM writes.
    const result=sync(true);
    if (result.busy) throw Error('Sync busy; retry later');
    if (!p.getProperty('T2_CURSOR')) p.setProperty('T2_CURSOR',String(Date.now()));
    stop();
    ScriptApp.newTrigger(HANDLER).timeBased().everyMinutes(5).create();
  }
  function stop() {
    for (const trigger of ScriptApp.getProjectTriggers())
      if (trigger.getHandlerFunction()===HANDLER) ScriptApp.deleteTrigger(trigger);
  }
  return {normalize,idFor,records,selectCalls,existing,plan,pages,sync,start,stop};
})();
function t2TeamPreview(){ return T2Team.sync(true); }
function t2TeamStart(){ return T2Team.start(); }
function t2TeamSync(){ return T2Team.sync(false); }
function t2TeamStop(){ return T2Team.stop(); }
