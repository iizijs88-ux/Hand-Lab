importScripts('wire.js','track.js','csv.js','roster.js','lib/data.js','lib/catalogue.js','cards.js','lib/prints.js','lib/decks.js')
const {local,session}=chrome.storage
local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'}).catch(()=>{})
const validSender=s=>s.id===chrome.runtime.id && /^https:\/\/(www\.)?talishar\.net\//.test(s.url||'') && Number.isInteger(s.tab?.id)
const own=s=>s.id===chrome.runtime.id && s.url?.startsWith(chrome.runtime.getURL("review.html"))
let work=Promise.resolve()
function queue(task,notify=true){
  const next=work.then(task)
  work=next.catch(async()=>{if(!notify)return;try{await session.set({issue:"Capture failed. Check free browser storage, then refresh Talishar."})}catch{}})
  return next
}
async function badge(){
  const all=Object.values(await session.get(null)),off=(await local.get('paused')).paused
  const txt=off?'OFF':all.some(g=>g.status==='live')?'REC':all.some(g=>g.status==='pending')?'…':
    all.some(p=>p?.list?.cards?.length&&Date.now()-p.time<7200000)?'LIST':all.some(g=>g.status==='final')?'✓':''
  await chrome.action.setBadgeBackgroundColor({color:txt==='REC'?'#207e68':'#53546e'})
  await chrome.action.setBadgeText({text:txt})
}

