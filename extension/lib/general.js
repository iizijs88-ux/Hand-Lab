// Hero-independent search over printed attacks, payment, simple combat tricks,
// basic weapons, normal blocks and defense reactions. It is intentionally not
// a full rules engine. State contains no hidden zones or assumed future draws.
(() => {
 const {printed,colors}=Cards
 const fromGrave=new Set(['boneyard_marauder','dread_screamer','endless_maw','hungering_slaughterbeast',
   'writhing_beast_hulk','shadowrealm_horror','unworldly_bellow'])
 const fromBanish=new Set(['ghostly_visit','howl_from_beyond','deep_rooted_evil'])
 const lower=c=>c.key.replace(/_(red|yellow|blue)$/,'')
 const has=(c,t)=>c.flags.includes(t)
 const title=c=>c.name+(c.pitch?' ('+colors[c.pitch]+')':'')+(c.ars?' · arsenal':c.ban?' · banish':'')
 const clean=a=>a.filter((c,i)=>!a.slice(0,i).some(b=>b.key===c.key&&b.ars===c.ars))
 const drop=(s,c)=>c.ban?{...s,extra:s.extra.filter(x=>x!==c),debt:Math.max(0,s.debt-Number(c.debt))}:{...s,h:s.h.filter(x=>x!==c)}
 const log=(s,t,d='',power=0)=>Cards.declare(s,{t,d,power})
 function buff(c){
  switch(lower(c)){
   case 'nimblism':return {n:4-c.pitch,kind:'cheap',text:'cost 1 or less'}
   case 'minnowism':return {n:4-c.pitch,kind:'small',text:'base power 3 or less'}
   case 'unworldly_bellow':return {n:5-c.pitch,kind:'shadow',text:'Brute or Shadow'}
   case 'howl_from_beyond':case 'come_to_fight':case 'warmongers_recital':return {n:4-c.pitch,kind:'all',text:'any attack action'}
   case 'sloggism':return {n:7-c.pitch,kind:'big',text:'cost 2 or more'}
   case 'rise_from_the_ashes':return {n:4-c.pitch,kind:'ninja',text:'Ninja or Draconic'}
  }
 }
 const applies=(p,c)=>c.kind==='AA'&&(p.kind==='all'||p.kind==='cheap'&&c.price<=1||
   p.kind==='shadow'&&(has(c,'shadow')||has(c,'brute'))||p.kind==='big'&&c.price>=2||p.kind==='small'&&c.power<=3||p.kind==='ninja'&&(has(c,'ninja')||has(c,'draconic')))
 function trick(j,c){
   const w=c.kind==='W',sub=c.sub.toLowerCase()
   switch(lower(j)){
    case 'pummel':return (w?/club|hammer/.test(sub):c.price>=2)?5-j.pitch:0
    case 'razor_reflex':return (w?/dagger|sword/.test(sub):c.price<=1)?4-j.pitch:0
    case 'overpower':return w?5-j.pitch:0
    case 'ancestral_empowerment':return !w&&has(c,'ninja')?1:0
    default:return 0
   }
 }
 function search({b,preBlock=0,unity=0,facts=[],cards=[],hero,incoming=0,mode='power',actions=[],listSource=''}){
  const dict=new Map(facts.map(c=>[c.id,c]))
  const get=id=>printed(id,dict)
  const inc=Math.max(0,+incoming||0)
  const h=[...b.hand.map(id=>({...get(id),ars:false})),...b.ars.map(id=>({...get(id),ars:true}))]
  const fail=reason=>({reason,general:true})
  if(h.length>10||b.ars.length>3)return fail('This position is too large for the general search. Use the card values and pitch options below.')
  if(h.length&&!h.some(c=>c.known))return fail('Card values were unavailable for this hand. Check the detected list and pitch choices.')
  const present=Array.isArray(b.legal)?new Set(b.legal):null
  const previous=actions.filter(a=>a.kind==='Attack').map(a=>get(a.id))
  const kit=Equipment.load(b,get,hero,inc,previous)
  const {risk,weapons}=kit
  // Only cards that Talishar actually offered from banish, kept separate
  // from selectable hand cards so they cannot be pitched or blocked with.
  const extra=inc?[]:(b.banPlays||[]).map(id=>({...get(id),ban:true})).filter(c=>fromBanish.has(lower(c))).slice(0,6)
  const sixes=b.gy.filter(id=>get(id).power>=6).length
  const misses=b.gy.length-sixes
  const fromThree=(s,id)=>{
    if(!fromGrave.has(id))return {state:s}
    if(s.grave<3)return null
    // A lower bound across every possible random selection. Don't assume
    // any particular banished card or credit future debt toward Hexagore.
    const guaranteed=b.attack?.partial?0:Math.max(0,3-misses-(s.newMisses||0))
    const n=s.grave===b.gy.length?sixes:Math.max(0,sixes-(b.gy.length-s.grave))
    const odds=n?1-(s.grave-n)*(s.grave-n-1)*(s.grave-n-2)/(s.grave*(s.grave-1)*(s.grave-2)):0
    const detail='Banish 3 random cards from graveyard · '+(guaranteed?'guaranteed 6+ power':n&&s.grave===b.gy.length&&!s.newMisses&&!b.attack?.partial?'6+ power chance '+(100*odds).toFixed(1)+'%':'6+ power unconfirmed')
    // With no guaranteed six, reserve for the highest possible new debt.
    const pool=b.gy.filter(x=>get(x).debt).length+(s.blockDebt||0)
    const extraDebt=Math.min(3,pool)
    const state={...s,grave:s.grave-3,protected:s.protected||risk.levia&&guaranteed>0,
       possibleDebt:Math.min(pool,(s.possibleDebt||0)+extraDebt)}
    const bonus=id==='endless_maw'&&guaranteed?3:id==='shadowrealm_horror'&&guaranteed?1:0
    const go=id==='dread_screamer'&&guaranteed>=1||id==='shadowrealm_horror'&&guaranteed>=2
    return {state,detail:detail+(bonus?' · +'+bonus+' power':''),bonus,go}
  }
  const unknown=h.filter(c=>!c.known)
  const partial=h.filter(c=>c.kind==='AA'&&(has(c,'check')||has(c,'boost')||has(c,'base'))||c.kind==='A'&&!c.arcane&&!buff(c)||c.kind==='I'&&!c.arcane)
  const slots=[...new Set(unknown.concat(partial).filter(c=>!fromGrave.has(lower(c))).map(c=>c.name))]
  const required=new Set(['enlightened_strike'])
  const canPlay=(s,c)=>c.ban||!s.initial||!present||(c.kind==='W'?c.ready:present.has(c.key))
  const isZero=c=>c.price===0
  const ablePitch=c=>!c.ars&&c.pitch>0&&c.pitch<=3&&!has(c,'chi')&&!c.key.includes('inner_chi')
  const knownZero=b.pitch.some(id=>isZero(get(id)))
  const targets=cards.filter(x=>x.numCopies>0)
  const reds=targets.filter(x=>get(x.cardId).pitch===1).reduce((a,c)=>a+c.numCopies,0)
  const total=targets.reduce((a,c)=>a+c.numCopies,0)
  const seen=new Map(),best=new Map()
  let nodes=0
  const max=36000
  function pay(s,cost,fn,beforePitch=true){
    if(++nodes>max||cost<0)return
    if(s.r>=cost){fn({...s,r:s.r-cost});return}
    if(beforePitch&&s.tunic)pay(log({...s,r:s.r+1,tunic:false},'Use Fyendal’s Spring Tunic','Remove 3 energy counters · +1 resource'),cost,fn)
    const options=clean(s.h.filter(ablePitch))
    for(const c of options){
      if(nodes>=max)return
      const next=Cards.fund({...drop(s,c),r:s.r+c.pitch,zero:s.zero||isZero(c)},{t:'Pitch '+title(c),d:'+'+c.pitch+' resources'})
      pay(next,cost,fn,false)
    }
  }
  // Compare protection against existing end-phase loss independently of
  // attack damage. Future random banishes are never counted as guaranteed.
  const exposure=s=>risk.redeemed||risk.replace||(!inc&&s.protected)?0:s.debt+(s.protected?0:(s.possibleDebt||0))
  const liability=s=>exposure(s)+Number(!!inc&&!risk.redeemed&&!risk.replace&&
    b.hp-Math.max(0,inc-s.block)<=13&&b.gear.some(c=>c.id==='carrion_husk'&&!c.broken&&c.face!=='DOWN'))
  function record(s){
    const stopped=Math.min(s.block,inc),debt=liability(s)
    const alive=b.hp+stopped>inc+debt
    const metric=s.power+s.arcane+stopped-debt
    const score=(alive?1e12:b.hp+stopped>inc?1e10:0)+(!alive?(stopped-debt)*1e6:0)+metric*10000+(inc?stopped*120:0)+
      s.h.length*100+(mode==='value'&&!inc?s.h.reduce((a,c)=>a+Math.max(c.def,0),0)*30:0)+
      s.r*2-s.steps.length-s.wear*25-(s.tunic===false&&kit.tunic?12:0)
    const sig=[s.power,s.arcane,stopped,s.h.length,debt,s.steps.find(x=>x.power)?.t||''].join('|')
    if(!best.has(sig)||best.get(sig).score<score)best.set(sig,{score,s})
  }
  function visit(s){
    if(++nodes>max)return
    const key=[s.h.map(c=>(c.ars?'*':'')+c.key).sort().join(','),s.extra.map(c=>c.key),s.w.map(c=>c.key),
      s.r,s.ap,s.block,s.zero,s.prev,s.chain,s.dragon,s.initial,s.pumps.map(p=>p.kind+p.n),s.arcane,s.power,
      s.tunic,s.sash,s.gauntlet,s.reduced,s.blossom,s.strap,s.cut,s.reactions,s.add,s.weaponsUp,s.swordsDown,s.h.filter(c=>c.loaded).map(c=>c.key+c.observedGo),s.grave,s.protected,s.debt,s.possibleDebt,s.newMisses,s.blockDebt,s.wear].join('|')
    if(seen.has(key))return
    seen.set(key,1)
    record(s)
    if(!s.ap)return
    const attacks=s.h.concat(s.extra).filter(c=>c.kind==='AA')
    if(s.blossom&&attacks.concat(s.w).some(c=>c.price>s.r)){
      visit(log({...s,blossom:false,r:s.r+1,wear:s.wear+1,prev:'',chain:0,dragon:0},
        'Use '+Cards.name(s.blossom),'Destroy equipment · +1 resource · go again'))
    }
    for(const id of s.add){
      const label='Use '+Cards.name(id)
      const u={...s,add:s.add.filter(k=>k!==id),wear:s.wear+1,prev:'',chain:0,dragon:0}
      if(id==='cracker_jax'){
        if(attacks.length)visit(log({...u,pumps:s.pumps.concat({kind:'all',n:1})},label,'Destroy arms · next attack action gets +1 · go again'))
      }else if(id==='courage_of_bladehold'){
        if(s.w.some(c=>c.sub.includes('Sword')&&c.price>0))visit(log({...u,swordsDown:true},label,'Destroy chest · sword attacks cost 1 less · go again'))
      }else if(id==='gallantry_gold'){
        if(s.w.length)pay(u,1,v=>visit(log({...v,weaponsUp:true},label,'Pay 1 · destroy arms · weapon attacks get +1 · go again')))
      }else if(!s.h.some(c=>c.ars)&&!b.arsUnknown){
        const fee=['red_liner','bulls_eye_bracers'].includes(id)?0:1
        for(const arrow of clean(attacks.filter(c=>!c.ars&&has(c,'arrow')&&!c.ban))){
          const opts=id==='voltaire_strike_twice'?['power','go']:['death_dealer','red_liner'].includes(id)?['base']:['power']
          for(const buff of opts)pay(drop(u,arrow),fee,v=>{
            const loaded={...arrow,ars:true,loaded:true,observedGo:buff==='go',power:arrow.power+Number(buff==='power')}
            const detail='Pay '+fee+' · load '+title(arrow)+' face-up'+(buff==='power'?' · +1 power':buff==='go'?' · arrow gains go again':'')+
              (id==='death_dealer'?' · draw 1, unscored':'')+(['bulls_eye_bracers','glidewell_fins'].includes(id)?' · destroy equipment':'')
            visit(log({...v,h:v.h.concat(loaded),initial:false},label,detail))
          })
        }
      }
    }
    if(s.strap&&attacks.some(c=>c.price>0)){
      visit(log({...s,strap:false,cut:true,wear:s.wear+1,prev:'',chain:0,dragon:0},
        'Use Heartened Cross Strap','Destroy chest · next attack action costs 2 less · go again'))
    }
    if(s.sash&&attacks.some(c=>c.price>0&&c.power>=6)){
      visit(log({...s,sash:false,reduced:true,wear:s.wear+2,prev:'',chain:0,dragon:0},
        'Use Savage Sash','Destroy chest · 6+ power attack actions cost 1 less this turn · Go again'))
    }
    if(s.gauntlet&&attacks.some(c=>c.price>=2)){
      visit(log({...s,gauntlet:false,wear:s.wear+1,prev:'',chain:0,dragon:0,pumps:s.pumps.concat({kind:'big',n:2})},
        'Use Goliath Gauntlet','Destroy arms · next attack action costing 2 or more gets +2 power · Go again'))
    }
    for(const c of clean(s.h).concat(clean(s.extra),clean(s.w))){
      if(nodes>=max)return
      if(!canPlay(s,c)||c.price<0||!c.known)continue
      const id=lower(c), w=c.kind==='W'
      if(w&&id===Equipment.hex&&(s.debt<6||risk.damage>0||(!inc&&exposure(s)>=b.hp)))continue
      if(id==='rok'&&s.h.some(j=>!j.ars))continue
      const banish=fromThree(s,id)
      if(!banish)continue
      const u=w?{...s,w:s.w.filter(x=>x!==c)}:drop(banish.state,c)
      const discount=s.reduced&&c.kind==='AA'&&c.price>0&&c.power>=6
      const strap=s.cut&&c.kind==='AA'
      const sword=w&&s.swordsDown&&c.sub.includes('Sword')
      const price=Math.max(0,c.price-Number(discount)-(strap?2:0)-Number(sword))
      const pump=buff(c)
      if(pump&&c.kind==='A'&&attacks.some(j=>applies(pump,j))){
        pay(u,c.price,v=>visit(log({...v,chain:0,prev:'',dragon:0,initial:false,pumps:v.pumps.concat(pump)},'Play '+title(c),'Pay '+c.price+(banish.detail?' · '+banish.detail:'')+' · next attack action with '+pump.text+' gets +'+pump.n+' · go again')))
        continue
      }
      if(c.arcane>0&&!has(c,'check')){
        const go=c.kind==='I'||has(c,'go')
        pay(u,c.price,v=>visit(log({...v,initial:false,ap:v.ap-Number(!go),arcane:v.arcane+c.arcane},'Play '+title(c),'Pay '+c.price+' · '+c.arcane+' arcane before prevention'+(go?' · retains action point':''))))
        continue
      }
      if(!w&&c.kind!=='AA'||c.power<0||has(c,'arrow')&&!c.ars)continue
      if(has(c,'check')&&!required.has(id)&&!fromGrave.has(id)&&
          !(id==='graveling_growl'&&(s.protected||s.initial&&present?.has(c.key))))continue
      const strike=(v,extra=0,ga=false,detail='')=>{
       pay(v,price,z=>{
        const why=['Pay '+price]
        if(sword)why.push('Sword discount')
        if(strap)why.push('Cross Strap saves '+Math.min(2,c.price-Number(discount)))
        if(discount)why.push('Savage Sash saves 1')
        if(banish.detail)why.push(banish.detail)
        let go=ga||has(c,'go')||c.observedGo||banish.go,power=c.power+extra+(banish.bonus||0)
        if(w&&z.weaponsUp){power++;why.push('Gallantry Gold +1')}
        if(id===Equipment.hex)why.push(z.debt+' Blood Debt · 0 damage to you')
        if(has(c,'random'))why.push('Random discard may change the rest of the line')
        if(detail)why.push(detail)
        if(id==='scar_for_a_scar')go=b.hp<b.opp
        if(id==='harmonized_kodachi'||id==='harmonized_kodachi_r')go=z.zero||!!c.observedGo
        if(id==='flying_kick'&&z.chain>=2){power+=2;why.push('Third or later link +2')}
        if(id==='phoenix_flame'&&z.dragon>=1){power+=1;why.push('Second Draconic link +1')}
        if(id==='ravenous_rabble'){power=Math.max(0,power-3);why.push('Conservative −3 for an unknown reveal')}
        if(id==='twin_twisters'){power+=1;why.push('Choose +1')}
        if(id==='rising_knee_thrust'&&z.prev==='leg_tap'){power+=2;go=true;why.push('Combo +2')}
        if((id==='whelming_gustwave'&&z.prev==='surging_strike')||(id==='open_the_center'&&z.prev==='head_jab')){power++;go=true;why.push('Combo +1')}
        const add=z.pumps.filter(p=>applies(p,c)).reduce((n,p)=>n+p.n,0)
        if(add){power+=add;why.push('Action bonus +'+add)}
        if(go)why.push('Go again')
        if(has(c,'phantasm'))why.push('Assumes phantasm survives')
        if(has(c,'hit'))why.push('Check on-hit effect')
        if(has(c,'boost'))why.push('No boost assumed')
        const before={...z,cut:z.cut&&!strap,pumps:z.pumps.filter(p=>!applies(p,c)),prev:id,chain:z.chain+1,initial:false,dragon:z.dragon+Number(has(c,'draconic')),ap:z.ap-Number(!go)}
        const withAttack=log({...before,power:z.power+power},(w?'Swing ':'Attack · ')+title(c),why.join(' · '),power)
        // Random draw/discard may remove a card the continuation relies on.
        if(has(c,'random')){record(withAttack);return}
        visit(withAttack)
        for(const id of z.reactions){
          const boost=id==='breaking_scales'&&!w&&GearBook.combo.includes(c.key)
          const again=!go&&(id==='snapdragon_scalers'&&!w&&c.price<=1||id==='tide_flippers'&&!w&&get(c.key).power<=2||
            id==='fleet_foot_sandals'&&get(c.key).power<=1||id==='stalkers_steps'&&GearBook.stealth.includes(c.key))
          if(!boost&&!again)continue
          visit(log({...withAttack,reactions:z.reactions.filter(x=>x!==id),ap:again?z.ap:withAttack.ap,wear:z.wear+1,power:withAttack.power+Number(boost)},
            'React · '+Cards.name(id),boost?'Destroy arms · combo attack gets +1':'Destroy boots · this attack gets go again',Number(boost)))
        }
        for(const j of clean(z.h)){
         if(nodes>=max)return
         const extra=trick(j,c)
         if(j.kind!=='AR'||!extra||j.price<0)continue
         pay(drop(withAttack,j),j.price,a=>visit(log({...a,power:a.power+extra},'React · '+title(j),'Pay '+j.price+' · +'+extra+' to '+c.name,extra)))
        }
       })
      }
      if(id==='enlightened_strike'){
       for(const j of clean(u.h.filter(j=>!j.ars))){
        const v=drop(u,j),extra='Bottom '+title(j)
        strike(v,2,false,extra+' · choose +2')
        strike(v,0,true,extra+' · choose go again')
       }
      } else strike(u)
    }
  }
  const activePumps=kit.pumped?[{kind:'big',n:2}]:[]
  if(kit.jax)activePumps.push({kind:'all',n:1})
  if(!inc)for(const id of b.effects){
    const c=get(id)
    if(['unworldly_bellow','howl_from_beyond'].includes(lower(c)))activePumps.push(buff(c))
  }
  const core={h,w:weapons,extra,steps:[],initial:!inc,pumps:activePumps,power:0,arcane:0,r:b.r,
    blossom:kit.blossom,strap:kit.strap,cut:kit.cut,reactions:kit.reactions,add:kit.add,weaponsUp:kit.weaponsUp,swordsDown:kit.swordsDown,tunic:kit.tunic,sash:kit.sash,gauntlet:kit.gauntlet,reduced:kit.reduced,wear:0,grave:b.gy.length,
    protected:!inc&&risk.immune,debt:risk.count,possibleDebt:0,
    block:preBlock,ap:inc?1:Math.max(1,Math.min(3,b.ap||1)),zero:!inc&&knownZero,
    prev:!inc&&b.chain&&previous.length?lower(previous.at(-1)):'',chain:inc?0:b.chain||0,dragon:0}
  function defend(s,at=0){
    if(nodes>=max)return
    visit({...s,r:0,zero:false,block:s.block+(s.declared?unity:0)})
    if(s.block>=inc)return
    for(let i=0;i<h.length;i++){
      const c=h[i]
      if(!s.h.includes(c)||!(c.def>0)||!c.known||has(c,'check')&&c.kind==='DR')continue
      const dr=c.kind==='DR'
      if(c.ars&&!dr || !c.ars&&has(c,'trap') || (!dr&&present&&!present.has(c.key)))continue
      if(!dr&&(s.reacted||i<at))continue
      if(dr&&c.price<0)continue
      const limits=GearRules.declare(b,s,c,c.ars,dr)
      if(!limits)continue
      let stop=c.def
      if(c.ars&&lower(c)==='unmovable')stop++
      if(c.ars&&lower(c)==='springboard_somersault')stop+=2
      const cost=dr?c.price:0
      pay(drop(s,c),cost,v=>defend(log({...v,...limits,newMisses:(v.newMisses||0)+Number(c.power<6),blockDebt:(v.blockDebt||0)+Number(c.debt),block:v.block+stop},
        (dr?'Defense reaction · ':'Block · ')+title(c),(dr?'Pay '+cost+' · ':'')+stop+' defense'),dr?0:i+1))
    }
  }
  if(inc)defend(core);else visit(core)
  const ordered=[...best.values()].sort((a,b)=>b.score-a.score)
  if(!ordered.length)return fail('No supported comparison is available for this position.')
  const picked=ordered.slice(0,6)
  if(inc){
    const safe=ordered.find(x=>x.s.block>=inc)
    if(safe&&!picked.includes(safe))picked.splice(5,1,safe)
  }
  const lines=picked.map(({s})=>({declared:s.declared||0,atk:s.power,arcane:s.arcane,block:Math.min(inc,s.block),heal:0,
    endDebt:liability(s),addedDebt:s.possibleDebt||0,covered:!inc&&s.protected,steps:s.steps,left:s.h.map(c=>({id:c.key,ars:c.ars})),r:s.r}))
  const notes=['General estimate for '+Cards.hero(hero)+'. Verify triggers, equipment, legal targets and restrictions on the board.']
  notes.push(...kit.notes)
  if(inc&&kit.armor.length)notes.push('Armor estimates use available equipment and defense counters. Check what each block consumes. Future equipment triggers are excluded.')
  if(h.some(c=>fromGrave.has(lower(c))))notes.push(b.gy.length<3?'Fewer than 3 visible graveyard cards. Attacks with that banish cost are excluded.':'Random banishes use only guaranteed bonuses from the visible graveyard. Recheck after the selection.')
  if(slots.length)notes.push('Partial or unmodelled effects include '+slots.slice(0,4).join(', ')+'.')
  if(b.effects.length||b.auras.length||b.allies.length)notes.push('Existing buffs, auras and allies may change these totals.')
  if(inc)notes.push('One attack on your hero, then a return turn with the remaining hand. Confirm legal blocks, reactions and on-hit effects.')
  if(total&&h.some(c=>lower(c)==='ravenous_rabble'))notes.push(reds+' of '+total+' cards in the detected list pitch red. Reveal order is unknown.')
  if(!lines[0].steps.length)notes.push('No supported attack found. Compare the pitch and defense values below before committing a card to setup.')
  if(nodes>=max)notes.push('The search reached its position limit.')
  return {general:true,uncertain:true,lines,notes,risk,limited:nodes>=max}
 }
 globalThis.General={search}
})()
