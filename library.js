// The only UI for changing imported decks. No external account credentials.
;(()=>{
 let part='cards',last='',query='',cardQuery=''
 const attr=id=>'data-id="'+esc(id)+'"'
 const format=f=>({cc:'Classic Constructed',compcc:'Competitive CC',compsage:'Competitive Silver Age',sage:'Silver Age',silver_age:'Silver Age',ll:'Living Legend'}[Cards.slug(f)]||fmt(f))
 const pitchChart=s=>{
   let x=0
   const indices=s.pitches[0]?[1,2,3,0]:[1,2,3]
   const bar=indices.map(i=>{
     const w=s.pitches[i],rect='<rect x="'+x+'" y="0" height="1" width="'+w+'" fill="'+['#929bad','#ff8177','#ffd374','#80bfff'][i]+'"/>'
     x+=w;return rect
   }).join('')
   return '<div class="row"><h3>Pitch distribution</h3><small>'+s.total+' main cards</small></div>'+
     '<svg class="splitBar" viewBox="0 0 '+s.total+' 1" preserveAspectRatio="none" aria-hidden="true">'+bar+'</svg>'+
     '<div class="pitchLegend">'+indices.map(i=>'<div><span class="ink"><i class="p'+i+'"></i>'+(colors[i]||'Other')+'</span><b>'+s.pitches[i]+'</b> <small>'+Math.round(100*s.pitches[i]/s.total)+'%</small></div>').join('')+'</div>'
 }
 const names={cards:'Main',gear:'Equipment',inventory:'Inventory'}
 function chart(s){
   const curve=s.costs.map((n,i)=>i===5&&!n?'':'<div class="curveItem"><span>'+['0','1','2','3','4+','–'][i]+'</span><progress value="'+n+'" max="'+Math.max(...s.costs)+'"></progress><b>'+n+'</b></div>').join('')
   return '<div class="stats deckMetrics">'+info('Main deck',s.total)+info('Average block',s.avgBlock)+info('3+ block',s.blocks)+info('6+ power',s.sixes)+info('Blood Debt',s.debt)+'</div>'+
    '<div class="deckCharts"><section>'+pitchChart(s)+'<div class="typeStrip">'+Object.entries(s.types).sort((a,b)=>b[1]-a[1]).map(([k,n])=>pill(n+' '+k)).join('')+'</div></section>'+
    '<section><h3>Resource cost</h3><div class="curve">'+curve+'</div></section></div>'+
    '<p class="tiny">Main deck only, weighted by copies. Non-blocking cards count as 0. Other pitch and “–” costs include variable or missing values.'+(s.unknown?' '+s.unknown+' copies have incomplete data.':'')+'</p>'
 }
 const matches=d=>data.filter(g=>g.key===d.gameKey||d.deck&&g.deck===d.deck)
 const pick=()=>book.find(x=>x.id===key)||book[0]
 function list(d){
   const q=Cards.slug(cardQuery)
   const rows=(d[part]||[]).filter(r=>!q||Cards.slug(name(r.cardId,true)+' '+Cards.printed(r.cardId).role).includes(q))
   return rows.length?rowsTable(rows,new Map((d.facts||[]).map(f=>[f.id,f]))):'<p>No matching cards in this section.</p>'
 }
 function detail(d){
   if(!d)return '<div class="intro empty"><div class="deckMark">'+icon('book')+'</div><div class="eyebrow">Your collection</div><h1>Bring your own decks.</h1><p>Add a FaBrary deck, import your Talishar favorites or just start a game. Lists seen in the lobby and match results appear here automatically.</p>'+
    '<div class="buttons">'+addButtons()+'</div><p class="tiny">Saved in this browser profile. You can remove a list at any time.</p></div>'
   const s=Decks.stats(d.cards,d.facts),logs=matches(d)
   if(last!==d.id){last=d.id;part='cards';cardQuery=''}
   return '<div class="row heading deckHeading"><div><div class="eyebrow">'+esc([d.favorite?'★ Favorite':'',d.source,date(d.updated)].filter(Boolean).join(' · '))+'</div><h1>'+esc(d.title)+'</h1>'+
    '<p>'+esc([d.hero?hero(d.hero):'',format(d.format)].filter(Boolean).join(' · '))+'</p></div>'+deckLink(d)+'</div>'+
    '<div class="buttons">'+(d.deck?btn('readDeck',icon('import')+(s.total?' Refresh from FaBrary':' Import cards from FaBrary'),'small '+(!s.total?'primary':''),attr(d.id)):'')+
    btn('matchup',icon('book')+' Matchup guide','small primary')+btn('pasteDeck','Paste list','small',attr(d.id))+btn('removeDeck','Remove','small quiet',attr(d.id))+'</div>'+
    (d.missing?.length?msg('Partial list · '+d.missing.join(' / '),'danger'):'')+
    (s.total?chart(s)+trendPanel(d,logs)+'<div class="row cardFilters"><div class="listTabs">'+Object.entries(names).map(([id,t])=>btn('deckPart',t+' · '+Roster.count(d[id]),'small',attr(id)+(part===id?selected:''))).join('')+
      '</div><input id="findCard" type="search" aria-label="Filter cards" value="'+esc(cardQuery)+'" placeholder="Find card or type"></div><div id="bookCards">'+list(d)+'</div>':
    msg('This entry has no card quantities yet. '+(d.deck?'Import the cards above, play this list in Talishar or paste an export.':'Paste an export to attach the list.')))+
    (logs.length?'<h3 class="logHeading">Recent matches · '+logs.length+'</h3><div class="deckLogs">'+logs.slice(0,8).map(row).join('')+'</div>':'')
 }
 const addButtons=()=>btn('addDeck',icon('import')+' Add deck','primary')+btn('syncDecks','Talishar favorites')
 function draw(){
   const d=pick()
   const where=$('.bookList')?.scrollTop||0
   const sidebar=book.length?'<aside><div class="row"><h2>My decks</h2>'+pill(book.length+' saved')+'</div><div class="buttons">'+addButtons()+'</div>'+
    '<input id="findDeck" type="search" aria-label="Search decks" value="'+esc(query)+'" placeholder="Find deck, hero or format"><div class="bookList"></div></aside>':''
   $('#main').innerHTML='<div class="'+(book.length?'layout':'bookEmpty')+'">'+sidebar+'<section id="detail">'+(deckMessage?msg(deckMessage):'')+detail(d)+'</section></div>'
   if(!book.length)return
   const refresh=()=>{
     const q=Cards.slug(query)
     const filtered=book.filter(t=>Cards.slug([t.title,hero(t.hero),format(t.format),t.favorite?'favorite':'',t.deck].join(' ')).includes(q))
     $('.bookList').innerHTML=filtered.map(t=>btn('selectDeck','<b>'+esc((t.favorite?'★ ':'')+t.title)+'</b><small>'+esc([t.hero?hero(t.hero):'',format(t.format),t.cards.length?Roster.count(t.cards)+' cards':t.deck?'Link only':'No list yet'].filter(Boolean).join(' · '))+'</small>',
      'bookItem '+(t.id===d.id?'current':''),attr(t.id)+(t.id===d.id?selected:''))).join('')||'<p>No matching decks.</p>'
   }
   refresh();$('.bookList').scrollTop=where
   $('#findDeck').oninput=e=>{query=e.target.value;refresh()}
   if($('#findCard'))$('#findCard').oninput=e=>{cardQuery=e.target.value;$('#bookCards').innerHTML=list(d)}
 }
 function form(d){
   modal(d?'Update deck':'Add a deck',
    '<p>Paste a FaBrary link to open its Cards view in a new tab. For a private list, sign in on FaBrary first or paste a text export below.</p>'+
    '<label>FaBrary link<input id="deckURL" type="url" autocomplete="off" placeholder="https://fabrary.net/decks/…" value="'+(d?.deck?'https://fabrary.net/decks/'+esc(d.deck):'')+'" '+(d?.deck?'readonly':'')+'></label>'+
    '<label>Name (optional)<input id="deckTitle" maxlength="85" autocomplete="off" placeholder="Use the exported deck name" value="'+esc(d?.title)+'"></label>'+
    '<label>Text export<textarea id="deckText" maxlength="65000" placeholder="Hero: …&#10;Format: …&#10;Deck&#10;3x Wounding Blow (red)&#10;2x Wounding Blow (blue)"></textarea></label>'+
    '<div id="preview"></div><div class="buttons">'+btn('saveDeck','Open FaBrary & import','primary',attr(d?.id||''))+btn('close','Cancel')+'</div>','importForm')
   const update=()=>{
     const text=$('#deckText').value.trim(),button=dialog.querySelector('[data-a=saveDeck]')
     $('#preview').innerHTML=''
     button.textContent=text?'Save list':'Open FaBrary & import'
     button.disabled=false
     if(!text)return
     try{
       const d=Decks.parse({text})
       $('#preview').innerHTML='<div class="row"><b>'+Roster.count(d.cards)+' main · '+Roster.count(d.gear)+' gear · '+Roster.count(d.inventory)+' inventory</b><div class="pitchSplit">'+colorPills(Decks.stats(d.cards).pitches)+'</div></div>'+
         (d.missing.length?msg('Unmatched · '+d.missing.join(' / '))+'<label class="accept"><input type="checkbox" id="allowPartial"> Save the matched cards only</label>':'')
       button.disabled=!d.cards.length
     }catch(e){button.disabled=true;$('#preview').textContent=e.message}
   }
   $('#deckText').oninput=update
   if(d)$('#deckText').focus()
 }
 async function handle(a,id){
   const d=book.find(x=>x.id===id)
   switch(a){
   case 'addDeck':form();return
   case 'pasteDeck':form(d);return
   case 'syncDecks':modal('Import Talishar favorites?',
     '<p>Hand Lab opens your saved decks on Talishar. Use your normal Talishar sign-in there. This one-time import copies deck names, heroes, formats and available FaBrary links into this browser.</p>'+
     '<p>Favorites alone do not include card counts. Select a deck to load its list. Importing again keeps your existing lists.</p>'+
     '<div class="buttons">'+btn('confirmSync','Open Talishar','primary')+btn('close','Cancel')+'</div>');return
   case 'confirmSync':await control({action:'syncDecks'});dialog.close();query='';go('decks');return
   case 'saveDeck':{
     const text=$('#deckText').value.trim(),url=$('#deckURL').value.trim(),title=$('#deckTitle').value.trim()
     const r=await control({action:text?'importDeck':'openDeck',text,url,title,id,acceptPartial:!!$('#allowPartial')?.checked})
     dialog.close();query='';await sync();go('decks/'+r.id);return
   }
   case 'selectDeck':go('decks/'+id);return
   case 'readDeck':if(d?.deck)await control({action:'openDeck',url:d.deck});return
   case 'removeDeck':modal('Remove local deck?','<p>'+esc(d.title)+' will be removed from My decks. Your Talishar games and original deck will stay intact.</p><div class="buttons">'+btn('eraseDeck','Remove','warn',attr(id))+btn('close','Cancel')+'</div>');return
   case 'eraseDeck':await control({action:'forgetDeck',id});dialog.close();query='';await sync();go('decks');return
   case 'deckPart':if(Object.hasOwn(names,id)){part=id;cardQuery='';draw()}return
   }
 }
 globalThis.LibraryUI={draw,handle}
})()

