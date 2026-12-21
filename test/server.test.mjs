import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../server.mjs';
async function withServer(options,fn){
 const server=createApp(options);await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 try{await fn(base)}finally{await new Promise(r=>server.close(r))}
}
const post=(base,body,origin=base)=>fetch(base+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)});
test('static assets and health without a key',()=>withServer({apiKey:''},async base=>{
 for(const path of ['/','/app.mjs','/style.css','/core.mjs'])assert.equal((await fetch(base+path)).status,200);
 assert.match(await (await fetch(base)).text(),/StudyKit/);
 assert.deepEqual(await(await fetch(base+'/api/status')).json(),{aiReady:false});
 assert.equal((await post(base,{prompt:'hi'})).status,503);
 assert.equal((await fetch(base+'/.env')).status,404);
}));
test('AI integration uses only free router and keeps key server-side',()=>withServer({apiKey:'test-secret',fetchImpl:async(url,opts)=>{
 assert.equal(url,'https://openrouter.ai/api/v1/chat/completions');assert.equal(opts.headers.Authorization,'Bearer test-secret');
 const body=JSON.parse(opts.body);assert.equal(body.model,'openrouter/free');assert.equal(body.messages[1].content,'Explain CNN');return Response.json({choices:[{message:{content:'A neural network.'}}]});
}},async base=>{
 const r=await post(base,{prompt:'Explain CNN'});assert.equal(r.status,200);assert.deepEqual(await r.json(),{answer:'A neural network.'});
 assert.equal((await post(base,{prompt:'hello'},'https://evil.example')).status,403);
 assert.equal((await post(base,{prompt:' '})).status,400);
 assert.equal((await fetch(base+'/api/chat')).status,405);
}));
test('upstream rate-limit errors do not leak credentials',()=>withServer({apiKey:'secret',fetchImpl:async()=>new Response('secret',{status:429})},async base=>{
 const r=await post(base,{prompt:'hi'});assert.equal(r.status,429);assert.doesNotMatch(await r.text(),/secret/);
}));
