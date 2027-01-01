window.mountLeads=function({shared,state,uid,sv:saveTeam,esc:e,nm,maxCall,ready}){
const root=document.getElementById("leads"), stages=["Новый","Связались","Обработан","Зарегистрирован в RedCat"],colors=["#5eaff7","#e7ac49","#b295ed","#39be93"], cities=["Иркутск","Улан-Удэ","Владивосток","Уточнить"],sources=["Телефон","Телефон · 650099","Телефон · мобильный Аюны","MAX","Telegram","Сайт","Instagram","Личная встреча"], kinds=["Клиент","Совместная сделка","Бонус"];
const filters={},dlg=document.createElement("dialog");
dlg.id="leadEditor";document.body.append(dlg);
let board=true;

let syncMessage="MAX · ожидание синхронизации";
let syncing=false,lastAttempt=0,revision48=null,delay54=8000,leadTimer54;
function schedule54(){
 clearTimeout(leadTimer54);
 if(document.hidden||!navigator.onLine||!pair())return;
 leadTimer54=setTimeout(()=>syncLive(),Math.max(1500,(root.hidden?20000:delay54)-(Date.now()-lastAttempt)));
}
new MutationObserver(()=>{if(!root.hidden)syncLive(true);else schedule54()}).observe(root,{attributes:true,attributeFilter:["hidden"]});

const editingKeys=new Set(),deletedKeys=new Set();
let mutationVersion=0;
function removeLeadTask(id){
 const tasks=state().tasks;
 const kept=tasks.filter(task=>task.leadId!==id);
 if(kept.length===tasks.length)return false;
 tasks.splice(0,tasks.length,...kept);
 return true;
}
function applyDeletedKeys(keys){
 let changed=false,taskChanged=false;
 for(const key of keys){
   deletedKeys.add(key);
   const id=maxId(key);
   const index=rows().findIndex(row=>row.serverKey===key);
   if(index!==-1){
     taskChanged=removeLeadTask(rows()[index].id)||taskChanged;
     rows().splice(index,1);
     changed=true;
   }
   taskChanged=removeLeadTask(id)||taskChanged;
 }
 if(taskChanged)saveTeam();
 return changed;
}
function showSync(message){
 syncMessage=message;
 const node=root.querySelector("#lmaxStatus");if(node)node.textContent=message;
}
const rpcLead=(method,secret,...args)=>secret==="board"?shared.leadCall(method,secret,...args):maxCall(method,secret,...args);
function pair(){return shared?.boardMode?.()?"board":(window.team58?.user||sessionStorage.getItem("mh41_pair"))||""}
// Один и тот же лид в разных браузерах должен создавать задачу с одним ID.
function maxId(key){
 let h=0;
 for(const c of key)h=(h*31+c.charCodeAt(0))%100000000000000;
 return 500000000000000+h;
}
function applyLiveRows(list){
 let dirty=false,taskChanged=false;
 if(!list.length)return false;
 const byKey=new Map(rows().map(x=>[x.serverKey,x])),byEvent=new Map(rows().map(x=>[x.eventKey,x]));
 for(let live of list){
   if(!live||!live.key||deletedKeys.has(live.key)||!live.fields||!Number.isSafeInteger(live.revision))continue;
   const old=byKey.get(live.key)||(live.eventKey&&byEvent.get(live.eventKey));
   if(old&&Number.isSafeInteger(old.serverRev)&&old.serverRev>=live.revision)continue;
   if(!old&&(!state().team.some(m=>m.id===live.fields.owner))){
     // При отсутствии сотрудника используем доступного ответственного на этой доске.
     live={...live,fields:{...live.fields,owner:members()[0]?.[0]||"zh"}};
   }
   const row={...old,...live.fields,id:old?.id||maxId(live.key),serverKey:live.key,serverRev:live.revision,eventKey:live.eventKey,post:live.post,postTitle:live.postTitle,created:live.created,history:live.history||[]};
   if(old)rows()[rows().indexOf(old)]=row;else rows().unshift(row);
   if(syncTask(row,old))taskChanged=true;
   dirty=true;
 }
 if(taskChanged)saveTeam();
 return dirty;
}
async function syncLive(force=false){
 if(document.hidden||!navigator.onLine||syncing)return;
 if(!ready()||editingKeys.size||dlg.open){schedule54();return}
 const secret=pair();
 if(!secret){showSync("Лиды · ожидаем связь с общей базой");return}
 if(Date.now()-lastAttempt<(force?1500:root.hidden?30000:delay54)){schedule54();return}
 syncing=true;lastAttempt=Date.now();const requestVersion=mutationVersion;
 try{
   const fallback=()=>rpcLead("list",secret,revision48);
   const result=await (shared?.poll?shared.poll(revision48,fallback):fallback());
   if(!result&&secret==="board"){
     delay54=10000;
     showSync("MAX · ожидаем данные общей базы");
     return
   }
   if(!result||!Array.isArray(result.leads))throw Error("Invalid result");
   // Не подменяем карточки, пока сотрудник заполняет форму.
   if(secret!==pair()||dlg.open||editingKeys.size||requestVersion!==mutationVersion)return;
   const removed=applyDeletedKeys(Array.isArray(result.deleted)?result.deleted:[]);
   const changed=applyLiveRows(result.leads)||removed;
   delay54=changed||!revision48?8000:Math.min(20000,delay54+3000);
   revision48=result.rev||null;
   const stamp=new Date().toLocaleTimeString("ru-RU",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Irkutsk"});
   const stale=!result.lastPoll||Date.now()-result.lastPoll>20*60000;
   showSync("MAX · "+(stale?"проверьте обработчик событий":"синхронизировано")+" · "+stamp);
   if(changed&&!root.hidden)render();
 }catch(_){delay54=30000;showSync("MAX · связь с очередью не подтверждена. Повтор через 30 секунд.")}
 finally{syncing=false;schedule54()}
}
{
 window.addEventListener("online",()=>syncLive(true));
 window.addEventListener("pageshow",()=>syncLive(true));
 window.addEventListener("focus",()=>syncLive(true));
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)syncLive(true);else clearTimeout(leadTimer54)});
 window.addEventListener("mh-team-ready",()=>syncLive(true),{once:true});
 window.addEventListener("mh-max-connected",()=>syncLive(true));
 setTimeout(()=>syncLive(true),0);
}
// Не включаем контакты MAX в состояние общей доски или её локальную копию.
let cards=[];
try{
 const manual=JSON.parse(localStorage.getItem("mh43_manual"));
 if(Array.isArray(manual))cards=manual;
}catch{}
function sv(){
 localStorage.setItem("mh43_manual",JSON.stringify(cards.filter(x=>!x.serverKey)));
 saveTeam();
}
window.addEventListener("mh-max-disconnected",()=>{
 revision48=null;mutationVersion++;deletedKeys.clear();cards=cards.filter(x=>!x.serverKey);dlg.close();dlg.replaceChildren();if(!root.hidden)render();else root.replaceChildren();
 setTimeout(()=>syncLive(true),1600);
});
const rows=()=>cards,members=()=>state().team.map(m=>[m.id,m.name]);
const options=(list,v)=>list.map(a=>{const [id,label]=Array.isArray(a)?a:[a,a];return '<option value="'+e(id)+'" '+(id===v?'selected':'')+'>'+e(label)+'</option>'}).join('');
const now=()=>new Date().toISOString(),local=t=>new Date(+t+28800000).toISOString().slice(0,16),fmt=s=>new Date(s).toLocaleString("ru-RU",{timeZone:"Asia/Irkutsk",dateStyle:"short",timeStyle:"short"});
const due=()=>local(Date.now()+900000);
function syncTask(x,old){
 if(!x.deadline)return false;
 const s=state(),closed=stages.indexOf(x.stage)===3;
 let task=s.tasks.find(t=>t.leadId===x.id);
 if(!task&&!closed){task={id:x.serverKey?x.id:uid(),leadId:x.id,lvl:0,done:false};s.tasks.push(task)}
 if(task){
   if(x.serverKey && task.maxRevision>=x.serverRev)return;
   if(x.serverKey)task.maxRevision=x.serverRev;
   const [date,time]=x.deadline.split("T");
   Object.assign(task,{emp:x.owner,date,time,title:"Лид №"+x.id+" · "+x.city+" · "+x.stage});
   if(closed)task.done=true;
   else if(old&&(old.action!==x.action||old.deadline!==x.deadline||old.owner!==x.owner||stages.indexOf(old.stage)===3))task.done=false;
   return true;
 }
}
async function commit(x,old,note,optimistic=false){
 if(old?.serverKey){
   const key=old.serverKey;
   if(editingKeys.has(key))return false;
   const values=Object.fromEntries(Object.keys(fields).map(k=>[k,x[k]]));
   const secret=pair();
   editingKeys.add(key);mutationVersion++;
   if(optimistic){rows()[rows().indexOf(old)]=x;content();showSync("MAX · сохраняем новый статус…")}
   const restore=()=>{
     const index=rows().findIndex(row=>row.serverKey===key);
     if(optimistic&&index!==-1)rows()[index]=old;
   };
   try{
     const result=await rpcLead("update",secret,key,old.serverRev,values,note||"");
     if(secret!==pair())return false;
     restore();
     if(!result||!result.row)throw Error("Missing response");
     applyLiveRows([result.row]);
     if(!result.ok){showSync(result.message||"Карточку уже обновили. Откройте её заново.");return false}
     showSync("MAX · карточка сохранена в общей очереди");
     return true;
   }catch(_){
     if(secret===pair()){restore();revision48=null;showSync("MAX · не удалось сохранить карточку. Повторите позже.")}
     return false;
   }finally{
     editingKeys.delete(key);
     if(secret===pair()&&!root.hidden)render();
   }
 }

 const changes=old?Object.keys(fields).filter(k=>x[k]!==old[k]).map(k=>fields[k]+" → "+(k==="owner"?nm(x[k]):x[k]||"—")):["Новая заявка · "+x.stage+" · "+nm(x.owner)];
 if(note)changes.push(note);
 if(!changes.length)return true;
 x.history=[{at:now(),text:changes.join(" · ")},...(old?.history||[])];
 if(old)rows()[rows().indexOf(old)]=x;else rows().unshift(x);
 syncTask(x,old);
 sv();shared?.mark("lead:"+x.id);render();return true;
}
async function deleteLead(old){
 if(!old||!rows().includes(old))return false;
 if(!old.serverKey){
   rows().splice(rows().indexOf(old),1);
   removeLeadTask(old.id);sv();shared?.mark("lead:"+old.id,false,true);render();return true;
 }
 const key=old.serverKey,secret=pair();
 if(secret==="board"){showSync("Для удаления заявки MAX нужен доступ к управлению каналом.");return false}
 if(!secret||editingKeys.has(key))return false;
 editingKeys.add(key);mutationVersion++;
 showSync("MAX · удаляем лид…");
 try{
   const result=await rpcLead("delete",secret,key,old.serverRev);
   if(secret!==pair())return false;
   if(!result?.ok){
     if(result?.row)applyLiveRows([result.row]);
     showSync(result?.message||"MAX · не удалось удалить лид. Повторите позже.");
     return false;
   }
   applyDeletedKeys([key]);revision48=null;
   showSync("MAX · лид удалён");
   return true;
 }catch(error){
   if(secret===pair()){
     revision48=null;
     showSync(error.message==="Неизвестная операция."?"Для удаления лидов MAX требуется обновление серверного скрипта.":"MAX · не удалось удалить лид. Повторите позже.");
   }
   return false;
 }finally{
   editingKeys.delete(key);
   if(secret===pair()&&!root.hidden)render();
 }
}
const fields={name:"Риелтор или код",contact:"Контакт",city:"Город",project:"ЖК",kind:"Направление",source:"Источник",owner:"Ответственный",stage:"Статус",action:"Следующий шаг",deadline:"Срок · Иркутск"};
function edit(old,move){
 if(old?.serverKey&&editingKeys.has(old.serverKey))return;
 const x=old||{city:filters.city||cities[0],project:filters.project||"",kind:kinds[0],owner:filters.owner||members()[0]?.[0],source:filters.source||sources[0],stage:stages[0],deadline:due(),action:"Связаться с риелтором"};
 const lists={city:cities,kind:kinds,source:sources,owner:members(),stage:stages};
 dlg.innerHTML='<form><header><strong>'+(old?'Лид №'+old.id:'Новая заявка')+'</strong><button type="button" aria-label="Закрыть">×</button></header><div class="lgrid">'+Object.entries(fields).map(([k,title])=>{
 const value=k==="stage"&&move?move:x[k]||"";
 return '<label>'+title+(lists[k]?'<select required name="'+k+'">'+options(lists[k],value)+'</select>':'<input name="'+k+'" type="'+(k==="deadline"?'datetime-local':'text')+'" maxlength="110" '+(['contact','project'].includes(k)?'':'required')+' value="'+e(value)+'">')+'</label>'}).join("")+'</div><label>Комментарий<textarea rows="2" name="note" maxlength="800"></textarea></label><p class="lsub">'+(old?.serverKey?"Карточка доступна через MAX.":"Ручная карточка отправляется в общую базу TEAM.")+' Задача видна команде. При регистрации в RedCat задача закроется.</p><div class="lactions"><button class="lprimary">Сохранить</button>'+(old&&(!old.serverKey||pair()!=="board")?'<button type="button" class="ldanger" id="ldelete">Удалить лид</button>':'')+'</div><div role="alert"></div></form>'+(old?'<h3>История взаимодействий</h3>'+old.history.map(h=>'<p class="lhist"><small>'+fmt(h.at)+'</small><br>'+e(h.text)+'</p>').join(''):'');
 const f=dlg.querySelector("form"),el=f.elements;
 f.querySelector("button").onclick=()=>dlg.close();
 const remove=f.querySelector("#ldelete");
 if(remove)remove.onclick=async()=>{
   if(!confirm("Удалить лид №"+old.id+" и связанную задачу?"))return;
   const submit=f.querySelector("button.lprimary");
   remove.disabled=submit.disabled=true;
   try{
     if(await deleteLead(old))dlg.close();
     else f.querySelector("[role=alert]").textContent=syncMessage;
   }finally{remove.disabled=submit.disabled=false}
 };
 if(!old)el.kind.onchange=()=>{const who=el.kind.value==="Бонус"?"al":"zh";if(members().some(([id])=>id===who))el.owner.value=who};
 f.onsubmit=async ev=>{
 ev.preventDefault();const error=m=>f.querySelector('[role=alert]').textContent=m;
 if(old&&!rows().includes(old))return error("Карточка обновилась. Откройте её заново.");
 const data=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]));
 const note=data.note;delete data.note;
 if(!data.name||!data.action)return error("Заполните риелтора и следующий шаг.");

 if(!old&&data.contact&&rows().some(r=>r.contact===data.contact&&r.city===data.city&&r.project===data.project&&r.kind===data.kind&&stages.indexOf(r.stage)<3)&&!confirm("Уже есть похожая активная заявка. Создать ещё одну?"))return;
 const id=old?.id||uid();
 Object.keys(filters).forEach(k=>delete filters[k]);
 const submit=f.querySelector('button.lprimary');submit.disabled=true;
 try{
   if(await commit({...old,...data,id,created:old?.created||now(),demo:old?.demo},old,note))dlg.close();
   else error(syncMessage);
 }finally{submit.disabled=false}
 };
 dlg.showModal();dlg.scrollTop=0;
}
function content(){
 const data=rows().filter(x=>Object.entries(filters).every(([k,v])=>!v||(k==="query"?[x.name,x.contact,x.project,x.id,x.action].join(" ").toLowerCase().includes(v.toLowerCase()):x[k]===v)));
 root.querySelector("#lcount").textContent=data.length+" из "+rows().length;
 root.querySelectorAll(".lstats strong").forEach((n,i)=>n.textContent=data.filter(x=>x.stage===stages[i]).length);
 const area=root.querySelector("#larea");
 area.style.setProperty("--lead-board-top",Math.round(area.getBoundingClientRect().top+window.scrollY)+"px");
 const badge=x=>'<span class="lbadge" style="--lc:'+colors[stages.indexOf(x.stage)]+'">'+e(x.stage)+'</span>';
 const line=x=>'<b>'+e(x.name)+'</b><small>№'+x.id+' · '+e(x.source)+' · '+e(x.kind)+(x.postTitle?' · '+e(x.postTitle):'')+'</small>';
 const place=x=>e(x.project||"ЖК не выбран")+'<small>'+e(x.city)+'</small>';
 const next=x=>stages.indexOf(x.stage)===3?"Завершено":e(x.action||"Действие не указано")+'<small class="'+(x.deadline&&x.deadline<local(Date.now())?'llate':'')+'">'+(x.deadline?e(String(x.deadline).replace("T"," ")):"Срок не указан")+'</small>';
 if(!board&&!data.length){area.innerHTML='<div class="lempty">Нет заявок по выбранным условиям</div>';return}
 area.innerHTML=board?'<div class="lboard">'+stages.map((s,i)=>{
 const items=data.filter(x=>x.stage===s);
 return '<div class="lcol" data-col="'+i+'" style="--lc:'+colors[i]+'"><b>'+s+' · '+items.length+'</b>'+items.map(x=>'<button draggable="'+(!editingKeys.has(x.serverKey))+'" data-lid="'+x.id+'"'+(editingKeys.has(x.serverKey)?' aria-busy="true" title="Сохраняется…"':'')+'>'+line(x)+'<hr>'+place(x)+'<p>'+next(x)+'</p>'+e(nm(x.owner))+'</button>').join("")+'</div>'}).join("")+'</div>':
 '<table><thead><tr>'+["Риелтор","Объект","Ответственный","Статус","Следующий шаг"].map(h=>'<th>'+h+'</th>').join("")+'</tr></thead><tbody>'+data.map(x=>'<tr data-lid="'+x.id+'"><td><button>'+line(x)+'</button></td><td>'+place(x)+'</td><td>'+e(nm(x.owner))+'</td><td>'+badge(x)+'</td><td>'+next(x)+'</td></tr>').join("")+'</tbody></table>';
 area.querySelectorAll("[data-lid]").forEach(b=>{
 const x=data.find(v=>v.id===+b.dataset.lid);b.onclick=()=>edit(x);
 b.ondragstart=ev=>ev.dataTransfer.setData("application/x-mh-lead",String(x.id))});
 area.querySelectorAll("[data-col]").forEach(b=>{
 b.ondragover=ev=>ev.preventDefault();
 b.ondrop=ev=>{ev.preventDefault();const x=data.find(v=>v.id===+ev.dataTransfer.getData("application/x-mh-lead")),stage=stages[b.dataset.col];if(!x||stage===x.stage||editingKeys.has(x.serverKey))return;filters.stage="";commit({...x,stage},x,"",true)};
 });
}
function render(){
 syncLive();
 let changed=false;
 for(const row of rows()){
   if(stages.includes(row.stage))continue;
   const from=row.stage;
   row.stage=["Подбор","Фиксация","Бронь","Сделка","Отказ"].includes(from)?stages[2]:stages[0];
   row.history=[{at:now(),text:"Прежний статус «"+from+"» → "+row.stage+" · обновление доски"},...(row.history||[])];
   changed=true;
 }
 if(changed)sv();
 const groups={city:cities,project:[...new Set(rows().map(x=>x.project).filter(Boolean))],owner:members(),source:sources,stage:stages};
 root.innerHTML='<div class="lsub" id="lmaxStatus" role="status">'+e(syncMessage)+'</div><div class="lsub" data-shared56></div><div class="lsub" id="leadTotals58"></div><div class="lbar"><h2>Заявки риелторов</h2><button id="ladd" class="lprimary">＋ Новый лид</button></div><div class="lstats">'+stages.map(k=>[k,0]).map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join("")+'</div><div class="lfilters"><input type="search" placeholder="Поиск по заявкам" aria-label="Поиск" value="'+e(filters.query||"")+'">'+Object.keys(groups).map(k=>'<select aria-label="'+fields[k]+'" data-filter="'+k+'"><option value="">'+fields[k]+'</option>'+options(groups[k],filters[k])+'</select>').join("")+'<button id="lreset">Сбросить</button></div><div class="lbar"><div><button aria-pressed="'+!board+'">Таблица</button> <button aria-pressed="'+board+'">Доска</button></div><span id="lcount"></span></div><div id="larea"></div>';
 root.querySelector("#ladd").onclick=()=>edit();
 root.querySelector("input").oninput=ev=>{filters.query=ev.target.value;content()};
 root.querySelectorAll("[data-filter]").forEach(sel=>sel.onchange=()=>{filters[sel.dataset.filter]=sel.value;content()});
 root.querySelector("#lreset").onclick=()=>{Object.keys(filters).forEach(k=>delete filters[k]);render()};
 root.querySelectorAll("[aria-pressed]").forEach((b,i)=>b.onclick=()=>{board=!!i;render()});
 const isT2=x=>!x.serverKey&&["Телефон · 650099","Телефон · мобильный Аюны"].includes(x.source);
 root.querySelector("#leadTotals58").textContent="Из MAX: "+cards.filter(x=>x.serverKey).length+" · АТС T2: "+cards.filter(isT2).length+" · Вручную: "+cards.filter(x=>!x.serverKey&&!x.demo&&!isT2(x)).length;
 shared?.paint();content()
}
window.addEventListener("mh56-data",event=>{
 if(!event.detail.startsWith("lead:"))return;
 cards=cards.filter(x=>x.serverKey).concat(JSON.parse(localStorage.getItem("mh43_manual")||"[]"));
 if(!root.hidden)render()
});
dlg.addEventListener("close",()=>shared?.schedule());
window.addEventListener("resize",()=>{
 const area=root.querySelector("#larea");
 if(area&&!root.hidden)area.style.setProperty("--lead-board-top",Math.round(area.getBoundingClientRect().top+window.scrollY)+"px");
});
return render;
};
