(() => {
 const slug=s=>String(s||'').trim().toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'')
 const fmt=s=>slug(s).replace(/_/g,' ').replace(/\b[a-z]/g,v=>v.toUpperCase())
 const colors=['','Red','Yellow','Blue']
 const all=new Map,byNum=new Map
 function add(group,k,v){
   const [name,pitch]=v, key=slug(name+(pitch?' '+colors[pitch]:''))
   const img=group==='E'?'SEN'+String(k).padStart(3,'0'):k
   const c={name,pitch,key,k:+k,group,text:v.at(-2),type:v.at(-1),def:v.at(-3)}
   byNum.set(group+k,c);all.set(key,c)
   if(group==='E')all.set(img.toLowerCase(),c)
 }
 for(const group of ['M','E'])for(const [k,v] of Object.entries(Tables[group]))add(group,k,v)
 for(const [k,name] of [[5241,'Malice'],[5242,'Malice, Domina of the Dead'],[5355,'Vox Necropolis'],[5124,'Appalling Bearers']])
    add('M',k,[name,0,0,0,'',''])
 const group=id=>['malice_domina_of_the_dead','malice'].includes(slug(id))?'M':slug(id)==='enigma'?'E':''
 const types={AA:'Attack action',A:'Action',I:'Instant',DR:'Defense reaction',AR:'Attack reaction',W:'Weapon',C:'Hero',B:'Block',E:'Equipment',T:'Token',D:'Demi-hero'}
 function printed(id,facts){
   // Talishar uses a double underscore between the halves of split cards.
   const raw=String(id||'').trim().toLowerCase()
   const key=Object.hasOwn(PrintedCards,raw)||facts?.has(raw)?raw:slug(raw)
   const local=Object.hasOwn(PrintedCards,key)?PrintedCards[key]:null
   const f=facts?.get(key)
   const name=local?.[0]||fmt(key.replace(/_(red|yellow|blue)$/,''))||'Unknown card'
   const color=colors.findIndex((v,i)=>i>0&&key.endsWith('_'+v.toLowerCase()))
   const kind=f?.type||local?.[5]||''
   const flags=(local?.[7]||'').split(',')
   return {name,key,known:!!local||!!f,kind,role:types[kind]||kind||'Card',
     price:f?.cost??local?.[2]??-1,pitch:f?.pitch??local?.[1]??Math.max(0,color),
     power:f?.power??local?.[3]??-1,def:f?.blockValue??local?.[4]??-1,sub:f?.subtype||local?.[6]||'',
     debt:f?.hasBloodDebt??flags.includes('debt'),flags,weaponPrice:local?.[8]??-1,arcane:local?.[9]||0}
 }
 function get(id){
   const key=slug(id)
   if(all.has(key))return all.get(key)
   if(key.endsWith('_inner_chi_blue'))return byNum.get('E38')
   return printed(id)
 }
 const num=(group,k)=>byNum.get(group+Math.abs(k))
 const hero=id=>group(id)==='M'?'Malice':group(id)==='E'?'Enigma':id?printed(id).name:'Unknown hero'
 const name=(id,color=false)=>{const c=get(id);return c.name+(color&&c.pitch?' ('+colors[c.pitch]+')':'')}
 function payments(p){
   if(!p?.options?.length||p.options.length>12)return []
   const found=new Map
   function search(at,chosen,sum){
     if(sum>=p.due){
       const signature=chosen.slice().sort().join('|')
       if(!found.has(signature))found.set(signature,{ids:chosen,left:sum-p.due})
       return
     }
     for(let i=at;i<p.options.length;i++){
       const id=p.options[i],pitch=get(id).pitch
       if(pitch)search(i+1,[...chosen,id],sum+pitch)
     }
   }
   search(0,[],0)
   return Array.from(found.values()).sort((a,b)=>a.ids.length-b.ids.length||a.left-b.left)
 }
 // A branch must find legal payments before it can commit to an action.
 // Buffer these locally and emit them only under that action's declaration.
 const fund=(s,pitch)=>({...s,pendingPitches:[...(s.pendingPitches||[]),pitch]})
 const declare=(s,step)=>({...s,steps:[...s.steps,step,...(s.pendingPitches||[])],pendingPitches:null})
 globalThis.Cards={fund,declare,printed,payments,get,num,slug,fmt,colors,group,hero,name}
})()
