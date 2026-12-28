(()=>{
"use strict";
function el(tag,text,cls){
 const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;
}
function btn(label,fn){
 const b=el("button",label);b.type="button";b.onclick=fn;return b;
}
const stamp=at=>new Date(at).toLocaleString("ru-RU",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",timeZone:"Asia/Irkutsk"});
function open(root,data,call,admin=false,show){
 root.replaceChildren();root.classList.add("mhforum");
 const heading=el("h2"),list=el("div"),status=el("div","","mfstatus"),reply=el("div"),box=el("textarea"),form=el("form"),send=el("button",admin?"Ответить от Маклер.Хаб":"Отправить");
 const refresh=btn("Обновить",()=>act("open")),top=el("div",null,"mfbar");
 const hint=el("small",admin?"Ответ увидят участники обсуждения.":"Имя, фото и текст увидят участники обсуждения. Не указывайте личные данные.");
 let parent="",pending=null,busy=false;
 box.placeholder="Написать комментарий…";box.maxLength=1000;box.rows=3;box.required=true;
 box.setAttribute("aria-label","Текст комментария");send.type="submit";status.setAttribute("role","status");
 let generation=0,reading=false;
 function resizeBox(){
   box.style.height="auto";
   box.style.height=Math.min(116,Math.max(40,box.scrollHeight+2))+"px";
 }
 if(admin){
   top.append(heading,refresh);form.append(reply,box,hint,send);
   root.append(top,el("p",data.title,"mftitle"),list,status,form);
 }else{
   document.body.classList.add("forumPage");
   top.className="forumTop";list.className="forumList";reply.className="forumReply";
   heading.textContent="Комментарии";
   top.append(heading);
   box.rows=1;box.addEventListener("input",resizeBox);
   send.setAttribute("aria-label","Отправить комментарий");
   send.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
   form.append(status,reply,box,send);root.append(top,list,form);
   const fit=()=>{
     const vp=window.visualViewport;
     root.style.height=(vp?.height||innerHeight)+"px";
     root.style.top=(vp?.offsetTop||0)+"px";
   };
   fit();window.visualViewport?.addEventListener("resize",fit);
   window.visualViewport?.addEventListener("scroll",fit);
   window.addEventListener("resize",fit);
   if(!data.test){
     let gap=8000;
     const sync=async()=>{
       if(document.hidden||busy||reading||!root.isConnected)return;
       const start=generation;reading=true;
       try{
         const next=await call("open",{rev:data.rev,keep:data.rows.length>25?data.rows.map(x=>x.id):[]});
         if(start!==generation||busy||!root.isConnected||!next.discussion)return;
         gap=next.unchanged?Math.min(25000,gap+4000):8000;
         if(!next.unchanged&&JSON.stringify(next.rows)!==JSON.stringify(data.rows)){
           const y=list.scrollTop,atEnd=list.scrollHeight-y-list.clientHeight<45;
           data=next;draw();list.scrollTop=atEnd?list.scrollHeight:y;
         }
         if(!next.unchanged)data.rev=next.rev;
         if(status.dataset.offline){status.textContent="";delete status.dataset.offline}
       }catch(err){
         gap=30000;
         if(start===generation&&!status.textContent){status.textContent=err.message;status.dataset.offline="1"}
       }finally{reading=false}
     };
     let timer;
     const poll=async()=>{
       clearTimeout(timer);
       if(document.hidden||!root.isConnected||!navigator.onLine)return;
       await sync();
       clearTimeout(timer);
       if(!document.hidden&&root.isConnected)timer=setTimeout(poll,gap);
     };
     timer=setTimeout(poll,gap);
     document.addEventListener("visibilitychange",poll);
     window.addEventListener("online",poll);
     form.addEventListener("submit",()=>{gap=8000;clearTimeout(timer);timer=setTimeout(poll,gap)});
   }
 }
 function choose(row){
   parent=row?.id||"";pending=null;reply.replaceChildren();
   if(row){reply.append(el("small","Ответ для "+row.name),btn("Отмена",()=>choose(null)));box.focus()}
 }
 function demo(op,args){
   if(op==="add")data.rows.push({name:"Вы",text:args.text,at:Date.now(),id:args.request,parent:args.parent,likes:0});
   if(op==="like"){const r=data.rows.find(x=>x.id===args.id);r.liked=args.value;r.likes=Number(r.liked)}
   return data
 }
 async function act(op,args={}){
  if(busy)return;
  busy=true;generation++;delete status.dataset.offline;status.textContent="";form.inert=true;list.inert=true;refresh.disabled=true;
  try{
   const older=op==="older",height=list.scrollHeight,y=list.scrollTop;
   const next=data.test?demo(op,args):older?await call("open",{before:data.rows[0].id}):await call(op,{...args,keep:data.rows.length>25?data.rows.map(x=>x.id):[]});
   if(!next?.ok)throw Error(next?.message||"Нет подтверждения от сервера.");
   if(!root.isConnected)return;
   if(older&&!next.reset){
     const rows=new Map([...next.rows,...data.rows].map(x=>[x.id,x]));
     next.rows=[...rows.values()];next.rev=null;
   }
   data=next;
   if(op==="add"){box.value="";choose(null);if(!admin)resizeBox()}
   draw();
   if(older&&!admin)list.scrollTop=list.scrollHeight-height+y;
   if(op==="add")list.lastElementChild?.scrollIntoView({block:"nearest"});
   if(op==="lead")status.append("Лид добавлен. ",btn("Открыть лиды",()=>{window.dispatchEvent(new Event("mh-max-connected"));show("leads")}));
  }catch(err){status.textContent=err.message||"Не удалось сохранить. Повторите попытку."}
  finally{form.inert=false;list.inert=false;refresh.disabled=false;busy=false}
 }
 function draw(){
  list.replaceChildren();if(admin)heading.textContent="Комментарии · "+data.rows.filter(x=>!x.hidden).length;
  if(data.more&&data.rows.length){
    const more=btn("Показать предыдущие",()=>act("older"));more.className="mfmore";list.append(more)
  }
  if(!data.rows.length)list.append(el("p",admin?"Обсуждение пока пустое. Задайте первый вопрос.":"Пока нет комментариев. Будьте первым!","mfempty"));
  const map=new Map(data.rows.map(x=>[x.id,x]));
  for(const row of data.rows){
   const item=el("article",null,"mfitem"),head=el("div",null,"mfhead"),avatar=el("span",row.name.slice(0,1).toUpperCase(),"mfavatar");
   if(row.photo&&row.photo.startsWith("https://")){
    const img=el("img");img.referrerPolicy="no-referrer";img.alt="";img.loading="lazy";img.decoding="async";img.width=32;img.height=32;
    img.onerror=()=>img.remove();img.src=row.photo;avatar.append(img)
   }
   head.append(avatar,el("strong",row.name),el("small",stamp(row.at)));
   item.append(head);
   if(row.hidden)item.append(el("small","Скрыт от участников"));
   if(row.parent){
     const ref=map.get(row.parent);
     item.append(el("small",ref?"↳ "+ref.name+" · "+ref.text.slice(0,65):"↳ Комментарий недоступен","mfquote"))
   }
   item.append(el("p",row.text));
   const bar=el("div",null,"mfbar"),like=btn((row.liked?"♥ ":"♡ ")+row.likes,()=>act("like",{id:row.id,value:!row.liked}));
   like.setAttribute("aria-label","Нравится");like.setAttribute("aria-pressed",String(!!row.liked));
   if(!row.hidden)bar.append(like,btn("Ответить",()=>choose(row)));
   if(admin){
    bar.append(btn(row.hidden?"Вернуть":"Скрыть",()=>act("hide",{id:row.id,value:!row.hidden})),
    btn("Удалить",()=>{if(confirm("Удалить комментарий без возможности восстановления?"))act("remove",{id:row.id})}));
    if(!row.team)bar.append(row.linked?el("small","Лид создан"):btn("Создать лид",()=>act("lead",{id:row.id})))
   }
   item.append(bar);list.append(item)
  }
 }
 form.onsubmit=e=>{
   e.preventDefault();const text=box.value.trim();if(!text||busy)return;
   if(!pending||pending.text!==text||pending.parent!==parent)pending={text,parent,request:crypto.randomUUID()};
   act("add",pending)
 };
 draw();if(!admin)list.scrollTop=list.scrollHeight;
}
let session="";
function team(root,rpc,show){
 const code=(window.team58?.user||sessionStorage.getItem("mh41_pair"));
 if(!code){root.replaceChildren(el("p","Подключите MAX в дополнительных настройках публикаций."),btn("Публикации MAX",()=>show("posts")));return}
 if(session===code&&root.querySelector("select"))return;
 session=code;
 const select=el("select"),panel=el("div"),line=el("div",null,"mfbar"),info=el("p");
 select.setAttribute("aria-label","Публикация MAX");
 let version=0;
 async function load(refresh){
  const n=++version;
  const prev=select.value;
  panel.replaceChildren();info.textContent="Загружаем обсуждения…";
  try{
   if(refresh){
    const res=await rpc("discussion",code,{op:"posts"});
    if(n!==version||!panel.isConnected)return;
    select.replaceChildren();
    for(const p of res.posts)select.add(new Option(stamp(p.at)+" · "+p.title+" ("+p.count+")",p.run));
    if(res.posts.some(x=>x.run===prev))select.value=prev;
   }
   if(!select.value){info.textContent="Обсуждения появятся после публикации поста с кнопкой «Комментарии».";return}
   const run=select.value;
   const call=(op,args)=>rpc("discussion",code,{run,op,...args});
   const data=await call("open",{});
   if(n!==version||!panel.isConnected)return;
   if(!data.ok)throw Error();
   info.textContent="";const view=el("div");panel.append(view);open(view,data,call,true,show);
  }catch{if(n===version)info.textContent="Обсуждения недоступны. Проверьте подключение MAX и версию Apps Script 4.6."}
 }
 line.append(select,btn("Обновить список",()=>load(true)));
 root.replaceChildren(line,info,panel);select.onchange=()=>load(false);load(true)
}
window.addEventListener("mh-max-connected",()=>{
 if(session!==(window.team58?.user||sessionStorage.getItem("mh41_pair")))document.getElementById("discussion")?.replaceChildren()
});
window.addEventListener("mh-max-disconnected",()=>{session="";document.getElementById("discussion")?.replaceChildren()});
window.mhDiscussion={open,team};
})();
