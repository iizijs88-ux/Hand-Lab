// Optional local checks. Run with Node 20 or later, from any working directory.
// These tests operate on hand-written fixtures. No network or browser access.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..')
for(const x of ['wire','track','csv','lib/data','lib/malice','lib/enigma','lib/catalogue','roster','cards','lib/gear-catalogue','lib/arsenal','lib/equipment','lib/general','lib/defend','lib/life','analysis','lib/prints','lib/decks','lib/tuning','lib/matchup','lib/rematch']) require(path.join(root,x+'.js'))
const manifest=require('../manifest.json')
assert.deepEqual(manifest.permissions,['storage'])
for(const f of [...manifest.content_scripts.flatMap(s=>s.js),manifest.background.service_worker,...Object.values(manifest.icons)])assert(fs.existsSync(path.join(root,f)))
for(const G of ['M','E'])for(const i of Object.keys(Tables[G])){
 const c=Cards.num(G,i)
 assert.equal(Cards.get(c.key).k,c.k)

}
assert(!Tables.base&&!Tables.inventory&&!Enigma.deck&&!Cards.mine)
const mockLink='0'.repeat(26)
const board=(hand,gear=[],extra={})=>({hand,ars:[],allies:[],auras:[],gy:[],ban:[],effects:[],pitch:[],
  gear:gear.map(id=>({id,usable:1})),hp:20,opp:21,ap:1,r:0,chain:0,...extra})
const M={hero:'malice_domina_of_the_dead'},E={hero:'enigma'}
const b=board(['bone_mass_red','restless_commander_red','dig_for_souls_red','ominous_toll_red'],[M.hero,'vox_necropolis','dead_threads','danse_macabre'])
function play(hero,b,params={}){return evaluateHand({hero,b,...params})}
assert.equal(play(M.hero,{...b,gear:[]}).lines[0].atk,7)
assert(play(M.hero,{...b,hand:['unknown_red']}).reason)
assert(play(M.hero,{...b,locked:true}).reason)
assert(play('bravo',b).general)
assert.equal(play(M.hero,{...b,hp:3},{incoming:6}).lines[0].block>=4,true)
assert.equal(play(M.hero,{...b,hand:['ominous_toll_red'],ars:['restless_commander_red']}).lines[0].atk,3)
assert.equal(play(M.hero,{...b,hand:['trot_along_blue'],ban:['corrupted_corpse'],auras:[{id:'gate_to_iarathael'}],r:3}).lines[0].atk,3)
assert.equal(play(E.hero,{...board([]),hand:[],gear:[{id:'enigma'},{id:'cosmo_scroll_of_ancestral_tapestry'}],auras:[{id:'spectral_shield',n:3}]}).lines[0].atk,4)
console.log('PASS  Bundled cards, search, safeguards')
const game='52',seat=2
const card=cardNumber=>({cardNumber})
const initialLoad={gameGUID:'abc123xy',deckLink:'fav<fav>https://fabrary.net/decks/'+mockLink+'?a=OMIT',
 playerOriginalHero:M.hero,opponentOriginalHero:'levia',playerName:'OMIT',opponentName:'OMIT'}
const raw={initialLoad,playerHealth:25,opponentHealth:24,turnPhase:{turnPhase:'M'},turnNo:'0',turnPlayer:'2',otherPlayer:1,firstPlayer:2,havePriority:true,playerAP:1,
 playerEquipment:b.gear.map(c=>card(c.id)),playerHand:b.hand.map(card),playerBanish:[{cardNumber:'OMIT',overlay:1}],
 opponentHand:[card('OMIT')],chatLog:'OMIT',authKey:'OMIT',playerDiscard:[{cardNumber:'OMIT',pile:'DOWN'}],lastUpdate:12}
const frame=d=>Wire.clean({kind:'frame',game,seat,data:d})
assert(!Wire.clean({kind:'frame',game,seat:3,data:raw}))
assert(!frame({...raw,isReplay:true}))
assert(!frame({...raw,otherPlayer:2}))
assert.equal(Wire.deckLink('https://example.net/decks/'+mockLink),'')
const clean=frame(raw)
assert.deepEqual(Wire.clean(clean),clean)
assert(!JSON.stringify(clean).includes('OMIT'))
let g=Tracker.update(null,clean)
assert.equal(g.deck,mockLink);assert.equal(g.turns[0].n,0)
assert.equal(Tracker.finish(g),undefined)
g=Tracker.update(g,clean);assert.equal(g.turns.length,1);assert.equal(Tracker.update(g,frame({...raw,initialLoad:null})),undefined)
const data={...raw,initialLoad:null,lastUpdate:13,activeChainLink:{attackingCard:{cardNumber:b.hand[0],controller:2},totalPower:3},turnPhase:{turnPhase:'B'}}
g=Tracker.update(g,frame(data));g=Tracker.update(g,frame({...data,lastUpdate:14,activeChainLink:{...data.activeChainLink,totalPower:4}}))
assert.equal(g.turns[0].actions.length,1);assert.equal(g.turns[0].actions[0].power,4)
const pay=frame({...raw,turnPhase:{turnPhase:'P'},playerPrompt:{helpText:'Pay (1 of 3)'},playerHand:['pummel_yellow','pummel_blue'].map(cardNumber=>({cardNumber,action:27}))})
assert.deepEqual(Cards.payments(pay.data.payment)[0],{ids:['pummel_yellow'],left:0})
const pending=frame({...raw,lastUpdate:16,turnPhase:{turnPhase:'OVER'},resultPending:{deadline:50}})
g=Tracker.update(g,pending)
assert.equal(g.status,'pending');assert.equal(Tracker.finish(g),undefined)
const stats=Wire.clean({kind:'stats',game,seat,data:{gameId:52,yourHero:M.hero,winner:seat,character:[{cardId:M.hero,numCopies:1},{cardId:'vox_necropolis',numCopies:1,cardName:'OMIT'}],turnResults:{turn_0:{turnNo:0,damageThreatened:'4',damageDealt:1}},fullLog:'OMIT',cardResults:[{cardId:b.hand[0],numCopies:2}]}})
g=Tracker.update(g,stats);assert.equal(Tracker.finish(g),undefined)
g=Tracker.update(g,frame({...raw,lastUpdate:17}));assert.equal(g.stats,null)
g=Tracker.update(g,frame({...raw,lastUpdate:18,turnPhase:{turnPhase:'OVER'}}))
assert.equal(Tracker.finish(g).result,'Finished')
g=Tracker.update(g,stats);const done=Tracker.finish(g)
assert.deepEqual(done.roster.gear,[{cardId:'vox_necropolis',numCopies:1}])
assert.deepEqual(Wire.clean(stats),stats)
assert.equal(done.result,'Win');assert.equal(done.cards[0].numCopies,2)
assert.equal(done.turns[0].metric.damageThreatened,4)
assert.equal(done.turns[0].metric.damageDealt,1)
assert(!JSON.stringify(done).includes('OMIT'))
assert.notEqual(Tracker.update(g,frame({...raw,initialLoad:{...initialLoad,gameGUID:'new-game-456'}})).key,done.key)
console.log('PASS  Seat, deck, privacy, deduplication, payments, takebacks and late stats')
const csv='========== PLAYER 2 ==========\nHero: Enigma\nResult,Winner\nTURN BY TURN BREAKDOWN\nTurn,Cards Played,Cards Blocked,Cards Pitched,Cards Discarded,Cards Left,Resources Used,Resources Left,Damage Threatened,Damage Dealt,Damage Blocked,Damage Prevented,Damage Taken,Life Gained,Total Value\n1,2,1,1,0,0,2,1,8,4,3,0,5,0,11\n'
const row=parseCSV(csv)[0]
assert.equal(row.turns[0].metric.damageDealt,4);assert(!row.turns[0].open)
assert.equal(row.seat,2)
console.log('PASS  CSV totals without invented hands')

