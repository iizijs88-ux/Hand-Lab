(() => {
  const clean=s=>s.toLowerCase().trim().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,90)
  const fields='cardsUsed cardsBlocked cardsPitched cardsDiscarded cardsLeft resourcesUsed resourcesLeft damageThreatened damageDealt damageBlocked damagePrevented damageTaken lifeGained'.split(' ')
  function parseCSV(text){
    const src=text.replace(/^\uFEFF/,'').replace(/\r/g,'')
    const parts=src.split(/^=+\s*PLAYER\s+([12])\s*=+$/gmi), out=[]
    for(let i=1;i<parts.length;i+=2){
      const section=parts[i+1],seat=+parts[i],hero=clean(section.match(/^Hero: *(.+)$/mi)?.[1]||'')
      const result=({winner:'Win',loser:'Loss',draw:'Draw'})[clean(section.match(/^Result,(.+)$/mi)?.[1]||'')]||'Finished'
      const turns=[],cards=[]
      const [top,bottom]=section.split(/TURN BY TURN BREAKDOWN\s*\nTurn,Cards Played,[^\n]*\n/i)
      if(!bottom)continue
      for(const row of bottom.split('\n')){
        if(!row.trim())continue
        const ns=row.trim().split(',')
        if(ns.length<14 || !ns.slice(0,14).every(x=>/^\d{1,5}$/.test(x)) || turns.length>=160)break
        turns.push({n:+ns[0],actions:[],incoming:[],metric:Object.fromEntries(fields.map((f,j)=>[f,+ns[j+1]]))})
      }
      const play=top.split(/CARD PLAY STATS\s*\n[^\n]*\n/i)[1]?.split(/\n\s*\n/)[0]||''
      for(const row of play.split('\n').slice(0,150)){
        const c=row.match(/^"([^"]+)",(\d+),(\d+),(\d+),(\d+),(\d+)/)
        if(!c)continue
        const k=c[1].replace(/\(([123])\)$/,(_,v)=>['','red','yellow','blue'][v])
        cards.push({cardId:clean(k),played:+c[2],blocked:+c[3],pitched:+c[4],discarded:+c[5],hits:+c[6]})
      }
      if(turns.length)out.push({hero,seat,result,turns,cards,csv:true,deck:'',ai:false,format:'',first:0,last:turns.at(-1).n})
    }
    for(const g of out)g.opp=out.find(x=>x.seat!==g.seat)?.hero||''
    return out
  }
  globalThis.parseCSV=parseCSV
})()
