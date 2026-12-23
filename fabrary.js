// This isolated script is silent unless Hand Lab requested this exact deck
// in this tab. Inspect the displayed Cards list only, never account storage.
;(()=>{
 const id=location.pathname.match(/^\/decks\/([0-9A-HJKMNP-TV-Z]{26})\/?$/i)?.[1]?.toUpperCase()
 if(!id)return
 const send=kind=>chrome.runtime.sendMessage({kind,id}).catch(()=>null)
 async function read(){
   if(!(await send('checkDeck'))?.requested)return
   const start=Date.now()
   let sent=false,previous='',stable=0
   function tick(){
     if(sent||!location.pathname.toUpperCase().includes(id))return
     const parts=[]
     for(const head of document.querySelectorAll('h3')){
       const m=head.innerText.trim().match(/^(Deck|Main deck|Arena|Inventory|Sideboard)\s*\((\d+)/i)
       if(!m)continue
       const section=/arena/i.test(m[1])?'gear':/inventory|sideboard/i.test(m[1])?'inventory':'cards'
       const rows=[]
       for(const img of head.parentElement.querySelectorAll('img[alt]')){
         const path=img.getAttribute('src')||img.currentSrc||''
         const card=path.match(/\/cards\/([A-Z0-9]{3}\d{3})(?:[^/]*)\.(?:webp|jpg|png)/i)
         if(card)rows.push({name:img.alt.slice(0,105),print:card[1].toUpperCase()})
       }
       parts.push({section,total:+m[2],rows:rows.slice(0,240)})
     }
     const main=parts.find(p=>p.section==='cards')
     const key=JSON.stringify(parts)
     stable=key===previous?stable+1:0;previous=key
     if(main?.rows.length&&main.total===main.rows.length&&stable>=2){
       const name=document.querySelector('h1')?.innerText||document.title.split(' | ')[0]
       const format=document.body.innerText.split('\n').slice(0,50).find(t=>/^(Classic Constructed|Blitz|Silver Age|Living Legend|Commoner|Ultimate Pit Fight|Clash|SAGE)$/i.test(t))||''
       sent=true
       chrome.runtime.sendMessage({kind:'readDeck',id,title:name.slice(0,90),format,parts}).catch(()=>{})
     }else if(Date.now()-start>24000){sent=true;send('deckFailed')}
     else setTimeout(tick,420)
   }
   tick()
 }
 read()
})()
