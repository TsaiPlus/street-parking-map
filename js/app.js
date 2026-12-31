// Street parking map. Plain JavaScript, no build step.
{
const $=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg';
const Y=y=>3100-y,pts=s=>s.split(' ').map(p=>p.split(',').map(Number));
const nice=s=>s.replace('Dekalb','DeKalb').replace(/ Av$/,' Ave');
const WD=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const SIDE={N:['north',0,1],S:['south',0,-1],E:['east',1,0],W:['west',-1,0]};
// move a sign position onto its street, then out to its own curb
const curbAt=(st,sd,x,y)=>{const P=pts(S[st]);let b=null;for(let i=0;i<P.length-1;i++){const [ax,ay]=P[i],dx=P[i+1][0]-ax,dy=P[i+1][1]-ay,l=dx*dx+dy*dy,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l)),cx=ax+t*dx,cy=ay+t*dy,d=Math.hypot(x-cx,y-cy);if(!b||d<b.d)b={d,cx,cy,nx:-dy/Math.sqrt(l),ny:dx/Math.sqrt(l)}}const k=(b.nx*SIDE[sd][1]+b.ny*SIDE[sd][2])>0?32:-32;return [b.cx+b.nx*k,b.cy+b.ny*k,b.nx*k/32,b.ny*k/32]};
const F=RAW.split('\n').map((l,id)=>{const [st,a,b,sd,days,s,e,len,r,runs]=l.split('|');const seg=runs.split(';').map(q=>{const [x1,y1,x2,y2]=q.split(',').map(Number);return [curbAt(st,sd,x1,y1),curbAt(st,sd,x2,y2)]});const all=seg.flat(),x=all.reduce((t,p)=>t+p[0],0)/all.length,y=all.reduce((t,p)=>t+p[1],0)/all.length;const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);return {id,len:+len,n:[all[0][2],all[0][3]],span:Math.hypot(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)),key:[st,a,b,sd].join('|'),st,a,b,sd,days:[...days].map(Number),s:+s,e:+e,spots:Math.max(1,Math.round(len/20*.75)),r:r?+r:null,seg,x,y}});
const at=(d,h)=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),Math.floor(h),Math.round(h%1*60));
const dk=d=>d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();
const clean=(f,t)=>{for(let i=0;i<40;i++){const d=new Date(t.getFullYear(),t.getMonth(),t.getDate()+i);if(!f.days.includes(d.getDay())||OFFDAYS[dk(d)])continue;const s=at(d,f.s),e=at(d,f.e);if(t<e)return {s,e,on:t>=s}}};
const stay=(f,t)=>{const c=clean(f,t);if(c.on){const n=clean(f,c.e);return {no:true,open:c.e,until:n.s,days:0}}return {until:c.s,days:(c.s-t)/864e5}};
const tm=d=>{const h=d.getHours(),m=d.getMinutes();return (h%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(h<12?' am':' pm')};
const dt=d=>WD[d.getDay()].slice(0,3)+' '+MO[d.getMonth()]+' '+d.getDate();
const hrs=h=>tm(at(new Date(2027,0,1),h));
const span=x=>{if(x<1/12)return Math.round(x*1440)+' minutes';const h=Math.round(x*24);return h<24?h+(h===1?' hour':' hours'):Math.floor(h/24)+(Math.floor(h/24)===1?' day':' days')+(h%24?' '+h%24+' hr':'')};
const col=z=>z.no||z.days<1?'var(--no)':z.days<5.5?'var(--few)':'var(--week)';


METERS.split('\n').forEach(l=>{const [st,a,b,sd,ms,me,lim,zone,rate,days,s,e,len,runs]=l.split('|'),seg=runs.split(';').map(q=>{const [x1,y1,x2,y2]=q.split(',').map(Number);return [curbAt(st,sd,x1,y1),curbAt(st,sd,x2,y2)]}),all=seg.flat(),mean=i=>all.reduce((t,p)=>t+p[i],0)/all.length,ext=i=>Math.max(...all.map(p=>p[i]))-Math.min(...all.map(p=>p[i])),x=mean(0),y=mean(1);
 F.push({id:F.length,m:{ms:+ms,me:+me,lim:+lim,zone,rate:RATE[rate]},len:+len,n:[all[0][2],all[0][3]],span:Math.hypot(ext(0),ext(1)),key:[st,a,b,sd,'meter'].join('|'),st,a,b,sd,days:[...days].map(Number),s:+s,e:+e,spots:Math.max(1,Math.round(len/20*.75)),r:null,seg,x,y})});
const metered=d=>d.getDay()>0&&!NOPAY[dk(d)];
// how long a car may stay at a meter if you arrive at t and pay for the full limit
const stayM=(f,t)=>{const c=clean(f,t),M=f.m;if(c.on){const z=stayM(f,new Date(+c.e+1));return {no:true,open:c.e,until:z.until,days:0}}
 const o=at(t,M.ms),q=at(t,M.me);let pay=metered(t)&&t>=o&&t<q,from=t,until;if(pay){const lim=new Date(+t+M.lim*36e5);if(lim<q)until=lim;else from=q}
 let hrs=pay?Math.min(M.lim,(q-t)/36e5):0;
 if(!until){for(let i=0;i<9&&!until;i++){const d=new Date(from.getFullYear(),from.getMonth(),from.getDate()+i),a=at(d,M.ms);if(metered(d)&&a>=from)until=a}}
 if(c.s<until)until=c.s;return {pay,until,days:(until-t)/864e5,hrs,q}};
const legal=(f,t)=>f.m?stayM(f,t):stay(f,t);
const TODAY=new Date(),DAYS=[...Array(21)].map((_,i)=>new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate()+i));
let me=null,wid=null,follow=false;
// the mapped area in feet. The map cannot be moved or zoomed out past it, and the camera view reaches further north
const AREA={x0:-700,x1:4900,y0:-300,y1:3400,cams:4300},inside=p=>p.x>=AREA.x0&&p.x<=AREA.x1&&p.y>=AREA.y0&&p.y<=AREA.y1;
let st={v:3,meters:false,tab:'park',day:0,min:490,need:0,sel:-1,step:'',car:null},V=null,frame='near';
try{const c=JSON.parse(localStorage.getItem('parkcar'));if(c&&F.some(f=>f.key===c.key)&&isFinite(c.t))st.car=c}catch(e){}
const nowIdx=()=>{const n=new Date();return DAYS.findIndex(d=>dk(d)===dk(n))};
const T=()=>{const d=DAYS[st.day];return new Date(d.getFullYear(),d.getMonth(),d.getDate(),0,st.min)};
const carFace=()=>st.car?F.find(f=>f.key===st.car.key):null,carBy=()=>legal(carFace(),new Date(st.car.t)).until;
const nowD=()=>new Date();
const steps=()=>{
 if(!st.car)return [];
 const f=carFace(),u=carBy(),i=DAYS.findIndex(d=>dk(d)===dk(u)),m=d=>d.getHours()*60+d.getMinutes();
 if(i<0||u<nowD())return [];
 const go={id:'g',h:tm(new Date(u-12e5)),b:'Leave by '+dt(u)+', '+tm(u),o:'',day:i,min:Math.max(0,m(u)-20),view:'near',need:3,t:'Move before time runs out',x:'Green curbs near you are good for about a week.'};
 if(f.m)return [go];const e=at(u,f.e),n=clean(f,e).s;
 return [go,{id:'h',h:tm(e),b:'Your curb reopens',o:'',day:i,min:m(e),view:'near',sel:f.id,t:'',x:'If you come back to the same curb, it is good until '+dt(n)+', '+tm(n)+'.'}]};

