import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {once} from 'node:events'
const proc=spawn(process.execPath,['server.mjs','--demo'])
try{
const code=(await once(proc.stdout,'data'))[0].toString().match(/code: (\w+)/)[1]
const url='http://127.0.0.1:8796/translate'
assert.equal((await fetch(url,{method:'POST'})).status,403)
const fields={}
const el=id=>fields[id]??={value:'',classList:{remove(){}},play:async()=>{}}
globalThis.document={getElementById:el}
globalThis.window={addEventListener(){}}
globalThis.HTMLTextAreaElement=class{type='textarea';maxLength=-1;isConnected=true;value='Hi ';selectionStart=3;selectionEnd=3;focus(){}setRangeText(t){this.value+=t}dispatchEvent(){}}
document.activeElement=new HTMLTextAreaElement()
globalThis.chrome={action:{onClicked:{addListener(fn){globalThis.openTab=fn}}},runtime:{getURL:x=>'https://example.org/'+x},tabs:{create({url}){globalThis.location=new URL(url)},update(){}},scripting:{executeScript:async({func,args})=>[{result:func(...args)}]},storage:{session:{get:async()=>({}),set:async()=>{}}}}
navigator.mediaDevices={getUserMedia:async()=>({getTracks:()=>[]})}
globalThis.MediaRecorder=class{static isTypeSupported(){return true}mimeType='video/mp4';start(){this.state='recording'}stop(){this.state='inactive';this.ondataavailable({data:'test'});this.onstop()}}
const events={},page={}
globalThis.location={hash:'#test'}
window.parent={}
window.getSelection=()=>null
window.addEventListener=(k,f)=>events[k]=f
document.addEventListener=(k,f)=>page[k]=f
document.body={classList:{add(){},remove(){}}}
chrome.runtime.sendMessage=async()=>true
globalThis.MutationObserver=class{observe(){}}
globalThis.sbOpen='test'
let frame
document.documentElement={append(e){e.isConnected=true}}
document.createElement=name=>{
 const item={style:{},attachShadow:()=>({append(){}})}
 if(name==='iframe')frame=item
 return item
}
await import('./extension/studio.js')
await import('./extension/panel.js')
frame.contentWindow={postMessage:(data,origin,ports)=>events.message({source:window.parent,data,ports})}
frame.onload()
const pause=()=>new Promise(resolve=>setTimeout(resolve,30))
await pause()
el('pair').value=code
await el('record').onclick()
await el('record').onclick()
assert(el('translate').disabled)
el('consent').checked=true;el('consent').onchange()
assert(!el('translate').disabled)
await el('translate').onclick()
assert.match(el('draft').value,/Practice/)
el('draft').value='there'
el('insert').onclick()
await pause()
assert.equal(document.activeElement.value,'Hi there')
document.activeElement=new HTMLTextAreaElement()
page.focusin()
await pause()
el('insert').onclick()
await pause()
assert.equal(document.activeElement.value,'Hi there')
globalThis.HTMLInputElement=class{}
const rich=document.activeElement={isConnected:true,isContentEditable:true,innerHTML:'<br>',innerText:'',focus(){},querySelector(){return null},contains(){return true}}
const sel={rangeCount:0,removeAllRanges(){},addRange(r){this.cursor=r}}
window.getSelection=()=>sel
document.createRange=()=>({setStart(node,i){assert.equal(node,rich);assert.equal(i,0)},collapse(){this.collapsed=true}})
let writes=0
document.execCommand=(cmd,ui,str)=>{assert.equal(cmd,'insertText');assert(sel.cursor.collapsed);rich.innerText=str;writes++;return true}
page.focusin()
await pause()
rich.innerHTML='<div><br></div>'
rich.innerText='\n'
el('insert').onclick()
await pause()
assert.equal(rich.innerText,'there')
assert.equal(writes,1)
page.focusin()
await pause()
rich.innerText='New user edit'
el('insert').onclick()
await pause()
assert.equal(writes,1)
assert.equal(rich.innerText,'New user edit')
assert.match(el('status').textContent,/Click inside/)
page.keydown({key:'Escape'})
page.click({isTrusted:true,target:rich})
assert.equal(writes,1)
location.hostname='mail.google.com'
rich.closest=()=>null
rich.matches=()=>true
sel.isCollapsed=true
sel.rangeCount=1
sel.getRangeAt=()=>({cloneRange:()=>({collapsed:true})})
page.focusin()
await pause()
rich.innerText='Press / for Help me write'
el('insert').onclick()
await pause()
assert.equal(writes,1)
page.click({isTrusted:false,target:rich})
assert.equal(writes,1)
page.click({isTrusted:true,target:rich})
assert.equal(writes,2)
page.click({isTrusted:true,target:rich})
assert.equal(writes,2)
document.activeElement={isConnected:true,name:'to',closest:()=>true}
page.focusin()
await pause()
el('insert').onclick()
await pause()
assert.equal(writes,2)
assert.match(el('status').textContent,/Click a text box/)
globalThis.HTMLInputElement=class{isConnected=true;name='to';get value(){return this.v||''}set value(v){this.v=v}closest(){return null}focus(){}dispatchEvent(){}}
const to=document.activeElement=new HTMLInputElement()
page.focusin()
await pause()
el('insert').onclick()
assert.match(el('status').textContent,/one email/)
el('draft').value='alex@example.com'
el('approve').showModal=()=>{}
el('insert').onclick()
assert.equal(to.value,'')
el('approve').returnValue='yes'
el('approve').onclose()
await pause()
assert.equal(to.value,'alex@example.com')
rich.innerText=''
document.activeElement=rich
page.focusin()
await pause()
el('draft').value='one click'
el('insert').onclick()
await pause()
assert.equal(rich.innerText,'one click')
el("mode").dataset={}
await el('pair').oninput()
assert.equal(el('mode').textContent,'Practice')
let dc,closed=false,stopped=false
globalThis.fetch=async url=>({ok:true,json:async()=>url.endsWith('status')?{demo:false}:{token:'stub',ice:[]},text:async()=>''})
navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[{stop(){stopped=true}}],getVideoTracks:()=>[{}]})
el('preview').removeAttribute=()=>{}
globalThis.RTCPeerConnection=class{
 iceGatheringState='complete';localDescription={sdp:'stub'}
 addTrack(){}addTransceiver(){}createOffer(){}setLocalDescription(){}setRemoteDescription(){}
 close(){closed=true}
 createDataChannel(){return dc={send(msg){this.last=JSON.parse(msg).type}}}
}
el('draft').value=''
el('consent').checked=true
await el('realtime').onclick()
const emit=(type,text)=>dc.onmessage({data:JSON.stringify({type,text})})
emit('session.admitted')
assert.equal(dc.last,'slr.start')
emit('slr.started')
emit('slr.transcript.delta','test')
assert.equal(el('draft').value,'test')
await el('realtime').onclick()
assert.equal(dc.last,'slr.stop')
emit('slr.transcript.done','Testing.')
assert.equal(el('draft').value,'Testing.')
assert(stopped&&closed)
document.body.classList.toggle=()=>{}; el("expand").setAttribute=()=>{}; el("preview").pause=()=>{}; el("draft").focus=()=>{}; el("expand").onclick(); assert.equal(el("expand").textContent,"Restore video"); el("expand").onclick(); assert.equal(el("expand").textContent,"Expand draft"); assert.equal(el("draft").value,"Testing.")
console.log('PASS practice, Gmail fallback and direct, address confirmation, simulated RTC lifecycle')
}finally{proc.kill()}
process.exit(0)
