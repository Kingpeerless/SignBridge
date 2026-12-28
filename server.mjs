import {captions} from './captions.mjs'
import {speak} from './voice.mjs'
import http from 'node:http'
import {randomUUID,randomBytes} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {setTimeout as wait} from 'node:timers/promises'
const demo=process.argv.includes('--demo'),key=process.env.SIGN_SPEAK_API_KEY
if(!demo&&!key?.startsWith('s8k_sk_'))throw Error('Expected a Sign-Speak server key')
const code=randomBytes(6).toString('hex'),host='127.0.0.1:8796'
async function api(path,body,extra={}){
 const res=await fetch('https://api.sign-speak.com/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,...extra},body,redirect:'error',signal:AbortSignal.timeout(45000)})
 if(!res.ok)throw Error(path.split('/')[0]+' returned HTTP '+res.status)
 return res.json()
}
async function poll(path,obj,goal){
 for(let i=0;i<55;i++){
  if(obj.status===goal)return obj
  if(['failed','rejected','cancelled','canceled','expired'].includes(obj.status))throw Error('Sign-Speak status: '+obj.status)
  if(!obj.id)throw Error('Missing job ID')
  await wait(1600)
  obj=await api(path+'/'+encodeURIComponent(obj.id))
 }
 throw Error('Processing timed out. Check the portal before retrying.')
}
async function translate(bytes,type){
 const form=new FormData()
 form.append('purpose','input')
 form.append('file',new Blob([bytes],{type}),'clip.'+type.split('/')[1])
 const file=await poll('files',await api('files',form),'ready')
 const path='sign/translations'
 const job=await api(path,JSON.stringify({model:'iris.5.glance',input:{file_id:file.id},response_format:'srt'}),{'Content-Type':'application/json','Idempotency-Key':randomUUID()})
 const result=await poll(path,job,'completed')
 if(!result.text?.trim())throw Error('No translation returned. Try a clearer clip.')
 return result.text
}
let busy=false
http.createServer(async(req,res)=>{
 function send(status,data){res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
 if(req.headers.host!==host)return send(403,{})
 if(req.method==='GET'&&req.url==='/'){
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(readFileSync(new URL('./practice.html',import.meta.url)))}
 if(req.method!=='POST'||!['/translate','/session','/status','/speak','/captions'].includes(req.url)||req.headers['x-pair']!==code)return send(403,{error:'Check the pairing code in your terminal.'})
 if(req.url==='/captions')return captions(res,send)
 if(req.url==='/speak')return speak(req,res,send)
 if(req.url==='/status')return send(200,{demo})
 if(req.url==='/session'){
  if(demo)return send(409,{error:'Restart with bash start.sh for live signing.'})
  try{
   const data=await api('realtime/client_secrets',JSON.stringify({session:{modalities:['slr'],slr:{model:'iris.5.glance',continuous:true,eagerness:'balanced'}}}),{'Content-Type':'application/json','Sign-Speak-Beta':'slr-continuous'})
   return send(200,{token:data.client_secret.value,ice:data.ice_servers||[]})
  }catch(e){return send(502,{error:e.message+'. Try clip translation.'})}
 }
 if(busy)return send(409,{error:'Another translation is running.'})
 const type=req.headers['content-type']?.split(';')[0]
 if(!['video/webm','video/mp4'].includes(type)||!(+req.headers['content-length']>0&&+req.headers['content-length']<=20971520))return send(400,{error:'Choose MP4 or WebM up to 20 MB.'})
 busy=true
 try{
 const chunks=[]
 for await(const chunk of req)chunks.push(chunk)
 send(200,{demo,text:demo?'[Practice] Could you send the meeting notes by email?':await translate(Buffer.concat(chunks),type)})
 }catch(e){send(502,{error:e.message})}finally{busy=false}
}).listen(8796,'127.0.0.1',()=>console.log(demo?'PRACTICE • simulated translation':'LIVE • Sign-Speak', '\nPairing code:',code,'\nPractice field: http://'+host+'\nStop with Ctrl+C'))
