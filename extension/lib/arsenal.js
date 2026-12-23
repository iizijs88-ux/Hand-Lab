// Rank known, playable cards only. Never count an unknown redraw as an attack.
(() => {
 const key=c=>c.key.replace(/_(red|yellow|blue)$/,'')
 const eligible=new Set(['A','AA','DR','AR','I'])
 function value(c,b) {
   const id=key(c), has=t=>c.flags.includes(t)
   if(!eligible.has(c.kind)||has('chi')||id.includes('inner_chi')||GearBook.handOnly.includes(c.key))return null
   const cheap=c.price>=0&&c.price<=1
   const benefits=[]
   let score=20+(c.pitch===1?10:c.pitch===2?4:-6)+(cheap?6:0)
   if(has('arrow')||has('trap')){score+=40;benefits.push('It needs the arsenal for its normal play.')}
   if(c.kind==='DR'){
     score+=15+Math.max(0,c.def)*2+(b.hp<=8?6:0)
     if(['unmovable','springboard_somersault'].includes(id))score+=9
     benefits.push('You can play this defense reaction from arsenal on a later attack.')
   }else if(c.kind==='AA'){
     score+=Math.max(0,c.power)-Math.max(0,c.price)+(has('hit')?5:0)+(has('go')?3:0)
     benefits.push(has('hit')?'Save its on-hit threat for a fresh hand.':cheap?'It is a low-cost attack for your next turn.':'Save this attack for a fresh hand.')
   }else if(c.kind==='AR')benefits.push('Save this reaction for a matching attack.')
   else if(c.sub.includes('Ally')){score+=5;benefits.push('Save this ally for setup. It has no ordinary block value.')}
   else benefits.push(cheap?'It gives you a low-cost play after you refill.':'You can play it later with a fresh hand.')
   if(has('check')||c.price<0){score-=7;benefits.push('Check its play condition first.')}
   if(c.pitch===3)benefits.push('You give up its blue pitch while it is there.')
   else if(c.kind!=='DR'&&c.def>0)benefits.push('It cannot pitch or make a normal block there.')
   return {id:c.key,score,why:benefits.join(' ')}
 }
 function pick(b,facts=[],now=false){
   const full=b.ars.length,limit=b.gear.some(s=>s.id==='new_horizon'&&!s.broken&&s.face!=='DOWN')&&b.up?.some(id=>b.ars.includes(id))?2:1
   if(!b.hand.length)return {reason:'No cards left in hand.'}
   if(b.arsUnknown)return {reason:'The arsenal could not be read. Check the slot in Talishar.'}
   if(!now&&b.auras?.some(s=>s.id==='inertia'))return {reason:'Resolve Inertia before planning an arsenal card.'}
   const offered=now&&Array.isArray(b.arsOptions)?b.arsOptions:null
   if(full>=limit&&!(offered?.length&&full===1&&b.gear.some(s=>s.id==='new_horizon'&&!s.broken)))return {reason:'Arsenal occupied. Keep the remaining cards in hand.'}
   const dict=new Map(facts.map(c=>[c.id,c]))
   // The general ally setup bonus does not apply to Restless Zombies.
   const restless=id=>id.startsWith('restless_')&&Cards.printed(id).sub.includes('Ally')
   const allowed=id=>!offered||offered.includes(id)
   const hold=b.hand.some(id=>allowed(id)&&restless(id))
   const choices=[...new Set(b.hand)].filter(id=>allowed(id)&&!restless(id)).map(id=>value(Cards.printed(id,dict),b)).filter(Boolean).sort((a,b)=>b.score-a.score)
   if(hold&&!choices.length)return {reason:'Leave arsenal open. Keep Restless allies in hand for discard effects. Playing one from arsenal costs an action point and does not give it an immediate attack.'}
   if(hold)choices[0].why+=' Keep the Restless ally available for a discard.'
   if(!choices.length)return {reason:offered&&!offered.length?'Talishar is offering no arsenal card.':'Keep in hand. No playable arsenal candidate was identified.'}
   return {...choices[0],others:choices.slice(1).map(c=>c.id)}
 }
 function plan(line,b,facts){
   const hand=line.left.filter(x=>!x.ars).map(x=>x.id),ars=line.left.filter(x=>x.ars).map(x=>x.id)
   const rec=pick({...b,hand,ars},facts)
   const keep=hand.slice()
   if(rec.id)keep.splice(keep.indexOf(rec.id),1)
   return {...line,arsenal:rec,keep,stored:ars}
 }
 globalThis.Arsenal={pick,plan}
})()