const K={hero:'katsu_the_wanderer'}
const kb=board(['surging_strike_red','whelming_gustwave_red','snatch_red','head_jab_blue'],[K.hero,'mask_of_momentum','fyendals_spring_tunic','breaking_scales','snapdragon_scalers','harmonized_kodachi','harmonized_kodachi'])
const run=play(K.hero,kb)
assert(run.general&&run.uncertain)
assert.equal(run.lines[0].atk,15)
assert(run.lines[0].steps.some(s=>s.t.includes("Breaking Scales")))
assert.equal(play(K.hero,{...kb,gear:kb.gear.filter(c=>c.id!=="breaking_scales")}).lines[0].atk,14)
assert(run.lines[0].steps.some(s=>s.t.includes('Whelming Gustwave') && s.d.includes('Combo')))
const attack={...kb,gear:[{id:'bravo'}],hand:['command_and_conquer_red','pummel_red','wounding_blow_red','head_jab_blue']}
const line=fields=>play('bravo',{...attack,...fields}).lines[0]
assert.equal(line().atk,10)
assert.equal(line({legal:[]}).atk,0)
assert.equal(line({hand:['command_and_conquer_red'],ars:['head_jab_blue']}).atk,1)
const defense=play('bravo',{...attack,hand:['sink_below_red','wounding_blow_red'],hp:1},{incoming:7}).lines[0]
assert.equal(defense.block,7)
assert.match(defense.steps[0].t,/^Block/)
assert.match(defense.steps[1].t,/^Defense reaction/)
const newCard={id:'future_test_red',pitch:1,type:'AA',power:5,blockValue:3,cost:2}
assert.equal(play('new_hero',{...attack,hand:[newCard.id,'head_jab_blue']},{facts:[newCard]}).lines[0].atk,5)
assert.equal(play('new_hero',{...attack,hand:[newCard.id]}).lines,undefined)
assert.equal(play(M.hero,{...b,hand:attack.hand}).general,true)
assert(Object.keys(PrintedCards).length>=5400)
assert.equal(Cards.get('burn_up__shock_red').name,'Burn Up // Shock')
for(const id of Object.keys(PrintedCards))assert(Cards.printed(id).known,id)
console.log('PASS  General search, combos, defense reaction order, legal openings, arsenal and unfamiliar heroes')
const initial={hero:K.hero,stage:'lobby',format:'cc',cards:['snatch_red','snatch_red',newCard.id],
  gear:['harmonized_kodachi',{id:'harmonized_kodachi'},'NONE00'],inventory:['fate_foreseen_red'],
  facts:[{...newCard,extra:'OMIT'},{id:'extraneous',type:'AA'}],opponentDeck:'OMIT',authKey:'OMIT'}
const roster=d=>Wire.clean({kind:'roster',game,seat,data:d})
assert(!roster({...initial,stage:'other'}))
assert(!roster({...initial,cards:[]}))
const msg=roster(initial)
assert.deepEqual(Wire.clean(msg),msg)
assert.equal(msg.data.facts.length,1)
assert(!JSON.stringify(msg).includes('OMIT'))
const original=Roster.combine(null,msg.data,mockLink)
assert.equal(original.gear[0].numCopies,2)
assert.equal(Roster.count(original.cards),3)
const sub=roster({...initial,cards:['snatch_red',newCard.id,'fate_foreseen_red'],inventory:['snatch_red'],facts:[],stage:'submitted'})
const accepted=Roster.combine(original,sub.data,mockLink)
assert.equal(accepted.facts.length,1)
assert.equal(accepted.stage,'submitted')
assert.deepEqual(Roster.delta(accepted.base,accepted.cards).map(x=>x.diff).sort(),[-1,1])
assert.deepEqual(Roster.combine(accepted,msg.data,mockLink).cards,accepted.cards)
const event={seat,game,list:accepted,time:Date.now(),link:mockLink}
const match={...event,hero:K.hero,deck:mockLink,key:'match1'}
assert(!Roster.join({...match,seat:1},event))
assert(!Roster.join({...match,game:'9'},event))
assert(!Roster.join({...match,deck:'Y'},event))
assert(!Roster.join({...match,hero:'bravo'},event))
assert(!Roster.join(match,{...event,time:event.time-7201000}))
assert(Roster.join(match,event))
assert.equal(Roster.source(match),'Sideboard confirmed')
const rejoin={key:'match2',deck:match.deck,hero:match.hero}
Roster.fallback(rejoin,[match])
assert.equal(Roster.source(rejoin),'Previous match')
const other={key:'match3',deck:'Z',hero:match.hero}
Roster.fallback(other,[match])
assert(!other.roster)
rejoin.cards=[{cardId:'snatch_red',numCopies:3}]
assert.equal(Roster.source(rejoin),'Result list')
assert.deepEqual(Roster.rows(rejoin),rejoin.cards)
console.log('PASS  Lobby, gear, substitutions, privacy, game and deck isolation, labelled fallback and final list')

