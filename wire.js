// This projector runs twice, here in the page and again at the extension boundary.
// Only the whitelisted fields leave the page. No full response, URL, log or player name.
(() => {
  const num=(v,max=10000,min=0)=>Math.min(max,Math.max(min,Math.trunc(Number(v))||0))
  const flag=v=>v===true||v===1||v==='1'
  const slug=v=>typeof v==='string' && /^[a-z0-9_:'., -]{1,90}$/i.test(v)?v.toLowerCase():''
  const array=a=>Array.isArray(a)?a:[]
  const id=c=>slug(c?.cardNumber??c)
  const ids=(a,max=100)=>array(a).slice(0,max).map(id).filter(Boolean)
  const optional=(n,max=100)=>n!=null&&/^\d+$/.test(String(n))&&Number(n)<=max?Number(n):null
  const board=a=>array(a).slice(0,35).filter(c=>id(c)).map(c=>({
    cardNumber:id(c), tapped:flag(c.tapped), isFrozen:flag(c.isFrozen), isBroken:flag(c.isBroken),
    overlay:flag(c.overlay), facing:c.facing==='DOWN'?'DOWN':c.facing==='UP'?'UP':'',
    powerCounters:num(c.powerCounters??c.countersMap?.attack,50,-50),hasBoundAura:flag(c.hasBoundAura),
    defCounters:num(c.defCounters??c.countersMap?.defense,50,-50),onChain:flag(c.onChain),
    energy:num(c.energy??c.countersMap?.energy??c.energyCounters??(id(c)==='fyendals_spring_tunic'?c.countersMap?.counters??c.counters:0),50),
    blockValue:optional(c.blockValue),powerValue:optional(c.powerValue),
    canDefend:c.action!=null?+c.action===3:c.canDefend==null?null:flag(c.canDefend),
    canActKnown:flag(c.canActKnown)||c.action!=null,goAgain:flag(c.goAgain)||c.label==='Go Again',
    usable:flag(c.usable)||num(c.action)>0,uniqueID:/^[0-9-]{1,15}$/.test(c.uniqueID)?String(c.uniqueID):''
  }))
  const deckLink=s=>{
    const d=String(s||'').split('<fav>').pop().trim().match(/^(?:https?:\/\/(?:www\.)?fabrary\.net\/decks\/)?([0-9A-HJKMNP-TV-Z]{26})(?:[/?#].*)?$/i)
    return d?d[1].toUpperCase():''
  }
  function frame(s,seat){
    if(!s || flag(s.isReplay) || s.error || (s.otherPlayer && +s.otherPlayer!==3-seat))return
    const phase=s.turnPhase?.turnPhase, p=+s.turnPlayer
    if(!/^[A-Za-z0-9_:-]{1,50}$/.test(phase||'') || ![1,2].includes(p) || s.turnNo==null || !Array.isArray(s.playerHand))return
    const l=s.initialLoad, link=s.activeChainLink, atk=link?.attackingCard
    const visible=c=>c&&[1,2].includes(+c.controller)&&c.facing!=='DOWN'&&!flag(c.faceDown)&&
      /^[a-z0-9_]+$/.test(id(c))&&!/^(card_?back|cb[0-9]|none|hidden|unknown|face_?down)/.test(id(c))?
      {controller:+c.controller,cardNumber:id(c)}:null
    const gear=board(s.playerEquipment)
    const flat=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'')
    const nonHero=flag(link?.nonHero)||!!(link?.attackTarget && gear[0] && flat(link.attackTarget)!==flat(gear[0].cardNumber))
    // Talishar ends its own payment prompt with "(x of y)". Keep numbers only.
    let payment=null
    if(phase==='P' && flag(s.havePriority)){
      const n=String(s.playerPrompt?.helpText||'').match(/\((\d{1,3}) of (\d{1,3})\)\s*$/)
      const due=n?+n[2]-n[1]:num(s.payment?.due,50)
      const h=ids(s.playerHand,25)
      const options=ids(s.payment?.options??s.playerHand.filter(c=>num(c.action)>0),12)
        .filter(c=>h.includes(c)&&/_(blue|yellow|red)$/.test(c)&&!c.includes('inner_chi'))
      if(due>0&&due<=30&&options.length)payment={due,options}
    }
    const playerBanish=ids(array(s.playerBanish).filter(c=>c&&!flag(c.overlay)&&c.pile!=='DOWN'&&c.facing!=='DOWN'&&![38,39].includes(+c.action)))
    return {
      initialLoad:l?{deckLink:deckLink(l.deckLink),playerOriginalHero:slug(l.playerOriginalHero)||id(gear[0]),
        opponentOriginalHero:slug(l.opponentOriginalHero),isOpponentAI:flag(l.isOpponentAI),gameFormat:slug(l.gameFormat),
        gameGUID:/^[a-z0-9-]{5,72}$/i.test(l.gameGUID||'')?l.gameGUID:''}:null,
      turnPhase:{turnPhase:phase,layer:!!s.turnPhase?.layer}, turnNo:num(s.turnNo,500),
      turnPlayer:p,firstPlayer:num(s.firstPlayer,2),havePriority:flag(s.havePriority),playerAP:num(s.playerAP,30),
      playerPitchCount:num(s.playerPitchCount,200),playerHealth:num(s.playerHealth,999,-999),opponentHealth:num(s.opponentHealth,999,-999),
      lockedHand:flag(s.lockedHand)||[...s.playerHand,...array(s.playerArse)].some(c=>!id(c)||flag(c.isFrozen)),
      banPlays:ids(s.banPlays??array(s.playerBanish).filter(c=>+c?.action===14),20).filter(x=>playerBanish.includes(x)),
      myBloodDebtCount:optional(s.myBloodDebtCount,200),
      amIBloodDebtImmune:s.amIBloodDebtImmune==null?null:flag(s.amIBloodDebtImmune),
      arsOptions:phase!=='ARS'?null:Array.isArray(s.arsOptions)?ids(s.arsOptions,25):
        s.playerHand.some(c=>c?.action!=null)?ids(s.playerHand.filter(c=>+c?.action===4),25):null,
      arsUnknown:flag(s.arsUnknown)||!Array.isArray(s.playerArse)||array(s.playerArse).some(c=>!id(c)),
      up:ids(s.up??array(s.playerArse).filter(c=>c?.facing==='UP'),6),
      payment,playerEquipment:gear, playerHand:ids(s.playerHand,25), playerArse:ids(s.playerArse,6),
      legal:Array.isArray(s.legal)?ids(s.legal,31):
        [...s.playerHand,...array(s.playerArse)].every(c=>c?.action!=null)?
          ids([...s.playerHand,...array(s.playerArse)].filter(c=>num(c.action)>0),31):null,
      playerAllies:board(s.playerAllies),playerAuras:board(s.playerAuras),playerEffects:ids(s.playerEffects,15),
      playerPitch:ids(s.playerPitch,25),playerBanish,playerDiscard:ids(array(s.playerDiscard).filter(c=>c.facing!=='DOWN' && c.pile!=='DOWN' && !flag(c.overlay))),
      opposingGrave:s.opposingGrave===true || array(s.opponentDiscard).some(c=>c.facing!=='DOWN'),
      publicLast:visible(s.publicLast||s.lastPlayedCard),
      lastPlayedCard:s.lastPlayedCard && +s.lastPlayedCard.controller===seat && id(s.lastPlayedCard)?
        {controller:seat,cardNumber:id(s.lastPlayedCard)}:null,
      chainLength:num(s.chainLength??array(s.combatChainLinks).length,100),
      activeChainLink:id(atk)?{attackingCard:{cardNumber:id(atk),controller:num(atk.controller,2)},
        reactions:array(link.reactions).slice(0,32).map(visible).filter(Boolean),activeOnHits:flag(link.activeOnHits),
        totalPower:num(link.totalPower,999), totalDefense:num(link.totalDefense,999),
        dominate:flag(link.dominate),overpower:flag(link.overpower),unpreventable:flag(link.unpreventable),
        nonHero,restricted:num(link.numRequiredEquipBlock)>0||flag(link.restricted)||flag(link.veil)||flag(link.confidence)||flag(link.requiredEquipmentBlock),
        damagePrevention:num(link.damagePrevention,999)}:null,
      resultPending:!!s.resultPending, lastUpdate:num(s.lastUpdate,Number.MAX_SAFE_INTEGER)
    }
  }
  const fields='cardsUsed cardsBlocked cardsPitched cardsDiscarded resourcesUsed resourcesLeft cardsLeft damageThreatened damageDealt damageBlocked damagePrevented damageTaken lifeGained lifeLost arcaneDamageDealt'.split(' ')
  function stats(s,game){
    if(!s || String(s.gameId)!==game || !s.turnResults || s.winner==null || ![0,1,2].includes(+s.winner))return
    const turnResults=Object.values(s.turnResults).slice(0,160).filter(t=>t?.turnNo!=null && t.damageThreatened!=null)
      .map(t=>Object.fromEntries(['turnNo',...fields].map(k=>[k,num(t[k])])))
    const cardResults=Object.values(s.cardResults||{}).slice(0,150).filter(c=>slug(c?.cardId))
      .map(c=>({cardId:slug(c.cardId),numCopies:num(c.numCopies,99),played:num(c.played),
        blocked:num(c.blocked),pitched:num(c.pitched),discarded:num(c.discarded),hits:num(c.hits)}))
    const character=array(s.character).slice(0,30)
      .map(c=>({cardId:slug(c?.cardId),numCopies:num(c?.numCopies,8)}))
      .filter(c=>c.cardId&&c.numCopies&&c.cardId!=='-'&&c.cardId!=='none00'&&c.cardId!==slug(s.yourHero))
    return {gameId:game,winner:+s.winner,character,deckId:deckLink(s.deckId),yourHero:slug(s.yourHero),opponentHero:slug(s.opponentHero||s.opposingHero),
      turnResults,cardResults}
  }
  // The client receives the imported deck and submits a different list after
  // sideboarding. Sort both at the boundary. No deck order or raw body is sent.
  function roster(d) {
    if(!d||!slug(d.hero)||!['lobby','equipment','submitted'].includes(d.stage))return
    const list=a=>array(a).slice(0,200).map(x=>slug(x?.id??x)).filter(x=>x&&x!=='-'&&x!=='none00').sort()
    const cards=list(d.cards), inventory=list(d.inventory),gear=list(d.gear)
    if(!cards.length && d.stage!=='equipment')return
    const allowed=new Set([...cards,...inventory,...gear,d.hero])
    const stat=(v,max=50)=>v!==''&&v!=null&&Number.isInteger(+v)&&+v>=-1&&+v<=max?+v:null
    const facts=[]
    for(const c of array(d.facts).slice(0,200)){
      const id=slug(c?.id)
      if(!id||!allowed.has(id))continue
      const type=String(c.type||'')
      facts.push({id,pitch:stat(c.pitch,3),type:/^[a-zA-Z]{1,8}$/.test(type)?type:'',
        subtype:slug(c.subtype),hasBloodDebt:c.hasBloodDebt==null?null:flag(c.hasBloodDebt),cost:stat(c.cost),power:stat(c.power),blockValue:stat(c.blockValue)})
    }
    return {hero:slug(d.hero),stage:d.stage,format:slug(d.format),cards,inventory,gear,facts}
  }
  function clean(m){
    if(!m || !/^[1-9]\d{0,11}$/.test(m.game) || ![1,2].includes(m.seat))return
    const {seat,kind}=m,game=String(m.game)
    const data=kind==='opponent'?slug(m.data):kind==='roster'?roster(m.data):kind==='deckRef'?(deckLink(m.data)?deckLink(m.data):null):kind==='frame'?frame(m.data,seat):kind==='stats'?stats(m.data,game):kind==='closed'?{}:null
    if(data)return {kind,game,seat,data}
  }
  if(typeof document==='undefined'){
    globalThis.Wire={clean,deckLink,fields}
    return
  }
  const emit=input=>{
    const data=clean(input)
    if(data)document.dispatchEvent(new CustomEvent('handlab-1-frame',{detail:JSON.stringify(data)}))
  }
  // Inspect endpoint and two public routing numbers. Never retain the URL or read other parameters.
  function route(raw,ending){
    const u=new URL(raw,location.href)
    if(u.protocol!=='https:' || !u.pathname.endsWith('/'+ending+'.php'))return
    const game=u.searchParams.get('gameName'),seat=Number(u.searchParams.get('playerID'))
    if(![1,2].includes(seat) || !/^[1-9]\d{0,11}$/.test(game))return
    if(ending==='GetPopupAPI' && u.searchParams.get('popupType')!=='myStatsPopup')return
    return {game,seat}
  }
  let current=null, seq=0, over=false
  window.addEventListener?.('pagehide',()=>{try{if(current&&!over)emit({...current,kind:'closed'})}catch{}})
  if(typeof window.EventSource==='function')window.EventSource=new Proxy(window.EventSource,{
    construct(target,args,ctor){
      const source=Reflect.construct(target,args,ctor)
      try{
        const r=route(source.url,'GetUpdateSSE')
        if(r){
          const n=++seq
          current=r
          source.addEventListener('message',e=>{
            if(n!==seq)return
            try {
              const data=JSON.parse(e.data)
              if(!data.turnPhase)return
              if(flag(data.isReplay)){current=null;return}
              over=data.turnPhase.turnPhase==='OVER'
              emit({...r,kind:'frame',data})
            } catch {}
          })
          const close=source.close
          source.close=function(...xs){
            try { if(n===seq && !over)emit({...r,kind:'closed'}) }catch{}
            return Reflect.apply(close,this,xs)
          }
        }
      }catch{}
      return source
    }
  })
  // A Request must be cloned before fetch consumes it. Read only the three
  // known lobby routes used by the game. Project routing IDs and the player's
  // submission immediately, so auth material is never retained or emitted.
  function readLobby(args){
    const req=args[0], opt=args[1]||{}
    const u=new URL(req?.url??req,location.href)
    const endpoint=u.pathname.match(/\/APIs\/(GetLobbyInfo|GetLobbyRefresh|SubmitSideboard)\.php$/)?.[1]
    if(!endpoint||u.protocol!=='https:'||String(opt.method??req?.method??'').toUpperCase()!=='POST')return
    function select(obj){
      const game=String(obj?.gameName??''),seat=Number(obj?.playerID)
      if(![1,2].includes(seat)||!/^[1-9]\d{0,11}$/.test(game))return
      if(endpoint!=='SubmitSideboard')return {endpoint,game,seat}
      const d=typeof obj.submission==='string'?JSON.parse(obj.submission):obj.submission
      const data=roster({stage:obj.phase==='equipment'?'equipment':'submitted',hero:d.hero,cards:d.deck,
        inventory:d.inventory,gear:[...array(d.hands),d.head,d.chest,d.arms,d.legs,d.offhand,d.quiver]})
      if(data)return {endpoint,game,seat,data}
    }
    if(typeof opt.body==='string')return Promise.resolve(select(JSON.parse(opt.body)))
    if(!opt.body&&typeof req?.clone==='function')return req.clone().json().then(select).catch(()=>null)
  }
  let previousRef='',previousOpponent=''
  async function acceptLobby(info,res){
    if(!res.ok)return
    const copy=res.clone()
    const req=await info
    if(!req)return
    const {game,seat,endpoint}=req
    const body=await copy.json()
    if(!body||body.error||body.deckError)return
    if(endpoint==='GetLobbyRefresh'){
      // Retain only the publicly revealed hero, never a player name or opposing list.
      const opponent=body.opponentSeatOccupied===false?'cardback':slug(body.theirHero)||'cardback'
      const token=game+'-'+seat+'-'+opponent
      if(token!==previousOpponent){previousOpponent=token;emit({kind:'opponent',game,seat,data:opponent})}
      const d=deckLink(body.myDeckLink)
      const k=game+'-'+seat+'-'+d
      if(d&&previousRef!==k){previousRef=k;emit({kind:'deckRef',game,seat,data:d})}
    }else if(endpoint==='SubmitSideboard'){
      if(body.status==='OK'||(!body.status&&body.gameStarted===true))emit({kind:'roster',game,seat,data:req.data})
    }else if(body.deck){
      const d=body.deck
      const slots=['head','chest','arms','legs','hands','offhand','quiver']
      const parts=names=>names.flatMap(n=>array(d[n]))
      const gear=[...parts(slots),...(!d.hands?.length?array(d.weapons):[])]
      const inventory=[...array(d.cardsSB),...parts(slots.map(n=>n+'SB')),...array(d.modular),...array(d.demiHero)]
      emit({kind:'roster',game,seat,data:{stage:'lobby',hero:d.hero,cards:d.cards,gear,inventory,
        format:body.format,facts:d.cardDictionary}})
    }
  }
  window.fetch=new Proxy(window.fetch,{
    apply(target,receiver,args){
      let lobby
      try{lobby=readLobby(args)}catch{}
      const result=Reflect.apply(target,receiver,args)
      // The opt-in tab uses Talishar's own session and its ordinary list response.
      // No custom sign-in, API calls, account IDs, raw links or cosmetic fields.
      try{
        if(location.pathname==='/user/decks'&&new URL(location.href).searchParams.get('handlab')==='favorites'){
          const u=new URL(args[0]?.url??args[0],location.href)
          if(u.protocol==='https:'&&/^(?:[a-z0-9-]+\.)*talishar\.net$/i.test(u.hostname)&&u.pathname.endsWith('/APIs/GetFavoriteDecks.php')){
            result.then(async res=>{
              if(!res.ok)return
              const d=await res.clone().json()
              if(!Array.isArray(d?.favoriteDecks))return
              const rows=d.favoriteDecks.slice(0,400).map(x=>({
                deck:deckLink(x.link)||deckLink(x.key),hero:slug(x.hero),format:slug(x.format),
                title:typeof x.name==='string'?x.name.slice(0,85):''
              }))
              document.dispatchEvent(new CustomEvent('handlab-1-frame',{detail:JSON.stringify({kind:'favorites',rows})}))
            }).catch(()=>{})
          }
        }
      }catch{}
      if(lobby)result.then(res=>acceptLobby(lobby,res)).catch(()=>{})
      if(current)try{
        const r=route(args[0]?.url??args[0],'GetPopupAPI')
        if(r && r.game===current.game && r.seat===current.seat){
          const n=seq
          result.then(async res=>{
            if(!res.ok || !over || n!==seq)return
            const data=await res.clone().json()
            if(n===seq && over)emit({...r,kind:'stats',data})
          }).catch(()=>{})
        }
      }catch{}
      return result
    }
  })
})()
