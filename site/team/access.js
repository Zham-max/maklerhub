// TEAM · общая рабочая область
window.openTeam58=async function(api,boot){
 if(!api)return boot(false);
 const endpoint=new URL(api);endpoint.search="?mh58=1";
 const args=new URLSearchParams(location.hash.slice(1)),raw=args.get("WebAppData");
 let invite=args.get("team")||"";
 const fromMax=raw&&new URLSearchParams(raw).get("start_param")==="team";

 const key="team59.workspace";
 let token="",stopped=false;
 async function call(data,signal){
   const response=await fetch(endpoint.href,{method:"POST",credentials:"omit",referrerPolicy:"no-referrer",headers:{"Content-Type":"text/plain"},body:JSON.stringify(data),signal:signal||AbortSignal.timeout(30000)});
   if(!response.ok)throw Error("connection");
   return response.json()
 }
 function device(mode,value){
   return new Promise((ok,no)=>{
     const req=indexedDB.open("mhTeamDevice59",1);
     req.onupgradeneeded=()=>req.result.createObjectStore("session");
     req.onerror=()=>no(req.error);
     req.onsuccess=()=>{
       const db=req.result,tx=db.transaction("session",mode==="read"?"readonly":"readwrite"),s=tx.objectStore("session");
       const r=mode==="read"?s.get(key):mode==="forget"?s.delete(key):s.put(value,key);
       tx.oncomplete=()=>{db.close();ok(r.result)};tx.onabort=()=>{db.close();no(tx.error)}
     }
   })
 }
 async function remember(value){
   const aes=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const bytes=await crypto.subtle.encrypt({name:"AES-GCM",iv},aes,new TextEncoder().encode(JSON.stringify(value)));
   await device("save",{aes,iv,bytes})
 }
 async function saved(){
   const tab=sessionStorage.getItem(key);
   const item=await device("read").catch(()=>null);
   if(!item)return tab||"";
   const value=new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:item.iv},item.aes,item.bytes));
   if(!value.startsWith("{"))return value;
   const cached=JSON.parse(value);
   if(!invite&&!fromMax&&(!tab||tab===cached.token))invite=cached.invite||"";
   return tab||cached.token
 }
 function local(){boot(false)}
 async function forget(){
   history.replaceState(null,"",location.pathname);
   sessionStorage.removeItem(key);sessionStorage.removeItem("mh41_pair");
   await device("forget").catch(()=>{});
   localStorage.setItem("team59.forget",String(Date.now()));location.reload()
 }
 function start(){
   if(invite||fromMax)history.replaceState(null,"",location.pathname);
   sessionStorage.removeItem("mh41_pair");
   window.team58={user:"team",async request(url,options={}){
     const u=new URL(url),q=u.searchParams;
     if(u.origin!==endpoint.origin||u.pathname!==endpoint.pathname)throw Error("TEAM endpoint");
     const op=q.has("mh56")?"sync":q.has("mh43")?"max":options.body?"write":"read";
     const r=await call({op,token,version:q.has("v"),data:options.body?JSON.parse(options.body):null},options.signal);
     if(r.auth58===false){if(!stopped){stopped=true;forget()}throw Error("Ссылка TEAM изменена")}
     return {json:async()=>r}
   }};
   window.addEventListener("storage",e=>{if(e.key==="team59.forget"){sessionStorage.removeItem(key);location.reload()}});
   window.addEventListener("pageshow",e=>{if(e.persisted)location.reload()});
   boot(true);
   const btn=document.createElement("button");btn.id="forget59";btn.type="button";btn.textContent="Забыть устройство";
   const menu=document.getElementById("top");
   btn.onclick=forget;
   menu.append(btn);
   if(invite&&/^[a-f0-9]{64}$/.test(invite)&&token){
     const copy=document.createElement("button");
     copy.type="button";copy.textContent="Ссылка команды";
     copy.onclick=async()=>{
       if(!confirm("Ссылка даёт полный доступ к лидам и публикациям MAX. Скопировать для сотрудников?"))return;
       const link="https://maklerhub.ru/team/#team="+invite;
       try{await navigator.clipboard.writeText(link);copy.textContent="Ссылка скопирована"}
       catch{prompt("Скопируйте ссылку команды",link)}
     };
     menu.insertBefore(copy,btn)
   }
 }
 try{
   token=await saved().catch(()=>"");
   if(!invite&&!fromMax&&!token){
     const result=await call({op:"probe"});
     return result.err==="key"||result.active===false?boot(true):local()
   }
   const result=await call({op:"open",invite,init:fromMax?raw:"",token:args.has("team")||fromMax?"":token});
   if(result.err==="key")return boot(true);
   if(result.ok){
     if(result.token){
       token=result.token;
       try{sessionStorage.setItem(key,token)}catch{}
       if(!fromMax)await remember({token,invite}).catch(()=>{})
     }
     return start()
   }
   if(result.auth58===false&&!args.has("team")&&!fromMax){
     sessionStorage.removeItem(key);
     await device("forget").catch(()=>{})
   }
 }catch{
   window.addEventListener("online",()=>location.reload(),{once:true})
 }
 return local()
};
