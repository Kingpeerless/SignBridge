let handshake
window.addEventListener("message",event=>{if(event.source===window.parent&&event.data===location.hash.slice(1)&&event.ports[0])handshake=event})
async function launch(){
if(window.parent!==window&&(!location.hash||!await chrome.runtime.sendMessage({open:location.hash.slice(1)}))){document.body.textContent="Open SignBridge using the toolbar.";return}
const $=id=>document.getElementById(id)
let port,field='',clock,seconds=0
const standalone=window.parent===window
function send(action,text,approval){port?.postMessage({action,text,approval})}
const connect=event=>{
 if(port||standalone||event.source!==window.parent||!location.hash||event.data!==location.hash.slice(1)||!event.ports[0])return
 port=event.ports[0]
 port.onmessage=({data})=>{
 if('caption' in data)window.bridgeCaption?.(data)
 if('label' in data){
 field=data.label
 $('insert').textContent=field.startsWith('Recipient ')?'Review address':'Insert ↗'
 $('destination').textContent=field?'✓ '+field+' selected':'Click a text field on the page, then insert.'
 update()
 }
 if('result' in data){
 say(data.result||'Inserted. Check your message before sending.')
 if(!data.result)$('insert').disabled=true
 }
 }
}
window.toggleMirror=enabled=>send('mirror',enabled)
if(handshake)connect(handshake)
window.addEventListener('message',connect)
$('move').onclick=()=>send('move')
$('close').onclick=()=>{off();if(standalone)window.close();else send('close')}
const say=t=>{$('status').classList.remove('idle');$('status').textContent=t}
let clip,url,rec,stream,timer,busy=false
chrome.storage.session.get('pair').then(x=>{if(x.pair){$('pair').value=x.pair;check()}})
if(standalone){
 $('move').hidden=true
 $('destination').textContent='Chrome restricted this page. Copy here or reopen on a website.'
}
let expanded=false
function toggleReview(){
 if(busy||rec?.state==='recording')return
 expanded=!expanded
 if(expanded)$('preview').pause()
 document.body.classList.toggle('review',expanded)
 $('expand').setAttribute('aria-expanded',String(expanded))
 $('expand').textContent=expanded?'Restore video':'Expand draft'
 $('draft').focus()
}
$('expand').onclick=toggleReview
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&expanded&&!$('approve').open)toggleReview()
})
function update(){
 const recording=rec?.state==='recording'
 $('realtime').disabled=!rtc&&(busy||recording||!$('consent').checked)
 $('draft').readOnly=busy
 $('consent').disabled=busy
 $('translate').disabled=busy||!clip||!$('consent').checked||recording
 $('upload').disabled=busy||recording
 $('expand').disabled=busy||recording
 $('record').disabled=busy
 $('copy').disabled=busy||!$('draft').value.trim()
 $('insert').disabled=$('copy').disabled||standalone
}
$('draft').oninput=$('consent').onchange=update
function show(blob){
 if(url)URL.revokeObjectURL(url)
 clip=blob
 $('draft').value=''
 $('consent').checked=false
 $('hint').hidden=true
 Object.assign($('preview'),{hidden:false,srcObject:null,controls:true,src:url=URL.createObjectURL(blob)})
 $('info').textContent=(blob.size/1048576).toFixed(2)+' MB · '+blob.type.split(';')[0]
 say('Preview the clip before translating.')
 update()
}
$('upload').onclick=()=>$('file').click()
$('file').onchange=e=>{
 const f=e.target.files[0]
 if(f&&f.size>20971520)say('Choose a file under 20 MB.')
 else if(f)show(f)
 e.target.value=''
}
function off(){clearInterval(clock);document.body.classList.remove('live');clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop())}
window.addEventListener('pagehide',off)
$('record').onclick=async()=>{
 if(rec?.state==='recording'){rec.stop();return}
 busy=true;update()
 try{
 stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480},audio:false})
 const parts=[]
 rec=new MediaRecorder(stream,{mimeType:MediaRecorder.isTypeSupported('video/mp4')?'video/mp4':'video/webm',videoBitsPerSecond:1400000})
 rec.ondataavailable=e=>parts.push(e.data)
 rec.onstop=()=>{off();$('record').textContent='● Record';show(new Blob(parts,{type:rec.mimeType.split(';')[0]}))}
 $('hint').hidden=true
 Object.assign($('preview'),{hidden:false,controls:false,srcObject:stream})
 await $('preview').play()
 rec.start()
 document.body.classList.add('live')
 seconds=30
 $('info').textContent='● REC · 30s'
 clock=setInterval(()=>{$('info').textContent='● REC · '+ --seconds+'s'},1000)
 $('draft').value=''
 $('record').textContent='■ Stop'
 say('Recording · stops after 30 seconds')
 timer=setTimeout(()=>{if(rec.state==='recording')rec.stop()},30000)
 }catch{off();say('Camera unavailable. Allow camera access or choose a video.')}
 finally{busy=false;update()}
}
$('translate').onclick=async()=>{
 const pair=$('pair').value.trim()
 if(!/^[a-f0-9]{12}$/.test(pair))return say('Enter the 12-character terminal pairing code, never your API key.')
 busy=true;update();say('Translating… Keep this panel open.')
 try{
 const res=await fetch('http://127.0.0.1:8796/translate',{method:'POST',headers:{'X-Pair':pair},body:clip})
 const data=await res.json()
 if(!res.ok)return say(data.error||'Request rejected.')
 await chrome.storage.session.set({pair})
 $('draft').value=data.text
 say(data.demo?'Practice mode · simulated text.':'Translation ready for review.')
 }catch{say('Cannot reach the local server. Check your terminal.')}
 finally{busy=false;update()}
}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('draft').value);say('Copied. Paste into your editor.')}catch{ $('draft').select();say('Press Ctrl+C to copy.')}}
$('insert').onclick=()=>{
 if(!port)return say('Reopen SignBridge on a normal website or use Copy.')
 if(!field)return say('Click a text box on the page first. Your draft stays here.')
 if(field.startsWith('Recipient ')){
  const address=$('draft').value.trim()
  if(!/^[-a-zA-Z0-9._%+]+@[a-zA-Z0-9.-]+[.][a-zA-Z]{2,}$/.test(address))return say('Enter one email address, such as alex@example.com.')
  if($('approve')?.showModal){
   const selected=field
   $('address').textContent=selected+' · '+address
   $('approve').onclose=()=>{if($('approve').returnValue==='yes'&&selected===field)send('insert',address,selected)}
   $('approve').returnValue=''
   $('approve').showModal()
  }
  return
 }
 send('insert',$('draft').value)
}
let rtc=null
async function local(path,pair){
 if(!/^[a-f0-9]{12}$/.test(pair))throw Error('Enter the terminal pairing code.')
 const res=await fetch('http://127.0.0.1:8796/'+path,{method:'POST',headers:{'X-Pair':pair}})
 const data=await res.json()
 if(!res.ok)throw Error(data.error||'Pair again.')
 return data
}
async function check(){
 const pair=$('pair').value.trim(),badge=$('mode')
 badge.textContent='Checking'
 badge.dataset.state=''
 try{
  const d=await local('status',pair)
  if(pair!==$('pair').value.trim())return
  badge.textContent=d.demo?'Practice':'Live server'
  badge.dataset.state='on'
  await chrome.storage.session.set({pair})
 }catch{if(pair===$('pair').value.trim())badge.textContent=pair?'Offline':'Unpaired'}
}
$('pair').oninput=check
window.addEventListener('focus',()=>{if($('pair').value&&!rtc)check()})
function endLive(message){
 const call=rtc
 if(!call)return
 rtc=null
 clearTimeout(call.limit)
 call.abort.abort()
 call.pc?.close()
 call.media?.getTracks().forEach(t=>t.stop())
 $('preview').srcObject=null
 $('preview').hidden=true
 $('hint').hidden=false
 $('info').textContent='ASL → ENGLISH'
 $('realtime').textContent='Live β'
 $('consent').checked=false
 busy=false;update();say(message)
}
window.addEventListener('pagehide',()=>endLive('Closed'))
$('realtime').onclick=async()=>{
 if(rtc){
  if(!rtc.started||rtc.stopping)return endLive('Stream cancelled. Review any partial text.')
  rtc.stopping=true
  clearTimeout(rtc.limit)
  rtc.limit=setTimeout(()=>endLive('Final result timed out. Check partial text.'),12000)
  rtc.media.getTracks().forEach(t=>t.enabled=false)
  $('realtime').textContent='Cancel'
  say('Finalizing…')
  try{rtc.dc.send(JSON.stringify({type:'slr.stop'}))}catch{endLive('Disconnected. Review partial text.')}
  return
 }
 if(!$('consent').checked)return
 const c=rtc={abort:new AbortController()},base=$('draft').value.trim()
 busy=true;update()
 $('realtime').textContent='Cancel'
 say('Connecting camera · no microphone')
 c.limit=setTimeout(()=>endLive('Connection timed out. Try Record.'),45000)
 try{
  const pair=$('pair').value.trim()
  if((await local('status',pair)).demo)throw Error('Start the live server with bash start.sh first.')
  if(rtc!==c)return
  const media=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480},audio:false})
  if(rtc!==c){media.getTracks().forEach(t=>t.stop());return}
  c.media=media
  Object.assign($('preview'),{hidden:false,controls:false,srcObject:media})
  $('hint').hidden=true
  clip=null
  $('preview').removeAttribute('src')
  await $('preview').play()
  if(rtc!==c)return
  const {token,ice}=await local('session',pair)
  if(rtc!==c)return
  const pc=c.pc=new RTCPeerConnection({iceServers:ice})
  pc.addTransceiver('audio',{direction:'recvonly'})
  pc.addTrack(media.getVideoTracks()[0],media)
  const dc=c.dc=pc.createDataChannel('sign-speak-events')
  dc.onclose=()=>{if(rtc===c)endLive('Disconnected. Review any partial draft.')}
  dc.onmessage=({data})=>{
   if(rtc!==c)return
   let m
   try{m=JSON.parse(data)}catch{return}
   if(m.type==='session.waiting')say('Waiting for a Sign-Speak slot…')
   if(m.type==='session.admitted')dc.send(JSON.stringify({type:'slr.start'}))
   if(m.type==='slr.started'){
    c.started=true;clearTimeout(c.limit)
    c.limit=setTimeout(()=>$('realtime').onclick(),60000)
    $('realtime').textContent='■ Finish';$('info').textContent='● LIVE ASL'
    say('Sign now · 60s max. Finish to edit.')
   }
   if(['slr.transcript.delta','slr.transcript.done'].includes(m.type)){
    const words=m.text||m.segments?.map(x=>x.text).join(' ')
    if(words)$('draft').value=[base,words].filter(Boolean).join(' ')
    if(m.type==='slr.transcript.done')endLive(words?'Review your translation.':'No final text. Check any partial draft.')
   }
   if(m.type?.endsWith('error'))endLive('Sign-Speak rejected the session. Try Record.')
  }
  await pc.setLocalDescription(await pc.createOffer())
  if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
   pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')resolve()}
   c.abort.signal.addEventListener('abort',resolve)
  })
  if(rtc!==c)return
  const res=await fetch('https://api.sign-speak.com/v1/realtime/calls',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/sdp'},body:pc.localDescription.sdp,signal:c.abort.signal})
  if(!res.ok)throw Error('Live call HTTP '+res.status+'. Try Record.')
  await pc.setRemoteDescription({type:'answer',sdp:await res.text()})
 }catch(e){if(rtc===c)endLive(e.message||'Could not connect. Try Record.')}
}

document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&rtc)endLive('Stream closed when tab was hidden.')
 if(document.hidden&&rec?.state==='recording'){rec.stop();off()}
})

}
launch()
