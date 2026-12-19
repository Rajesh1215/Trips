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
let sat = Object.hasOwn(variants,params.get('sat')) ? params.get('sat') : 'tinton'
const anchorDay=names.indexOf(location.hash.slice(1))
if(anchorDay>0) day=String(anchorDay)
let falls = sat==='arbi'?'arbi':'kudlu'
const choiceHTML = '<b>Day 2 · Choose one Saturday outing</b>'+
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
 ['Malpe Beach',13.36197,74.69753,1,'Friday parasailing. Confirm the Sunday ferry boarding point here.','Malpe Beach Udupi'],
 ['Kapu Lighthouse',13.22392,74.73682,1,'Arrive around 4:45 pm for the tower and beach sunset.','Kaup Lighthouse Karnataka'],
 ['Kudlu Theertha Falls',13.41039,75.12189,2,'Walk from the authorised forest gate. Check access before leaving.','Kudlu Theertha Falls Hebri','kudlu'],
 ['Arbi Falls',13.33661,74.79387,2,'Short seasonal outing. Check water flow in Manipal first.','Arbi Falls Manipal','arbi'],
 ['Hidlumane Falls',13.876913,74.888306,2,'Approximate cascade location. Start at the guide’s confirmed trailhead.','Hidlumane Falls Kodachadri','trek'],
 ['Kodachadri summit',13.86083,74.87472,2,'Follow the guide from the falls. Arrange a jeep descent in advance.','Kodachadri Peak Karnataka','trek'],
 ['Kollur',13.8634,74.81379,2,'Agree on an exact cab meeting point after the jeep descent.','Kollur Karnataka','trek'],
 ['Tinton Adventure Resort',13.5436285,74.9294192,2,'Thombathu near Belve. Day pass from 9 am to 5 pm.','Tinton Adventure Resort Belve Karnataka','tinton'],
 ['Malpe ferry area',13.36197,74.69753,3,'Check the actual departure point with the boat crew.','St Marys Island boating Malpe Beach'],
 ['St Mary’s Island',13.3792,74.67334,3,'Ferry only. Confirm the return time.','St Marys Island Malpe Karnataka'],
 ['Malpe harbour',13.349,74.700,3,'Lunch around noon. Choose a nearby restaurant.','Restaurants Malpe Harbour'],
 ['Malpe Sea Walk',13.34789,74.69552,3,'Short harbour walk if time allows.','Malpe Sea Walk'],
 ['Delta Point',13.44582,74.69389,3,'Kodi Bengre. Stay on shore. Leave by 2:35 pm.','Delta Point Kodi Bengre'],
 ['Kemmannu Hanging Bridge',13.40968,74.71547,3,'Riverbank view only. Confirm your kayak launch nearby. Leave by 4:30 pm.','Kemmannu Hanging Bridge Thonse']
]
const map = window.L && L.map('canvas',{scrollWheelZoom:false,zoomSnap:0.5,zoomDelta:1,touchZoom:true,maxZoom:18,minZoom:6})
const pins=map && L.layerGroup().addTo(map)
let markers=[]
if(map){
 const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'})
 tiles.on('tileerror',()=>{if(!$('#canvas .leaflet-tile-loaded'))$('#mapnotice').hidden=false})
 tiles.on('tileload',()=>$('#mapnotice').hidden=true).addTo(map)
} else {$('#mapnotice').hidden=false;$('#canvas').hidden=true}
function fit(){
 if(!map||!markers.length)return
 map.closePopup()
 map.fitBounds(L.featureGroup(markers).getBounds(),{padding:[32,35],maxZoom:14,animate:false})
 $('#loc').value=''
}
function redraw(){
 if(!map)return
 pins.clearLayers()
 markers=[]
 $('#loc').replaceChildren(new Option('Choose a place',''))
 for(const [title,lat,lng,d,desc,q,key] of places){
  if(d===2 && sat!==key)continue
  if(day==='all' && title==='Malpe ferry area')continue
  if(day!=='all' && d && String(d)!==day)continue
  if(day==='2'&&title==='Udupi railway station')continue
  const marker=L.circleMarker([lat,lng],{radius:6,color:'#fff',weight:2,fillOpacity:1,fillColor:colors[d]})
  marker.bindTooltip(title,{direction:'top',offset:[0,-6]})
  const url='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(q)
  marker.bindPopup('<strong>'+title+'</strong><br>'+desc+'<a target="_blank" rel="noopener" href="'+url+'">Open in Google Maps ↗</a>',{maxWidth:210,autoPanPadding:[15,22]})
  marker.on('popupopen',()=>marker.closeTooltip())
  marker.addTo(pins)
  $('#loc').add(new Option(title,String(markers.length)))
  markers.push(marker)
 }
 fit()
}
$('#loc').onchange=e=>{
 if(!e.target.value){fit();return}
 const marker=markers[Number(e.target.value)]
 map.setView(marker.getLatLng(),15,{animate:false})
 marker.openPopup()
}
$('#fit').onclick=fit
function link(){
 const url=new URL(location.href)
 url.searchParams.set('day',day)
 url.searchParams.set('sat',sat)
 url.hash='map'
 return url.href
}
function update(){
 const [name,price,time]=variants[sat]
 const category=sat===falls?'falls':sat
 const each=rupees(price)
 const group=rupees(price*5)
 all('[data-day]').forEach(b=>b.setAttribute('aria-pressed',String(day===b.dataset.day)))
 all('[data-option]').forEach(b=>b.setAttribute('aria-pressed',String([category,sat].includes(b.dataset.option))))
 all('.variants').forEach(v=>v.hidden=category!=='falls')
 $('.panel .choices').hidden=day!=='2'&&day!=='all'
 all('output').forEach(v=>v.textContent=time+' · '+each+' each for 3 days')
 $('.topcost').textContent=name+' · '+each+' each ↓'
 $('.selection').textContent=name+' · '+each+' each · '+group+' for five'+(price>10000?' · '+rupees(price-10000)+' over ₹10,000 each':'')
 all('.comparison tbody tr').forEach((r,i)=>r.classList.toggle('chosen',Object.keys(variants)[i]===sat))
 all('.outing').forEach(o=>o.hidden=o.dataset.plan!==sat)
 for(let i=1;i<=3;i++) $('#'+names[i]).hidden=day!=='all'&&day!==String(i)
 $('#area').textContent=day==='all'?'All three days':day==='1'?'Malpe & Kapu':day==='2'?name:'Island & backwaters'
 $('#read').textContent=day==='all'?'Full itinerary ↓':'Day '+day+' plan ↓'
 $('#status').textContent=''
 all('.legend span').forEach((s,i)=>s.hidden=i!==3&&day!=='all'&&day!==String(i+1))
 const url=new URL(link())
 url.hash=location.hash
 if(names.includes(url.hash.slice(1))&&day!=='all') url.hash=names[Number(day)]
 history.replaceState(null,'',url.href)
 redraw()
}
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
  $('#status').textContent='Link copied with your day and Saturday choice.'
 } catch {$('#status').textContent=link()}
}
all('input[type=checkbox]').forEach((box,i)=>{
 try{
  const k='trips.udupi.v3.check.'+i
  box.checked=localStorage.getItem(k)==='1'
  box.onchange=()=>localStorage.setItem(k,box.checked?'1':'0')
 }catch{}
})
update()
if(location.hash && document.getElementById(location.hash.slice(1)))requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView())
})()