// ---- reminder ----
// alerts that are still ahead: free curbs 8 pm the night before and 30 minutes before, meters 15 minutes before
const alertsFor=(f,by,now)=>(f.m?[new Date(by-9e5)]:[at(new Date(by.getFullYear(),by.getMonth(),by.getDate()-1),20),new Date(by-18e5)]).filter(a=>a>now);
// a calendar file for the saved spot. Times are UTC, so the event is right in any time zone
const icsFor=(f,by,alerts,parked)=>{const z=d=>d.toISOString().replace(/[-:]|\.\d+/g,''),q=s=>s.replace(/[\\,;]/g,'\\$&'),name=q('Move car: '+nice(f.st)+', '+SIDE[f.sd][0]+' side');
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Street parking map//EN','METHOD:PUBLISH','BEGIN:VEVENT','UID:'+parked+'@street-parking-map','DTSTAMP:'+z(new Date(parked)),'DTSTART:'+z(by),'DTEND:'+z(new Date(+by+9e5)),'SUMMARY:'+name,
  'DESCRIPTION:'+q('Move by '+dt(by)+', '+tm(by)+'. Between '+nice(f.a)+' and '+nice(f.b)+'. The sign on the street always wins.'),'TRANSP:TRANSPARENT',
  ...alerts.flatMap(a=>['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+name,'TRIGGER:-PT'+Math.round((by-a)/6e4)+'M','END:VALARM']),
  'END:VEVENT','END:VCALENDAR',''].map(l=>l.replace(/.{73}(?=.)/g,'$&\r\n ')).join('\r\n')};
// reuse the link until the file changes, so a redraw cannot break a download in progress
let icsText='',icsUrl='';
const reminder=()=>{const f=carFace(),by=new Date(Math.floor(carBy()/6e4)*6e4),alerts=alertsFor(f,by,nowD());if(alerts.length){const s=icsFor(f,by,alerts,st.car.t);if(s!==icsText){if(icsUrl)URL.revokeObjectURL(icsUrl);icsText=s;icsUrl=URL.createObjectURL(new Blob([s],{type:'text/calendar;charset=utf-8'}))}}return {by,alerts,paid:!!legal(f,new Date(st.car.t)).pay}};
// iPhone browsers other than Safari may not open calendar files
const notSafari=/iPhone|iPad|iPod/.test(navigator.userAgent)&&(/CriOS|FxiOS|EdgiOS|GSA/.test(navigator.userAgent)||!/Safari/.test(navigator.userAgent));
const reminderHtml=f=>{if(!st.car||st.car.key!==f.key||carBy()<=nowD())return '';const r=reminder();
 if(!r.alerts.length)return `<p id="remnote">Move by ${tm(r.by)}. That is too soon for a reminder.</p>`;
 return `<a class="btn" id="rem" href="${icsUrl}" download="move-car.ics">Add reminder</a><p id="remnote">Alerts you ${r.alerts.map(a=>dt(a)+', '+tm(a)).join(' and ')}. Open the file, then add it to your calendar.${r.paid?' Assumes you paid for the longest stay allowed.':''}${notSafari?' If nothing opens, use Safari.':''}</p>`};

// ---- map ----
const m=$('m'),el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);(p||m).append(e);return e};
const line=P=>P.map((p,i)=>(i?'L':'M')+p[0].toFixed(0)+' '+Y(p[1]).toFixed(0)).join('');
const txt=(s,x,y,c,r,p)=>{const e=el('text',{x,y:Y(y),class:c||''},p);if(r)e.setAttribute('transform',`rotate(${r} ${x} ${Y(y)})`);e.textContent=s;return e};
el('path',{d:line(pts('2020,2850 2965,2820 3165,1590 2000,1640'))+'Z',fill:'#1b3a2a'});
for(const k in S)el('path',{class:'road',d:line(pts(S[k]))});
txt('Fort Greene Park',2560,2200).style.fill='#7fb394';
const gC=el('g',{}),gT=el('g',{}),gB=el('g',{});
F.forEach(f=>{f.el=el('path',{d:f.seg.map(line).join(''),class:'curb'},gC)});
F.forEach(f=>{const h=el('path',{d:f.seg.map(line).join(''),class:'hit','data-f':f.id},gC);el('title',{},h).textContent=nice(f.st)+', '+SIDE[f.sd][0]+' side'});
const NAMES=[['Willoughby St',1440,2376,2],['Myrtle Ave',2560,2885,3],['DeKalb Ave',1180,1629,3],['Fleet Pl',803,2700,-89],['Ashland Pl',1636,1960,83],['Washington Park',3145,1900,81],['Cumberland St',3270,1080,81],['Carlton Ave',3420,1900,81],['Adelphi St',3695,1880,81],['Clermont Ave',3975,1870,81],['Vanderbilt Ave',4260,1860,81],['Clinton Ave',4545,1850,81],['S Elliott Pl',2450,1070,81],['S Portland Ave',2725,1070,81],['S Oxford St',3000,1070,81],['Ft Greene Pl',2172,1100,81],['St Felix St',1930,1180,81,1],['Lafayette Ave',3990,826,-9],['Fulton St',1000,1287,27],['Flatbush Ave',560,2500,70],['State St',-230,934,27],['Hoyt St',-470,1200,-63,1],['Duffield St',78,2215,-88],['Bridge St',-176,2300,-88],['Lawrence St',-455,2290,-86],['Schermerhorn St',760,722,24],['Willoughby Ave',3790,2256,3],['St Edwards St',1938,2640,82,1]];
const nameEl=NAMES.map(([n,x,y,r])=>txt(n,x,y,'',r,gT));
const star=el('path',{fill:'#fff',stroke:'#101315','stroke-width':8},gB),bar=el('g',{},gB),barL=el('path',{fill:'none',stroke:'#fff'},bar),barT=el('text',{},bar);
const gN=el('g',{},gB),gK=el('g',{},gB),gMe=el('g',{},gB);
const loc=(la,lo)=>[799+(lo+73.98179)*277300,2403+(la-40.69203)*364300];
const CAMS=[['f3d14ce1-8df5-4c5c-88b8-f17f56077e04','Flatbush Ave at Willoughby St',40.69121,-73.98223,''],['243e945a-b872-4bac-9898-94ce8963ef44','Flatbush Ave at DeKalb Ave',40.68999,-73.98163,''],['cda76289-afd2-498e-a0e9-420a1854c38a','Flatbush Ave at Fulton St',40.68803,-73.98039,''],['db1570e7-17a4-4916-9f42-cc8ca17aa42e','Flatbush Ave near 3 Ave',40.68711,-73.97967,''],['f801cf2f-cd02-4077-aa53-99ee8a00e1ab','3 Ave at Atlantic Ave',40.68549,-73.98067,''],['b43f6602-fb0f-4eb4-a019-ac7101aab067','Tillary St at Gold St',40.6962,-73.9829,'Shows some curb parking on Tillary']];
const curl=i=>'https://webcams.nyctmc.org/api/cameras/'+CAMS[i][0]+'/image';
$('camlist').innerHTML=CAMS.map((c,i)=>`<li><b>${i+1}. ${c[1]}</b>${c[4]?`<span>${c[4]}</span>`:''}<img data-c="${i}" alt="Traffic camera, ${c[1]}"></li>`).join('');
const camTick=()=>{if(st.tab==='cams'&&!document.hidden)document.querySelectorAll('[data-c]').forEach(e=>e.src=curl(+e.dataset.c)+'?t='+Date.now())};setInterval(camTick,5000);
const pins=()=>{const u=U();gK.replaceChildren();if(st.tab==='cams')CAMS.forEach((c,i)=>{const [x,y]=loc(c[2],c[3]);el('circle',{cx:x,cy:Y(y),r:14*u,fill:'#7cc4ff',stroke:'#101315','stroke-width':2*u},gK);el('text',{x,y:Y(y)+u,class:'n'},gK).textContent=i+1});
 gMe.replaceChildren();if(me){el('circle',{cx:me.x,cy:Y(me.y),r:Math.max(me.acc*3.281,12*u),fill:'#3b8cff33',stroke:'#3b8cff','stroke-width':u},gMe);el('circle',{cx:me.x,cy:Y(me.y),r:8*u,fill:'#3b8cff',stroke:'#fff','stroke-width':2.5*u},gMe)}};
