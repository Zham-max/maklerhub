const {test}=require('node:test');
const assert=require('node:assert/strict');
const {handler}=require('./YandexProxy.cjs');
const event=(path,args={},token='x.y.z')=>({httpMethod:'POST',body:JSON.stringify({path,args,token})});
test('private proxy rejects unknown paths and arguments without upstream request',async()=>{
 const orig=global.fetch;global.fetch=()=>{throw Error('unexpected call')};
 try{
  assert.equal((await handler(event('https://other.example'))).statusCode,400);
  assert.equal((await handler(event('/employees',{random:1}))).statusCode,400);
  assert.equal((await handler(event('/employees',{},'bad'))).statusCode,400);
 }finally{global.fetch=orig;}
});
test('filter fields, preserve upstream HTTP status and rotate both tokens',async()=>{
 const orig=global.fetch;let mode='employees';
 global.fetch=async(url,opts)=>{
  assert.equal(url.origin,'https://ats2.t2.ru');assert.equal(opts.headers.Authorization,'x.y.z');
  if(mode==='employees')return new Response(JSON.stringify([{fullNumber:'70000000001',name:'hidden'}]),{status:200});
  if(mode==='denied')return new Response('{}',{status:403});
  assert.equal(opts.method,'PUT');
  return new Response(JSON.stringify({accessToken:'a',refreshToken:'r',extra:'hidden'}),{status:200});
 };
 try{
  let r=await handler(event('/employees'));assert.deepEqual(JSON.parse(r.body),{upstream:200,data:[{fullNumber:'70000000001'}]});
  mode='denied';r=await handler(event('/employees'));assert.deepEqual(JSON.parse(r.body),{upstream:403});
  mode='refresh';r=await handler(event('/authorization/refresh/token'));assert.deepEqual(JSON.parse(r.body),{upstream:200,data:{accessToken:'a',refreshToken:'r'}});
 }finally{global.fetch=orig;}
});