// Hexagore in the general evaluator. This must not depend on the name
// of the hero, whether the opponent is a bot or the number of the turn.
const L={hero:'levia_shadowborn_abomination'}
const H=Equipment.hex,wx='wrecker_romp_blue',gv='ghostly_visit_red'
const lb=board([gv,wx,'dread_screamer_red','beast_within_yellow'],[L.hero,H,'savage_sash'],{hp:40,debt:0,immune:false})
const equipped=(id,x={})=>({id,usable:1,checked:1,...x})
const kit=(...items)=>[equipped(L.hero),...items]
const onlyWeapon={...lb,gear:kit(equipped(H)),hand:[wx],r:0}
const tryL=(change={},params={})=>play(L.hero,{...onlyWeapon,...change},params)
const swings=answer=>answer.lines.some(l=>l.steps.some(s=>s.t.includes('Swing Hexagore')))
const uses=(answer,phrase)=>answer.lines[0].steps.some(s=>s.t.includes(phrase))
assert(!swings(play(L.hero,lb)))
assert.equal(play(L.hero,lb).lines[0].atk,6)
assert(uses(play(L.hero,lb),'Beast Within'))
for(const immune of [true,false]){
 for(const debt of [0,1,2,3,4,5,6,7,12]){
  const ans=tryL({immune,debt})
  assert.equal(ans.risk.damage,Math.max(0,6-debt))
  assert.equal(swings(ans),debt>=6)
  assert.equal(ans.lines[0].atk,debt>=6?6:0)
  assert.equal(ans.lines[0].endDebt,immune?0:debt)
 }
}
assert(!swings(tryL({hp:2,debt:4,immune:true})))
assert(tryL({hp:2,debt:4,immune:true}).risk.lethal)
assert(!swings(tryL({hp:4,debt:6,immune:false})))
assert(!swings(tryL({debt:6},{actions:[{kind:'Attack',id:H}]})))
for(const state of [{off:1},{face:'DOWN'},{usable:0},{onChain:1}]){
 assert(!swings(tryL({debt:6,gear:kit(equipped(H,state))})))
}
assert(!swings(tryL({debt:5,hand:['head_jab_red',wx],ap:2})))
assert(!swings(tryL({debt:4,hp:3},{incoming:1})))
assert(!swings(tryL({debt:null,gear:[{id:'levia_redeemed'},equipped(H)],ban:Array(6).fill(gv)})))
assert(!swings(tryL({debt:0,ban:Array(7).fill(gv)})))
const legacy=tryL({debt:undefined,ban:[...Array(5).fill(gv),'carrion_husk',wx,'unmapped_red']})
assert.equal(legacy.risk.source,'Visible cards')
assert.equal(legacy.risk.count,6)
assert(swings(legacy))
assert.equal(tryL({debt:null,ban:[gv,gv,wx,'carrion_husk']}).risk.damage,3)
const facts=[{id:'new_shadow_red',type:'AA',hasBloodDebt:true}]
assert.equal(tryL({debt:null,ban:['new_shadow_red']},{facts}).risk.damage,5)
const fromZone=tryL({debt:6,ban:['howl_from_beyond_red'],banPlays:['howl_from_beyond_red'],hand:['snatch_red'],r:4,ap:2})
// It is safe to swing first and then remove the sixth card from banish.
assert(uses(fromZone,'Howl')&&uses(fromZone,'Swing Hexagore'))
for(const l of fromZone.lines){
 const howl=l.steps.findIndex(s=>s.t.includes('Howl'))
 const swing=l.steps.findIndex(s=>s.t.includes('Swing Hexagore'))
 if(howl>=0&&swing>=0)assert(swing<howl)
}
assert(uses(tryL({ban:[gv],banPlays:[gv],debt:1}),'banish'))
console.log('PASS  Hexagore self-damage, end phase, early turns, activated weapon, late game and old snapshots')

const swatch={...raw,initialLoad:{...initialLoad,playerOriginalHero:L.hero},playerHealth:26,
 playerHand:[{cardNumber:wx,action:27}],playerEquipment:[card(L.hero),{cardNumber:H,action:3,powerValue:6},
 {cardNumber:'scabskin_leathers',action:3,blockValue:2,countersMap:{defense:-1}},
 {cardNumber:'fyendals_spring_tunic',action:3,countersMap:{energy:3}}],
 playerBanish:[{cardNumber:gv,action:14},card(gv),card(wx),{cardNumber:gv,overlay:1},
 {cardNumber:gv,facing:'DOWN'},{cardNumber:'carrion_husk',action:38},{cardNumber:gv,action:39}],
 myBloodDebtCount:'3',amIBloodDebtImmune:true,opponentBloodDebtCount:12}
const wireLevia=frame(swatch)
assert.deepEqual(Wire.clean(wireLevia),wireLevia)
assert(!JSON.stringify(wireLevia).includes('opponentBloodDebtCount'))
const seenBoard=Tracker.update(null,wireLevia).live.b
assert.equal(seenBoard.debt,3)
assert.equal(seenBoard.immune,true)
assert.equal(seenBoard.gear[2].defMod,-1)
assert.equal(seenBoard.gear[3].energy,3)
assert.deepEqual(seenBoard.ban,[gv,gv,wx])
assert.deepEqual(seenBoard.banPlays,[gv])
assert(!swings(play(L.hero,seenBoard)))
assert.equal(play(L.hero,{...seenBoard,debt:null}).risk.damage,4)
assert.equal(frame({...swatch,myBloodDebtCount:0}).data.myBloodDebtCount,0)
assert.equal(frame({...swatch,myBloodDebtCount:'-1'}).data.myBloodDebtCount,null)
const tunic=(energy,off=0)=>tryL({hand:[gv],gear:kit(equipped('fyendals_spring_tunic',{energy,off}))})
assert.equal(tunic(2).lines[0].atk,0)
assert.equal(tunic(3,1).lines[0].atk,0)
assert.equal(tunic(3).lines[0].atk,4)
const heroKit=(...a)=>kit(...a.map(x=>equipped(x)))
assert.equal(tryL({gear:heroKit('savage_sash',H),debt:6,hand:[],r:1}).lines[0].atk,0)
assert.equal(tryL({gear:heroKit('savage_sash'),hand:['pack_hunt_red'],r:1}).lines[0].atk,6)
assert.equal(tryL({gear:heroKit('goliath_gauntlet'),hand:['pack_hunt_red'],r:2}).lines[0].atk,8)
assert.equal(tryL({gear:heroKit('scabskin_leathers'),hand:['pack_hunt_red','pack_hunt_red'],r:4}).lines[0].atk,6)
const defendWith=(slot)=>tryL({hand:[],gear:kit(slot),hp:2},{incoming:6})
const husk=defendWith(equipped('carrion_husk'))
assert.equal(husk.lines[0].block,6)
assert.match(husk.lines[0].steps[0].d,/Banished/)
assert.equal(defendWith(equipped('scabskin_leathers',{defMod:-1})).shortfall.block,1)
for(const v of [{off:1},{face:'DOWN'},{onChain:1},{usable:0},{baseBlock:0}]){
 assert.equal(defendWith(equipped('carrion_husk',v)).shortfall.block,0)
}
const grave=gy=>tryL({hand:['dread_screamer_red','pack_hunt_red'],gear:kit(),r:4,gy})
assert.equal(grave([]).lines[0].atk,6)
assert.equal(grave([gv,gv,gv,wx]).lines[0].atk,6)
assert(grave([gv,gv,gv,wx]).lines.some(l=>l.steps.some(s=>s.d.includes('75.0%'))))
assert.equal(grave([gv,gv,wx]).lines[0].atk,12)
assert.equal(tryL({hand:['endless_maw_red'],r:3,gy:[gv,wx,gv]}).lines[0].atk,9)
console.log('PASS  Talishar fields, face-down and chain exclusions, armor wear, activation costs and graveyard conditions')

