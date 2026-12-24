// Testable changes derived from this game's list and observations. A suggestion
// is a comparison for the next game, never an automatic sideboard edit.
;(()=>{
 // December 7 format changes. Apply before building sideboard and review suggestions.
 for(const [bit,remove,restore] of [
   [1,'decimator_great_axe ripple_away_blue','bonds_of_ancestry_yellow bonds_of_ancestry_blue chart_the_high_seas_blue plume_of_evergrowth plunder_run_red plunder_run_yellow plunder_run_blue reaping_blade wrath_of_retribution_red'],
   [2,'bittering_thorns_red bittering_thorns_yellow bittering_thorns_blue decimator_great_axe flying_kick_red flying_kick_yellow flying_kick_blue mask_of_many_faces run_through_yellow run_through_blue sirens_of_safe_harbor_yellow sirens_of_safe_harbor_blue','bonds_of_ancestry_blue electromagnetic_somersault_blue emeritus_scolding_yellow honing_hood nimby_blue plunder_run_yellow pulping_red pulping_yellow pulping_blue']
 ]){
   for(const id of remove.split(' '))PrintBook.legal[id]&=~bit
   for(const id of restore.split(' '))PrintBook.legal[id]|=bit
 }
 const mask=f=>({cc:1,classic:1,compcc:1,classicconstructed:1,competitiveclassicconstructed:1,sage:2,compsage:2,competitivesilverage:2,compsilverage:2,silverage:2,blitz:4,compblitz:4,commoner:8,ll:16,llcc:16,compllcc:16,livinglegend:16})[Cards.slug(f).replaceAll('_','')]||0
 const slot=c=>c.sub?.match(/\b(Head|Chest|Arms|Legs)\b/i)?.[1]?.toLowerCase()
 const fmtName=id=>Cards.name(id,true)
 const quantity=(rows,test)=>rows.reduce((n,r)=>n+(test(Cards.printed(r.cardId))?r.numCopies:0),0)
 function suggest(g){
   const rows=Roster.rows(g),stats=Decks.stats(rows,g.roster?.facts),turns=g.turns||[]
   const r=g.roster||{},format=mask(g.format||r.format)
   const main=new Set(rows.map(x=>x.cardId))
   const equipped=new Set([...(r.gear||[]).map(x=>x.cardId),...turns.flatMap(t=>[t.open,t.block?.b,t.arsenal,...(t.moreBlocks||[]).map(x=>x.b)].flatMap(b=>(b?.gear||[]).map(x=>x.id)))])
   const inventory=new Set((r.inventory||[]).filter(x=>x.numCopies>0).map(x=>x.cardId))
   const gear=[...equipped].map(id=>Cards.printed(id)).filter(c=>c.kind==='E')
   const hero=Decks.asHero(g.hero)||g.hero,opp=Decks.asHero(g.opp)||g.opp
   const [job='',talent='']=PrintBook.hero[hero]||[],opponent=PrintBook.hero[opp]?.[0]||''
   const events=turns.flatMap(t=>t.incoming||[])
   const positions=turns.flatMap(t=>[t.open,t.block?.b,...(t.moreBlocks||[]).map(i=>i.b)].filter(Boolean))
   const checks=turns.flatMap(t=>[t.block,...(t.moreBlocks||[])].filter(Boolean).map(({b,power})=>Life.forecast(b,hero,power,r.facts)))
   const lethal=checks.filter(x=>x.direct>0).length
   const debts=positions.map(b=>Life.forecast(b,hero,0,r.facts,true).debt)
   const peak=Math.max(0,...debts)
   const taken=turns.reduce((n,t)=>n+(t.metric?.damageTaken||0),0)
   const large=Math.max(0,...events.map(a=>a.power||0))
   const multi=turns.filter(t=>t.incoming?.length>=3).length
   const cnc=events.some(a=>a.id==='command_and_conquer_red')
   const arc=/WIZARD|RUNEBLADE/.test(opponent)||events.some(a=>Cards.printed(a.id).arcane>0)
   const blue=stats.pitches[3],dense=stats.total>0&&blue/stats.total<.24
   const cheap=quantity(rows,c=>c.kind==='AA'&&c.price>=0&&c.price<=1&&!c.flags.includes('go'))
   const expensive=quantity(rows,c=>c.kind==='AA'&&c.price>=2)
   const pressured=!!(lethal||taken>=7||large>=6||multi||cnc||peak)
   const status=[taken?taken+' damage taken':'',lethal?lethal+' potentially lethal hit'+(lethal===1?'':'s'):'',peak?'Up to '+peak+' Blood Debt':'',multi?multi+' turns with 3+ attacks':'',large?'Largest attack '+large:''].filter(Boolean)
   const context=lethal?'A hit could take you to zero before blocks.':large?'The largest observed attack had '+large+' power.':taken?'You took '+taken+' damage.':'Compare how many hand cards you can keep.'
   const candidates=new Map
   function add(id,score,reason,test){
     const c=Cards.printed(id),local=inventory.has(id),armor=c.kind==='E'
     if(['sealed','draft','precon'].includes(Cards.slug(g.format||r.format))&&!local)return
     if(!c.known||main.has(id)||equipped.has(id)||(!armor&&!c.pitch)||!['E','AA','DR','A','I','B','AR'].includes(c.kind))return
     if(cnc&&c.kind==='DR')return
     if(format&&!(PrintBook.legal[id]&format))return
     const [cl,ta]=PrintBook.traits[id]||[]
     if(cl&&cl!=='GENERIC'&&!cl.split(/[, ]/).includes(job))return
     if(ta&&!ta.split(/[, ]/).includes(talent))return
     if(!local&&(!cl&&!ta||!PrintBook.legal[id]))return
     const body=slot(c),old=armor&&gear.find(x=>slot(x)===body)
     if(armor&&!body)return
     if(old&&id.startsWith('nullrune_')&&GearRules.tags(old.key).some(x=>x.startsWith('Arcane Barrier')))return
     if(old&&id.startsWith('ironrot_')&&old.def>=1)return
     if(old&&id.startsWith('ironhide_')&&old.def>=2)return
     if(old&&old.def>c.def&&id.startsWith('nullrune_'))score-=old.def*2
     if(local)score+=18
     if(candidates.get(id)?.score>=score)return
     candidates.set(id,{id,score,local,armor,reason,test,body,replace:old?.key})
   }
   if(arc){
     const ab=gear.reduce((n,c)=>n+Number(GearRules.tags(c.key).find(t=>t.startsWith('Arcane Barrier '))?.split(' ').at(-1)||0),0)
     for(const [i,s] of ['gloves','boots','hood','robe'].entries())add('nullrune_'+s,99-i-8*ab,
        'Arcane pressure is possible in this matchup. Your recorded gear shows Arcane Barrier '+ab+'.',
        'Try one more point of Arcane Barrier and keep a resource available. Track the physical defense you give up.')
     add('oasis_respite_red',96,'This matchup can threaten arcane damage.','Compare prevention against one source with holding a normal block. Budget one resource and check whether prevention is allowed.')
   }
   const small=events.filter(a=>a.power>0&&a.power<=2).length
   const onHits=events.filter(a=>Cards.printed(a.id).flags.includes('hit')).length
   const weapons=events.filter(a=>Cards.printed(a.id).kind==='W').length
   if(multi||small>=2){
     const why=multi?'They attacked at least three times in '+multi+' recorded turn'+(multi===1?'':'s')+'.':small+' attacks showed 2 power or less.'
     add('shelter_from_the_storm_red',94,why,'Compare its 4 defense on one attack with discarding it to prevent 1 from each of the next three damage events. Check prevention restrictions.')
     if(small>=2)add('that_all_you_got_yellow',97,small+' attacks showed 2 power or less.','Test the chain-close draw on small attacks. Watch for pumps that push the attack above 2 power.')
     add('flic_flak_red',95,why,'Test a free 4-point defense reaction. Can a combo card defend next for another 2 defense?')
   }
   if(weapons>=2)add('ironhide_gauntlet',76,weapons+' weapon attacks were recorded.','Compare paying one for 2 defense against a weapon attack with using a card from hand. Account for the arms ability you lose.')
   if(onHits&&!cnc)add('sink_below_red',93,onHits+' observed attacks have an on-hit effect.','Check whether a free 4-point reaction could deny the hit. Watch for reaction restrictions and late pumps.')
   if(large>=6){
     add('staunch_response_red',94,context,'Compare paying 2 resources for 7 defense with blocking from hand. Check your blue count and any reaction restrictions.')
   }
   if(dense){
     add('over_loop_blue',91,blue+' of '+stats.total+' cards pitch for 3.','Test a blue 3-block that can support boost. Track whether it preserves your resource curve.')
     add('macho_grande_blue',91,blue+' of '+stats.total+' cards pitch for 3.','Test a blue 3-block that can double as a late dominate attack. Its high cost makes it a pitch card on most turns.')
   }
   if(peak&&['levia','levia_shadowborn_abomination'].includes(hero)){
     const reason='You reached '+peak+' Blood Debt.'+(stats.total?' '+stats.sixes+' of '+stats.total+' listed cards have 6+ power.':'')
     add('wrecker_romp_blue',99,reason,'Test a blue that also supplies a 6-power card for your graveyard. Account for the random discard if you attack with it.')
     add('pack_hunt_red',95,reason,'Compare a 6-power, 3-block attack without Blood Debt to a lower-power red. Check how often you can banish a 6 on the turn you need it.')
     add('hooves_of_the_shadowbeast',87,reason,'Try turning a 6+ power banish into an action point. This does not guarantee a banish.')
   }
   if(cnc)add('crown_of_providence',106,'They played Command and Conquer.','Defend for 2 and consider cycling a threatened arsenal card. Track the arsenal saved versus spending your head piece.')
   add('crown_of_providence',pressured?86:56,context,'Compare a 2-point block and an optional hand or arsenal exchange with keeping the head ability.')
   for(const [i,s] of ['helm','gauntlet','legs','plate'].entries()){
     add('ironrot_'+s,(pressured?70:40)-i,context,'Try a one-use 1-point block without pitching. Did it save a hand card or stop a hit?')
     add('ironhide_'+s,(pressured?66:34)-i,context,'Try a 2-point equipment block. Set aside one resource for its trigger and track the pitch cost.')
   }
   if(dense||expensive){
     add('fyendals_spring_tunic',dense?81:53,blue+' of '+stats.total+' main cards pitch for 3.','Check whether reaching three energy counters lets you keep a card on a key turn.')
     add('blossom_of_spring',dense?80:52,blue+' of '+stats.total+' main cards pitch for 3.','Test the one-off resource against the defense or repeatable ability you give up.')
   }
   if(cheap)add('snapdragon_scalers',pressured?57:81,cheap+' cheap attacks lack a printed go again tag.','Test a second attack after giving an eligible attack go again. Check available resources first.')
   if(expensive)add('goliath_gauntlet',pressured?56:79,expensive+' attacks cost at least 2.','See whether the one-off +2 forces another block on a key attack.')
   add('sink_below_red',pressured?88:63,context,'Test a free 4-point defense reaction and an optional hand filter. Keep a slot for it in arsenal.')
   add('fate_foreseen_red',pressured?84:60,context,'Compare a free 4-point defense reaction with keeping an attack. Track whether the top card choice helps your refill.')
   add('springboard_somersault_yellow',pressured?79:55,context,'Test 4 defense from arsenal versus 2 from hand. Track how often the arsenal slot is free.')
   if(large>=6&&blue)add('unmovable_red',83,context,'Try it against the biggest legal target. Its 7 defense costs 3 resources, so compare the pitch plus reaction with two ordinary blocks.')
   add('wounding_blow_blue',dense?86:cnc?88:56,cnc?'Command and Conquer restricts defense reactions.':(stats.total?blue+' of '+stats.total+' main cards pitch for 3.':'Check your blue count.'),
       'Compare a blue 3-block with a lower-defense card. Track pitch availability and lost damage.')
   if(!arc&&opponent==='ILLUSIONIST')add('raging_onslaught_red',89,'Check for phantasm in this matchup.','Compare a 7-power non-Illusionist blocker with your current hand against phantasm attacks.')
   add('snatch_red',pressured?36:78,'Test the last attack of your turn.','Compare a free 4-power attack that threatens a draw with the defense you give up.')
   add('scar_for_a_scar_red',pressured?52:74,context,'Test a free attack while behind on life. Check whether conditional go again creates another attack.')
   for(const id of inventory){
     const c=Cards.printed(id)
     if(c.kind==='E'&&c.def>0){
       add(id,pressured?72+c.def*3:51+c.def,context,'Try its '+c.def+' printed defense. Compare the trigger, wear and the ability lost in this slot.')
     }else if(c.def>=3&&!c.flags.includes('check'))add(id,pressured?71+Math.min(c.def,5)*2:50,context,
       'Compare its '+c.def+' printed defense with a weaker block of the same pitch. Check conditional costs and restrictions.')
     else if(c.pitch===3&&dense)add(id,70,blue+' of '+stats.total+' main cards pitch for 3.','Try one more blue. Count how often you keep a second card after pitching.')
     else if(c.kind==='AA'&&c.power>=5)add(id,pressured?37:67,'You have a '+c.power+'-power alternative in inventory.','Compare its cost and damage with your current finisher in this matchup.')
   }
   const style=globalThis.Matchup?.profile(opp).style
   if(style==='wide')add('shelter_from_the_storm_red',92,'Expect several small hits.','Compare defending one attack with spreading prevention across three damage events.')
   if(style==='big'&&blue)add('unmovable_red',92,'Plan for a large attack.','Reserve a blue and compare a paid reaction from arsenal with defending from hand. Check reaction restrictions.')
   if(style==='board'||style==='ward'){
     add('scar_for_a_scar_red',91,'Clearing their board can consume your whole turn.','When behind on life, check whether you can attack a legal target and still pressure the hero.')
     if(cheap)add('snapdragon_scalers',90,'Your list has '+cheap+' cheap attacks without printed go again.','Test whether giving one go again lets you clear a threat and still attack.')
   }
   if(style==='weapon'||style==='hit'){
     add('fate_foreseen_red',91,'A late pump could turn a full block into a hit.','Hold a reaction for the key link if allowed. Track the cost of reserving arsenal.')
     add('ironhide_gauntlet',87,'A single hit may enable their next attack.','Reserve one resource for the equipment trigger and compare the block with keeping pitch for your turn.')
   }
   if(cnc)add('oasis_respite_red',97,'Command and Conquer prevents defense reactions on its link.','If prevention is allowed, test spending one resource on this instant alongside normal blocks to protect arsenal.')
   const ranked=[...candidates.values()].sort((a,b)=>b.score-a.score)
   const first=ranked.find(x=>x.armor)
   const cards=ranked.filter(x=>!x.armor)
   const picks=[first,cards[0],cards.find(x=>x!==cards[0]&&Cards.printed(x.id).kind!==Cards.printed(cards[0].id).kind)||cards[1]].filter(Boolean)
   for(const p of ranked)if(!p.armor){
     const c=Cards.printed(p.id)
     const possible=rows.filter(x=>x.numCopies>=2&&Cards.printed(x.cardId).pitch===c.pitch&&Cards.printed(x.cardId).def<c.def&&
       (!peak||Cards.printed(x.cardId).power<6)&&x.played===0&&x.pitched+x.blocked+x.discarded>0)
     if(possible.length)p.compare=possible[0].cardId
   }
   return {picks,ranked,status,format,hasList:!!stats.total,hasGear:gear.length>0,job}
 }
 globalThis.Tuning={suggest,mask}
})()
