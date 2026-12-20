// Merge the actual lobby list and the player's accepted sideboard submissions.
// Keep the actual game list separate from imported builds.
(() => {
 const tally=ids=>{
   const counts=new Map
   for(const id of ids||[])counts.set(id,(counts.get(id)||0)+1)
   return Array.from(counts,([cardId,numCopies])=>({cardId,numCopies})).sort((a,b)=>a.cardId.localeCompare(b.cardId))
 }
 function rows(g){
   const final=g?.cards?.filter(c=>c.numCopies>0)
   return final?.length?final:g?.roster?.cards||[]
 }
 function source(g){
   if(g?.cards?.some(c=>c.numCopies>0))return 'Result list'
   switch(g?.roster?.stage){
    case 'submitted':return 'Sideboard confirmed'
    case 'lobby':case 'equipment':return 'Lobby list'
    case 'saved':return 'Saved list'
    case 'previous':return 'Previous match'
    default:return g?.csv?'CSV summary':'Waiting for list'
   }
 }
 const count=rows=>rows.reduce((s,c)=>s+(c.numCopies||0),0)
 function delta(from,to){
   if(!from?.length||!to?.length)return []
   const before=new Map(from.map(c=>[c.cardId,c.numCopies])),after=new Map(to.map(c=>[c.cardId,c.numCopies]))
   return [...new Set([...before.keys(),...after.keys()])].map(cardId=>({cardId,diff:(after.get(cardId)||0)-(before.get(cardId)||0)})).filter(c=>c.diff)
 }
 function combine(prev,d,link=''){
   if(!prev||prev.hero!==d.hero||['saved','previous'].includes(prev.stage)||(prev.link&&link&&prev.link!==link))prev={}
   const cards=tally(d.cards)
   const keep=prev.stage==='submitted' && d.stage!=='submitted'
   const useNew=cards.length&&!keep
   const facts=new Map((prev.facts||[]).map(c=>[c.id,c]))
   for(const f of d.facts)facts.set(f.id,f)
   const available=new Set([d.hero,...d.cards,...d.inventory,...d.gear,...(prev.base||[]).map(x=>x.cardId)])
   return {hero:d.hero,link:link||prev.link||'',format:d.format||prev.format||'',
     stage:keep?prev.stage:d.stage,
     base:prev.base?.length?prev.base:d.stage==='lobby'?cards:[],
     cards:useNew?cards:prev.cards||[],gear:keep?prev.gear:tally(d.gear),
     inventory:keep?prev.inventory:tally(d.inventory),
     facts:[...facts.values()].filter(c=>available.has(c.id)||keep).slice(0,200)}
 }
 const same=(a,b)=>!!a&&a.game===b.game&&a.seat===b.seat
 function join(g,packet){
   if(!same(g,packet)||Date.now()-packet.time>7200000)return false
   if(g.deck&&packet.link&&g.deck!==packet.link)return false
   if(packet.list&&g.hero&&packet.list.hero!==g.hero)return false
   if(!g.opp&&packet.opp)g.opp=packet.opp
   if(!g.deck&&packet.link)g.deck=packet.link
   if(packet.list){
     g.roster=packet.list;g.hero=g.hero||packet.list.hero
     g.format=g.format||packet.list.format;g.roster.link=g.deck||packet.link||''
   }
   return true
 }
 function fallback(g,history){
   if(g.roster?.cards?.length||!g.deck||!g.hero)return
   const prev=history.find(r=>r.key!==g.key && !r.manual && r.deck===g.deck && r.hero===g.hero &&
    !r.csv && (r.cards?.some(c=>c.numCopies>0)||r.roster?.stage==='submitted'))
   if(!prev)return
   g.roster={stage:'previous',hero:g.hero,link:g.deck,base:[],gear:[],inventory:[],
    facts:prev.roster?.facts||[],cards:rows(prev).map(({cardId,numCopies})=>({cardId,numCopies}))}
 }
 globalThis.Roster={tally,combine,same,join,fallback,rows,delta,count,source}
})()
