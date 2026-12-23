window.mountPosts=function({state,uid,sv,esc:e,show,maxCall}){
const root=document.getElementById("posts"),$=s=>root.querySelector(s);

const labels={irk:"Есть клиент в Иркутске",uud:"Есть клиент в Улан-Удэ",joint:"Совместная сделка",vvo:"Есть клиент во Владивостоке",bonus:"Программа «Бонус»",client:"Заявка по объекту",link:"Открыть ссылку",redcat:"Перейти в RedCat",manager:"Связаться с менеджером",file:"Открыть презентацию",comments:"Комментарии"};
const auto=k=>["irk","uud","joint","vvo","bonus","client","comments"].includes(k);
const sets={"Межгород":["irk","uud","joint"],"Иркутск":["irk","joint","file","redcat"],"Бонус":["bonus","manager"]};
const make=k=>({key:k,text:labels[k],url:""});
const fresh=()=>({id:crypto.randomUUID().replaceAll("-","").slice(0,16),title:"",body:"",city:"",project:"",developer:"",erid:"",date:"",buttons:[]});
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
  if($("#pmsg"))$("#pmsg").textContent="";
 return true
}
function media(mode,value){
 const id=model.id;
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
 function clearPending(){localStorage.removeItem(pendingKey());pending=null}
 pin.value=sessionStorage.getItem("mh41_pair")||"";
 const finish=(message)=>{busy=false;btn.disabled=false;$("#pselfCancel").disabled=false;status.textContent=message};
 $("#pselfCancel").onclick=()=>dialog.close();
 function offer(action){
   mode=action;
   if(pendingMedia){info("Дождитесь сохранения файла.");return}
   if(album.length>limit())return info("Для кнопок оставьте до 11 фотографий.");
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
   const secret=pin.value.trim();
     if(!/^mh35_[a-f0-9]{32}$/.test(secret)){
       $("#pselfSetup").hidden=false;$("#pselfSetup").open=true;throw Error("Укажите код mh35_pair.")
     }
     if(sessionStorage.getItem("mh41_pair")!==secret){sessionStorage.setItem("mh41_pair",secret);window.dispatchEvent(new Event("mh-max-connected"))}
   return {endpoint:"",secret};
 }
 function updatePublishControls(){
   const channel=mode==="channel";
   $("#pselfForget").hidden=true;
   btn.textContent=channel?label49():"Отправить себе";
   if(channel){
     $("#pselfHeading").textContent=editing?"Обновить пост в MAX":laterMode?"Запланировать публикацию":"Опубликовать в MAX";
     $("#pselfRecipient").textContent="Канал «Маклер.Хаб»"+(laterMode?" · "+model.date.replace("T"," ")+" · Иркутск":"");
   }
 }
 function sendHosted(payload,checking){
   status.textContent=checking?"Проверяем результат…":mode==="channel"?"Публикуем в MAX…":"Отправляем в MAX…";
   maxCall((payload.item.schedule||payload.item.editRun)?"write49":"publish",payload.secret,JSON.stringify(payload.item),checking===true).then(result=>{
     if(!dialog.isConnected)return;
     if(!result||result.request!==payload.item.request){
       finish("Ответ сервера не подтверждён. Проверьте MAX.");return;
     }
     finish(String(result.message||""));
     if(result.state==="ok"){clearPending();info(checking?"MAX принял предыдущее сообщение. Повторно не отправляли.":result.message);dialog.close();if(mode==="channel"){completed49(payload.item,result.message);return}}
     else if(checking&&["unknown","not_found"].includes(result.state)){
       clearPending();status.textContent="Доставка не подтверждена. Проверьте чат MAX перед повторной отправкой.";
     }
     else if(result.state==="error"||result.state==="not_found"){clearPending()}
     updatePublishControls();
   }).catch(err=>{
     if(!dialog.isConnected)return;
     finish((err.message.includes("Apps Script")||err.message.includes("код")?err.message:"Связь с MAX не подтверждена.")+" Проверьте MAX перед повтором.");
     updatePublishControls();
   });
 }
 btn.onclick=async()=>{
   if(busy)return;
   if(mode==="self"&&(pending=loadPending())){
     try{
       const cfg=settings();
       busy=true;btn.disabled=true;$("#pselfCancel").disabled=true;
       sendHosted({...cfg,item:pending.item},true);
     }catch(err){finish(err.message)}
     return;
   }
   busy=true;btn.disabled=true;$("#pselfCancel").disabled=true;status.textContent="Подготовка…";
   try{
     const cfg=settings();
     const files=album.slice();
     if(files.length>limit()||bytesOf(files)>totalBytes)throw Error("Проверьте количество и объём вложений.");
     // Старые обработчики могут пропустить неизвестные поля. Проверяем только самую новую нужную возможность.
     const required=model.buttons.some(b=>b.key==="comments")?46:files.length>1?45:model.buttons.some(b=>auto(b.key))?44:0;
     if(required>supported){
       const method={44:"forms",45:"album",46:"comments46"}[required];
       if(await maxCall(method,cfg.secret)!==true)throw Error("Обновите Apps Script и проверьте подключение MAX.");
       supported=required;
     }
     const item={id:model.id,title:model.title,city:model.city,project:model.project,body:model.body,erid:model.erid,buttons:model.buttons,request:crypto.randomUUID(),action:mode};
     item.developer=model.developer;
     if(mode==="channel"&&laterMode)item.schedule=Date.parse(model.date+":00+08:00");
     if(editing){item.editRun=editing.run;item.rev49=editing.rev;item.keepMedia=!!editing.media&&!files.length}
     const uploads=[];
     for(const f of files){
       const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(",")[1]);r.onerror=()=>reject(Error("Не удалось прочесть файл."));r.readAsDataURL(f)});
       uploads.push({name:f.name,type:f.type,data})
     }
     if(uploads.length===1)item.file=uploads[0];else if(uploads.length)item.files=uploads;
     pending={...cfg,item};
     remember();
     sendHosted(pending,false);
   }catch(err){finish(err.message)}
 }
}
let supported=0,pendingMedia=false;
let currentTab="draft",historyVersion=0,editing=null,laterMode=false;
const secret49=()=>sessionStorage.getItem("mh41_pair")||"";
const date49=at=>new Date(at).toLocaleString("ru-RU",{timeZone:"Asia/Irkutsk",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
const label49=()=>editing?"Сохранить и обновить в канале":laterMode?"Запланировать":"Опубликовать";
function open49(draft,entry=null){
 editing=entry;model=structuredClone(draft);
 render(true);$("#editor49").showModal();$("#editor49").scrollTop=0;
}
async function tab49(tab){
 currentTab=tab;
 const n=++historyVersion,box=$("#pdrafts"),code=secret49();
 for(const b of root.querySelectorAll("[data-tab49]"))b.setAttribute("aria-pressed",String(b.dataset.tab49===tab));
 const empty=t=>{box.textContent=t};
 box.replaceChildren();
 function row(title,details,handler){
  const b=document.createElement(handler?"button":"div");b.className="pditem";
  b.append(document.createTextNode(title||"Без названия"));
  const small=document.createElement("small");small.textContent=details;b.append(small);
  if(handler)b.onclick=handler;
  box.append(b);return b
 }
 if(tab==="draft"){
  const list=cache.drafts.filter(x=>!x.sent49&&!x.plan49);
  if(!list.length)empty("Здесь появятся сохранённые черновики.");
  for(const x of list)row(x.title||x.body.slice(0,70),[x.project,x.city,x.date?.replace("T"," "),x.buttons.length+" кнопок"].filter(Boolean).join(" · "),()=>open49(x));
  return
 }
 if(!code){empty("Подключите MAX в дополнительных настройках нового поста.");return}
 empty("Получаем публикации…");
 try{
  const result=await maxCall("history",code);
  if(n!==historyVersion||!box.isConnected||code!==secret49())return;
  box.replaceChildren();
  if(tab==="plan"){
   if(!result.jobs.length)empty("Запланированных постов нет.");
   for(const job of result.jobs.sort((a,b)=>a.at-b.at)){
    const state={waiting:"Запланировано",sending:"Отправляется",failed:"Ошибка",unknown:"Проверьте канал"}[job.state];
    row(job.title,[date49(job.at)+" · Иркутск",state,job.error].filter(Boolean).join(" · "));
    if(["waiting","failed"].includes(job.state)){
     const cancel=document.createElement("button");
     cancel.textContent=job.state==="failed"?"Снять с очереди":"Отменить публикацию";
     cancel.onclick=async()=>{
      if(!confirm("Снять этот пост с очереди?"))return;
      cancel.disabled=true;
      try{
       const r=await maxCall("cancel",code,job.id);
       if(!r.ok)throw Error();
       const draft=cache.drafts.find(x=>x.id===job.id);
       if(draft){delete draft.plan49;persist()}
       tab49("plan")
      }catch{cancel.disabled=false;cancel.textContent="Не удалось отменить. Обновите список."}
     };box.append(cancel)
    }
   }
  }else{
   if(!result.published.length)empty("В истории TEAM пока нет публикаций.");
   for(const entry of result.published.sort((a,b)=>b.at-a.at)){
    const tag=entry.editable?"Редактировать":entry.editor?"Срок редактирования истёк":"Архив";
    row(entry.editor?.title||entry.editor?.body.slice(0,64)||entry.title,date49(entry.at)+" · "+tag,entry.editable?()=>open49({...fresh(),...entry.editor},entry):null)
   }
  }
 }catch{if(n===historyVersion)empty("История недоступна. Обновите Apps Script до 4.9 и проверьте подключение MAX.")}
}
function completed49(item,message){
 const draft=cache.drafts.find(x=>x.id===item.id);
 if(draft){
  if(item.schedule)draft.plan49=true;
  else{draft.sent49=true;delete draft.plan49}
  persist()
 }
 currentTab=item.schedule?"plan":"published";$("#editor49").close();$("#notice49").textContent=message;
}

function render(visible=false){
 revision++;
 root.innerHTML=`<div class="ped">
<div class="ptop"><div class="ptabs"><button data-tab49="draft">Черновики</button><button data-tab49="plan">Запланированные</button><button data-tab49="published">Опубликованные</button></div><button id="pnew">＋ Новый пост</button></div>
<small id="notice49" role="status"></small><div id="pdrafts" class="pcard"></div>
<dialog id="editor49"><div class="editorTitle"><b>${editing?"Редактировать пост":"Создать пост"}</b><button id="exit49" aria-label="Закрыть">×</button></div>
<div class="pcard" id="pform">
${field("title","Название для команды",'maxlength="90" placeholder="В канал не попадёт"')}
 <div class="ptop"><b>Текст публикации</b><div><button data-wrap="b"><b>Ж</b></button> <button data-wrap="i"><i>К</i></button> <button data-wrap="emoji">🏠</button></div></div> <textarea id="pbody" data-field="body" aria-label="Текст публикации" maxlength="4000" rows="5" placeholder="Введите текст публикации…">${e(model.body)}</textarea>
<div class="ptop"><div class="pattach"><button data-accept="image/jpeg,image/png,image/webp">Фото</button><button data-accept="video/mp4">Видео</button><button data-accept="application/pdf">Файл</button></div><small id="pcounter"></small></div>
<input hidden id="pfile" type="file"><div id="pattached"></div>
<div class="punit"><div class="ptop"><b>Кнопки</b><button id="padd">＋ Добавить кнопку</button></div><div id="prows"></div></div>
<div class="punit" ${editing?"hidden":""}><div class="ptop"><b>Время публикации</b><div class="ptabs"><button id="pnow">Сейчас</button><button id="plater">Запланировать</button></div></div>
<div id="pdate">${field("date","Дата и время · Иркутск (UTC+8)",'type="datetime-local"')}<small>Отправка по времени Иркутска после подтверждения.</small></div></div>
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
 mountSelf35();
 for(const tab of root.querySelectorAll("[data-tab49]"))tab.onclick=()=>tab49(tab.dataset.tab49);
 $("#exit49").onclick=$("#dismiss49").onclick=()=>$("#editor49").close();
 $("#editor49").onclose=()=>{$("#pview").querySelector("video")?.pause();tab49(currentTab)};
 $("#pnew").onclick=()=>open49(fresh());
 function plan(later){
 laterMode=later&&!editing;$("#ppublish").textContent=label49();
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
 model.buttons=sets[k]?sets[k].map(make):structuredClone(cache.sets[+k.slice(5)].buttons);save();draw()};
 $("#psave").onclick=()=>{const name=prompt("Название набора");if(name?.trim()){cache.sets.push({name:name.trim(),buttons:structuredClone(model.buttons)});persist();$("#pset").add(new Option(name.trim(),"saved"+(cache.sets.length-1)))}};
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
 draw();const ver=revision;paintMedia([]);if(!visible)return;pendingMedia=true;
 if(editing){
  pendingMedia=false;
  if(editing.media){
   const keep=document.createElement("div");keep.id="keep49";keep.textContent="Вложения из канала ("+editing.media+"). Добавьте новые файлы для замены. ";
   const remove=document.createElement("button");remove.textContent="Убрать все вложения";remove.onclick=()=>{editing.media=0;keep.remove()};keep.append(remove);
   $("#pattached").before(keep);
  }
  return
 }
 media("get").then(f=>{if(revision===ver)paintMedia(f)}).catch(()=>{if(revision===ver)info("Хранилище вложений недоступно.")}).finally(()=>{if(revision===ver)pendingMedia=false})
}
const totalBytes=8*1024*1024;
const asFiles=value=>Array.isArray(value)?value:value?[value]:[];
const photo=f=>["image/jpeg","image/png","image/webp"].includes(f.type);
const limit=()=>model.buttons.length?11:12;
const bytesOf=list=>list.reduce((n,f)=>n+f.size,0);
let album=[],urls=[],dragIndex=null;
async function compress(file,budget){
 if(!file.size||!photo(file))throw Error("Выберите непустые JPG, PNG или WebP.");
 const img=await createImageBitmap(file);
 try{
  let ratio=Math.min(1,2400/Math.max(img.width,img.height));
  if(ratio===1&&file.size<=budget)return file;
  const canvas=document.createElement("canvas");
  for(let pass=0;pass<7;pass++){
   canvas.width=Math.max(1,Math.round(img.width*ratio));
   canvas.height=Math.max(1,Math.round(img.height*ratio));
   const ctx=canvas.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(img,0,0,canvas.width,canvas.height);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",pass===0 ? .89 : pass===1 ? .82 : .78));
   if(!blob)break;
   if(blob.size<=budget)return new File([blob],file.name.replace(/\.[^.]*$/,"")+".jpg",{type:"image/jpeg"});
   ratio*=Math.min(.9,Math.sqrt(budget/blob.size)*.98);
  }
  throw Error("Не удалось сжать фото. Выберите меньший файл.");
 }finally{img.close()}
}
async function storeAlbum(list,adding=false){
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
  if(ver===revision){paintMedia(list);if($("#keep49"))$("#keep49").hidden=!!list.length;save()}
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
 $("#prows").innerHTML=model.buttons.map((x,i)=>`<details class="prow" ${open===i?"open":""}><summary>${e(x.text||"Кнопка "+(i+1))}</summary><div class="ptop"><b>Порядок</b><div>${["↑","↓","Удалить"].map((t,j)=>'<button data-move="'+j+'" '+((j===0&&!i)||(j===1&&i===model.buttons.length-1)?"disabled":"")+'>'+t+'</button>').join(" ")}</div></div>
 <div class="pgrid"><label>Действие<select data-k="key">${Object.entries(labels).map(([k,v])=>option(k,v,x.key)).join("")}</select></label><label>Подпись<input data-k="text" maxlength="60" value="${e(x.text)}"></label></div>
 ${x.key==="comments"?'<small>Откроется обсуждение этой публикации в MAX.</small>':auto(x.key)?'<small>Откроется форма MAX. Лид появится после отправки. Город и ЖК укажите в дополнительных настройках.</small>':'<label>Ссылка HTTPS<input data-k="url" placeholder="https://" value="'+e(x.url)+'"></label>'}</details>`).join("");
 root.querySelectorAll(".prow").forEach((row,i)=>{
 const x=model.buttons[i];
 row.querySelectorAll("[data-k]").forEach(c=>c.oninput=()=>{const k=c.dataset.k;if(k==="key"){if(x.text===labels[x.key])x.text=labels[c.value];x.url=""}x[k]=c.value;save();if(k==="key")draw(i);else {row.querySelector("summary").textContent=x.text||"Без подписи";preview()}});
 row.querySelectorAll("[data-move]").forEach(b=>b.onclick=()=>{const n=+b.dataset.move;model.buttons.splice(i,1);if(n<2)model.buttons.splice(i+(n?1:-1),0,x);save();draw()});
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
return ()=>{render();tab49("draft")};
};