// Version 1.3. All 751 equipment and weapon IDs pass through the same
// catalogue, block, availability and main-phase paths as the review worker.
{
 const entries=Object.keys(PrintedCards).filter(id=>PrintedCards[id][5].split(',').some(t=>t==='E'||t==='W'))
 assert.deepEqual(Object.keys(GearBook.entries).sort(),entries.sort())
 const armor=entries.filter(id=>GearRules.isGear(Cards.printed(id)))
 assert.equal(armor.length,618)
 assert.equal(entries.length,751)
 const base={...kb,gear:[],hand:[],ars:[],r:0,hp:7,opp:7,attack:{id:'snatch_red'}}
 const inc=(gear,opts={},amount=6,hero='bravo')=>play(hero,{...base,gear:gear.map(x=>typeof x==='string'?equipped(x):x),...opts},{incoming:amount})
 let triggers=0
 for(const id of entries){
   const f=Cards.printed(id),slot=equipped(id,{canDefend:true}),tags=GearRules.tags(id)
   assert(tags.length&&tags.every(t=>typeof t==='string'),id)
   if(tags.includes('On defense')){assert(GearRules.tip(id),id);triggers++}
   const active=GearRules.defenseOptions(slot,f,base)
   for(const option of active)assert(Number.isFinite(option.n)&&option.n>0&&option.cost>=0,id)
   if(!GearRules.isGear(f)||f.def<0)assert(!active.length,id)
   if(GearRules.isGear(f)&&f.def>0)assert(active.length,id)
   for(const override of [{canDefend:false},{broken:true},{face:'DOWN'},{onChain:1}]){
     assert.deepEqual(GearRules.defenseOptions({...slot,...override},f,base),[],id)
   }
   for(const result of [inc([slot]),play('bravo',{...base,gear:[slot],hand:['snatch_red','head_jab_blue']})]){
     assert(result.lines?.length,id)
     for(const l of result.lines)assert([l.atk,l.r,l.block,l.heal].every(x=>Number.isFinite(x)&&x>=0)&&l.block<=6,id)
   }
   assert.equal(inc([{...slot,broken:1,off:1}]).lines[0].block,0,id)
 }
 console.log('PASS  '+armor.length+' equipment and '+(entries.length-armor.length)+' additional weapons · '+triggers+' identified defense triggers with guidance')
 const crown='crown_of_providence',red='sink_below_red',blue='head_jab_blue',snatch='snatch_red',blow='wounding_blow_red',cnc='command_and_conquer_red'
 const safe=(g,other={},n=2)=>inc(g,other,n).lines[0]
 for(const sample of [M,E,K,L]){
   const kit=[crown,sample.hero,...(sample===E?['cosmo_scroll_of_ancestral_tapestry']:[])]
   const cmp=inc(kit,{},2,sample.hero)
   assert.equal(cmp.lines[0].block,2,sample.hero)
   assert(cmp.lines.some(l=>l.equipment.includes(crown)))
   assert(cmp.lines.some(l=>!l.equipment.includes(crown)))
   if(sample===M||sample===E)assert(!cmp.general)
 }
 const open=board(['ominous_toll_red',red,'trot_along_blue'],[M.hero,'vox_necropolis',crown],{hp:10,opp:14})
 const scene={open,block:{b:{...open,hand:['ominous_toll_red'],ars:[red],hp:5,ap:0,attack:{id:cnc},legal:['ominous_toll_red']}}}
 const saved=play(M.hero,scene.block.b,{incoming:6})
 assert.deepEqual(saved.lines[0].cycle,{id:red,ars:true})
 assert.equal(saved.lines[0].block,2)
 assert.equal(saved.lines[0].atk,3)
 for(const line of saved.lines){
   assert(!line.steps.some(x=>/^(Defend|Defense reaction).*Sink Below/.test(x.t)))
   if(line.block<6)assert(!line.left.some(c=>c.ars))
 }
 const threatened=inc([crown],{hand:[blow],ars:[snatch],attack:{id:cnc}})
 for(const line of threatened.lines)if(line.block<6)assert(!line.steps.some(s=>s.t.includes('Attack · Snatch')))
 assert.equal(safe([crown],{hp:5,attack:{id:blow}},1).equipment.length,0)
 assert.equal(safe([crown],{hp:1},1).block,1)
 assert.equal(safe([crown],{hp:1,attack:{id:cnc,unpreventable:true}},2).block,2)
 const hand=[blow,blow,red]
 for(const x of inc([crown],{hand,attack:{id:'crush_the_weak_red',dominate:true}},10).lines)assert(x.block<=6)
 assert.equal(inc([crown],{hand,ars:[red],attack:{dominate:true},hp:1},10).lines[0].block,10)
 for(const x of inc([crown],{hand,attack:{overpower:true}},12).lines)assert(x.block<=9)
 assert(inc([crown],{attack:{restricted:true}},8).reason)
 assert.equal(safe(['ironhide_helm']).block,0)
 assert.equal(safe(['ironhide_helm'],{ars:[blue]}).block,0)
 assert.equal(safe(['ironhide_helm'],{r:1}).block,2)
 const pay=inc(['ironhide_plate','ironhide_legs'],{hand:[blue],legal:[],hp:1},4).lines[0]
 assert.equal(pay.block,4)
 assert.equal(pay.steps.filter(s=>s.t.startsWith('Pitch')).length,1)
 assert(!pay.left.length&&!pay.atk)
 assert.equal(safe(['rampart_of_the_rams_head'],{r:1}).block,1)
 assert.equal(safe(['arcanite_skullcap'],{opp:8}).block,2)
 assert.equal(safe(['arcanite_skullcap'],{opp:7}).block,1)
 assert.equal(safe(['helm_of_unity'],{hand:[blow],hp:1},5).block,5)
 assert.equal(inc(['helm_of_unity'],{ars:[red],hp:1},6).shortfall.block,5)
 assert.equal(safe(['parry_blade'],{attack:{id:'dawnblade'}}).block,2)
 assert.equal(safe(['parry_blade']).block,0)
 assert.equal(safe(['blade_beckoner_helm'],{attack:{id:'dawnblade'}}).block,2)
 assert.equal(safe(['quelling_robe'],{r:1}).block,1)
 assert.equal(safe(['quelling_robe'],{r:1,attack:{unpreventable:true}}).block,0)
 assert.equal(safe(['silken_shawl'],{attack:{prevention:1}}).block,1)
 assert.equal(safe(['empyrean_rapture']).block,0)
 assert.equal(safe(['nullrune_boots']).block,0)
 assert.equal(safe(['sunkwater_lookout'],{ars:[snatch],up:[snatch],hp:1},1).block,1)
 assert.equal(inc(['sunkwater_lookout'],{ars:[snatch],up:[],hp:1},1).shortfall.block,0)
 assert.equal(safe(['new_horizon'],{ars:[snatch],hp:1},2).lost,1)
 assert.equal(safe(['new_horizon'],{ars:[snatch],hp:1},2).atk,0)
 const enigma=inc(['cosmo_scroll_of_ancestral_tapestry'],{auras:[{id:'spectral_shield'}],attack:{prevention:1}},3,E.hero)
 assert.equal(enigma.lines[0].block,1)
 assert.equal(inc(['cosmo_scroll_of_ancestral_tapestry'],{auras:[{id:'spectral_shield'}],attack:{unpreventable:true}},3,E.hero).lines[0].block,0)
 const gearAtk=(ids,hand,r=0)=>play('bravo',{...base,gear:ids.map(id=>equipped(id)),hand,r}).lines[0]
 assert.equal(gearAtk(['blossom_of_spring'],['ghostly_visit_red']).atk,4)
 assert.equal(gearAtk(['heartened_cross_strap'],[cnc]).atk,6)
 assert.equal(gearAtk(['snapdragon_scalers'],[snatch,snatch]).atk,8)
 assert.equal(gearAtk(['snapdragon_scalers'],[cnc,cnc],4).atk,6)
 assert.equal(gearAtk(['cracker_jax'],[snatch]).atk,5)
 assert.equal(gearAtk(['gallantry_gold','dawnblade'],[],2).atk,4)
 assert.equal(gearAtk(['courage_of_bladehold','dawnblade'],[]).atk,3)
 assert.equal(gearAtk(['bulls_eye_bracers'],['sleep_dart_red'],1).atk,6)
 assert.equal(gearAtk(['red_liner'],['sleep_dart_red'],1).atk,5)
 console.log('PASS  Crown exchange, destroyed arsenal, survival, hand restrictions, paid defense, re-use, Ward, Quell, co-defense and equipment abilities')
 const pick=(hand,opts={})=>Arsenal.pick({...base,hand,...opts},[],true).id
 assert.equal(pick([blue,red]),red)
 assert.equal(pick([blue,red],{arsOptions:[blue]}),blue)
 assert.equal(pick([blue,red],{arsOptions:[]}),undefined)
 assert.equal(pick(['fiddlers_green_red']),undefined)
 assert.equal(pick(['mst000_inner_chi_blue']),undefined)
 assert.equal(pick([snatch],{ars:[red]}),undefined)
 assert.equal(pick([snatch],{ars:[red],gear:[{id:'new_horizon'}],up:[red]}),snatch)
 assert.equal(pick([snatch],{ars:[red],gear:[{id:'new_horizon'}],up:[]}),undefined)
 assert.equal(pick([snatch],{arsUnknown:true}),undefined)
 assert.equal(pick([snatch,'sleep_dart_red']),'sleep_dart_red')
 assert.equal(Arsenal.pick({...base,hand:[red],auras:[{id:'inertia'}]}).id,undefined)
 const end=play(M.hero,scene.open).lines[0]
 assert.equal(end.arsenal.id,red)
 assert.deepEqual(end.keep,['trot_along_blue'])
 const dup=Arsenal.plan({left:[{id:red},{id:red}]},base)
 assert.deepEqual(dup.keep,[red])
 const ar={...raw,playerArse:[],playerHand:[{cardNumber:red,action:4},{cardNumber:blue,action:0}],turnPhase:{turnPhase:'ARS'}}
 const snap=frame(ar)
 assert.deepEqual(Wire.clean(snap),snap)
 assert.deepEqual(snap.data.arsOptions,[red])
 const rec=Tracker.update(null,snap)
 assert.deepEqual(rec.turns[0].arsenal.arsOptions,[red])
 Tracker.update(rec,frame({...ar,lastUpdate:17,turnPhase:{turnPhase:'E'},playerArse:[{cardNumber:red,facing:'DOWN'}],playerHand:[card(blue)]}))
 assert.equal(rec.turns[0].arsenal.actual,red)
 assert(!Tracker.update(null,frame({...ar,havePriority:false})).turns[0].arsenal)
 const opp={...ar,turnPlayer:1,turnNo:1,turnPhase:{turnPhase:'B'},playerHand:[],playerEquipment:[card(M.hero),{cardNumber:crown,action:3,overlay:1,tapped:1}],
   activeChainLink:{attackingCard:{cardNumber:cnc},attackTarget:'Malice, Domina of the Dead',dominate:true,totalPower:6,totalDefense:0}}
 const initialFrame=frame(opp)
 assert.deepEqual(Wire.clean(initialFrame),initialFrame)
 const state=Tracker.update(null,initialFrame),defense=state.turns[0].block
 assert(defense.b.attack.dominate)
 assert.equal(play(M.hero,defense.b,{incoming:6}).lines[0].block,2)
 const next=Tracker.update(state,frame({...opp,chainLength:1,lastUpdate:25,activeChainLink:{...opp.activeChainLink,attackingCard:{cardNumber:snatch}}}))
 assert.equal(next.turns[0].moreBlocks[0].id,snatch)
 for(const x of [{action:0},{action:40},{action:3,onChain:true},{action:3,isBroken:true},{action:3,facing:'DOWN'}]){
   const f=Tracker.update(null,frame({...opp,playerEquipment:[card(M.hero),{cardNumber:crown,...x}]}))
   assert.equal(play(M.hero,f.live.b,{incoming:6}).lines[0].block,0)
 }
 console.log('PASS  Arsenal choices, legality, double projection, visible placement, availability and multi-attack capture')
}

