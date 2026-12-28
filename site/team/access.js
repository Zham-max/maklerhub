// The site may be deployed before the Google Apps Script update.
window.openTeam58=async function(api,boot){
 if(!api)return boot();
 const endpoint=new URL(api);endpoint.search="?mh58=1";
 const body=document.body,gate=document.createElement("section");
 const raw=new URLSearchParams(location.hash.slice(1)).get("WebAppData");
 const fromMax=raw&&new URLSearchParams(raw).get("start_param")==="team";
 if(fromMax)history.replaceState(null,"",location.pathname);
 gate.id="gate58";
 gate.innerHTML='<style>#gate58{position:fixed;inset:0;display:grid;place-items:center;z-index:99999;background:var(--bg);color:var(--ink);padding:20px;overflow:auto}#gate58 form{max-width:380px;width:100%;display:grid;gap:16px}#gate58 input[type=password]{width:100%;height:46px;font-size:16px;margin-top:8px}#gate58 button,#exit58{padding:10px 15px;cursor:pointer;border:0;border-radius:10px;background:#67dec5;color:#103633;font-weight:650}#gate58 label{display:block}#gate58 input[type=checkbox]{width:auto;margin-right:8px}#gate58 [hidden]{display:none!important}#gate58 small{line-height:1.55}#exit58{margin:12px auto;width:90%}</style><form><b>Маклер.Хаб · TEAM</b><div role="status">Проверяем доступ…</div><label hidden>Личный ключ TEAM<input type="password" autocomplete="current-password" maxlength="64" required></label><label hidden><input type="checkbox">Запомнить на моём устройстве на 30 дней</label><button hidden>Войти в TEAM</button><small hidden>Используйте личный ключ сотрудника. На общем устройстве не сохраняйте вход.</small><button type="button" hidden>Повторить</button></form>';
 const style=gate.querySelector("style");style.textContent+="body[hidden]{display:none!important}";document.head.append(style);document.documentElement.append(gate);body.hidden=true;
 const form=gate.querySelector("form"),msg=form.querySelector("[role=status]"),input=form.querySelector("input"),trust=form.querySelector("[type=checkbox]"),submit=form.querySelector("button"),retry=form.querySelector("[type=button]");
 retry.onclick=()=>location.reload();
 const key="team58.session",userNames={zh:"Жамьян",ar:"Арюна",al:"Алтана"};
 let token="",expired=false;
 async function call(data,signal){
   const response=await fetch(endpoint.href,{method:"POST",credentials:"omit",referrerPolicy:"no-referrer",headers:{"Content-Type":"text/plain"},body:JSON.stringify(data),signal:signal||AbortSignal.timeout(30000)});
   if(!response.ok)throw Error("connection");
   return response.json()
 }
 function device(mode,value){
   return new Promise((ok,no)=>{
     const req=indexedDB.open("mhTeamDevice58",1);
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
 function promptLogin(message){
   msg.textContent=message;
   for(const node of form.querySelectorAll("label,small,button:not([type=button])"))node.hidden=false;
   retry.hidden=true;submit.disabled=false
 }
 async function leave(){
   if(expired)return;
   expired=true;
   sessionStorage.removeItem(key);sessionStorage.removeItem("mh41_pair");
   body.hidden=true;document.documentElement.append(gate);
   msg.textContent="Выходим из TEAM…";
   await device("forget").catch(()=>{});
   localStorage.setItem("team58.logout",String(Date.now()));
   await call({op:"logout",token},AbortSignal.timeout(6000)).catch(()=>{});
   location.reload()
 }
 function start(user){
   sessionStorage.removeItem("mh41_pair");
   window.team58={user,async request(url,options={}){
     const u=new URL(url),q=u.searchParams;
     if(u.origin!==endpoint.origin||u.pathname!==endpoint.pathname)throw Error("TEAM endpoint");
     const op=q.has("mh56")?"sync":q.has("mh43")?"max":options.body?"write":"read";
     const r=await call({op,token,version:q.has("v"),data:options.body?JSON.parse(options.body):null},options.signal);
     if(r.auth58===false){leave();throw Error("Войдите в TEAM заново")}
     return {json:async()=>r}
   }};
   window.addEventListener("storage",e=>{if(e.key==="team58.logout"){sessionStorage.removeItem(key);location.reload()}});
   window.addEventListener("pageshow",e=>{if(e.persisted)location.reload()});
   open();boot();
   const btn=document.createElement("button");btn.id="exit58";btn.type="button";btn.textContent=(userNames[user]||"TEAM")+" · Выйти";
   btn.onclick=leave;document.getElementById("top").append(btn);
 }
 async function login(data){
   submit.disabled=true;msg.textContent="Входим в TEAM…";
   const r=await call({op:"login",...data});
   if(!r.token||!r.user)return promptLogin(data.init?"Этот аккаунт MAX не привязан к сотруднику.":"Проверьте личный ключ TEAM.");
   token=r.token;input.value="";
   if(!data.init)await device("forget").catch(()=>{});
   sessionStorage.setItem(key,token);
   if(data.remember)await remember(token).catch(()=>alert("Вход сохранён только на время вкладки. Браузер запретил сохранение устройства."));
   start(r.user)
 }
 form.onsubmit=async e=>{
   e.preventDefault();
   try{await login({code:input.value.trim(),remember:trust.checked})}catch{promptLogin("Не удалось войти. Проверьте соединение.")}
 };
 try{
   const r=await call({op:"probe"});
   if(r.err==="key"||r.team58&&r.active===false){open();return boot()}
   if(!r.team58||!r.active)throw Error("protocol");
   if(fromMax)return await login({init:raw});
   token=await saved().catch(()=>"");
   if(token){
     const result=await call({op:"resume",token});
     if(result.user)return start(result.user);
     if(result.auth58!==false)throw Error("session");
     sessionStorage.removeItem(key);await device("forget").catch(()=>{})
   }
   promptLogin("Вход для сотрудников")
 }catch{msg.textContent="Не удалось проверить доступ. Проверьте соединение.";retry.hidden=false}
};
