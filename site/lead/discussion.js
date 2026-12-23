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
 top.append(heading,refresh);form.append(reply,box,hint,send);
 root.append(top,el("p",data.title,"mftitle"));
 if(data.test)root.append(el("small","Личная проверка. Комментарии видны только здесь до закрытия страницы.","mftest"));
 root.append(list,status,form);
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
  busy=true;status.textContent="";form.inert=true;list.inert=true;refresh.disabled=true;
  try{
   const next=data.test?demo(op,args):await call(op,args);
   if(!next?.ok)throw Error(next?.message||"Нет подтверждения от сервера.");
   if(!root.isConnected)return;
   data=next;
   if(op==="add"){box.value="";choose(null)}
   draw();
   if(op==="add")list.lastElementChild?.scrollIntoView({block:"nearest"});
   if(op==="lead")status.append("Лид добавлен. ",btn("Открыть лиды",()=>{window.dispatchEvent(new Event("mh-max-connected"));show("leads")}));
  }catch(err){status.textContent=err.message||"Не удалось сохранить. Повторите попытку."}
  finally{form.inert=false;list.inert=false;refresh.disabled=false;busy=false}
 }
 function draw(){
  list.replaceChildren();heading.textContent="Комментарии · "+data.rows.filter(x=>!x.hidden).length;
  if(!data.rows.length)list.append(el("p","Обсуждение пока пустое. Задайте первый вопрос.","mfempty"));
  const map=new Map(data.rows.map(x=>[x.id,x]));
  for(const row of data.rows){
   const item=el("article",null,"mfitem"),head=el("div",null,"mfhead"),avatar=el("span",row.name.slice(0,1).toUpperCase(),"mfavatar");
   if(row.photo&&row.photo.startsWith("https://")){
    const img=el("img");img.referrerPolicy="no-referrer";img.alt="";img.loading="lazy";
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
 draw()
}
let session="";
function team(root,rpc,show){
 const code=sessionStorage.getItem("mh41_pair");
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
 if(session!==sessionStorage.getItem("mh41_pair"))document.getElementById("discussion")?.replaceChildren()
});
window.addEventListener("mh-max-disconnected",()=>{session="";document.getElementById("discussion")?.replaceChildren()});
window.mhDiscussion={open,team};
})();
