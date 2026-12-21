import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const staticRoot=fileURLToPath(new URL('./docs/',import.meta.url));
const files={'/':'index.html','/index.html':'index.html','/style.css':'style.css','/app.mjs':'app.mjs','/core.mjs':'core.mjs'};
const types={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',mjs:'text/javascript; charset=utf-8'};
const MAX_BODY=30000;
function json(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(value))}
async function readJSON(req){
  let size=0;const chunks=[];
  for await(const chunk of req){size+=chunk.length;if(size>MAX_BODY){const e=new Error('Request too large.');e.status=413;throw e}chunks.push(chunk)}
  try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{const e=new Error('Invalid JSON.');e.status=400;throw e}
}
export function createApp({apiKey=process.env.OPENROUTER_API_KEY, fetchImpl=globalThis.fetch}={}){
  let inFlight=false;
  return createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    const host=req.headers.host||'';
    if(!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host))return json(res,403,{error:'Only local requests are supported.'});
    let path;try{path=new URL(req.url,'http://localhost').pathname}catch{return json(res,400,{error:'Invalid request URL.'})}
    if(path==='/api/status'&&req.method==='GET')return json(res,200,{aiReady:Boolean(apiKey)});
    if(path==='/api/chat'){
      if(req.method!=='POST')return json(res,405,{error:'Use POST.'});
      if(req.headers.origin!== 'http://'+host)return json(res,403,{error:'Only same-origin browser requests are supported.'});
      if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))return json(res,415,{error:'Use application/json.'});
      if(!apiKey)return json(res,503,{error:'No OpenRouter API key configured.'});
      if(inFlight)return json(res,429,{error:'A model request is already running.'});
      inFlight=true;
      try{
        const body=await readJSON(req);
        if(!body||typeof body.prompt!=='string'||!body.prompt.trim()||body.prompt.length>6000)return json(res,400,{error:'Prompt must contain 1–6000 characters.'});
        const response=await fetchImpl('https://openrouter.ai/api/v1/chat/completions',{
          method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
          body:JSON.stringify({model:'openrouter/free',messages:[{role:'system',content:'You are a helpful study tutor. Support learning, explain uncertainty, do not fabricate citations, and avoid doing graded work on the student’s behalf.'},{role:'user',content:body.prompt}],max_tokens:1200}),
          signal:AbortSignal.timeout(55000)
        });
        if(!response.ok)return json(res,response.status===429?429:502,{error:response.status===429?'Free-model rate limit reached. Try later.':'OpenRouter rejected the request. Check your key and free model availability.'});
        const data=await response.json();const answer=data?.choices?.[0]?.message?.content;
        if(typeof answer!=='string'||!answer.trim())return json(res,502,{error:'The model did not return a text response.'});
        return json(res,200,{answer});
      }catch(e){return json(res,e.status||502,{error:e.status?e.message:'Model request interrupted or unavailable.'})}
      finally{inFlight=false}
    }
    if(req.method!=='GET')return json(res,405,{error:'Use GET.'});
    if(!Object.hasOwn(files,path))return json(res,404,{error:'Not found.'});
    try{const file=files[path];const content=await readFile(resolve(staticRoot,file));res.writeHead(200,{'Content-Type':types[file.split('.').pop()]});res.end(content)}catch{return json(res,500,{error:'Unable to load application.'})}
  });
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){
  const port=Number(process.env.PORT||3000);
  if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid PORT');
  createApp().listen(port,'127.0.0.1',()=>console.log('StudyKit: http://127.0.0.1:'+port));
}