const U=()=>V.w/(m.clientWidth||700);

const labelFor=f=>{const z=f.z,d=z.until;if(f.m&&!z.no){const c=z.days<1?tm(d):WD[d.getDay()].slice(0,3)+' '+tm(d);return z.pay&&z.days<.5?['pay, out by '+c,'pay to '+c]:z.pay?['pay, then free to '+c,'to '+c]:['free until '+c,'to '+c]}if(z.no)return ['no parking until '+tm(z.open),'opens '+tm(z.open)];if(z.days<1)return ['move by '+tm(d),'by '+tm(d)];return ['until '+dt(d),'to '+MO[d.getMonth()]+' '+d.getDate()]};
// write dates beside curbs, only where there is room
const labels=()=>{gN.replaceChildren();const u=U(),w=m.clientWidth,H=m.clientHeight,put=[],carF=carFace();if(st.tab==='cams')return;
 const sample=(x,y,a,L)=>{const n=Math.max(1,Math.round(L/9)),o=[];for(let i=0;i<=n;i++){const k=(i/n-.5)*L;o.push([x+Math.cos(a)*k*u,y+Math.sin(a)*k*u])}return o};
 const free=q=>q.every(p=>put.every(o=>Math.hypot(p[0]-o[0],p[1]-o[1])>12.5*u));
 if(carF)put.push([carF.x,Y(carF.y)]);
 NAMES.forEach(([n,x,y,r],i)=>{const e=nameEl[i],hide=u>4.5&&NAMES[i][4]||u>10;e.classList.toggle('off',!!hide);if(!hide)put.push(...sample(x,Y(y),r*Math.PI/180,n.length*6))});
 const score=f=>(f.id===st.sel?1e6:0)+(f.m&&!st.meters?-500:0)+f.len;
 F.filter(f=>f.id===st.sel||!f.dimmed).sort((a,b)=>score(b)-score(a)).forEach(f=>{
  const L=labelFor(f);if(!L)return;const [nx,ny]=f.n;let a=Math.atan2(-nx,-ny);if(a>Math.PI/2+.02)a-=Math.PI;if(a<=-Math.PI/2+.02)a+=Math.PI;
  const off=Math.max(20,5*u)/2+11*u,x=f.x+nx*off,y=Y(f.y)-ny*off;
  if(Math.abs(x-V.x)>V.w/2||Math.abs(y-V.y)>V.w*H/w/2)return;
  for(const s of L){const W=s.length*6.6;if(W>f.span/u*1.15&&f.id!==st.sel)continue;const q=sample(x,y,a,W);if(!free(q)&&f.id!==st.sel)continue;put.push(...q);const e=el('text',{x,y,class:'lb',transform:`rotate(${a*180/Math.PI} ${x} ${y})`},gN);e.style.fill=paint(f);e.textContent=s;break}})};
