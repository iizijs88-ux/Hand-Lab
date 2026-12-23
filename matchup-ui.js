;(()=>{
 const label=id=>Cards.printed(id).name
 const ids=Object.keys(PrintBook.hero).sort((a,b)=>label(a).localeCompare(label(b)))
 function panel(g,live=false){
   const id=Decks.asHero(g.opp)
   const p=id&&Matchup.profile(id)
   return '<div class="scout '+(live?'brief':'')+'"><div><b>'+esc(id?'Against '+label(id)+' · '+Matchup.status(id,g.format||g.roster?.format)+' · Likely '+p.archetype:'Prepare a matchup')+'</b>'+
     (live?'':'<p>'+esc(p?p.reply:'Choose the opposing hero to preview their plan and compare sideboard options.')+'</p>')+
     '</div>'+btn('matchup',icon('book')+' Matchup guide','small')+'</div>'
 }
 function show(g){
   if(!g)return
   const auto=Decks.asHero(g.opp)
   const formats={cc:'Classic Constructed',sage:'Silver Age',ll:'Living Legend',blitz:'Blitz',commoner:'Commoner'}
   const detected=Tuning.mask(g.format||g.roster?.format)
   const initial=Object.keys(formats).find(k=>Tuning.mask(k)===detected)||''
   modal('Matchup guide','<p>'+esc(g.hero?label(g.hero):'Your deck')+' · '+esc(g.format||g.roster?.format||'Format unknown')+'</p>'+
    '<label>Preview format<select id="heroFormat"><option value="">All formats · unchecked</option>'+Object.entries(formats).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label>'+
    '<label class="accept"><input type="checkbox" id="allHeroes"> Show all heroes</label><p class="tiny" id="heroCount"></p>'+
    '<label>Opposing hero<select id="opponentPick"></select></label><p class="tiny" id="eligibility"></p><div id="gameplan"></div>','matchGuide')
   const fmt=$('#heroFormat'),all=$('#allHeroes'),pickHero=$('#opponentPick')
   fmt.value=initial
   const refresh=(selected)=>{
     const flag=k=>Matchup.status(k,fmt.value)
     const legal=ids.filter(k=>flag(k)==='Legal')
     all.disabled=!fmt.value
     const visible=!fmt.value||all.checked?ids:legal
     const pinned=auto&&!visible.includes(auto)&&fmt.value===initial
     const list=pinned?[auto,...visible]:visible
     pickHero.innerHTML='<option value="">Select a hero…</option>'+list.map(k=>'<option value="'+esc(k)+'">'+esc((pinned&&k===auto?'Recorded · ':'')+label(k)+(fmt.value?' — '+flag(k):''))+'</option>').join('')
     pickHero.value=list.includes(selected)?selected:''
     $('#heroCount').textContent=(fmt.value?legal.length+' legal entries · '+(g.hero?'Your hero in this format — '+flag(Decks.asHero(g.hero))+' · ':''):'Choose a format to check eligibility. ')+ 'Snapshot 24 Dec 2026. Check event updates before playing.'+(Date.now()>=Date.UTC(2027,1,5)?' Season changed. This snapshot is out of date.':'')
     update()
   }
   const update=()=>{
     const id=$('#opponentPick').value
     $('#eligibility').textContent=id&&fmt.value?label(id)+' — '+Matchup.status(id,fmt.value)+' · '+formats[fmt.value]:''
     if(!id){$('#gameplan').innerHTML=msg('Select a hero to plan this matchup. Your recorded opponent stays unchanged.');return}
     const p=Matchup.build({...g,format:fmt.value||'unchecked'},id)
     const games=data.filter(x=>g.deck&&x.deck===g.deck&&x.hero===g.hero&&Decks.asHero(x.opp)===id&&x.key!==g.key&&['Win','Loss','Draw'].includes(x.result))
     $('#gameplan').innerHTML='<div class="bits">'+pill(p.level,'soft')+pill(id===auto?'Detected opponent':'Preview')+
       (games.length?pill(games.filter(x=>x.result==='Win').length+' wins in '+games.length+' other saved games with this deck'):'')+'</div>'+
       '<section class="styleGuide"><label>Likely style · '+esc(p.archetype)+'<select id="stylePick">'+Object.keys(Matchup.styles).map(k=>'<option'+(k===p.archetype?' selected':'')+'>'+k+'</option>').join('')+'</select></label>'+
       '<small>Estimate only. Switch styles to compare counters. This changes the tips below for this preview only.</small><div id="styleAdvice" aria-live="polite"></div></section>'+
       '<div class="scoutGrid"><article><h3>Their game plan</h3><p>'+esc(p.plan)+'</p></article><article><h3>Your approach</h3><p>'+esc(p.reply)+'</p></article></div>'+
       p.notes.map(t=>'<p class="ownNote">'+esc(t)+'</p>').join('')+
       '<h3>Sideboard priority · '+esc(p.board)+'</h3><p>'+esc(p.trim)+'</p>'+
       (p.picks.length?'<div class="scoutGrid">'+p.picks.map(pick).join('')+'</div>':msg(g.roster?.inventory?.length?'No clear upgrade from the available inventory. Keep your core plan.':'Inventory unavailable or empty. Add an export with an Inventory section for named swaps.'))+
       '<p class="tiny">Typical strategy only. Check the revealed gear and adapt to the actual build. '+(p.fmt?'Format checks use bundled data. ':'No format filter available. ')+'Verify eligibility, deck size and copy limits. No swaps are applied.</p>'
     const select=$('#stylePick')
     select.onchange=()=>{
       const [meaning,signal,counter]=Matchup.styles[select.value]
       $('#styleAdvice').innerHTML='<p><b>'+esc(select.value)+'</b> · '+esc(meaning)+'</p><p><b>Watch for</b> · '+esc(signal)+'</p><p><b>How to disrupt</b> · '+esc(counter)+'</p>'
     }
     select.onchange()
   }
   $('#opponentPick').onchange=update
   fmt.onchange=()=>refresh(pickHero.value)
   all.onchange=()=>refresh(pickHero.value)
   refresh(auto)
 }
     const pick=x=>'<div class="swapLine"><div class="eyebrow">'+esc(x.gear?x.zone:'Inventory · '+x.qty+' available')+'</div><b>'+esc((x.gear?'Try ':'Try 1 × ')+name(x.id,true))+'</b>'+
       (x.out?'<div class="swapOut">'+esc((x.gear?'Compare with ':'Possible cut · 1 × ')+name(x.out,true))+'</div>':'')+'<p>'+esc(x.why)+'</p>'+Gallery.reference(x.id)+Gallery.reference(x.out,true)+'</div>'
 globalThis.Scout={panel,show,pick}
})()
