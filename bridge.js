// Isolated world. Never send extension data to the page.
(() => {
  let invalid=false
  document.addEventListener('handlab-1-frame', event=>{
    if(invalid || typeof event.detail!=='string' || event.detail.length>120000) return
    try {
      const m=JSON.parse(event.detail)
      if(!['frame','stats','closed','roster','deckRef','opponent','favorites'].includes(m.kind))return
      chrome.runtime.sendMessage(m).catch(()=>{})
    } catch {if(!chrome.runtime?.id)invalid=true}
  })
})()