const MINW=500,top_=()=>st.tab==='cams'?AREA.cams:AREA.y1,maxW=()=>Math.max(AREA.x1-AREA.x0,(top_()-AREA.y0)*(m.clientWidth||700)/(m.clientHeight||500)),keep=(v,a,b)=>Math.max(a,Math.min(b,v));
const apply=()=>{V.w=keep(V.w,MINW,maxW());V.x=keep(V.x,AREA.x0,AREA.x1);V.y=keep(V.y,Y(top_()),Y(AREA.y0));$('zi').disabled=V.w<=MINW;$('zo').disabled=V.w>=maxW();
 const w=m.clientWidth||700,h=m.clientHeight||500,H=V.w*h/w,u=V.w/w;m.setAttribute('viewBox',`${V.x-V.w/2} ${V.y-H/2} ${V.w} ${H}`);m.style.setProperty('--u',u);m.classList.toggle('far',u>3.6);
 const L=[50,100,250,500,1000].find(l=>l/u>70)||1000,x=V.x+V.w/2-L-18*u,y=V.y+H/2-18*u;barL.setAttribute('d',`M${x} ${y-5*u}V${y+5*u}M${x} ${y}h${L}M${x+L} ${y-5*u}V${y+5*u}`);barL.setAttribute('stroke-width',2*u);barT.setAttribute('x',x+L/2);barT.setAttribute('y',y-14*u);barT.textContent=L+' ft';
 const f=carFace();star.classList.toggle('off',!f);if(f){const R=Math.max(38,11*u);let z='';for(let i=0;i<10;i++){const a=Math.PI*i/5-Math.PI/2,r=i%2?R*.45:R;z+=(i?'L':'M')+(f.x+r*Math.cos(a))+' '+(Y(f.y)+r*Math.sin(a))}star.setAttribute('d',z+'Z')}labels();pins()};