function trendPanel(d,logs){
 if(logs.length<2)return ''
 const {items,total}=Rematch.trends(d,logs)
 if(!items.length)return ''
 return '<h3>Recurring sideboard and equipment ideas</h3><div class="scoutGrid">'+items.map(x=>{
 const opponents=[...new Set(x.games.map(g=>hero(g.opp).split(',')[0]))]
 return '<div class="swapLine"><div class="eyebrow">'+esc(x.body||'Sideboard')+' · '+x.games.length+' of '+total+' games</div><b>'+esc(name(x.id,true))+ '</b>'+Gallery.reference(x.id)+'<p>Against '+esc(opponents.join(', '))+'</p>'+btn('match','Latest review','small','data-id="'+esc(x.games[0].key)+'"')+'</div>'
 }).join('')+'</div><p class="tiny">Counts show repeated suggestions across recent games with this deck ID, hero and format. Deck versions can vary. Frequency does not measure wins or prove an upgrade.</p>'
}
function tuningPanel(g){
 const r=Tuning.suggest(g),plan=Matchup.build(g,g.opp||''),focus=Rematch.focus(g)
 const d=book.find(x=>g.deck&&x.deck===g.deck&&x.hero===g.hero)
 const next=Rematch.ideas(g,d,r)
 const group=(title,items)=>items.length?'<h3>'+title+'</h3><div class="scoutGrid">'+items.map(p=>'<div class="swapLine"><div class="eyebrow">'+esc(p.body||'Sideboard')+' · Trial</div><b>'+esc((p.armor?'':'1 × ')+name(p.id,true))+'</b>'+
 (p.replace?'<div class="swapOut">Compare with '+esc(name(p.replace))+'</div>':p.compare?'<div class="swapOut">Compare one copy with '+esc(name(p.compare,true))+' at the same pitch</div>':'')+
 '<p>'+esc(p.reason)+' '+esc(p.test)+'</p>'+Gallery.reference(p.id)+Gallery.reference(p.replace||p.compare,true)+'</div>').join('')+'</div>':''
 return '<details class="tune" '+(tuningOpen?'open':'')+'><summary><span>'+icon('gear')+' Changes to test vs '+esc(hero(g.opp).split(',')[0])+'</span><small>'+esc([...plan.picks,...next].map(p=>name(p.id)).join('  ·  '))+'</small></summary>'+
 '<div class="bits">'+r.status.map(x=>pill(x)).join('')+'</div>'+
 '<h3>'+esc(plan.board)+'</h3><p>'+esc(plan.reply)+' '+esc(plan.trim)+'</p>'+
 (focus?'<div class="ownNote">'+btn('turn','Review T'+Number(focus.n),'small','data-n="'+Number(focus.n)+'"')+' '+esc(focus.text)+'</div>':'')+
 '<h3>From your match inventory</h3>'+(plan.picks.length?'<div class="scoutGrid">'+plan.picks.map(Scout.pick).join('')+'</div>':msg(g.roster?.inventory?.length?'No clear swap for this matchup.':'No inventory recorded. Check your sideboard before adding cards.'))+
 group('Future sideboard additions',next.filter(x=>!x.armor))+group('Future equipment',next.filter(x=>x.armor))+
 (!next.length?msg(r.format?'No additional candidates passed the filters.':'No supported format recorded. Future additions are hidden.'):'')+
 '<p class="tiny">Change one slot at a time. '+(!r.hasList?'Main list missing. Check for duplicates. ':'')+(!r.hasGear?'Equipment list missing. Check your slots. ':'')+
 'Future ideas exclude known match and linked deck cards. Check current legality, copy limits and available slots. Format data is a bundled snapshot. No changes are applied.</p></details>'
}
let tuningOpen=false
document.addEventListener('toggle',e=>{if(e.target.matches?.('details.tune')&&e.target.isConnected)tuningOpen=e.target.open},true)
