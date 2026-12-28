// TEAM 5.9 — open the shared workspace directly, or show the public board.
window.openTeam58=async function(api,boot){
 if(!api)return boot();
 const endpoint=new URL(api);endpoint.search="?mh58=1";
 const args=new URLSearchParams(location.hash.slice(1)),invite=args.get("team")||"",raw=args.get("WebAppData");
 const fromMax=raw&&new URLSearchParams(raw).get("start_param")==="team";
 if(invite||fromMax)history.replaceState(null,"",location.pathname);
 const key="team59.workspace";
 let token="",stopped=false;
 const body=document.body,gate=document.createElement("section");
 const css=document.createElement("style");
 css.textContent='body[hidden],#public59 [hidden]{display:none!important}#public59{min-height:100dvh;background:var(--bg,#10141e);color:var(--ink,#eff4fc);font:15px/1.5 system-ui;padding:clamp(16px,5vw,56px)}#public59 article{margin:auto;max-width:1080px}#public59 h1{font-size:26px;margin:26px 0 6px}#public59 .columns59{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(224px,100%),1fr));gap:14px;margin:24px 0}#public59 .stage59{background:color-mix(in srgb,currentColor 5%,transparent);border-radius:16px;border-top:3px solid var(--tone);padding:16px}#public59 .stage59 p{background:color-mix(in srgb,currentColor 6%,transparent);border-radius:10px;padding:12px;margin:10px 0 0}#public59 small{opacity:.8}#public59 button,#forget59{padding:10px 14px;border:0;border-radius:10px;font:inherit;cursor:pointer;background:#67dec5;color:#103633}#forget59{margin:14px auto;display:block;font-size:13px}';
 document.head.append(css);body.hidden=true;gate.id="public59";document.documentElement.append(gate);
 gate.innerHTML='<article><b>Маклер.Хаб · TEAM</b><h1>Заявки риелторов</h1><div id="stat59" role="status">Обновляем доску…</div><div class="columns59"></div><small id="foot59"></small><button type="button" hidden>Обновить</button></article>';
 const msg=gate.querySelector("#stat59"),foot=gate.querySelector("#foot59"),retry=gate.querySelector("button");
 function fail(message){msg.textContent=message;retry.hidden=false;retry.onclick=()=>location.reload()}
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
   const bytes=await crypto.subtle.encrypt({name:"AES-GCM",iv},aes,new TextEncoder().encode(value));
   await device("save",{aes,iv,bytes})
 }
 async function saved(){
   if(sessionStorage.getItem(key))return sessionStorage.getItem(key);
   const item=await device("read").catch(()=>null);
   if(!item)return "";
   return new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:item.iv},item.aes,item.bytes))
 }
 function open(){gate.remove();body.hidden=false}
 async function forget(){
   sessionStorage.removeItem(key);sessionStorage.removeItem("mh41_pair");
   await device("forget").catch(()=>{});
   localStorage.setItem("team59.forget",String(Date.now()));location.reload()
 }
 function start(){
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
   open();boot();
   const btn=document.createElement("button");btn.id="forget59";btn.type="button";btn.textContent="Забыть устройство";
   btn.onclick=forget;document.getElementById("top").append(btn)
 }
 async function publicBoard(){
   foot.textContent="Общий обзор без контактных данных. Для работы с заявками и публикациями откройте ссылку команды.";
   let timer,busy=false;
   const refresh=async()=>{
     clearTimeout(timer);
     if(document.hidden||busy)return;
     busy=true;
     try{
       const r=await call({op:"board"});
       if(!Array.isArray(r.counts)||r.counts.length!==4)throw Error();
       const total=i=>r.counts.reduce((sum,c)=>sum+c[i],0);
       msg.textContent="Из MAX: "+total(0)+" · Вручную: "+total(1)+" · "+new Date(r.at).toLocaleTimeString("ru-RU");
       const columns=gate.querySelector(".columns59");columns.replaceChildren();
       ["Новый","Связались","Обработан","Зарегистрирован в RedCat"].forEach((name,i)=>{
         const col=document.createElement("div"),counts=r.counts[i],n=counts[0]+counts[1];
         col.className="stage59";col.style.setProperty("--tone",["#5eaff7","#e7ac49","#b295ed","#39be93"][i]);
         const label=document.createElement("b");label.textContent=name+" · "+n;col.append(label);
         for(let j=0;j<Math.min(n,30);j++){
           const p=document.createElement("p");p.textContent=j<counts[0]?"Заявка из MAX":"Ручная заявка";col.append(p)
         }
         if(n>30)col.append("Ещё "+(n-30));columns.append(col)
       });
       retry.hidden=true
     }catch{msg.textContent="Нет связи с общей базой. Повторяем автоматически.";retry.hidden=false;retry.onclick=refresh}
     finally{busy=false;timer=setTimeout(refresh,20000)}
   };
   document.addEventListener("visibilitychange",refresh);window.addEventListener("online",refresh);await refresh()
 }
 try{
   const r=await call({op:"probe"});
   if(r.err==="key"||r.active===false){open();return boot()}
   if(r.version!==59||!r.active){fail("Обновите серверную часть TEAM до версии 5.9.");return}
   token=await saved().catch(()=>"");
   if(invite||fromMax||token){
     const result=await call({op:"open",invite,init:fromMax?raw:"",token});
     if(result.ok){
       if(result.token){
         token=result.token;
         try{sessionStorage.setItem(key,token)}catch{}
         if(!fromMax)await remember(token).catch(()=>{})
       }
       return start()
     }
     if(result.auth58===false){sessionStorage.removeItem(key);await device("forget").catch(()=>{})}
   }
   await publicBoard()
 }catch{fail("Не удалось загрузить TEAM. Проверьте соединение.")}
};
