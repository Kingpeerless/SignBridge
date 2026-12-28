import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,rm} from 'node:fs/promises'
import {synth} from './voice.mjs'
for(const [v,r] of [['slt',1],['awb',0.85],['kal',1.15]]){
 const audio=await synth('Could you repeat the question?',v,r)
 assert(audio.length>10000&&audio.some(x=>x))
}
const dir=await mkdtemp('/tmp/sb-audio-')
await writeFile(dir+'/pactl','#!/bin/sh\necho headphones\n',{mode:0o700})
await writeFile(dir+'/paplay',`#!/bin/sh
case "$1" in
 --device=sb_voice|--device=headphones) test "$(wc -c)" -gt 10000 ;;
 *) exit 1 ;;
esac
`,{mode:0o700})
const server=spawn(process.execPath,['server.mjs','--demo'],{env:{...process.env,PATH:dir+':'+process.env.PATH}})
try{
 const code=(await once(server.stdout,'data'))[0].toString().match(/code: (\w+)/)[1]
 async function check(route,expected,key=code,text='I am ready for the interview.'){
  const r=await fetch('http://127.0.0.1:8796/speak',{method:'POST',headers:{'X-Pair':key},body:JSON.stringify({text,voice:'slt',rate:1,route})})
  assert.equal(r.status,expected,await r.text())
 }
 await check('mic',403,'wrong')
 await check('other',400)
 await check('local',400,code,'x'.repeat(601))
 await check('mic',200)
 await check('local',200)
 console.log('PASS real synthesis, pairing, validation, simulated audio devices')
}finally{server.kill();await rm(dir,{recursive:true,force:true})}
