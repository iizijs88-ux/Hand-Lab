// Hand Lab • Aura and phantasm interactions
;(() => {
const cards=Tables.E
const drop=(a,i)=>{let b=a.slice(),j=b.indexOf(i);if(j>=0)b.splice(j,1);return b}
const subtract=(a,b)=>b.reduce(drop,a)
const distinct=a=>[...new Set(a)],num=(a,i)=>a.filter(v=>v===i).length
const nameOf=i=>cards[Math.abs(i)][0],pitch=i=>cards[Math.abs(i)][1],label=i=>nameOf(i)+([10,21,12,30].includes(Math.abs(i))?' ('+['','Red','Yellow','Blue'][pitch(i)]+')':'')+(i<0?' (arsenal)':'')
const ward=i=>i===37?1:3,readyAura=(i,n=0)=>({i,n,used:false})
const phantasm=[10,21,24,26,27]
function solveMist(o){
 const found=new Map(),seen=new Map(),max=65000
 let nodes=0
 const log=(s,t,d='',power=0)=>Cards.declare({...s,atk:s.atk+power},{t,d,power})
 function pay(s,c,fn,def=false){
 if(nodes>=max)return
 if(s.r>=c){fn({...s,r:s.r-c});return}
 if(!def&&!s.pendingPitches&&s.tunic)pay(log({...s,r:s.r+1,tunic:false},'Use Fyendal’s Spring Tunic','Remove 3 energy counters · +1 resource'),c,fn)
 if(!def&&!s.pendingPitches&&s.spring&&s.ap)pay(log({...s,r:s.r+1,spring:false},'Destroy Blossom of Spring','Gain 1 resource · go again'),c,fn)
 for(let i of distinct(s.h))if(i>0&&pitch(i))pay(Cards.fund({...s,h:drop(s.h,i),r:s.r+pitch(i),blues:s.blues+Number(pitch(i)===3)},{t:'Pitch '+nameOf(i),d:['','Red','Yellow','Blue'][pitch(i)]+' · +'+pitch(i)+' resources'}),c,fn,def)
 }
 function create(s,i,n=0){return {...s,a:[...s.a,readyAura(i,n)],created:s.created||i===37}}
 function buff(s,j,n){return {...s,a:s.a.map((a,k)=>k===j?{...a,n:a.n+n}:a)}}
 function visit(s){
 if(++nodes>max)return
 let key=[s.h.slice().sort(),s.a.map(a=>[a.i,a.n,+a.used].join('.')).sort(),s.r,s.blues,s.blue,s.chi,s.trans,s.first,s.created,s.tunic,s.spring,s.arms,s.ap,s.block,s.hp,s.shoes,s.pop].join('|')
 if((seen.get(key)??-1)>=s.atk)return
 seen.set(key,s.atk)
 let score=s.atk+s.block+s.hp,remaining=s.a.reduce((v,a)=>v+ward(a.i),0)
 let rank=score*1e5+(o.aggressive?s.atk*1e7:0)+s.h.length*500+remaining*40+Number(!!s.spring)*12+Number(!!s.arms)*12-s.steps.length
 if(o.inc&&o.life!=null&&s.block+o.life<=o.inc)rank-=1e11
 let signature=[s.atk,s.block,s.hp,remaining,s.h.length].join('/')
 if(!found.has(signature)||found.get(signature).rank<rank)found.set(signature,{...s,score,rank,remaining})
 if(s.chi&&s.h.includes(38)&&s.ap)visit(log(create({...s,h:drop(s.h,38),chi:false,blues:s.blues+1},37,1),'Activate Enigma','Pitch Inner Chi for 3 Chi · make a Shield with +1'))
 if(s.ap)s.a.forEach((a,j)=>{
 if(a.used||o.cosmo===false)return
 const cost=a.i===37&&s.first?0:1
 pay(s,cost,v=>visit(log({...v,first:a.i===37?false:v.first,ap:a.n>0,a:v.a.map((b,k)=>k===j?{...b,used:true}:b)},'Attack · '+nameOf(a.i),(cost?'Pay 1':'First Shield free')+(a.n?' · +'+a.n+' · go again':''),ward(a.i)+a.n)))
 if(s.arms)pay(s,1,v=>visit(log(buff({...v,arms:false},j,1),'Flip Uphold Tradition','Pay 1 · +1 counter on '+nameOf(a.i))))
 })
 for(let i of distinct(s.h)){
 const k=Math.abs(i),[n,p,c,pow]=cards[k],u={...s,h:drop(s.h,i),blue:s.blue||p===3}
 if(k===38)continue
 if(k>=31&&k<=35){
 if((k===33&&!o.oppGrave)||(k===34&&!o.myGrave)||k===31)continue
 if(k===35&&!u.h.some(j=>j>0))continue
 if(!s.blue&&k!==32&&!u.h.some(j=>Math.abs(j)>=31&&Math.abs(j)<=35))continue
 let t={...u,h:s.blue?[...u.h,38]:u.h,hp:s.hp+Number(k===32),trans:s.trans||s.blue}
 let d=({32:'Gain 1 life',33:'Banish opposing graveyard card',34:'Bottom an action from graveyard',35:'Draw and bottom the drawn card'})[k]
 visit(log(t,'Play '+label(i),d+(s.blue?' · transcend into Inner Chi':'')));continue
 }
 if(!s.ap)continue
 if(k===15||k===16)pay(u,c,v=>{let b=Number(k===16&&v.blues>0);visit(log(create(v,k,b),'Play '+label(i),'Pay '+c+' · ward 3'+(b?' · +1 counter':'')))})
 if(k===13&&s.a.some(a=>a.i===37))s.a.forEach((a,j)=>{if(!a.used)pay(u,1,v=>visit(log(buff(v,j,3),'Play '+label(i),'Instant · pay 1 · +3 counters on '+nameOf(a.i))))})
 if(k===14)pay(u,2,v=>visit(log(create(v,37,s.a.length?0:3),'Play '+label(i),'Pay 2 · create a Shield'+(s.a.length?'':' with +3')+' · go again')))
 if(!pow)continue
 pay(u,c,v=>{
 let ga=k===26||(k===22&&v.created)||(k===25&&v.trans)
 let note=(c?'Pay '+c:'Free')+(ga?' · go again':'')+(k===27&&v.a.some(a=>a.i===37)?' · overpower':'')
 if(phantasm.includes(k)&&s.pop){
 let w=log({...v,pop:false,ap:false},'Phantasm · '+label(i),note+' · destroyed'+(k===24?' · make a Shield':''))
 if(k===24)w=create(w,37)
 visit(w)
 if(v.shoes)pay(w,3,t=>visit(log({...t,shoes:false,ap:true},'Destroy Silent Stilettos','Pay 3 · gain an action point')))
 return
 }
 if(k===11)pay(log(v,'Attack · '+label(i),'Pay 3'),1,t=>visit(log({...t,ap:false},'Look Tuff · extra cost','Pay 1',8)))
 visit(log({...v,ap:ga},'Attack · '+label(i),note+(k===11?' · decline extra cost':phantasm.includes(k)?' · phantasm':''),pow-(k===11?1:0)+(k===23&&v.created?1:0)))
 })
 }
 }
 function damage(s,left){
 if(nodes>=max)return
 if(left>0&&s.a.length){
 s.a.forEach((a,j)=>{
 let v=log({...s,a:s.a.filter((_,k)=>k!==j),block:s.block+(o.unpreventable?0:Math.min(left,ward(a.i)))},'Ward · '+nameOf(a.i),(o.unpreventable?'Destroyed · no prevention':'Destroy to prevent '+Math.min(left,ward(a.i)))+(a.i===15&&s.blues?' · create a Shield':''))
 if(a.i===15&&s.blues)v=create(v,37)
 damage(v,o.unpreventable?left:left-ward(a.i))
 });return
 }
 visit({...s,r:o.r,blues:o.blues,blue:o.blue,trans:o.trans,created:o.created,first:o.first,ap:true,chi:o.chi})
 }
 function defend(s,j=0){
 if(nodes>=max)return
 let b=Math.min(o.inc,s.block+s.sky*s.blues+(s.declared?o.unity:0))
 damage({...s,block:b},o.inc-b)
 if(b>=o.inc)return
 for(let l=j;l<s.h.length;l++){
 let i=s.h[l],k=Math.abs(i),[n,p,c,pow,d,txt,type]=cards[k],reaction=type.includes('Defense Reaction')
 if(i<0&&!reaction&&![17,31,15,16].includes(k))continue
 if(k===29&&!o.small)continue
 const instant=[15,16,17,31].includes(k)
 if(instant&&k!==31&&o.unpreventable)continue
 const limits=instant?{}:GearRules.declare(o.board,s,o.card(i),i<0,reaction)
 if(!limits)continue
 let v={...s,...limits,h:drop(s.h,i)}
 if(k===15||k===16){pay(v,c,w=>defend(log(create(w,k,Number(k===16&&w.blues>0)),'Play '+label(i),'Pay '+c+' before damage · ward 3'),0),true);continue}
 if(k===17||k===31)d=k===17?4:1
 if(!d)continue
 if(i<0)d+=k===20?2:[12,30].includes(k)?1:0
 let gain=k===17&&o.behind?1:0
 pay(v,reaction||k===17?c:0,w=>defend(log({...w,block:w.block+d,sky:w.sky+Number(k===28),hp:w.hp+gain},'Defend · '+label(i),((reaction||k===17)&&c?'Pay '+c+' · ':'')+d+' stopped'+(k===28?' +1 per blue pitched':'')+(gain?' · gain 1 life':'')),0),true)
 }
 }
 let start={tunic:o.tunic,h:o.h,a:o.a,r:o.board?.r||0,hp:0,atk:0,block:o.preBlock||0,blues:0,sky:0,steps:[],spring:o.spring,arms:o.arms,shoes:o.shoes,pop:o.pop}
 if(o.inc)defend(start);else damage(start,0)
 return {lines:[...found.values()].sort((a,b)=>b.rank-a.rank).slice(0,6),limited:nodes>=max}
}

globalThis.Enigma={solveMist}
})()
