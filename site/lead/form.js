(()=>{
"use strict";
const $=id=>document.getElementById(id),app=window.WebApp;
const launch=new URLSearchParams(location.hash.slice(1));
const start=app?.initDataUnsafe?.start_param||new URLSearchParams(app?.initData||launch.get("WebAppData")||"").get("start_param")||launch.get("WebAppStartParam")||new URLSearchParams(location.search).get("WebAppStartParam");
if(start==="calculator"){
 location.replace("/calculator/?max=1");return
}
if(app?.initData&&new URLSearchParams(app.initData).get("start_param")==="team"){
 location.replace("/team/#WebAppData="+encodeURIComponent(app.initData));return
}
const endpoint="https://script.google.com/macros/s/AKfycbwPZ63b8VVdmyiZOElytRnPbXFL4ycveNDJwBJKHp0BiWi5T-nv0MUMvmPfzCy0Y1kK/exec?mh35=self&mh44=1";
const choices=[...document.querySelectorAll(".choices fieldset")];
for(const group of choices)for(const button of group.querySelectorAll("button")){
 button.onclick=()=>{
  const selected=button.getAttribute("aria-pressed")!=="true";
  for(const other of group.querySelectorAll("button"))other.setAttribute("aria-pressed",String(other===button&&selected))
 }
}
function answers(){
 return choices.map(g=>{
   const selected=g.querySelector('[aria-pressed="true"]');
   return selected?g.querySelector("legend").textContent+" — "+selected.textContent:"";
 }).filter(Boolean).join(" · ")
}
function status(title,notice,retry=false){
 document.body.classList.remove("forumPage");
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
 document.body.classList.toggle("forumPage",discussion);
 $("state").hidden=true;$("lead").hidden=discussion;
 if(!discussion){
   $("contact").hidden=typeof app.requestContact!=="function";
   const user=app.initDataUnsafe?.user;
   if(!$("name").value&&user)$("name").value=[user.first_name,user.last_name].filter(Boolean).join(" ");
 }
 try{
  const [data]=await Promise.all([call("open"),discussion?import("./discussion.js?v=54"):null]);
  if(data.discussion){
    document.body.classList.add("forumPage");
    $("state").hidden=true;
    document.title="Комментарии · Маклер.Хаб";
    const root=document.createElement("section");document.querySelector("main").append(root);
    if(!window.mhDiscussion)await import("./discussion.js?v=54");
    window.mhDiscussion.open(root,data,call);$("shell").remove();return;
  }
  if(data.duplicate)return status("Заявка уже принята","Повторно заполнять форму не нужно.");
  document.body.classList.remove("forumPage");
  $("kind").textContent=data.kind;
  $("location").textContent=[data.city,data.project].filter(Boolean).join(" · ");
  if(!$("name").value)$("name").value=data.name||"";
  $("contact").hidden=typeof app.requestContact!=="function";
  $("state").hidden=true;$("lead").hidden=false;
  $("send").disabled=false;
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
 $("error").textContent="";$("send").disabled=true;$("send").textContent="Отправляем…";
 try{
  const r=await call("submit",{name,phone,agency:$("agency").value.trim(),note:answers(),consent:$("consent").checked});
  $("lead").reset();
  status(r.test?"Проверка пройдена":r.duplicate?"Заявка уже принята":"Заявка принята!",r.test?"Тестовые данные не сохранены. Уведомлений нет.":"Спасибо! Специалист Маклер.Хаб свяжется с вами.");
  window.scrollTo(0,0);
 }catch(err){$("error").textContent=err.message}
 finally{$("send").disabled=false;$("send").textContent="Отправить"}
};
app?.ready?.();open();
})();
