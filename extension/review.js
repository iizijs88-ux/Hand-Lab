'use strict'
const $=q=>document.querySelector(q)
const esc=x=>String(x??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[k])
const {get,hero,group,name,fmt,colors}=Cards
const sym={
 live:'<circle cx="12" cy="12" r="2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4m8.4 0a6 6 0 0 0 0-8.4M5 5a10 10 0 0 0 0 14m14 0a10 10 0 0 0 0-14"/>',
 book:'<path d="M3 4h6q3 0 3 3v14q0-3-3-3H3zm18 0h-6q-3 0-3 3v14q0-3 3-3h6z"/>',
 export:'<path d="M4 16v4h16v-4M12 3v12m-5-5 5 5 5-5"/>',
 import:'<path d="M4 16v4h16v-4M12 16V4M7 9l5-5 5 5"/>',
 cross:'<path d="M6 6l12 12M6 18 18 6"/>',more:'<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="4"/>',
 pop:'<path d="M11 4H4v16h16v-7m0-4V3h-6m6 0-9 9"/>',
 bolt:'<path d="M14 2 4 14h7l-1 8 10-13h-7z"/>',
 shield:'<path d="M12 2c-2 2-6 3-9 3v6c0 5 6 10 9 11 3-1 9-6 9-11V5c-3 0-7-1-9-3z"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',gear:'<path d="M3 6h4m4 0h10M3 12h12m4 0h2M3 18h6m4 0h8"/><circle cx="9" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="11" cy="18" r="2"/>',
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',play:'<path d="M6 4v16l13-8z"/>'
}
const icon=k=>'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+sym[k]+'</svg>'
const btn=(a,t,cl='',attrs='')=>'<button type="button" class="'+cl+'" data-a="'+a+'" '+attrs+'>'+t+'</button>'
const date=x=>new Date(x).toLocaleDateString(undefined,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
const pill=(s,c='')=>'<span class="pill '+c+'">'+esc(s)+'</span>'
const msg=(s,c='')=>'<div class="notice '+c+'">'+esc(s)+'</div>'
const status=(s,on)=>'<span class="state '+(on?'on':'')+'"><i></i>'+esc(s)+'</span>'
const deckName=g=>book.find(x=>x.deck&&x.deck===g.deck)?.title||(g.deck?hero(g.hero)+' · '+g.deck.slice(-6):hero(g.hero)+(g.roster?' · Talishar':' · Unlinked'))
const deckLink=g=>g.deck?'<a class="deck" href="https://fabrary.net/decks/'+esc(g.deck)+'" target="_blank" rel="noopener noreferrer">FaBrary '+esc(g.deck.slice(-6))+' '+icon('pop')+'</a>':''
const total=(g,k)=>g.turns.some(t=>t.metric)?g.turns.reduce((n,t)=>n+(t.metric?.[k]||0),0):'–'
const info=(s,v)=>'<div class="stat"><strong>'+esc(v)+'</strong><span>'+esc(s)+'</span></div>'
const selected=' aria-pressed="true"'
let book=[],deckMessage=''
let data=[],sessions=[],paused=false,issue='',grant=null,filter='',page='review',key='',turn=null,game=null
let mode='power',pop=false,hit=false,index=0,pinned=null,pickedLive='',lastLive='',listenKey=''
let loading=0,booted=false,sessionRevision=0
let report=new Map,worker,req=0,reportId=0
const dialog=$('#dialog')
let timer
function toast(s){
 if(dialog.open){
   let e=dialog.querySelector('.error')
   if(!e){e=document.createElement('p');e.className='error';e.setAttribute('role','alert');dialog.append(e)}
   e.textContent=s;return
 }
 $('#toast').textContent=s;$('#toast').className='show';clearTimeout(timer);timer=setTimeout(()=>$('#toast').className='',3500)}
function modal(title,body,cl=''){
 dialog.className=cl
 dialog.innerHTML='<div class="row"><h2>'+esc(title)+'</h2>'+btn('close',icon('cross'),'quiet square','aria-label="Close"')+'</div>'+body
 if(!dialog.open)dialog.showModal()
}
async function control(m){
 const r=await chrome.runtime.sendMessage(m)
 if(!r?.ok)throw Error(r?.error||'Please reopen Hand Lab.')
 return r
}
function route(){
 tuningOpen=false
 const [p,id]=location.hash.slice(1).split('/')
 page=p==='live'||p==='coach'?'live':p==='decks'?'decks':'review';key=id||''
 document.body.classList.toggle('compact',p==='coach')
 turn=null;index=0;mode='power';pop=false;hit=false;reportId++
 report.clear();render()
}
function go(hash){if(location.hash==='#'+hash)route();else location.hash=hash}
function liveGame(){
 if(lobbyPreview && !sessions.some(g=>g.status!=='offline'))return null
 return sessions.find(g=>g.key===pickedLive)||sessions[0]
}
async function sync(initial=false){
 const v=++loading
 const [l,s]=await Promise.all([chrome.storage.local.get(['history','paused','book']),chrome.storage.session.get(null)])
 if(v!==loading)return
 book=l.book||[];deckMessage=s.deckMessage||''
 data=l.history||[];paused=!!l.paused;grant=s.access||null;previewLobby(s);issue=s.issue||''
 sessions=Object.entries(s).filter(([k,g])=>k.startsWith('tab')&&['live','pending','offline'].includes(g.status)&&Date.now()-g.updated<43200000)
   .map(([,g])=>g).sort((a,b)=>(b.status==='live')-(a.status==='live')||b.updated-a.updated)
 if(initial||!booted){booted=true;route();return}
 if(page==='live' && lastLive && data.some(r=>r.key===lastLive) && !sessions.some(g=>g.key===lastLive)){
    const k=lastLive;lastLive='';go('review/'+k);return
 }
 const prev=game, latest=data.find(r=>r.key===prev?.key)
 if(page==='review'&&prev&&JSON.stringify(latest)!==JSON.stringify(prev)){report.clear();reportId++}
 if(page==='review' && !key && data.length)key=data[0].key
 render()
}
function header(){
 const live=sessions.some(g=>g.status==='live')
 $('#head').innerHTML='<div class="bar"><button class="brand" data-a="journal"><img src="icon48.png" alt="">Hand Lab</button><nav>'+
  btn('journal',icon('time')+' Match review',page==='review'?'current':'')+btn('decks',icon('book')+' My decks',page==='decks'?'current':'')+btn('live',icon('live')+' Live coach',page==='live'?'current':'')+
  '</nav><div class="topright">'+status(paused?'Paused':live?'Recording':sessions.some(g=>g.status==='pending')?'Finalizing':lobbyPreview?'List detected':'Ready',!paused)+
   btn('settings',icon('gear'),'quiet square','title="Settings and help" aria-label="Settings and help"')+'</div></div>'
 $('#issue').innerHTML=issue?msg(issue):''
}
function avatar(id){
 const c=get(id)
 return c.img?'<img class="avatar" alt="" src="'+c.img+'">':'<span class="avatar letter">'+esc(hero(id)[0])+'</span>'
}
function result(g){return pill(g.result,g.result==='Win'?'good':g.result==='Loss'?'bad':'soft')}
function row(g){
 return btn('match',avatar(g.hero)+'<span class="rmeta"><b>'+esc(hero(g.hero))+' <span>vs</span> '+esc(hero(g.opp).split(',')[0])+'</b><small>'+
  esc((g.csv?'CSV · ':'')+date(g.end))+'</small></span>'+result(g),'match '+(game?.key===g.key?'current':''),'data-id="'+esc(g.key)+'"')
}
function rail(){
 const decks=Array.from(new Map(data.filter(g=>g.deck).map(g=>[g.deck,deckName(g)])))
 const filtered=filter?data.filter(g=>g.deck===filter):data
 const wins=filtered.filter(g=>g.result==='Win').length,loss=filtered.filter(g=>g.result==='Loss').length
 return '<aside><div class="row"><h2>Matches</h2>'+btn('import',icon('import')+' Import CSV','small quiet')+'</div>'+
 (data.length?'<select id="filter" aria-label="Filter by FaBrary deck"><option value="">All decks</option>'+decks.map(([id,n])=>'<option value="'+esc(id)+'" '+(filter===id?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>'+
 '<p class="listCount">'+filtered.length+' saved &nbsp; · &nbsp; '+wins+'W &nbsp; '+loss+'L</p><div class="matches">'+filtered.map(row).join('')+'</div>':
 '<p>Your completed games will appear here. Keep this extension enabled before you join a game.</p>')+
 '<div class="footnote">Stored on this PC · Last 60 matches</div></aside>'
}
function intro(){
 return '<section class="intro"><div class="deckMark">'+icon('book')+'</div>'+
 '<div class="eyebrow">Hand Lab &nbsp; / &nbsp; Talishar</div><h1>Review your next game.</h1><p>Play any hero on Talishar. Hand Lab saves the list it sees, checks blocks against lethal damage and suggests changes to try in the rematch.</p>'+
 '<div class="buttons">'+btn('decks','My decks '+icon('arrow'),'primary')+btn('addDeck',icon('import')+' Add a deck')+'</div>'+
 '<ol class="onboard"><li><b>Start a match</b><span>Refresh Talishar after installing. Look for LIST in the lobby and REC during play.</span></li>'+
 '<li><b>Let the result settle</b><span>Keep the end screen open until the takeback window closes and your stats appear.</span></li>'+
 '<li><b>Review or practise</b><span>Open Hand Lab to review turns. Enable live coaching separately for agreed practice.</span></li></ol></section>'
}
let lobbyPreview=null,inspected=null,section='main'
function previewLobby(stored){
 const p=Object.entries(stored).filter(([k,v])=>k.startsWith('lobby')&&v?.list?.cards?.length&&Date.now()-v.time<7200000)
   .map(([,v])=>v).sort((a,b)=>b.time-a.time)[0]
 lobbyPreview=p?{key:'pending-list',game:p.game,seat:p.seat,deck:p.link||'',opp:p.opp||'',roster:p.list,hero:p.list.hero}:null
}
function refreshDeck(g){
 if(!dialog.open||!dialog.classList.contains('listDialog')||!inspected)return
 const same=g&&(inspected.key===g.key&&g.key!=='pending-list'||inspected.key==='pending-list'&&Roster.same(inspected,g))
 if(!same||!Roster.rows(g).length){dialog.close();return}
 if(g.deck!==inspected.deck||Roster.source(g)!==Roster.source(inspected)||JSON.stringify(g.roster)!==JSON.stringify(inspected.roster)||JSON.stringify(g.cards)!==JSON.stringify(inspected.cards)){
   const scroll=dialog.querySelector('.scroll')?.scrollTop||0
   showDeck(g,section)
   if(dialog.querySelector('.scroll'))dialog.querySelector('.scroll').scrollTop=scroll
 }
}
function currentDeck(){return page==='review'?game:(liveGame()||lobbyPreview)}
function getFacts(g){return new Map((g?.roster?.facts||[]).map(c=>[c.id,c]))}
function contextFor(g){
 return {hero:g.hero,deck:g.deck,cards:Roster.rows(g),facts:g.roster?.facts||[],listSource:Roster.source(g)}
}
function counts(g){
 const facts=getFacts(g),rows=Roster.rows(g),digits=[0,0,0,0]
 for(const r of rows){const n=Cards.printed(r.cardId,facts).pitch;digits[n>=1&&n<=3?n:0]+=r.numCopies}
 return {rows,number:Roster.count(rows),digits}
}
function colorPills(d){
 return d.map((n,i)=>n&&i?'<span class="ink"><i class="p'+i+'"></i>'+n+' '+colors[i].toLowerCase()+'</span>':'').join('')
}
function summaryDeck(g){
 if(!g||g.csv)return ''
 const {number,digits}=counts(g)
 if(!number)return '<div class="deckStrip smallStrip">'+esc(g.deck?'FaBrary link detected. ':'')+'Lobby list unavailable. Using visible cards until result stats arrive.</div>'
 const delta=Roster.delta(g.roster?.base,Roster.rows(g)).filter(x=>x.diff>0).reduce((s,x)=>s+x.diff,0)
 const source=Roster.source(g)
 return '<div class="deckStrip"><div class="deckStats"><b>'+icon('book')+esc(g.deck?'FaBrary':'Talishar')+' · '+number+' cards</b>'+
  '<span class="sourceTag">'+esc(source)+'</span>'+(delta?'<span class="changed">+'+delta+' in</span>':'')+
  '<span class="pitchSplit">'+colorPills(digits)+'</span></div>'+btn('deck','View list '+icon('arrow'),'small')+'</div>'
}
function rowsTable(rows,facts){
 const shown=rows.map(c=>({...c,info:Cards.printed(c.cardId,facts)}))
   .sort((a,b)=>a.info.pitch-b.info.pitch||a.info.name.localeCompare(b.info.name))
 const stat=a=>a>=0?a:'–'
 return '<div class="scroll"><table class="rosterTable"><thead><tr><th>Card</th><th>Qty</th><th>Cost</th><th>Power</th><th>Block</th></tr></thead><tbody>'+
 shown.map(c=>{
   const f=c.info
   return '<tr><td><i class="p'+f.pitch+'"></i>'+esc(f.name)+'<small>'+esc(f.role+(f.pitch?' · '+colors[f.pitch]:''))+'</small></td><td>'+
   (c.diff?'<b class="'+(c.diff>0?'mint':'lossText')+'">'+(c.diff>0?'+':'')+c.diff+'</b>':c.numCopies)+'</td><td>'+
   stat(f.kind==='W'?f.weaponPrice:f.price)+'</td><td>'+(['AA','W'].includes(f.kind)?stat(f.power):f.arcane?f.arcane+' arc.':'–')+'</td><td>'+stat(f.def)+'</td></tr>'
 }).join('')+'</tbody></table></div>'
}
function showDeck(g,part='main'){
 if(!g)return
 inspected=g;section=part
 const r=g.roster||{},facts=getFacts(g),{rows,digits,number}=counts(g)
 const diff=Roster.delta(r.base,rows)
 const options=[['main','Main · '+number,rows],['changes','Changes',diff],['gear','Equipment',r.gear],['side','Inventory',r.inventory],['base','Lobby',diff.length?r.base:[]]].filter(x=>x[2]?.length)
 const selectedPart=options.find(x=>x[0]===part)||options[0]
 if(!selectedPart)return
 const caveat=r.stage==='previous'&&Roster.source(g)==='Previous match'?'Lobby was missed. This earlier list has the same hero and FaBrary ID. Changes in this game are unknown.':
   Roster.source(g)==='Lobby list'?'Initial list from your Talishar lobby. Final sideboard choices are pending.':
   part==='changes'?'Compared with the first lobby list for this game. Positive counts were added.':
   part==='side'?'Inventory may include spare equipment and weapons.':
   r.stage==='saved'?'Imported list for this deck ID and hero. Match-specific swaps are unknown.':'Card quantities come from your own Talishar session. Card values are printed estimates.'
 modal(hero(g.hero)+' · Decklist','<div class="listTop">'+pill(Roster.source(g),'soft')+' '+deckLink(g)+'<span class="pitchSplit">'+colorPills(digits)+'</span></div>'+
   '<p>'+esc(caveat)+'</p><div class="listTabs">'+options.map(([k,label])=>btn('listSection',label,'small','data-id="'+k+'" '+(selectedPart[0]===k?selected:''))).join('')+'</div>'+
   rowsTable(selectedPart[2],facts),'listDialog')
}
const printedValue=v=>v>=0?String(v):'–'
function values(c){
 return '<div class="cardValues">'+info('Pitch',c.pitch||'–')+info('Cost',printedValue(c.kind==='W'?c.weaponPrice:c.price))+
  info(c.arcane?'Arcane':'Power',c.arcane||(['W','AA'].includes(c.kind)?printedValue(c.power):'–'))+info('Block',printedValue(c.def))+'</div>'
}
function cardFace(c){
 return '<div class="face pitch'+c.pitch+'"><small>'+esc(c.known?c.role:'Stats unavailable')+'</small><div class="facePower">'+
   (c.kind==='AA'||c.kind==='W'?icon('bolt')+printedValue(c.power):c.arcane?icon('bolt')+c.arcane+' arc.':'')+
   (c.def>0?icon('shield')+c.def:'')+'</div><small>'+esc(c.price>=0?c.price+' cost':'')+(c.flags.includes('go')?' · Go again':'')+'</small></div>'
}

function hand(b,slim=false){
 const facts=getFacts(currentDeck())
 const cards=b.hand.map(id=>({id})).concat(b.ars.map(id=>({id,ars:true})))
 return '<div class="hand '+(slim?'slim':'')+'">'+cards.map(({id,ars})=>{
   const c=get(id),f=Cards.printed(id,facts)
   return btn('card',(c.img?'<img src="'+c.img+'" alt="">':cardFace(f))+
     '<span><i class="p'+(f.pitch||c.pitch)+'"></i>'+esc(c.name)+'</span>'+(ars?'<em>Arsenal</em>':''),'card','title="'+esc(name(id,true))+'" data-id="'+esc(id)+'"')
 }).join('')+(!cards.length?'<p>Empty hand and arsenal</p>':'')+'</div>'
}
function hydraStatus(b,g,inc=false){
 if(!b.gear.some(s=>s.id===Equipment.hex))return ''
 const facts=getFacts(g),risk=Equipment.blood(b,id=>Cards.printed(id,facts),g?.hero)
 const {count,power,damage,available,lethal}=risk
 const source=risk.source
 const fill=Array.from({length:6},(_,i)=>'<i'+(i<count?' class="filled"':'')+'></i>').join('')
 const condition=!inc&&!available?'Unavailable':damage?lethal?'Lethal without prevention':'Hold':'No self-damage'
 const reason=inc?'Current count only. Recheck after blocks and banishes.':!inc&&!available?'Check the weapon’s current availability.':
   damage?b.hp+' → '+(b.hp-damage)+' life before prevention. Excluded from suggested lines.':
   'Six or more Blood Debt cards cover this trigger.'
 return '<div class="hydra '+(damage?'caution':'covered')+'"><div class="row"><strong>'+icon('bolt')+' Hexagore</strong><b>'+damage+' damage to you</b></div>'+
   '<div class="debtMeter"><span class="meter" aria-hidden="true">'+fill+'</span><span>'+count+' Blood Debt · '+esc(source)+'</span></div>'+
   '<div class="weaponStats">'+power+' power · 2 resources · '+condition+'</div><p>'+esc(reason)+'</p>'+
   (risk.unknown?'<p>Some banished cards are unknown. Check the count.</p>':'')+'</div>'
}
function endChoice(p,label,actual='',keep=[],stored=[]){
 const names=ids=>esc(ids.map(id=>name(id,true)).join(' · '))
 return '<div class="reserve"><div class="eyebrow">'+label+'</div>'+
  (p.id?'<strong>Arsenal '+esc(name(p.id,true))+'</strong><p>'+esc(p.why)+'</p>':'<p>'+esc(p.reason)+'</p>')+
  (actual?'<div class="observed">'+(actual===p.id?'Matched':'Recorded')+' · '+esc(name(actual,true))+'</div>':'')+
  (keep.length?'<small>In hand · '+names(keep)+'</small>':'')+
  (stored.length?'<small>Already in arsenal · '+names(stored)+'</small>':'')+'</div>'
}
function arsenalStep(b,g,review=false){
 // The arsenal choice is after beginning-of-end-phase triggers. The
 // observed life already reflects any Blood Debt that resolved this turn.
 if(b.hp!=null&&b.hp<=0)return ''
 const choice=Arsenal.pick(b,g.roster?.facts||[],true)
 const keep=b.hand.slice()
 if(choice.id)keep.splice(keep.indexOf(choice.id),1)
 return endChoice(choice,review?'Arsenal review · at end of turn':'Before you draw up',review?b.actual:'',keep,b.ars)+
  (review&&!b.actual?'<small>No placement was confirmed in the next update.</small>':'')
}
function endOfLine(s,inc){
 if(!inc&&s.arsenal?.id)return endChoice(s.arsenal,'End of this line','',s.keep,s.stored)
 if(!s.left.length)return '<small class="note">No known cards left in this line.</small>'
 return '<small class="note">'+(inc?'After the return attack':'Remaining')+' · '+
   esc(s.left.map(c=>name(c.id,true)+(c.ars?' in arsenal':' in hand')).join(' · '))+
   (!inc&&s.arsenal?.reason&&!s.stored?.length?' · '+esc(s.arsenal.reason):'')+'</small>'
}
function crownChoice(lines,s){
 const crown=l=>l.equipment?.includes(GearRules.crown)
 const i=lines.findIndex(l=>!!crown(l)!==!!crown(s))
 if(i<0)return ''
 const alt=lines[i],delta=alt.block-s.block,power=alt.atk-s.atk
 const number=n=>(n>0?'+':'')+n
 return '<div class="compareCrown">'+btn('line',crown(s)?'Compare saving Crown':'Compare blocking with Crown','small','data-i="'+i+'"')+
   '<small>'+number(delta)+' stopped · '+number(power)+' return power</small></div>'
}
function gearGuide(){
 const rows=Object.keys(GearBook.entries).map(k=>Cards.printed(k)).sort((a,b)=>a.name.localeCompare(b.name))
 const equipment=rows.filter(GearRules.isGear).length
 modal('Equipment guide','<p>'+equipment+' equipment entries and '+(rows.length-equipment)+' other weapons. Printed values and timing tags are listed for reference. A trigger tag alone gives no bonus to a line.</p>'+
  '<div class="guideFilter"><input type="search" id="findGear" aria-label="Find equipment" placeholder="Name, slot or keyword"><select id="gearKind" aria-label="Gear group"><option value="">All gear</option><option value="defense">With defense</option><option value="weapon">Weapons</option><option value="trigger">On defense</option><option value="prevent">Prevention</option><option value="partial">Partial data</option></select></div>'+
  '<div id="gearHits" class="tiny"></div><div id="gearRows"></div>','guideDialog')
 const refresh=()=>{
   const q=Cards.slug($('#findGear').value),kind=$('#gearKind').value
   const subset=rows.filter(c=>{
     const tags=GearRules.tags(c.key)
     if(q&&!Cards.slug([c.name,c.sub,...tags].join(' ')).includes(q))return false
     return !kind||kind==='defense'&&GearRules.isGear(c)&&c.def>=0||kind==='weapon'&&GearRules.isWeapon(c)||
       kind==='trigger'&&tags.includes('On defense')||kind==='prevent'&&tags.some(t=>/^(Ward|Arcane|Quell|Spellvoid|Prevention)/.test(t))||kind==='partial'&&tags.includes('Partial data')
   })
   $('#gearHits').textContent=subset.length+' matching entr'+(subset.length===1?'y':'ies')
   $('#gearRows').innerHTML=subset.map(c=>{
    const tags=GearRules.tags(c.key),tip=GearRules.tip(c.key)
    const desc=[c.sub,GearRules.isGear(c)?(c.def<0?'No physical block':c.def+' base defense'):'',GearRules.isWeapon(c)&&c.power>=0?c.power+' power':''].filter(Boolean).join(' · ')
    return '<article><div class="row"><b>'+esc(c.name)+'</b><small>'+esc(desc)+'</small></div><div class="gearTags">'+tags.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>'+
     (tip?'<p>'+esc(tip)+'</p>':'')+'<small class="coverage">'+esc(GearRules.coverage(c))+'</small></article>'
   }).join('')||'<p>Try a shorter name or clear the filter.</p>'
   $('#gearRows').scrollTop=0
 }
 $('#findGear').oninput=refresh
 $('#gearKind').onchange=refresh
 refresh()
 $('#findGear').focus()
}
function equipmentList(b,inc=false){
 const gear=b.gear.filter(s=>!['C','D'].includes(Cards.printed(s.id).kind))
 if(!gear.length)return ''
 return '<div class="gearTable">'+gear.map(s=>{
   const c=Cards.printed(s.id),desc=[]
   if(!Equipment.faced(s)&&!(inc&&GearRules.canBlock(s)))desc.push(s.onChain?'On chain':'Unavailable')
   else {
    if(GearRules.isWeapon(c))desc.push(Equipment.printedPower(s,c)+' power')
    if(GearRules.isGear(c)&&(c.def>=0||s.baseBlock!=null)){
      const printed=Equipment.printedDefense(s,c)
      const opts=inc?GearRules.defenseOptions(s,c,b):[]
      desc.push(inc&&opts.length?opts.map(o=>o.n+' block'+(o.cost?' for 1 resource':'')).join(' or '):printed+' block'+(inc&&!GearRules.canBlock(s)?' · unavailable':''))
    }
    const wear=GearRules.tags(c.key).find(t=>['Battleworn','Blade Break','Guardwell','Temper'].includes(t))
    if(wear)desc.push(wear)
    if(s.id==='fyendals_spring_tunic'||s.energy)desc.push((s.energy||0)+' energy')
    if(s.go)desc.push('Go again')
    if(!inc&&s.usable)desc.push('Available')
   }
   return '<div>'+btn('card',esc(c.name),'link','data-id="'+esc(s.id)+'"')+'<small>'+esc(desc.join(' · '))+'</small></div>'
 }).join('')+'</div>'
}
function position(b,inc=false){
 const list=arr=>arr.map(x=>name(x.id)+(x.n?' +'+x.n:'')+(x.off?' (used)':'')).join(', ')
 const piles=[['In play',list([...b.allies,...b.auras])],
    ['Graveyard',b.gy.map(x=>name(x,true)).join(', ')],['Face-up banish',b.ban.map(x=>name(x,true)).join(', ')],
    ['Pitch',b.pitch.map(x=>name(x,true)).join(', ')],['Effects',b.effects.map(x=>name(x)).join(', ')]]
 return hydraStatus(b,currentDeck(),inc)+'<details class="board"><summary>Equipment &amp; board <span>'+esc(b.hp)+' vs '+esc(b.opp)+' life &nbsp; · &nbsp; '+b.r+' floating &nbsp; · &nbsp; '+b.ap+' AP</span></summary>'+equipmentList(b,inc)+btn('gearGuide','Search equipment guide','link')+
  piles.filter(x=>x[1]).map(([a,b])=>'<p><b>'+a+'</b> '+esc(b)+'</p>').join('')+'</details>'
}
function cardModal(id){
 const c=get(id),f=Cards.printed(id,getFacts(currentDeck()))
 modal(c.name,values(f)+(c.img?'<img class="largeCard" src="'+c.img+'" alt="'+esc(c.name)+'">':'')+'<p>'+esc(c.text||GearRules.tip(id)||(id===Equipment.hex?'Count face-up Blood Debt cards in your banished zone. This attack deals 6 damage to you minus that count, with a minimum of 0. Check prevention separately.':'')||[f.role,f.sub,f.flags.includes('go')?'Go again':'',f.flags.includes('boost')?'Optional boost':'',f.flags.includes('hit')?'Check the on-hit effect':'',f.flags.includes('check')?'Check play restrictions or additional costs':''].filter(Boolean).join(' · '))+'</p><small>'+esc(GearRules.tags(id).join(' · '))+'</small>'+(GearRules.tags(id).length?'<p class="tiny">'+esc(GearRules.coverage(f))+'</p>':''),'preview')
}
function advise(g,t,res){
 const a=res?.lines?.[0],m=t.metric
 const end=t.n===g.last
 const eligible=m&&a&&t.open&&!t.partial&&!end&&!res.uncertain&&!pop&&!hit&&mode==='power'&&!m.arcaneDamageDealt
 const gap=eligible?Math.max(0,a.atk-m.damageThreatened):null
 const steps=a?.steps.map(s=>s.t+' '+s.d).join(' ')||''
 const plays=t.actions.filter(s=>s.kind==='Attack')
 let tip=''
 const risk=res?.risk
 if(!t.open&&t.block){
   const f=Life.forecast(t.block.b,g.hero,t.block.power,g.roster?.facts)
   tip=f.debt?'Compare the cards you kept with the '+f.debt+' life reserved for Blood Debt. Recheck the banished zone before ending your next turn.':'Compare the blocks you spent on this attack with the damage you could have stopped later in the chain.'
 }else if(res?.shortfall)tip='This position needs '+res.shortfall.missing+' more life or equivalent protection beyond the best mitigation found. Check prevention, equipment and ways to remove Blood Debt.'
 else if(risk?.equipped&&risk.damage&&!t.partial&&!end&&!index){
  const firstMove=a?.steps.find(s=>!s.t.startsWith('Pitch'))?.t
  tip='With '+risk.count+' Blood Debt at this point, Hexagore would deal '+risk.damage+' damage to you before prevention. '+
    (firstMove?'Compare the line starting with '+firstMove.replace(/^Attack · /,'').replace(/^Use /,'')+'.':'Keep the weapon idle and check your setup or arsenal options.')
 }else if(res?.general&&a?.steps.length&&!end&&!t.partial){
  const first=a.steps.find(s=>!s.t.startsWith('Pitch'))||a.steps[0]
  const pay=[]
  for(const step of a.steps.slice(a.steps.indexOf(first)+1)){
    if(!step.t.startsWith('Pitch '))break
    pay.push(step.t.slice(6))
  }
  tip='Try '+first.t.replace(/ · /,' ').replace(/^Attack /,'attacking with ').replace(/^Swing /,'swinging ').replace(/^Play /,'playing ').replace(/^Use /,'using ')+
   (pay.length?' and pay with '+pay.join(' and '):'')+'. '+
   (a.steps.some(s=>s.d?.includes('Combo'))?'Keep the combo attacks adjacent. ':'')+
   (a.steps.some(s=>s.d?.includes('Go again'))?'Use go again before a finisher. ':'')+
   (a.arsenal?.id?'Finish by putting '+name(a.arsenal.id,true)+' in arsenal.':a.left.length?'Compare keeping '+a.left.map(c=>name(c.id)).join(' and ')+' with the line you played.':'Check that the extra pressure is worth using the whole hand.')
 }else if(gap){
  if(a.steps.some(s=>s.t.startsWith('Attack · Bone Mass')&&s.d.includes('Discard Restless Commander'))&&/Dig for Souls/.test(steps)&&/Attack with Restless Commander/.test(steps))
    tip='Discard Commander on Bone Mass, send the next attack for the +1 and let Commander take the +4 from Dig for Souls. Compare the extra pressure with keeping Dig for your arsenal.'
  else if(/Spectral Manifestations/.test(steps)&&/Fluid Motion/.test(steps))
    tip='Create the Shield before Fluid Motion to turn on go again. Swing the buffed Shield for free before your finisher. Watch for phantasm.'
  else if(/Forsaken Strike/.test(steps)&&/Destroy Restless/.test(steps))tip='Use an already tapped zombie to pay for Forsaken Strike if the extra mode is worth losing the ally.'
  else if(/Dead Threads/.test(steps))tip='Look for a way to put an ally in the graveyard before spending a card on pitch. Dead Threads can fund the next step.'
  else if(a.steps[0])tip='Compare opening with '+a.steps[0].t.toLowerCase()+' against what you played. Check the cards and equipment this line consumes before choosing it.'
 } else if(end&&t.open)tip='The match ended during this turn. A shorter line can be right when it already closes the game or play stops early.'
 else if(t.partial)tip='The opening may be incomplete or a takeback was observed. Treat this as a practice position.'
 else if(a && m && eligible && a.atk===m.damageThreatened)tip='Your threat matched the strongest line found. Compare what each line leaves for arsenal and the next turn.'
 else if(a && m && eligible && a.atk<m.damageThreatened)tip='You threatened more than this search found. Check extra actions, triggers and reactions that the model may have missed.'
 else if(m?.resourcesLeft>0 && m.cardsPitched)tip='You finished with '+m.resourcesLeft+' resource'+(m.resourcesLeft===1?'':'s')+' left. Check whether a lower pitch could have paid the same costs while saving a blue for the next cycle.'
 else if(m?.damageThreatened>0&&m.damageDealt===0)tip='All your pressure was stopped. Check how many cards it forced out and whether an on-hit effect drew an extra block.'
 else if(m?.damageTaken>=5 && !m.cardsBlocked)tip='You took '+m.damageTaken+' with no card blocks recorded. Compare what your saved hand returned before accepting the same trade again.'
 else if(m?.cardsLeft>1)tip='You kept '+m.cardsLeft+' cards. Check whether an arsenal play or an earlier block would improve your refill.'
 else if(!m&&plays.length)tip='End-screen stats were unavailable. Use the observed attacks to review sequencing. No gap is calculated.'
 else if(a)tip='Compare the order, costs and cards left in these lines. The estimate assumes no additional interference.'
 else tip='Review the resources spent and cards kept alongside the pressure you generated.'
 return {gap,tip}
}
function toggle(g,inc=0,result){
 const G=group(g.hero)
 if(!G||result?.general)return pill('General estimate','soft')
 return '<div class="opts">'+(!inc?'<div class="seg">'+btn('power','Max power','',mode==='power'?selected:'')+btn('value','Value','',mode==='value'?selected:'')+'</div>':'')+
 (G==='E'?btn('pop',(pop?'✓ ':'')+'First phantasm breaks','scenario',pop?selected:''):btn('hit',(hit?'✓ ':'')+'Assume hero hits','scenario',hit?selected:''))+'</div>'
}
function flow(steps){
 return '<ol class="flow">'+steps.map(s=>'<li><div><b>'+esc(s.t)+'</b>'+(s.d?'<small>'+esc(s.d)+'</small>':'')+'</div>'+(s.power?'<strong class="pow">'+s.power+'</strong>':'')+'</li>').join('')+'</ol>'
}
function actual(t){
 const m=t.metric,attacks=t.actions.map(a=>({t:a.kind+' · '+name(a.id,true),d:a.hexDamage!=null?a.hexDamage+' damage to you before prevention':a.def!=null?a.def+' defense shown':'',power:a.power}))
 return '<section class="pane actual"><div class="row"><h3>Recorded play</h3>'+(m?'<b>'+m.damageThreatened+' threatened</b>':'')+'</div>'+
 (attacks.length?flow(attacks):'<p>'+(game.csv?'CSV exports contain totals without the order of plays.':'No individual plays were captured here.')+'</p>')+
 (m?'<div class="bits">'+[m.damageDealt+' dealt',m.cardsPitched+' pitched',m.resourcesLeft+' floating',m.damageBlocked+' blocked',m.damageTaken+' taken'].map(x=>pill(x)).join('')+'</div>':'')+
 (t.incoming.length?'<details><summary>Attacks faced · '+t.incoming.length+'</summary>'+flow(t.incoming.map(x=>({t:name(x.id,true),power:x.power,d:x.def+' defense shown'})))+'</details>':'')+
 '<small class="note">'+(game.csv?'Rows use Talishar’s CSV numbering.':'Actions are observations and can miss triggers or fast steps. Turn stats can include defense from the same round.')+'</small></section>'
}
function lifeAlert(l){
 if(!l)return ''
 if(l.hp<=0)return msg('No positive life total received. Check Talishar before continuing.','danger')
 if(l.replace)return (l.direct?msg('Lethal hit. Stop at least '+l.direct+' now.','danger'):'')+msg('Blasmophet replaces Blood Debt life loss with banishment from your deck. Other damage still applies.')
 if(!l.required&&!l.unknown)return ''
 const hit=l.direct?'Lethal hit. Stop at least '+l.direct+' now. ':''
 const loss=l.debt+(l.husk&&l.hp-l.inc+Math.min(l.inc,l.required)<=13?1:0)
 const debt=loss&&l.required?(
   l.required>l.inc?'Even a full block leaves a shortfall of '+(l.required-l.inc)+'. Clear debt or gain life before your end phase.':
   'Stop '+l.required+' in total to stay above zero through your next end phase.'):''
 const action=!l.inc&&l.required?'Blood Debt threatens lethal. You have '+l.hp+' life and '+l.debt+' projected loss. '+(l.levia?'Check for a 6+ power banish on your turn. ':'')+'Recheck before ending your turn.':hit+debt
 return msg(action+(l.inc&&loss&&l.required?' Reserve '+loss+' for Blood Debt'+(l.husk?' and check Carrion Husk.':'.'):'')+(l.unknown?' Some banished cards are unknown. Verify the count.':''),l.required?'danger':'')
}
function checkpoint(s,inc,base){
 if(!s||s.remaining==null||!inc&&!s.endDebt&&!base?.debt&&!base?.immune)return ''
 const loss=s.endDebt
 return '<div class="checkpoints">'+(inc?'After hit <b>'+s.remaining+'</b>':'Life <b>'+s.remaining+'</b>')+
   (base?.replace?' · Check replacement':(' <span>→</span> End phase <b>'+s.after+'</b>'))+
   (loss?' <small>−'+loss+' Blood Debt'+(s.addedDebt?' · includes possible banishes':'')+'</small>':
   s.covered||base?.immune?' <small>Blood Debt covered in this line</small>':'')+'</div>'
}
function plan(r,inc=0,hp=0){
 if(!r)return '<section class="pane"><p class="wait">Searching your hand…</p></section>'
 if(r.reason){
  const failed=r.shortfall
  const note=failed?(failed.remaining<=0?'At most '+failed.block+' stopped. You still need '+failed.missing+' more to survive this hit.':
    (inc?failed.block+' stopped. ':'')+'You need '+failed.missing+' more life or equivalent protection against Blood Debt.'):''
  return '<section class="pane problem"><h3>'+(failed?'No surviving line found':'Search coverage')+'</h3>'+
    (failed?msg(note,'danger')+checkpoint(failed,inc,r.life)+'<p>Check other blocks, prevention, life gain or ways to clear Blood Debt. Hidden reactions and unsupported effects can change this.</p>':
     '<p>'+esc(r.reason)+'</p>')+'</section>'
 }
 const lines=r.lines,s=lines[index]||lines[0]
 if(!s)return msg('No supported line found.')
 return '<section class="pane proposed"><div class="row"><h3>'+(r.armorOnly?'Armor only':index?'Alternative':inc?'Defend &amp; return':r.general?'General estimate':mode==='value'?'Best value found':'Highest power found')+'</h3>'+
 '<strong class="mint score">'+(inc?s.block+' stop · ':'')+s.atk+' power'+(s.arcane?' + '+s.arcane+' arcane':'')+'</strong></div>'+
 checkpoint(s,inc,r.life)+
 (s.steps.length?flow(s.steps):'<p>No productive play found in the covered actions. Check setup, arsenal and equipment.</p>')+
 '<div class="bits">'+(s.heal?pill('+'+s.heal+' life','good'):'')+(s.ward!=null?pill(s.ward+' ward'):'')+(s.gate!=null?pill(s.gate+' Gates'):'')+pill(s.r+' floating')+'</div>'+
 (r.armorOnly?'<small>Hand unavailable · armor only</small>':endOfLine(s,inc))+(inc?crownChoice(lines,s):'')+
 (lines.length>1?'<div class="alternatives"><span>'+(inc?'Block / return':'Lines')+'</span>'+lines.map((l,i)=>btn('line',(i+1)+' · '+(inc?l.block+' / ':'')+l.atk+(l.arcane?' + '+l.arcane+'A':''),'small','data-i="'+i+'"'+(i===index?selected:''))).join('')+'</div>':'')+'</section>'
}
function notes(r){
 if(!r?.lines)return ''
 return '<div class="caveats">'+(r.notes||[]).map(v=>'<p>'+esc(v)+'</p>').join('')+
 '<p>'+(mode==='value'?'Value adds attack, damage stopped and life gained. ':'')+'Power is before blocks. Hidden reactions, unmodelled effects and setup can change the best choice.</p></div>'
}
function pitchGuide(p,live=false){
 const options=Cards.payments(p)
 if(!options.length)return ''
 const text=x=>x.map(id=>name(id,true)).join(' + ')
 return '<div class="pitchGuide"><b>'+(live?'Pitch now · ':'')+p.due+' resource'+(p.due===1?'':'s')+' needed</b>'+
   (!live?'<p>Pitched '+esc(text(p.actual))+'</p>':'')+
   options.slice(0,3).map((o,i)=>'<div><span>'+esc(text(o.ids))+'</span>'+pill(o.left?o.left+' extra':'Exact',o.left?'':'good')+'</div>').join('')+
   '<small>Fewest cards first, then least excess. Keep any cards needed for your next play. Pitch effects can change the choice.</small></div>'
}
function paymentReview(t){
 const list=(t.payments||[]).filter(p=>p.actual.length>0).map(p=>pitchGuide(p)).join('')
 return list?'<details class="ledger"><summary>Pitch options</summary>'+list+'</details>':''
}
function blockRisk(t,g){
 const positions=[t.block,...(t.moreBlocks||[])].filter(Boolean)
 const risk=positions.map(({b,id,power},i)=>({id,power,i,l:Life.forecast(b,g.hero,power,g.roster?.facts)})).filter(a=>a.l.required>0)
 if(!risk.length)return ''
 const {l,id,power,i}=risk.sort((a,b)=>b.l.required-a.l.required)[0]
 const desc=l.direct?'The unblocked hit was lethal at '+l.hp+' life.':'You could survive the hit at '+l.hp+' life, then fall to zero or below from Blood Debt.'
 const req=l.required<=power?'Stop at least '+l.required+' of '+power+' to cover both checks.':'Even a full block needs '+(l.required-power)+' more life or equivalent debt relief.'
 return '<div class="riskBox"><div><b>'+esc(name(id))+' · Before blocks</b><p>'+esc(desc+' '+req)+'</p></div>'+
   btn('block','Review defense '+icon('arrow'),'small','data-i="'+i+'"')+'</div>'
}
function blockReview(t){
 if(!t.block)return ''
 return [t.block,...(t.moreBlocks||[])].map(({b,id,power},i)=>{
 return '<details class="ledger"><summary>Block review · '+esc(name(id))+' for '+power+'</summary>'+
 '<p>Before declaring blocks on this attack. Compare stopping damage with keeping cards to attack. Later reactions and other attacks can change the trade.</p>'+
 lifeAlert(Life.forecast(b,game.hero,power,game.roster?.facts))+hand(b,true)+position(b,true)+btn('block','Compare blocks &amp; return attack','blockBtn','data-i="'+i+'"')+'</details>'
 }).join('')
}
let defWorker=null,blockIndex=0
function blockPlan(i=0){
 blockIndex=i
 const t=game.turns.find(t=>t.n===turn)
 if(!t?.block)return
 const {b,id,power}=[t.block,...(t.moreBlocks||[])][i]
 const who=game.key
 const draw=()=>{
   const r=report.get('block'+t.n+'/'+blockIndex)
   modal('Defending '+power+' power','<p>'+esc(name(id,true))+' · '+b.hp+' life before blocks</p>'+lifeAlert(Life.forecast(b,game.hero,power,game.roster?.facts))+plan(r,power,b.hp)+notes(r),'blockDialog')
 }
 index=0
 draw()
 if(report.has('block'+t.n+'/'+blockIndex))return
 defWorker?.terminate()
 defWorker=new Worker('worker.js')
 defWorker.onmessage=e=>{
   defWorker.terminate();defWorker=null
   if(page==='review'&&game.key===who&&turn===t.n&&dialog.open&&dialog.classList.contains('blockDialog')){
     report.set('block'+t.n+'/'+blockIndex,e.data.result);draw()
   }
 }
 defWorker.postMessage({key:t.n,arg:{b:{...b,attack:{id,...b.attack}},...contextFor(game),incoming:power,mode:'value'}})
}
function ledger(g){
 if(!g.cards?.length)return ''
 const rows=g.cards.slice().sort((a,b)=>(b.played+b.blocked+b.pitched)-(a.played+a.blocked+a.pitched))
 const qty=rows.reduce((s,c)=>s+(c.numCopies||0),0)
 return '<details class="ledger"><summary>Card usage '+(qty?' · '+qty+' cards after sideboarding':'')+'</summary><div class="scroll"><table><thead><tr><th>Card</th><th>Copies</th><th>Played</th><th>Blocked</th><th>Pitched</th><th>Discarded</th><th>Hits</th></tr></thead><tbody>'+
 rows.map(c=>'<tr><td>'+btn('card',esc(name(c.cardId,true)),'link','data-id="'+esc(c.cardId)+'"')+'</td>'+['numCopies','played','blocked','pitched','discarded','hits'].map(k=>'<td>'+esc(c[k]??'–')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details>'
}
function title(g){
 const s=(g.csv?'Imported ':'')+date(g.end)+(g.ai?' · AI':'')+(g.format?' · '+fmt(g.format):'')
 return '<div class="row heading"><div><div class="eyebrow">'+esc(s)+'</div><h1>'+esc(hero(g.hero))+' <span>vs</span> '+esc(hero(g.opp))+' '+result(g)+'</h1></div><div class="buttons">'+deckLink(g)+
 (btn('more',icon('more'),'square','title="Match options" aria-label="Match options"'))+'</div></div>'+
 summaryDeck(g)+'<div class="stats">'+info('Threatened',total(g,'damageThreatened'))+info('Dealt',total(g,'damageDealt'))+info('Blocked',total(g,'damageBlocked'))+info('Taken',total(g,'damageTaken'))+info('Healed',total(g,'lifeGained'))+'</div>'
}
function review(g){
 const t=g.turns.find(t=>t.n===turn)||g.turns.find(t=>t.open)||g.turns[0]
 if(!t)return title(g)+Gallery.panel(g)+Scout.panel(g)+msg('The end was observed without playable turns. Open the match stats on Talishar, or import its CSV.')
 turn=t.n
 const r=report.get(turn)
 const adv=advise(g,t,r)
 if(index>0&&r?.lines?.[index]){
   adv.gap=null;adv.tip='This alternative threatens '+r.lines[index].atk+' power. Compare equipment, cards retained and the timing of go again with the top line.'
 }
 const gaps=g.turns.map(x=>[x.n,advise(g,x,report.get(x.n)).gap||0]).sort((a,b)=>b[1]-a[1])
 const bar='<div class="row turntitle"><h2>'+(g.csv?'CSV rows':'Turn review')+'</h2>'+
 (gaps[0][1]?btn('turn','Largest difference · T'+gaps[0][0]+' +'+gaps[0][1],'link','data-n="'+gaps[0][0]+'"'):'')+'</div>'+
 '<div class="turns">'+g.turns.map(x=>btn('turn',(g.csv?'Row ':'T')+x.n+(x.metric?'<small>'+x.metric.damageThreatened+' threat</small>':'<small>Observed</small>'),
 'turn','data-n="'+x.n+'" '+(x.n===turn?selected:''))).join('')+'</div>'
 const tip='<div class="takeaway">'+icon('bolt')+'<div><b>'+(adv.gap?'+'+adv.gap+' potential power':g.csv?'Review prompt':t.partial?'Partial capture':'Decision to review')+'</b><p>'+esc(adv.tip)+'</p></div></div>'
 return title(g)+Gallery.panel(g)+Scout.panel(g)+tuningPanel(g)+(g.truncated?msg('The earliest turns exceeded the recording limit.'): '')+
  (!g.csv&&!g.turns.some(x=>x.metric)?msg('End stats have not arrived. Open your own stats on the Talishar result screen to attach them.'): '')+
  bar+blockRisk(t,g)+(t.open?lifeAlert(Life.forecast(t.open,g.hero,0,g.roster?.facts)):'')+(t.open?'<div class="row section"><h3>'+(t.partial?'First hand seen':'Opening hand')+'</h3>'+toggle(g,0,r)+'</div>'+hand(t.open)+position(t.open):'')+
  tip+'<div class="compare '+(t.open?'':'solo')+'">'+actual(t)+(t.open?plan(r,0,t.open.hp):'')+'</div>'+
  (t.arsenal?arsenalStep(t.arsenal,g,true):'')+(t.open?notes(r):msg(g.csv?'CSV files have no hand snapshots. For alternate plays, record the game from the start.':'No attack-phase hand was captured for this turn. It may have been defense only.'))+blockReview(t)+paymentReview(t)+ledger(g)
}
function compute(tasks,onResult){
 if(worker)worker.terminate()
 if(!tasks.length)return
 const token=++req
 worker=new Worker('worker.js')
 worker.onmessage=e=>{if(token===req)onResult(e.data.key,e.data.result)}
 worker.onerror=()=>{if(token===req)toast('The search could not run. Reopen Hand Lab.')}
 for(const task of tasks)worker.postMessage(task)
}
function loadReport(g){
 const sig=[g.key,mode,hit,pop,reportId].join('/')
 if(listenKey===sig)return
 listenKey=sig;report.clear()
 const tasks=g.turns.filter(t=>t.open).sort((a,b)=>Number(b.n===turn)-Number(a.n===turn)).map(t=>({key:t.n,arg:{b:t.open,...contextFor(g),mode,hit,pop}}))
 let left=tasks.length
 compute(tasks,(n,r)=>{
   report.set(n,r)
   if(--left===0||n===turn){
     if(page!=='review'||game?.key!==g.key)return
     if(n===turn)displayReview();else refreshTop()
   }
 })
}
function refreshTop(){
 const e=$('.turntitle')
 if(!e)return
 const box=document.createElement('div')
 box.innerHTML=review(game)
 e.replaceWith(box.querySelector('.turntitle'))
}
function displayReview(){
 const e=$('#detail')
 if(!e)return
 const s=$('.turns')?.scrollLeft||0
 e.innerHTML=game?review(game):intro()
 if($('.turns')){const v=$('.turns');v.scrollLeft=s;const b=v.querySelector('[aria-pressed=true]');if(b && (b.offsetLeft+b.offsetWidth>v.scrollLeft+v.clientWidth||b.offsetLeft<v.scrollLeft))v.scrollLeft=b.offsetLeft-30}
}
let liveResult=null,liveSig='',lastLiveTurn=''
function consent(g){return g&&((grant?.key===g.key&&grant?.start===g.start))}
function liveView(){
 const g=liveGame()
 refreshDeck(g||lobbyPreview)
 const heading='<div class="row heading"><div><div class="eyebrow">Practice mode</div><h1>Live coach</h1></div><div class="buttons">'+
 (g?.status==='live' && consent(g)?btn('stop','End coaching','small quiet'):'')+(!document.body.classList.contains('compact')?btn('window',icon('pop')+' Pop out','small'):'')+'</div></div>'
 const target=(a)=>{$('#main').innerHTML='<div class="liveview">'+heading+a+'</div>'}
 if(!g){
   lastLive='';pinned=null
   target((lobbyPreview?summaryDeck(lobbyPreview)+Scout.panel(lobbyPreview):'')+'<div class="centerbox">'+icon('live')+'<h2>'+(paused?'Recording paused':lobbyPreview?esc(hero(lobbyPreview.hero))+' detected':'Waiting for Talishar')+'</h2><p>'+(paused?'Resume recording and reload Talishar to start again.':lobbyPreview?'Hand Lab received your lobby list. Ready up in Talishar to start the game.':'Open a game in this browser profile. Coaching stays off until you enable it for that practice game.')+'</p>'+
    '<div class="buttons">'+(paused?btn('resume','Resume recording','primary'):'<a class="button primary" href="https://talishar.net/" target="_blank" rel="noopener noreferrer">Open Talishar '+icon('pop')+'</a>')+btn('decks','My decks')+'</div></div>');return
 }
 const list=sessions.length>1?'<select id="sessions" aria-label="Active game">'+sessions.map(x=>'<option value="'+esc(x.key)+'" '+(g.key===x.key?'selected':'')+'>'+esc(hero(x.hero))+' vs '+esc(hero(x.opp))+' · #'+esc(x.game)+'</option>').join('')+'</select>':''
 const title=list+'<div class="livebar">'+avatar(g.hero)+'<div><h2>'+esc(hero(g.hero))+' <span>vs</span> '+esc(hero(g.opp).split(',')[0])+'</h2><small>'+(esc(g.ai?'AI practice':'Player match')+' · '+esc(deckName(g)))+'</small></div>'+pill(g.status==='live'?'T'+g.live.n:g.status,'soft')+'</div>'+summaryDeck(g)
 lastLive=g.key
 if(g.status!=='live'||!g.live){
   pinned=null;target(title+msg(g.status==='pending'?'Waiting for the takeback window to close. Leave the Talishar result screen open.':'Game disconnected. Rejoin it or reload the Talishar tab.'));return
 }
 if(!consent(g)){
   pinned=null
   target(title+'<div class="centerbox gate">'+icon('shield')+'<h2>Coach this practice game?</h2><p>'+
    (g.ai?'Talishar reports an AI opponent.':'For a private practice game, both players need to agree to live help. Leave this off in competitive games and public queues.')+
    ' Suggestions use the cards visible to you. You still make every move.</p>'+
    btn('enable',g.ai?'Start AI coaching':'We both agree · Start coaching','primary')+
    '<p class="tiny">This choice applies to this game only. Use where permitted by <a href="https://talishar.net/terms-of-service" target="_blank" rel="noopener noreferrer">Talishar</a> and any event rules.</p></div>');return
 }
 const v=g.live,b=v.b,t=g.turns.find(t=>t.n===v.n),lk=v.link
 const k=[g.key,g.start,v.n,v.mine].join('/')
 if(k!==lastLiveTurn){index=0;pinned=null;lastLiveTurn=k;liveSig='';hit=false;pop=false}
 let phase=v.mine?'Your turn':'Opponent’s turn',context='',decision=null
 if(v.start){
   decision={b,actions:t?.actions||[],incoming:0}
   phase='Your main phase'
 } else if(!v.mine&&lk&&v.priority&&v.phase==='B'){
   const inc=Math.max(0,lk.totalPower-lk.totalDefense)
   phase='Declare blocks'
   if(!inc){pinned=null;liveSig=''}
   if(lk.nonHero)context='This attack may target a permanent or multiple targets. Check the target in Talishar.'
   else if(!inc)context='Printed defense already covers the shown power. Watch for reactions.'
   else if(lk.restricted)context='Special blocking requirements apply. Check the required defenders in Talishar.'
   else {
     const remaining=lk.totalDefense>0
     decision={b:remaining?{...b,attack:{...b.attack,partial:true}}:b,actions:[],incoming:inc}
     context=[remaining?lk.totalDefense+' already defended · '+inc+' still open.':'',lk.dominate?'Dominate · one card from hand.':'',lk.overpower?'Overpower · one action card.':'',lk.unpreventable?'Prevention disabled.':''].filter(Boolean).join(' ')
   }
 }else if(v.phase==='P'){
   phase='Pay for the declared action'
   context=v.payment?'':'Waiting for payment options from Talishar.'
   pinned=null;liveSig='';index=0
 }
 else if(v.mine&&v.phase==='ARS'){
   phase='Arsenal step';pinned=null;liveSig='';index=0
   if(!v.priority||v.layer)context='Waiting for your arsenal choice.'
 }
 else if(!v.priority)context='Waiting for the other player.'
 else if(lk)context='Combat is resolving. Check reactions and on-hit effects.'
 else context='Waiting for a clear main phase or a supported block decision.'
 if(!decision&&pinned&&(pinned.b.hp!==b.hp||pinned.b.debt!==b.debt||pinned.b.immune!==b.immune||
    pinned.b.ban.join()!==b.ban.join()||pinned.incoming&&(!v.priority||v.phase!=='B')))pinned=null
 if(decision)pinned=decision
 // Never carry an old weapon recommendation through a change in its risk.
 if(!decision&&pinned&&pinned.b.gear.some(s=>s.id===Equipment.hex)&&
    (pinned.b.debt!==b.debt||pinned.b.immune!==b.immune||pinned.b.ban.join()!==b.ban.join()||
     pinned.b.hp!==b.hp||lk?.attackingCard.cardNumber===Equipment.hex||
     !b.gear.some(s=>s.id===Equipment.hex&&Equipment.faced(s))))pinned=null
 if((!v.mine && !lk)||(!v.mine && lk && (lk.nonHero||lk.restricted)))pinned=null
 if(!v.mine && pinned && pinned.incoming && lk && pinned.attack!==undefined && (pinned.attack!==lk.attackingCard.cardNumber || pinned.incoming!==Math.max(0,lk.totalPower-lk.totalDefense)))pinned=null
 if(decision&&lk)decision.attack=lk.attackingCard.cardNumber
 const incoming=!v.mine&&lk&&!lk.nonHero?Math.max(0,lk.totalPower-lk.totalDefense):0
 const riskNow=Life.forecast(b,g.hero,incoming,g.roster?.facts,!v.mine)
 if(!decision&&riskNow.required)pinned=null
 if(v.mine&&['ARS','PDECK','E'].includes(v.phase))pinned=null
 const pos=pinned

 let top=title+Scout.panel(g,true)+'<div class="row livephase"><b>'+esc(phase)+'</b><small>'+b.hp+' vs '+b.opp+' life · '+b.r+' floating</small></div>'+
  (lk?'<div class="strike">'+esc(name(lk.attackingCard.cardNumber,true))+' <b>'+lk.totalPower+' power · '+lk.totalDefense+' defense</b></div>':'')+
  (v.mine&&['ARS','PDECK','E'].includes(v.phase)&&b.hp>0?'':lifeAlert(riskNow))+(v.payment?pitchGuide(v.payment,true):'')+(context?msg(context):'')
 if(pos){
   const arg={...pos,...contextFor(g),mode,hit,pop}
   const sig=JSON.stringify(arg)
   if(liveSig!==sig){
     liveSig=sig;liveResult=null;index=0
     compute([{key:'live',arg}],(_,r)=>{if(page==='live'&&sig===liveSig){liveResult=r;liveView()}})
   }
   top+='<div class="row section"><h3>'+(decision?(pos.incoming?'Block plan':'Next plays'):'Earlier plan · may be stale')+'</h3>'+toggle(g,pos.incoming,liveResult)+'</div>'
   if(pos.incoming)top+='<small>Assumes an attack on your hero. Check the target and legal blocks.</small>'
   top+='<div class="livegrid"><div>'+hand(pos.b,true)+position(pos.b,!!pos.incoming)+'</div><div>'+plan(liveResult,pos.incoming,pos.b.hp)+notes(liveResult)+'</div></div>'
 } else top+=(v.mine&&v.phase==='ARS'&&v.priority&&!v.layer?arsenalStep(b,g):'')+hand(b,true)+position(b,!v.mine)
 target(top+'<div class="footnote">Last update '+esc(new Date(g.updated).toLocaleTimeString())+' · Suggestions only</div>')
}
function render(){
 header()
 if(page==='live'){listenKey='';liveView();return}
 lastLive='';liveSig='';pinned=null
 if(page==='decks'){game=null;listenKey='';LibraryUI.draw();return}
 game=data.find(g=>g.key===key)||data.find(g=>!filter||g.deck===filter)
 refreshDeck(game)
 if(game&&!key)key=game.key
 const scroll=$('aside')?.scrollTop||0
 $('#main').innerHTML='<div class="layout">'+rail()+'<section id="detail"></section></div>'
 if(game)loadReport(game)
 displayReview()
 $('aside').scrollTop=scroll
}
function scenarios(a){
 if(a==='hit')hit=!hit
 if(a==='pop')pop=!pop
 if(a==='power'||a==='value')mode=a
 index=0
 if(page==='live')liveView();else {loadReport(game);displayReview()}
}
function settings(){
 modal('Settings & help','<p>Hand Lab 2.3.1 records Talishar in this browser profile. Reviews stay here. Your deck library starts empty. Link a deck in My decks or play normally. You choose every move.</p>'+
  '<div class="setting row">'+status(paused?'Recording paused':'Recording enabled',!paused)+btn('pause',paused?'Resume':'Pause')+'</div>'+
  '<p>Pausing discards unfinished games. Reload Talishar after resuming.</p>'+
  '<div class="buttons">'+btn('gearGuide','Equipment guide','small')+'</div>'+
  '<details><summary>How to record a game</summary><p>Reload Talishar after installation. Select your FaBrary deck in Talishar as usual. The LIST badge confirms that your lobby deck arrived. Open View list to check cards, equipment and inventory. Changes appears after a sideboard swap. REC appears during the game. Leave your own stats screen open until the result is final. A check mark means the match has been saved.</p>'+
  '<p>Only matches in which you are seated are eligible. Spectators and replays are skipped. Joining late may show a previous list with the same deck ID and hero. Check the source beside View list. Your end-screen list takes priority when available.</p></details>'+
  '<details><summary>What does Hand Lab optimize?</summary><p>Max power compares attack power before blocks. Value adds damage stopped and life gained. Every deck gets a life check. Supported hero interactions use dedicated searches. The general engine estimates lines for attacks, pitch, selected combos, weapons, armor blocks and selected equipment abilities. Hexagore is excluded whenever the estimated damage to you is above zero. The meter tracks the weapon trigger separately from end-phase Blood Debt. Unmodelled effects and hero abilities can change the best play.</p>'+
  '<p>It cannot predict hidden reactions, unknown draws or the value of future turns. A greater threat does not prove a mistake. Check sequencing, equipment, and legality yourself.</p></details>'+
  '<details><summary>Data and privacy</summary><p>Completed reviews include the deck ID, your imported list and sideboard, hero matchup, visible positions, observed plays and selected stats. The oldest reviews drop off at 60 matches or the local storage limit. Back up reviews with Export JSON in the match menu. Active positions are in browser session memory. My decks stores lists separately. Importing favorites reads their names, heroes, formats and FaBrary IDs from a Talishar tab you open here. A requested FaBrary page import reads the visible deck. Opening the card gallery requests printing images from Legend Story Studios. Passwords and account tokens are never requested.</p>'+
  '<p>Unofficial personal practice tool. Use only where allowed. <a href="https://talishar.net/terms-of-service" target="_blank" rel="noopener noreferrer">Talishar terms</a></p></details>'+
  '<div class="buttons">'+btn('clear','Erase local data','warn')+btn('close','Done','primary')+'</div>')
}
let csvText=''
function importer(){
 csvText=''
 modal('Import Talishar CSV','<p>Choose an end-screen CSV. This imports stats and card usage. CSV files cannot restore a hand or its play order.</p>'+
 '<input id="csv" type="file" accept=".csv,text/csv"><div id="seats"></div><label>FaBrary URL (optional)<input type="url" id="url" placeholder="https://fabrary.net/decks/…"></label>'+
 '<div class="buttons">'+btn('upload','Import stats','primary','disabled')+btn('close','Cancel')+'</div>')
}
function options(){
 modal('Match options','<p>Attach the FaBrary deck used in this match. The link groups your games locally.</p>'+
 '<label>Deck link<input id="url" placeholder="https://fabrary.net/decks/…" value="'+(game.deck?'https://fabrary.net/decks/'+esc(game.deck):'')+'"></label>'+
 '<div class="buttons">'+btn('link','Save link','primary')+btn('export',icon('export')+' Export JSON')+btn('delete','Delete','warn')+'</div>')
}
dialog.addEventListener('close',()=>{if(dialog.classList.contains('blockDialog')){index=0;displayReview()}})
document.addEventListener('change',async e=>{
 const el=e.target
 if(el.id==='filter'){filter=el.value;go('review/'+(data.find(g=>g.deck===filter||!filter)?.key||''))}
 if(el.id==='sessions'){pickedLive=el.value;liveView()}
 if(el.id==='csv'){
   const f=el.files[0];if(!f)return
   const b=$('[data-a=upload]');b.disabled=true
   if(f.size>1400000){$('#seats').textContent='File is too large.';return}
   try{
    csvText=await f.text()
    const seats=parseCSV(csvText)
    $('#seats').innerHTML=seats.length?'<label>Your seat<select id="seat">'+seats.map(s=>'<option value="'+s.seat+'">Player '+s.seat+' · '+esc(hero(s.hero))+' · '+s.turns.length+' rows</option>').join('')+'</select></label>':msg('No Talishar turn breakdown found.')
    b.disabled=!seats.length
   }catch{toast('Could not read the file.')}
 }
})
document.addEventListener('click',async e=>{
 const el=e.target.closest('button[data-a]')
 if(!el)return
 const {a,id,n,i}=el.dataset
 try{
 switch(a){
   case 'close':dialog.close();break
   case 'settings':settings();break
   case 'gearGuide':gearGuide();break
   case 'live':go('live');break
   case 'journal':go('review');break
   case 'match':go('review/'+id);break
   case 'matchup':{
     if(page==='decks'){
       const d=book.find(x=>x.id===key)||book[0]
       if(d)Scout.show({hero:d.hero,deck:d.deck,format:d.format,roster:d})
     }else Scout.show(currentDeck())
     break
   }
   case 'decks':go('decks');break
   case 'addDeck':case 'syncDecks':case 'confirmSync':case 'saveDeck':case 'selectDeck':case 'readDeck':
   case 'removeDeck':case 'eraseDeck':case 'deckPart':case 'pasteDeck':await LibraryUI.handle(a,id);break
   case 'facet':Gallery.render(el.closest('.shelf'),Gallery.collect(game),id);break
   case 'face':Gallery.inspect(Gallery.collect(game)[+i]);break
   case 'returnTurn':dialog.close();turn=+n;index=0;displayReview();document.querySelector('.turns')?.scrollIntoView({block:'center'});break
   case 'turn':turn=+n;index=0;displayReview();break
   case 'deck':showDeck(currentDeck());break
   case 'listSection':showDeck(inspected,id);break
   case 'card':cardModal(id);break
   case 'block':blockPlan(+i||0);break
   case 'line':index=+i
     if(dialog.open && dialog.classList.contains('blockDialog')){
       const t=game.turns.find(t=>t.n===turn)
       const pos=[t.block,...(t.moreBlocks||[])][blockIndex]
       dialog.querySelector('.pane').outerHTML=plan(report.get('block'+t.n+'/'+blockIndex),pos.power,pos.b.hp)
     }else page==='live'?liveView():displayReview()
     break
   case 'power':case 'value':case 'hit':case 'pop':scenarios(a);break
   case 'more':options();break
   case 'enable':{
     const g=liveGame()
     if(!g||g.status!=='live')break
     await chrome.storage.session.set({access:{key:g.key,start:g.start}});break
   }
   case 'stop':pinned=null;liveSig='';await chrome.storage.session.remove('access');break
   case 'window':await chrome.windows.create({url:chrome.runtime.getURL('review.html#coach'),type:'popup',width:460,height:790});break
   case 'import':importer();break
   case 'upload':{
     const link=$('#url').value.trim()
     if(link&&!/^https?:\/\/(?:www\.)?fabrary\.net\/decks\/[0-9A-HJKMNP-TV-Z]{26}(?:[/?#].*)?$/i.test(link))throw Error('Use a valid FaBrary link.')
     await control({action:'csv',text:csvText,seat:+$('#seat').value,link})
     csvText='';filter='';dialog.close();await sync();go('review');break
   }
   case 'link':filter='';await control({action:'link',value:$('#url').value,key:game.key});dialog.close();toast('Deck linked.');break
   case 'export':{
    const url=URL.createObjectURL(new Blob([JSON.stringify(game,null,2)],{type:'application/json'}))
    const b=document.createElement('a');b.href=url;b.download='Hand-Lab-'+game.key+'.json';b.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
    dialog.close();break
   }
   case 'delete':modal('Delete match?','<p>This permanently removes this review from this browser.</p><div class="buttons">'+btn('erase','Delete match','warn','data-id="'+esc(game.key)+'"')+btn('close','Cancel')+'</div>');break
   case 'erase':filter='';await control({action:'delete',key:id});dialog.close();go('review');break
   case 'pause':case 'resume':{
    const next=!paused;await control({action:'pause',value:next});dialog.close();toast(next?'Paused.':'Reload Talishar to record.');break
   }
   case 'clear':modal('Erase Hand Lab data?','<p>All saved decks, matches and active positions will be removed. This cannot be undone.</p><div class="buttons">'+btn('confirmclear','Erase everything','warn')+btn('close','Cancel')+'</div>');break
   case 'confirmclear':filter='';await control({action:'clear'});dialog.close();go('review');break
 }
 }catch(err){toast(err.message)}
})
window.addEventListener('hashchange',route)
chrome.storage.onChanged.addListener((changes,area)=>{
 if(area!=='session'||!booted||changes.issue||changes.deckMessage){sync();return}
 // Session updates are frequent. Fetch only short-lived game data and
 // discard stale requests if the active tab or turn changes in the meantime.
 const id=++sessionRevision
 chrome.storage.session.get(null).then(s=>{
   if(id!==sessionRevision)return
   sessions=Object.entries(s).filter(([k,g])=>k.startsWith('tab')&&['live','pending','offline'].includes(g.status)&&Date.now()-g.updated<43200000)
    .map(([,g])=>g).sort((a,b)=>(b.status==='live')-(a.status==='live')||b.updated-a.updated)
   grant=s.access||null;previewLobby(s)
   if(page!=='live'){header();return}
   if(lastLive && Object.values(s).some(x=>x.key===lastLive&&x.status==='final')){sync();return}
   header();liveView()
 })
})
sync(true).catch(()=>{$('#main').innerHTML=msg('Open Hand Lab using its extension icon after loading the unpacked folder.')})
