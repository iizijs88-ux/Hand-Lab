// Two separate checkpoints. Never borrow return-turn healing or an unknown
// draw to survive a hit. Current-turn protection expires before our next turn.
(()=>{
 const getFor=facts=>{
   const map=new Map((facts||[]).map(c=>[c.id,c]))
   return id=>Cards.printed(id,map)
 }
 function reserve(b,hero,defending,get=Cards.printed){
   const risk=Equipment.blood(b,get,hero)
   if(risk.replace||risk.redeemed||!defending&&risk.immune)return 0
   return risk.count
 }
 function forecast(b,hero,inc=0,facts,defending=inc>0){
   const get=getFor(facts),risk=Equipment.blood(b,get,hero)
   const debt=reserve(b,hero,defending,get)
   const direct=Math.max(0,inc-b.hp+1)
   const husk=defending&&!risk.replace&&!risk.redeemed&&b.gear.some(c=>c.id==='carrion_husk'&&!c.broken&&c.face!=='DOWN')
   let required=Math.max(direct,inc+debt-b.hp+1)
   if(husk&&b.hp-inc+required<=13)required=Math.max(required,inc+debt+2-b.hp)
   return {hp:b.hp,inc,direct,required,debt,husk,unknown:risk.unknown,levia:risk.levia,
     immune:!defending&&risk.immune,replace:risk.replace,redeemed:risk.redeemed}
 }
 function filter(arg,r){
   if(!arg.b)return r
   const {b,hero,facts}=arg,inc=Number(arg.incoming)||0,base=forecast(b,hero,inc,facts)
   const out={...r,life:base}
   if(!(b.hp>0))return {...out,lines:[],reason:'No positive life total received. Check Talishar before continuing.',uncertain:true}
   if(!r.lines?.length)return out
   const lines=r.lines.map(l=>{
     const remaining=b.hp-Math.max(0,inc-l.block)
     const spentHusk=l.equipment?.includes('carrion_husk')
     const reserve=base.debt+Number(!!base.husk&&(spentHusk||remaining<=13))
     // An opponent may still react or extend the chain. Do not rely on a
     // proposed future turn to cancel known debt during a block decision.
     const debt=inc?Math.max(reserve,l.endDebt??0):(l.endDebt??reserve)
     const after=remaining-debt
     return {...l,endDebt:debt,remaining,after,status:remaining<=0?'impact':after<=0?'debt':'clear'}
   })
   const safe=lines.filter(l=>l.status==='clear')
   if(safe.length){
     // Only compare long-term value after immediate and end-step survival.
     if(inc&&b.gear?.some(s=>s.id==='dead_threads'&&!s.broken)){
       const keep=safe.filter(l=>!l.equipment?.includes('dead_threads'))
       if(keep.length!==safe.length){
         out.notes=[keep.length?'Keep Dead Threads for future resources when an ally enters your graveyard.':
           'Emergency block with Dead Threads. No other evaluated line survived the projected damage and end-step life loss.',...(out.notes||[])]
         if(keep.length)safe.splice(0,safe.length,...keep)
       }
     }
     out.lines=safe
     out.excluded=lines.length-safe.length
     return out
   }
   // Unsafe lines are never shown as recommendations. Show a shortfall
   // and the best known mitigation separately from any return attack.
   const alive=lines.filter(l=>l.remaining>0)
   const best=(alive.length?alive:lines).sort((a,b)=>alive.length?b.after-a.after||b.block-a.block:b.block-a.block)[0]
   out.lines=[]
   out.shortfall={...best,missing:Math.max(1,1-(alive.length?best.after:best.remaining))}
   out.reason=alive.length?'Blood Debt could still end the game. No line found that clears both checks.':
     'No surviving block found. The shown attack can take you to zero.'
   out.uncertain=true
   return out
 }
 globalThis.Life={reserve,forecast,filter}
})()
