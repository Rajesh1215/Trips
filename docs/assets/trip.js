(() => {
'use strict'
const $ = s => document.querySelector(s)
const all = s => Array.from(document.querySelectorAll(s))
const params = new URLSearchParams(location.search)
const names = ['all','friday','saturday','sunday']
const variants = {
  kudlu:['Kudlu Theertha',8670,'7 am to 4:30 pm'],
  arbi:['Arbi Falls',8070,'8:30 am to noon'],
  trek:['Kodachadri via Hidlumane',10582,'4:15 am to 9 pm'],
  tinton:['Tinton',9720,'7:15 am to 7 pm']
}
const rupees = n => '₹'+n.toLocaleString('en-IN')
const validDays = ['all','1','2','3']
let day = validDays.includes(params.get('day')) ? params.get('day') : 'all'
let sat = Object.hasOwn(variants,params.get('sat')) ? params.get('sat') : null
const anchorDay=names.indexOf(location.hash.slice(1))
if(anchorDay>0) day=String(anchorDay)
let falls = sat==='arbi'?'arbi':'kudlu'
const choiceHTML = '<div class="choosehead"><b>Day 2 · Choose one Saturday outing</b><button hidden class="clear">Clear choice</button></div>'+
 '<div class="categories" role="group" aria-label="Saturday outing">'+
 '<button data-option="falls">Waterfalls<small>Kudlu or Arbi</small></button>'+
 '<button data-option="trek">Kodachadri<small>via Hidlumane</small></button>'+
 '<button data-option="tinton">Tinton<small>Resort day</small></button></div>'+
 '<div class="variants" role="group" aria-label="Waterfall choices">'+
 '<button data-option="kudlu">Kudlu Theertha</button><button data-option="arbi">Arbi Falls</button></div>'+
 '<output aria-live="polite"></output>'
all('.choices').forEach(el => el.innerHTML=choiceHTML)
const colors=['#2a3441','#087969','#b84717','#374ec2']
const places=[
 ['Udupi railway station',13.33609,74.77075,0,'Arrive Friday at 4:16 am. Return Sunday by 7:40 pm.','Udupi railway station Indrali'],
 ['Hotel Bhavani',13.3401454,74.7496898,0,'Confirm both nights and 6 am check-in.','Hotel Bhavani Boarding and Lodging Maruthi Veethika Udupi'],
 ['Sri Krishna Matha',13.34118,74.75201,1,'Morning visit and breakfast on Car Street.','Sri Krishna Matha Udupi'],
 ['Malpe Beach',13.36197,74.69753,1,'Lunch at noon and parasailing from 1 pm. Leave at 3:30 pm.','Malpe Beach Udupi'],
 ['Kapu Lighthouse',13.22392,74.73682,1,'Arrive around 4:45 pm for the tower and beach sunset.','Kaup Lighthouse Karnataka'],
 ['Kudlu Theertha Falls',13.41039,75.12189,2,'Walk from the authorised forest gate. Check access before leaving.','Kudlu Theertha Falls Hebri','kudlu'],
 ['Arbi Falls',13.33661,74.79387,2,'Short seasonal outing. Check water flow in Manipal first.','Arbi Falls Manipal','arbi'],
 ['Hidlumane Falls',13.876913,74.888306,2,'Approximate cascade location. Start at the guide’s confirmed trailhead.','Hidlumane Falls Kodachadri','trek'],
 ['Kodachadri summit',13.86083,74.87472,2,'Follow the guide from the falls. Arrange a jeep descent in advance.','Kodachadri Peak Karnataka','trek'],
 ['Kollur',13.8634,74.81379,2,'Agree on an exact cab meeting point after the jeep descent.','Kollur Karnataka','trek'],
 ['Tinton Adventure Resort',13.5436285,74.9294192,2,'Thombathu near Belve. Day pass from 9 am to 5 pm.','Tinton Adventure Resort Belve Karnataka','tinton'],
 ['Malpe ferry area',13.36197,74.69753,1,'Check the actual departure point with the boat crew.','St Marys Island boating Malpe Beach'],
 ['St Mary’s Island',13.3792,74.67334,1,'Aim for the 9 am sailing from Malpe. Confirm return by 11:45 am.','St Marys Island Malpe Karnataka'],
 ['Malpe harbour',13.349,74.700,3,'Lunch around noon. Choose a nearby restaurant.','Restaurants Malpe Harbour'],
 ['Malpe Sea Walk',13.34789,74.69552,3,'Walk along the harbour at 10:45 am before lunch.','Malpe Sea Walk'],
 ['Delta Point',13.44582,74.69389,3,'Kodi Bengre. Stay on shore. Leave by 2:35 pm.','Delta Point Kodi Bengre'],
 ['Kemmannu Hanging Bridge',13.40968,74.71547,3,'Riverbank view only. Confirm your kayak launch nearby. Leave by 4:30 pm.','Kemmannu Hanging Bridge Thonse']
]
const map = window.L && L.map('canvas',{scrollWheelZoom:false,zoomSnap:0.5,zoomDelta:1,touchZoom:true,maxZoom:18,minZoom:6})
const pins=map && L.layerGroup().addTo(map)

if(map){
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'})
 tiles.on('tileerror',()=>{if(!$('#canvas .leaflet-tile-loaded'))$('#mapnotice').hidden=false})
 tiles.on('tileload',()=>$('#mapnotice').hidden=true).addTo(map)
} else {$('#mapnotice').hidden=false;$('#canvas').hidden=true}
const routes={
 1:[['station',1],['hotel',2],['temple',3],['ferry',4],['island',5],['beach',6],['kapu',7],['hotel',8]],
 2:[['hotel',1],['kudlu',2],['arbi',2],['hidlu',2],['summit',3],['kollur',4],['resort',2]],
 3:[['hotel',1],['temple',2],['walk',3],['harbour',4],['delta',5],['bridge',6],['hotel',7],['station',8]]
}
const ids=['station','hotel','temple','beach','kapu','kudlu','arbi','hidlu','summit','kollur','resort','ferry','island','harbour','walk','delta','bridge']
const byId=Object.fromEntries(ids.map((id,i)=>[id,places[i]]))
const dayLabels=['','Friday','Saturday','Sunday']
const detail={
 '1.1':'Arrive at 4:16 am. Take autos to the hotel around 5:35 am.',
 '2.1':'Leave your bags here. Depart at the time shown for your chosen outing.',
 '3.1':'Check out at 6 am and arrange bag storage until the evening.',
 '3.2':'Breakfast on Car Street near Krishna Matha. Leave by 10 am.',
 '1.8':'Dinner and return to the hotel for the night.',
 '3.7':'Collect all bags by 6:20 pm and leave for the station by 7:10 pm.',
 '3.8':'Reach the station by 7:40 pm for the 9:04 pm train.'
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
  const label=s.label+(list.length>1?' · '+(list.length-1)+' more':'')
  const marker=L.marker(s.point,{icon:numberedIcon(s,list.length),title:label,alt:label,riseOnHover:true})
  marker.bindTooltip(label,{direction:'top',offset:[0,-12]})
  const block=document.createElement('div')
  const title=document.createElement('strong')
  title.textContent=s.label
  const a=document.createElement('a')
  a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.query)
  a.target='_blank'
  a.rel='noopener'
  a.textContent='Open in Google Maps ↗'
  block.append(title,document.createElement('br'),s.desc,a)
  if(list.length>1){
   const nearby=document.createElement('div')
   nearby.className='nearby'
   for(const other of list.slice(1)){
    const button=document.createElement('button')
    button.textContent=other.label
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
  for(const [id,number] of routes[d]){
   const [name,lat,lng,,desc,query,key]=byId[id]
   if(key && sat && key!==sat)continue
   const title=d===1&&number===8?'Back to the hotel':d===3&&number===7?'Hotel · collect bags':d===3&&number===2?'Car Street & Krishna Matha':name
   const label=dayLabels[d]+' '+number+' · '+title
   group.append(new Option(number+' · '+title,String(stops.length)))
   stops.push({key,point:[lat,lng],d,number,label,desc:detail[d+'.'+number]||desc,query})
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
for(const [d,steps] of [[1,[1,2,3,4,5,6,6,7,8]],[3,[1,2,3,4,5,6,7,8,8]]]){
 all('#'+names[d]+' tbody tr').forEach((row,i)=>{
  const cell=row.cells[0]
  cell.prepend(stopButton(d,steps[i]))
 })
}
const routeLabels={kudlu:['Kudlu Theertha'],arbi:['Arbi Falls'],trek:['Hidlumane','Summit','Kollur'],tinton:['Tinton']}
for(const [key,labels] of Object.entries(routeLabels)){
 const row=document.createElement('div')
 row.className='routeLine screen'
 ;['Hotel',...labels].forEach((label,i)=>row.append(stopButton(2,i+1,key,label)))
 $('.outing[data-plan="'+key+'"] h4').after(row)
}
function link(){
 const url=new URL(location.href)
 if(day==='all')url.searchParams.delete('day')
 else url.searchParams.set('day',day)
 if(sat)url.searchParams.set('sat',sat)
 else url.searchParams.delete('sat')
 url.hash='map'
 return url.href
}
function update(){
 const [name,price,time]=variants[sat] || ['All Saturday options',0,'']
 const category=sat===falls?'falls':sat
 const each=rupees(price)
 const group=rupees(price*5)
 all('[data-day]').forEach(b=>b.setAttribute('aria-pressed',String(day===b.dataset.day)))
 all('[data-option]').forEach(b=>b.setAttribute('aria-pressed',String([category,sat].includes(b.dataset.option))))
 all('.variants').forEach(v=>v.hidden=category!=='falls')
 $('.panel .choices').hidden=day!=='2'&&day!=='all'
 all('.clear').forEach(b=>b.hidden=!sat)
 all('output').forEach(v=>v.textContent=sat?time+' · '+each+' each for 3 days':'Saturday starts at the hotel. Choose an outing to see the route.')
 $('.topcost').textContent=!sat?'₹8,070 – ₹10,582 each ↓':name+' · '+each+' each ↓'
 $('.selection').textContent=!sat?'Compare all Saturday options below':name+' · '+each+' each · '+group+' for five'+(price>10000?' · '+rupees(price-10000)+' over ₹10,000 each':'')
 all('.comparison tbody tr').forEach((r,i)=>r.classList.toggle('chosen',Object.keys(variants)[i]===sat))
 all('.outing').forEach(o=>o.hidden=!!sat && o.dataset.plan!==sat)
 for(let i=1;i<=3;i++) $('#'+names[i]).hidden=day!=='all'&&day!==String(i)
 $('#area').textContent=day==='all'?'All three days':day==='1'?'St Mary’s Island & Kapu':day==='2'?name:'Delta Point & backwaters'
 $('#read').textContent=day==='all'?'Full itinerary':'Day '+day+' plan'
 $('#first').textContent=day==='all'?'Start at Udupi station. Numbers restart each day.':day==='1'?'First stop · Udupi station at 4:16 am':day==='2'?'Start at Hotel Bhavani · '+(sat?time:'choose an outing'):'First stop · Check out at 6 am'
 $('#status').textContent=''
 all('.legend span').forEach((s,i)=>s.hidden=day!=='all'&&day!==String(i+1))
 const url=new URL(link())
 url.hash=location.hash
 if(names.includes(url.hash.slice(1))) url.hash=day==='all'?'plan':names[Number(day)]
 history.replaceState(null,'',url.href)
 redraw()
}
all('.clear').forEach(b=>b.onclick=()=>{sat=null;falls='kudlu';update()})
all('[data-option]').forEach(button=>button.onclick=()=>{
 const key=button.dataset.option
 if(['kudlu','arbi'].includes(key))falls=key
 sat=key==='falls'?falls:key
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
  $('#status').textContent=sat?'Link copied with your Saturday choice.':'Link copied with all Saturday options.'
 } catch {$('#status').textContent=link()}
}
all('input[type=checkbox]').forEach((box,i)=>{
 try{
  const k='trips.udupi.v3.check.'+i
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