const readBook=async()=>(await local.get('book')).book||[]
async function writeBook(book){
  if(new TextEncoder().encode(JSON.stringify(book)).length>1800000)throw Error('Deck storage is full. Remove an unused deck in My decks first.')
  await local.set({book})
}
async function remember(g){
  const entry=Decks.fromGame(g)
  if(!entry)return
  try{
    const old=await readBook()
    const previous=old.find(x=>x.id===entry.id)
    if(previous&&['cards','gear','inventory','facts','hero','format'].every(k=>JSON.stringify(previous[k])===JSON.stringify(entry[k])))return
    const next=Decks.combine(old,entry)
    if(next!==old)await writeBook(next)
  }catch{await session.set({deckMessage:'Could not save this list. Check the space available for decks.'})}
}
async function startImport(kind,deck=''){
  const url=kind==='favorites'?'https://talishar.net/user/decks?handlab=favorites':'https://fabrary.net/decks/'+deck
  const {id}=await chrome.tabs.create({url:'about:blank',active:true})
  const note=kind==='favorites'?'Waiting for Talishar favorites. If you need to sign in on Talishar, do so there and import again.':
    'Waiting for the Cards view in FaBrary. If it stays empty, paste a text export.'
  await session.set({['request'+id]:{kind,deck,at:Date.now()},deckMessage:note})
  await chrome.tabs.update(id,{url})
}
const deckPage=s=>s.id===chrome.runtime.id&&Number.isInteger(s.tab?.id)&&/^https:\/\/(?:www\.)?fabrary\.net\/decks\//.test(s.url||'')
async function receive(m,s){
  const key='request'+s.tab.id
  const req=(await session.get(key))[key]
  if(!req||Date.now()-req.at>600000)return {requested:false}
  if(req.kind==='favorites'){
    if(m.kind!=='favorites'||!validSender(s)||!/^https:\/\/(?:www\.)?talishar\.net\/user\/decks\?handlab=favorites(?:#.*)?$/.test(s.url)||!Array.isArray(m.rows))return
    let book=await readBook(),seen=new Set(),skipped=0
    for(const x of m.rows.slice(0,400)){
      const deck=Decks.link(x?.deck),hero=Decks.asHero(x?.hero),format=Decks.clean(x?.format,45),title=Decks.clean(x?.title,85)
      if(!deck&&!title){skipped++;continue}
      const id=deck||'fav-'+Cards.slug(title+' '+hero+' '+format).slice(0,140)
      if(seen.has(id))continue
      seen.add(id)
      const prev=book.find(x=>x.id===id)
      const row={...{cards:[],gear:[],inventory:[],missing:[],source:'Talishar favorite',updated:Date.now()},...prev,id,deck,
        title:title||prev?.title||Cards.hero(hero),hero:prev?.hero||hero,format:prev?.format||format,favorite:true}
      book=[row,...book.filter(x=>x.id!==id)]
    }
    await writeBook(book)
    await session.set({deckMessage:!seen.size?'No favorites found. Check that you are signed in on Talishar, then try again.':'Imported '+seen.size+' saved decks from Talishar. Open a FaBrary list or play a game to see its card counts.'+(skipped?' Skipped '+skipped+' unnamed entries.':'')})
  }else{
    if(!deckPage(s)||req.deck!==Decks.link(s.url)||m.id!==req.deck)return {requested:false}
    if(m.kind==='checkDeck')return {requested:true}
    if(m.kind==='deckFailed'){
      await session.set({deckMessage:'Could not read all the cards. Open the deck in Cards view and retry, or paste its text export.'})
    }else if(m.kind==='readDeck'&&Array.isArray(m.parts)){
      const book=await readBook()
      const d=Decks.parse({url:req.deck,parts:m.parts,title:m.title,format:m.format})
      if(!d.cards.length||d.missing.length){
        await session.set({deckMessage:'Incomplete FaBrary list. Existing counts kept. Paste a text export to review missing cards. '+d.missing.slice(0,3).join(', ')})
      }else{
        await writeBook(Decks.combine(book,d))
        await session.set({deckMessage:'Imported '+Roster.count(d.cards)+' main cards from '+d.title+'.'})
      }
    }else return
  }
  await session.remove(key)
  return {ok:true}
}
async function save(record) {
  let {history=[]}=await local.get('history')
  const old=history.find(r=>r.key===record.key)
  if(old){
    if(!record.roster&&old.roster)record.roster=old.roster
    if(old.manual){record.deck=old.deck;record.manual=true}
    if(old.turns?.filter(t=>t.open).length>record.turns.filter(t=>t.open).length)return
    if(old.cards.length && !record.cards.length)return
  }
  history=[record,...history.filter(r=>r.key!==record.key)].sort((a,b)=>b.end-a.end).slice(0,60)
  while(history.length>1 && new TextEncoder().encode(JSON.stringify(history)).length>7500000)history.pop()
  await local.set({history})
  await remember(record)
}
async function capture(m,tab) {
  const name='tab'+tab
  if((await local.get('paused')).paused)return
  const waiting='lobby'+tab
  const both=await session.get([name,waiting])
  const prev=both[name],status=prev?.status
  const current=both[waiting]
  if(m.kind==='deckRef'||m.kind==='roster'||m.kind==='opponent'){
    const active=Roster.same(prev,m)&&['live','pending','offline'].includes(status)
    const packet=Roster.same(current,m)&&Date.now()-current.time<7200000?current:
      {game:m.game,seat:m.seat,link:active?prev.deck:'',list:active?prev.roster:null}
    packet.time=Date.now()
    if(m.kind==='opponent'){
      if(active)return
      packet.opp=Decks.asHero(m.data)
      await session.set({[waiting]:packet})
      return
    }
    if(m.kind==='deckRef'){
      if(packet.link&&packet.link!==m.data)packet.list=null
      packet.link=m.data
    }else packet.list=Roster.combine(packet.list,m.data,packet.link)
    if(packet.link&&packet.list?.cards?.length)await remember({hero:packet.list.hero,deck:packet.link,roster:packet.list})
    if(active&&Roster.join(prev,packet)){if(!prev.roster)Decks.attach(prev,await readBook());await session.set({[name]:prev})}
    else {
      await session.set({[waiting]:packet})
      await badge()
    }
    return
  }
  const oldKey=prev?.key
  const g=Tracker.update(prev,m)
  if(!g)return
  if(m.kind==='frame' && current){
    if(Roster.same(current,m))Roster.join(g,current)
    await session.remove(waiting)
  }
  if(m.kind==='frame' && g.deck && !g.roster?.cards?.length && (oldKey!==g.key||m.data.initialLoad)){
    if(!Decks.attach(g,await readBook()))Roster.fallback(g,(await local.get('history')).history||[])
  }
  if(g.status==='final' && !g.removed)await save(Tracker.finish(g))
  await session.set({[name]:g})
  if(g.status!==status)await badge()
  if(!status)await prune(name)
}
async function prune(keep){
  const entries=Object.entries(await session.get(null)).filter(([k])=>k.startsWith('tab')&&k!==keep)
  const old=entries.sort((a,b)=>b[1].updated-a[1].updated).filter(([,v],i)=>i>=5||Date.now()-v.updated>12*3600000).map(([k])=>k)
  if(old.length)await session.remove(old)
}
async function control(m) {
  if(m.action==='syncDecks'){
    await startImport('favorites')
  }else if(m.action==='openDeck'||m.action==='importDeck'){
    const deck=Decks.link(m.url),book=await readBook()
    if(m.url&&!deck)throw Error('Paste a valid FaBrary deck URL.')
    if(m.action==='openDeck'){
      if(!deck)throw Error('Paste a FaBrary link first.')
      if(!book.some(x=>x.id===deck)){
        const d=Decks.parse({url:deck,title:m.title})
        await writeBook(Decks.combine(book,{...d,source:'FaBrary link'}))
      }
      await startImport('deck',deck)
      return {id:deck}
    }
    const d=Decks.parse({text:m.text,title:m.title,url:deck})
    if(!d.cards.length)throw Error('No main deck cards found. Include card names, colors and quantities.')
    if(d.missing.length&&!m.acceptPartial)throw Error('Check the unmatched lines and confirm the partial list.')
    const old=book.find(x=>x.id===m.id)
    if(!d.id)d.id=old&&!old.deck?old.id:'list-'+Date.now()
    const previous=book.find(x=>x.id===d.id)
    if(previous?.hero&&d.hero&&previous.hero!==d.hero&&previous.favorite)throw Error('The hero differs from this favorite. Add a separate deck or refresh it from FaBrary.')
    if(d.missing.length&&book.find(x=>x.id===d.id)?.cards.length)throw Error('Resolve unmatched lines before replacing an existing list.')
    await writeBook(Decks.combine(book,d))
    await session.set({deckMessage:'Saved '+Roster.count(d.cards)+' main cards locally.'})
    return {id:d.id}
  }else if(m.action==='forgetDeck'){
    const book=await readBook()
    await writeBook(book.filter(x=>x.id!==m.id))
    await session.set({deckMessage:'Removed the local copy. Your games and account are unchanged.'})
  }else if(m.action==='pause'){
    await local.set({paused:!!m.value})
    if(m.value)await session.clear()
    await badge()
  } else if(m.action==='clear'){
    await local.remove(['history','book']);await session.clear();await badge()
  } else if(m.action==='delete') {
    const {history=[]}=await local.get('history')
    await local.set({history:history.filter(r=>r.key!==m.key)})
    for(const [k,g] of Object.entries(await session.get(null)))if(g.key===m.key)await session.set({[k]:{key:g.key,tag:g.tag,seat:g.seat,game:g.game,removed:true,status:'final',turns:[],updated:Date.now()}})
  } else if(m.action==='link'){
    const deck=Wire.deckLink(m.value)
    if(!deck)throw Error('Use a FaBrary deck URL.')
    const {history=[]}=await local.get('history')
    await local.set({history:history.map(r=>r.key===m.key?{...r,deck,manual:true}:r)})
  } else if(m.action==='csv' && typeof m.text==='string' && m.text.length<1500000){
    const game=parseCSV(m.text).find(x=>x.seat===m.seat)
    if(!game)throw Error('No matching Talishar stats section found.')
    const end=Date.now()
    await save({...game,key:'import-'+end,start:end,end,deck:Wire.deckLink(m.link)})
  }
}
chrome.runtime.onMessage.addListener((m,s,reply)=>{
  const page=own(s)
  if(!page&&(validSender(s)||deckPage(s))&&!s.frameId&&['checkDeck','readDeck','deckFailed','favorites'].includes(m?.kind)){
    queue(()=>receive(m,s),false).then(r=>reply(r||{requested:false}),async()=>{
      await session.set({deckMessage:'Import failed. Check available storage and the deck format.'})
      reply({requested:false})
    })
    return true
  }
  if(!page&&!validSender(s))return
  const safe=page?m:Wire.clean(m)
  if(!safe)return
  queue(()=>page?control(safe):capture(safe,s.tab.id),!page).then(r=>reply({ok:true,...(page?r:{})}),e=>reply({error:page?e.message:'Storage error'}))
  return true
})
chrome.tabs.onRemoved.addListener(tab=>queue(async()=>{await session.remove(['tab'+tab,'lobby'+tab,'request'+tab]);await badge()}))
chrome.action.onClicked.addListener(async(tab)=>{
  const state=await session.get(['tab'+tab.id,'lobby'+tab.id])
  const g=state['tab'+tab.id],p=state['lobby'+tab.id]
  const hash=g?.status==='live'||p?.list?.cards?.length&&Date.now()-p.time<7200000?'#live':g?.status==='final'?'#review/'+g.key:''
  await chrome.tabs.create({url:chrome.runtime.getURL('review.html')+hash})
})
chrome.runtime.onStartup.addListener(()=>queue(badge))
chrome.runtime.onInstalled.addListener(()=>queue(badge))
