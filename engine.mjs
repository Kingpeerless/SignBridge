import {spawn} from 'node:child_process'
let worker, idle, running=false
function release(){
 clearTimeout(idle)
 worker?.kill()
 worker=null
}
process.once('exit',release)
export function render(folder,voice,rate,signal){
 if(running||signal?.aborted)return Promise.reject(Error('Busy or stopped'))
 running=true
 clearTimeout(idle)
 return new Promise((resolve,reject)=>{
  const child=worker??=spawn('.kokoro/bin/python',['-u','neural.py'],{env:{PATH:process.env.PATH,LANG:'C.UTF-8'},stdio:['pipe','pipe','inherit']})
  let done=false
  function fail(){finish(false)}
  function result(data){finish(data.toString().trim()==='ok')}
  function finish(ok){
   if(done)return
   done=true;running=false
   clearTimeout(timeout)
   signal?.removeEventListener('abort',fail)
   child.stdout.off('data',result)
   child.off('exit',fail)
   if(!ok){release();reject(Error('Voice stopped'));return}
   idle=setTimeout(release,300000).unref()
   child.unref();child.stdin.unref();child.stdout.unref()
   resolve()
  }
  if(!child.listeningForFailure){
   child.listeningForFailure=true
   child.on('error',fail)
   child.on('exit',()=>{if(worker===child)worker=null})
   child.stdin.on('error',()=>child.kill())
  }
  child.ref();child.stdout.ref();child.stdin.ref()
  const timeout=setTimeout(fail,120000)
  signal?.addEventListener('abort',fail,{once:true})
  child.once('exit',fail)
  child.stdout.once('data',result)
  child.stdin.write(JSON.stringify([folder,voice,rate])+'\n')
 })
}
