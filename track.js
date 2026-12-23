(() => {
  function token(s) {
    // Equality tag for reuse of numeric game slots. Never save the game's GUID.
    let x=0
    for(const c of s)x=Math.imul(x^c.charCodeAt(0),16777619)
    return (x>>>0).toString(36)
  }
  const compact=a=>a.map(c=>({id:c.cardNumber,...(c.tapped||c.isBroken||c.isFrozen||c.overlay?{off:1}:{}),
    ...(c.canDefend!=null?{canDefend:c.canDefend}:{}),...(c.isBroken?{broken:1}:{}),...(c.usable?{usable:1}:{}),...(c.powerCounters?{n:c.powerCounters}:{}),...(c.facing?{face:c.facing}:{}),...(c.hasBoundAura?{bound:1}:{}),
    ...(c.defCounters?{defMod:c.defCounters}:{}),...(c.onChain?{onChain:1}:{}),
    ...(c.energy?{energy:c.energy}:{}),...(c.canActKnown?{checked:1}:{}),...(c.goAgain?{go:1}:{}),
    ...(c.blockValue!=null?{baseBlock:c.blockValue}:{}),...(c.powerValue!=null?{basePower:c.powerValue}:{}),
    ...(c.uniqueID?{uid:c.uniqueID}:{})}))
  const diff=(a,b)=>{b=b.slice();return a.filter(c=>{const i=b.indexOf(c);if(i<0)return true;b.splice(i,1);return false})}
  const linkKey=d=>d.activeChainLink?d.chainLength+':'+d.activeChainLink.attackingCard.cardNumber:''
  function snapshot(d){
    return {arsOptions:d.arsOptions,up:d.up,arsUnknown:d.arsUnknown,banPlays:d.banPlays,debt:d.myBloodDebtCount,immune:d.amIBloodDebtImmune,legal:d.legal,chain:d.chainLength,locked:d.lockedHand,hand:d.playerHand,ars:d.playerArse,gy:d.playerDiscard,ban:d.playerBanish,pitch:d.playerPitch,
      allies:compact(d.playerAllies),auras:compact(d.playerAuras),gear:compact(d.playerEquipment),
      effects:d.playerEffects,oppGy:d.opposingGrave,r:d.playerPitchCount,ap:d.playerAP,hp:d.playerHealth,opp:d.opponentHealth}
  }
  const fresh=(m,key,now)=>({key,game:m.game,seat:m.seat,start:now,hero:'',opp:'',deck:'',ai:false,format:'',
    turns:[],status:'live',stats:null,prev:null,live:null})
  function update(g,m,now=Date.now()){
    const d=m.data,init=d.initialLoad
    const base=m.game+'-'+m.seat,tag=init?.gameGUID?token(init.gameGUID):''
    if(!g||g.game!==m.game||g.seat!==m.seat||tag && g.tag && tag!==g.tag)g=null
    if(m.kind!=='frame'){
      if(!g)return
      if(m.kind==='stats' && ['final','pending'].includes(g.status)) {
        if(d.yourHero && g.hero && d.yourHero!==g.hero && !g.hero.includes(d.yourHero))return
        g.stats=d;g.hero=g.hero||d.yourHero;g.opp=g.opp||d.opponentHero
      } else if(m.kind==='closed' && g.status==='live') {g.status='offline'; g.live=null}
      else return
      return g
    }
    const phase=d.turnPhase.turnPhase, mine=d.turnPlayer===m.seat, n=d.turnNo, link=d.activeChainLink
    if(phase==='REMATCH'){if(g?.status==='final')return; if(g){g.live=null;g.status='offline'}return g}
    if(!g || (g.status==='final'&&phase!=='OVER'))g=fresh(m,base+'-'+(tag||now),now)
    if(init) {
      if(tag)g.tag=tag
      g.hero=init.playerOriginalHero||g.hero;g.opp=init.opponentOriginalHero||g.opp
      g.deck=init.deckLink||g.deck;g.format=init.gameFormat||g.format;g.ai=init.isOpponentAI
    }
    g.hero=g.hero||d.playerEquipment[0]?.cardNumber||''
    g.first=d.firstPlayer||g.first||0
    g.updated=now
    if(g.roster && (g.roster.hero!==g.hero || (g.deck&&g.roster.link&&g.deck!==g.roster.link)))delete g.roster
    // Only credit an actual placement if a new arsenal card is observable.
    if(g.prev?.mine&&g.prev.phase==='ARS'&&phase!=='ARS'){
      const prompt=g.turns.find(t=>t.n===g.prev.n)?.arsenal
      if(prompt&&!d.arsUnknown){
        const added=diff(d.playerArse,prompt.ars)
        if(added.length===1&&prompt.hand.includes(added[0]))prompt.actual=added[0]
      }
    }
    if(phase==='OVER'){
      const finalTurn=g.turns.find(t=>t.n===n);if(finalTurn)observe(finalTurn,d,m.seat,g.prev)
      g.status=d.resultPending?'pending':'final'
      g.live=null
      g.end=g.end||now
      g.last=n
      if(g.status==='final')g.prev=null
      return g
    }
    const undo=g.status==='pending'||(g.prev&&n<g.prev.n)
    if(undo){g.turns=g.turns.filter(t=>t.n<=n);g.stats=null;g.end=null;g.prev=null}
    g.status='live'
    const prev=g.prev, same=prev&&prev.n===n&&prev.mine===mine
    if(same && d.lastUpdate && prev.v===d.lastUpdate && phase===prev.phase && phase!=='ARS' && phase!=='B' && !init && g.live?.b.hp===d.playerHealth && g.live.b.debt===d.myBloodDebtCount && g.live.b.immune===d.amIBloodDebtImmune && g.live.link?.totalPower===link?.totalPower && g.live.link?.totalDefense===link?.totalDefense)return
    let t=g.turns.find(t=>t.n===n)
    if(!t){
      t={n,actions:[],incoming:[]};g.turns.push(t)
      if(g.turns.length>100){g.truncated=true;g.turns.shift()}
    }
    observe(t,d,m.seat,prev)
    if(undo)t.partial=true
    const start=mine && phase==='M' && d.playerAP>0 && d.havePriority && !d.turnPhase.layer && !link
    const b=snapshot(d), last=d.lastPlayedCard?.cardNumber||'',key=linkKey(d)
    if(mine&&phase==='ARS'&&d.havePriority&&!d.turnPhase.layer){
      t.arsenal={hand:b.hand,ars:b.ars,arsOptions:b.arsOptions,up:b.up,arsUnknown:b.arsUnknown,gear:b.gear,hp:b.hp,debt:b.debt,immune:b.immune,ban:b.ban}
    }
    if(!mine&&link)b.attack={id:link.attackingCard.cardNumber,dominate:link.dominate,overpower:link.overpower,
       unpreventable:link.unpreventable,restricted:link.restricted,prevention:link.damagePrevention,first:n===0}
    if(same&&prev.prompt!=null && t.payments?.[prev.prompt]){
      const pay=t.payments[prev.prompt]
      pay.actual.push(...diff(b.pitch,prev.pitch))
    }
    let prompt=null
    if(d.payment){
      t.payments=t.payments||[]
      if(same&&prev.prompt!=null)prompt=prev.prompt
      else if(t.payments.length<10){
        prompt=t.payments.length
        t.payments.push({...d.payment,actual:[]})
      }
    }
    if(mine){
      if(!t.open && start) {
        t.open=b
        if(t.actions.length || b.pitch.length || d.chainLength || (!prev && (n!==0 || !init)))t.partial=true
      }
      if(!same && prev && t.open && t.seenOwn)t.partial=true
      t.seenOwn=true
      if(same && d.lastUpdate && prev.v>d.lastUpdate)t.partial=true
      if(same && start && t.open && t.actions.length && b.hand.length>prev.hand.length && !b.pitch.length &&
        b.hand.join()===t.open.hand.join() && b.ars.join()===t.open.ars.join() && b.gy.join()===t.open.gy.join()) {
        t.actions=[];t.partial=true;t.open=b
      }
      if(same){
        for(const id of diff(b.pitch,prev.pitch))t.actions.push({kind:'Pitch',id})
        // Explicitly describe zone changes. A move to graveyard alone does not prove a discard.
        const removed=diff(prev.hand,b.hand)
        for(const id of diff(b.gy,prev.gy||[]))if(removed.includes(id)&&id!==last&&id!==link?.attackingCard.cardNumber)
          t.actions.push({kind:'To graveyard',id})
      }
      if(last && last!==prev?.last && (same||prev) && last!==link?.attackingCard.cardNumber)
        t.actions.push({kind:'Play',id:last})
      if(link && (!link.attackingCard.controller || link.attackingCard.controller===m.seat)){
        const id=link.attackingCard.cardNumber
        let hit=t.actions.findLast(a=>a.kind==='Attack')
        if(!same || key!==prev.key || !hit){
          if(t.actions.at(-1)?.kind==='Play' && t.actions.at(-1).id===id)t.actions.pop()
          hit={kind:'Attack',id}
          if(id==='hexagore_the_death_hydra'&&b.debt!=null)hit.hexDamage=Math.max(0,6-b.debt)
          t.actions.push(hit)
        }
        hit.power=link.totalPower
        if(phase!=='B')hit.def=link.totalDefense
      }
      if(t.actions.length>50){t.actions.length=50;t.partial=true}
    }else if(link){
      if((!same || key!==prev.key || !t.incoming.length) && t.incoming.length<35)
        t.incoming.push({id:link.attackingCard.cardNumber})
      const a=t.incoming.at(-1)
      if(a){if(b.attack)b.attack.number=t.incoming.length;a.power=link.totalPower;a.def=link.totalDefense
        if(phase==='B'&&d.havePriority&&!a.hand){
          a.hand=b.hand;a.hp=b.hp
          if(link.totalPower>0&&!link.totalDefense&&!link.nonHero&&!link.restricted) {
            const frame={b,id:a.id,power:link.totalPower}
            if(!t.block)t.block=frame
            else if((t.moreBlocks?.length||0)<7)(t.moreBlocks??=[]).push(frame)
          }
        }
      }
    }
    // Preserve the last uncommitted hand as the review baseline. Current positions are transient.
    g.live={n,mine,phase,payment:d.payment,priority:d.havePriority,start,b,link,layer:d.turnPhase.layer}
    g.prev={n,mine,key,last,shown:d.publicLast?d.publicLast.controller+':'+d.publicLast.cardNumber:'',prompt,gy:b.gy,pitch:b.pitch,hand:b.hand,v:d.lastUpdate,phase}
    return g
  }
  function observe(t,d,seat,prev){
    const l=d.activeChainLink,last=d.publicLast
    function add(c,role,hit=false){
      if(!c||!c.cardNumber||/^(card_?back|cb[0-9]|hidden|unknown|none)/.test(c.cardNumber))return
      const side=c.controller===seat?'you':'them',id=c.cardNumber
      const against=role==='chain'?l.attackingCard.cardNumber:''
      const rows=t.visible??=[]
      const old=rows.find(x=>x.side===side&&x.id===id&&x.against===against)
      if(old){if(hit)old.hit=true;if(role==='attack')old.role=role;return}
      if(rows.length<64)rows.push({side,id,role,against,...(hit?{hit:true}:{})})
    }
    if(l){
      add({...l.attackingCard,controller:l.attackingCard.controller||d.turnPlayer},'attack',l.activeOnHits)
      for(const c of l.reactions||[])add(c,'chain')
    }
    if(last&&(!prev||last.controller+':'+last.cardNumber!==prev.shown))add(last,'play')
  }
  function finish(g) {
    if(g.status!=='final')return
    const {key,game,hero,opp,seat,deck,format,first,ai,start,end,last,stats,truncated}=g
    const turns=g.turns.map(t=>({...t}))
    for(const row of stats?.turnResults||[]){
      let t=turns.find(t=>t.n===row.turnNo)
      if(!t){t={n:row.turnNo,actions:[],incoming:[]};turns.push(t)}
      t.metric=row
    }
    turns.sort((a,b)=>a.n-b.n)
    const result=!stats?'Finished':!stats.winner?'Draw':stats.winner===seat?'Win':'Loss'
    const gear=stats?.character?.filter(c=>c.cardId!==hero)
    const roster=gear?.length?{...g.roster,hero,gear}:g.roster||null
    return {key,game,hero,opp,seat,deck:deck||stats?.deckId||'',format,first,ai,start,end,last,turns,result,
      roster,cards:stats?.cardResults||[],truncated:!!truncated}
  }
  globalThis.Tracker={update,finish}
})()
