;(()=>{
 const label=id=>Cards.printed(id).name
 const ids=Object.keys(PrintBook.hero).sort((a,b)=>label(a).localeCompare(label(b)))
 function panel(g,live=false){
   const id=Decks.asHero(g.opp)
   const p=id&&Matchup.profile(id)
   return '<div class="scout '+(live?'brief':'')+'"><div><b>'+esc(id?'Against '+label(id):'Prepare a matchup')+'</b>'+
     (live?'':'<p>'+esc(p?p.reply:'Choose the opposing hero to preview their plan and compare sideboard options.')+'</p>')+
     '</div>'+btn('matchup',icon('book')+' Matchup guide','small')+'</div>'
 }
 function show(g){
   if(!g)return
   const auto=Decks.asHero(g.opp)
   modal('Matchup guide','<p>'+esc(g.hero?label(g.hero):'Your deck')+' · '+esc(g.format||g.roster?.format||'Format unknown')+'</p>'+
    '<label>Opposing hero<select id="opponentPick"><option value="">Select a hero…</option>'+ids.map(k=>'<option value="'+esc(k)+'" '+(k===auto?'selected':'')+'>'+esc(label(k))+'</option>').join('')+'</select></label><div id="gameplan"></div>','matchGuide')
   const update=()=>{
     const id=$('#opponentPick').value
     if(!id){$('#gameplan').innerHTML=msg('Select a hero to plan this matchup. Your recorded opponent stays unchanged.');return}
     const p=Matchup.build(g,id)
     const games=data.filter(x=>g.deck&&x.deck===g.deck&&x.hero===g.hero&&Decks.asHero(x.opp)===id&&x.key!==g.key&&['Win','Loss','Draw'].includes(x.result))
     $('#gameplan').innerHTML='<div class="bits">'+pill(p.level,'soft')+pill(id===auto?'Detected opponent':'Preview')+
       (games.length?pill(games.filter(x=>x.result==='Win').length+' wins in '+games.length+' other saved games with this deck'):'')+'</div>'+
       '<div class="scoutGrid"><article><h3>Their game plan</h3><p>'+esc(p.plan)+'</p></article><article><h3>Your approach</h3><p>'+esc(p.reply)+'</p></article></div>'+
       p.notes.map(t=>'<p class="ownNote">'+esc(t)+'</p>').join('')+
       '<h3>Sideboard priority · '+esc(p.board)+'</h3><p>'+esc(p.trim)+'</p>'+
       (p.picks.length?'<div class="scoutGrid">'+p.picks.map(pick).join('')+'</div>':msg(g.roster?.inventory?.length?'No clear upgrade from the available inventory. Keep your core plan.':'Inventory unavailable or empty. Add an export with an Inventory section for named swaps.'))+
       '<p class="tiny">Typical strategy only. Check the revealed gear and adapt to the actual build. '+(p.fmt?'Format checks use bundled data. ':'No format filter available. ')+'Verify eligibility, deck size and copy limits. No swaps are applied.</p>'
   }
   $('#opponentPick').onchange=update
   update()
 }
     const pick=x=>'<div class="swapLine"><div class="eyebrow">'+esc(x.gear?x.zone:'Inventory · '+x.qty+' available')+'</div><b>'+esc((x.gear?'Try ':'Try 1 × ')+name(x.id,true))+'</b>'+
       (x.out?'<div class="swapOut">'+esc((x.gear?'Compare with ':'Possible cut · 1 × ')+name(x.out,true))+'</div>':'')+'<p>'+esc(x.why)+'</p>'+Gallery.reference(x.id)+Gallery.reference(x.out,true)+'</div>'
 globalThis.Scout={panel,show,pick}
})()
