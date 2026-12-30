window.mountPosts=function({shared,state,uid,sv,esc:e,show,maxCall}){
const root=document.getElementById("posts"),$=s=>root.querySelector(s);

const labels={irk:"Есть клиент в Иркутске",uud:"Есть клиент в Улан-Удэ",joint:"Совместная сделка",vvo:"Есть клиент во Владивостоке",bonus:"Программа «Бонус»",client:"Заявка по объекту",link:"Открыть ссылку",calculator:"Ипотечный калькулятор",redcat:"Перейти в RedCat",manager:"Связаться с менеджером",file:"Открыть презентацию",comments:"Комментарии"};
const auto=k=>["irk","uud","joint","vvo","bonus","client","comments"].includes(k);
const sets={"Межгород":["irk","uud","joint"],"Иркутск":["irk","joint","file","redcat"],"Бонус":["bonus","manager"]};
const calculatorURL="https://max.ru/id0300020791_1_bot?startapp=calculator";
const isCalculator=b=>b.key==="calculator"||b.url===calculatorURL||(b.key==="link"&&b.url==="https://maklerhub.ru/calculator/");
const maxButton=b=>isCalculator(b)?{key:"link",text:b.text,url:calculatorURL}:b;
const calculatorButton=()=>make("calculator");
const redcatURL="https://redcat.ai/q/VWHTK6";
const make=k=>({key:k,text:labels[k],url:k==="calculator"?calculatorURL:k==="redcat"?redcatURL:""});
const pinKey="mh_max_pinned_buttons_v1";
// Four channel actions are always present, even without local preferences.
const required63=["irk","uud","calculator","comments"];
const fixed63=b=>isCalculator(b)||required63.includes(b.key);
const withPins63=items=>[...required63.map(make),...items.filter(b=>!fixed63(b))];
function pinned(){
 try{
   const a=JSON.parse(localStorage.getItem(pinKey));
   if(Array.isArray(a))return withPins63(a.filter(x=>x&&Object.hasOwn(labels,x.key)&&typeof x.text==="string"&&typeof x.url==="string")).slice(0,10)
 }catch{}
 return withPins63([])
}
const identity=x=>isCalculator(x)?"calculator":JSON.stringify([x.key,auto(x.key)||x.key==="redcat"?"":x.url.trim()]);
function storePins(list){
 try{localStorage.setItem(pinKey,JSON.stringify(list));shared?.mark("pins");return true}
 catch{alert("Не удалось сохранить закрепления в браузере.");return false}
}
// Reorder only the pins present in this post. Removing a row never removes a default.
function arrangePins(list){
 const byId=new Map(list.map(x=>[identity(x),x]));
 const order=[...new Set(model.buttons.map(identity))].filter(id=>byId.has(id));
 const seen=new Set(order);
 let pos=0;
 return list.map(x=>seen.has(identity(x))?byId.get(order[pos++]):x)
}
function togglePin(x,i){
 const list=pinned(),id=identity(x),has=list.some(b=>identity(b)===id);
 if(!has){
   if(list.length>=10)return info("Можно закрепить до 10 кнопок.");
   if(!x.text.trim())return info("Сначала укажите подпись кнопки.");
   if(!auto(x.key)){
     try{const u=new URL(x.url);if(u.protocol!=="https:"||u.username||u.password)throw Error()}
     catch{return info("Для закрепления укажите ссылку HTTPS.")}
   }
   list.push({key:x.key,text:x.text,url:x.key==="redcat"?redcatURL:x.url})
 }
 if(storePins(has?list.filter(b=>identity(b)!==id):arrangePins(list))){
   draw(i);info(has?"Откреплено. В этом посте кнопка осталась.":"Закреплено для новых постов.")
 }
}
const fresh=()=>({id:crypto.randomUUID().replaceAll("-","").slice(0,16),title:"",body:"",city:"",project:"",developer:"",erid:"",date:"",buttons:pinned()});
const storeKey="mh_max_drafts34";
let cache={drafts:[],sets:[]};
try{
 const saved=JSON.parse(localStorage.getItem(storeKey));
 if(Array.isArray(saved?.drafts)&&Array.isArray(saved.sets))cache=saved;
}catch{}
let model=cache.drafts[0]||fresh(),revision=0;
function persist(){
 try{localStorage.setItem(storeKey,JSON.stringify(cache));return true}catch{alert("Не удалось сохранить. Проверьте место в браузере.");return false}
}
function save(){
 if(editing)return true;
 const i=cache.drafts.findIndex(x=>x.id===model.id);
 if(i<0)cache.drafts.unshift(model);else cache.drafts[i]=model;
 if(!persist())return false;
 shared?.mark("draft:"+model.id);
  if($("#pmsg"))$("#pmsg").textContent="";
 return true
}
const reads54=new Map();
function media(mode,value,id=model.id){
 if(mode!=="get"){reads54.delete(id);return media54(mode,value,id).then(result=>{shared?.mark("draft:"+id,true);return result})}
 if(!reads54.has(id)){
   const cached=()=>media54(mode,value,id);
   const pending=(shared?shared.loadFiles(id,cached):cached()).finally(()=>{if(reads54.get(id)===pending)reads54.delete(id)});
   reads54.set(id,pending)
 }
 return reads54.get(id)
}
function media54(mode,value,id){
 return new Promise((ok,fail)=>{
 const req=indexedDB.open("mhMaxMedia34",1);
 req.onupgradeneeded=()=>req.result.createObjectStore("files");
 req.onerror=()=>fail(req.error);
 req.onsuccess=()=>{const db=req.result,tx=db.transaction("files",mode==="get"?"readonly":"readwrite"),s=tx.objectStore("files");
 const r=mode==="get"?s.get(id):mode==="put"?s.put(value,id):s.delete(id);
 tx.oncomplete=()=>{db.close();ok(r.result)};tx.onabort=()=>fail(tx.error)}
 })
}
function info(txt){$("#pmsg").textContent=txt}
const option=(v,t,c)=>'<option value="'+e(v)+'" '+(v===c?'selected':'')+'>'+e(t)+'</option>';
function field(k,t,extra=""){return '<label>'+t+'<input data-field="'+k+'" value="'+e(model[k])+'" '+extra+'></label>'}
// Личная проверка. В запросе нет идентификатора получателя или токена MAX.
function mountSelf35(){
 const dialog=$("#pselfDialog"),pin=$("#pselfKey"),status=$("#pselfStatus"),btn=$("#pselfGo");
 let busy=false,mode="self",pending=null;
 const pendingKey=()=> "mh37_pending:" + model.id + ":" + mode;
 function loadPending(){
   try {
     const saved=JSON.parse(localStorage.getItem(pendingKey())||"null");
     if(saved&&saved.endpoint===""&&saved.item?.id===model.id&&saved.item?.action===mode)
       return {...saved,secret:pin.value.trim()};
   }catch{}
   return null;
 }
 function remember(){
   if(!pending)return;
   localStorage.setItem(pendingKey(),JSON.stringify({endpoint:pending.endpoint,item:{id:pending.item.id,action:pending.item.action,request:pending.item.request}}));
 }

 pin.value=(window.team58?.user||sessionStorage.getItem("mh41_pair"))||"";
 const finish=(message)=>{busy=false;btn.disabled=false;$("#pselfCancel").disabled=false;status.textContent=message};
 $("#pselfCancel").onclick=()=>dialog.close();
 function offer(action){
   if(mediaUnavailable)return info("Вложения не загружены. Подключите MAX и откройте пост заново.");
   mode=action;
   if(pendingMedia){info("Дождитесь сохранения файла.");return}
   if(model.buttons.length>10)return info("Оставьте до шести дополнительных кнопок.");
 if(album.length>limit())return info("Для кнопок оставьте до 11 фотографий.");
   if(model.buttons.slice(required63.length).some(fixed63))return info("Эта кнопка уже закреплена.");
   if(!model.body.trim()&&!album.length&&!editing?.media){info("Добавьте текст или вложение.");$("#pbody").focus();return}
   if(model.body.length+(model.erid?7+model.erid.length:0)>4000){info("Сократите текст до 4000 символов с учётом ERID.");return}
   if(laterMode&&mode==="channel"&&(!model.date||!(Date.parse(model.date+":00+08:00")>=Date.now()+60000)))return info("Укажите время минимум на минуту вперёд.");
   for(const b of model.buttons){
     if(!b.text.trim()){info("Укажите подпись каждой кнопки.");return}
     if(!auto(b.key)){
       try{const u=new URL(b.url);if(u.protocol!=="https:"||u.username||u.password)throw Error()}
       catch{info("Проверьте ссылку HTTPS у кнопки «"+b.text+"».");return}
     }
   }
   if(model.buttons.filter(isCalculator).length>1)return info("Оставьте одну кнопку калькулятора.");
   if(new Set(model.buttons.filter(b=>auto(b.key)).map(b=>b.key)).size!==model.buttons.filter(b=>auto(b.key)).length){info("Оставьте одну кнопку каждого типа заявки.");return}
   if(!save())return;
   // Публичная публикация защищена по ID черновика в серверной очереди.
   pending=mode==="channel"?null:loadPending();
   $("#pselfHeading").textContent=mode==="self"?"Отправить себе в MAX":"Опубликовать в MAX";
   $("#pselfRecipient").textContent=mode==="self"?"Получатель — Жамьян.":"Канал «Маклер.Хаб». Публикацию увидят подписчики.";
   btn.textContent=mode==="self"?"Отправить себе":"Опубликовать";
   $("#pselfSummary").textContent=(model.body.slice(0,95)||"Без текста")+(model.body.length>95?"…":"")+" · Кнопок: "+model.buttons.length;
   const connected=!!pin.value;
   $("#pselfSetup").hidden=connected;
   $("#pselfSetup").open=!connected;

   status.textContent=pending?"Сначала проверим предыдущую отправку.":"";
   updatePublishControls();
   dialog.showModal();
 }
 $("#pself").onclick=()=>offer("self");
 $("#ppublish").onclick=()=>offer("channel");
 $("#pselfForget").onclick=()=>{
   sessionStorage.removeItem("mh41_pair");window.dispatchEvent(new Event("mh-max-disconnected"));
   pin.value="";pending=null;status.textContent="Подключение забыто."
 };
 dialog.oncancel=ev=>{if(busy)ev.preventDefault()};
 function settings(){
   if(window.team58)return {endpoint:"",secret:window.team58.user};
   const secret=pin.value.trim();
     if(!/^mh35_[a-f0-9]{32}$/.test(secret)){
       $("#pselfSetup").hidden=false;$("#pselfSetup").open=true;throw Error("Укажите код mh35_pair.")
     }
     if((window.team58?.user||sessionStorage.getItem("mh41_pair"))!==secret){sessionStorage.setItem("mh41_pair",secret);window.dispatchEvent(new Event("mh-max-connected"))}
   return {endpoint:"",secret};
 }
 function updatePublishControls(){
   const channel=mode==="channel";
   $("#pselfForget").hidden=true;
   btn.textContent=channel?label49():"Отправить себе";
   if(channel){
     $("#pselfHeading").textContent=editing?.queued?"Сохранить изменения в очереди?":editing?"Обновить пост в MAX":laterMode?"Запланировать публикацию":"Опубликовать в MAX";
     $("#pselfRecipient").textContent="Канал «Маклер.Хаб»"+(laterMode?" · "+model.date.replace("T"," ")+" · Иркутск":"");
   }
 }
 btn.onclick=async()=>{
   if(busy)return;
   const key=editing?.run||model.id;
   if(active50.has(key)){status.textContent="Эта отправка уже выполняется.";return}
   busy=true;btn.disabled=true;
   try{
     const cfg=settings(), files=album.slice();
     if(files.length>limit()||bytesOf(files)>totalBytes)throw Error("Проверьте количество и объём вложений.");
     const prior=mode==="self"&&loadPending();
     const item=prior?prior.item:structuredClone({id:model.id,title:model.title,city:model.city,project:model.project,developer:model.developer,body:model.body,erid:model.erid,buttons:model.buttons.map(maxButton),request:crypto.randomUUID(),action:mode});
     if(editing?.queued&&mode==="channel"){
       // Never fall back to publishing or cancelling the original job.
       $("#pselfCancel").disabled=true;
       status.textContent="Сохраняем изменения в очереди…";
       active50.add(key);
       try{
         item.schedule=Date.parse(model.date+":00+08:00");
         item.files=await Promise.all(files.map(encode50));
         if(!Number.isSafeInteger(item.schedule)||item.schedule<Date.now()+60000)return finish("Выберите более позднее время.");
         if(secret49()!==cfg.secret)return finish("Подключение изменилось. Откройте пост заново.");
         const result=await maxCall("savePlan62",cfg.secret,item.id,editing.version62,JSON.stringify(item));
         if(!result?.ok)return finish(result?.message||"Нет подтверждения. Обновите календарь.");
         if(result.id!==item.id||result.at!==item.schedule||result.media!==files.length)throw Error();
         selected52=local52(result.at).slice(0,10);
         invalidate52();
         dialog.close();$("#editor49").close();
         notify50("")("Изменения сохранены · "+date49(result.at)+" · Иркутск","ok");
       }catch{finish("Не удалось подтвердить сохранение. Сверьте статус в календаре перед повтором.")}
       finally{active50.delete(key)}
       return
     }
     if(!prior){
       if(mode==="channel"&&laterMode)item.schedule=Date.parse(model.date+":00+08:00");
       if(editing){item.editRun=editing.run;item.rev49=editing.rev;item.keepMedia=!!editing.media&&!files.length}
     }
     const job={key,item,files,edit:editing&&structuredClone(editing),draft:editing&&structuredClone(model),secret:cfg.secret,checking:!!prior,storage:pendingKey(),title:(model.title||model.body||"Пост").trim().slice(0,36)};
     if(!prior){pending={...cfg,item};remember()}
     if(!editing&&files.length)recent50={id:model.id,files};
     active50.add(key);
     dialog.close();
     if(!editing||mode==="channel"){
       
       $("#editor49").close();
     }
     else{busy=false;btn.disabled=false}
     execute50(job);
   }catch(err){finish(err.message)}
 }
}
let supported=0,pendingMedia=false;
let recent50=null;
const recover50=new Map();
const active50=new Set(),prepared50=new WeakMap();
window.addEventListener("beforeunload",ev=>{if(active50.size){ev.preventDefault();ev.returnValue=""}});
window.addEventListener("mh-max-disconnected",()=>{supported=0});
function encode50(file){
 if(!prepared50.has(file)){
   const task=new Promise((ok,fail)=>{
     const r=new FileReader();
     r.onload=()=>ok({name:file.name,type:file.type,data:String(r.result).split(",")[1]});
     r.onerror=r.onabort=()=>fail(Error("Не удалось прочитать вложение."));
     r.readAsDataURL(file);
   });
   prepared50.set(file,task);
   task.catch(()=>prepared50.delete(file));
 }
 return prepared50.get(file)
}
function notify50(title){
 let stack=document.getElementById("max50");
 if(!stack){
   stack=document.createElement("div");stack.id="max50";stack.setAttribute("aria-live","polite");
   document.body.append(stack);
 }
 const box=document.createElement("div"),text=document.createElement("span"),close=document.createElement("button");
 close.textContent="×";close.setAttribute("aria-label","Закрыть уведомление");close.hidden=true;
 close.onclick=()=>box.remove();box.append(text,close);stack.append(box);
 return (msg,state="waiting")=>{
   box.dataset.state=state;text.textContent=(title?title+" · ":"")+msg;
   close.hidden=state==="waiting";
   if(state==="ok")setTimeout(()=>box.remove(),6500)
 }
}
async function execute50(job){
 const {key,item,files,secret,checking,storage,title}=job;
 const tell=notify50(title);
 const personal=item.action==="self";
 if(job.edit&&!personal)recover50.set(key,{draft:job.draft,rev:job.edit.rev,files,media:job.edit.media});
 tell(checking?"Уточняем статус в MAX…":item.schedule?"Сохраняем в очереди…":personal?"Отправляем вам в MAX…":item.editRun?"Обновляем пост…":"Публикуем в MAX…");
 let started=false;
 function forget(){
   try{if(JSON.parse(localStorage.getItem(storage))?.item?.request===item.request)localStorage.removeItem(storage)}catch{}
 }
 try{
   if(!checking){
     const required=item.buttons.some(b=>b.key==="comments")?46:files.length>1?45:item.buttons.some(b=>auto(b.key))?44:0;
     const check=async()=>{
       if(required<=supported)return;
       const method={44:"forms",45:"album",46:"comments46"}[required];
       if(await maxCall(method,secret)!==true)throw Error("Обновите Apps Script и проверьте подключение MAX.");
       supported=Math.max(supported,required)
     };
     const [uploads]=await Promise.all([Promise.all(files.map(encode50)),check()]);
     if(uploads.length===1)item.file=uploads[0];else if(uploads.length)item.files=uploads;
     if(secret49()!==secret)throw Error("Подключение MAX изменилось.")
   }
   const data=JSON.stringify(item);
   started=true;
   const result=await maxCall((item.schedule||item.editRun)?"write49":"publish",secret,data,checking);
   if(!result||result.request!==item.request)throw Error();
   if(result.state==="ok"){
     recover50.delete(key);forget();
     if(!personal){
       const draft=cache.drafts.find(x=>x.id===item.id);
       if(item.editRun&&!item.keepMedia){
         try{await media(files.length?"put":"delete",files,item.id)}catch{}
       }
       if(draft){
         if(item.schedule)draft.plan49=true;
         else{draft.sent49=true;delete draft.plan49}
         if(persist())shared?.mark("draft:"+draft.id)
       }
     }
     const message=checking?"Предыдущая отправка подтверждена. Повтора не было.":item.schedule?"Запланировано на "+date49(item.schedule)+" · Иркутск":personal?"Отправлено вам в MAX":item.editRun?"Пост обновлён в MAX":"Опубликовано в MAX";
     tell(message,"ok");
     if(!personal){
       invalidate52();
       if(item.schedule)selected52=local52(item.schedule).slice(0,10);
       else if(!item.editRun)selected52=today52()
     }
     if(!personal&&!$("#editor49")?.open&&$("#pdrafts")&&root.getClientRects().length)tab49(currentTab);
     return
   }
   if(["error","not_found"].includes(result.state)||(checking&&result.state==="unknown"))forget();
   tell(result.message||"Нет подтверждения. Проверьте MAX перед повтором.","error")
 }catch(err){
   if(!started&&!checking)forget();
   tell(!started?(err.message||"Не удалось подготовить пост."):(item.schedule?"Проверьте вкладку «Запланированные» перед повтором.":"Нет подтверждения. Проверьте "+(personal?"личный чат":"канал")+" MAX перед повтором."),"error")
 }finally{active50.delete(key)}
}
let currentTab="calendar",historyVersion=0,editing=null,laterMode=false;
const secret49=()=>(window.team58?.user||sessionStorage.getItem("mh41_pair"))||"";
const date49=at=>new Date(at).toLocaleString("ru-RU",{timeZone:"Asia/Irkutsk",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
const label49=()=>editing?.queued?"Сохранить изменения":editing?"Сохранить и обновить в канале":laterMode?"Запланировать":"Опубликовать";
let loadingPlan62=false;
async function openPlan62(row,button){
 if(loadingPlan62)return;
 const code=secret49(),ver=revision;
 const tell=notify50("");
 loadingPlan62=true;button.disabled=true;
 tell("Загружаем пост и вложения…");
 try{
   const data=await maxCall("openPlan62",code,row.id);
   if(!data?.ok)return tell(data?.message||"Не удалось загрузить публикацию.","error");
   if(ver!==revision||secret49()!==code||$("#editor49")?.open)return tell("Откройте пост повторно.","error");
   if(data.draft?.id!==row.id||!data.revision||!Number.isFinite(data.at)||!Array.isArray(data.files))throw Error();
   const files=data.files.map(f=>new File([Uint8Array.from(atob(f.data),c=>c.charCodeAt(0))],f.name||"media",{type:f.type}));
   const draft={...fresh(),...data.draft,date:local52(data.at)};
   draft.buttons=draft.buttons.map(b=>isCalculator(b)?{...b,key:"calculator",url:calculatorURL}:b);
   open49(draft,{queued:true,version62:data.revision});
   paintMedia(files);
   tell("Пост остаётся в очереди до сохранения изменений.","ok")
 }catch(err){
   tell(err.message?.includes("Неизвестная операция")?"Для правки очереди обновите обработчик MAX в Apps Script.":"Пост не загружен. Очередь не изменена.","error")
 }finally{loadingPlan62=false;button.disabled=false}
}
function open49(draft,entry=null){
 if(active50.has(entry?.run||draft.id)){notify50("")("Отправка уже выполняется.","ok");return}
 const saved=entry&&recover50.get(entry.run);
 if(saved&&saved.rev===entry.rev&&confirm("Вернуть последние несохранённые изменения?")){
   editing={...entry,media:saved.media};model=structuredClone(saved.draft);
   render(true);paintMedia(saved.files);$("#editor49").showModal();return
 }
 if(entry)recover50.delete(entry.run);
 editing=entry;model=structuredClone(draft);
 if(!entry)model.buttons=model.buttons.map(b=>isCalculator(b)?{...b,key:"calculator",url:calculatorURL}:b);
 if(!entry)for(const x of model.buttons)if(x.key==="redcat"&&!x.url)x.url=redcatURL;
 render(true);$("#editor49").showModal();$("#editor49").scrollTop=0;
}
const local52=at=>new Date(Number(at)+28800000).toISOString().slice(0,16);
const today52=()=>local52(Date.now()).slice(0,10);
const stamp52=day=>Date.parse(day+"T00:00:00Z");
const iso52=ms=>new Date(ms).toISOString().slice(0,10);
const shift52=(day,n)=>iso52(stamp52(day)+n*86400000);
const format52=(day,options)=>new Date(stamp52(day)).toLocaleDateString("ru-RU",{...options,timeZone:"UTC"});
const dow52=["Пн","Вт","Ср","Чт","Пт","Сб","Вс"];
const states52={published:"Опубликовано",waiting:"Запланировано",sending:"Отправляется",failed:"Ошибка",unknown:"Проверьте канал",draft:"Черновик"};
let selected52=today52(),data52=null,loaded52=0,loading52=false,error52="",filter52="all",preview52=[];
const icons52={
 calendar:"M4 5h16v16H4z M8 3v4m8-4v4M4 10h16M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1",
 list:"M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11",
 draft:"M14 4H5v16h14v-8M10 14l1-4 8-8 3 3-8 8z",
 files:"M3 6h7l2 2h9v12H3z",copy:"M8 8h12v13H8zM4 16V4h12",
 remove:"M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7",
 left:"M15 5l-7 7 7 7",right:"M9 5l7 7-7 7",plus:"M5 12h14M12 5v14",
 refresh:"M20 6v5h-5M4 18v-5h5M20 11a8 8 0 0 0-15-3M4 13a8 8 0 0 0 15 3"
};
const icon52=k=>'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons52[k]+'"/></svg>';
function control52(action,icon,title,full=false){
 return '<button data-do="'+action+'" title="'+e(title)+'" aria-label="'+e(title)+'">'+icon52(icon)+(full?e(title):"")+'</button>'
}
window.addEventListener("mh56-data",event=>{
 if(event.detail.startsWith("lead:"))return;
 const data=JSON.parse(localStorage.getItem(storeKey)||"null");
 if(data)cache=data;
 if(!root.hidden&&$("#pdrafts")&&!$("#editor49")?.open)paint52()
});
function clear52(){
 historyVersion++;data52=null;loaded52=0;loading52=false;error52="";
 if($("#pdrafts")&&!$("#editor49")?.open)tab49(currentTab)
}
window.addEventListener("mh-max-connected",clear52);
window.addEventListener("mh-max-disconnected",clear52);
function entries52(){
 const rows=[],seen=new Set(),map=new Map(cache.drafts.map(x=>[x.id,x]));
 for(const p of [...(data52?.published||[]),...(data52?.jobs||[])]){
   if(seen.has(p.id)||!Number.isFinite(+p.at))continue;
   seen.add(p.id);
   const draft=map.get(p.id),content=p.editor||draft;
   rows.push({id:p.id,state:p.run?"published":p.state,date:local52(p.at),title:content?.title||content?.body||p.title||"Публикация",content,p,draft});
 }
 for(const x of cache.drafts){
   if(x.sent49||x.plan49||seen.has(x.id))continue;
   rows.push({id:x.id,state:"draft",date:x.date||x.day52||"",title:x.title||x.body||"Без названия",content:x,draft:x})
 }
 return rows.sort((a,b)=>a.date.localeCompare(b.date))
}
function new52(day){
 const draft=fresh();
 if(day){
   draft.day52=day;
   if(day>today52())draft.date=day+"T10:00"
 }
 open49(draft)
}
async function tab49(tab,force=false){
 currentTab=tab;
 for(const b of root.querySelectorAll("[data-tab49]"))b.setAttribute("aria-pressed",String(b.dataset.tab49===tab));
 const code=secret49(),fetchNow=code&&!loading52&&(force||Date.now()-loaded52>60000)&&!["files","draft"].includes(tab);
 if(fetchNow){loading52=true;error52=""}
 paint52();
 if(!fetchNow)return;
 const n=++historyVersion;
 try{
   const r=await maxCall("history",code);
   if(n!==historyVersion||code!==secret49())return;
   if(!Array.isArray(r?.published)||!Array.isArray(r.jobs))throw Error();
   data52=r;loaded52=Date.now()
 }catch{if(n===historyVersion)error52="Не удалось обновить историю MAX."}
 finally{if(n===historyVersion){loading52=false;if(!$("#editor49")?.open)paint52()}}
}
function invalidate52(){
 historyVersion++;loading52=false;loaded52=0
}
function calendar52(rows){
 const groups=new Map();
 for(const r of rows)if(r.date){
   const day=r.date.slice(0,10);
   if(!groups.has(day))groups.set(day,[]);
   groups.get(day).push(r)
 }
 const first=selected52.slice(0,7)+"-01",date=new Date(stamp52(first)),offset=(date.getUTCDay()+6)%7;
 date.setUTCMonth(date.getUTCMonth()+1);const count=Math.ceil((offset+(date-stamp52(first))/86400000)/7)*7;
 const month=format52(first,{month:"long",year:"numeric"}),today=today52();
 function cell(day,strip){
   const items=groups.get(day)||[],num=Number(day.slice(-2)),active=day===selected52;
   const classes=(active?" chosen":"")+(day===today?" today":"")+(day.slice(0,7)!==first.slice(0,7)?" outside":"");
   const label=format52(day,{day:"numeric",month:"long"})+" · "+items.length;
   let content="";
   if(strip)content='<small>'+dow52[(new Date(stamp52(day)).getUTCDay()+6)%7]+'</small><b>'+num+'</b>'+(items.length?'<i>'+items.length+'</i>':'');
   else content='<b>'+num+'</b>'+items.slice(0,3).map(r=>'<span class="chip52 '+r.state+'" title="'+e(states52[r.state]+" · "+r.title)+'">'+e(r.title)+'</span>').join("")+(items.length>3?'<small>+'+(items.length-3)+'</small>':'');
   return '<button class="'+(strip?"tick52":"cell52")+classes+'" data-day="'+day+'" aria-label="'+label+'" aria-pressed="'+active+'">'+content+'</button>'
 }
 return '<section class="pane52"><div class="bar52"><strong>'+month[0].toUpperCase()+month.slice(1)+'</strong><div>'+control52("prev","left","Предыдущий месяц")+'<button data-do="today">Сегодня</button>'+control52("next","right","Следующий месяц")+'</div></div>'+
 '<div class="grid52">'+dow52.map(x=>'<small>'+x+'</small>').join("")+Array.from({length:count},(_,i)=>cell(shift52(first,i-offset),false)).join("")+'</div><div class="legend52">'+["published","waiting","draft","failed"].map(k=>'<small><i class="chip52 '+k+'"></i>'+states52[k]+'</small>').join("")+'</div></section>'+
 '<div class="strip52">'+control52("back","left","На неделю назад")+Array.from({length:13},(_,i)=>cell(shift52(selected52,i-6),true)).join("")+control52("forward","right","На неделю вперёд")+'</div>'
}
const lazy54=window.IntersectionObserver?new IntersectionObserver(entries=>{
 for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const node=entry.target;
   lazy54.unobserve(node);
   if(node.isConnected)media("get",null,node.dataset.media54).then(files=>thumb52(node,asFiles(files)[0])).catch(()=>{})
 }
},{rootMargin:"200px"}):null;
function release52(){lazy54?.disconnect();preview52.forEach(url=>URL.revokeObjectURL(url));preview52=[]}
function thumb52(node,f){
 if(!node.isConnected||!f)return;
 node.title=f.name;
 if(!photo(f)){node.textContent=f.type==="video/mp4"?"Видео":"PDF";return}
 const img=new Image(),url=URL.createObjectURL(f);preview52.push(url);img.alt=f.name;img.loading="lazy";img.src=url;node.replaceChildren(img)
}
async function library52(box){
 const files=new Map();
 for(const d of cache.drafts){
   if(root.hidden||!box.isConnected||currentTab!=="files")return;
   const list=asFiles(await media("get",null,d.id));
   for(const f of list)files.set([f.name,f.lastModified,f.size].join("|"),f)
 }
 if(!box.isConnected||currentTab!=="files")return;
 box.textContent=files.size?"":"Здесь появятся вложения из публикаций.";
 for(const f of files.values()){
   const b=document.createElement("button");b.className="file52";
   b.innerHTML='<span></span><b>'+e(f.name)+'</b><small>＋ Создать пост</small>';
   box.append(b);thumb52(b.firstChild,f);
   b.onclick=async()=>{b.disabled=true;try{const d=fresh();await media("put",f,d.id);cache.drafts.unshift(d);if(persist())shared?.mark("draft:"+d.id);open49(d)}catch{notify50("")("Не удалось добавить файл.","error")}finally{b.disabled=false}}
 }
}
function paint52(){
 const box=$("#pdrafts");if(!box)return;
 release52();
 box.onclick=null;
 const calendar=currentTab==="calendar",list=currentTab==="list",all=entries52();
 const rows=calendar?all.filter(x=>x.date.startsWith(selected52)):list?all.filter(x=>filter52==="all"||filter52===x.state).reverse():all.filter(x=>x.state==="draft").reverse();
 const message=calendar||list?(!secret49()?"Для истории канала подключите MAX в настройках поста.":error52||(loading52?"Обновляем историю…":"")):"";
 const status='<div class="sync52" role="status">'+e(message)+'</div>';
 if(currentTab==="files"){
   box.innerHTML='<div class="bar52"><strong>Мои файлы</strong><small>Вложения из этого браузера</small></div><div class="library52">Читаем файлы…</div>';
   const library=box.lastChild;library52(library).catch(()=>library.textContent="Не удалось открыть хранилище браузера.");return
 }
 const title=calendar?format52(selected52,{day:"numeric",month:"long",year:"numeric"}):list?"Все публикации":"Черновики";
 const filter='<select id="filter52" aria-label="Статус публикации">'+Object.entries({all:"Все статусы",...states52}).map(([k,v])=>option(k,v,filter52)).join("")+'</select>';
 box.innerHTML=status+(calendar?calendar52(all):"")+'<div class="bar52"><strong>'+title+' <small> · '+rows.length+'</small></strong>'+(calendar?control52("create","plus","Добавить пост",true):list?filter:"")+'</div><div class="cards52"></div>';
 if(list)$("#filter52").onchange=ev=>{filter52=ev.target.value;paint52()};
 const cards=box.lastChild;
 if(!rows.length)cards.innerHTML='<div class="empty52">'+(calendar?"На этот день пока нет постов.":list?"Публикаций с таким статусом пока нет.":"Сохранённых черновиков пока нет.")+'</div>';
 rows.forEach((r,i)=>{
   const {p,state,content}=r,card=document.createElement("article");
   const canCancel=["waiting","failed"].includes(state),editable=state==="draft"||p?.editable||state==="waiting"||(state==="failed"&&r.draft);
   const name=content?.title||r.title.slice(0,84),time=r.date?(calendar?r.date.slice(11):r.date.replace("T"," ")):"Без даты";
   const body=content?.body||"",hasText=body&&body!==name;
   card.className="card52";card.dataset.index=i;
   card.innerHTML='<div class="thumb52">'+icon52("draft")+'</div><div class="text52"><div><span class="tag52 '+state+'">'+states52[state]+'</span><small>'+e(time)+'</small></div><b>'+e(name)+'</b>'+
     (hasText?'<p>'+e(body)+'</p>':"")+(p?.error?'<small>'+e(p.error)+'</small>':"")+'</div>'+
     '<div class="tools52">'+(editable?control52("edit","draft","Редактировать"):"")+(content?control52("copy","copy","Дублировать"):"")+
     (canCancel?control52("cancel","remove",state==="failed"?"Снять с очереди":"Отменить публикацию"):state==="draft"||p?.removable?control52("remove","remove",p?"Удалить из MAX":"Удалить черновик"):"")+'</div>';
   cards.append(card);
   if(state==="waiting"&&p?.media){
     card.firstChild.title="Вложений в очереди: "+p.media;
     card.firstChild.textContent="📎 "+p.media;
   }else if(r.draft&&p?.media!==0){
     if(lazy54){card.firstChild.dataset.media54=r.id;lazy54.observe(card.firstChild)}
     else media("get",null,r.id).then(files=>thumb52(card.firstChild,asFiles(files)[0])).catch(()=>{})
   }
   if(hasText)card.querySelector("p").onclick=ev=>ev.currentTarget.classList.toggle("expanded")
 });
 box.onclick=async ev=>{
   const b=ev.target.closest("button");if(!b||b.disabled)return;
   const op=b.dataset.do;
   if(b.dataset.day){selected52=b.dataset.day;paint52();return}
   if(op==="create"){new52(selected52);return}
   if(["prev","next","back","forward","today"].includes(op)){
     const d=new Date(stamp52(selected52.slice(0,7)+"-01"));
     d.setUTCMonth(d.getUTCMonth()+(op==="next"?1:-1));
     selected52=op==="today"?today52():op==="back"||op==="forward"?shift52(selected52,op==="back"?-7:7):iso52(d);
     paint52();return
   }
   const r=rows[b.closest("article")?.dataset.index];if(!r)return;
   if(active50.has(r.id)||active50.has(r.p?.run))return notify50("")("Дождитесь окончания отправки.","error");
   if(op==="edit"&&r.state==="waiting")return openPlan62(r,b);
   if(op==="edit"&&(!r.p||r.p.run))return r.p?open49({...fresh(),...r.content},r.p):open49(r.content);
   b.disabled=true;
   try{
     if(op==="copy"){
       const d={...fresh(),...structuredClone(r.content),id:fresh().id,date:"",day52:selected52};
       delete d.sent49;delete d.plan49;
       let files;
       if(r.state==="waiting"){
         const saved=await maxCall("openPlan62",secret49(),r.id).catch(err=>{
           if(err.message?.includes("Неизвестная операция"))return null;
           throw err
         });
         if(!saved)files=await media("get",null,r.id);
         else{
           if(!saved.ok)throw Error();
           files=saved.files.map(f=>new File([Uint8Array.from(atob(f.data),c=>c.charCodeAt(0))],f.name,{type:f.type}));
           Object.assign(d,saved.draft,{id:d.id,date:"",day52:selected52});
         }
       }else files=await media("get",null,r.id);
       if((r.p?.media??(r.p&&!files?1:0))>asFiles(files).length&&!confirm("Часть вложений недоступна на этом устройстве. Создать копию с доступными файлами?"))return;
       if(asFiles(files).length&&r.p?.media!==0)await media("put",files,d.id);
       cache.drafts.unshift(d);if(persist())shared?.mark("draft:"+d.id);open49(d);return
     }
     if(op==="cancel"||(op==="edit"&&r.state==="failed")){
       if(op==="edit"&&!confirm("Снять пост с очереди и открыть черновик? После правок его нужно запланировать заново."))return;
       if(op==="cancel"&&!confirm("Снять «"+r.title.slice(0,60)+"» с очереди MAX?"))return;
       const res=await maxCall("cancel",secret49(),r.id);if(!res.ok)throw Error();
       if(r.draft){delete r.draft.plan49;if(persist())shared?.mark("draft:"+r.id)}
       data52.jobs=data52.jobs.filter(x=>x.id!==r.id);
       if(op==="edit"){open49(r.draft);return}
     }else if(op==="remove"&&r.p){
       if(!confirm("Удалить пост «"+r.title.slice(0,60)+"» из канала MAX у всех подписчиков? Отменить удаление нельзя."))return;
       const res=await maxCall("remove52",secret49(),r.p.run,r.p.rev);
       if(!res?.ok)throw Error();
       data52.published=data52.published.filter(x=>x.run!==r.p.run)
     }else if(op==="remove"){
       if(!confirm("Удалить черновик «"+r.title.slice(0,60)+"» и вложения? После синхронизации они исчезнут и у команды."))return;
       await media("delete",null,r.id);
       cache.drafts=cache.drafts.filter(x=>x.id!==r.id);if(persist())shared?.mark("draft:"+r.id,false,true)
     }
     paint52()
   }catch{notify50("")("Действие не подтверждено. Обновите список перед повтором.","error")}finally{b.disabled=false}
 }
}

function render(visible=false){
 const list50=visible&&$("#pdrafts");
 revision++;
 root.innerHTML=`<div class="ped">
<div class="head52"><div class="tabs52">${Object.entries({calendar:"Календарь",list:"Список",draft:"Черновики",files:"Мои файлы"}).map(([k,v])=>'<button data-tab49="'+k+'">'+icon52(k)+v+'</button>').join("")}</div><div class="tools52"><small>Иркутск · UTC+8</small>${control52("sync","refresh","Обновить")}<button id="pnew">${icon52("plus")}Создать пост</button></div></div>
<small data-shared56 role="status"></small><div id="pdrafts"></div>
<dialog id="editor49"><div class="editorTitle"><b>${editing?"Редактировать пост":"Создать пост"}</b><button id="exit49" aria-label="Закрыть">×</button></div>
<div class="pcard" id="pform">
${field("title","Название для команды",'maxlength="90" placeholder="В канал не попадёт"')}
 <div class="ptop"><b>Текст публикации</b><div><button data-wrap="b"><b>Ж</b></button> <button data-wrap="i"><i>К</i></button> <button data-wrap="emoji">🏠</button></div></div> <textarea id="pbody" data-field="body" aria-label="Текст публикации" maxlength="4000" rows="5" placeholder="Введите текст публикации…">${e(model.body)}</textarea>
<div class="ptop"><div class="pattach"><button data-accept="image/jpeg,image/png,image/webp">Фото</button><button data-accept="video/mp4">Видео</button><button data-accept="application/pdf">Файл</button></div><small id="pcounter"></small></div>
<input hidden id="pfile" type="file"><div id="pattached"></div>
<div class="punit"><div class="ptop"><b>Кнопки</b><div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" id="pcalc">＋ Калькулятор</button> <button id="padd">＋ Добавить кнопку</button></div></div><div id="prows"></div></div>
<div class="punit" ${editing&&!editing.queued?"hidden":""}><div class="ptop"><b>Время публикации</b><div class="ptabs" ${editing?.queued?'style="display:none"':""}><button id="pnow">Сейчас</button><button id="plater">Запланировать</button></div></div>
<div id="pdate">${field("date","Дата и время · Иркутск (UTC+8)",'type="datetime-local"')}<small>${editing?.queued?"Отмена правок не снимает публикацию с очереди.":"Отправка по времени Иркутска после подтверждения."}</small></div></div>
${field("erid","Маркировка рекламы (ERID)",'maxlength="100" placeholder="Если требуется"')}
<details class="punit" id="pextra"><summary>Дополнительные настройки</summary>

 <div class="pgrid"><label>Город объекта<select data-field="city">${["","Иркутск","Улан-Удэ","Владивосток"].map(x=>option(x,x||"Без привязки",model.city)).join("")}</select></label>${field("project","Жилой комплекс",'maxlength="80" list="mhprojects" placeholder="Название ЖК"')}</div> <datalist id="mhprojects">${[...new Set(["Фамилия","Весна","Смартаменты на Карла Маркса",...cache.drafts.map(x=>x.project)])].filter(Boolean).map(x=>option(x,x,"")).join("")}</datalist> ${field("developer","Застройщик",'maxlength="90" list="mhdev"')}<datalist id="mhdev">${[...new Set(cache.drafts.map(x=>x.developer))].filter(Boolean).map(x=>option(x,x,"")).join("")}</datalist><div class="ptop"><select id="pset" aria-label="Шаблон кнопок"><option value="">Выбрать набор</option>${Object.keys(sets).map(k=>option(k,k)).join("")}${cache.sets.map((s,i)=>option("saved"+i,s.name)).join("")}</select><button id="psave">Сохранить набор</button></div>
<label>Код подключения MAX<input type="password" id="maxCode" autocomplete="off" placeholder="mh35_pair"></label>
<button id="maxConnect">Подключить MAX</button> <button id="maxForget">Отключить MAX</button><small role="status" id="maxInfo"></small>
<button id="pboard">Открыть лиды →</button></details>
<div id="pview"><b>Предпросмотр MAX</b><div class="pchat"><div class="pbubble"><b>Маклер.Хаб</b><div id="pmedia"></div><div id="ptext"></div></div><div id="pkeys"></div></div>
<button id="pself">Отправить себе</button></div></div>
<footer class="editorBottom"><small id="pmsg" role="status"></small><div class="pactions"><button id="dismiss49">Отмена</button><button id="ppublish" class="pmain">Опубликовать</button></div></footer></dialog>
<dialog class="pcard" id="pselfDialog"><h3 id="pselfHeading">Отправить себе в MAX</h3>
<p id="pselfRecipient"></p>
<p id="pselfSummary"></p>
<details id="pselfSetup"><summary>Подключение Google Apps Script</summary>
<label>Код подключения из свойства mh35_pair<input id="pselfKey" type="password" autocomplete="off" placeholder="mh35_…"></label>
<small>Код действует в этой вкладке до её закрытия.</small>
<button id="pselfForget">Забыть подключение</button></details>
<p role="status" id="pselfStatus"></p>
<div class="pactions"><button id="pselfCancel">Отмена</button><button id="pselfGo" class="pmain">Отправить себе</button></div></dialog></div>`;
 if(list50){
   $("#pdrafts").replaceWith(list50);
   for(const b of root.querySelectorAll("[data-tab49]"))b.setAttribute("aria-pressed",String(b.dataset.tab49===currentTab));
 }
 shared?.paint();mountSelf35();
 if(window.team58)for(const el of [$("#maxCode").closest("label"),$("#maxConnect"),$("#maxForget"),$("#maxInfo"),$("#pselfSetup")])el.hidden=true;
 for(const tab of root.querySelectorAll("[data-tab49]"))tab.onclick=()=>tab49(tab.dataset.tab49);
 $("#exit49").onclick=$("#dismiss49").onclick=()=>$("#editor49").close();
 $("#editor49").onclose=()=>{shared?.schedule();$("#pview").querySelector("video")?.pause();tab49(currentTab)};
 $("#pnew").onclick=()=>new52(currentTab==="calendar"?selected52:today52());
 $('[data-do="sync"]').onclick=()=>{shared?.schedule();tab49(currentTab,true)};
 function plan(later){
 laterMode=editing?.queued||later&&!editing;$("#ppublish").textContent=label49();
 $("#pnow").setAttribute("aria-pressed",!later);$("#plater").setAttribute("aria-pressed",later);$("#pdate").hidden=!later;
 }
 plan(!!model.date);
 $("#pnow").onclick=()=>{plan(false);model.date="";$('[data-field="date"]').value="";save()};
 $("#plater").onclick=()=>{plan(true);$('[data-field="date"]').focus()};
 root.querySelectorAll("[data-accept]").forEach(b=>b.onclick=()=>{const f=$("#pfile");f.multiple=b.dataset.accept.startsWith("image");f.accept=b.dataset.accept;f.value="";f.click()});
 $("#maxConnect").onclick=async()=>{
   const secret=$("#maxCode").value.trim(), msg=$("#maxInfo");
   if(!/^mh35_[a-f0-9]{32}$/.test(secret)){msg.textContent="Проверьте код mh35_pair.";return}
   msg.textContent="Проверяем подключение…";
   try{
     const caps=await maxCall("check",secret);if(caps?.version===48)supported=48;
     sessionStorage.setItem("mh41_pair",secret);
     $("#pselfKey").value=secret;$("#maxCode").value="";
     msg.textContent="MAX подключён в этой вкладке.";
     window.dispatchEvent(new Event("mh-max-connected"));
   }catch(err){msg.textContent=err.message.includes("Apps Script")||err.message.includes("код")?err.message:"Не удалось подключить MAX. Проверьте развёртывание скрипта."}
 };
 $("#maxForget").onclick=()=>{$("#pselfForget").click();$("#maxCode").value="";$("#maxInfo").textContent="MAX отключён."};

 root.querySelectorAll("[data-field]").forEach(ctrl=>ctrl.oninput=()=>{
 model[ctrl.dataset.field]=ctrl.value;save();preview();
 });
 $("#pboard").onclick=()=>{$("#editor49").close();show("leads")};
 $("#pset").onchange=ev=>{const k=ev.target.value;if(!k)return;
 model.buttons=withPins63(sets[k]?sets[k].map(make):cache.sets[+k.slice(5)].buttons.map(b=>b.key==="redcat"?{...b,url:redcatURL}:structuredClone(b)));save();draw()};
 $("#psave").onclick=()=>{const name=prompt("Название набора");if(name?.trim()){cache.sets.push({name:name.trim(),buttons:structuredClone(model.buttons)});if(persist()&&shared)shared.mark("set:"+shared.setId(cache.sets.at(-1)));$("#pset").add(new Option(name.trim(),"saved"+(cache.sets.length-1)))}};
 $("#pcalc").onclick=()=>{
   const i=model.buttons.findIndex(isCalculator);
   if(i>=0){draw(i);return info("Калькулятор уже добавлен.")}
   if(model.buttons.length>=10)return info("В этом редакторе до 10 кнопок.");
   model.buttons.push(calculatorButton());save();draw(model.buttons.length-1)
 };
 $("#padd").onclick=()=>{if(model.buttons.length>=10)return info("В этом редакторе до 10 кнопок.");model.buttons.push(make("client"));save();draw(model.buttons.length-1)};
 root.querySelectorAll("[data-wrap]").forEach(btn=>btn.onclick=()=>{
 const a=$("#pbody"),k=btn.dataset.wrap,part=a.value.slice(a.selectionStart,a.selectionEnd)||"текст";
 const insert=k==="emoji"?"🏠":"<"+k+">"+part+"</"+k+">";
 if(a.value.length-a.selectionEnd+a.selectionStart+insert.length>4000)return;
 a.setRangeText(insert,a.selectionStart,a.selectionEnd,"end");a.focus();a.oninput()});
 $("#pfile").onchange=ev=>{
  const selected=Array.from(ev.target.files);ev.target.value="";
  if(selected.length)storeAlbum([...album,...selected],true)
 };
 mediaUnavailable=false;draw();const ver=revision;paintMedia([]);if(!visible)return;pendingMedia=true;
 if(editing){
  pendingMedia=false;
  if(editing.media){
   const keep=document.createElement("div");keep.id="keep49";keep.textContent="Вложения из канала ("+editing.media+"). Добавьте новые файлы для замены. ";
   const remove=document.createElement("button");remove.textContent="Убрать все вложения";remove.onclick=()=>{editing.media=0;keep.remove()};keep.append(remove);
   $("#pattached").before(keep);
  }
  return
 }
 media("get").then(async f=>{
   if(revision!==ver)return;
   const originals=asFiles(f);
   const reuse=recent50?.id===model.id&&recent50.files.length===originals.length&&originals.every((x,i)=>{
     const prev=recent50.files[i];return x.name===prev.name&&x.type===prev.type&&x.size===prev.size&&x.lastModified===prev.lastModified
   });
   const prev=reuse&&recent50.files;
   if(prev){
     for(let i=0;i<prev.length;i++){
       const [a,b]=await Promise.all([originals[i].arrayBuffer(),prev[i].arrayBuffer()]);
       const bytes=new Uint8Array(b);
       if(new Uint8Array(a).some((v,j)=>v!==bytes[j])){
         if(revision===ver)paintMedia(f);
         return
       }
     }
   }
   if(revision===ver)paintMedia(prev||f)
 }).catch(()=>{if(revision===ver){mediaUnavailable=true;info("Не удалось загрузить вложения. Проверьте подключение MAX и откройте пост заново.")}}).finally(()=>{if(revision===ver)pendingMedia=false})
}
const totalBytes=8*1024*1024;
const asFiles=value=>Array.isArray(value)?value:value?[value]:[];
const photo=f=>["image/jpeg","image/png","image/webp"].includes(f.type);
const limit=()=>model.buttons.length?11:12;
const bytesOf=list=>list.reduce((n,f)=>n+f.size,0);
let album=[],urls=[],dragIndex=null,mediaUnavailable=false;
async function compress(file,budget){
 if(!file.size||!photo(file))throw Error("Выберите непустые JPG, PNG или WebP.");
 const img=await createImageBitmap(file);
 try{
  let ratio=Math.min(1,2048/Math.max(img.width,img.height));
  if(ratio===1&&file.size<=budget&&(file.type!=="image/jpeg"||file.size<600*1024))return file;
  const canvas=document.createElement("canvas");
  for(let pass=0;pass<7;pass++){
   canvas.width=Math.max(1,Math.round(img.width*ratio));
   canvas.height=Math.max(1,Math.round(img.height*ratio));
   const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(img,0,0,canvas.width,canvas.height);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",pass===0 ? .89 : pass===1 ? .82 : .78));
   if(!blob)break;
   if(file.size<=budget&&blob.size>=file.size)return file;
   if(blob.size<=budget)return new File([blob],file.name.replace(/\.[^.]*$/,"")+".jpg",{type:"image/jpeg"});
   ratio*=Math.min(.9,Math.sqrt(budget/blob.size)*.98);
  }
  throw Error("Не удалось сжать фото. Выберите меньший файл.");
 }finally{img.close()}
}
async function storeAlbum(list,adding=false){
 recent50=null;
 if(pendingMedia)return info("Дождитесь сохранения вложений.");
 const ver=revision;
 pendingMedia=true;
 try{
  if(adding){
   if(list.length>limit())throw Error("Максимум "+limit()+" фото в этом посте.");
   if(!list.every(photo)){
    if(list.length!==1||!["video/mp4","application/pdf"].includes(list[0].type))throw Error("Видео или PDF добавляются отдельно. Сначала уберите прежние вложения.");
    if(!list[0].size||list[0].size>totalBytes)throw Error("Выберите непустой файл до 8 МБ.");
   }else{
    const out=[];
    const budget=Math.floor(totalBytes/list.length);
    for(const f of list){
     if(ver!==revision)return;
     info("Подготовка фото "+(out.length+1)+" из "+list.length+"…");
     out.push(album.includes(f)&&f.size<=budget?f:await compress(f,budget));
    }
    list=out;
   }
  }
  if(ver!==revision)return;
  if(!editing)await media(list.length?"put":"delete",list.length===1?list[0]:list);
  if(ver===revision){mediaUnavailable=false;paintMedia(list);if($("#keep49"))$("#keep49").hidden=!!list.length;save()}
 }catch(err){if(ver===revision)info(err instanceof DOMException?"Не удалось обработать файл или сохранить его в браузере.":err.message)}
 finally{if(ver===revision)pendingMedia=false}
}
function movePhoto(from,to){
 if(!Number.isInteger(from)||from===to||from<0||to<0||from>=album.length||to>=album.length)return;
 const next=album.slice();next.splice(to,0,next.splice(from,1)[0]);storeAlbum(next)
}
function paintMedia(value){
 urls.forEach(u=>URL.revokeObjectURL(u));urls=[];dragIndex=null;album=asFiles(value);
 const badge=$("#pattached"),node=$("#pmedia");badge.replaceChildren();node.replaceChildren();
 if(!album.length)return;
 if(album.every(photo))album.forEach(f=>encode50(f).catch(()=>{}));
 const grid=document.createElement("div");grid.className="albumGrid";
 if(photo(album[0])){
  const title=document.createElement("small");
  title.textContent="Фото · "+album.length+" · "+(bytesOf(album)/1048576).toFixed(1)+" МБ";
  badge.append(title);
  if(album.length<limit()){
   const add=document.createElement("button");add.textContent="＋ Добавить фото";
   add.onclick=()=>root.querySelector('[data-accept^="image"]').click();badge.append(add)
  }
  badge.append(grid);
 }
 album.forEach((f,i)=>{
  const tile=document.createElement("div"),bar=document.createElement("div");
  function button(label,title,action,disabled=false){
   const b=document.createElement("button");b.type="button";b.textContent=label;b.title=title;b.setAttribute("aria-label",title);b.disabled=disabled;b.onclick=action;bar.append(b)
  }
  if(photo(f)){
   tile.className="albumTile";tile.draggable=true;tile.ondragstart=ev=>{dragIndex=i;ev.dataTransfer.setData("text/plain",String(i));ev.dataTransfer.effectAllowed="move"};
   tile.ondragend=()=>{dragIndex=null};
   tile.ondragover=ev=>{if(dragIndex!==null)ev.preventDefault()};
   tile.ondrop=ev=>{ev.preventDefault();movePhoto(dragIndex,i);dragIndex=null};
   const img=document.createElement("img");img.alt="Фото "+(i+1);img.draggable=false;
   img.src=URL.createObjectURL(f);urls.push(img.src);node.append(img.cloneNode());tile.append(img);
   const order=document.createElement("span");order.textContent=i+1;tile.append(order);
   if(album.length>1){
    button("←","Переместить фото "+(i+1)+" влево",()=>movePhoto(i,i-1),!i);
    button("→","Переместить фото "+(i+1)+" вправо",()=>movePhoto(i,i+1),i===album.length-1)
   }
   grid.append(tile);tile.append(bar);
  }else{
   if(f.type==="video/mp4"){const v=document.createElement("video");v.src=URL.createObjectURL(f);urls.push(v.src);v.controls=true;node.append(v)}
   else node.textContent="PDF · "+f.name;
   badge.append(document.createTextNode(f.name),bar)
  }
  button(photo(f)?"×":"Убрать вложение","Убрать "+f.name,()=>storeAlbum(album.filter((_,k)=>k!==i)));
 })
}
function draw(open=-1){
 model.buttons=withPins63(model.buttons);
 const defaults=new Set(pinned().map(identity));
 function mark(btn,x){
   const on=defaults.has(identity(x));
   btn.setAttribute("aria-pressed",String(on));
   btn.textContent=on?"📌 Открепить":"Закрепить";
   btn.title=on?"Убрать из будущих постов":"Добавлять в новые посты";
 }
 $("#prows").innerHTML=model.buttons.map((x,i)=>`<details class="prow" ${open===i?"open":""}><summary><span>${e(x.text||"Кнопка "+(i+1))}</span> <button type="button" data-pin></button></summary><div class="ptop"><b>Порядок</b><div>${["↑","↓","Убрать из поста"].map((t,j)=>'<button data-move="'+j+'" '+((j===0&&!i)||(j===1&&i===model.buttons.length-1)?"disabled":"")+'>'+t+'</button>').join(" ")}</div></div>
 <div class="pgrid"><label>Действие<select data-k="key">${Object.entries(labels).map(([k,v])=>option(k,v,x.key)).join("")}</select></label><label>Подпись<input data-k="text" maxlength="60" value="${e(x.text)}"></label></div>
 ${x.key==="calculator"?"<small>Калькулятор откроется внутри MAX.</small>":x.key==="redcat"&&x.url===redcatURL?'<small>'+redcatURL+'</small>':x.key==="comments"?'<small>Откроется обсуждение этой публикации в MAX.</small>':auto(x.key)?'<small>Откроется форма MAX. Лид появится после отправки. Город и ЖК укажите в дополнительных настройках.</small>':'<label>Ссылка HTTPS<input data-k="url" placeholder="https://" value="'+e(x.url)+'"></label>'}</details>`).join("");
 root.querySelectorAll(".prow").forEach((row,i)=>{
 const x=model.buttons[i],pin=row.querySelector("[data-pin]");
 if(i<required63.length){
   pin.textContent="📌 Закреплено";
   pin.disabled=true;pin.title="Под каждым постом MAX";
   row.querySelectorAll("[data-move], [data-k]").forEach(el=>el.disabled=true);
   return;
 }
 if(i===required63.length)row.querySelector('[data-move="0"]').disabled=true;
 for(const option of row.querySelector('[data-k="key"]').options){
   if(required63.includes(option.value))option.disabled=true;
 }
 mark(pin,x);pin.onclick=ev=>{ev.preventDefault();ev.stopPropagation();togglePin(x,i)};
 row.querySelectorAll("[data-k]").forEach(c=>c.oninput=()=>{const k=c.dataset.k;if(k==="url"&&isCalculator({key:x.key,url:c.value})){c.value=x.url;return info("Калькулятор уже закреплён.")}if(k==="key"){if(x.text===labels[x.key])x.text=labels[c.value];x.url=make(c.value).url}x[k]=c.value;save();if(k==="key")draw(i);else {mark(pin,x);row.querySelector("summary span").textContent=x.text||"Без подписи";preview()}});
 row.querySelectorAll("[data-move]").forEach(b=>b.onclick=()=>{const n=+b.dataset.move;model.buttons.splice(i,1);if(n<2){model.buttons.splice(i+(n?1:-1),0,x);storePins(arrangePins(pinned()))}save();draw()});
 });preview()
}
function preview(){

 $("#pcounter").textContent=model.body.length+" / 4000";
 $("#ptext").innerHTML=e(model.body||"Здесь появится текст публикации").replace(/&#60;(\/?[bi])&#62;/g,"<$1>")+(model.erid?"<br>erid: "+e(model.erid):"");
 $("#pkeys").replaceChildren();
 model.buttons.forEach(x=>{
 const btn=document.createElement("button");btn.textContent=x.text||"Без подписи";
 btn.onclick=()=>{
 if(!auto(x.key)){try{const u=new URL(x.url);if(u.protocol!=="https:"||u.username||u.password)throw Error();window.open(u.href,"_blank","noopener,noreferrer")}catch{info("Укажите полную ссылку https://")}return}
 if(!save())return;
 info("Проверяйте кнопки в личном сообщении MAX.");
 };$("#pkeys").append(btn)
 })
}
new MutationObserver(()=>{
 if(root.hidden)release52();
 else if(!$("#editor49")?.open)tab49(currentTab)
}).observe(root,{attributes:true,attributeFilter:["hidden"]});
return ()=>{if($("#editor49")?.open)return;render();tab49(currentTab)};
};
