(() => {
'use strict'
const $ = s => document.querySelector(s)
const all = s => Array.from(document.querySelectorAll(s))
const params = new URLSearchParams(location.search)
let stay = params.get('stay')==='8000' ? 8000 : 6000
const names = ['all','friday','saturday','sunday']
const variants = {
  kudlu:['Kudlu Theertha','7 am to 4:30 pm'],
  arbi:['Arbi Falls','8:30 am to noon'],
  trek:['Kodachadri via Hidlumane','4:15 am to 9 pm'],
  tinton:['Tinton','7:15 am to 6:45 pm']
}
const rupees = n => '₹'+n.toLocaleString('en-IN')
const validDays = ['all','1','2','3']
let day = validDays.includes(params.get('day')) ? params.get('day') : 'all'
let sat = Object.hasOwn(variants,params.get('sat')) ? params.get('sat') : null
const anchorDay=names.indexOf(location.hash.slice(1))
if(anchorDay>0) day=String(anchorDay)
let falls = sat==='arbi'?'arbi':'kudlu'
const choiceHTML = '<div class="choosehead"><b>Choose one adventure</b><button hidden class="clear">Clear choice</button></div>'+
 '<div class="categories" role="group" aria-label="Adventure">'+
 '<button data-option="falls">Waterfalls<small>Kudlu or Arbi</small></button>'+
 '<button data-option="trek">Kodachadri<small>via Hidlumane</small></button>'+
 '<button data-option="tinton">Tinton<small>Resort day</small></button></div>'+
 '<div class="variants" role="group" aria-label="Waterfall choices">'+
 '<button data-option="kudlu">Kudlu Theertha</button><button data-option="arbi">Arbi Falls</button></div>'+
 '<output aria-live="polite"></output>'
all('.choices').forEach(el => el.innerHTML=choiceHTML)
const colors=['#2a3441','#087969','#b84717','#374ec2']
const places=[
 ['Udupi railway station',13.33609,74.77075,0,'Plan for noon Friday. Return Sunday by 7:40 pm.','Udupi railway station Indrali'],
 ['Golden Beach Homestay · provisional',13.35891,74.6985,0,'Check the full rate for five adults, including any extra bed.','Golden Beach Homestay Malpe Beach Road Udupi'],
 ['Sri Krishna Matha',13.34118,74.75201,1,'Morning visit and breakfast on Car Street.','Sri Krishna Matha Udupi'],
 ['Malpe Beach',13.36197,74.69753,1,'Try parasailing if the operator approves a no-dip flight.','Malpe Beach Udupi'],
 ['Kapu Lighthouse',13.22392,74.73682,1,'Aim for 4:45 pm at the tower. Leave by 6 pm for scooter return.','Kaup Lighthouse Karnataka'],
 ['Kudlu Theertha Falls',13.41039,75.12189,2,'Walk from the authorised forest gate. Check access before leaving.','Kudlu Theertha Falls Hebri','kudlu'],
 ['Arbi Falls',13.33661,74.79387,2,'Short seasonal outing. Check water flow in Manipal first.','Arbi Falls Manipal','arbi'],
 ['Hidlumane Falls',13.876913,74.888306,2,'Approximate cascade location. Start at the guide’s confirmed trailhead.','Hidlumane Falls Kodachadri','trek'],
 ['Kodachadri summit',13.86083,74.87472,2,'Follow the guide from the falls. Arrange a jeep descent in advance.','Kodachadri Peak Karnataka','trek'],
 ['Kollur',13.8634,74.81379,2,'Agree on an exact cab meeting point after the jeep descent.','Kollur Karnataka','trek'],
 ['Tinton Adventure Resort',13.5436285,74.9294192,2,'Thombathu near Belve. Day pass from 9 am to 5 pm.','Tinton Adventure Resort Belve Karnataka','tinton'],
 ['Malpe ferry area',13.36197,74.69753,1,'Check the actual departure point with the boat crew.','St Marys Island boating Malpe Beach'],
 ['St Mary’s Island',13.3792,74.67334,1,'Aim for 2 pm and allow two hours plus the queue. Confirm the last sailing.','St Marys Island Malpe Karnataka'],
 ['Malpe harbour',13.349,74.700,3,'Lunch at 11:30 am. Choose a nearby restaurant.','Restaurants Malpe Harbour'],
 ['Malpe Sea Walk',13.34789,74.69552,3,'Walk along the harbour at 10:45 am before lunch.','Malpe Sea Walk'],
 ['Delta Point',13.44582,74.69389,3,'Kodi Bengre. Stay on shore. Leave by 1:25 pm.','Delta Point Kodi Bengre'],
 ['Kemmannu Hanging Bridge',13.40968,74.71547,3,'Riverbank view only. Confirm your kayak launch nearby. Leave by 3:15 pm.','Kemmannu Hanging Bridge Thonse']
]
const map = window.L && L.map('canvas',{scrollWheelZoom:false,zoomSnap:0.5,zoomDelta:1,touchZoom:true,maxZoom:18,minZoom:6})
const pins=map && L.layerGroup().addTo(map)

if(map){
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'})
 tiles.on('tileerror',()=>{if(!$('#canvas .leaflet-tile-loaded'))$('#mapnotice').hidden=false})
 tiles.on('tileload',()=>$('#mapnotice').hidden=true).addTo(map)
} else {$('#mapnotice').hidden=false;$('#canvas').hidden=true}
places.push(['Malpe Beach Riders',13.36197,74.69753,0,'Bhagyashree Tea Stall, main beach entrance. Approximate pin. Confirm the handover point and rate for three scooters.','Bhagyashree Tea Stall Malpe Beach Udupi'])
const adventureDay=()=>sat==='trek'?2:3
const coastDay=()=>5-adventureDay()
function itinerary(d){
 if(d===1)return ['station','hotel','ferry','island','beach','hotel']
 if(d===coastDay())return ['hotel','rental','temple','beach','walk','harbour','delta','bridge',...(d===2?['kapu']:[]),'rental',...(d===3?['station']:[])]
 if(sat==='trek')return ['hotel','hidlu','summit','kollur','hotel']
 return ['hotel',...(sat?[sat==='tinton'?'resort':sat]:['kudlu','arbi','resort']),'station']
}
function route(d){
 return itinerary(d).map((id,i)=>[id,!sat&&d===3?[1,2,2,2,3][i]:i+1])
}
const ids=['station','hotel','temple','beach','kapu','kudlu','arbi','hidlu','summit','kollur','resort','ferry','island','harbour','walk','delta','bridge','rental']
// OSRM one-way road estimates from Golden Beach Homestay (Malpe).
// Use the beach launch for the island and Nittur for the off-road trek.
const stayDistance={
 station:'10 km',hotel:'0 km',temple:'7.4 km',beach:'400 m',
 kapu:'21.5 km',kudlu:'58 km + walk',arbi:'13.3 km',hidlu:'97.3 km to Nittur + trek',
 summit:'97.3 km to Nittur + trek',kollur:'75.2 km',resort:'49.3 km',ferry:'400 m',
 island:'400 m + ferry',harbour:'1.3 km',walk:'1.5 km',delta:'11.4 km',
 bridge:'7.9 km',rental:'400 m'
}
const accessNotes={
 hotel:'Approximate map location. Confirm the host’s pin before travel.',
 island:'Distance to the beach launch only. Confirm the jetty before walking there.',
 ferry:'Estimate to the beach launch. Confirm the jetty as the harbour is farther.',
 kudlu:'Road estimate to the approach only. Confirm the forest gate and trail.',
 hidlu:'Nittur is the reference village. Confirm the actual meeting point with your guide.',
 summit:'Allow about 11 km on foot from the trailhead via Hidlumane.'
}
const byId=Object.fromEntries(ids.map((id,i)=>[id,places[i]]))
const dayLabels=['','Friday','Saturday','Sunday']
const detail={
 '1.1':'Noon planning time. Scheduled arrival is 10:40 am.',
 '1.2':'Take autos straight to the stay. Drop bags and confirm the jetty.',
 '1.6':'Walk back after dinner near the beach.',
 '3.1':'Check out and arrange secure storage before leaving Malpe.'
}
let stops=[],focusStop=null
function numberedIcon(stop,count){
 const label=stop.number
 return L.divIcon({className:'stopPin',iconSize:[26,26],iconAnchor:[13,13],popupAnchor:[0,-12],
  html:'<span style="background:'+colors[stop.d]+'">'+label+'</span>'+(count>1?'<sup>+</sup>':'')})
}
function drawPins(){
 if(!map||!stops.length)return
 pins.clearLayers()
 const clusters=[]
 const ordered=focusStop?[focusStop,...stops.filter(s=>s!==focusStop)]:stops
 for(const s of ordered){
  const point=map.latLngToLayerPoint(s.point)
  const match=clusters.find(c=>c.point.distanceTo(point)<32)
  if(match)match.list.push(s)
  else clusters.push({point,list:[s]})
 }
 for(const {list} of clusters){
  const s=list[0]
  const label=s.label+' · '+stayDistance[s.id]+' from Golden Beach Homestay'+(list.length>1?' · '+(list.length-1)+' more':'')
  const marker=L.marker(s.point,{icon:numberedIcon(s,list.length),title:label,alt:label,riseOnHover:true})
  marker.bindTooltip(label,{direction:'auto',className:'distanceTip',offset:[7,0]})
  const block=document.createElement('div')
  const title=document.createElement('strong')
  title.textContent=s.label
  const a=document.createElement('a')
  a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.query)
  a.target='_blank'
  a.rel='noopener'
  a.textContent='Open in Google Maps ↗'
  const km=document.createElement('div')
  km.className='popupKm'
  km.textContent=stayDistance[s.id]+' from Golden Beach Homestay'
  block.append(title,km,s.desc)
  if(accessNotes[s.id])block.append(' '+accessNotes[s.id])
  block.append(a)
  if(list.length>1){
   const nearby=document.createElement('div')
   nearby.className='nearby'
   for(const other of list.slice(1)){
    const button=document.createElement('button')
    button.textContent=other.label+' · '+stayDistance[other.id]
    button.onclick=()=>zoomTo(other)
    nearby.append(button)
   }
   block.append(nearby)
  }
  marker.bindPopup(block,{maxWidth:215,autoPanPadding:[15,15]})
  marker.on('popupopen',()=>marker.closeTooltip())
  marker.on('add',()=>marker.getElement().setAttribute('aria-label',label))
  marker.addTo(pins)
  if(s===focusStop)s.marker=marker
 }
}
if(map)map.on('zoomend',drawPins)
function fit(){
 if(!map||!stops.length)return
 focusStop=null
 map.closePopup()
 map.fitBounds(stops.map(s=>s.point),{padding:[38,38],maxZoom:14,animate:false})
 $('#loc').value=''
 drawPins()
}
function zoomTo(s){
 if(!s){fit();return}
 focusStop=s
 $('#loc').value=String(stops.indexOf(s))
 map.setView(s.point,16,{animate:false})
 drawPins()
 s.marker.openPopup()
}
function redraw(){
 if(!map)return
 stops=[]
 $('#loc').replaceChildren(new Option('Choose a numbered stop',''))
 for(const d of [1,2,3]){
  if(day!=='all'&&day!==String(d))continue
  const group=document.createElement('optgroup')
  group.label=dayLabels[d]
  for(const [id,number] of route(d)){
   const [name,lat,lng,,desc,query,key]=byId[id]
   if(key && sat && key!==sat)continue
   const title=id==='rental'?(number===2?'Pick up scooters · Malpe Beach Riders':'Return scooters · Malpe Beach Riders'):id==='hotel'&&number>3?'Return to Malpe stay':name
   const extra=d===3&&id==='hotel'&&sat==='trek'?'Check out and confirm secure bag storage until 5 pm.':d===3&&id==='station'?'Arrive by 7:40 pm. Train at 9:04 pm.':d===2&&id==='hotel'?'Leave the big bags in your room.':null
   const label=dayLabels[d]+' '+number+' · '+title
   group.append(new Option(number+' · '+title+' · '+stayDistance[id],String(stops.length)))
   stops.push({key,id,point:[lat,lng],d,number,label,desc:extra||detail[d+'.'+number]||desc,query})
  }
  $('#loc').append(group)
 }
 fit()
}
$('#loc').onchange=e=>zoomTo(stops[e.target.value])
$('#fit').onclick=fit
function stopButton(d,n,key,label=''){
 const button=document.createElement('button')
 button.className='screen timetablePin'
 button.style.setProperty('--pin',colors[d])
 button.innerHTML='<span>'+n+'</span>'+label
 button.setAttribute('aria-label','Show '+dayLabels[d]+' stop '+n+' '+label+' on map')
 button.onclick=()=>{
  const stop=stops.find(s=>s.d===d&&s.number===n&&(!key||!s.key||s.key===key))
  if(!stop)return
  const canvas=$('#canvas')
  const rect=canvas.getBoundingClientRect()
  if(rect.top<62||rect.bottom>innerHeight)canvas.scrollIntoView({block:'center'})
  zoomTo(stop)
 }
 return button
}
const coast=$('#coast'),adventure=$('#adventure'),train=$('.trainhome')
const coastIntro=coast.querySelector('p'),normalIntro=coastIntro.innerHTML
const coastRows=Array.from(coast.querySelectorAll('tbody tr'))
const kapuRow=coastRows.at(-2),returnRow=coastRows.at(-1)
const lastCell=returnRow.innerHTML
const notes=Array.from(coast.querySelectorAll(':scope >p'))
const routeLabels={kudlu:['Kudlu Theertha'],arbi:['Arbi Falls'],trek:['Hidlumane','Summit','Kollur'],tinton:['Tinton']}
function schedule(){
 const trek=sat==='trek'
 const cd=coastDay(),ad=adventureDay()
 $('#'+names[cd]+' .actions').before(coast)
 $('#'+names[ad]+' .actions').before(adventure)
 $('#sunday .actions').before(train)
 $('#friday .next').textContent=trek?'Saturday trek →':'Coastal day →'
 const intro=adventure.querySelector('p')
 intro.hidden=trek
 coastIntro.innerHTML=trek?'Check out and arrange bag storage at the stay until 5 pm. Rent scooters only today. Skip Kapu to protect the return train.':normalIntro
 notes.at(-1).hidden=!!sat
 kapuRow.hidden=trek
 returnRow.innerHTML=trek?'<td>5:00 pm</td><td>Return scooters at Malpe Beach, collect bags and take autos to the station.</td>':lastCell
 $('#friday tbody tr:last-child td:last-child').textContent=trek?'Walk back after dinner and sleep early before the trek.':'Dinner near Malpe Beach. Walk back to the stay.'
 all('.timetablePin,.routeLine,.timeKm').forEach(b=>b.remove())
 for(const [d,rows] of [[1,all('#friday tbody tr')],[cd,coastRows.filter(r=>!r.hidden)]]){
  const order=itinerary(d)
  rows.forEach((r,i)=>{
   const cell=r.cells[0]
   const distance=document.createElement('small')
   distance.className='timeKm'
   distance.textContent=stayDistance[order[i]]
   distance.title=distance.textContent+' from Golden Beach Homestay'
   cell.prepend(stopButton(d,i+1))
   cell.append(distance)
  })
 }
 for(const [key,labels] of Object.entries(routeLabels)){
  const row=document.createElement('div')
  row.className='routeLine screen'
  if(key==='trek'&&!trek){
   const view=document.createElement('button')
   view.textContent='View Saturday trek instead'
   view.onclick=()=>{sat='trek';day='2';update();$('#map').scrollIntoView()}
   row.append(view)
  }else{
   ;['Golden Beach',...labels].forEach((label,i)=>row.append(stopButton(ad,i+1,key,label)))
  }
  $('.outing[data-plan="'+key+'"] h4').after(row)
 }
}
function link(){
 const url=new URL(location.href)
 if(day==='all')url.searchParams.delete('day')
 else url.searchParams.set('day',day)
 if(sat)url.searchParams.set('sat',sat)
 else url.searchParams.delete('sat')
 if(stay===8000)url.searchParams.set('stay','8000')
 else url.searchParams.delete('stay')
 url.hash='map'
 return url.href
}
// Split the existing five-person estimates by when the expense occurs.
// Per-person allowances, in rupees. Shared costs have already been divided by five.
const travelOut = {'Sleeper to Udupi':500,'Home to Bengaluru station':75}
const travelBack = {'Sleeper to Bengaluru':500,'Bengaluru station to home':75}
const firstDay = {'Autos to Malpe and local rides':240,'Island ferry':500,'Parasailing':1500,'Meals and water':500,'Extras':100}
const coastCosts = {'Malpe scooters · 1 day':360,'Fuel, helmets and local rides':200,'Kayaking':300}
const secondNight = {'Meals and water':550,'Entry and extras':100}
const lastDay = {'Station transfer':140,'Bag storage and extras':130}
const adventures = {
 kudlu:{'Cab':800,'Forest entry':100},
 arbi:{'Local rides':300},
 trek:{'Cab':1200,'Permit':400,'Guide':300,'Jeep and gate':912},
 tinton:{'Return cab':800,'Day pass with meals':1500}
}
const stageNames=['Bengaluru → Udupi','Day 1 · Fri','Day 2 · Sat','Day 3 · Sun','Udupi → Bengaluru']
const stageDates=['Thu 31 Dec','Fri 1 Jan','Sat 2 Jan','Sun 3 Jan','Sun 3 Jan to Mon 4 Jan']
const sumItems=items=>Object.values(items).reduce((sum,x)=>sum+x,0)
function costStages(key){
 const hiking=key==='trek'
 return [travelOut,{'Malpe night 1':stay/10,...firstDay},
  {'Malpe night 2':stay/10,...secondNight,...(hiking?adventures.trek:coastCosts)},
  {...lastDay,...(hiking?coastCosts:adventures[key]),'Meals and water':key==='tinton'?250:600},
  travelBack]
}
function tripTotal(key){
 return costStages(key).reduce((n,items)=>n+sumItems(items),0)
}
function stayBudget(){
 all('[data-stay]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.stay)===stay)))
 $('.staySplit').textContent=rupees(stay/2)+' per night for five · '+rupees(stay/5)+' each for both nights.'
 const stayRow=$('#stayCost')
 stayRow.cells[1].textContent=rupees(stay/5)
 stayRow.cells[2].textContent=rupees(stay)
 const shared=[travelOut,travelBack,firstDay,secondNight,coastCosts,lastDay].reduce(
  (sum,items)=>sum+sumItems(items)-(items['Meals and water']||0),stay/5)
 const subtotal=$('.rates tbody tr:last-child')
 subtotal.cells[1].textContent=rupees(shared)
 subtotal.cells[2].textContent=rupees(shared*5)
 all('.comparison tbody tr').forEach((r,i)=>{
  const key=Object.keys(variants)[i], cost=tripTotal(key)
  r.cells[3].textContent=rupees(cost)
  r.cells[4].textContent=rupees(cost*5)
  const info=$('.outing[data-plan="'+key+'"] p strong')
  info.textContent=rupees(cost)+' each · '+variants[key][1]
 })
}
function dailyBudget(){
 const keys=sat?[sat]:Object.keys(adventures)
 const plans=keys.map(k=>costStages(k).map(sumItems))
 const range=(values,m=1)=>{
  const low=Math.min(...values),high=Math.max(...values)
  return rupees(low*m)+(low===high?'':'–'+rupees(high*m))
 }
 const rows=stageNames.map((name,i)=>{
  const values=plans.map(v=>v[i])
  const current=String(i)===day
  return '<tr'+(current?' class="today"':'')+'><th scope="row">'+name+'</th><td>'+range(values)+'</td><td>'+range(values,5)+'</td></tr>'
 })
 const totals=plans.map(p=>p.reduce((s,x)=>s+x,0))
 $('#dailyRows').innerHTML=rows.join('')
 $('#dailyTotal').innerHTML='<tr><th scope="row">Full trip</th><td>'+range(totals)+'</td><td>'+range(totals,5)+'</td></tr>'
 $('#dailyTitle').textContent=sat?variants[sat][0]:'All options'
 const line=items=>Object.entries(items).map(([label,x])=>label+' '+rupees(x)).join(' · ')
 const compactNames={kudlu:'Kudlu',arbi:'Arbi',trek:'Kodachadri',tinton:'Tinton'}
 $('#expenseStages').innerHTML=stageNames.map((name,i)=>{
  const groups=new Map()
  for(const key of keys){
   const items=costStages(key)[i]
   const cost=sumItems(items)
   if(!groups.has(cost))groups.set(cost,{items,labels:[]})
   groups.get(cost).labels.push(compactNames[key])
  }
  const details=Array.from(groups.entries()).map(([cost,group])=>{
   const variant=groups.size===1?'':group.labels.join(' / ')+' · '
   return '<div class="stageItem"><strong>'+variant+rupees(cost)+' each · '+rupees(5*cost)+' for five</strong><div>'+line(group.items)+'</div></div>'
  }).join('')
  return '<div class="stageBlock"><h4>'+name+' <small>'+stageDates[i]+'</small></h4>'+details+'</div>'
 }).join('')
}

function update(){
 schedule()
 dailyBudget()
 stayBudget()
 const [name,time]=variants[sat] || ['Sunday outings','']
 const price=sat?tripTotal(sat):0
 const totals=Object.keys(variants).map(tripTotal)
 const category=sat===falls?'falls':sat
 const each=rupees(price)
 const group=rupees(price*5)
 all('[data-day]').forEach(b=>b.setAttribute('aria-pressed',String(day===b.dataset.day)))
 all('[data-option]').forEach(b=>b.setAttribute('aria-pressed',String([category,sat].includes(b.dataset.option))))
 all('.variants').forEach(v=>v.hidden=category!=='falls')
 $('.panel .choices').hidden=day==='1'
 all('.clear').forEach(b=>b.hidden=!sat)
 all('output').forEach(v=>v.textContent=sat?dayLabels[adventureDay()]+' · '+time+' · '+each+' each for 3 days':'Waterfalls or Tinton on Sunday. The trek moves to Saturday.')
 $('.topcost').textContent=!sat?rupees(Math.min(...totals))+' – '+rupees(Math.max(...totals))+' each ↓':name+' · '+each+' each ↓'
 $('.selection').textContent=!sat?'Compare all adventures below':name+' · '+each+' each · '+group+' for five'+(price>10000?' · '+rupees(price-10000)+' over ₹10,000 each':'')
 all('.comparison tbody tr').forEach((r,i)=>r.classList.toggle('chosen',Object.keys(variants)[i]===sat))
 all('.outing').forEach(o=>o.hidden=!!sat && o.dataset.plan!==sat)
 for(let i=1;i<=3;i++) $('#'+names[i]).hidden=day!=='all'&&day!==String(i)
 $('#area').textContent=day==='all'?'All three days':day==='1'?'St Mary’s Island & Malpe':Number(day)===adventureDay()?name:sat==='trek'?'Delta Point & backwaters':'Backwaters & Kapu'
 $('#read').textContent=day==='all'?'Full itinerary':'Day '+day+' plan'
 $('#first').textContent=day==='all'?'Start at Udupi station. Numbers restart each day.':day==='1'?'First stop · Udupi station at noon':day==='2'?'Start at Golden Beach · '+(sat==='trek'?'4:15 am':'6:30 am'):'Check out before leaving. Train at 9:04 pm.'
 $('#status').textContent=''
 all('.legend span').forEach((s,i)=>s.hidden=day!=='all'&&day!==String(i+1))
 const url=new URL(link())
 url.hash=location.hash
 if(names.includes(url.hash.slice(1))) url.hash=day==='all'?'plan':names[Number(day)]
 history.replaceState(null,'',url.href)
 redraw()
}
all('[data-stay]').forEach(b=>b.onclick=()=>{stay=Number(b.dataset.stay);update()})
all('.clear').forEach(b=>b.onclick=()=>{sat=null;falls='kudlu';update()})
all('[data-option]').forEach(button=>button.onclick=()=>{
 const key=button.dataset.option
 if(['kudlu','arbi'].includes(key))falls=key
 sat=key==='falls'?falls:key
 if(day!=='all') day=String(adventureDay())
 update()
})
all('[data-day]').forEach(button=>button.onclick=()=>{day=button.dataset.day;update()})
all('[data-view]').forEach(a=>a.onclick=()=>{day=a.dataset.view;update()})
all('.next').forEach(a=>a.onclick=()=>{
 const i=names.indexOf(a.hash.slice(1))
 if(i>0&&day!=='all'){day=String(i);update()}
})
$('#share').onclick=async()=>{
 try{
  await navigator.clipboard.writeText(link())
  $('#status').textContent=sat?'Link copied with your adventure.':'Link copied with all adventures.'
 } catch {$('#status').textContent=link()}
}
all('input[type=checkbox]').forEach((box,i)=>{
 try{
  const k='trips.udupi.'+(i===1?'v4':'v3')+'.check.'+i
  box.checked=localStorage.getItem(k)==='1'
  box.onchange=()=>localStorage.setItem(k,box.checked?'1':'0')
 }catch{}
})
if(map && window.ResizeObserver){
 const resize=new ResizeObserver(()=>{map.invalidateSize({animate:false});if(!$('#loc').value)fit()})
 resize.observe($('#canvas'))
}
update()
if(location.hash && document.getElementById(location.hash.slice(1)))requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView())
})()
