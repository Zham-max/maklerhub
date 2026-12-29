// TEAM shared drafts, button sets and manual leads. The MAX credential stays in this tab.
window.createTeamShared56=function(api,request){
 const drafts="mh_max_drafts34",leads="mh43_manual",pins="mh_max_pinned_buttons_v1",ledger="mh56_sync_v1";
 const account=()=>window.team58?.user||sessionStorage.getItem("mh41_pair")||"";
 const boardMode=()=>Boolean(api&&!account());
 const pair=()=>account()||(api?"board":"");
 const read=(key,fallback)=>JSON.parse(localStorage.getItem(key)??"null")??fallback;
 const book=()=>read(ledger,{});
 const write=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
 const emit=key=>window.dispatchEvent(new CustomEvent("mh56-data",{detail:key}));
 let timer,running=false,again=false,since=0,message="Лиды · подключение к общей базе…",conflict=null;
 function paint(){
   document.querySelectorAll("[data-shared56]").forEach(node=>{
     node.textContent=message;
     if(conflict){
       const b=document.createElement("button");b.textContent="Выбрать версию";b.onclick=resolve;node.append(" ",b)
     }
   })
 }
 function status(msg){message=msg;paint()}
 async function rpc(body){
   const code=pair();if(!api||!code)throw Error("auth");
   const u=new URL(api);
   if(code!=="board")u.search="";
   u.searchParams.set("mh56","sync");
   const r=await request(u.href,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(code==="board"?{...body,scope:"leads60"}:{...body,pair:code}),credentials:"omit",referrerPolicy:"no-referrer"},90000);
   if(code!==pair())throw Error("auth");
   if(code==="board"&&(r?.error==="auth"||r?.err==="key"))throw Error("upgrade60");
   if(r?.v!==56)throw Error(r?.error||"install");
   if(code==="board"&&body.op==="list"&&r.scope!=="leads60")throw Error("upgrade60");
   return r
 }
 function local(){
   const rows={};
   for(const x of read(leads,[]))if(!x.serverKey&&!x.demo)rows["lead:"+x.id]=x;
   if(boardMode())return rows;
   const data=read(drafts,{drafts:[],sets:[]});
   for(const x of data.drafts)rows["draft:"+x.id]=x;
   for(const x of data.sets)rows["set:"+setId(x)]=x;
   if(localStorage.getItem(pins)!==null)rows.pins=read(pins,[]);
   return rows
 }
 // Legacy button sets have no ID. Give identical templates the same stable key.
 function setId(x){
   if(x.id)return x.id;
   let a=5381,b=7;
   for(const c of JSON.stringify([x.name,x.buttons])){a=Math.imul(a,33)^c.charCodeAt(0);b=Math.imul(b,31)+c.charCodeAt(0)|0}
   return (a>>>0).toString(36)+"-"+(b>>>0).toString(36)
 }
 function replace(key,row){
   const value=row.value,meta=book();
   if(key==="pins")write(pins,value||[]);
   else if(key.startsWith("lead:")){
     const rows=read(leads,[]).filter(x=>"lead:"+x.id!==key);
     if(value)rows.unshift(value);
     write(leads,rows)
   }else{
     const d=read(drafts,{drafts:[],sets:[]}),field=key.startsWith("draft:")?"drafts":"sets";
     d[field]=d[field].filter(x=>(field==="drafts"?"draft:"+x.id:"set:"+setId(x))!==key);
     if(value)d[field].unshift(value);
     write(drafts,d)
   }
   meta[key]={rev:row.rev,tag:row.tag,cache:row.tag||row.value===null?"":"none"};
   write(ledger,meta);emit(key)
 }
 function mark(key,media=false,remove=false){
   try{
     const meta=book(),entry=meta[key]||{};
     meta[key]={...entry,pending:crypto.randomUUID(),remove,media:media||entry.media||false};
     write(ledger,meta);schedule(1400)
   }catch{status("Не хватает места для очереди синхронизации")}
 }
 function files(mode,id,value){
   return new Promise((ok,no)=>{
     const req=indexedDB.open("mhMaxMedia34",1);
     req.onupgradeneeded=()=>req.result.createObjectStore("files");
     req.onerror=()=>no(req.error);
     req.onsuccess=()=>{
       const db=req.result,tx=db.transaction("files",mode==="get"?"readonly":"readwrite"),s=tx.objectStore("files");
       const r=mode==="get"?s.get(id):s.put(value,id);
       tx.oncomplete=()=>{db.close();ok(r.result)};tx.onabort=()=>{db.close();no(tx.error)}
     }
   })
 }
 async function encode(id){
   const value=await files("get",id),all=Array.isArray(value)?value:value?[value]:[];
   return Promise.all(all.map(f=>new Promise((ok,no)=>{
     const r=new FileReader();r.onerror=()=>no(r.error);
     r.onload=()=>ok({name:f.name||"file",type:f.type,at:f.lastModified,data:r.result.split(",")[1]});
     r.readAsDataURL(f)
   })))
 }
 const downloads=new Map();
 async function loadFiles(id,fallback){
   const key="draft:"+id,m=book()[key];
   if(!m||m.media)return fallback();
   if(!m.tag)return m.cache==="none"?[]:fallback();
   if(m.cache===m.tag){const v=await fallback();if(v&&(!Array.isArray(v)||v.length))return v}
   if(!downloads.has(m.tag))downloads.set(m.tag,(async()=>{
     const r=await rpc({op:"get",key,tag:m.tag});
     const list=r.files.map(x=>new File([Uint8Array.from(atob(x.data),c=>c.charCodeAt(0))],x.name,{type:x.type,lastModified:x.at}));
     const current=book()[key];
     if(current?.tag!==m.tag||current.media)throw Error("stale");
     await files("put",id,list);
     const meta=book();if(meta[key]?.tag===m.tag&&!meta[key].media){meta[key].cache=m.tag;write(ledger,meta)}
     return list
   })().finally(()=>downloads.delete(m.tag)));
   return downloads.get(m.tag)
 }
 function resolve(){
   if(!conflict)return;
   const {key,row}=conflict;
   const meta=book();
   if(document.querySelector("#editor49[open],#leadEditor[open]"))return alert("Закройте редактор перед выбором версии.");
   const label=x=>x===null||x===undefined?"удалено":key==="pins"?x.map(b=>b.text).join(", "):JSON.stringify(x).slice(0,480);
   const answer=prompt("Две версии одной записи. Введите 1, чтобы оставить локальную, или 2 для общей. Отмена сохранит обе без замены.\n1. "+label(local()[key])+"\n2. "+label(row.value));
   if(answer==="2")replace(key,row);
   else if(answer==="1"){meta[key]={...meta[key],rev:row.rev};write(ledger,meta);mark(key)}
   else return;
   conflict=null;since=0;schedule(0)
 }
 let capable=false,retryAt=0,lastPoll=0,localTimer;
 // The lead board normally drives both checks. A slower independent timer covers hidden editors.
 async function poll(known,fallback){
   const code=pair();
   if(!code||!api||running||Date.now()<retryAt)return code==="board"?null:fallback();
   const requested=since;
   let batch;
   try{batch=await rpc({op:"list",since:requested,withLeads:true,known})}
   catch(e){
     if(code==="board"){
       if(e.message==="upgrade60")retryAt=Date.now()+40000;
       status(e.message==="upgrade60"?"Ожидаем обновления сервера лидов":"Общая база · повторяем подключение");
       return null
     }
     retryAt=Date.now()+60000;return fallback()
   }
   if(code!==pair())return;
   if(batch.api!==57)retryAt=Date.now()+300000;
   else lastPoll=Date.now();
   if(!running&&requested===since)sync(batch);
   return batch.live||(code==="board"?null:fallback())
 }
 function schedule(wait=0){
   clearTimeout(localTimer);
   localTimer=setTimeout(()=>{if(Date.now()-lastPoll<4000&&!Object.values(book()).some(x=>x.pending))return;sync()},wait)
 }
 async function sync(incoming){
   if(running){again=true;return}
   if(!pair()||!api){status(window.teamNeedsWorkspace?"Лиды · общая база недоступна":"Лиды · ожидаем связь с сервером TEAM");return}
   if(document.hidden)return;
   if(!navigator.onLine){status("Без сети · изменения на устройстве");return}
   running=true;again=false;
   try{
     clearTimeout(timer);
     const mode=pair(),batch=incoming||await rpc({op:"list",since});
     if(mode!==pair()){again=true;return}
     capable=batch.api===57;
     const rows=local(),meta=book();
     let deferred=false;conflict=null;
     const blocked=new Set();
     for(const [key,row] of Object.entries(batch.items)){
       if(mode==="board"&&!key.startsWith("lead:"))continue;
       const entry=meta[key],x=rows[key];
       if(entry?.rev===row.rev)continue;
       if(document.querySelector(key.startsWith("lead:")?"#leadEditor[open]":"#editor49[open]")){
         blocked.add(key);deferred=true;continue
       }
       if(entry?.pending||(!entry&&x!==undefined)){
         if(JSON.stringify(x??null)!==JSON.stringify(row.value)||entry?.media||(!entry&&key.startsWith("draft:"))){
           blocked.add(key);conflict=conflict||{key,row};continue
         }
       }
       replace(key,row)
     }
     if(!deferred&&!conflict)since=batch.rev;
     const changes=local(),snapshot=book();
     const keys=[...new Set([...Object.keys(changes),...Object.keys(snapshot)])].filter(k=>{
       if(blocked.has(k)||boardMode()&&!k.startsWith("lead:"))return false;
       if(snapshot[k])return !!snapshot[k].pending;
       const v=changes[k];return v&&!v.sent49&&!v.plan49
     });
     let group=[],sent=0,volume=0;
     async function flush(){
       const ready=group.filter(b=>book()[b.key]?.pending===snapshot[b.key]?.pending);
       group=[];volume=0;
       if(!ready.length)return;
       if(mode!==pair())throw Error("auth");
       status("Общая база · сохраняю "+(sent+ready.length)+" из "+keys.length);
       const results=ready.length===1?[await rpc({...ready[0],op:"put"})]:(await rpc({op:"putMany",changes:ready})).results;
       if(results?.length!==ready.length)throw Error("batch");
       const now=book();
       ready.forEach((body,i)=>{
         const key=body.key,m=snapshot[key]||{},newer=now[key]?.pending!==m.pending,result=results[i];
         now[key]={...(newer?now[key]:{}),rev:result.rev,tag:result.tag,cache:body.files?result.tag:m.cache};
         if(newer)again=true;
       });
       write(ledger,now);sent+=ready.length
     }
     for(const key of keys){
       const m=snapshot[key]||{},value=m.remove?null:changes[key];
       if(value===undefined)continue;
       const body={key,base:m.rev||0,value};
       if(value&&key.startsWith("draft:")&&(!m.rev||m.media))body.files=await encode(value.id);
       const size=JSON.stringify(value).length+(body.files||[]).reduce((sum,f)=>sum+f.data.length,0);
       if(group.length&&volume+size>2500000)await flush();
       group.push(body);volume+=size;
       if(!capable||group.length>=40||volume>2500000)await flush()
     }
     await flush();
     status(conflict?"Общая база · есть две версии":deferred?"Общая база · обновление после закрытия редактора":again?"Общая база · сохраняю…":boardMode()?"Ручные лиды · синхронизировано":"Общая база · синхронизировано")
   }catch(e){
     since=0;
     const msgs={max_config:"Проверьте подключение бота на сервере TEAM",upgrade60:"Лиды · ожидаем обновления сервера TEAM",auth:"Проверьте подключение MAX",install:"Для общей базы обновите Apps Script до 5.7",conflict:"Получаю новые изменения…",full:"Общая база заполнена",size:"Слишком большое вложение"};
     status((msgs[e.message]||"Нет связи с общей базой")+" · локальная копия сохранена")
   }finally{running=false;timer=setTimeout(()=>sync(),again?1200:capable?45000:30000)}
 }
 window.addEventListener("mh-max-connected",()=>{since=0;retryAt=0;schedule(1400)});
 window.addEventListener("mh-max-disconnected",()=>{since=0;conflict=null;schedule()});
 window.addEventListener("online",()=>schedule(1400));
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)schedule(1400)});
 window.addEventListener("storage",e=>{if([leads,drafts,pins].includes(e.key))emit(e.key===leads?"lead:":"draft:")});
 schedule(1400);
 async function leadCall(method,secret,...args){
   if(!boardMode())throw Error("session");
   const response=await rpc({op:"live",method,args});
   return response.result
 }
 return {mark,setId,loadFiles,paint,schedule,poll,boardMode,leadCall}
};
