(()=>{
"use strict";
const $=id=>document.getElementById(id),app=window.WebApp;
const endpoint="https://script.google.com/macros/s/AKfycbwPZ63b8VVdmyiZOElytRnPbXFL4ycveNDJwBJKHp0BiWi5T-nv0MUMvmPfzCy0Y1kK/exec?mh35=self&mh44=1";
let trial=false,forumAssets;
function loadForum(){
 if(!forumAssets){
   const css=document.createElement("link");css.rel="stylesheet";css.href="discussion.css?v=48";
   document.head.append(css);
   forumAssets=import("./discussion.js?v=48").catch(()=>{forumAssets=null;throw Error("Не удалось загрузить обсуждение. Повторите попытку.")});
 }
 return forumAssets;
}
function status(title,notice,retry=false){
 $("channel").hidden=!(title==="Откройте пост в MAX"||notice.includes("кнопкой под публикацией"));
 $("lead").hidden=true;$("state").hidden=false;
 $("title").textContent=title;$("notice").textContent=notice;$("retry").hidden=!retry;
}
async function call(op,fields={}){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),35000);
 try{
   const res=await fetch(endpoint,{method:"POST",credentials:"omit",referrerPolicy:"no-referrer",
     headers:{"Content-Type":"text/plain;charset=UTF-8"},body:JSON.stringify({op,initData:app.initData,...fields}),signal:ctrl.signal});
   const data=await res.json();
   if(data.ok!==true)throw {reason:data.message};
   return data;
 }catch(err){throw new Error(err.reason||"Нет подтверждения от TEAM. Проверьте соединение и повторите попытку.")}
 finally{clearTimeout(timer)}
}
async function open(){
 if(!app?.initData)return status("Откройте пост в MAX","Выберите кнопку под публикацией Маклер.Хаб. Так мы узнаем, по какому объекту вы обращаетесь.");
 const discussion=String(app.initDataUnsafe?.start_param||new URLSearchParams(app.initData).get("start_param")).endsWith("_comments");
 if(discussion)loadForum().catch(()=>{});
 status(discussion?"Комментарии":"Заявка","Загружаем…");
 try{
  const data=await call("open");
  if(data.discussion){
    await loadForum();
    $("state").hidden=true;
    document.title="Комментарии · Маклер.Хаб";
    const root=document.createElement("section");document.querySelector("main").append(root);
    window.mhDiscussion.open(root,data,call);return;
  }
  if(data.duplicate)return status("Заявка уже принята","Повторно заполнять форму не нужно.");
  trial=data.test;
  $("demo").hidden=!trial;
  $("kind").textContent=data.kind;
  $("location").textContent=[data.city,data.project].filter(Boolean).join(" · ");
  $("name").value=data.name||"";
  $("contact").hidden=typeof app.requestContact!=="function";
  $("state").hidden=true;$("lead").hidden=false;
  $("send").textContent=trial?"Проверить форму":"Отправить заявку";
 }catch(err){status("Форма недоступна",err.message,true)}
}
$("retry").onclick=open;
const normalize=s=>s.replace(/[\s()-]/g,"").replace(/^[78](?=\d{10}$)/,"+7").replace(/^(?=\d{10}$)/,"+7");
$("contact").onclick=async()=>{
 $("error").textContent="";$("contact").disabled=true;
 try{const r=await app.requestContact();if(!r?.phone)throw Error();$("phone").value=normalize(String(r.phone))}
 catch{$("error").textContent="Введите номер вручную.";$("phone").focus()}
 finally{$("contact").disabled=false}
};
$("lead").onsubmit=async ev=>{
 ev.preventDefault();
 if($("send").disabled)return;
 const name=$("name").value.trim(),phone=normalize($("phone").value);
 if(!name||!/^\+7\d{10}$/.test(phone)){$("error").textContent="Укажите имя и номер из 11 цифр с кодом +7.";$(!name?"name":"phone").focus();return}
 $("error").textContent="";$("send").disabled=true;$("send").textContent=trial?"Проверяем…":"Отправляем…";
 try{
  const r=await call("submit",{name,phone,agency:$("agency").value.trim(),note:$("note").value.trim(),consent:$("consent").checked});
  $("lead").reset();
  status(r.test?"Проверка пройдена":r.duplicate?"Заявка уже принята":"Заявка принята!",r.test?"Тестовые данные не сохранены. Уведомлений нет.":"Спасибо! Специалист Маклер.Хаб свяжется с вами.");
  window.scrollTo(0,0);
 }catch(err){$("error").textContent=err.message}
 finally{$("send").disabled=false;$("send").textContent=trial?"Проверить форму":"Отправить заявку"}
};
app?.ready?.();open();
})();
