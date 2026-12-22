window.mountPosts=function({state,uid,sv,esc:e,show,maxCall}){
const root=document.getElementById("posts"),$=s=>root.querySelector(s);

const labels={irk:"Есть клиент в Иркутске",uud:"Есть клиент в Улан-Удэ",joint:"Совместная сделка",vvo:"Есть клиент во Владивостоке",bonus:"Программа «Бонус»",client:"Заявка по объекту",link:"Открыть ссылку",redcat:"Перейти в RedCat",manager:"Связаться с менеджером",file:"Открыть презентацию",comments:"Комментарии"};
const auto=k=>["irk","uud","joint","vvo","bonus","client"].includes(k);
const sets={"Межгород":["irk","uud","joint"],"Иркутск":["irk","joint","file","redcat"],"Бонус":["bonus","manager"]};
const make=k=>({key:k,text:labels[k],url:""});
const fresh=()=>({id:crypto.randomUUID().replaceAll("-","").slice(0,16),title:"",body:"",city:"",project:"",developer:"",erid:"",date:"",buttons:[]});
const storeKey="mh_max_drafts34";
let cache={drafts:[],sets:[]};
try{
 const saved=JSON.parse(localStorage.getItem(storeKey));
 if(Array.isArray(saved?.drafts)&&Array.isArray(saved.sets))cache=saved;
}catch{}
let model=cache.drafts[0]||fresh(),mediaUrl="",revision=0;
function persist(){
 try{localStorage.setItem(storeKey,JSON.stringify(cache));return true}catch{alert("Не удалось сохранить. Проверьте место в браузере.");return false}
}
function save(){
 const i=cache.drafts.findIndex(x=>x.id===model.id);
 if(i<0)cache.drafts.unshift(model);else cache.drafts[i]=model;
 if(!persist())return false;
 if($("#plist"))$("#plist").textContent="Черновики · "+cache.drafts.length; if($("#pmsg"))$("#pmsg").textContent="Сохранено в браузере";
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
function info(txt){$("#pmsg").textContent=txt;if($("#pview").open)$("#pnote").textContent=txt}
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
   if(!model.body.trim()&&!$("#pattached").textContent){info("Добавьте текст или вложение.");$("#pbody").focus();return}
   if(model.body.length+(model.erid?7+model.erid.length:0)>4096){info("Сократите текст до 4096 символов с учётом ERID.");return}
   if(model.date&&mode==="channel"){info("Публикация по расписанию пока недоступна. Выберите «Сейчас».");return}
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
   $("#pselfSetup").hidden=mode==="channel"&&connected;
   $("#pselfSetup").open=!connected;

   status.textContent=pending?"Есть ранее отправленный запрос. Можно проверить его статус.":"";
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
     sessionStorage.setItem("mh41_pair",secret);window.dispatchEvent(new Event("mh-max-connected"));
   return {endpoint:"",secret};
 }
 function updatePublishControls(){
   const channel=mode==="channel";
   $("#pselfCheckInline").hidden=channel;

   $("#pselfReset").hidden=channel;
   $("#pselfForget").hidden=channel;
   $("#pselfDeliveryHint").hidden=channel;
   btn.textContent=channel?"Опубликовать":"Отправить себе";
 }
 function statusRequest(){
   const cfg=settings();
   if(pending && pending.endpoint===cfg.endpoint){
     return {...cfg,item:{id:pending.item.id,action:pending.item.action,request:pending.item.request}};
   }
   return {...cfg,lookupOnly:true,item:{id:model.id,action:mode,request:crypto.randomUUID()}};
 }
 function sendHosted(payload,checking){
   status.textContent=checking?"Проверяем результат…":mode==="channel"?"Публикуем в MAX…":"Отправляем в MAX…";
   maxCall("publish",payload.secret,JSON.stringify(payload.item),checking===true).then(result=>{
     if(!dialog.isConnected)return;
     if(!result||result.request!==payload.item.request){
       finish("Ответ сервера не подтверждён. Проверьте MAX.");return;
     }
     finish(String(result.message||""));
     if(result.state==="ok"){clearPending();info(result.message);dialog.close()}
     else if(result.state==="error"||result.state==="not_found"){clearPending()}
     updatePublishControls();
   }).catch(err=>{
     if(!dialog.isConnected)return;
     finish((err.message.includes("Apps Script")||err.message.includes("код")?err.message:"Связь с MAX не подтверждена.")+" Проверьте MAX перед повтором.");
     updatePublishControls();
   });
 }
 $("#pselfCheckInline").onclick=()=>{
   if(busy)return;
   try{
     pending=statusRequest();remember();
     busy=true;btn.disabled=true;$("#pselfCancel").disabled=true;
     sendHosted(pending,true);
   }catch(err){finish(err.message)}
 };
 $("#pselfReset").onclick=()=>{
   if(busy)return;
   if(confirm("Ты проверил канал или личный чат MAX? Начать новый запрос можно после проверки.")){
     clearPending();status.textContent="Можно отправить новый запрос. Уже опубликованный черновик защищён от дублей.";updatePublishControls();
   }
 };
 btn.onclick=async()=>{
   if(busy)return;
   if(pending&&mode==="self"){
     status.textContent="Есть неподтверждённый запрос. Нажмите «Проверить статус».";return;
   }
   busy=true;btn.disabled=true;$("#pselfCancel").disabled=true;status.textContent="Подготовка…";
   try{
     const cfg=settings();
     if(model.buttons.some(b=>auto(b.key))){
       try{if(await maxCall("forms",cfg.secret)!==true)throw Error()}
       catch{throw Error("Для кнопок заявок подключите Apps Script 4.4 и проверьте код MAX.")}
     }
     const f=await media("get");
     if(f&&(!f.size||f.size>8*1024*1024))throw Error("Выберите непустой файл до 8 МБ.");
     const item={id:model.id,title:model.title,city:model.city,project:model.project,body:model.body,erid:model.erid,buttons:model.buttons,request:crypto.randomUUID(),action:mode};
     if(f){
       const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(",")[1]);r.onerror=()=>reject(Error("Не удалось прочесть файл."));r.readAsDataURL(f)});
       item.file={name:f.name,type:f.type,data}
     }
     pending={...cfg,item};
     remember();
     sendHosted(pending,false);
   }catch(err){finish(err.message)}
 }
}
let pendingMedia=false;
function render(){
 revision++;
 root.innerHTML=`<div class="ped">
<div class="ptop"><div class="ptabs"><button id="pedit" aria-pressed="true">Редактор</button><button id="plist" aria-pressed="false">Черновики · ${cache.drafts.length}</button></div><button id="pnew">＋ Новый пост</button></div>
<div id="pdrafts" class="pcard" hidden></div>
<div class="pcard" id="pform">
 <div class="ptop"><b>Текст публикации</b><div><button data-wrap="b"><b>Ж</b></button> <button data-wrap="i"><i>К</i></button> <button data-wrap="emoji">🏠</button></div></div> <textarea id="pbody" data-field="body" aria-label="Текст публикации" maxlength="4096" rows="5" placeholder="Введите текст публикации…">${e(model.body)}</textarea>
<div class="ptop"><div class="pattach"><button data-accept="image/jpeg,image/png,image/webp">Фото</button><button data-accept="video/mp4">Видео</button><button data-accept="application/pdf">Файл</button></div><small id="pcounter"></small></div>
<input hidden id="pfile" type="file"><div id="pattached"></div>
<div class="punit"><div class="ptop"><b>Кнопки</b><button id="padd">＋ Добавить кнопку</button></div><div id="prows"></div></div>
<div class="punit"><div class="ptop"><b>Время публикации</b><div class="ptabs"><button id="pnow">Сейчас</button><button id="plater">Запланировать</button></div></div>
<div id="pdate">${field("date","Дата и время · Иркутск (UTC+8)",'type="datetime-local"')}<small>Дата сохранится в черновике. Автоотправка отключена.</small></div></div>
<details class="punit" id="pextra"><summary>Дополнительные настройки</summary>
<div class="pgrid">${field("title","Название для команды",'maxlength="90"')}${field("erid","ERID",'maxlength="100"')}</div>
 <div class="pgrid"><label>Город объекта<select data-field="city">${["","Иркутск","Улан-Удэ","Владивосток"].map(x=>option(x,x||"Без привязки",model.city)).join("")}</select></label>${field("project","Жилой комплекс",'maxlength="80" list="mhprojects" placeholder="Название ЖК"')}</div> <datalist id="mhprojects">${[...new Set(["Фамилия","Весна","Смартаменты на Карла Маркса",...cache.drafts.map(x=>x.project)])].filter(Boolean).map(x=>option(x,x,"")).join("")}</datalist> ${field("developer","Застройщик",'maxlength="90" list="mhdev"')}<datalist id="mhdev">${[...new Set(cache.drafts.map(x=>x.developer))].filter(Boolean).map(x=>option(x,x,"")).join("")}</datalist><div class="ptop"><select id="pset" aria-label="Шаблон кнопок"><option value="">Выбрать набор</option>${Object.keys(sets).map(k=>option(k,k)).join("")}${cache.sets.map((s,i)=>option("saved"+i,s.name)).join("")}</select><button id="psave">Сохранить набор</button></div>
<label>Код подключения MAX<input type="password" id="maxCode" autocomplete="off" placeholder="mh35_pair"></label>
<button id="maxConnect">Подключить MAX</button> <button id="maxForget">Отключить MAX</button><small role="status" id="maxInfo"></small>
<button id="pboard">Открыть лиды →</button></details>
<div class="pactions"><button id="ppreview" hidden style="display:none">Предпросмотр</button><button id="pkeep" hidden style="display:none">Сохранить</button><button id="pself" class="pmain">Отправить себе в MAX</button><button id="ppublish">Опубликовать</button></div>
<div class="pfoot"><small id="pmsg" role="status"></small></div>
</div>
<dialog class="pcard" id="pselfDialog"><h3 id="pselfHeading">Отправить себе в MAX</h3>
<p id="pselfRecipient"></p>
<p id="pselfSummary"></p>
<details id="pselfSetup"><summary>Подключение Google Apps Script</summary>
<label>Код подключения из свойства mh35_pair<input id="pselfKey" type="password" autocomplete="off" placeholder="mh35_…"></label>
<small>Код действует в этой вкладке до её закрытия.</small>
<button id="pselfForget">Забыть подключение</button></details>
<small id="pselfDeliveryHint">Файл до 8 МБ. Результат появится здесь.</small>
<p role="status" id="pselfStatus"></p><button id="pselfCheckInline">Проверить статус</button><button id="pselfReset">Начать новый запрос после проверки</button>
<div class="pactions"><button id="pselfCancel">Отмена</button><button id="pselfGo" class="pmain">Отправить себе</button></div></dialog><dialog id="pview" class="pcard"><div class="ptop"><b>Предпросмотр MAX</b><button id="pclose" aria-label="Закрыть">×</button></div>
 <div class="pchat"><div class="pbubble"><b>Маклер.Хаб</b><div id="pmedia"></div><div id="ptext"></div></div><div id="pkeys"></div></div> <p class="phelp">Проверяйте кнопки в личном сообщении MAX.</p><small id="pnote" role="status"></small><button id="pgoto">Открыть лиды →</button></dialog></div>`;
 mountSelf35();
 function tab(list){
 $("#pform").hidden=list;$("#pdrafts").hidden=!list;
 $("#pedit").setAttribute("aria-pressed",!list);$("#plist").setAttribute("aria-pressed",list);
 if(list){
 $("#pdrafts").innerHTML=cache.drafts.map(x=>'<button class="pditem">'+e(x.title||x.body.slice(0,65)||"Без названия")+'<small>'+e([x.city,x.project,x.date?.replace("T"," "),x.buttons.length+" кнопок"].filter(Boolean).join(" · "))+'</small></button>').join("")||"Здесь появятся сохранённые посты.";
 root.querySelectorAll(".pditem").forEach((b,i)=>b.onclick=()=>{model=cache.drafts[i];render()})
 }}
 $("#plist").onclick=()=>tab(true);$("#pedit").onclick=()=>tab(false);
 function plan(later){
 $("#pnow").setAttribute("aria-pressed",!later);$("#plater").setAttribute("aria-pressed",later);$("#pdate").hidden=!later;
 }
 plan(!!model.date);
 $("#pnow").onclick=()=>{plan(false);model.date="";$('[data-field="date"]').value="";save()};
 $("#plater").onclick=()=>{plan(true);$('[data-field="date"]').focus()};
 $("#ppreview").onclick=()=>{preview();$("#pnote").textContent="";$("#pview").showModal()};
 $("#pclose").onclick=()=>$("#pview").close();
 $("#pgoto").onclick=()=>{$("#pview").close();show("leads")};
 $("#pview").onclose=()=>$("#pview").querySelector("video")?.pause();
 root.querySelectorAll("[data-accept]").forEach(b=>b.onclick=()=>{const f=$("#pfile");f.accept=b.dataset.accept;f.value="";f.click()});
 $("#maxConnect").onclick=async()=>{
   const secret=$("#maxCode").value.trim(), msg=$("#maxInfo");
   if(!/^mh35_[a-f0-9]{32}$/.test(secret)){msg.textContent="Проверьте код mh35_pair.";return}
   msg.textContent="Проверяем подключение…";
   try{
     await maxCall("check",secret);
     sessionStorage.setItem("mh41_pair",secret);
     $("#pselfKey").value=secret;$("#maxCode").value="";
     msg.textContent="MAX подключён в этой вкладке.";
     window.dispatchEvent(new Event("mh-max-connected"));
   }catch(err){msg.textContent=err.message.includes("Apps Script")||err.message.includes("код")?err.message:"Не удалось подключить MAX. Проверьте развёртывание скрипта."}
 };
 $("#maxForget").onclick=()=>{$("#pselfForget").click();$("#maxCode").value="";$("#maxInfo").textContent="MAX отключён."};

 $("#pnew").onclick=()=>{model=fresh();render();root.scrollIntoView()};
 root.querySelectorAll("[data-field]").forEach(ctrl=>ctrl.oninput=()=>{
 model[ctrl.dataset.field]=ctrl.value;save();preview();
 });
 $("#pkeep").onclick=()=>{if(save()){render();info("Черновик сохранён")}};
 $("#pboard").onclick=()=>show("leads");
 $("#pset").onchange=ev=>{const k=ev.target.value;if(!k)return;
 model.buttons=sets[k]?sets[k].map(make):structuredClone(cache.sets[+k.slice(5)].buttons);save();draw()};
 $("#psave").onclick=()=>{const name=prompt("Название набора");if(name?.trim()){cache.sets.push({name:name.trim(),buttons:structuredClone(model.buttons)});persist();render()}};
 $("#padd").onclick=()=>{if(model.buttons.length>=10)return info("В этом редакторе до 10 кнопок.");model.buttons.push(make("client"));save();draw(model.buttons.length-1)};
 root.querySelectorAll("[data-wrap]").forEach(btn=>btn.onclick=()=>{
 const a=$("#pbody"),k=btn.dataset.wrap,part=a.value.slice(a.selectionStart,a.selectionEnd)||"текст";
 const insert=k==="emoji"?"🏠":"<"+k+">"+part+"</"+k+">";
 if(a.value.length-a.selectionEnd+a.selectionStart+insert.length>4096)return;
 a.setRangeText(insert,a.selectionStart,a.selectionEnd,"end");a.focus();a.oninput()});
 $("#pfile").onchange=async ev=>{
 const f=ev.target.files[0],ver=revision;if(!f)return;
 if(f.size>8*1024*1024||!["image/jpeg","image/png","image/webp","video/mp4","application/pdf"].includes(f.type)){ev.target.value="";return info("Выберите JPG, PNG, WebP, MP4 или PDF до 8 МБ.")}
 pendingMedia=true;try{await media("put",f);if(ver===revision){save();paintMedia(f)}}catch{info("Не удалось сохранить вложение.")}finally{pendingMedia=false}};
 draw();const ver=revision;paintMedia(null);media("get").then(f=>{if(revision===ver)paintMedia(f)}).catch(()=>info("Хранилище вложений недоступно."))
}
function paintMedia(f){
 if(mediaUrl)URL.revokeObjectURL(mediaUrl);
 const badge=$("#pattached");badge.replaceChildren();const node=$("#pmedia");node.replaceChildren();if(!f)return;
 const item=document.createElement(f.type.startsWith("image")?"img":f.type==="video/mp4"?"video":"span");
 if(item.tagName==="SPAN")item.textContent="PDF · "+f.name;
 else {mediaUrl=URL.createObjectURL(f);item.src=mediaUrl;item.controls=true}
 const generation=revision;const del=document.createElement("button");del.textContent="Убрать вложение";del.onclick=async()=>{await media("delete");if(revision!==generation)return;$("#pfile").value="";paintMedia(null)};
 node.append(item);badge.append(document.createTextNode(f.name),del)
}
function draw(open=-1){
 $("#prows").innerHTML=model.buttons.map((x,i)=>`<details class="prow" ${open===i?"open":""}><summary>${e(x.text||"Кнопка "+(i+1))}</summary><div class="ptop"><b>Порядок</b><div>${["↑","↓","Удалить"].map((t,j)=>'<button data-move="'+j+'" '+((j===0&&!i)||(j===1&&i===model.buttons.length-1)?"disabled":"")+'>'+t+'</button>').join(" ")}</div></div>
 <div class="pgrid"><label>Действие<select data-k="key">${Object.entries(labels).map(([k,v])=>option(k,v,x.key)).join("")}</select></label><label>Подпись<input data-k="text" maxlength="60" value="${e(x.text)}"></label></div>
 ${auto(x.key)?'<small>Откроется форма MAX. Лид появится после отправки. Город и ЖК укажите в дополнительных настройках.</small>':'<label>Ссылка HTTPS<input data-k="url" placeholder="https://" value="'+e(x.url)+'"></label>'}</details>`).join("");
 root.querySelectorAll(".prow").forEach((row,i)=>{
 const x=model.buttons[i];
 row.querySelectorAll("[data-k]").forEach(c=>c.oninput=()=>{const k=c.dataset.k;if(k==="key"){if(x.text===labels[x.key])x.text=labels[c.value];x.url=""}x[k]=c.value;save();if(k==="key")draw(i);else {row.querySelector("summary").textContent=x.text||"Без подписи";preview()}});
 row.querySelectorAll("[data-move]").forEach(b=>b.onclick=()=>{const n=+b.dataset.move;model.buttons.splice(i,1);if(n<2)model.buttons.splice(i+(n?1:-1),0,x);save();draw()});
 });preview()
}
function preview(){

 $("#pcounter").textContent=model.body.length+" / 4096";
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
return render;
};