// Both survival tests must pass on every displayed line, independent of mode.
{
 const defender=(hp,debt,power,hand,extra={})=>play(L.hero,board(hand,[L.hero],{hp,debt,attack:{id:'snatch_red'},...extra}),{incoming:power})
 const blow='wounding_blow_red',screamer='dread_screamer_red'
 const physical=defender(3,0,3,[blow])
 assert.equal(physical.life.direct,1)
 assert(physical.lines.length&&physical.lines.every(l=>l.block===3&&l.remaining===3))
 assert.equal(defender(3,0,3,[]).shortfall.status,'impact')
 const debt=defender(6,3,4,[blow],{immune:true})
 assert.equal(debt.life.direct,0)
 assert.equal(debt.life.required,2)
 assert(debt.lines.length&&debt.lines.every(l=>l.block>=2&&l.after>0))
 const failed=defender(5,3,2,[])
 assert.equal(failed.lines.length,0)
 assert.equal(failed.shortfall.status,'debt')
 assert.equal(failed.shortfall.missing,1)
 assert.equal(defender(1,1,1,[blow]).shortfall.status,'debt')
 assert.equal(defender(1,0,6,[],{gear:[{id:'carrion_husk',canDefend:true}]}).shortfall.status,'debt')
 assert.equal(defender(2,0,6,[],{gear:[{id:'carrion_husk',canDefend:true}]}).lines[0].after,1)
 assert.equal(defender(1,0,3,[],{gear:[{id:'crown_of_providence',canDefend:true}]}).shortfall.block,2)
 assert.equal(defender(3,3,1,[blow],{immune:true}).lines.length,0)
 assert.equal(tryL({hp:3,debt:3,immune:true}).lines[0].after,3)
 assert(!tryL({hp:3,debt:3,immune:false}).lines.length)
 assert.equal(tryL({hp:3,debt:3,immune:false,hand:[screamer],gy:[wx,gv,gv],r:2}).lines[0].after,3)
 assert.equal(tryL({hp:3,debt:3,immune:false,hand:[screamer],gy:[wx,gv,gv,gv],r:2}).lines.length,0)
 assert.equal(tryL({hp:1,debt:1,immune:false,hand:[],ban:[gv],banPlays:[gv],r:1}).lines[0].after,1)
 assert.equal(play('bravo',board([],[ 'bravo' ],{hp:2,debt:2})).shortfall.status,'debt')
 assert.equal(tryL({hp:2,debt:4,gear:kit({id:'levia_redeemed'})}).lines[0].endDebt,0)
 assert.equal(tryL({hp:2,debt:4,gear:kit({id:'blasmophet_levia_consumed'})}).lines[0].endDebt,0)
 assert.equal(tryL({hp:0,debt:0}).lines.length,0)
 assert.equal(Life.forecast({...lb,debt:6,immune:true},L.hero,1).debt,6)
 let checked=0
 for(const [who,h] of [[L.hero,[blow,wx]],['bravo',[blow,'sink_below_red']],[M.hero,['ominous_toll_red','dig_for_souls_red']],[E.hero,['fluid_motion_blue','spears_of_surreality_blue']]]){
   for(const hp of [1,2,4,8])for(const amount of [1,3,5,8,11])for(const debt of [0,1,3,7]){
     const x=play(who,board(h,[who,'crown_of_providence'],{hp,debt,attack:{id:'snatch_red'}}),{incoming:amount})
     assert(x.lines.length||x.reason)
     for(const l of x.lines){
       assert(l.remaining>0&&l.after>0&&l.endDebt>=debt&&l.block<=amount)
       assert(hp-Math.max(0,amount-l.block)-debt>0)
     }
     checked++
   }
 }
 console.log('PASS  '+checked+' survival positions, simultaneous lethal risks, banish exits, temporary immunity, Husk, demi-heroes')
}
{
 const id='1'.repeat(26)
 const d=Decks.parse({url:id,text:'Name: Training\nHero: Bravo\nFormat: Silver Age\nArena\n1x Ironrot Plate\n1x Anothos\nDeck\n3x Wounding Blow (red)\n2x Wounding Blow (yellow)\n2x Wounding Blow (blue)\nInventory\n1x Ironrot Helm'})
 assert.equal(d.hero,'bravo')
 assert.equal(d.gear.length,2)
 assert.equal(d.inventory.length,1)
 assert.deepEqual(Decks.stats(d.cards).pitches,[0,3,2,2])
 assert.deepEqual(Decks.stats(d.cards).costs,[7,0,0,0,0,0])
 assert.equal(Decks.resolve('','AMX007'),'crankshaft_red')
 assert.equal(Decks.link('https://notfabrary.net/decks/'+id),'')
 assert.equal(Decks.link('https://fabrary.net/decks/'+id+'?notSaved=1'),id)
 assert.equal(Decks.parse({text:'Deck\n2x not a card (red)'}).missing.length,1)
 const g={key:'x',deck:id,hero:'bravo',opp:'kano',format:'sage',turns:[{actions:[],incoming:[],metric:{damageTaken:6}}]}
 assert(!Decks.attach({...g,hero:'katsu'},[d]))
 assert(!Decks.attach({...g,deck:'Y'},[d]))
 assert(Decks.attach(g,[d]))
 assert.equal(Roster.source(g),'Saved list')
 assert(!g.roster.gear.length)
 assert.equal(Decks.fromGame(g),undefined)
 const advice=Tuning.suggest(g)
 assert(advice.picks[0].id.startsWith('nullrune_'))
 assert(advice.picks.every(p=>PrintBook.legal[p.id]&2))
 assert(advice.picks.every(p=>!d.cards.some(c=>c.cardId===p.id)))
 const scenario={...g,format:'cc',opp:'bravo_showstopper',hero:L.hero,roster:{...g.roster,gear:Roster.tally(['ironrot_helm']),inventory:Roster.tally(['crown_of_providence','pack_hunt_red'])},turns:[{incoming:[{id:'command_and_conquer_red',power:6}],open:{...lb,debt:3}}]}
 const options=Tuning.suggest(scenario)
 assert.equal(options.picks[0].id,'crown_of_providence')
 assert.equal(options.picks[0].replace,'ironrot_helm')
 assert(options.picks.some(p=>p.id==='pack_hunt_red'&&p.local))
 assert(!options.picks.some(p=>Cards.printed(p.id).kind==='DR'))
 const other=Decks.combine([d],{...d,source:'Talishar',cards:[]})
 assert.deepEqual(other,[d])
 let heroes=0
 for(const hero of Object.keys(PrintBook.hero)){
   const t=Tuning.suggest({...scenario,hero,format:'cc'})
   assert(t.picks.some(x=>x.armor)&&t.picks.some(x=>!x.armor))
   const result=play(hero,board(['wounding_blow_red'],[hero],{hp:2,debt:0}),{incoming:3})
   assert(result.lines.length&&result.lines.every(l=>l.remaining>0))
   heroes++
 }
 console.log('PASS  weighted imports, deck isolation, format and inventory suggestions, '+heroes+' hero IDs with common defense fixture')
}

