// Only the equipped board belongs here. Lobby inventory is not a source of
// activations. These functions are shared by the search and the deck viewer.
(() => {
 const hex='hexagore_the_death_hydra'
 const levias=new Set(['levia','levia_shadowborn_abomination'])
 const faced=s=>s&&!s.off&&!s.onChain&&s.face!=='DOWN'
 const canUse=s=>faced(s)&&!!s.usable
 const printedDefense=(slot,c)=>Math.max(0,(slot.baseBlock??c.def)+(slot.defMod||0))
 const printedPower=(slot,c)=>Math.max(0,(slot.basePower??c.power)+(slot.n||0))
 function blood(b,get,hero){
   const current=b.gear.find(s=>!s.broken&&s.face!=='DOWN'&&get(s.id).kind==='D')?.id||
     b.gear.find(s=>!s.broken&&get(s.id).kind==='C')?.id||hero
   const levia=levias.has(current)
   const redeemed=current==='levia_redeemed'
   // Action-phase damage is separate from loss of life at the end of the turn.
   // Levia, Redeemed removes the keyword. Regular Levia does not do that here.
   const reported=Number.isInteger(b.debt)&&b.debt>=0
   const shown=(b.ban||[]).map(get)
   const count=redeemed?0:reported?b.debt:shown.filter(c=>c.debt).length
   const source=redeemed?'Redeemed':reported?'Talishar':'Visible cards'
   const slot=b.gear.find(s=>s.id===hex)
   const damage=Math.max(0,6-count)
   return {count,source,levia,redeemed,replace:current==='blasmophet_levia_consumed',immune:b.immune===true,immuneKnown:b.immune!=null,
     equipped:!!slot,available:faced(slot)&&(!slot.checked||!!slot.usable),
     damage,lethal:damage>0&&damage>=b.hp,power:slot?printedPower(slot,get(hex)):6,
     unknown:!reported&&!redeemed&&shown.some(c=>!c.known)}
 }
 const tags=id=>Object.hasOwn(GearBook.entries,id)?GearBook.entries[id]:[]
 const isGear=c=>c.kind.split(',').includes('E')
 const isWeapon=c=>c.kind.split(',').includes('W')
 const crown='crown_of_providence'
 const paid={phantasmal_footsteps:1,rampart_of_the_rams_head:1,heavy_industry_ram_stop:1,toby_jugs:2,vambrace_of_determination:1}
 const priceBoost=id=>id.startsWith('ironhide_')?2:paid[id]||0
 const tips={
  boneseer_skullcap:'Reveal your top card and bottom it if below 6 power.',
  corrupted_crown:'You can banish from hand for +1 defense. Check the Blood Debt consequences.',
  circlet_of_eternal_end:'You may flip a card face-down in the attacking hero’s banish zone.',
  quickdigit_assemblers:'You may put a zero-cost item from hand into play for +1 defense.',
  reach_of_the_abyss:'Check the banishment of defending cards at chain close.',
  brainwave_reformer:'Destroy as an instant to flip your hero.',
  puredew_panacea:'Destroy to cure a disease and gain one life if successful.',
  stimtek_vest:'Check Uzuri’s resource option on completing a contract.',
  murder_sprees:'Destroy to gain an action point on your next completed contract this turn.',
  hot_top:'Against a weapon, you may put a graveyard attack reaction on top of your deck.',
  adaptive_plating:'You may destroy an item for two more defense. The estimate keeps your item.',
  attention_grabbers:'Check for a suspense counter you can remove for two more defense.',
  barkskin_of_the_millennium_tree:'Four banished Earth cards generate an Embodiment of Earth.',
  base_of_the_mountain:'Defense scales with defending actions. Resolve banished defenders manually.',
  blunt_retort:'Consider removing a power counter from the attacking weapon.',
  bone_puppetry:'Returning an ally also costs your hand at the end phase. Decline to preserve your return attack.',
  boots_to_the_boards:'Spend up to three resources for that many Toughness tokens.',
  bracers_of_bellonas_grace:'Charging yellow generates Courage.',
  breaker_helm_protos:'Trading a Hyper Driver can add 1 defense and a draw.',
  buzzard_helm:'Draw and randomly discard. A 6+ power discard increases defense by one. Recheck your hand.',
  cogwerx_tinker_rings:'Blocking generates a Golden Cog.',
  crown_of_frozen_thoughts:'The attacking hero freezes until your next turn begins.',
  evo_magneto_blue_equip:'Destroy an underlying card to take an opposing item costing at most one.',
  face_purgatory:'Pair attack and non-attack actions in the block for a draw and an opposing discard.',
  flash_of_brilliance:'Discarding Lightning can return your aura to hand.',
  gauntlets_of_iron_will:'The next power gain on this link is reduced by one.',
  golden_glare:'Two yellow cards defending alongside this generate Gold.',
  heavy_industry_surveillance:'The optional banish adds 1 defense on a Mechanologist card. No bonus assumed.',
  helm_of_halos_grace:'Charging yellow allows a draw.',
  helm_of_safe_haven:'A revealed attack action joins the block and forces a discard. Recheck after the reveal.',
  helm_of_the_adored:'Triggers a cheer.',
  helmsmans_peak:'Inspect the top card of your deck.',
  hornets_sting:'Reveal your top card. An arrow deals one damage. Otherwise bottom the card.',
  horns_of_the_despised:'Triggers a boo.',
  ironfist_revelation:'You can turn an arsenal card with crush face-up for a power counter.',
  kabuto_of_imperial_authority:'Stops further weapon attacks this turn.',
  light_fingers:'A Thief can steal Gold from the attacker.',
  mask_of_deceit:'Expect an Agent of Chaos change. Marking allows a choice.',
  mask_of_wizened_whiskers:'Move a combo card from graveyard to the bottom of the deck.',
  ollin_ice_cap:'Pair with Ice to give the attacker Frostbite.',
  root_bound_trunks:'Pair with an aura card to create an Embodiment of Earth.',
  soulbond_resolve:'Charging can prevent one on the first damage event. Check timing.',
  starlight_striders:'Reveal an instant to generate an Embodiment of Lightning.',
  stonewall_gauntlet:'Against a buffed attack, reduce opposing power by one for this chain. Verify the base.',
  stonewall_impasse:'Winning the clash adds one defense. No win assumed.',
  stride_of_reprisal:'Get a Crouching Tiger in hand when blocking.',
  tectonic_crust:'Pair with Earth to generate Seismic Surge.',
  trench_of_watery_depths:'You may pitch blue from your graveyard.',
  tricorn_of_saltwater_death:'You may trade a watery grave card for a draw.',
  two_faced:'The attacker draws, then you pick a card from their hand to discard.',
  virtuoso_bodice:'Removing a suspense counter can generate two resources.',
  warpath_of_winged_grace:'Charging yellow generates Quicken.',
  washed_up_wave:'Discard or destroy your top card. Watery grave grants 2 defense. No reveal assumed.',
  wayfinders_crest:'Check the top card of either deck.',
  zap_clappers:'Showing an instant can deal one arcane damage to the attacker.',
  breaking_scales:'Destroy for +1 on an attack action with combo.',
  fleet_foot_sandals:'Destroy for go again on an attack with base power one or lower.',
  tide_flippers:'Destroy for go again on an attack action with base power two or lower.',
  stalkers_steps:'Destroy for go again on a stealth attack.',
  courage_of_bladehold:'Destroy to discount sword attacks by one resource this turn.',
  bulls_eye_bracers:'Load an arrow from hand into an empty arsenal for +1 power this turn.',
  cracker_jax:'Destroy for +1 on your next attack action card.',
  gallantry_gold:'Pay one and destroy for +1 on weapon attacks this turn.',
  robe_of_rapture:'This action gains three resources without go again.',
  quickdodge_flexors:'Wait for reactions. Pay one to defend for base two and destroy at end of turn.',
  
  crown_of_providence:'When blocking, optionally bottom a card from hand or arsenal and draw one. The new card is unknown. Crown breaks when the chain closes.',
  carrion_husk:'Banished after defending. Adds Blood Debt. At 13 life or less it is banished at the start of your turn.',
  arcanite_skullcap:'One extra defense and Arcane Barrier 3 only while behind on life.',
  fyendals_spring_tunic:'Three energy counters can pay for one resource. Blocking costs the Tunic when the chain closes.',
  scabskin_leathers:'A roll of 1 loses your action. No favorable roll is assumed.',
  hooves_of_the_shadowbeast:'After banishing a card with 6+ power, consider destroying these for an action point.',
  apex_bonebreaker:'Pair with a defender of 6+ power to create Might.',
  scowling_flesh_bag:'Blocking triggers intimidate. No lost opponent damage is assumed.',
  carrion_crown:'Discard an ally and destroy the Crown for a draw with go again. Check Dead Threads afterward.',
  dead_threads:'Tap for one resource after an ally enters your graveyard this turn. A block can cost you this effect.',
  new_horizon:'A face-up card unlocks the extra slot. Destruction clears your arsenal.',
  crown_of_seeds:'Once per turn, pay one and bottom a face-down arsenal card to draw and prevent the next 1 damage.',
  trench_of_sunken_treasure:'Once per turn, bottom a face-down arsenal card for one resource.',
  blossom_of_spring:'Destroy for one resource with go again.',
  heartened_cross_strap:'Destroy to reduce the next attack action card by two resources.',
  snapdragon_scalers:'Destroy in the reaction step to give an attack action costing at most one go again.',
  savage_sash:'Destroy for a one-resource discount on each 6+ power attack action this turn.',
  goliath_gauntlet:'Destroy to give the next attack action costing at least two an extra 2 power.',
  phantasmal_footsteps:'Pay one when defending for base 1. Check destruction against a non-Illusionist attack of 6+ power.',
  stalagmite_bastion_of_isenloft:'Creates Frostbite for the attacker when defending.',
  traverse_the_universe:'When defending, search for Inner Chi and shuffle. The search is outside the return estimate.',
  robe_of_resourcefulness:'Gain two resources when this leaves the arena.',
  balance_of_justice:'Preserve the draw option if the opponent is likely to draw twice.',
  civic_duty:'Blocking gives another hero Vigor.',civic_peak:'Blocking lets another hero draw.',
  civic_steps:'Blocking gives another hero Quicken.',civic_guide:'Blocking gives another hero Might.',
  hexagore_the_death_hydra:'Attacking deals 6 damage to you minus your banished cards with Blood Debt, minimum zero.'
 }
 function tip(id){
   if(tips[id])return tips[id]
   if(priceBoost(id))return 'On defense, pay 1 for +'+priceBoost(id)+' defense.'+(id.startsWith('ironhide_')||id==='vambrace_of_determination'?' Breaks after paying.':'')
   if(id.startsWith('sunkwater_'))return 'Bottom a face-up arsenal card to draw and gain 1 defense.'
   if(id.endsWith('_of_unity')&&tags(id).includes('Co-defense'))return 'Declare alongside a card from hand for +1 defense.'
   if(id.startsWith('blade_beckoner_'))return 'One extra defense against a weapon attack.'
   return ''
 }
 function canBlock(s){
   if(s.broken||s.onChain||s.face==='DOWN')return false
   // During B, Talishar's explicit action 3 permits a block even on tapped armor.
   return s.canDefend!=null?s.canDefend:canUse(s)
 }
 function bonus(id,b){
   const count=k=>(b.auras||[]).filter(s=>s.id===k).length
   const has=k=>Number(count(k)>0)
   if(id==='arcanite_skullcap')return Number(b.hp<b.opp)
   if(id==='arcanite_fortress')return b.gear.filter(s=>!s.broken&&s.face!=='DOWN'&&s.id.includes('arcanite')&&isGear(Cards.printed(s.id))).length
   if(id==='blazen_yoroi')return b.chain>=3?4:0
   if(id.startsWith('olde_leather_'))return b.attack?.number>=2?2:0
   if(id==='parry_blade'||id.startsWith('blade_beckoner_'))return isWeapon(Cards.printed(b.attack?.id))?(id==='parry_blade'?2:1):0
   if(id.endsWith('_of_lignum_vitae'))return Number((b.ban||[]).filter(k=>GearBook.earth.includes(k)).length>=4)
   if(id==='unyielding_grip')return b.hand.length===0?3:0
   if(id==='beckon_applause')return has('agility')+has('vigor')
   if(id==='raw_meat')return has('agility')+has('might')
   if(id==='stand_ground')return has('might')+has('vigor')
   if(id==='laughing_knee_slappers')return has('might')*has('vigor')*2
   if(id==='strong_stomach_for_adversity')return has('confidence')*has('might')*2
   if(id==='tough_leather_boots')return has('toughness')*has('vigor')*2
   if(id==='plate_of_tough_love')return has('confidence')*has('toughness')*2
   if(id==='silverstride_dodgers')return has('flurry')
   if(id==='basalt_boots')return has('seismic_surge')
   if(id==='tremor_of_resistance')return has('seismic_surge')*2
   if(id==='testament_of_valahai')return count('seismic_surge')>=6?4:count('seismic_surge')>=3?2:0
   return 0
 }
 function defenseOptions(slot,c,b){
   if(!isGear(c)||!canBlock(slot))return []
   const id=c.key,traits=tags(id)
   if(traits.includes('Restricted block')&&slot.canDefend!==true)return []
   if(c.def<0&&slot.baseBlock==null)return []
   const extra=bonus(id,b)
   const base=slot.baseBlock??c.def
   const before=Math.max(0,base+extra+(slot.defMod||0))
   const options=[],boost=priceBoost(id)
   const faceUp=id.startsWith('sunkwater_')&&b.up?.find(k=>b.ars.includes(k))
   if(id.startsWith('sunkwater_')&&!faceUp)return []
   for(const cost of boost?[0,1]:[0]){
     const n=cost&&id==='phantasmal_footsteps'?1:Math.max(0,base+extra+(slot.defMod||0)+cost*boost+Number(!!faceUp))
     if(!n||(cost&&n<=before))continue
     const detail=[]
     let wear=0,broken=false
     if(faceUp)detail.push('bottom '+Cards.name(faceUp,true)+' from arsenal · draw 1, unscored')
     if(extra)detail.push('+'+extra+' from the board')
     if(cost)detail.push('pay 1 when it defends')
     if(id==='carrion_husk'){detail.push('Banished when the chain closes · adds Blood Debt');wear=n;broken=true}
     else if(traits.includes('Blade Break')||cost&&(id.startsWith('ironhide_')||id==='vambrace_of_determination')){
       detail.push('Destroyed when the chain closes');wear=n;broken=true
     }else if(traits.includes('Guardwell')){detail.push('Loses its remaining defense');wear=n}
     else if(traits.includes('Temper')||traits.includes('Battleworn')){
       broken=traits.includes('Temper')&&n<=1
       detail.push(broken?'Final Temper block':'Loses 1 defense');wear=1
     }
     if(!faceUp&&id!==crown&&tip(id)&&!cost&&id!=='carrion_husk')detail.push(tip(id))
     else if(traits.includes('On defense')&&id!==crown&&!cost&&!tip(id))detail.push('Check the defense trigger')
     const reserve=(id==='fyendals_spring_tunic'?(slot.energy||0)*0.45:0)+(id.startsWith('civic_')?1.6:0)
     options.push({id,name:c.name,n,cost,faceUp,note:detail.join(' · '),wear,broken,reserve,unity:id.endsWith('_of_unity')&&traits.includes('Co-defense')})
   }
   return options
 }
 // No defense reaction cards on these links. A reaction ability on equipment
 // is a separate rule and never gets added as a card from hand.
 function noReaction(b){
   return /^(command_and_conquer|back_stab|wreck_havoc|widowmaker|evasive_nageboshi)_(red|yellow|blue)$/.test(b.attack?.id||'')||
     (b.effects||[]).includes('imperial_seal_of_command')
 }
 function declare(b,s,c,ars,dr){
   const action=/^(?:A|AA)$/.test(c.kind)
   if(dr&&noReaction(b))return
   if(b.attack?.partial&&!ars&&(b.attack.dominate||action&&b.attack.overpower)&&(dr||!Array.isArray(b.legal)))return
   if(!dr&&(s.reacted||ars||(Array.isArray(b.legal)&&!b.legal.includes(c.key))))return
   if(!ars&&b.attack?.dominate&&s.handBlocks)return
   if(action&&b.attack?.overpower&&s.actionBlocks)return
   return {handBlocks:(s.handBlocks||0)+Number(!ars),actionBlocks:(s.actionBlocks||0)+Number(action),
     declared:(s.declared||0)+Number(!ars&&!dr),reacted:!!(dr||s.reacted)}
 }
 const activationIds=new Set(['savage_sash','goliath_gauntlet','fyendals_spring_tunic','heartened_cross_strap','blossom_of_spring','garland_of_spring','popped_collar_polo','buccaneers_bounty','fleet_foot_sandals','snapdragon_scalers','stalkers_steps','tide_flippers','breaking_scales','cracker_jax','courage_of_bladehold','gallantry_gold','bulls_eye_bracers','glidewell_fins','death_dealer','red_liner','dreadbore','voltaire_strike_twice'])
 const specialistIds=new Set(['dead_threads','appalling_bearers','danse_macabre','undead_grasp','reach_beyond_the_grave','vox_necropolis','uphold_tradition','cosmo_scroll_of_ancestral_tapestry','silent_stilettos'])
 function coverage(c){
   const parts=[],id=c.key
   if(isGear(c)&&c.def>=0)parts.push('physical defense and wear')
   if(isWeapon(c)&&c.weaponPrice>=0)parts.push('basic swing')
   if(id===crown)parts.push('optional exchange')
   if(id==='new_horizon'||id.startsWith('sunkwater_'))parts.push('arsenal interaction')
   if(priceBoost(id))parts.push('paid defense')
   if(id.endsWith('_of_unity')&&tags(id).includes('Co-defense'))parts.push('Unity')
   if(tags(id).some(x=>/^(Quell|Ward) [1-9]$/.test(x)))parts.push('prevention')
   if(activationIds.has(id))parts.push('selected ability in general search')
   if(specialistIds.has(id))parts.push('hero-specific ability')
   return (parts.length?'Compared in supported positions · '+parts.join(', ')+'.':'Reference only.')+
     (tags(id).includes('On defense')&&id!==crown&&!priceBoost(id)&&!parts.includes('Unity')&&!id.startsWith('sunkwater_')&&id!=='carrion_husk'?' Check the trigger separately.':'')
 }
 globalThis.GearRules={tags,tip,coverage,bonus,isGear,isWeapon,priceBoost,crown,canBlock,defenseOptions,noReaction,declare}
 function load(b,get,hero,inc,previous){
   const risk=blood(b,get,hero),used=previous.map(c=>c.key)
   const armor=[],weapons=[],notes=[],active=new Set(inc?[]:b.effects)
   const ready=id=>!inc&&b.gear.some(s=>s.id===id&&canUse(s))
   for(const slot of b.gear){
     const c=get(slot.id)
     if(inc)armor.push(...defenseOptions(slot,c,b))
     if(!faced(slot))continue
     if(!isWeapon(c)||c.weaponPrice<0||c.power<0)continue
     const ix=used.indexOf(c.key)
     if(ix>=0){used.splice(ix,1);if(c.key===hex)risk.available=false;continue}
     // A blocked action in the current main phase must not become available
     // just because another card or equipment was played in a hypothetical line.
     if(!inc&&(slot.checked||Array.isArray(b.legal))&&!slot.usable)continue
     if(c.key===hex&&risk.damage>0)continue
     if(c.flags.includes('restricted')&&c.key!=='rok'&&(inc||!slot.usable))continue
     weapons.push({...c,kind:'W',price:c.weaponPrice,power:printedPower(slot,c),ready:!!slot.usable,
       observedGo:!inc&&!!slot.go})
   }
   const tunic=ready('fyendals_spring_tunic')&&b.gear.some(s=>s.id==='fyendals_spring_tunic'&&s.energy>=3&&canUse(s))
   const blossom=['blossom_of_spring','garland_of_spring','popped_collar_polo','buccaneers_bounty'].find(ready)
   const reactions=['snapdragon_scalers','fleet_foot_sandals','stalkers_steps','tide_flippers','breaking_scales']
     .filter(id=>!inc&&b.gear.some(s=>s.id===id&&faced(s)))
   const add=['cracker_jax','courage_of_bladehold','gallantry_gold','bulls_eye_bracers','glidewell_fins','death_dealer','red_liner','dreadbore','voltaire_strike_twice'].filter(id=>ready(id)&&!active.has(id))
   const weaponsUp=active.has('gallantry_gold'),swordsDown=active.has('courage_of_bladehold'),jax=active.has('cracker_jax')
   const strap=ready('heartened_cross_strap')&&!active.has('heartened_cross_strap')
   const sash=ready('savage_sash')&&!active.has('savage_sash')
   const gauntlet=ready('goliath_gauntlet')&&!active.has('goliath_gauntlet')
   if(ready('scabskin_leathers'))notes.push('Scabskin Leathers costs 1 action point. A roll of 1 returns none, 2–3 returns one, 4–5 returns two and 6 returns three. No roll assumed.')
   if(ready('hooves_of_the_shadowbeast')||!inc&&b.gear.some(s=>s.id==='hooves_of_the_shadowbeast'&&faced(s)))notes.push('Hooves of the Shadowbeast can turn a 6+ power banish into an action point. Recheck after the trigger.')
   if(risk.levia&&risk.count>0&&!inc){
     if(risk.immune)notes.push('Blood Debt protection is active this turn.'+(risk.equipped?' It does not prevent damage from Hexagore.':''))
     else if(!risk.equipped)notes.push('Check end-phase Blood Debt on '+risk.count+' banished cards. A 6+ power banish this turn can protect Levia.')
   }
   if(!inc&&ready('carrion_crown')&&b.hand.some(id=>get(id).sub.includes('Ally')))notes.push('Carrion Crown can discard an ally to draw. Recheck Dead Threads and Malice after the discard.')
   if(!inc&&b.gear.some(s=>s.id==='carrion_husk'&&faced(s)))notes.push('Carrion Husk can defend for 6. At 13 life or less it is banished at the start of your turn.')
   return {risk,weapons:weapons.slice(0,4),armor:armor.slice(0,6),notes,tunic,sash,gauntlet,blossom,strap,reactions,add,weaponsUp,swordsDown,jax,cut:active.has('heartened_cross_strap'),
     reduced:active.has('savage_sash'),pumped:active.has('goliath_gauntlet')}
 }
 globalThis.Equipment={hex,blood,load,faced,printedPower,printedDefense}
})()
