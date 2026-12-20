// Route to specialized solvers when supported and the general evaluator otherwise.
(() => {
 const {slug,get,name,num,group}=Cards
 function evaluate(arg){
   const {hero,deck,cards=[],b,actions=[],incoming=0,mode='power',pop=false,hit=false}=arg
   const G=group(hero)
   if(!b)return {reason:'No opening hand was captured.'}
   if(b.locked)return {reason:'A hand or arsenal card is frozen or unavailable. No line ranked.'}
   const lookup=id=>get(id).group===G?get(id).k:0
   const unknown=[...b.hand,...b.ars].filter(id=>!lookup(id))
   if(!G||unknown.length||b.hand.length+b.ars.length>7||b.ars.length>1)return General.search(arg)
   const h=[...b.hand.map(lookup),...b.ars.map(x=>-lookup(x))]
   if(h.length>7 || b.ars.length>1 || b.auras.length>12 || b.allies.length>8 || b.gy.length>85)
     return General.search(arg)
   if(G==='M' && h.some(i=>!Tables.M[Math.abs(i)]))return General.search(arg)
   const gear=id=>b.gear.find(c=>slug(c.id)===id&&!c.off)
   const notes=[],missing=[]
   const seen=(id,k)=>actions.some(x=>x.kind===k&&slug(x.id)===id)
   const atk=actions.filter(x=>x.kind==='Attack')
   const inc=Math.max(0,Number(incoming)||0)
   const tunic=gear('fyendals_spring_tunic')
   const rules={tunic:!!(tunic?.usable&&tunic.energy>=3&&!inc),board:b,card:i=>Cards.printed(num(G,i).key),preBlock:arg.preBlock||0,unity:arg.unity||0,unpreventable:b.attack?.unpreventable}
   let r
   if(G==='M'){
     const zombie=i=>i&&Tables.M[i]&&Malice.z(i)
     const a=b.allies.map(c=>zombie(lookup(c.id))?(c.off?-1:1)*lookup(c.id):0).filter(Boolean)
     const g=b.gy.map(lookup).filter(zombie), ban=b.ban.map(lookup).filter(zombie)
     const gate=b.auras.filter(c=>slug(c.id)==='gate_to_iarathael'&&!c.off).length
     const used=[...h.map(Math.abs),...b.gy.map(lookup),...b.ban.map(lookup),...b.pitch.map(lookup),...a.map(Math.abs)]
     const pool=cards.some(c=>c.numCopies>0)?cards.flatMap(c=>Array(Math.min(4,c.numCopies||0)).fill(lookup(c.cardId))).filter(i=>Tables.M[i]):
       []
     const effects={trigger:!!gear('dead_threads')?.usable}
     for(const id of b.effects){
       const c=get(id)
       const key=slug(id)
       if(c.name==='Commit to Corruption'){effects.buff=(effects.buff||0)+4-c.pitch;effects.commit=(effects.commit||0)+1}
       else if(c.name==='Shadowrealm Strength')effects.buff=(effects.buff||0)+4-c.pitch
       else if(c.name==='Skeletal Puppetry'){effects.zbuff=(effects.zbuff||0)+4-c.pitch;effects.zgo=true}
       else if(c.name==='Dig for Souls'){effects.zbuff=(effects.zbuff||0)+4;effects.dig=true}
       else if(c.name==='Bone Mass')effects.buff=(effects.buff||0)+1
       else if(c.name==='Trot Along')effects.trot=true
       else if(c.name==='Shadowrealm Swiftness')effects.swift=true
       else if(c.name==='Clambering Corpses')effects.horde=true
       else if(key==='undead_grasp'){effects.zbuff=(effects.zbuff||0)+3;effects.dig=true}
       else missing.push(name(id))
     }
     if(!inc&&gear('carrion_crown')?.usable&&h.some(i=>i>0&&zombie(i)))notes.push('Carrion Crown can discard a Zombie ally for a draw. Recheck Dead Threads and Malice afterward. The replacement is unknown.')
     if(a.length!==b.allies.length || b.allies.some(c=>c.bound||c.n))notes.push('Some ally counters, bindings or abilities are outside the search.')
     if(!gear('vox_necropolis'))notes.push('No ready Vox Necropolis detected. Zombie swings through Vox are excluded.')
     if(h.some(i=>Math.abs(i)===3321)) notes.push(pool.length?
       'Call to the Grave targets are estimates from '+(cards.length?(arg.listSource||'the detected list').toLowerCase():'your list')+' minus visible cards. Confirm the target is still in the deck.':
       'No verified list for Call to the Grave. Tutors are excluded.')
     if(h.some(i=>[5156,5273,5274,5275].includes(Math.abs(i))))notes.push('Setup and unknown top cards receive no attack value.')
     if(hit)notes.push('Hit scenario assumes your attacks hit a hero. Blocks can break this sequence.')
     r=Malice.solve({...rules,spring:!inc&&!!gear('blossom_of_spring')?.usable,h,used,deck:pool,a,g,gate,b:ban.filter(i=>i===5178).length,bz:ban.filter(i=>i!==5178),
         inc,r:inc?0:b.r,ready:!!(gear('malice_domina_of_the_dead')||gear('malice')),threads:!!gear('dead_threads'),
         vox:!!gear('vox_necropolis'),danse:!!gear('danse_macabre'),arm:gear('undead_grasp')?'grasp':gear('reach_beyond_the_grave')?'reach':gear('appalling_bearers')?'bearers':'',
         powerOnly:mode==='power'&&!inc,hit,pull:false,effects:inc?{}:effects,life:b.hp})
   }else{
     const aura=b.auras.map(c=>({...c,i:lookup(c.id)})).filter(c=>[15,16,37].includes(c.i))
     if(!gear('cosmo_scroll_of_ancestral_tapestry'))return General.search(arg)
     if(aura.length!==b.auras.length)notes.push('Other auras and their effects are outside the supported aura effects.')
     const used=atk.map(x=>lookup(x.id))
     const a=aura.map(c=>{
       const j=used.indexOf(c.i)
       if(j!==-1)used.splice(j,1)
       return {i:c.i,n:c.n||0,used:!!c.off||j!==-1}
     })
     const knownBlue=b.pitch.filter(id=>get(id).pitch===3).length
     const first=!seen('spectral_shield','Attack')
     const created=actions.some(x=>['spectral_manifestations_red','enigma'].includes(slug(x.id)) && x.kind==='Play')
     const playedBlue=actions.some(x=>x.kind!=='Pitch'&&get(x.id).pitch===3)
     const arms=gear('uphold_tradition')
     if(actions.length)notes.push('Shield discounts and blue plays are inferred from observed actions. Check once-per-turn uses and transcend.')
     if(b.effects.length)missing.push(...b.effects.map(id=>name(id)))
     r=Enigma.solveMist({...rules,h,a,inc,r:inc?0:b.r,blues:inc?0:knownBlue,blue:!inc&&playedBlue,trans:false,first:inc||first,created:!inc&&created,
       chi:!seen('enigma','Play'),spring:!!gear('blossom_of_spring'),arms:!!arms&&arms.face==='DOWN',
       shoes:!!gear('silent_stilettos'),pop,behind:b.hp<b.opp,oppGrave:b.oppGy,
       myGrave:b.gy.some(id=>get(id).type?.includes('Action')),small:false,aggressive:mode==='power'&&!inc,life:b.hp})
   }
   if(missing.length)notes.push('Unmodelled effects include '+missing.slice(0,3).join(', ')+'.')
   if(b.ap>1&&!inc)notes.push('Search assumes one action point. Extra actions may improve this line.')
   if(inc)notes.push('One attack only. Assumes it targets you and no more reactions. Return pressure uses the remaining cards and current board.')
   if(r.limited)notes.push('Search limit reached. More lines may exist.')
   const lines=r.lines.map(s=>({declared:s.declared||0,atk:s.atk,heal:s.heal||s.hp||0,block:Math.min(inc,s.block),steps:s.steps,
       left:s.h.map(i=>({id:num(G,i).key,ars:i<0})),r:s.r,gate:s.gate,ward:s.remaining}))
   return {lines,notes,limited:r.limited,uncertain:!!(missing.length||b.ap>1||notes.some(x=>/outside|targets are estimates/.test(x)))}
 }
 function run(arg){
   if(!arg.b)return evaluate(arg)
   if(arg.incoming>0)return Defend.compare(arg,evaluate)
   const result=evaluate(arg)
   if(result.lines){
     result.lines=result.lines.map(l=>Arsenal.plan(l,arg.b,arg.facts))
     const rank=l=>l.atk+(l.arcane||0)+(l.heal||0)
     // Resolve exact value ties by saving a playable card for the refill.
     const top=result.lines[0]
     const better=result.lines.find(l=>rank(l)===rank(top)&&l.atk===top.atk&&l.endDebt===top.endDebt&&l.left.length===top.left.length&&l.arsenal.id&&!top.arsenal.id&&!top.stored.length)
     if(better)result.lines.unshift(...result.lines.splice(result.lines.indexOf(better),1))
   }
   return result
 }
 globalThis.evaluateHand=arg=>Life.filter(arg,run(arg))
})()
