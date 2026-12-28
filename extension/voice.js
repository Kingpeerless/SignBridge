;(()=>{
 const el=id=>document.getElementById(id)
 const note=t=>el('voiceNote').textContent=t
 let current
 function stop(){current?.abort()}
 el('halt').onclick=stop
 el('close').addEventListener('click',stop)
 window.addEventListener('pagehide',stop)
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&current){e.stopImmediatePropagation();stop()}},true)
 el('voiceBox').ontoggle=()=>{if(!el('voiceBox').open)stop()}
 el('route').onchange=()=>note(el('route').value==='mic'?'Select SignBridge_Mic in your call. Others may hear the entire draft.':'Plays on your system output. Use headphones.')
 el('phrase').onchange=e=>{
  if(el('draft').value||el('draft').readOnly)note('Clear your draft first. Your words were kept.')
  else{el('draft').value=e.target.value;el('draft').dispatchEvent(new Event('input'));note('Review the phrase before speaking.')}
  e.target.value=''
 }
 el('speak').onclick=async()=>{
  const text=el('draft').value.trim(),pair=el('pair').value.trim(),route=el('route').value
  if(current||el('draft').readOnly)return note('Finish recording or translating first.')
  if(!text||text.length>600)return note('Review a draft of 1–600 characters.')
  if(!/^[a-f0-9]{12}$/.test(pair))return note('Enter your terminal pairing code.')
  current=new AbortController()
  const lock=b=>{for(const id of ['speak','voice','speed','route','phrase'])el(id).disabled=b;el('halt').disabled=!b}
  lock(true)
  note(route==='mic'?'Sending speech to meeting mic…':'Playing on system output…')
  try{
   const r=await fetch('http://127.0.0.1:8796/speak',{method:'POST',headers:{'X-Pair':pair},body:JSON.stringify({text,route,voice:el('voice').value,rate:Number(el('speed').value)}),signal:current.signal})
   const data=await r.json()
   if(r.ok&&document.body.classList.contains('talk'))window.addTurn?.(route==='mic'?'My reply':'Speaker playback',text)
   note(r.ok?'Playback finished.':data.error||'Check your pairing code.')
  }catch{note(current.signal.aborted?'Stopped.':'Start the updated SignBridge server.')}
  finally{current=null;lock(false)}
 }
})()
