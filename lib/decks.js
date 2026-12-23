// Deck identities are local. Only a normalized FaBrary ID joins distinct
// events. A common hero name alone can never link two different lists.
(()=>{
 const clean=(s,n=90)=>typeof s==='string'?s.replace(/[\x00-\x1f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,n):''
 const norm=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'')
 const link=x=>String(x||'').trim().match(/^(?:https:\/\/(?:www\.)?fabrary\.net\/decks\/)?([0-9A-HJKMNP-TV-Z]{26})(?:[/?#].*)?$/i)?.[1]?.toUpperCase()||''
 const compact=rows=>(rows||[]).filter(r=>r.numCopies>0).map(({cardId,numCopies})=>({cardId,numCopies}))
 const asHero=x=>{
   const id=Cards.slug(x),alias=PrintBook.ids[String(x||'').toUpperCase()]
   return [id,alias].find(k=>k&&Object.hasOwn(PrintBook.hero,k))||Object.keys(PrintBook.hero).find(k=>norm(PrintedCards[k][0])===norm(x))||''
 }
 let lookup
 function resolve(s,print=''){
   const byPrint=PrintBook.ids[print.toUpperCase()]
   if(byPrint)return byPrint
   if(!lookup){
     lookup=new Map()
     for(const [id,[name,pitch]] of Object.entries(PrintedCards)){
       const key=norm(name)
       if(!lookup.has(key))lookup.set(key,new Map)
       const options=lookup.get(key)
       if(!options.has(pitch)||id.endsWith('_'+Cards.colors[pitch]?.toLowerCase()))options.set(pitch,id)
     }
   }
   const raw=s.trim()
   if(Object.hasOwn(PrintedCards,raw.toLowerCase()))return raw.toLowerCase()
   const color=raw.match(/\s+(?:[-–]\s*)?[(\[]?(red|yellow|blue|[ryb123])[)\]]?$/i)
   const pitch=color?({r:1,y:2,b:3}[color[1][0].toLowerCase()]||+color[1]):null
   const opts=lookup.get(norm(color?raw.slice(0,color.index):raw))
   if(pitch)return opts?.get(pitch)
   if(opts?.size===1)return [...opts.values()][0]
   if(opts?.has(0))return opts.get(0)
 }
 function parse({text='',title='',format='',hero='',url='',parts=null}){
   const deck=link(url),ids={cards:[],gear:[],inventory:[]},unmatched=[]
   let h=asHero(hero),label=clean(title),fmt=clean(format,48),part='cards',color='',expected=0
   function add(raw,q,section,print=''){
     const item=clean(raw,125)
     if(!item&&!print)return
     const id=resolve(item,print)
     if(!id||!Number.isInteger(q)||q<1||q>100){unmatched.push(item||print);return}
     const c=Cards.printed(id)
     if(c.kind==='C'&&section!=='inventory'){h=h||id;return}
     if(section==='extra')return
     const zone=section==='inventory'?'inventory':section==='gear'||c.kind.split(',').some(t=>['W','E','D'].includes(t))?'gear':'cards'
     if(ids[zone].length+q>240)throw Error('This list exceeds 240 cards in one section.')
     ids[zone].push(...Array(q).fill(id))
   }
   if(parts){
     for(const v of parts.slice(0,5)){
       if(!['cards','gear','inventory'].includes(v.section))continue
       if(v.section==='cards')expected=Number(v.total)||0
       for(const entry of v.rows.slice(0,240))add(entry.name,1,v.section,clean(entry.print,18))
     }
   }else{
    if(text.length>65000)throw Error('Choose a smaller deck export.')
    for(let line of text.split(/\r?\n/)){
      line=line.trim().replace(/^[-•*]\s+/,'').replace(/^#+\s*/,'').trim()
      if(!line)continue
      const meta=line.match(/^(deck name|name|format|hero|title|class|creator|author|description)\s*:\s*(.+)$/i)
      if(meta){
        const k=meta[1].toLowerCase(),v=clean(meta[2])
        if(k==='hero')h=h||asHero(v)||Cards.slug(v)
        if(k==='format')fmt=fmt||v
        if(['name','deck name','title'].includes(k))label=label||v
        continue
      }
      if(/^(?:https?:|created with|exported|made with|see .*fabrary|view .*fabrary|built .*fabrary|deck .*fabrary|\/\/)/i.test(line))continue
      const section=line.toLowerCase().replace(/[\d()/\[\]:]/g,'').trim()
      if(/^(arena|arena cards|equipment|weapons?|equipment & weapons|equipment and weapons|weapons and equipment)$/.test(section)){part='gear';color='';continue}
      if(/^(deck|deck cards|main|mainboard|main deck|maindeck|cards|actions)$/.test(section)){part='cards';color='';continue}
      if(/^(inventory|inventory cards|sideboard|sideboard cards|side board|maybeboard)$/.test(section)){part='inventory';color='';continue}
      if(/^(tokens?|extras?)$/.test(section)){part='extra';continue}
      if(/^(red|blue|yellow)s?$/.test(section)){color=section.replace(/s$/,'');if(part==='gear')part='cards';continue}
      const count=line.match(/^(?:x\s*)?(\d{1,3})\s*(?:[×x]\s*|\s+)(.+)$/i)
      const tail=!count&&line.match(/^(.+?)\s+[x×](\d+)$/i)
      const q=+(count?.[1]||tail?.[2]||1)
      let item=(count?.[2]||tail?.[1]||line).trim()
      if(part==='extra')continue
      const code=item.match(/(?:^|\[)([A-Z0-9]{3}\d{3})(?:\]|$)/)?.[1]||''
      if(!code&&color&&!resolve(item)&&!item.match(/\((red|yellow|blue)\)$/i))item+=' ('+color+')'
      if(!count&&!tail&&!code&&!resolve(item)&&!label&&!h&&!ids.cards.length&&part==='cards'&&!/\((red|yellow|blue)\)$/i.test(item)){label=clean(line);continue}
      add(item,q,part,code)
    }
   }
   const cards=Roster.tally(ids.cards),gear=Roster.tally(ids.gear),inventory=Roster.tally(ids.inventory)
   if(expected&&expected!==ids.cards.length)unmatched.push('Read '+ids.cards.length+' of '+expected+' main cards')
   return {id:deck||'',title:label||[h?Cards.hero(h):'Deck',deck.slice(-6)].filter(Boolean).join(' · '),hero:h,format:fmt,deck,cards,gear,inventory,
      missing:unmatched.slice(0,50),source:parts?'FaBrary':'Text export',updated:Date.now()}
 }
 function stats(rows,facts=[]){
   const map=new Map(facts.map(v=>[v.id,v]))
   const pitches=[0,0,0,0],costs=[0,0,0,0,0,0],types={}
   let power=0,defense=0,sixes=0,known=0,blocks=0,total=0,debt=0,unknown=0
   for(const {cardId,numCopies:n} of rows){
     const c=Cards.printed(cardId,map)
     total+=n;pitches[c.pitch>=1&&c.pitch<=3?c.pitch:0]+=n
     costs[c.price<0?5:Math.min(4,c.price)]+=n
     types[c.role]=(types[c.role]||0)+n
     if(c.known){known+=n;defense+=Math.max(0,c.def)*n}else unknown+=n
     if(c.def>=3)blocks+=n
     if(c.power>=6)sixes+=n
     if(c.debt)debt+=n
     if(c.kind==='AA'&&c.power>0)power+=c.power*n
   }
   return {pitches,costs,types,total,blocks,sixes,debt,power,unknown,avgBlock:known?(defense/known).toFixed(2):'–'}
 }
 function fromGame(g){
   const r=g.roster||{},cards=compact(Roster.rows(g))
   if(!cards.length||g.csv||['previous','saved'].includes(r.stage)&&!g.cards?.some(c=>c.numCopies>0))return
   const deck=link(g.deck||r.link),h=g.hero||r.hero
   return {id:deck||'match-'+g.key,deck,title:Cards.hero(h)+(deck?' · '+deck.slice(-6):' · '+g.game),hero:h,format:g.format||r.format||'',
     cards,gear:compact(r.gear),inventory:compact(r.inventory),facts:(r.facts||[]).filter(f=>!Object.hasOwn(PrintedCards,f.id)),source:'Talishar',updated:g.end||Date.now(),missing:[],gameKey:g.key}
 }
 function combine(entries,entry){
   const old=entries.find(x=>x.id===entry.id)
   const header=old&&entry.source==='Talishar'?{title:old.title||entry.title}:{}
   // Keep explicitly imported builds independent from match-specific sideboards.
   if(old?.cards?.length&&entry.source==='Talishar'&&['FaBrary','Text export'].includes(old.source))return entries
   const merged={...old,...entry,...header,facts:entry.facts||[],hero:entry.hero||old?.hero||'',format:entry.format||old?.format||''}
   return [merged,...entries.filter(x=>x.id!==entry.id)]
 }
 function attach(g,library){
   if(!g?.deck||!g.hero||g.roster?.cards?.length)return false
   const d=library.find(x=>x.deck===g.deck&&x.hero===g.hero&&x.cards?.length&&!x.missing?.length)
   if(!d)return false
   g.roster={stage:'saved',hero:g.hero,link:g.deck,base:[],gear:[],inventory:[],facts:d.facts||[],cards:compact(d.cards)}
   return true
 }
 globalThis.Decks={clean,link,parse,stats,resolve,asHero,compact,fromGame,combine,attach}
})()
