// Plans are strategic hypotheses. Use exact groups for variants with different abilities.
;(()=>{
 const profiles={},fallback={}
 const add=(keys,style,plan,reply)=>keys.split(' ').forEach(k=>profiles[k]={style,plan,reply})
 const base=(keys,style,plan,reply)=>keys.split(' ').forEach(k=>fallback[k]={style,plan,reply})
 base('ASSASSIN RANGER','hit','Expect disruption attached to hits, often backed by reactions.','Read the hit effect first. Protect the card your next turn depends on and keep a late block for pumps.')
 base('BRUTE GUARDIAN','big','Expect high-power attacks that can demand several cards at once.','Work out how much damage you can take while keeping a playable two-card turn. Check for crush or discard effects.')
 base('MECHANOLOGIST NINJA','wide','Expect a series of attacks that rewards keeping a full hand.','Pressure their hand early. Save equipment for links that would otherwise force you to spend an entire card.')
 base('WARRIOR','weapon','Weapons and reactions can punish a narrow block.','Count their floating resources and cards before committing defense. Check what a hit enables.')
 base('RUNEBLADE','mixed','Expect non-attacks to enable a mix of arcane and physical pressure.','Budget for arcane damage before allocating physical blocks. Check their auras before spending a blue.')
 base('WIZARD','arcane','Expect spells that bypass normal blocks and can stack damage.','Keep prevention and pitch together. Check instant windows before committing your last resource.')
 base('NECROMANCER','board','Expect recurring allies and graveyard value.','Remove allies that will attack again or enable another effect. Race expendable bodies when you can close the game.')
 base('ILLUSIONIST','ward','Auras or allies can turn into repeated pressure.','Identify the source of repeated damage. Check for phantasm before spending your high-power blockers.')
 const neutral={style:'flex',plan:'The exact strategy is uncertain. Check the revealed weapons, equipment and opening sequence.',reply:'Start with flexible blocks and a reliable two-card attack. Adjust once you see whether they build a board or spend a full hand on damage.'}
 add('levia','big','Levia fuels large attacks from the graveyard. Banishing a 6+ power card can turn off Blood Debt for that turn.','Count the graveyard and exposed debt. Early blocks can supply fuel, so push a disruptive hit when her graveyard is thin. Never rely on debt to finish her if a transformation is available.')
 add('malice','board','Malice replays Zombies from the graveyard and uses Gates to bring back Corrupted Corpses.','Check which allies are ready and what their death enables. Clear a Corpse before another attack cycle when it buys more than hitting face. Watch for discard payoffs.')
 add('gravy_bones','board','Gold helps Gravy filter cards. A blue entering the graveyard can enable watery grave plays this turn.','Track the blue and available Gold. Remove repeat attackers or enablers first, then force blocks so rebuilding costs a turn.')
 add('frankie','board','Frankie turns spent equipment into banished resources.','Check what breaking each piece enables. Press for damage when their best conversion costs more than they can spare.')
 add('enigma','wide','Enigma builds ward auras and turns Spectral Shields into attacks. A surviving countered Shield can keep attacking.','Lead with cheap attacks that can chip through ward. Force blocks before committing your largest hit and avoid leaving a large Shield untouched.')
 add('enigma_new_moon','wide','Face-down equipment and Chi can produce a sudden wave of Shields.','Track Chi and unflipped equipment. Keep a second attack ready to contest fresh ward.')
 add('prism','ward','Prism can build an aura board and threaten large phantasm attacks.','Hold a qualifying 6+ non-Illusionist attack for phantasm. Clear valuable spectra auras when you can afford to end that sequence.')
 add('dromai','ward','Ash turns into Dragons that generate repeated attacks.','Clear high-value Dragons before they attack repeatedly. Keep a qualifying 6+ attack for phantasm where possible.')
 add('jarl','big','Exposed equipment zones let Jarl turn Ice plays into Frostbite.','Preserve armor that can stay equipped. Before spending your last blue, price your next play with an extra tax.')
 add('bravo bravo_showstopper bravo_flattering_showman','big','Bravo threatens large crush attacks and can restrict hand blocks with dominate.','Aim to keep damage below 4 on crush attacks. Arsenal a defense reaction and save equipment for dominate.')
 add('bravo_star_of_the_show','big','An elemental reveal can enable an explosive attack with dominate and go again.','Expect a follow-up when the reveal succeeds. Keep armor and an arsenal block for the critical hit.')
 add('victor_goldmane victor_goldmane_high_and_mighty','big','Victor converts Gold into card advantage and second chances on clashes.','Count Gold before relying on a clash. Push damage when he has spent it and favor high-power cards that also defend well.')
 add('oldhim','big','Oldhim can slow attacks with defensive abilities and stretch the game.','Pressure with meaningful on-hits and plan a strong second cycle. Leave room for disruption when he has resources.')
 add('valda','big','Your action-phase draws can give Valda Seismic Surge tokens to discount future attacks.','Compare each optional draw with the discount it gives her. Keep defense for the turn after a large draw.')
 add('betsy','big','Betsy can increase the stakes on wager attacks.','Include the wager reward in your damage calculation. Hold armor to deny the most valuable wager.')
 add('pleiades','big','Suspense counters move between auras, changing when they pay off.','Check which aura can resolve early. Pressure before a large payoff and keep a block for that turn.')
 add('tuffnut','big','Tuffnut can pitch from the top of the deck. A 6+ reveal can earn cheers and Toughness.','Do not count on an empty hand ending his turn. Check Toughness before planning exact damage and pressure him with on-hits.')
 add('rhinar','big','Discarding a 6+ can intimidate cards out of your hand before a big swing.','Keep a defense reaction in arsenal and save armor for turns when your hand is unavailable.')
 add('kayo kayo_armed_and_dangerous','big','Kayo benefits from high-power discards and can set up Might for the next turn.','Track Might and the discard. Preserve a flexible block for the follow-up instead of spending every card on the first swing.')
 add('kayo_underhanded_cheat','big','Kayo can pay to change the base power of an attack to 6.','Check the activation cost and remaining pitch before trusting a small attack to stay small.')
 add('dorinthea dorinthea_ironsong','weapon','A weapon hit can open a second swing. Dawnblade can build counters if both swings hit.','Reserve a reaction or equipment for the hit that unlocks another swing. Check reprise before blocking from hand and budget for a pump.')
 add('dorinthea_quicksilver_prodigy','weapon','Go again on Dawnblade, Resplendent enables another attack.','Track sources of go again. Blocking the first swing alone may still leave a second attack.')
 add('olympia','weapon','Winning wagers lets Olympia accumulate Gold for later turns.','Read the wager before deciding to take damage. Force resource use on high-value wagers and track Gold afterward.')
 add('kassai','weapon','Multiple sword swings can build Gold and a larger payoff turn.','Price both swings together. Save a late block for the attack with the best reward and pressure her hand before she cashes in.')
 add('boltyn ser_boltyn','weapon','Charging the soul sets up attack buffs and additional attacks.','Count soul cards. Check whether defending with an attack action would increase his power before committing it.')
 add('fang','weapon','Hitting a marked hero builds Fealty. Three tokens can discount dagger attacks.','Protect the marked hit that reaches the threshold and save small blocks for dagger follow-ups.')
 add('puffin','wide','Puffin can turn Gold into Golden Cogs. The second crank each turn draws a card.','Track the first crank and assume another card may appear. Push damage while items are being set up and keep flexible defense for the payoff.')
 add('dash_io dash_database','wide','Dash can access items from the top of the deck, extending a turn beyond the visible hand.','Count available resources and item activations before assuming the chain is finished. Force awkward blocks early.')
 add('dash dash_inventor_extraordinaire','wide','The starting item can signal a boost race or a longer pistol plan.','Against boost, count cards banished and trade efficiently. Against a growing pistol board, pressure early before items accumulate.')
 add('maxx','wide','Boost chains and Hyper Drivers can bankroll an explosive finish.','Track remaining steam counters. Disrupt the setup hand and leave a small block for a final weapon swing.')
 add('teklovossen professor_teklovossen','big','Evos upgrade equipment and can set up a powerful late game.','Force blocks before the equipment is complete. Compare racing with the value of attacking through upgraded armor later.')
 add('katsu','wide','A hit can let Katsu search for a combo piece to continue the chain.','Deny the first important attack-action hit if a discard is available. Track the named starter before blocking the next link.')
 add('fai','wide','Draconic chain links make Phoenix Flame easier to retrieve and enable finishers.','Track chain length and reserve a block for the payoff. Tax the hand on your turn to shorten the next chain.')
 add('zen','wide','Crouching Tigers and combo access can turn a small opener into a long chain.','Count Chi and potential Tigers. Pressure the setup hand and keep armor for late damage.')
 add('ira','wide','The second attack each turn gets extra power.','Count attacks even when the opener is a weapon. Price the boosted second swing before spending a block.')
 add('benji','wide','Small attack actions can bypass normal hand blocks.','Hold equipment and legal reactions for the key small hit. Check the current power and restriction on each attack.')
 add('cindra','wide','Draconic links discount dagger recovery and marked hits earn Fealty.','Track daggers in the graveyard and leave room for their return. Deny marked hits when the reward matters.')
 add('kano','arcane','Kano can play spells from the top of the deck at instant speed, including during your turn.','Before attacking, decide which blue stays available for Arcane Barrier. Pressure him while he is low on cards and do not spend your last pitch on a speculative finisher.')
 add('iyslander','arcane','A blue non-attack from arsenal can interrupt your turn and Ice cards can add Frostbite.','Treat a loaded arsenal as a possible tax. Lead with a play that still works if your next action costs one more.')
 add('verdance','arcane','Earth banishes and life gain can turn the late game into arcane damage.','Pressure before the Earth threshold and keep prevention available when life gain is live.')
 add('oscilio','arcane','Lightning and instant-speed plays can create a sudden spell turn.','Count floating resources and preserve a blue for prevention. Push a disruptive hit before the combo hand is ready.')
 add('viserai viserai_rune_blood','mixed','Viserai weaves non-attacks and Runeblade cards to accumulate Runechants.','Count Runechants before spending pitch. Force blocks during setup and decide how much arcane damage to prevent before defending the attack.')
 add('florian','mixed','Eight Earth cards in banish can increase Florian’s aura token production.','Track that threshold and press early. Keep a blue for Runechants once the engine is online.')
 add('aurora','mixed','Embodiment of Lightning can extend an attack chain with go again.','Count the token and remaining resources. Keep a small physical block alongside your arcane budget.')
 add('briar','mixed','Non-attack actions and Embodiments can turn a full hand into repeated attacks.','Force an early block and track which attack can gain go again. Check her current defense bonuses.')
 add('vynnset','mixed','Banish setup and Runechants support rune gates and mixed damage.','Watch the available banished plays and Runechants. Force her to spend resources before the payoff.')
 add('chane','mixed','Soul Shackles grant extra attacks and open up cards from banish.','Include playable banished cards in your damage estimate. Race the growing access while saving prevention for arcane damage.')
 add('azalea azalea_ace_in_the_hole','hit','Azalea can convert a prepared top card into a dominated arrow with a punishing hit effect.','Check the arrow before blocking. Keep equipment and a defense reaction in arsenal to supplement the one hand card under dominate.')
 add('riptide','hit','Playing from hand can reload the arsenal. Triggered traps deal damage back to the attacker.','Check trap conditions before adding go again or a pump. Leave life for trap damage on your own turn.')
 add('marlynn','hit','Gold supplies Harpoons and action-phase draws can load another arrow.','Watch Gold and arsenal changes after each draw. Save defense for the arrow that disrupts your return.')
 add('uzuri','hit','A stealth attack can be swapped for a much larger attack in reactions.','Keep a late answer and price in a possible arsenal threat. Do not rely on a defense reaction if the replacement forbids it.')
 add('nuu','hit','Stealth and banish effects can punish predictable defenses and make your blues valuable to Nuu.','Check the hit text and what a hand block exposes. Use equipment selectively to preserve the cards your next turn needs.')
 add('arakni arakni_huntsman','hit','Contracts threaten cards from your deck and can reward fatigue play.','Track contract targets and remaining deck size. Pressure efficiently rather than cycling away your best late-game cards.')
 add('arakni_marionette arakni_web_of_deceit','hit','Stealth attacks gain extra pressure against a marked hero and hitting can extend the chain.','Check your marked status before blocks. Deny a hit that would give go again and recheck the active form each turn.')
 add('arakni_solitary_confinement arakni_5lp3d_7hru_7h3_cr4x','hit','The first stealth attack has go again.','Expect a second threat even when you block the first. Keep a reaction for the more disruptive hit.')
 add('dr_mortimer','hit','Diseases and cures can generate Silver and support attack reactions.','Read the disease before paying to cure it. Count Silver and reserve defense against a reaction.')
 profiles.gravy_bones_shipwrecked_looter=profiles.gravy_bones
 profiles.ser_boltyn_breaker_of_dawn=profiles.ser_boltyn
 profiles.dr_mortimer_blight_of_the_pits=profiles.dr_mortimer
 add('kassai_cintari_sellsword','weapon','The second sword attack is discounted. Multiple weapon attacks can build Copper at the end of the turn.','Count the discount before assuming an empty resource pool ends the turn. Push back before Copper becomes a payoff.')
 profiles.kayo_strong_arm=profiles.kayo_underhanded_cheat
 add('viserai_the_forsaken viserai_between_worlds viserai_usurper','mixed','Shadow Viserai can change forms. Runechants fuel one side of the plan and Gates enable the return from Usurper.','Track Runechants created this turn separately from those still in play. Reassess the active side after a change and leave a blue for the arcane burst.')
 add('azalea_ace_of_spades azalea_lone_vigilante','hit','An arsenal exchange can reveal a stealth attack and boost its threat.','Read the new arsenal card before spending armor. Check its hit effect and keep a late defense for reactions.')
 add('vyle','hit','Vyle can load cards face up into both arsenals and profit from your face-up card.','Plan how to use your arsenal card promptly. Recalculate arrow power while the face-up card remains.')
 add('mortimer_living_virus','hit','Mortimer can copy a disease he controls onto opponents during his turn.','Read both disease zones before committing your hand. Compare the cure cost with the life or cards you expect to lose.')
 add('huxley','wide','Boost can uncover a stealth action for another play this turn.','Track what boost banishes. Leave a block for the stealth card even when his hand is nearly empty.')
 add('min','wide','Min alternates between making cards Mechanologist and stripping class and talent types.','Check which face is active before counting boost or class payoffs. Apply pressure on the weaker setup turn.')
 add('a_01_first_cogwarden','hit','Boosted arrows can become loaded threats, and countered arrows may gain go again.','Track arrows banished by boost and check the counters on arsenal. Keep a second defense if an arrow can extend the chain.')
 add('lexi','hit','Flipping an arsenal card can set up another attack with Lightning or tax you with Ice.','Respond to the revealed element. Keep a follow-up block for Lightning or spare pitch for Ice.')
 add('babaza','big','Beating chest can turn into a choice of Agility or Might.','Check the token chosen. Reserve for a second attack with Agility or recalculate the first hit with Might.')
 add('zuul','weapon','A club hit can set up Might for later pressure.','Value denying a club hit more highly when it also prevents a stronger follow-up turn.')
 add('kayo_berserker_runt','big','A die roll can halve or double the base power of a large attack.','Wait for the roll before choosing blocks. Save armor for the high roll and use a low roll to keep pressure.')
 add('baalghor','big','Pitched cards go to banish and attacks played from there gain power.','Check playable banished attacks even with an empty opposing hand. Count the bonus only on attacks from banish.')
 add('blaze','arcane','Opt builds energy on Blaze for instant-speed spell turns.','Count stored energy alongside resources. Pressure before a large reserve builds and keep prevention for your own turn.')
 add('emperor','mixed','The Emperor can search for Command and Conquer while also threatening spells.','Keep a normal block for the arsenal attack. A defense reaction cannot block Command and Conquer. Preserve pitch for spells.')
 add('data_doll_mkii','wide','Cheap items banished from the deck can enter play and extend the board.','Track new items after each boost. Force blocks while the board is small and check item resources before counting the last hit.')
 add('hala','weapon','Hala spends resources to sharpen a sword before swinging.','Check the sharpened weapon and the resources left for reactions. Pressure hands that need both setup and a swing.')
 add('zane','weapon','Zane can use two large swords and turn a wager win into cheers and a shared draw.','Price the next weapon swing with a possible extra card. Deny a wager when the draw helps Zane more.')
 add('victor_goldmane_match_fixer','big','Victor can influence a clash and earn Gold when the chosen player wins.','Check who received the clash bonus. Do not rely on equal printed power to keep the Gold off the table.')
 add('terra','big','Pitching Earth and saving a resource can set up Might in the end phase.','Watch Earth pitches on both turns. Plan your next block around Might and force spare resources into defense.')
 add('lyath','big','Lyath halves base stats but can boost defending action cards together.','Count the available activation before stacking pumps. Spread attacks if a single large block would erase the turn.')
 add('bolfar','big','Bolfar can direct a crush attack at an extra hero.','In multiplayer, check both targets and the crush threshold. Preserve a block that keeps your damage below 4.')
 add('brevant','big','Protecting another hero can reward Brevant with Might.','In multiplayer, compare hitting Brevant directly with enabling a protect trigger against another target.')
 add('reya','big','Reya can protect another hero with blocks and equipment to build Gold.','Check which armor is available to protect. Pressure Reya directly when attacking elsewhere would fund a payoff.')
 add('yoji','big','Yoji can spend resources to take damage intended for another hero and reduce it.','In multiplayer, check his available pitch before committing a finisher against another target.')
 add('brutus','big','Brutus can play clash cards across classes and decide a clash without a winner.','Favor high printed power and question any line that relies on tying a clash.')
 add('groundbreaker','big','Crix benefits when the defender has Seismic Surge and can force clashes against Guardians.','Count your Surge tokens before blocking. When playing Guardian, plan for the clash reward as well as damage.')
 add('fightmaster','flex','Gold lets Kox arrange upcoming events.','Check the next event before committing to a long plan. Pressure Gold rather than assuming the next reveal is random.')
 add('genis','flex','Genis offers hand filtering in exchange for generating Silver.','Accept a redraw only when your hand meaningfully improves. Check how close the Silver is to a payoff.')
 add('kavdaen','flex','Kavdaen exploits the gap between the highest and lowest life totals.','Track relative life before the activation. Leave a margin when a single point can change the race.')
 add('killjoy','weapon','Stealing Gold can cause boos and punish players above Killjoy in life.','Count possible life loss outside combat before racing. Spend vulnerable Gold if its immediate value is high.')
 add('melody','flex','Songs can build Copper, especially at a crowded table.','Check song effects before assisting another player. Pressure Melody before the accumulated tokens convert to value.')
 add('ruudi','flex','Ruudi can spend a resource to try to add a graded card to hand.','Leave room for an extra card in the turn. Price your attacks against the cards actually revealed.')
 add('scurv','flex','Gold converts into Rum, which can generate more resources.','Count Rum as potential pitch. Press before stocked tokens turn a short hand into a full turn.')
 add('shiyana','flex','Shiyana copies a hero and can bring specializations from multiple heroes.','Check the copied identity each turn. Reopen this guide for the copied hero and keep flexible defenses.')
 add('squizzy','flex','Squizzy offers a Cracked Bauble in exchange for gaining Gold.','Accept only if your deck can turn the Bauble into value. Avoid feeding Gold for a card you cannot use.')
 add('taipanis','flex','A red discard may redirect a lethal damage source aimed at another hero.','Check cards in hand before committing a multiplayer finisher. Keep a second threat if the first could be redirected.')
 add('taylor','flex','Taylor can change equipment across classes and talents.','Inspect the equipped pieces each turn. Recheck prevention and armor before spending a finisher.')
 add('the_librarian_magister_of_history','flex','The Librarian can reach into inventory for Tomes across classes.','Track revealed Tomes and pressure before the extra cards translate into a payoff.')
 add('theryon','board','Destroying a permanent you do not control can invite retaliation against your own board.','Check Theryon’s resources and your expendable permanents before attacking a target that would be destroyed.')
 add('yorick','flex','Everyone shares the deck and graveyard in this variant.','Use the hand you actually draw. Personal deck ratios and conventional sideboard plans do not predict the shared pile.')
 add('zyggy','ward','Lightning auras can leave play and return with changed counters.','Track the available Lightning Flow and the aura that can return. Avoid relying on a single attack to clear the board.')
 const plans={
   arcane:['Arcane prevention and blues','Trim pure physical reactions if they show few physical threats. Keep blues to pay for prevention.'],
   mixed:['Arcane Barrier plus physical blocks','Try one source of Arcane Barrier before sacrificing more armor. Trim expensive setup first.'],
   wide:['Efficient blocks and repeated prevention','Trim expensive reactions that overblock small hits. Preserve cheap attacks for the return turn.'],
   hit:['Flexible blocks and arsenal reactions','Trim narrow setup cards. Keep an equipment block for turns when your hand is restricted.'],
   weapon:['Late defense against pumps','Trim slow setup. Keep equipment and a reaction available for the decisive weapon hit.'],
   big:['High defense per card','Trim weak blockers you can spare. Keep enough pitch for paid reactions and your return attack.'],
   board:['Cheap attacks and go again','Trim slow setup or excess defense. Keep ways to clear an ally and still threaten the hero.'],
   ward:['Phantasm answers and pressure','If phantasm is present, bring 6+ power non-Illusionist attack actions. Trim expensive plays that leave no follow-up.'],
   flex:['Flexible defense and reliable pitch','Keep your main plan intact until the opposing threats are clear.']
 }
 // Estimates for scouting only. The deck and sideboard determine the actual plan.
 const styles={
   Aggro:['Trades life for damage and tries to win early.','They take hits to keep three or four cards and chain attacks.','Force a block with a disruptive on-hit before their next big turn. Block chain extenders first. Take small hits only if the hand you save can swing the race.'],
   Midrange:['Switches between efficient defense and powerful attacks.','They block with two cards and still send a strong attack back.','Count their remaining cards. If they can still pitch and attack, threaten one more card with an on-hit. Save your strongest turn for when they have no arsenal.'],
   Fatigue:['Wins by exhausting your useful threats while preserving their own deck.','They repeatedly block with most of their hand, then attack with a weapon. Check both deck counts.','Pitch key threats for later and use repeatable damage. Avoid spending four cards into easy blocks every turn. Build an arsenal and group threats when their armor runs low.'],
   Control:['Limits your options until they can close the game safely.','They trade damage for effects that tax resources, freeze cards or break up your next turn.','Keep a spare blue against taxes. Lead with an action you can afford even after disruption. Block the hit that would switch off your best remaining play.'],
   Tempo:['Uses immediate threats to make you defend instead of developing your own turn.','Their first hit threatens your hand, arsenal or ability to attack back.','Identify the hit that would ruin your reply. Cover it with the fewest cards you can and send a disruptive attack back before they rebuild.'],
   Combo:['Sets up several effects for one explosive turn.','They accept damage while saving an arsenal, counters or other setup pieces.','Pressure them during setup. Time discard or arsenal disruption for the turn before the payoff. Keep resources for prevention if they can finish at instant speed.'],
   Board:['Builds lasting threats that generate value turn after turn.','They invest cards in allies, auras or items and keep getting attacks from previous turns.','Remove a legal target early if it will cost more to answer later. Use go again to keep attacking. If you can threaten lethal, count their defenses before clearing the board.'],
   Flexible:['The hero alone gives little evidence of a single plan.','Watch how many cards they keep, what they pitch and whether they invest in lasting threats.','Keep a reliable block and a cheap reply. After two turns, select the closest pattern above to see a more specific counter.']
 }
 const defaults={wide:'Aggro',big:'Midrange',weapon:'Midrange',hit:'Tempo',mixed:'Midrange',arcane:'Combo',ward:'Board',board:'Board',flex:'Flexible'}
 function estimate(id,style){
   const hero=id.split('_')[0]
   if(['arakni','arakni_huntsman'].includes(id)||hero==='oldhim')return 'Fatigue'
   if(['jarl','iyslander','riptide','nuu','verdance','pleiades'].includes(hero))return 'Control'
   if(['aurora','briar','kayo','levia','oscilio'].includes(hero)||id==='bravo_star_of_the_show')return 'Aggro'
   if(['enigma','puffin','teklovossen'].includes(hero)||id==='data_doll_mkii')return 'Board'
   if(['ira','florian','frankie','rhinar'].includes(hero)||['dash','dash_inventor_extraordinaire'].includes(id))return 'Midrange'
   if(['dorinthea','fang','lexi'].includes(hero))return 'Tempo'
   if(hero==='boltyn'||['viserai','viserai_rune_blood'].includes(id)||id.startsWith('ser_boltyn'))return 'Combo'
   return defaults[style]||'Flexible'
 }
 function profile(raw){
   const id=Decks.asHero(raw)||Cards.slug(raw)
   const key=id.split('_')[0],jobs=PrintBook.hero[id]?.[0]?.split(',')||[]
   const exact=Object.hasOwn(PrintBook.hero,id)&&(profiles[id]||(!['azalea','arakni','viserai','kayo','bravo','victor'].includes(key)&&profiles[key]))
   const guide=exact||jobs.map(j=>fallback[j]).find(Boolean)||neutral
   return {...guide,id,archetype:estimate(id,guide.style),level:exact?'Hero guide':jobs.some(j=>fallback[j])?'Class guide':'General guide'}
 }
 const slot=c=>c.sub.match(/\b(Head|Arms|Chest|Legs)\b/i)?.[1]
 const arc=c=>GearRules.tags(c.key).some(t=>/Arcane Barrier|Spellvoid/.test(t))
 const pop=c=>c.kind==='AA'&&c.power>=6&&PrintBook.traits[c.key]&&!PrintBook.traits[c.key][0].includes('ILLUSIONIST')
 function grade(c,style){
   if(!c.known)return [0,'']
   const gear=c.kind==='E',magic=['mixed','arcane'].includes(style)
   if(gear){
     if(!slot(c))return [0,'']
     if(magic&&arc(c))return [12,'Arcane protection. Check the activation cost.']
     if(arc(c)&&c.def<1)return [0,'']
     if(style==='arcane')return [0,'']
     if(['board','ward'].includes(style)&&c.key==='snapdragon_scalers')return [9,'A follow-up after an eligible cheap attack.']
     if(c.def>0)return [4+Math.min(c.def,4),c.def+' printed defense. Compare the ability lost in this slot.'+(c.debt?' Check the extra Blood Debt.':'')]
     return [0,'']
   }
   if(c.key==='oasis_respite_red'&&magic)return [10,'One-source prevention for a key damage window.']
   if(style==='arcane'){
     if(c.pitch===3&&c.kind!=='DR')return [6,'Blue pitch for prevention.']
     return [0,'']
   }
   if(style==='ward'&&pop(c))return [11,'Qualifying printed power for phantasm. Check modifications.']
   if(['board','ward'].includes(style)){
     if(c.kind==='AA'&&c.price>=0&&c.price<=1&&c.power>=2)return c.flags.includes('go')?[9,'Cheap attack with go again for a second target.']:[6,'Cheap attack to clear a target or pressure life.']
     return [0,'']
   }
   if(style==='wide'&&c.key==='shelter_from_the_storm_red')return [11,'Can cover several small damage events.']
   if(c.kind==='DR'&&c.def>=3&&c.price>=0){
     if(c.price<=1)return [9,'Low-cost reaction. Check for reaction restrictions.']
     if(style==='big'&&c.def>=5)return [10,'Large block for '+c.price+' resources. Reserve pitch.']
   }
   if(style==='mixed'&&c.pitch===3&&c.def>=3)return [9,'Can pitch for arcane prevention or block physical damage.']
   if(c.def>=3&&c.kind!=='DR')return [5,'At least 3 printed defense for a single card.']
   return [0,'']
 }
 function build(g,raw){
   const p=profile(raw),s=p.style,r=g.roster||{},rows=Roster.rows(g),stats=Decks.stats(rows,r.facts)
   const facts=new Map((r.facts||[]).map(x=>[x.id,x]))
   const hand=rows.map(x=>({...Cards.printed(x.cardId,facts),qty:x.numCopies}))
   const worn=(r.gear||[]).map(x=>Cards.printed(x.cardId,facts))
   const fmt=Tuning.mask(g.format||r.format)
   const [job,talent]=PrintBook.hero[Decks.asHero(g.hero)]||[]
   const picks=[],used=new Set()
   const options=(r.inventory||[]).filter(x=>x.numCopies>0).map(x=>{
     const c=Cards.printed(x.cardId,facts),[score,why]=grade(c,s)
     return {c,score,why,qty:x.numCopies}
   }).sort((a,b)=>b.score-a.score)
   for(const {c,score,why,qty} of options){
     if(!score||c.key==='snapdragon_scalers'&&!hand.some(x=>x.kind==='AA'&&x.price>=0&&x.price<=1)||fmt&&!(PrintBook.legal[c.key]&fmt))continue
     const [cl,ta]=PrintBook.traits[c.key]||[]
     if(job&&cl&&cl!=='GENERIC'&&!cl.split(',').includes(job)||job&&ta&&!ta.split(',').includes(talent))continue
     const gear=c.kind==='E',zone=gear?slot(c):''
     if(used.has(c.key)||gear&&(used.has(zone)||worn.some(x=>x.key===c.key))||picks.filter(x=>x.gear===gear).length>=2)continue
     let out
     if(gear){
       out=worn.find(x=>slot(x)===zone)
       if(out&&arc(out)&&['mixed','arcane'].includes(s))continue
       if(out&&grade(out,s)[0]>=score)continue
       used.add(zone)
     }else{
       out=hand.filter(x=>!used.has(x.key)&&x.qty>1&&x.pitch===c.pitch&&x.key!==c.key&&
         !x.sub.includes('Ally')&&!x.flags.includes('go')&&!x.flags.includes('hit')&&
         !x.debt&&x.power<6&&x.kind!=='B'&&grade(x,s)[0]<score&&
         (s==='arcane'?x.kind==='DR':['board','ward'].includes(s)?x.kind==='DR'||x.price>=3:x.def<c.def))
        .sort((a,b)=>a.def-b.def)[0]
       if(out)used.add(out.key)
     }
     used.add(c.key)
     picks.push({id:c.key,qty,why,gear,zone,out:out?.key})
   }
   const own=Cards.slug(g.hero),blue=stats.pitches[3],notes=[]
   if(own.startsWith('malice'))notes.push(['board','wide'].includes(s)?'Keep enough Zombies to enable discard effects. Use a cheap ally attack to clear a target before committing the rest of the turn.':'Preserve the Zombie and discard package. Keep a blue for your hero and ally costs before committing to a paid block.')
   if(own.startsWith('levia'))notes.push('Protect your 6+ power density. Check the graveyard and Blood Debt before trading away your only banish enabler.')
   if(own.startsWith('enigma'))notes.push('Protect a countered Shield when it will attack again. Compare blocking from hand with spending your ward board.')
   if(stats.total){
     if(s==='arcane'||s==='mixed')notes.push(blue+' blues in '+stats.total+' cards. '+worn.filter(arc).length+' recorded equipment pieces have Arcane Barrier or Spellvoid. Keep a pitch card available.')
     else if(s==='ward')notes.push(hand.filter(pop).reduce((n,c)=>n+c.qty,0)+' potential phantasm answers by printed stats. Confirm the attack has phantasm.')
     else if(s==='board')notes.push(hand.filter(c=>c.kind==='AA'&&c.price>=0&&c.price<=1).reduce((n,c)=>n+c.qty,0)+' attack actions cost 0 or 1. Check if the first can leave an action point.')
     else notes.push(stats.blocks+' of '+stats.total+' main cards have 3+ defense. '+blue+' blue. Plan a return hand before you block.')
   }
   if(p.id==='yorick_weaver_of_tales')return {...p,board:'Shared deck',trim:'Choose only changes allowed by this variant.',notes:[],picks:[],fmt}
   return {...p,board:plans[s][0],trim:plans[s][1],notes,picks,fmt}
 }
 // 24 Dec 2026. Match only exact hero faces. Never infer retirement from a name.
 const bench=new Set(['briar','oldhim','chane','oscilio'])
 const special=new Set(['brutus_summa_rudis','ruudi_gem_keeper','taipanis_dracai_of_judgement','the_librarian_magister_of_history','theryon_magister_of_justice'])
 const preview=new Set('azalea_ace_of_spades azalea_lone_vigilante babaza babaza_bloodbeat_heartfather huxley huxley_racketeer min_genius min_half_genius min_half_mad min_mad mortimer_living_virus vyle vyle_catalyst_of_collapse zuul zuul_clubcaste a_01_first_cogwarden'.split(' '))
 const additions={malice:2,malice_domina_of_the_dead:17,viserai_between_worlds:2,viserai_the_forsaken:17,baalghor_omen_of_the_end:6}
 function status(id,format){
   const f=Tuning.mask(format)
   if(!f||!Object.hasOwn(PrintBook.hero,id))return 'Unverified'
   if(preview.has(id))return 'Unreleased'
   if(id==='viserai_usurper')return 'Reverse face'
   if(special.has(id))return 'Special hero'
   if(f===2&&bench.has(id))return 'Benched'
   const flags=additions[id]??PrintBook.legal[id]
   if(flags==null)return 'Unverified'
   if(f===1&&flags===16)return 'Living Legend'
   if((f===4||f===8)&&Object.hasOwn(additions,id))return 'Unverified'
   return flags&f?'Legal':'Not eligible'
 }
 globalThis.Matchup={profile,build,styles,status}
})()
