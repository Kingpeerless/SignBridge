;(()=>{
 const $=id=>document.getElementById(id)
 let enabled=false,held=false,latest='',meet=false
 const hint='In Google Meet, turn on CC. Show the visible captions here while you prepare your reply.'
 let stream,notice=''
 const local=()=>$('source').value==='system'
 const ctx=$('meter').getContext('2d')
 const samples=Array(90).fill(0)
 function meter(level){
  samples.shift();samples.push(level)
  ctx.clearRect(0,0,720,68)
  samples.forEach((v,i)=>{
   const h=3+62*v
   ctx.fillStyle=v>.67?'#ff906e':v>.02?'#cafa8b':'#557068'
   ctx.fillRect(i*8,34-h/2,4,h)
  })
 }
 function paint(){
  if(held)return
  $('capLabel').textContent=local()?(enabled?'Listening':'Live transcription'):(latest?'MEET · LIVE':'MEET CAPTIONS')
  $('words').textContent=latest||notice||(local()?'See what’s being said.':enabled?(meet?'Waiting for Meet CC…':'Open inside Google Meet.'):hint)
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
   if(!r.ok)throw Error((await r.json()).error||'Restart the 1.1 server.')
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
     if('level' in msg){meter(msg.level);continue}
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
  samples.fill(0);meter(0)
  $('incoming').classList.toggle('running',on)
  $('meter').hidden=!local()
  enabled=on;held=false;latest=''
  $('source').disabled=on
  $('hold').textContent='Hold'
  $('scope').textContent=local()?'Captures all output audio locally. Ask permission first.':'Requires live captions in Google Meet.'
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
  if(held)$('capLabel').textContent='Question held'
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
   $('status').classList.remove('idle');$('status').textContent='Finish signing or speaking before switching.';return
  }
  if(document.body.classList.contains('review'))$('expand').click()
  $('write').setAttribute('aria-pressed',!talk)
  $('talk').setAttribute('aria-pressed',talk)
  document.body.classList.toggle('talk',talk)
  $('incoming').hidden=$('cameraToggle').hidden=!talk
  $('voiceBox').open=false
  $('draft').placeholder=talk?'Type your reply or sign above…':'Write or review your message…'
  camera(false)
  mirror(false)
  if(talk&&!$('pair').value)camera(true)
 }
 $('talk').onclick=()=>mode(true)
 $('write').onclick=()=>mode(false)
})()
