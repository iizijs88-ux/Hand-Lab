// Only use printing paths from the bundled reference. Recorded strings never become URLs.
;(()=>{
 const face=id=>Object.hasOwn(Faces,id)?Faces[id]:[]
 const label=id=>name(id,true)
 const owner=s=>s==='them'?'Opponent':'You'
 function collect(g){
   const map=new Map()
   function add(side,id,n,role,hit,against){
     if(!id||/^(card_?back|cb[0-9]|none|hidden|unknown|face_?down)/i.test(id))return
     const key=side+':'+id,c=Cards.printed(id),[,text='',type='']=face(id)
     if(!map.has(key))map.set(key,{side,id,turns:new Map(),type,ar:c.kind==='AR'||type.includes('Attack Reaction'),dr:c.kind==='DR'||type.includes('Defense Reaction'),hit:c.flags.includes('hit')||/\bhits?\b/i.test(text)})
     const x=map.get(key)
     if(hit)x.hit=true
     if(n==null)return
     if(!x.turns.has(n))x.turns.set(n,{links:new Set()})
     const t=x.turns.get(n)
     if(against)t.links.add(against)
     if(role==='attack')t.attack=true
     if(hit)t.hit=true
   }
   for(const t of g.turns||[]){
     for(const x of t.visible||[])add(x.side,x.id,t.n,x.role,x.hit,x.against)
     for(const a of t.incoming||[])add('them',a.id,t.n,'attack')
     for(const a of t.actions||[])if(['Play','Attack'].includes(a.kind))add('you',a.id,t.n,a.kind.toLowerCase())
   }
   for(const c of g.cards||[])if(c.played>0)add('you',c.cardId)
   return [...map.values()]
 }
 function pic(id){
   const path=face(id)[0]
   return path?'<img loading="lazy" referrerpolicy="no-referrer" alt="'+esc(label(id))+'" src="https://legendstory-production-s3-public.s3.amazonaws.com/media/cards/large/'+esc(path)+'">':''
 }
 const badge=x=>[x.ar?'Attack reaction':x.dr?'Defense reaction':'',x.hit?'On-hit watch':''].filter(Boolean).join(' · ')
 function panel(g){
   const rows=collect(g)
   if(!rows.length)return ''
   return '<details class="gallery"><summary>Card gallery <small>'+['them','you'].map(s=>owner(s)+' · '+rows.filter(x=>x.side===s).length).join('　')+'</small></summary><p class="tiny">Visible plays and combat cards by name and pitch. Opening loads images from Legend Story Studios. Older or partial games may miss reactions. On-hit watch flags possible effects, including conditional text. It does not confirm a trigger.</p><div class="shelf"></div></details>'
 }
 function render(el,rows,filter='all'){
   el.innerHTML='<div class="buttons">'+[['all','All cards'],['ar','Attack reactions'],['dr','Defense reactions'],['hit','On-hit watch']].map(([k,v])=>btn('facet',v+' · '+rows.filter(x=>k==='all'||x[k]).length,'small','data-id="'+k+'" aria-pressed="'+(k===filter)+'"')).join('')+'</div>'+
    ['them','you'].map(s=>{
      const list=rows.filter(x=>x.side===s&&(filter==='all'||x[filter]))
      return '<h3>'+owner(s)+'</h3>'+(list.length?'<div class="faces">'+list.map(x=>btn('face',pic(x.id)+'<b>'+esc(label(x.id))+'</b><small>'+esc(badge(x))+'</small><span>'+([...x.turns.keys()].map(n=>'T'+Number(n)).join(' · ')||'Match stats')+'</span>','face','data-i="'+rows.indexOf(x)+'"')).join('')+'</div>':'<p class="tiny">No cards recorded here for this filter.</p>')
    }).join('')
 }
 function inspect(x){
   if(!x)return
   const [,text,type]=face(x.id)
   const rules=(text||'No rules text in this snapshot.').replace(/\{([prdh])\}/g,(_,k)=>' '+({p:'power',r:'resource',d:'defense',h:'life'})[k])
   modal(label(x.id),'<div class="reader"><div>'+pic(x.id)+'</div><div><div class="eyebrow">'+owner(x.side)+' · '+esc(type||'Combat card')+'</div><p class="rules">'+esc(rules)+'</p>'+
     [...x.turns].map(([n,t])=>'<p class="ownNote">'+btn('returnTurn','Review T'+Number(n),'small','data-n="'+Number(n)+'"')+' '+esc([t.attack?'Attacked':'',...Array.from(t.links,id=>'On the chain with '+label(id)),t.hit?'Talishar flagged an active on-hit threat on this link.':''].filter(Boolean).join(' · '))+'</p>').join('')+
     '<p class="tiny">Reference printing and bundled rules text. Check the chosen mode, target and damage before treating an effect as resolved.</p></div></div>','cardReader')
 }
 document.addEventListener('toggle',e=>{
   const el=e.target
   if(el.matches?.('details.gallery')&&el.open&&el.isConnected&&game)render(el.querySelector('.shelf'),collect(game))
 },true)
 document.addEventListener('error',e=>{
   if(e.target.matches?.('.face img,.reader img,.scan img')){const note=document.createElement('span');note.textContent='Image unavailable';e.target.replaceWith(note)}
 },true)
 function reference(id,compare=false){
   if(!id)return ''
   const [path,text,type]=face(id),c=Cards.printed(id)
   const stats=[type||c.role,c.price>=0?'Cost '+c.price:'',c.power>0?'Power '+c.power:'',c.def>=0?'Defense '+c.def:''].filter(Boolean)
   const rules=(text||(!type?'Rules unavailable in this snapshot.':'No printed rules text.')).replace(/\{([prdh])\}/g,(_,k)=>' '+({p:'power',r:'resource',d:'defense',h:'life'})[k])
   const html='<div class="effect"><small>'+esc(stats.join(' · '))+'</small><div>'+esc(rules)+'</div>'+
     (path?'<details class="scan" data-card="'+esc(id)+'"><summary>Show card image</summary><div></div></details>':'')+'</div>'
   return compare?'<details class="compareEffect"><summary>Compare · '+esc(label(id))+'</summary>'+html+'</details>':html
 }
 document.addEventListener('toggle',e=>{
   const el=e.target
   if(el.matches?.('details.scan')&&el.open&&!el.querySelector('div').childNodes.length)
     el.querySelector('div').innerHTML=pic(el.dataset.card)
 },true)
 globalThis.Gallery={reference,panel,collect,render,inspect}
})()
