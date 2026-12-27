chrome.action.onClicked.addListener(async tab=>{
 try{
  const value=crypto.randomUUID()
  await chrome.storage.session.set({['open'+tab.id]:value})
  await chrome.scripting.executeScript({target:{tabId:tab.id},func:v=>{globalThis.sbOpen=v},args:[value]})
  await chrome.scripting.executeScript({target:{tabId:tab.id},files:['panel.js']})
 }catch{
  await chrome.tabs.create({url:chrome.runtime.getURL('studio.html?standalone')})
 }
})
chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
 if(!sender.tab||!msg.open)return
 const key='open'+sender.tab.id
 chrome.storage.session.get(key).then(data=>reply(data[key]===msg.open))
 return true
})
