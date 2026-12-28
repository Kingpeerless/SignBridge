import {render} from './engine.mjs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdtemp,writeFile,rm} from 'node:fs/promises'
const run=promisify(execFile)
const neural=['am_michael','af_heart','bf_emma']
export async function synth(text,voice,rate,signal){
 if(![...neural,'amy','slt','awb','kal'].includes(voice)||![0.85,1,1.15].includes(rate))throw Error()
 const dir=await mkdtemp('/dev/shm/signbridge-')
 try{
  await writeFile(dir+'/draft',text,{mode:0o600})
  if(voice==='amy'||neural.includes(voice)){
   const opts={signal,timeout:60000,env:{PATH:process.env.PATH,LANG:'C.UTF-8'}}
   if(neural.includes(voice))await render(dir,voice,rate,signal)
   else await run('.voice/bin/python',['-m','piper_tts','-m','.voice/en_US-amy-medium.onnx','-i',dir+'/draft','-f',dir+'/voice.wav','--length-scale',String(1/rate),'--sentence-silence','0.18'],opts)
   return (await run('ffmpeg',['-v','error','-i',dir+'/voice.wav','-ar','16000','-ac','1','-f','s16le','pipe:1'],{...opts,encoding:'buffer',maxBuffer:12000000})).stdout
  }
  return (await run('ffmpeg',['-v','error','-f','lavfi','-i','flite=textfile='+dir+'/draft:voice='+voice,'-af','atempo='+rate,'-ar','16000','-ac','1','-f','s16le','pipe:1'],{signal,encoding:'buffer',maxBuffer:8000000,timeout:20000,env:{PATH:process.env.PATH}})).stdout
 }finally{await rm(dir,{recursive:true,force:true})}
}
let active=false
export async function speak(req,res,send){
 if(active)return send(409,{error:'Another panel is speaking.'})
 active=true
 const ctl=new AbortController()
 res.on('close',()=>ctl.abort())
 let error='Check the draft and voice settings.'
 try{
  let body=''
  req.setEncoding('utf8')
  for await(const part of req){body+=part;if(body.length>5000)throw Error()}
  const {text,voice,rate,route}=JSON.parse(body)
  if(typeof text!=='string'||!text.trim()||text.length>600||!['mic','local'].includes(route))throw Error()
  error=neural.includes(voice)?'Check FFmpeg and run bash setup-kokoro.sh, or choose SLT.':voice==='amy'?'Check FFmpeg and run bash setup-voice.sh or choose SLT.':'Speech unavailable. Check FFmpeg with Flite support.'
  const pcm=await synth(text,voice,rate,ctl.signal)
  if(!pcm.length)throw Error()
  const opts={signal:ctl.signal,timeout:260000,env:{...process.env}}
  delete opts.env.SIGN_SPEAK_API_KEY
  error='Check your audio output and run bash mic.sh for meeting mode.'
  const sink=route==='mic'?'sb_voice':(await run('pactl',['get-default-sink'],opts)).stdout.trim()
  if(!sink||route==='local'&&sink==='sb_voice')return send(409,{error:'Choose your headphones as system output first.'})
  const player=run('paplay',['--device='+sink,'--raw','--format=s16le','--channels=1','--rate=16000','--latency-msec=60'],opts)
  player.child.stdin.on('error',()=>{})
  player.child.stdin.end(pcm)
  await player
  send(200,{})
 }catch{if(!res.destroyed)send(400,{error})}finally{active=false}
}