const fit=(x0,x1,y0,y1)=>{const w=m.clientWidth||700,h=m.clientHeight||500;V={x:(x0+x1)/2,y:Y((y0+y1)/2),w:Math.max(x1-x0,(y1-y0)*w/h)};apply()};
const VIEW={cams:()=>fit(-200,2600,150,4300),near:()=>fit(-520,2020,1560,3130),all:()=>fit(480,4760,440,3480)};
const see=k=>{leave();frame=k;VIEW[k]()};
// looking somewhere else stops the map from jumping back to you
const leave=()=>{if(follow&&me){follow=false;gpsBtn()}};
const zoom=(k,cx,cy)=>{frame=null;if(follow&&me)cx=null;const w=keep(V.w*k,MINW,maxW());k=w/V.w;if(cx!=null){V.x=cx+(V.x-cx)*k;V.y=cy+(V.y-cy)*k}V.w=w;apply()};
const world=e=>{const r=m.getBoundingClientRect(),u=V.w/r.width;return [V.x+(e.clientX-r.left-r.width/2)*u,V.y+(e.clientY-r.top-r.height/2)*u]};
const P=new Map();let moved=0,pinch=0,down=null,multi=false;
m.addEventListener('pointerdown',e=>{P.set(e.pointerId,[e.clientX,e.clientY]);multi=P.size>1;if(!multi){moved=0;down=e.target}pinch=0});
m.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);P.set(e.pointerId,[e.clientX,e.clientY]);if(moved<6)return;frame=null;if(!m.hasPointerCapture(e.pointerId))m.setPointerCapture(e.pointerId);const u=U();if(P.size===1){if(multi&&follow&&me)return;leave();V.x-=dx*u;V.y-=dy*u;apply()}else{const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch){const c=world({clientX:(a[0]+b[0])/2,clientY:(a[1]+b[1])/2});zoom(pinch/d,c[0],c[1])}pinch=d}});
const up=e=>{if(!P.delete(e.pointerId))return;if(e.type==='pointerup'&&moved<6&&down&&down.dataset.f!=null){st.sel=+down.dataset.f;draw()}pinch=0};
m.addEventListener('pointerup',up);m.addEventListener('pointercancel',up);
m.addEventListener('wheel',e=>{e.preventDefault();const c=world(e);zoom(Math.exp(Math.max(-60,Math.min(60,e.deltaY))*.004),c[0],c[1])},{passive:false});

