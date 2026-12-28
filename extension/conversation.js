;(()=>{
 const $=id=>document.getElementById(id)
 let enabled=false,held=false,latest='',meet=false
 const hint='In Google Meet, turn on CC. Show the visible captions here while you prepare your reply.'
 let stream,notice=''
 const local=()=>$('source').value==='system'
 function paint(){
  if(held)return
  $('capLabel').textContent=local()?(enabled?'SIGNBRIDGE · LISTENING':'LOCAL · ENGLISH'):(latest?'MEET · LIVE':'MEET CAPTIONS')
  $('words').textContent=latest||notice||(local()?'Read a call, video or podcast as it plays.':enabled?(meet?'Waiting for Meet CC…':'Open inside Google Meet.'):hint)
  $('hold').disabled=!latest
  $('words').scrollTop=latest?$('words').scrollHeight:0
 }
 window.bridgeCaption=data=>{
  if(!enabled||local())return
  if('meet' in data)meet=data.meet
  latest=data.caption
  paint()
 }
 async function listen(){
  const ctl=stream=new AbortController()
  let history='',buffer=''
  try{
   const pair=$('pair').value.trim()
   if(!/^[0-9a-f]{12}$/.test(pair))throw Error('Enter the terminal pairing code under Sign a reply.')
   notice='Starting local recognition…';paint()
   const r=await fetch('http://127.0.0.1:8796/captions',{method:'POST',headers:{'X-Pair':pair},signal:ctl.signal})
   if(!r.ok)throw Error((await r.json()).error||'Restart the 0.7 server.')
   const reader=r.body.pipeThrough(new TextDecoderStream()).getReader()
   while(stream===ctl){
    const {done,value}=await reader.read()
    if(stream!==ctl)return
    if(done)throw Error('Audio stream ended.')
    const lines=(buffer+value).split('\n')
    buffer=lines.pop()
    for(const line of lines){
     if(!line.trim())continue
     const msg=JSON.parse(line)
     if(msg.error)throw Error(msg.error)
     notice='Waiting for English speech…'
     if(msg.final)window.addTurn?.('Audio',msg.final)
     if(msg.final)history=(history+msg.final+'\n').slice(-1500)
     latest=(history+(msg.partial||'')).trim()
     paint()
    }
   }
  }catch(e){
   if(stream===ctl){mirror(false);notice=e instanceof TypeError?'Start the updated server and pair again.':e.message;paint()}
  }
 }
 function mirror(on){
  stream?.abort();stream=null;notice=''
  enabled=on;held=false;latest=''
  $('source').disabled=on
  $('hold').textContent='Hold'
  $('scope').textContent=local()?'All audio on the default output is transcribed locally. Get permission first.':'Requires live captions in Google Meet.'
  $('mirror').textContent=on?'Stop captions':local()?'Start captions':'Show captions here'
  window.toggleMirror?.(on&&!local())
  paint()
  if(on&&local())listen()
 }
 $('source').onchange=()=>mirror(false)
 window.addEventListener('pagehide',()=>stream?.abort())
 $('close').addEventListener('click',()=>stream?.abort())
 $('mirror').onclick=()=>mirror(!enabled)
 $('hold').onclick=()=>{
  held=!held
  if(held&&!local())window.addTurn?.('Held caption',latest)
  $('hold').textContent=held?'Resume':'Hold'
  if(held)$('capLabel').textContent='HELD · ON THIS SCREEN'
  paint()
 }
 $('size').onclick=()=>{$('size').textContent=$('words').classList.toggle('large')?'Aa −':'Aa +'}
 function camera(show){
  document.body.classList.toggle('capture',show)
  $('cameraToggle').textContent=show?'− Hide sign controls':'＋ Sign a reply'
  $('cameraToggle').setAttribute('aria-expanded',show)
 }
 $('cameraToggle').onclick=()=>{
  if($('draft').readOnly||$('preview').srcObject)return
  if(document.body.classList.contains('review'))$('expand').click()
  camera(!document.body.classList.contains('capture'))
 }
 function mode(talk){
  if($('draft').readOnly||$('preview').srcObject||!$('halt').disabled){
   $('status').textContent='Finish signing or speaking before switching.';return
  }
  if(document.body.classList.contains('review'))$('expand').click()
  $('write').setAttribute('aria-pressed',!talk)
  $('talk').setAttribute('aria-pressed',talk)
  document.body.classList.toggle('talk',talk)
  $('incoming').hidden=$('cameraToggle').hidden=!talk
  $('voiceBox').open=false
  camera(false)
  mirror(false)
  if(talk&&!$('pair').value)camera(true)
 }
 $('talk').onclick=()=>mode(true)
 $('write').onclick=()=>mode(false)
})()
