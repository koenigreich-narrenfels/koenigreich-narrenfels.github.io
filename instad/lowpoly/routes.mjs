// From Codex' movement sandbox (city/routes.mjs, 2026-12-20); leben.mjs hides the old doorstep figures itself.
// trail(plot): optional points from an outlying plot through the town gate, so nobody walks through forest or palisade.
// Bind the old doorstep position to the resident, never to the order in a menu.
export function paths(plots,road,N,trail){
 // road.navi (free worlds only): the same goals as on the graph, but the way there leads over the navigation mesh round houses, water and walls
 const nodes=[],lookup=new Map()
 if(road.knoten)nodes.push(...road.knoten())   // free road network (welt/netz.mjs): curves instead of tiles
 else for(let x=0;x<N;x++)for(let z=0;z<N;z++)if(road(x,z)){
  const n={x:x+.5,z:z+.5,links:[]}
  for(const key of [(x-1)*N+z,x*N+z-1]){
   const near=lookup.get(key)
   if(near&&Math.abs(near.x-n.x)+Math.abs(near.z-n.z)===1){near.links.push(n);n.links.push(near)}
  }
  lookup.set(x*N+z,n);nodes.push(n)
 }
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const byId=new Map(plots.map(p=>[p.id,p]))
 function entrance(p,name){
  const house=p.house
  if(!house)return {x:p.x+1,z:p.z+1.91}
  const marker=house.children.find(o=>o.userData.homeResident===name)||house.userData.res
  const local=marker?.position.clone()||house.position.clone().set(0,0,.91)
  return house.localToWorld(local)
 }
 function route(id,i,name=''){
  const p=byId.get(id)
  if(!p||!nodes.length)return null
  let seed=17
  for(const ch of name||String(i))seed=(Math.imul(seed,31)+ch.codePointAt(0))>>>0
  const rate=.83+(seed%13)*.029
  let stamp,home,trips,period,phase
  function build(){
   home=entrance(p,name)
   let way=trail?.(p)??[]
   if(way.length){let k=0;way.forEach((q,i)=>{if(distance(q,home)<distance(way[k],home))k=i});way=way.slice(Math.max(1,k))}
   const from=way.at(-1)??home
   const start=nodes.reduce((a,b)=>distance(a,from)<=distance(b,from)?a:b)
   const prev=new Map([[start,null]]),depth=new Map([[start,0]])
   for(const [a] of prev)for(const b of a.links)if(!prev.has(b)){
    prev.set(b,a);depth.set(b,depth.get(a)+1)
   }
   const options=[...prev.keys()].filter(a=>depth.get(a)>=5&&depth.get(a)<=18&&a.links.length>=3)
   const choices=options.length?options:[...prev.keys()].filter(a=>a!==start)
   if(!choices.length)throw Error('Straßennetz isoliert: '+id)
   trips=[];period=0
   for(let j=0;j<Math.min(3,choices.length);j++){
    const goal=choices[(seed%choices.length+Math.floor(j*choices.length/3))%choices.length]
    const path=[]
    for(let n=goal;n;n=prev.get(n))path.unshift(n)
    const points=[home],lengths=[0]
    const append=q=>{
     const len=distance(q,points.at(-1));if(len<.00001)return
     points.push(q);lengths.push(lengths.at(-1)+len)
    }
    const frei=road.navi?.weg(home,goal)??[]
    if(frei.length)frei.forEach(append)
    else{
    // Reach the pavement along plot edges instead of crossing the next house.
    const dx=start.x-home.x,dz=start.z-home.z
    if(way.length)way.forEach(append)
    else if(Math.max(Math.abs(dx),Math.abs(dz))>1.65){
     const x=p.x+(home.x>p.x+1?2:0),z=p.z+(home.z>p.z+1?2:0)
     if(Math.abs(dx)>Math.abs(dz)){append({x:home.x,z});append({x:start.x,z})}
     else{append({x,z:home.z});append({x,z:start.z})}
    }
    for(const n of path)append(n)
    }
    const len=lengths.at(-1),walk=len/rate,pause=1.6+(seed%9)*.13,total=walk*2+pause
    const district=goal.x>N/2+5?'Ostviertel':goal.x<N/2-5?'Westviertel':goal.z<N/2-4?'Nordviertel':goal.z>N/2+4?'Südviertel':'Stadtmitte'
    trips.push({points,lengths,len,walk,pause,total,begin:period,district});period+=total
   }
   phase=(seed%997)/997*period
  }
  function refresh(){
   const o=p.house
   const key=(road.navi?.stand??'')+(o?[o.position.x,o.position.z,o.rotation.y,o.scale.x,o.scale.z].join('/'):'empty')
   if(key!==stamp){build();stamp=key}
  }
  function sample(sec){
   refresh()
   const clock=((sec+phase)%period+period)%period
   const trip=trips.findLast(a=>a.begin<=clock)
   const {points,lengths,len,walk,pause,total,begin,district}=trip
   const t=clock-begin,back=t>=walk+pause,moving=back||t<walk
   const d=Math.min(len,Math.max(0,(back?total-t:t)*rate))
   let k=1;while(k<points.length-1&&lengths[k]<d)k++
   const a=points[k-1],b=points[k],f=(d-lengths[k-1])/(lengths[k]-lengths[k-1])
   const x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f
   return {x,z,angle:Math.atan2(b.x-a.x,b.z-a.z)+(back?Math.PI:0),moving,step:d*11,
    variant:(seed+trips.indexOf(trip))%10,rest:Math.max(0,t-walk),
    activity:d<.22?'Am eigenen Haus':back?'Heimweg':moving?'Unterwegs · '+district:district,
    returnOffset:back?0:total-t-d/rate,untilHome:total-t}
  }
  sample.home=()=>{refresh();return {x:home.x,z:home.z}}
  sample.plot=id
  return sample
 }
 route.door=id=>{const h=entrance(byId.get(id));return {x:h.x,z:h.z}}
 return route
}