// ---- state to screen ----
$('day').innerHTML=DAYS.map((d,i)=>`<option value="${i}">${dt(d)}${OFFDAYS[dk(d)]?' (no cleaning)':''}</option>`).join('');
$('min').innerHTML=[[0,'Any'],[3,'3 days'],[7,'About a week']].map(([v,l])=>`<button data-n="${v}">${l}</button>`).join('');
const press=(b,on)=>b.setAttribute('aria-pressed',on),NEED={0:0,3:3,7:5.5};
const paint=f=>f.m&&!f.z.no&&f.z.days<1?'#ffffff':col(f.z);
const draw=()=>{const t=T(),n=NEED[st.need],cam=st.tab==='cams',X=steps(),s=X.find(p=>p.id===st.step),mm=st.meters;
 F.forEach(f=>{f.z=legal(f,t);f.ok=!f.z.no&&f.z.days>=n;f.dimmed=cam||(mm?!f.m:n>0&&!f.ok);f.el.style.stroke=paint(f);f.el.classList.toggle('dim',f.dimmed);f.el.classList.toggle('sel',f.id===st.sel)});
 press($('tp'),!cam);press($('tk'),cam);$('top').hidden=cam||!X.length;$('park').hidden=cam;$('cams').hidden=!cam;$('when').hidden=cam;
 const c=carFace(),by=c&&carBy(),late=c&&by<nowD();$('head').textContent=cam?'Look before you go':!c?'Where can I park?':late?'Where is your car now?':'Move your car by '+dt(by)+', '+tm(by);
 $('car').textContent=!c?'When you park, tap that curb, then I parked here.':late?'Your last saved spot ended '+dt(by)+', '+tm(by)+'. Tap your curb, then I parked here.':'Parked on '+nice(c.st)+', '+SIDE[c.sd][0]+' side'+(c.m?', at a meter':'')+' (star on the map)';
 $('plan').innerHTML=X.map((p,i)=>`<li><button data-s="${p.id}" aria-pressed="${p.id===st.step}"><span class="h">${p.h}</span><b>${p.b}</b><span class="o">${p.o}</span></button></li>`).join('');
 $('est').textContent='Tap a step to see it on the map.';
 $('day').value=st.day;$('t').value=st.min;$('t').setAttribute('aria-valuetext',tm(t));$('say').textContent='Map shows '+dt(t)+', '+tm(t);
 const i=$('info'),f=F[st.sel];
 if(cam)i.hidden=true;else if(f){const z=f.z,M=f.m,rate=M&&M.rate,cost=M?(rate[0]*Math.min(1,z.hrs||0)+rate[1]*Math.max(0,(z.hrs||0)-1)):0;i.hidden=false;i.style.setProperty('--c',paint(f));
  i.innerHTML=`<h2>${nice(f.st)}, ${SIDE[f.sd][0]} side</h2><p>${nice(f.a)} to ${nice(f.b)}</p>`+(`<strong>${z.no?'No parking until '+tm(z.open):M&&z.pay?'Pay, good until '+(z.days<1?tm(z.until):dt(z.until)+', '+tm(z.until)):(M?'Free until ':'Good until ')+dt(z.until)+', '+tm(z.until)}</strong><p>${M&&z.pay?'Paying from '+tm(t)+' for '+(+z.hrs.toFixed(1))+(z.hrs===1?' hour':' hours')+' is about $'+cost.toFixed(2)+'.'+(z.days>.3?' After '+tm(z.q)+' you do not pay.':''):z.no?'Then good until '+dt(z.until)+', '+tm(z.until)+'.':span(z.days)+' if you park at '+tm(t)+'.'}</p><dl>${M?`<dt>Meter</dt><dd>${M.lim}-hour limit, Monday to Saturday, ${hrs(M.ms)} to ${hrs(M.me)}</dd><dt>Rate</dt><dd>${rate[2]}</dd><dt>ParkNYC</dt><dd>Zone ${M.zone}</dd>`:''}<dt>${M?'Cleaning':'Sign'}</dt><dd>No parking ${f.days.length===6?'Monday to Saturday':f.days.map(d=>WD[d]).join(M?', ':' and ')}, ${f.s?hrs(f.s):'midnight'} to ${hrs(f.e)}</dd><dt>Size</dt><dd>About ${f.spots} spaces, taken or not</dd></dl><div class="row"><button id="here">I parked here</button><a href="https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${(40.69203+(f.y-2403)/364300).toFixed(5)},${(-73.98179+(f.x-799)/277300).toFixed(5)}" target="_blank" rel="noopener">Directions</a></div>${reminderHtml(f)}`)+(s&&s.sel===f.id?`<p>${s.x}</p>`:'');
  const h=$('here');if(h)h.onclick=()=>{const n=nowIdx()>=0?nowD():T();st.car={key:f.key,t:+n};st.meters=false;st.need=0;if(nowIdx()>=0){st.day=nowIdx();st.min=Math.floor((n.getHours()*60+n.getMinutes())/5)*5}try{localStorage.setItem('parkcar',JSON.stringify(st.car))}catch(e){}st.step='';draw()};
  const rm=$('rem');if(rm)rm.onclick=e=>{if(carBy()<=nowD()||!reminder().alerts.length){e.preventDefault();draw()}else rm.href=icsUrl}}
 else if(s){i.hidden=false;i.style.setProperty('--c','var(--go)');i.innerHTML=`<h2>${s.t}</h2><p>${s.x}</p>`}
 else i.hidden=true;
 if(!cam){$('needbox').hidden=mm;$('lh').textContent=(mm?'Meters':'Curbs')+(me?' closest to you':' near the middle of the map');const O=me||{x:V.x,y:Y(V.y)},far_=f=>Math.hypot(f.x-O.x,f.y-O.y)/5280;
  $('list').innerHTML=F.filter(f=>mm?f.m&&!f.z.no:f.ok&&f.z.days>=1&&f.spots>=4).sort((a,b)=>far_(a)-far_(b)).slice(0,6).map(f=>`<li><button data-f="${f.id}"><i style="background:${paint(f)}"></i><div><b>${nice(f.st)}, ${SIDE[f.sd][0]} side</b><span>${f.m?(f.z.pay?'Pay, until ':'Free until ')+(f.z.days<1?tm(f.z.until):dt(f.z.until)+', '+tm(f.z.until))+' · '+f.m.lim+' hr limit':'Until '+dt(f.z.until)}</span></div><span>${far_(f).toFixed(1)} mi</span></button></li>`).join('')||'<li>Nothing is legal for that long at this time. Try a later time or a shorter stay.</li>'}
 document.querySelectorAll('[data-n]').forEach(b=>press(b,+b.dataset.n===st.need));press($('v3'),mm);$('v3').hidden=cam;$('v1').hidden=cam||!c;
 $('key').innerHTML=(cam?[]:[['--no','No parking, or under a day'],['--few','A few days'],['--week','About a week']]).map(([v,l])=>`<span><i style="background:var(${v})"></i>${l}</span>`).join('')+(cam?'':'<span><i style="background:#fff"></i>Paid meters</span>')+(cam?'<span>Blue numbers: cameras</span>':'');
 apply()};
