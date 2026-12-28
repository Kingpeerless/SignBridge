(()=>{
 if(globalThis.sbPanel?.isConnected){globalThis.sbPanel.remove();return}
 const host=document.createElement('div')
 globalThis.sbPanel=host
 const root=host.attachShadow({mode:'closed'})
 const frame=document.createElement('iframe')
 frame.title='SignBridge • ASL studio'
 frame.allow='camera; clipboard-write'
 frame.style.cssText='display:block;border:none;width:100%;height:100%;border-radius:20px;background:#f7f6ee'
 host.style.cssText='all:initial!important;position:fixed!important;top:10px!important;right:10px!important;z-index:2147483647!important;width:min(412px,calc(100vw - 20px))!important;height:min(840px,calc(100vh - 20px))!important;border-radius:20px!important;box-shadow:0 12px 60px #051e2440,0 0 0 1px #12352a28!important'
 let target,port,left=false
 function kind(e){
  if(!e?.isConnected||e.disabled||e.readOnly)return ''
  if(location.hostname==='mail.google.com'){
   const recipient=[e.name,e.getAttribute?.('aria-label'),e.getAttribute?.('placeholder'),e.closest('[name="to"],[name="cc"],[name="bcc"]')?.getAttribute?.('name')].find(x=>/^(to|cc|bcc)$/i.test(x))
   if(recipient&&(e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement||e.isContentEditable))return 'Recipient '+recipient.toUpperCase()
   if(e.closest('[role="combobox"]'))return ''
   if(e.isContentEditable&&e.matches('[role="textbox"][aria-multiline="true"],.Am.Al.editable,[aria-label="Message Body"]'))return 'Gmail body'
   return e.name==='subjectbox'?'Subject':''
  }
  if(e instanceof HTMLTextAreaElement)return 'Message box'
  if(e instanceof HTMLInputElement&&['text','search'].includes(e.type))return 'Text field'
  if(e.isContentEditable)return 'Rich text'
  return ''
 }
 function send(data){port?.postMessage(data)}
 function content(e){
  if(!e.isContentEditable)return e.value
  const value=e.innerText.replace(/[\u200b\ufeff]/g,'')
  return /^[\r\n]*$/.test(value)?'':value
 }
 function empty(e){
  return !content(e)&&!e.querySelector('img,video,audio,table,svg,iframe,[contenteditable=false]')
 }
 function remember(){
  let e=document.activeElement
  if(e===host||e===document.body)return
  const label=kind(e)
  target=null
  if(label){
   const s=window.getSelection()
   const range=e.isContentEditable&&s?.rangeCount&&e.contains(s.anchorNode)&&e.contains(s.focusNode)?s.getRangeAt(0).cloneRange():null
   target={e,label,range,start:e.selectionStart,end:e.selectionEnd,old:content(e),selected:range?.toString(),collapsed:range?.collapsed}
  }
  send({label})
 }
 const controller=new AbortController()
 remember()
 for(const type of ['focusin','keyup','mouseup','selectionchange','input'])document.addEventListener(type,remember,{capture:true,signal:controller.signal})
 function spaced(left,text,right){
  const joins=(a,b)=>/[\p{L}\p{N}.!?,;:]$/u.test(a)&&/^[\p{L}\p{N}]/u.test(b)
  return (joins(left,text)?' ':'')+text+(joins(text,right)?' ':'')
 }
 function atCursor(r,text){
  if(!r?.collapsed)return text
  const n=r.startContainer,i=r.startOffset
  if(n?.nodeType!==3)return text
  return spaced(n.data.slice(0,i),text,n.data.slice(i))
 }
 let pending=null,expiry
 function cancel(){
  clearTimeout(expiry)
  pending=null
 }
 function stop(){
  if(!pending)return
  cancel()
  send({result:'Insertion cancelled. Draft preserved.'})
 }
 document.addEventListener('keydown',stop,{capture:true,signal:controller.signal})
 document.addEventListener('click',event=>{
  if(!pending||!event.isTrusted)return
  const {e,text}=pending
  cancel()
  const s=window.getSelection()
  if(!host.isConnected||!e.contains(event.target)||!kind(e)||document.activeElement!==e||!s?.rangeCount||!s.isCollapsed||!e.contains(s.anchorNode)){
   send({result:'Cancelled. Click Insert and then click inside the same message.'})
   return
  }
  try{
   const before=content(e)
   const ok=document.execCommand('insertText',false,atCursor(s.getRangeAt(0),text))
   send({result:ok&&content(e)!==before?'':'Check the message. If empty, use Copy and Ctrl+V.'})
  }catch{send({result:'Use Copy and Ctrl+V in the message.'})}
 },{capture:true,signal:controller.signal})
 function insert(text,approval){
  cancel()
  const t=target
  if(!t||!kind(t.e))return 'Click a text field on this page, then press Insert.'
  const {e,old,start,end,range}=t
  if(t.label.startsWith('Recipient ')){
   text=text.trim()
   if(approval!==t.label||kind(e)!==approval||!/^[-a-zA-Z0-9._%+]+@[a-zA-Z0-9.-]+[.][a-zA-Z]{2,}$/.test(text))return 'Review one email address first.'
   if(old.trim()||content(e).trim())return 'Choose an empty recipient box.'
   e.focus()
   if(document.activeElement!==e||content(e).trim())return 'Re-select the empty recipient field.'
   if(e.isContentEditable){
    if(!document.execCommand('insertText',false,text))return 'Use Copy and paste the address.'
   }else{
    Object.getOwnPropertyDescriptor(e instanceof HTMLInputElement?HTMLInputElement.prototype:HTMLTextAreaElement.prototype,'value').set.call(e,text)
    e.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:text}))
   }
   return 'Check the address in Gmail and select it there. Nothing was sent.'
  }
  if(t.label==='Gmail body')e.focus()
  if(e.isContentEditable&&(old!==content(e)||(!empty(e)&&(!range||!e.contains(range.commonAncestorContainer))))){
   pending={e,text}
   expiry=setTimeout(stop,12000)
   return 'Click inside this same message now to insert. Esc cancels (12 seconds).'
  }
  if(old!==content(e))return 'The field changed. Select it again.'
  if(e.isContentEditable){
   e.focus()
   if(document.activeElement!==e||content(e)!==old)return 'Message changed. Click the intended position again.'
   let cursor=range
   if(empty(e)){
    cursor=document.createRange()
    cursor.setStart(e,0)
    cursor.collapse(true)
   }else if(!cursor||!e.contains(cursor.commonAncestorContainer)||cursor.collapsed!==t.collapsed||cursor.toString()!==t.selected){
    return 'Click inside the editor again to set the cursor.'
   }
   const s=window.getSelection()
   s.removeAllRanges();s.addRange(cursor)
   text=atCursor(cursor,text)
   if(!document.execCommand('insertText',false,text))return 'Editor declined insertion. Use Copy.'
   if(content(e)===old&&t.selected!==text)return 'No visible change. Check the message or use Copy.'
  }else{
   if(e.type!=='textarea'&&/[\r\n]/.test(text))return 'This field accepts a single line.'
   if(start===end&&start!=null)text=spaced(old.slice(0,start),text,old.slice(end))
   const next=old.slice(0,start)+text+old.slice(end)
   if(e.maxLength>=0&&next.length>e.maxLength)return 'Shorten the draft to fit this field.'
   e.focus()
   e.setRangeText(text,start,end,'end')
   e.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:text}))
   if(e.value!==next)return 'Site changed the draft. Check the field first.'
  }
  remember()
  return ''
 }
 const meet=location.hostname==='meet.google.com'
 let timer,previous=''
 function stopMirror(){clearInterval(timer);previous=''}
 function refresh(){
  if(!host.isConnected)return stopMirror()
  const box=[...document.querySelectorAll('[role="region"][aria-label*="caption" i],[aria-label="Captions"],[aria-label="Subtitles"]')].find(n=>!n.closest('button,[role=button]')&&n.getClientRects().length&&n.innerText?.trim())
  const caption=box?.innerText.trim().slice(-1600)||''
  if(caption!==previous){send({caption});previous=caption}
 }
 const src=chrome.runtime.getURL("studio.html")+"#"+globalThis.sbOpen
 frame.onload=()=>{
  const channel=new MessageChannel()
  port=channel.port1
  port.onmessage=({data})=>{
   if(data.action!=='insert')cancel()
   if(data.action==='mirror'){
    stopMirror()
    send({meet,caption:''})
    if(meet&&data.text){refresh();timer=setInterval(refresh,350)}
   }
   if(data.action==='close')host.remove()
   if(data.action==='move'){
    left=!left
    host.style.setProperty('right',left?'auto':'10px','important')
    host.style.setProperty('left',left?'10px':'auto','important')
   }
   if(data.action==='insert'&&data.text?.trim()){
    try{send({result:insert(data.text,data.approval)})}catch{send({result:'Select the field again or use Copy.'})}
   }
  }
  frame.contentWindow.postMessage(src.split("#")[1],chrome.runtime.getURL("").slice(0,-1),[channel.port2])
  send({label:target?.label||''})
 }
 frame.src=src
 root.append(frame)
 document.documentElement.append(host)
 const observer=new MutationObserver(()=>{
  if(!host.isConnected){stopMirror();cancel();controller.abort();port?.close();observer.disconnect()}
 })
 observer.observe(document.documentElement,{childList:true})
})()
