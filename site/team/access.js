// TEAM · общая рабочая область
window.openTeam58=async function(api,boot){
 if(!api)return boot(false);
 const endpoint=new URL(api);endpoint.search="?mh58=1";
 const args=new URLSearchParams(location.hash.slice(1));
 const raw=args.get("WebAppData")||window.WebApp?.initData||"";
 let invite=args.get("team")||"";
 const fromMax=raw&&new URLSearchParams(raw).get("start_param")==="team";
 if(raw)history.replaceState(null,"",location.pathname);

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
   localStorage.setItem("team59.ready",String(Date.now()))
 }
 async function saved(){
   let tab="";
   try{tab=sessionStorage.getItem(key)||""}catch{}
   const item=await device("read").catch(()=>null);
   if(!item)return tab||"";
   const value=new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:item.iv},item.aes,item.bytes));
   if(!value.startsWith("{"))return value;
   const cached=JSON.parse(value);
   if(!invite&&(!tab||tab===cached.token))invite=cached.invite||"";
   return tab||cached.token
 }

 async function forget(){
   history.replaceState(null,"",location.pathname);
   sessionStorage.removeItem(key);sessionStorage.removeItem("mh41_pair");
   await device("forget").catch(()=>{});
   localStorage.setItem("team59.forget",String(Date.now()));location.reload()
 }
 function start(){
   if(invite||fromMax)history.replaceState(null,"",location.pathname);
   try{sessionStorage.removeItem("mh41_pair")}catch{}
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
 let launched=false,retrying=false,timer,attempts=0;
 const connected=()=>{
   clearTimeout(timer);
   if(launched){
     // Restart with the saved workspace after the browser was offline.
     location.reload();
     return
   }
   launched=true;
   start()
 };
 async function connect(){
   if(retrying)return;
   retrying=true;
   clearTimeout(timer);
   let result;
   try{
     token=await saved().catch(()=>"");
     let previous="";
     try{if(!token&&!invite&&!fromMax)previous=sessionStorage.getItem("mh41_pair")||""}catch{}
     if(!invite&&!fromMax&&!token&&!previous){
       result=await call({op:"probe"});
     }else{
       result=await call({op:"open",invite,init:fromMax?raw:"",token,previous});
       if(!result.ok&&token&&(fromMax||args.has("team"))){
         result=await call({op:"open",token})
       }
     }
     if(result.err==="key"||result.active===false){
       if(launched)return location.reload();
       launched=true;return boot(true)
     }
     if(result.ok){
       if(result.token){
         token=result.token;
         try{sessionStorage.setItem(key,token)}catch{}
         await remember({token,invite}).catch(()=>{})
       }
       return connected()
     }
     if(result.auth58!==false&&result.active!==true)throw Error("TEAM");
   }catch{
     if(!launched){
       launched=true;
       boot(false)
     }
     timer=setTimeout(connect,Math.min(60000,3000*2**Math.min(5,attempts++)));
     return
   }finally{retrying=false}
   if(!launched){
     window.teamNeedsWorkspace=true;
     launched=true;boot(false)
   }
 }
 window.addEventListener("online",()=>{if(!window.team58)connect()});
 window.addEventListener("storage",e=>{
   if(e.key==="team59.ready"&&!window.team58)connect()
 });

 await connect()
};