const take=i=>{const s=steps().find(p=>p.id===i);if(!s)return;Object.assign(st,{step:i,meters:!!s.meters,day:s.day,min:s.min,need:s.need||0,sel:s.sel??-1});frame=s.view;VIEW[frame]&&draw();see(s.view)};
$('plan').onclick=e=>{const b=e.target.closest('button');if(b)take(b.dataset.s)};
const go=(d,min)=>{st.day=d;st.min=min;st.step='';draw()};
$('day').onchange=e=>go(+e.target.value,st.min);$('t').oninput=e=>go(st.day,+e.target.value);
$('now').onclick=()=>{const n=new Date(),i=nowIdx();if(i<0){$('say').textContent='Pick a day from the list';return}go(i,Math.floor((n.getHours()*60+n.getMinutes())/5)*5)};
$('min').onclick=e=>{const b=e.target.closest('button');if(b){st.need=+b.dataset.n;draw()}};
$('list').onclick=e=>{const b=e.target.closest('button');if(!b)return;const f=F[st.sel=+b.dataset.f];leave();frame=null;V.x=f.x;V.y=Y(f.y);V.w=Math.min(V.w,(m.clientWidth||700)*2.6);draw();if(innerWidth<960)m.scrollIntoView({block:'start'})};
$('tp').onclick=()=>{const back=st.tab==='cams'&&me&&inside(me);st.tab='park';st.sel=-1;if(back){follow=true;center(true);gpsBtn()}draw()};$('tk').onclick=()=>{st.tab='cams';st.sel=-1;draw();see('cams');camTick()};
$('v1').onclick=()=>{const c=carFace();if(c){leave();frame=null;V.x=c.x;V.y=Y(c.y);V.w=(m.clientWidth||700)*2.6;st.sel=c.id;draw()}};$('v3').onclick=()=>{st.meters=!st.meters;draw();if(st.meters&&!me)see('near')};
// Follow me: tap to start, drag the map to look around, tap Center me to come back, tap again to stop
const gps=$('gps'),gpsBtn=()=>{gps.textContent=wid==null?'Follow me':!me?'Finding you…':follow||!inside(me)?'Following':'Center me';press(gps,wid!=null&&(follow||!me||!inside(me)))};
const center=near=>{if(!me||!inside(me))return;frame=null;V.x=me.x;V.y=Y(me.y);if(near)V.w=Math.min(V.w,(m.clientWidth||700)*2.6)};
const gpsOff=()=>{navigator.geolocation.clearWatch(wid);wid=null;me=null;follow=false;gpsBtn();draw()};
if(navigator.geolocation){gps.hidden=false;gps.onclick=()=>{
 if(wid!=null){if(follow||!me||!inside(me)){gpsOff();return}follow=true;center(true);gpsBtn();draw();m.scrollIntoView({block:'nearest'});return}
 follow=true;if(nowIdx()>=0){const n=nowD();st.day=nowIdx();st.min=Math.floor((n.getHours()*60+n.getMinutes())/5)*5;st.step=''}m.scrollIntoView({block:'nearest'});
 wid=navigator.geolocation.watchPosition(p=>{const [x,y]=loc(p.coords.latitude,p.coords.longitude),was=me&&inside(me);me={x,y,acc:p.coords.accuracy};if(follow)center(!was);gpsBtn();draw();if(!inside(me))$('say').textContent='You are outside the mapped area'},
  // a brief signal loss keeps the last position. Stop only if blocked or never found
  e=>{if(e.code!==1&&me)return;gpsOff();$('say').textContent=e.code===1?'Location is blocked. Allow it for this site in your browser settings.':'Could not get your location. Try again outside.'},{enableHighAccuracy:true,maximumAge:2000,timeout:20000});gpsBtn()}}
$('zi').onclick=()=>zoom(.7);$('zo').onclick=()=>zoom(1.4);
const start=()=>{V={x:0,y:0,w:3000};const n=new Date();st.min=Math.floor((n.getHours()*60+n.getMinutes())/5)*5;draw();see('near');
 const ro=new ResizeObserver(()=>frame?VIEW[frame]():apply());ro.observe(m)};
start();
// keep the clock right while following, and start fresh on a new day
setInterval(()=>{if(wid!=null&&nowIdx()>=0){const n=nowD();st.day=nowIdx();st.min=Math.floor((n.getHours()*60+n.getMinutes())/5)*5;draw()}},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&dk(new Date())!==dk(TODAY))location.reload()});
}
