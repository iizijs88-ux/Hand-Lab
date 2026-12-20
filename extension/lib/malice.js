// Hand Lab • Malice line search
;(() => {
const D=Tables.M
const corpse=5178,cmd=5281,templar=5290,toll=5256,fs=5221,colors=['','Red','Yellow','Blue']
const nm=i=>D[Math.abs(i)][0],p=i=>D[Math.abs(i)][1],z=i=>D[Math.abs(i)][5].includes('Zombie Ally'),label=i=>nm(i)+(p(i)&&Object.values(D).some(v=>v[0]===nm(i)&&v[1]!==p(i))?' ('+colors[p(i)]+')':'')+(i<0?' (arsenal)':''),remove=(a,i)=>{let b=a.slice();b.splice(b.indexOf(i),1);return b},unique=a=>[...new Set(a)],count=(a,i)=>a.filter(v=>v===i).length
function solve(o){
 let best=new Map,seen=new Map,nodes=0,limit=46000
 const log=(s,i,t,d='',power=0)=>Cards.declare({...s,atk:s.atk+power},{i:Math.abs(i),t,d,power})
 function paid(s,c,fn){
 if(s.r>=c){fn({...s,r:s.r-c});return}
 if(!s.pendingPitches&&s.tunic)paid(log({...s,r:s.r+1,tunic:false},0,'Use Fyendal’s Spring Tunic','Remove 3 energy counters · +1 resource'),c,fn)
 if(!s.pendingPitches&&s.spring&&s.ap)paid(log({...s,r:s.r+1,spring:false},0,'Use Blossom of Spring','Destroy chest · +1 resource · go again'),c,fn)
 if(!s.pendingPitches&&s.threads&&s.trigger)paid(log({...s,r:s.r+1,threads:false},0,'Tap Dead Threads','Ally entered graveyard · +1 resource'),c,fn)
 for(let i of unique(s.h))if(i>0)paid(Cards.fund({...s,h:remove(s.h,i),r:s.r+p(i)},{i,t:'Pitch '+nm(i),d:colors[p(i)]+' · +'+p(i)+' resources'}),c,fn)
 }
 const buried=(s,i)=>({...s,g:[...s.g,i],trigger:true})
 function sacrifice(s,fn){
 for(let i of unique(s.h))if(i>0&&z(i))fn(buried({...s,h:remove(s.h,i)},i),'Discard '+nm(i))
 for(let i of unique(s.a)){
 let real=Math.abs(i)!==corpse,ga=real?s.a.filter(v=>Math.abs(v)===templar).length:0
 fn({...s,a:remove(s.a,i),b:s.b+Number(real),gate:s.gate+ga,trigger:s.trigger||real},'Destroy '+nm(i)+(real?' · +1 banished Corpse':' · ceases to exist')+(ga?' · +'+ga+' Gate':''))
 }}
 function attack(s,i,base,go,detail='',ally=false,boost=0,next=0){
 let k=Math.abs(i),bonus=s.buff+(ally?s.zbuff+s.a.filter(v=>Math.abs(v)===cmd).length:0)
 let ga=go||s.swift||(base<=3&&s.trot)||(ally&&(s.zgo||s.horde))
 let hit=o.hit,notes=[detail]
 if(s.commit){notes.push('On hit · create '+s.commit+' banished Corpse'+(s.commit>1?'s':''));if(hit)s={...s,b:s.b+s.commit}}
 if(k===5365){notes.push('On hero hit · zombies get go again');if(hit)s={...s,horde:true}}
 if(k===5284||k===5287)notes.push('On hero hit · banish from '+(k===5284?'hand':'arsenal'))
 let u={...s,buff:next,swift:false,commit:0,trot:base>3&&s.trot,ap:!!ga}
 if(ally){
 u.zbuff=0;u.zgo=false;u.dig=false
 if(s.dig){notes.push('On hit · destroy attacker')
 if(hit){let real=k!==corpse;u.a=remove(s.a,-k);if(real){u.b++;u.trigger=true;u.gate+=s.a.filter(v=>Math.abs(v)===templar).length}}}
 }
 if(ga)notes.push('Go again')
 function reactions(v,extra,n){
 visit(log(v,k,ally?'Attack with '+nm(k):'Attack · '+label(i),[...notes,...n].filter(Boolean).join(' · '),base+bonus+extra+boost))
 for(let j of unique(v.h))if((Math.abs(j)===3611&&base<=3)||(ally&&Math.abs(j)===5248)){
 let w={...v,h:remove(v.h,j)}
 if(Math.abs(j)===5248&&hit)w.gate++
 reactions(w,extra+1,[...n,label(j)+' +1'+(Math.abs(j)===5248?' (Gate on hit or death)':'')])
 }}
 reactions(u,0,[])
 }
 function visit(s){
 if(++nodes>limit)return
 let key=[s.h.slice().sort(),s.tunic,s.spring,s.swift,s.danse,s.arm,s.bz,s.pull,s.fetched,s.a.slice().sort(),s.g.slice().sort(),s.b,s.gate,s.r,s.ap,s.ready,s.trigger,s.threads,s.buff,s.zbuff,s.trot,s.zgo,s.dig,s.commit,s.horde,s.block,s.heal,s.draw].join('|')
 if((seen.get(key)??-1)>=s.atk)return
 seen.set(key,s.atk)
 let score=s.atk+Math.min(o.inc,s.block)+s.heal
 let rank=score*100000+(o.powerOnly?s.atk*10000000:0)+(s.h.length+s.draw)*100+s.a.length*20-s.b*12+s.gate*4-s.steps.length
 if(o.inc&&o.life!=null&&s.block+o.life<=o.inc)rank-=1e11
 let signature=[s.atk,Math.min(s.block,o.inc),s.heal,s.h.length,s.a.length,s.b,s.gate,s.draw].join('/')
 if(!best.has(signature)||best.get(signature).rank<rank)best.set(signature,{...s,score,rank})
 if(!s.ap||nodes>=limit)return
 for(let i of unique(s.h)){
 let k=Math.abs(i),u={...s,h:remove(s.h,i)},play=(v,d)=>visit(log(v,k,'Play '+label(i),d))
 if([5119,5148,5149,5150,5256,5257,5258,5243,5244,5245,5365].includes(k)){
 let a=D[k][2];attack(u,i,a,k!==5365)
 for(let j of unique(u.h))if(j>0&&z(j)){
 let v=buried({...u,h:remove(u.h,j)},j),d='Discard '+nm(j)
 if(k===5119)attack({...v,b:v.b+1},i,a,true,d+' · +1 banished Corpse')
 if(nm(k)==='Ominous Toll')attack({...v,gate:v.gate+1},i,a,true,d+' · +1 Gate')
 if(nm(k)==='Bone Mass')attack({...v,buff:v.buff},i,a,true,d+' · next attack +1',false,0,1)
 if(k===5365)attack(v,i,a,true,d+' · +3',false,3)
 if(nm(k)==='Malignant Migration'&&v.b)attack(buried({...v,b:v.b-1},corpse),i,a,true,d+' · move Corpse to graveyard')
 }
  }else if(k===5329){
 attack(u,i,4,false)
 if(s.swift)for(let j of unique(u.h))if(j>0&&z(j))attack({...u,h:remove(u.h,j),bz:[...u.bz,j],gate:u.gate+1},i,4,false,'Banish '+nm(j)+' · +1 Gate')
 }else if(k===5367)paid(u,1,v=>play({...v,b:v.b+1},'Pay 1 · create a banished Corpse'))
 else if([5273,5274,5275].includes(k)&&s.pull)play({...u,gate:u.gate+1,pull:false},'Opt 2 · assuming matching pitch · +1 Gate')
 else if([5326,5327,5328,5368].includes(k)){
 for(let j of unique([...s.bz,...(s.b?[corpse]:[])])){
 let v=buried(j===corpse?{...u,b:u.b-1}:{...u,bz:remove(u.bz,j)},j)
 let d='Move '+nm(j)+' to graveyard · '
 if(k===5328)play({...v,swift:true},d+'next attack gets go again')
 else if(k===5326)play({...v,heal:v.heal+1},d+'gain 1 life')
 else play({...v,buff:v.buff+4-p(k)},d+'next attack +'+(4-p(k)))
 }}
 else if(k===5221){
 function modes(v,c,ds){
 for(let mask=0;mask<8;mask++)if(mask.toString(2).split('1').length-1===c){
 attack({...v,gate:v.gate+Number(!!(mask&4))},i,3,!!(mask&2),[...ds,mask&1?'+2 power':'',mask&4?'+1 Gate':''].filter(Boolean).join(' · '),false,mask&1?2:0)}
 if(c<3)sacrifice(v,(w,d)=>modes(w,c+1,[...ds,d]))
 }modes(u,0,[])
 }else if(k===5201)play({...u,zbuff:u.zbuff+4,dig:true},'X = 0 · next zombie +4')
 else if(k===5294)paid(u,1,v=>play({...v,gate:v.gate+1},'Pay 1 · +1 Gate'))
 else if(k===3718&&!s.trot)play({...u,trot:true},'Next attack with base ≤3 gets go again')
 else if(nm(k)==='Commit to Corruption')play({...u,buff:u.buff+4-p(k),commit:u.commit+1},'Next attack +'+(4-p(k)))
 else if(nm(k)==='Rally the Coast Guard')paid(u,3,v=>attack(v,i,D[k][2],false))
 else if(k===5343)sacrifice(u,(v,d)=>play({...v,draw:v.draw+1,ready:true},d+' · ready Malice and draw 1 (unscored)'))
 else if(nm(k)==='Skeletal Puppetry'){
 let pump=(v,d)=>play({...v,zbuff:v.zbuff+4-p(k),zgo:true},d+' · next ally +'+(4-p(k))+' and go again')
 paid(u,2,v=>pump(v,'Pay 2'));for(let j of unique(u.h))if(j>0&&z(j))pump(buried({...u,h:remove(u.h,j)},j),'Discard '+nm(j))
 }else if(k===3321){
 for(let j of unique(o.deck))if(count(o.deck,j)>count(o.used,j)+count(u.fetched,j)&&(z(j)||j===99)){
 let v={...u,fetched:[...u.fetched,j]}
 play(j===99?{...v,heal:v.heal+3}:buried(v,j),'Deck → graveyard · '+nm(j)+(j===99?' · gain 3 life':''))
 }}
 }
 if(s.arm==='grasp')for(let j of unique(s.h))if(j>0&&z(j))paid({...s,arm:'',h:remove(s.h,j)},1,v=>visit(log(buried({...v,zbuff:v.zbuff+3,dig:true},j),0,'Destroy Undead Grasp','Pay 1 · discard '+nm(j)+' · next zombie +3')))
 if(s.arm==='reach')for(let j of unique(s.g))if(j!==corpse){
 let u={...s,arm:'',g:remove(s.g,j),h:[...s.h,j]}
 for(let i of unique(u.h))if(i>0){
 let v={...u,h:remove(u.h,i),heal:u.heal+(i===99?3:0)}
 visit(log(z(i)?buried(v,i):v,0,'Destroy Reach Beyond the Grave','Return '+nm(j)+' · discard '+nm(i)+(i===99?' · gain 3 life':'')))
 }}
 function swing(v,j,d,revived=false){
 let w={...v,a:[...v.a,-j]}
 attack(w,j,3,j===corpse,d,true)
 if(v.danse&&j!==corpse&&revived&&!v.swift&&!v.zgo&&!v.trot&&!v.horde)paid({...w,danse:false},2,t=>attack(log(t,0,'Activate Danse Macabre','Pay 2 and tap · destroy at end phase'),j,3,true,d,true))
 }
 if(o.vox!==false)for(let j of unique(s.a))if(j>0)paid({...s,a:remove(s.a,j)},1,v=>swing(v,j,'Vox · pay 1 and tap'))
 function summon(v,j,origin){
   const cost=j===corpse?2:0
   paid(v,cost,w=>swing(log(w,j,'Play '+nm(j),'From '+origin+(cost?' · pay '+cost:'')),j,'Vox',origin==='graveyard'))
 }
 if(o.vox!==false&&s.ready)for(let j of unique(s.g))paid({...s,ready:false,g:remove(s.g,j)},1,v=>summon(log(v,0,'Activate Malice','Pay 1 and tap · choose '+nm(j)),j,'graveyard'))
 if(o.vox!==false&&s.gate&&s.b)paid({...s,gate:s.gate-1,b:s.b-1},1,v=>summon(log(v,0,'Activate Gate to Iarathael','Pay 1'),corpse,'banish'))
 }
 function defend(s,start=0){
 if(nodes>limit)return
 visit(s.declared&&o.unity?{...s,block:s.block+o.unity}:s)
 if(!o.inc||nodes>limit||s.block+(s.declared?o.unity:0)>=o.inc)return
 if(!o.unpreventable&&s.arm==='bearers'&&s.block<o.inc)for(let j of unique(s.h))if(j>0&&z(j))defend(log({...s,arm:'',h:remove(s.h,j),g:[...s.g,j],block:s.block+2},0,'Destroy Appalling Bearers','Discard '+nm(j)+' · prevent 2'),0)
 for(let j=start;j<s.h.length;j++){
 let i=s.h[j],k=Math.abs(i),block=D[k][3]
 if(!(block>0))continue
 const c=o.card(i),limits=GearRules.declare(o.board,s,c,i<0,c.kind==='DR')
 if(!limits)continue
 let u={...s,...limits,h:remove(s.h,i),block:s.block+block,heal:s.heal+(k===99?3:0)}
 let go=(v,d)=>defend(log(v,k,'Defend · '+label(i),d),0)
 go(u,block+' defense'+(k===99?' · gain 3 life':''))
 if(nm(k)==='Rally the Coast Guard')for(let l of unique(u.h))if(l>0){
 let v={...u,h:remove(u.h,l),block:u.block+3,heal:u.heal+(l===99?3:0)}
 go(z(l)?{...v,g:[...v.g,l]}:v,'Discard '+nm(l)+' · 5 defense'+(l===99?' · gain 3 life':''))
 }
 if(k===5147||nm(k)==='Corpse Cover')sacrifice(u,(v,d)=>go({...v,trigger:false,block:v.block+2},d+' · '+(block+2)+' total stopped'))
 }}
 defend({tunic:o.tunic,spring:o.spring,arm:o.arm,danse:o.danse,bz:o.bz||[],pull:o.pull,h:o.h,a:o.a,g:o.g,b:o.b,gate:o.gate,r:o.r,ready:o.ready,threads:o.threads,trigger:false,buff:0,zbuff:0,commit:0,...o.effects,ap:true,steps:[],atk:0,heal:0,block:o.preBlock||0,draw:0,fetched:[]})
 return {lines:[...best.values()].sort((a,b)=>b.rank-a.rank).slice(0,6),limited:nodes>limit}
}

globalThis.Malice={solve,z}
})()
