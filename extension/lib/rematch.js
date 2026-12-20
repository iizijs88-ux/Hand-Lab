;(()=>{
 function known(d){
   return new Set(['cards','base','gear','inventory'].flatMap(k=>(d?.[k]||[]).map(x=>x.cardId||x)))
 }
 function ideas(g,d,r=Tuning.suggest(g)){
   const seen=new Set([...known(d),...known(g.roster)])
   if(!r.format||[g.hero,g.opp].includes('yorick_weaver_of_tales'))return []
   const slots=new Set()
   const list=r.ranked.filter(x=>!x.local&&!seen.has(x.id))
   return [false,true].flatMap(armor=>list.filter(x=>x.armor===armor&&(!armor||!slots.has(x.body)&&slots.add(x.body))).slice(0,2))
 }
 function focus(g){
   const turns=g.turns||[]
   const threats=turns.flatMap(t=>(t.incoming||[]).map(a=>({n:t.n,...a})))
   const cnc=threats.find(a=>a.id==='command_and_conquer_red')
   if(cnc)return {n:cnc.n,text:'Command and Conquer threatened arsenal. Count hand and equipment blocks before passing defense. Defense reactions cannot be played on this link.'}
   const heavy=turns.filter(t=>t.metric?.damageTaken>0).sort((a,b)=>b.metric.damageTaken-a.metric.damageTaken)[0]
   if(heavy)return {n:heavy.n,text:'You took '+heavy.metric.damageTaken+' damage this turn. Replay it with the proposed swap and compare life saved with damage lost on your return turn.'}
   const a=threats.filter(x=>x.power>0).sort((a,b)=>b.power-a.power)[0]
   if(a)return {n:a.n,text:'Compare your original defense against '+(a.id?Cards.name(a.id):'the attack')+' at '+a.power+' power with one equipment block. Which return hand survives?'}
 }
 function trends(d,logs){
   const mask=Tuning.mask(d.format)
   const games=logs.filter(g=>d.deck&&d.deck===g.deck&&d.hero&&d.hero===g.hero&&mask&&mask===Tuning.mask(g.format||g.roster?.format)&&['Win','Loss','Draw'].includes(g.result)).sort((a,b)=>b.end-a.end).slice(0,12)
   const map=new Map()
   for(const g of games)for(const x of ideas(g,d)){
     if(!map.has(x.id))map.set(x.id,{...x,games:[]})
     map.get(x.id).games.push(g)
   }
   const all=[...map.values()].filter(x=>x.games.length>=2).sort((a,b)=>b.games.length-a.games.length||b.score-a.score)
   return {total:games.length,items:[false,true].flatMap(a=>all.filter(x=>x.armor===a).slice(0,2))}
 }
 globalThis.Rematch={ideas,focus,trends}
})()
