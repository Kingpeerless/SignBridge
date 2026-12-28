import {synth} from './voice.mjs'
import assert from 'node:assert/strict'
for(const voice of ['am_michael','af_heart','bf_emma']){
 const pcm=await synth('Thank you for inviting me. Could you tell me a little more about the role?',voice,1)
 assert(pcm.length>64000&&pcm.some(x=>x))
 console.log(voice,pcm.length/32000,'seconds')
}
