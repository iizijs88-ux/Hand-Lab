// Compare equipment choices before all three hand searches. Each variant
// owns its remaining hand, resources, arsenal, and surviving equipment.
(() => {
 const {defenseOptions,crown,noReaction,tags}=GearRules
 const {name}=Cards
 const remove=(a,i)=>a.filter((_,k)=>k!==i)
 // Charge for losing the whole piece separately from losing one defense.
 function investment(p){
   const traits=tags(p.id)
   const loss=p.broken&&!p.quell&&traits.includes('Blade Break')?
     (traits.includes('Resource')?1.35:.35):0
   return p.wear*.13+p.reserve+loss+(p.id===crown?.25:0)+(p.id==='carrion_husk'?.65:0)
 }
 const threads=l=>l.equipment.includes('dead_threads')
 function variants(b,get,inc){
   const pool=b.gear.map((slot,i)=>{
     const opts=defenseOptions(slot,get(slot.id),b).map(piece=>({...piece,i}))
     const quell=tags(slot.id).find(t=>/^Quell [1-9]$/.test(t))
     if(quell&&!slot.broken&&!slot.onChain&&slot.face!=='DOWN'&&!b.attack?.unpreventable){
       const n=Number(quell.slice(6))
       opts.push({id:slot.id,name:name(slot.id),i,quell:true,n,cost:n,wear:1,broken:true,reserve:0})
     }
     return opts
   }).filter(a=>a.length)
   pool.sort((a,b)=>Number(b[0].id===crown)-Number(a[0].id===crown))
   const list=[],seen=new Set(),cap=96
   const pay=(hand,r,cost,pitches,fn)=>{
     if(list.length>=cap)return
     if(cost<=r){fn(hand,r-cost,pitches);return}
     const used=new Set()
     for(let i=0;i<hand.length;i++){
       const c=get(hand[i])
       if(used.has(c.key)||!c.known||c.pitch<1||c.pitch>3||c.flags.includes('chi')||c.key.includes('inner_chi'))continue
       used.add(c.key)
       pay(remove(hand,i),r+c.pitch,cost,pitches.concat({t:'Pitch '+name(c.key,true),d:'+'+c.pitch+' for equipment',amount:c.pitch}),fn)
     }
   }
   function walk(i,pieces,value,cost,target){
     if(list.length>=cap)return
     if(pieces.length===target){
       const ars=b.ars.slice(),up=(b.up||[]).slice()
       for(const {faceUp} of pieces)if(faceUp){
          if(!up.includes(faceUp)||!ars.includes(faceUp))return
          up.splice(up.indexOf(faceUp),1);ars.splice(ars.indexOf(faceUp),1)
       }
       pay(b.hand,b.r||0,cost,[],(hand,r,pitches)=>{
         if(list.length>=cap)return
         const key=pieces.map(p=>p.i+'@'+p.n).join('/')+'|'+hand.slice().sort().join(',')+'|'+r
         if(seen.has(key))return
         seen.add(key)
         const gear=b.gear.filter((_,j)=>!pieces.some(p=>p.broken&&p.i===j))
         const has=id=>pieces.some(p=>p.id===id)
         list.push({pieces,value,hand,r,pitches,gear,ars,usesCrown:has(crown),horizon:has('new_horizon'),
             unity:pieces.filter(p=>p.unity).length,husk:has('carrion_husk')})
       })
       return
     }
     if(value>=inc)return
     for(let j=i;j<Math.min(pool.length,7);j++)for(const p of pool[j])walk(j+1,pieces.concat(p),value+p.n,cost+p.cost,target)
   }
   // Price single pieces first to retain the option to save other armor.
   for(let size=0;size<=Math.min(pool.length,7);size++)walk(0,[],0,0,size)
   return {list,limited:pool.length>7||list.length>=cap}
 }
 function exchange(line,b,threat){
   const fromArs=threat&&b.ars.length?b.ars[0]:null
   // Only exchange a known card the line has not used for a block, payment
   // or return attack. A replacement draw never funds the projected attack.
   const i=fromArs?-1:line.left.findIndex(x=>x.ars&&b.ars.includes(x.id)&&
       (!Arsenal.pick({...b,hand:[x.id],ars:[],auras:[],arsUnknown:false}).id||Cards.printed(x.id).pitch===3&&Cards.printed(x.id).kind!=='DR'))
   const j=i>=0?i:line.left.findIndex(x=>!x.ars&&b.hand.includes(x.id)&&line.left.filter(y=>!y.ars&&y.id===x.id).length>1)
   const card=fromArs?{id:fromArs,ars:true}:line.left[j]
   if(!card)return {text:'Skip the optional swap to keep this line. You may instead bottom a hand or arsenal card and draw one.'}
   if(!fromArs)line.left=remove(line.left,j)
   return {card,text:'Bottom '+name(card.id,true)+' from '+(card.ars?'arsenal':'hand')+' and draw 1. '+
      (fromArs?'It would otherwise be destroyed. ':'')+'Recheck after the draw.'}
 }
 function compare(arg,core){
   const b=arg.b,attack=b.attack||{},inc=+arg.incoming,dict=new Map((arg.facts||[]).map(c=>[c.id,c]))
   const get=id=>Cards.printed(id,dict)
   if(attack.restricted)return {reason:'Special blocking requirements apply. Check the required defenders in Talishar.'}
   const cnc=attack.id==='command_and_conquer_red'
   const dangerous=cnc||get(attack.id).flags.includes('hit')
   if(b.locked){
     // No hidden hand or arsenal assumptions. Compare only physical armor
     // available with current floating resources, with no projected attack.
     const safeBoard={...b,hand:[],ars:[],up:[],gear:b.gear.filter(s=>!tags(s.id).some(t=>t.startsWith('Quell ')))}
     const lines=variants(safeBoard,get,inc).list.map(v=>({block:Math.min(inc,v.value),atk:0,heal:0,left:[],r:v.r,
       expense:v.pieces.reduce((n,p)=>n+investment(p),0),equipment:v.pieces.map(p=>p.id),steps:v.pieces.map(p=>({t:'Defend · '+p.name,d:p.n+' defense · '+p.note}))}))
     lines.sort((a,b)=>b.block-a.block||a.expense-b.expense||a.steps.length-b.steps.length)
     const picked=lines.slice(0,4)
     for(const other of [lines.find(l=>!threads(l)),lines.find(l=>l.equipment.includes(crown)),lines.find(l=>!l.equipment.length)])if(other&&!picked.includes(other))picked.push(other)
     return {lines:picked,uncertain:true,armorOnly:true,notes:['Frozen or unreadable cards. Comparing available physical armor only. No hand, exchange or return attack was estimated.']}
   }
   const prep=variants(b,get,inc)
   let limited=prep.limited,reference,problem
   const complete=[],memo=new Map()
   // Talishar includes ward in its displayed prevention. Enigma's own aura
   // search consumes these wards. Do not count the same shield a second time.
   const ward=b.gear.filter(s=>!s.broken&&s.face!=='DOWN').reduce((n,s)=>n+Number(tags(s.id).find(x=>/^Ward \d+$/.test(x))?.slice(5)||0),0)
   const enigma=Cards.group(arg.hero)==='E'&&b.gear.some(s=>s.id==='cosmo_scroll_of_ancestral_tapestry'&&!s.off)&&
     b.hand.concat(b.ars).every(id=>Cards.get(id).group==='E')&&b.ars.length<=1
   const auraWard=enigma?b.auras.reduce((n,a)=>n+({spectral_shield:1,waning_vengeance_red:3,waxing_specter_red:3}[a.id]||0),0):0
   const prevention=attack.unpreventable?0:Math.min(inc,Math.max(ward,(attack.prevention||0)-auraWard))
   for(const v of prep.list){
    const threat=!!(v.ars.length&&(cnc||v.horizon))
    for(const lose of threat&&!v.horizon?[false,true]:[threat]){
     const state={...b,gear:v.gear,hand:v.hand,r:v.r,ars:lose?[]:v.ars,ap:1}
     if(v.husk){
       state.ban=b.ban.concat('carrion_husk')
       if(b.debt!=null)state.debt=b.debt+1
     }
     const preBlock=Math.min(inc,v.value+prevention)
     const key=JSON.stringify([v.hand,v.ars,v.r,v.gear.map(s=>s.id),preBlock,v.unity,lose,v.husk])
     if(!memo.has(key))memo.set(key,core({...arg,b:state,preBlock,unity:v.unity}))
     const result=memo.get(key)
     if(!reference)reference=result
     if(!result.lines){problem=result;continue}
     limited||=result.limited
     for(const original of result.lines){
       const l={...original,steps:original.steps.slice(),left:original.left.slice()}
       const hit=l.block<inc
       if(threat&&!v.horizon&&hit!==lose)continue
       const swap=v.usesCrown?exchange(l,{...b,ars:v.ars},lose):null
       const stopped=l.block,save=stopped+b.hp>inc,first=attack.first
       const spent=v.pieces.reduce((n,p)=>n+investment(p),0)
       // Excess Battleworn defense persists except for its single counter.
       const retained=v.pieces.reduce((n,p)=>n+(tags(p.id).includes('Battleworn')?Math.max(0,p.n-1):0),0)
       const waste=Math.max(0,v.value+prevention-inc-retained)
       const loss=lose?Math.max(0,v.ars.length-Number(!!swap?.card)):0
       const armor=v.pieces.filter(p=>!p.quell).map(p=>({t:'Defend · '+p.name,d:(p.n+Number(p.unity&&l.declared>0))+' defense'+
           (p.unity&&l.declared?' · Unity active':'')+(p.note?' · '+p.note:'')}))
       // Declare all normal blocks together. Then resolve defense triggers,
       // reactions and prevention before the projected return turn.
       const declared=l.steps.splice(0,l.declared||0)
       const setup=armor.concat(declared)
       let floating=b.r||0,pi=0
       for(const p of v.pieces.filter(p=>p.cost).sort((a,b)=>Number(!!a.quell)-Number(!!b.quell))){
         setup.push(p.quell?{t:'Quell · '+p.name,d:'Pay '+p.cost+' at the damage step · prevent '+p.n+' · destroyed at the beginning of the end phase'}:
           {t:'Resolve '+p.name,d:'Pay '+p.cost+' for the defense ability'})
         while(floating<p.cost&&pi<v.pitches.length){
           const pitch=v.pitches[pi++]
           floating+=pitch.amount
           setup.push(pitch)
         }
         floating-=p.cost
       }
       if(swap)setup.push({t:'Crown of Providence · optional',d:swap.text})
       if(prevention&&v.value<inc)setup.push({t:'Available prevention',d:'Up to '+prevention+' · resolve after blocks and reactions. Check the order of prevention effects.'})
       if(loss)setup.push({t:'Arsenal at risk',d:loss+' card'+(loss===1?'':'s')+' excluded from your return after '+(v.horizon?'New Horizon breaks.':'Command and Conquer hits.')})
       l.steps=setup.concat(l.steps)
       l.equipment=v.pieces.map(p=>p.id)
       l.cycle=swap?.card
       l.lost=loss
       const value=stopped+(first?0:l.atk+(l.arcane||0))+(l.heal||0)
       const endDebt=l.endDebt??Life.reserve(state,arg.hero,true,get)
       const net=b.hp+stopped-inc-endDebt
       // Never let a large return outrank survival, even before truncating.
       const score=(save&&net>0?1e12:save?1e10:0)+(net<=0?net*1e6:0)+value+(dangerous&&!hit?1.5:0)-loss*3.2-spent*(first?3:1)-waste*.7+
         (swap?.card?0.35:0)+stopped*.02+(first?0:l.left.length*.09)+(l.ward||0)*.05
       complete.push({l,score})
     }
    }
   }
   if(!complete.length)return problem||{reason:'No supported defense line for these conditions.'}
   const unique=new Set()
   const sorted=complete.sort((x,y)=>y.score-x.score).map(x=>x.l).filter(l=>{
      const key=[l.equipment.join(),l.block,l.atk,l.arcane,l.heal,l.endDebt,l.left.map(c=>c.id+c.ars).join(),l.lost].join('|')
      if(unique.has(key))return false
      unique.add(key);return true
   })
   const picked=new Set([sorted[0]])
   for(const test of [l=>!threads(l),l=>l.equipment.includes(crown),l=>!l.equipment.length,l=>l.block===inc,l=>l.equipment.length]){
      const other=sorted.find(test)
      if(other)picked.add(other)
   }
   for(const l of sorted)if(picked.size<6)picked.add(l)
   const lines=sorted.filter(l=>picked.has(l))
   const notes=[]
   if(noReaction(b))notes.push('Defense reaction cards are unavailable on this link.'+(cnc?' A hit destroys the arsenal.':''))
   if(b.ars.length&&b.gear.some(s=>s.id==='crown_of_seeds'&&Equipment.faced(s)))notes.push('With a face-down arsenal and a resource, check Crown of Seeds before damage. Its draw and prevention are outside this comparison.')
   if(attack.partial)notes.push('Only the remaining damage is ranked. Check effects from earlier defenders before adding cards.')
   if(attack.dominate)notes.push('Dominate · at most one defending card from hand.')
   if(attack.overpower)notes.push('Overpower · at most one action card can defend.')
   if(attack.first)notes.push('Both players refill on turn zero. Return attacks use only visible cards and do not affect this ranking.')
   if(attack.unpreventable)notes.push('Damage prevention is disabled. Normal defense still counts.')
   if(lines.some(l=>l.equipment.includes(crown)))notes.push('Crown breaks at chain close. Its optional draw is unknown and receives no attack value.')
   if(prep.list.length>1)notes.push('Survival takes priority. Similar blocks favor Battleworn over destroying Blade Break equipment. Check triggered abilities before committing.')
   if(prevention)notes.push('Includes current prevention. Timing and other choices can change how much is used.')
   if(limited)notes.push('Search limit reached. Other combinations may exist.')
   return {...reference,reason:undefined,uncertain:true,lines,limited,notes:notes.concat(reference.notes||[])}
 }
 globalThis.Defend={compare}
})()
