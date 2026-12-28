;(()=>{
 const $=id=>document.getElementById(id)
 const entries=[]
 function draw(){
  $('lines').replaceChildren()
  for(const {who,text,time} of entries){
   const row=document.createElement('div'),label=document.createElement('b')
   label.textContent=who+' · '+time
   row.append(label,document.createTextNode(text))
   $('lines').append(row)
  }
  $('count').textContent=entries.length
  $('saveLog').disabled=$('clearLog').disabled=!entries.length
  $('lines').scrollTop=$('lines').scrollHeight
 }
 window.addTurn=(who,text)=>{
  if(!$('keep').checked||!text.trim())return
  entries.push({who,text,time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})})
  if(entries.length>100)entries.shift()
  draw()
 }
 $('keep').checked=false
 $('clearLog').onclick=()=>{entries.length=0;draw()}
 $('saveLog').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([entries.map(x=>x.time+'  '+x.who+'\n'+x.text).join('\n\n')],{type:'text/plain'}))
  link.download='SignBridge-session.txt';link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 }
 $('guide').onclick=()=>$('helpBox').showModal()
 $('doneHelp').onclick=()=>$('helpBox').close()
 $('journal').ontoggle=()=>{if($('journal').open)draw()}
 draw()
})()
;(()=>{
 const $=id=>document.getElementById(id)
 function summary(){
  const mic=$('route').value==='mic'
  $('readout').textContent=$('voice').selectedOptions[0].text+'   /   '+(mic?'Meeting microphone':'Speakers')
  $('speak').textContent=mic?'Speak to call':'Speak'
 }
 for(const id of ['route','voice'])$(id).addEventListener('change',summary)
 summary()
})()
