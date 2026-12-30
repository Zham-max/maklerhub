const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const m=vm.runInNewContext(readFileSync(__dirname+'/T2Team.gs','utf8')+'\nT2Team');
const now=Date.parse('2026-12-30T12:00:00Z'), at=new Date(now-1000).toISOString();
const target='70000650099', phone='70000000001', cfg={target,owner:'zh'};
const blank=()=>({v:56,scope:'leads60',items:{},live:{leads:[]}});
const call={uuid:'test',date:at,callType:'MULTI_CHANNEL',destinationNumber:target,callerNumber:phone,callStatus:'ANSWERED_COMMON'};
const json=x=>JSON.parse(JSON.stringify(x));
test('only exact destination, incoming type and valid time',()=>{
 const rows=[call,{...call,destinationNumber:'70000670055'},{...call,callType:'OUTGOING'},{...call,date:'invalid'},{...call,callerNumber:'anonymous'}];
 assert.equal(m.records(rows,target,now-10000,now,'records').length,1);
});
test('missed and answered records collapse into a single lead',()=>{
 const records=m.records([call],target,now-10000,now,'records');
 const missing=m.records([{startDate:at,destinationNumber:target,callerNumber:phone}],target,now-10000,now,'missing');
 const [lead]=m.plan([...missing,...records],blank(),cfg,now);
 assert.equal(lead.value.source,'Телефон · 650099');
 assert.equal(lead.value.contact,'+'+phone);
 assert.equal(lead.value.owner,'zh');
 assert.equal(lead.value.stage,'Новый');
 assert.match(lead.value.history[0].text,/Принят/);
 assert.equal(m.plan([...missing,...records],blank(),cfg,now).length,1);
});
test('missed call asks manager to call back',()=>{
 const calls=m.records([{startDate:at,destinationNumber:target,callerNumber:phone}],target,now-10000,now,'missing');
 assert.equal(m.plan(calls,blank(),cfg,now)[0].value.action,'Перезвонить клиенту');
});
test('dedupe against a manual lead, MAX lead, and deleted IDs',()=>{
 const calls=m.records([call],target,now-10000,now,'records');
 for (const batch of [
   {...blank(),items:{'lead:1':{value:{contact:'8'+phone.slice(1)}}}},
   {...blank(),live:{leads:[{fields:{contact:'+'+phone}}]}},
   {...blank(),items:{['lead:'+m.idFor(phone)]:{value:null}}}
 ]) assert.equal(m.plan(calls,batch,cfg,now).length,0);
});
test('unknown TEAM response fails closed',()=>assert.throws(()=>m.plan([],{},cfg,now),/snapshot/));
test('pagination and invalid shapes',()=>{
 let count=0;
 const rows=m.pages(()=>{count++;return count===1?Array.from({length:100},()=>({})):[]},'/test',{});
 assert.equal(rows.length,100);assert.equal(count,2);
 assert.throws(()=>m.pages(()=>({unexpected:[]}),'/',{}),/format/);
});
test('stable safe numeric IDs',()=>{
 assert.ok(Number.isSafeInteger(m.idFor(phone)));
 assert.equal(m.normalize('8 (000) 000-00-01'),phone);
 assert.notEqual(m.idFor(phone),m.idFor('70000000002'));
});

test('direct mobile calls have their own source and owner, exclude internal, outbound and forwarded',()=>{
 const mobile='70000000002', mobileConfig={...cfg,mobile,mobileOwner:'mobile-id'};
 const direct={...call,destinationNumber:mobile,callType:'SINGLE_CHANNEL'};
 const calls=m.records([direct,{...direct,callType:'INTERNAL'},{...direct,callType:'OUTGOING'},
   {...direct,callType:'MULTI_CHANNEL'},{...direct,callerNumber:'70000000003'}],
   mobile,now-10000,now,'records','mobile',new Set(['70000000003']));
 assert.equal(calls.length,1);
 const [lead]=m.plan(calls,blank(),mobileConfig,now);
 assert.equal(lead.value.source,'Телефон · мобильный Аюны');
 assert.equal(lead.value.owner,'mobile-id');
});
test('one customer calling two lines does not create duplicate leads',()=>{
 const mobile='70000000002', mobileConfig={...cfg,mobile,mobileOwner:'mobile-id'};
 const a=m.records([call],target,now-10000,now,'records');
 const b=m.records([{...call,date:new Date(now-2000).toISOString(),destinationNumber:mobile,callType:'SINGLE_CHANNEL'}],
   mobile,now-10000,now,'records','mobile');
 const leads=m.plan([...a,...b],blank(),mobileConfig,now);
 assert.equal(leads.length,1);
 assert.equal(leads[0].value.source,'Телефон · мобильный Аюны');
});