// A payment belongs to one declaration. Never promote it to a setup step.
{
 const seq=(hero,hand,gear=[],extra={},incoming=0)=>play(hero,board(hand,gear,extra),{incoming}).lines[0].steps.map(x=>x.t)
 const two=seq('bravo',['raging_onslaught_red','wounding_blow_yellow','snatch_red'])
 assert.match(two[0],/^Attack · Raging Onslaught/)
 assert.equal(two.length,3)
 assert(two.slice(1).every(t=>t.startsWith('Pitch ')))
 const reaction=seq('bravo',['command_and_conquer_red','pummel_red','wounding_blow_yellow','head_jab_blue'])
 assert.deepEqual(reaction.map(t=>t.split(' ')[0]),['Attack','Pitch','React','Pitch'])
 const dr=seq('bravo',['unmovable_red','head_jab_blue'],[],{hp:1},7)
 assert.match(dr[0],/^Defense reaction/)
 assert.match(dr[1],/^Pitch /)
 const quell=seq('bravo',['head_jab_blue'],['quelling_robe'],{hp:1,legal:[]},1)
 assert.match(quell[0],/^Quell/)
 assert.match(quell[1],/^Pitch /)
 const floating=seq('bravo',['raging_onslaught_red'],[],{r:3})
 assert.equal(floating.length,1)
 assert.match(floating[0],/^Attack/)
 for(const [who,h,kit,extra,first] of [
   [L.hero,['wrecker_romp_blue'],[H],{debt:6},/^Swing Hexagore/],
   [M.hero,['rally_the_coast_guard_red','trot_along_blue'],[],{},/^Attack · Rally/],
   [E.hero,['spectral_manifestations_red','spears_of_surreality_blue'],['cosmo_scroll_of_ancestral_tapestry'],{},/^Play Spectral/]
 ]){
   const steps=seq(who,h,kit,extra)
   assert.match(steps[0],first)
   assert.match(steps[1],/^Pitch /)
 }
 console.log('PASS  Declare before pitching, multiple payments, floating resources, weapons, Quell and reactions')
}
{
 const ids=Object.keys(PrintBook.hero)
 const roster={cards:Roster.tally(['wounding_blow_red','wounding_blow_red','wounding_blow_blue']),inventory:Roster.tally(['crown_of_providence','nullrune_gloves','sink_below_red','raging_onslaught_red','wrecker_romp_blue']),gear:Roster.tally(['ironrot_helm'])}
 const g={hero:'bravo_showstopper',format:'cc',roster}
 const before=JSON.stringify(g)
 for(const id of ids){
   const p=Matchup.build(g,id)
   assert.equal(p.level,'Hero guide',id)
   assert(p.plan&&p.reply&&p.board&&p.trim)
   for(const x of p.picks){
     assert(roster.inventory.some(r=>r.cardId===x.id))
     assert.notEqual(x.id,'wrecker_romp_blue')
     if(x.out&&!x.gear)assert.equal(Cards.printed(x.id).pitch,Cards.printed(x.out).pitch)
   }
 }
 assert.equal(JSON.stringify(g),before)
 assert(Matchup.build(g,'kano').picks.some(x=>x.id==='nullrune_gloves'))
 assert(Matchup.build(g,'prism').picks.some(x=>x.id==='raging_onslaught_red'))
 assert(Matchup.build(g,'levia').picks.some(x=>x.id==='sink_below_red'&&x.out==='wounding_blow_red'))
 assert(Matchup.build(g,'dorinthea').picks.some(x=>x.id==='crown_of_providence'&&x.out==='ironrot_helm'))
 assert(!Matchup.build({...g,format:'sage'},'levia').picks.some(x=>['crown_of_providence','sink_below_red'].includes(x.id)))
 assert.equal(Matchup.build({hero:'levia'},'kano').picks.length,0)
 assert.equal(Matchup.build(g,'unmapped_future_hero').level,'General guide')
 assert.notEqual(Matchup.profile('dorinthea').plan,Matchup.profile('dorinthea_quicksilver_prodigy').plan)
 const m=Wire.clean({kind:'opponent',game:'71',seat:1,data:'LEVIA',theirName:'OMIT'})
 assert.deepEqual(Wire.clean(m),m)
 assert(!JSON.stringify(m).includes('OMIT'))
 console.log('PASS  '+ids.length+' matchup profiles, inventory, format, slot and pitch checks, opponent projection')
}
{
 const g={key:'a',hero:'bravo_showstopper',opp:'levia_shadowborn_abomination',deck:'deckA',format:'cc',result:'Loss',turns:[{n:2,incoming:[{id:'command_and_conquer_red',power:6}]}],roster:{cards:Roster.tally(['wounding_blow_blue']),inventory:Roster.tally(['snatch_red'])}}
 const d={deck:g.deck,hero:g.hero,format:g.format}
 const options=Rematch.ideas(g,d)
 assert(options.some(x=>x.armor)&&options.some(x=>!x.armor))
 assert.equal(Rematch.focus(g).n,2)
 assert(options.every(x=>!x.local&&Cards.printed(x.id).kind!=='DR'))
 assert(!Rematch.ideas(g,{...d,inventory:Roster.tally(options.map(x=>x.id))}).some(x=>options.some(y=>x.id===y.id)))
 assert.equal(Rematch.ideas({...g,format:'draft'},d).length,0)
 const trend=Rematch.trends(d,[g,{...g,key:'b'},{...g,format:'sage'},{...g,hero:'levia'},{...g,deck:'deckB'}])
 assert.equal(trend.total,2)
 assert(trend.items.length>=2)
 console.log('PASS  rematch ideas, reaction restrictions, linked inventory, format and history isolation')
}
{
 const v=frame({...raw,turnPlayer:1,turnNo:3,turnPhase:{turnPhase:'A'},lastPlayedCard:{cardNumber:'pummel_red',controller:1},
 activeChainLink:{attackingCard:{cardNumber:'wounding_blow_red',controller:1},activeOnHits:true,totalPower:8,reactions:[
 {cardNumber:'pummel_red',controller:1},{cardNumber:'sink_below_red',controller:2},{cardNumber:'CardBack',controller:2},{cardNumber:'secret',controller:1,facing:'DOWN'}]}})
 assert.deepEqual(Wire.clean(v),v)
 assert.equal(v.data.lastPlayedCard,null)
 assert.equal(v.data.activeChainLink.reactions.length,2)
 const sample=Tracker.update(null,v)
 const rows=sample.turns[0].visible
 assert(rows.some(x=>x.id==='pummel_red'&&x.side==='them'&&x.against==='wounding_blow_red'))
 assert(rows.some(x=>x.id==='sink_below_red'&&x.side==='you'))
 assert(rows.some(x=>x.id==='wounding_blow_red'&&x.hit))
 assert(!JSON.stringify(rows).includes('secret'))
 require('../lib/faces.js')
 assert(Faces.pummel_red[0]&&Faces.pummel_red[1].includes('discard'))
 console.log('PASS  public reaction attribution, active on-hit, hidden cards and reference text')
}
{
 const dt='dead_threads',bw='breaking_scales',bb='ironrot_helm'
 const defend=(kit,hp=20,incoming=1,extra={})=>play(M.hero,board([],[],{gear:kit.map(id=>equipped(id)),hp,attack:{id:'snatch_red'},...extra}),{incoming})
 for(const locked of [false,true]){
   assert.deepEqual(defend([bb,'braveforge_bracers'],20,1,{locked}).lines[0].equipment,['braveforge_bracers'])
   for(const kit of [[bb,bw],[bw,bb]])assert.deepEqual(defend(kit,20,1,{locked}).lines[0].equipment,[bw])
   assert.deepEqual(defend([dt],20,1,{locked}).lines[0].equipment,[])
   assert.deepEqual(defend([dt],1,1,{locked}).lines[0].equipment,[dt])
   assert.deepEqual(defend([dt,bb],1,1,{locked}).lines[0].equipment,[bb])
   assert.equal(defend([dt,bw],1,2,{locked}).lines[0].block,2)
 }
 assert(defend([dt],1,1,{hand:['wounding_blow_red']}).lines.every(l=>!l.equipment.includes(dt)))
 assert(defend([dt],1,1).notes.some(x=>x.includes('Emergency')))
 console.log('PASS  Battleworn priority, Dead Threads protection and emergency blocks')
}
{
 const ids=Object.keys(PrintedCards).filter(id=>id.startsWith('restless_')&&Cards.printed(id).sub.includes('Ally'))
 assert.equal(ids.length,11)
 for(const id of ids){
   const b=board([id],[M.hero])
   assert.match(Arsenal.pick(b).reason,/Leave arsenal open/)
   assert.equal(Arsenal.pick({...b,hand:[id,'sink_below_red'],arsOptions:[id]},[],true).id,undefined)
   const mixed=Arsenal.pick({...b,hand:[id,'sink_below_red']},[],true)
   assert.equal(mixed.id,'sink_below_red')
   assert(!mixed.others.includes(id))
   assert.deepEqual(Arsenal.plan({left:[{id}]},b).keep,[id])
 }
 assert.equal(Arsenal.pick(board(['restless_bones_red'])).id,'restless_bones_red')
 console.log('PASS  11 Restless allies held for discard in live and projected arsenal choices')
}
for(const heroId of Object.keys(PrintBook.hero)){
 const tips=Matchup.styles[Matchup.profile(heroId).archetype]
 assert.ok(tips?.length===3 && tips.every(t=>t.length>20))
}
assert.equal(Matchup.profile('aurora').archetype,'Aggro')
assert.equal(Matchup.profile('arakni_huntsman').archetype,'Fatigue')
assert.equal(Matchup.profile('malice').archetype,'Board')
console.log('PASS  Matchup style coverage and counters')
for(const f of ['cc','sage','ll','blitz','commoner']){
 const tally={}
 for(const id of Object.keys(PrintBook.hero)){
   const state=Matchup.status(id,f)
   tally[state]=(tally[state]||0)+1
 }
 console.log(f,JSON.stringify(tally))
}
for(const id of ['briar','oldhim','chane','oscilio'])assert.equal(Matchup.status(id,'Silver Age'),'Benched')
for(const id of ['oscilio_scion_of_the_third_age','malice','viserai_between_worlds'])assert.equal(Matchup.status(id,'sage'),'Legal')
assert.equal(Matchup.status('malice_domina_of_the_dead','cc'),'Legal')
assert.equal(Matchup.status('viserai_rune_blood','cc'),'Living Legend')
assert.equal(Matchup.status('viserai_rune_blood','ll'),'Legal')
assert.equal(Matchup.status('viserai_the_forsaken','cc'),'Legal')
assert.equal(Matchup.status('viserai_usurper','cc'),'Reverse face')
assert.equal(Matchup.status('unknown','cc'),'Unverified')
assert.equal(Matchup.status('vyle','cc'),'Unreleased')
assert.equal(PrintBook.legal.decimator_great_axe&3,0)
assert.equal(PrintBook.legal.flying_kick_red&2,0)
