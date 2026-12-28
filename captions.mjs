import {spawn} from 'node:child_process'
import {existsSync} from 'node:fs'
let active=false
export function captions(res,send){
 if(active)return send(409,{error:'Stop captions in the other panel first.'})
 if(!existsSync('.captions/vosk-model-small-en-us-0.15/am/final.mdl'))return send(503,{error:'Run bash setup-captions.sh first.'})
 const env={...process.env}
 delete env.SIGN_SPEAK_API_KEY
 active=true
 const child=spawn('.captions/bin/python',['captions.py'],{env,detached:true,stdio:['ignore','pipe','ignore']})
 res.writeHead(200,{'Content-Type':'application/x-ndjson','Cache-Control':'no-store'})
 res.flushHeaders()
 let done=false
 const heartbeat=setInterval(()=>res.write('\n'),4000)
 function stop(){
  if(done)return
  done=true;active=false
  clearInterval(heartbeat)
  process.off('exit',stop)
  if(child.pid)try{process.kill(-child.pid,'SIGTERM')}catch{}
  if(!res.destroyed)res.end(JSON.stringify({error:'Audio stopped. Check system output, parec and caption setup.'})+'\n')
 }
 process.once('exit',stop)
 res.once('close',stop)
 child.once('error',stop);child.once('close',stop)
 child.stdout.pipe(res,{end:false})
}
